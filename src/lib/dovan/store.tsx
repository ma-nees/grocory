"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from "react";
import { Check } from "lucide-react";
import { toast } from "sonner";
import {
  initialProducts,
  initialOrders,
  changeQuantity,
  type Product,
  type DemoOrder,
} from "./catalog";
import { initialHeroSlides, initialPages, type HeroSlide, type CmsPage } from "./cms";

export type DemoProfile = {
  name: string;
  email: string;
  phone: string;
};

export type ProductQuestion = {
  id: string;
  productId: string;
  author: string;
  question: string;
  askedAt: string;
  answer?: string;
  answeredBy?: string;
};

const initialProfile: DemoProfile = {
  name: "Abishek Stha",
  email: "abishek.stha@example.com",
  phone: "9841234567",
};

const initialProductQuestions: ProductQuestion[] = [
  {
    id: "q-avocado-1",
    productId: "avocado",
    author: "Sita M.",
    question: "Are these avocados ready to eat on delivery day or still firm?",
    askedAt: "Nov 26, 2026",
    answer:
      "We pack a balanced mix—ready to eat within 1–2 days so they arrive without bruising.",
    answeredBy: "Himalayan Organics",
  },
  {
    id: "q-avocado-2",
    productId: "avocado",
    author: "Rohan K.",
    question: "Are they grown without synthetic ripening sprays?",
    askedAt: "Nov 27, 2026",
    answer: "Yes, all Hass avocados are naturally tree-ripened and ethylene-free.",
    answeredBy: "Dovan Quality Team",
  },
  {
    id: "q-milk-1",
    productId: "milk",
    author: "Prerna S.",
    question: "Is this delivered chilled in insulated crates?",
    askedAt: "Nov 28, 2026",
    answer: "Yes, every dairy order travels in cold-chain crates kept at 2°C–4°C.",
    answeredBy: "Valley Dairy",
  },
  {
    id: "q-bread-1",
    productId: "bread",
    author: "Nabin T.",
    question: "Can I slice and freeze half the loaf?",
    askedAt: "Nov 25, 2026",
    answer: "Yes! Slice it fresh, seal in an airtight bag, and toast straight from frozen.",
    answeredBy: "Patan Bakehouse",
  },
  {
    id: "q-juice-1",
    productId: "cold-brew-juice",
    author: "Aarav B.",
    question: "Does the citrus blend have any added sugar or water?",
    askedAt: "Nov 29, 2026",
  },
];

export type DirectBuyItem = {
  id: string;
  quantity: number;
};

type Store = {
  products: Product[];
  setProducts: Dispatch<SetStateAction<Product[]>>;
  cart: Record<string, number>;
  add: (id: string, amount?: number, notify?: boolean) => void;
  clearCart: () => void;
  directBuyItem: DirectBuyItem | null;
  startDirectBuy: (id: string, quantity?: number) => void;
  clearDirectBuy: () => void;
  favorites: string[];
  favorite: (id: string) => void;
  orders: DemoOrder[];
  setOrders: Dispatch<SetStateAction<DemoOrder[]>>;
  heroSlides: HeroSlide[];
  setHeroSlides: Dispatch<SetStateAction<HeroSlide[]>>;
  pages: CmsPage[];
  setPages: Dispatch<SetStateAction<CmsPage[]>>;
  profile: DemoProfile;
  setProfile: Dispatch<SetStateAction<DemoProfile>>;
  productQuestions: ProductQuestion[];
  setProductQuestions: Dispatch<SetStateAction<ProductQuestion[]>>;
  location: string;
  setLocation: (v: string) => void;
  role: string;
  setRole: (v: string) => void;
  points: number;
  setPoints: Dispatch<SetStateAction<number>>;
};

const Context = createContext<Store | null>(null);

export function DemoProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState(initialProducts);
  const [cart, setCart] = useState<Record<string, number>>({});
  const [directBuyItem, setDirectBuyItem] = useState<DirectBuyItem | null>(null);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [orders, setOrders] = useState(initialOrders);
  const [heroSlides, setHeroSlides] = useState<HeroSlide[]>(initialHeroSlides);
  const [pages, setPages] = useState<CmsPage[]>(initialPages);
  const [profile, setProfile] = useState<DemoProfile>(initialProfile);
  const [productQuestions, setProductQuestions] = useState<ProductQuestion[]>(
    initialProductQuestions,
  );
  const [location, setLocation] = useState("Kathmandu");
  const [role, setRole] = useState("Customer");
  const [points, setPoints] = useState(1250);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("dovan-demo-v1");
      if (saved) {
        const v = JSON.parse(saved);
        if (v.cart) setCart(v.cart);
        if (Array.isArray(v.favorites)) {
          setFavorites(
            Array.from(new Set(v.favorites.filter((x: unknown): x is string => typeof x === "string"))),
          );
        }
        if (Array.isArray(v.orders)) setOrders(v.orders);
        if (Array.isArray(v.products) && v.products.length > 0) setProducts(v.products);
        if (Array.isArray(v.heroSlides) && v.heroSlides.length > 0) setHeroSlides(v.heroSlides);
        if (Array.isArray(v.pages)) setPages(v.pages);
        if (v.profile && typeof v.profile.name === "string") setProfile(v.profile);
        if (Array.isArray(v.productQuestions)) setProductQuestions(v.productQuestions);
        if (v.location) setLocation(v.location);
        if (typeof v.points === "number") setPoints(v.points);
      }
    } catch {
      /* Invalid saved demo state is safely replaced. */
    }
    try {
      const savedDirectBuy = window.sessionStorage?.getItem?.("dovan-direct-buy-v1");
      if (savedDirectBuy) {
        const parsed = JSON.parse(savedDirectBuy);
        if (parsed && typeof parsed.id === "string" && typeof parsed.quantity === "number") {
          setDirectBuyItem({ id: parsed.id, quantity: Math.max(1, parsed.quantity) });
        }
      }
    } catch {
      /* Ignore invalid direct-buy session state. */
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) {
      try {
        window.localStorage?.setItem?.(
          "dovan-demo-v1",
          JSON.stringify({
            cart,
            favorites,
            orders,
            products,
            heroSlides,
            pages,
            profile,
            productQuestions,
            location,
            points,
          }),
        );
      } catch {
        /* Storage may be unavailable in restricted browsing contexts. */
      }
    }
  }, [
    ready,
    cart,
    favorites,
    orders,
    products,
    heroSlides,
    pages,
    profile,
    productQuestions,
    location,
    points,
  ]);

  const favoritesRef = useRef(favorites);
  favoritesRef.current = favorites;

  const add = useCallback(
    (id: string, amount = 1, notify = true) => {
      const product = products.find((p) => p.id === id);
      if (!product) return;
      setCart((old) => changeQuantity(old, id, amount, product.stock));
      if (amount > 0 && notify) toast.success(`${product.name} added to cart`);
    },
    [products],
  );

  const clearCart = useCallback(() => setCart({}), []);

  const startDirectBuy = useCallback(
    (id: string, quantity = 1) => {
      const product = products.find((p) => p.id === id);
      if (!product || product.stock <= 0) return;
      const clamped = Math.max(1, Math.min(product.stock, quantity));
      const payload: DirectBuyItem = { id: product.id, quantity: clamped };
      setDirectBuyItem(payload);
      try {
        window.sessionStorage?.setItem?.("dovan-direct-buy-v1", JSON.stringify(payload));
      } catch {
        /* Storage may be unavailable in restricted browsing contexts. */
      }
    },
    [products],
  );

  const clearDirectBuy = useCallback(() => {
    setDirectBuyItem(null);
    try {
      window.sessionStorage?.removeItem?.("dovan-direct-buy-v1");
    } catch {
      /* Storage may be unavailable in restricted browsing contexts. */
    }
  }, []);

  const favorite = useCallback(
    (id: string) => {
      const product = products.find((p) => p.id === id);
      const isRemoving = favoritesRef.current.includes(id);
      setFavorites((old) => (old.includes(id) ? old.filter((x) => x !== id) : [...old, id]));
      if (product) {
        toast.success(`${product.name} ${isRemoving ? "removed from" : "added to"} wishlist`, {
          id: "dovan-wishlist-toast",
          position: "bottom-center",
          duration: 2500,
          className: "dovan-wishlist-toast",
          icon: (
            <span className="dovan-wishlist-toast-icon" aria-hidden="true">
              <Check size={11} strokeWidth={3} />
            </span>
          ),
        });
      }
    },
    [products],
  );

  const value = useMemo(
    () => ({
      products,
      setProducts,
      cart,
      add,
      clearCart,
      directBuyItem,
      startDirectBuy,
      clearDirectBuy,
      favorites,
      favorite,
      orders,
      setOrders,
      heroSlides,
      setHeroSlides,
      pages,
      setPages,
      profile,
      setProfile,
      productQuestions,
      setProductQuestions,
      location,
      setLocation,
      role,
      setRole,
      points,
      setPoints,
    }),
    [
      products,
      cart,
      add,
      clearCart,
      directBuyItem,
      startDirectBuy,
      clearDirectBuy,
      favorites,
      favorite,
      orders,
      heroSlides,
      pages,
      profile,
      productQuestions,
      location,
      role,
      points,
    ],
  );

  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export function useDemo() {
  const context = useContext(Context);
  if (!context) throw new Error("DemoProvider is required");
  return context;
}
