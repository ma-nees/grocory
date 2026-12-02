"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  memo,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import {
  ArrowRight,
  Bell,
  Check,
  ChevronDown,
  ChevronRight,
  Grid2X2,
  Heart,
  Home,
  MapPin,
  Menu,
  Minus,
  Plus,
  Search,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  Star,
  Trash2,
  Truck,
  UserRound,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { useDemo } from "@/lib/dovan/store";
import { cartTotal, money, type Product } from "@/lib/dovan/catalog";
import { useScrollReveal } from "@/hooks/use-scroll-reveal";
import { productImageAssets, productImages } from "./images";

export type ShopSearch = {
  q?: string;
  category?: string;
  deals?: boolean;
  sort?: string;
};

export function shopHref(search?: ShopSearch): string {
  if (!search) return "/shop";
  const params = new URLSearchParams();
  if (search.q) params.set("q", search.q);
  if (search.category) params.set("category", search.category);
  if (search.deals) params.set("deals", "true");
  if (search.sort) params.set("sort", search.sort);
  const qs = params.toString();
  return qs ? `/shop?${qs}` : "/shop";
}

export function AnimatedCounter({
  count,
  className = "counter",
  ariaLabel,
  display,
}: {
  count: number;
  className?: string;
  ariaLabel?: string;
  display?: string;
}) {
  const prevRef = useRef(count);
  const [popping, setPopping] = useState(false);

  useEffect(() => {
    if (prevRef.current !== count && count > 0) {
      setPopping(false);
      const raf = window.requestAnimationFrame(() => setPopping(true));
      const timer = window.setTimeout(() => setPopping(false), 260);
      prevRef.current = count;
      return () => {
        window.cancelAnimationFrame(raf);
        window.clearTimeout(timer);
      };
    }
    prevRef.current = count;
    return undefined;
  }, [count]);

  if (count <= 0) return null;

  return (
    <b
      className={`${className}${popping ? " counter-pop" : ""}`}
      aria-label={ariaLabel}
    >
      {display ?? count}
    </b>
  );
}

export function Brand() {
  return (
    <Link href="/" className="brand" aria-label="Dovan home">
      <svg
        className="brand-mark"
        viewBox="0 0 64 64"
        fill="none"
        aria-hidden="true"
      >
        <rect className="brand-mark-bg" width="64" height="64" rx="16" fill="#126B40" />
        <path d="M22 25C22 17.5 28 13 36 13C36 20.5 30 25 22 25Z" fill="#FFFFFF" />
        <circle cx="42.5" cy="17.5" r="4" fill="var(--warning)" />
        <path
          d="M15 29H49L45.5 47.5C44.9 50.7 42.1 53 38.8 53H25.2C21.9 53 19.1 50.7 18.5 47.5L15 29Z"
          fill="#FFFFFF"
        />
        <path
          className="brand-mark-cutout"
          d="M26 36.5V45M32 36.5V45M38 36.5V45"
          stroke="#126B40"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </svg>
      <span className="brand-wordmark">
        dovan
        <span className="brand-dot" />
      </span>
    </Link>
  );
}

export function RoleSwitcher() {
  const router = useRouter();
  const { setRole } = useDemo();
  const pathname = usePathname() ?? "/";
  const role = pathname.startsWith("/admin")
    ? "Admin"
    : pathname.startsWith("/seller")
      ? "Seller"
      : pathname.startsWith("/delivery")
        ? "Delivery"
        : "Customer";

  return (
    <div className="flex items-center gap-1">
      <span className="text-[10px] opacity-70">Demo:</span>
      <select
        className="role-select"
        aria-label="Demo role"
        value={role}
        onChange={(e) => {
          const r = e.target.value;
          setRole(r);
          if (r === "Customer") router.push("/");
          else if (r === "Admin") router.push("/admin/overview");
          else if (r === "Seller") router.push("/seller/overview");
          else router.push("/delivery/overview");
        }}
      >
        <option>Customer</option>
        <option>Admin</option>
        <option>Seller</option>
        <option>Delivery</option>
      </select>
    </div>
  );
}

export function Modal({
  title,
  children,
  close,
}: {
  title: string;
  children: ReactNode;
  close: () => void;
}) {
  return (
    <div className="modal-overlay" onClick={close}>
      <section
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-heading">
          <h2>{title}</h2>
          <Button variant="ghost" size="icon" onClick={close} aria-label="Close dialog">
            <X />
          </Button>
        </div>
        {children}
      </section>
    </div>
  );
}

export function Header() {
  const { cart, products, favorites, profile, add } = useDemo();
  const [search, setSearch] = useState("");
  const [accountOpen, setAccountOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notificationsMounted, setNotificationsMounted] = useState(false);
  const [bellAnimating, setBellAnimating] = useState(false);
  const [unreadNotifications, setUnreadNotifications] = useState([
    {
      id: 1,
      title: "Your fresh finds have arrived",
      time: "Just now",
    },
    {
      id: 2,
      title: "50 Dovan reward points added",
      time: "2h ago",
    },
  ]);
  const [cartOpen, setCartOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  useEffect(() => {
    if (notificationsOpen) {
      setNotificationsMounted(true);
      return;
    }
    if (!notificationsMounted) return;
    const timer = window.setTimeout(() => {
      setNotificationsMounted(false);
    }, 360);
    return () => window.clearTimeout(timer);
  }, [notificationsOpen, notificationsMounted]);

  useEffect(() => {
    if (!notificationsOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setNotificationsOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [notificationsOpen]);

  useEffect(() => {
    if (mobileSearchOpen) {
      searchInputRef.current?.focus();
    }
  }, [mobileSearchOpen]);
  const totalItems = Object.values(cart).reduce((a, b) => a + b, 0);
  const cartItems = products.filter((p) => (cart[p.id] ?? 0) > 0);
  const subtotal = cartTotal(cart, products);
  const delivery = subtotal >= 2000 || subtotal === 0 ? 0 : 100;

  return (
    <>
      <header className="site-top-header bg-background border-b border-border">
        <div className="container-dovan header-main">
          <Brand />
          <form
            className={`searchbox${mobileSearchOpen ? " mobile-open" : ""}`}
            onSubmit={(e) => {
              e.preventDefault();
              setMobileSearchOpen(false);
              router.push(shopHref({ q: search }));
            }}
          >
            <button type="submit" className="searchbox-icon" aria-label="Submit search">
              <Search size={15} />
            </button>
            <input
              ref={searchInputRef}
              aria-label="Search products"
              placeholder="Search groceries..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <button
              type="button"
              className="searchbox-close"
              aria-label="Close search"
              onClick={() => setMobileSearchOpen(false)}
            >
              <X size={15} />
            </button>
          </form>
          <div className="header-actions">
            <button
              type="button"
              className="header-action mobile-search-trigger cursor-pointer"
              aria-label={mobileSearchOpen ? "Close search" : "Search products"}
              aria-expanded={mobileSearchOpen}
              onClick={() => {
                setMobileSearchOpen((open) => !open);
                setNotificationsOpen(false);
                setAccountOpen(false);
              }}
            >
              {mobileSearchOpen ? <X size={21} /> : <Search size={21} />}
            </button>
            <div className="relative">
              <button
                type="button"
                className={`header-action cursor-pointer${bellAnimating ? " bell-swing" : ""}`}
                aria-label="Notifications"
                aria-expanded={notificationsOpen}
                aria-controls="dovan-notifications-panel"
                onClick={() => {
                  const next = !notificationsOpen;
                  setNotificationsOpen(next);
                  setAccountOpen(false);
                  if (next) {
                    setBellAnimating(false);
                    requestAnimationFrame(() => setBellAnimating(true));
                  }
                }}
              >
                <span className="relative inline-flex shrink-0">
                  <Bell size={21} />
                  {unreadNotifications.length > 0 && (
                    <b className="counter">{unreadNotifications.length}</b>
                  )}
                </span>
              </button>
              {notificationsMounted && (
                <>
                  <div
                    className="notifications-backdrop"
                    data-state={notificationsOpen ? "open" : "closed"}
                    aria-hidden="true"
                    onClick={() => setNotificationsOpen(false)}
                  />
                  <div
                    id="dovan-notifications-panel"
                    role="region"
                    aria-label="Notifications"
                    data-state={notificationsOpen ? "open" : "closed"}
                    onAnimationEnd={(e) => {
                      if (e.target === e.currentTarget && !notificationsOpen) {
                        setNotificationsMounted(false);
                      }
                    }}
                    className="notifications-panel absolute right-0 top-10 z-50 w-64 border border-border bg-background p-3 rounded-lg shadow-lg"
                  >
                    <div className="flex items-center justify-between pb-2 mb-2 border-b border-border">
                      <strong className="text-xs">Notifications</strong>
                      {unreadNotifications.length > 0 && (
                        <button
                          type="button"
                          className="text-[11px] text-muted-foreground hover:text-foreground cursor-pointer"
                          onClick={() => setUnreadNotifications([])}
                        >
                          Clear
                        </button>
                      )}
                    </div>
                    {unreadNotifications.length ? (
                      <div className="space-y-1 mb-2">
                        {unreadNotifications.map((item, idx) => (
                          <Link
                            key={item.id}
                            href="/account/notifications"
                            style={{ "--item-index": idx } as React.CSSProperties}
                            className="notifications-item block p-2 rounded hover:bg-muted"
                            onClick={() => setNotificationsOpen(false)}
                          >
                            <p className="text-xs font-medium">{item.title}</p>
                            <span className="text-[10px] text-muted-foreground">{item.time}</span>
                          </Link>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-muted-foreground py-3 text-center">
                        You&apos;re all caught up.
                      </p>
                    )}
                    <Link
                      href="/account/notifications"
                      className="block text-center text-xs font-medium pt-2 border-t border-border hover:opacity-75"
                      onClick={() => setNotificationsOpen(false)}
                    >
                      View all notifications
                    </Link>
                  </div>
                </>
              )}
            </div>
            <Link className="header-action favorites" href="/wishlist" aria-label="Wishlist">
              <span className="relative inline-flex shrink-0">
                <Heart size={21} />
                <AnimatedCounter count={favorites.length} />
              </span>
            </Link>
            <button
              type="button"
              className="header-action cart cursor-pointer"
              aria-label="Shopping cart"
              onClick={() => {
                setAccountOpen(false);
                setNotificationsOpen(false);
                setCartOpen(true);
              }}
            >
              <span className="relative inline-flex shrink-0">
                <ShoppingCart size={21} />
                <AnimatedCounter count={totalItems} />
              </span>
            </button>
            <div className="relative">
              <button
                type="button"
                className="header-action account cursor-pointer"
                aria-label="My account"
                onClick={() => {
                  setAccountOpen(!accountOpen);
                  setNotificationsOpen(false);
                }}
              >
                <UserRound size={21} />
              </button>
              {accountOpen && (
                <div className="absolute right-0 top-10 z-50 w-44 border border-border bg-background p-2 rounded-md shadow-sm">
                  <Link
                    href="/account/profile"
                    className="block p-2 text-xs rounded hover:bg-muted"
                    onClick={() => setAccountOpen(false)}
                  >
                    My profile
                  </Link>
                  <Link
                    href="/account/orders"
                    className="block p-2 text-xs rounded hover:bg-muted"
                    onClick={() => setAccountOpen(false)}
                  >
                    My orders
                  </Link>
                  <Link
                    href="/account/rewards"
                    className="block p-2 text-xs rounded hover:bg-muted"
                    onClick={() => setAccountOpen(false)}
                  >
                    Rewards & points
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>
      <Sheet open={cartOpen} onOpenChange={setCartOpen}>
        <SheetContent side="right" className="flex flex-col w-full sm:max-w-md p-0 gap-0">
          <SheetHeader className="px-6 py-5 border-b border-border text-left">
            <SheetTitle className="text-base font-bold">Your basket ({totalItems})</SheetTitle>
            <SheetDescription className="text-xs">
              {subtotal >= 2000
                ? "You qualify for free delivery."
                : subtotal > 0
                  ? `Add ${money(2000 - subtotal)} more for free delivery.`
                  : "Free delivery on orders over Rs. 2,000."}
            </SheetDescription>
          </SheetHeader>
          <div className="flex-1 overflow-y-auto px-6 py-4">
            {!cartItems.length ? (
              <div className="py-12">
                <Empty
                  title="Your basket is waiting"
                  text="Fill it with fresh favorites and everyday goodness."
                  icon={ShoppingBag}
                />
              </div>
            ) : (
              <div className="divide-y divide-border">
                {cartItems.map((p) => (
                  <div key={p.id} className="flex gap-3 py-4 items-center">
                    <Link
                      href={`/product/${p.id}`}
                      onClick={() => setCartOpen(false)}
                      className="shrink-0"
                    >
                      <img
                        src={productImages[p.image]}
                        alt={p.name}
                        className="w-16 h-16 object-contain rounded-md bg-muted p-1"
                        width={64}
                        height={64}
                      />
                    </Link>
                    <div className="flex-1 min-w-0">
                      <Link
                        href={`/product/${p.id}`}
                        onClick={() => setCartOpen(false)}
                        className="text-xs font-semibold block truncate hover:text-primary"
                      >
                        {p.name}
                      </Link>
                      <p className="text-[11px] text-muted-foreground mt-0.5">
                        {p.unit} · {money(p.price)}
                      </p>
                      <div className="mt-2 flex items-center justify-between gap-2">
                        <Quantity value={cart[p.id] ?? 0} onChange={(n) => add(p.id, n)} />
                        <strong className="text-xs">{money(p.price * (cart[p.id] ?? 0))}</strong>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-muted-foreground shrink-0"
                      aria-label={`Remove ${p.name}`}
                      onClick={() => add(p.id, -(cart[p.id] ?? 0))}
                    >
                      <Trash2 size={15} />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>
          {cartItems.length > 0 && (
            <div className="border-t border-border px-6 py-5 bg-muted/40 space-y-3">
              <div className="flex justify-between text-xs">
                <span className="text-muted-foreground">Subtotal</span>
                <span>{money(subtotal)}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-muted-foreground">Delivery</span>
                <span className={delivery === 0 ? "text-primary font-medium" : ""}>
                  {delivery === 0 ? "Free" : money(delivery)}
                </span>
              </div>
              <div className="flex justify-between text-sm font-bold border-t border-border pt-3">
                <span>Total</span>
                <span>{money(subtotal + delivery)}</span>
              </div>
              <Button asChild className="w-full h-11">
                <Link href="/checkout" onClick={() => setCartOpen(false)}>
                  Proceed to checkout
                  <ArrowRight size={15} />
                </Link>
              </Button>
              <Button asChild variant="outline" className="w-full h-10 text-xs">
                <Link href="/cart" onClick={() => setCartOpen(false)}>
                  View full basket
                </Link>
              </Button>
            </div>
          )}
        </SheetContent>
      </Sheet>
    </>
  );
}

export function Footer() {
  return (
    <footer className="footer">
      <div className="container-dovan">
        <div className="footer-grid">
          <div>
            <Brand />
            <p>
              Your everyday essentials, thoughtfully chosen. Fresh groceries and a little more joy,
              delivered to your door.
            </p>
            <div className="footer-location">
              <MapPin size={15} /> Kathmandu, Nepal
            </div>
          </div>
          <div>
            <h4>Explore Dovan</h4>
            <Link href="/shop">Shop all products</Link>
            <Link href={shopHref({ deals: true })}>Special deals</Link>
            <Link href={shopHref({ sort: "new" })}>New arrivals</Link>
            <Link href="/account/rewards">Dovan rewards</Link>
          </div>
          <div>
            <h4>Here to help</h4>
            <Link href="/account/support">Contact & support</Link>
            <Link href="/account/orders">Track your order</Link>
            <Link href="/account/addresses">Delivery addresses</Link>
            <Link href="/account/settings">Account settings</Link>
          </div>
          <div>
            <h4>Grow with us</h4>
            <Link href="/seller/overview">Become a seller</Link>
            <Link href="/delivery/overview">Delivery partners</Link>
            <Link href="/admin/overview">Admin center</Link>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© 2026 Dovan. All rights reserved.</span>
          <span className="flex items-center gap-2">
            <ShieldCheck size={13} /> Safe & secure shopping
          </span>
        </div>
      </div>
    </footer>
  );
}

export function MobileNav() {
  const pathname = usePathname() ?? "/";
  const { favorites, cart } = useDemo();
  const favoritesCount = new Set(favorites).size;
  const cartCount = Object.values(cart).reduce((sum, qty) => sum + (qty > 0 ? qty : 0), 0);
  const formatBadge = (count: number) => (count > 99 ? "99+" : String(count));

  return (
    <nav className="mobile-nav">
      <Link href="/" className={pathname === "/" ? "active" : ""}>
        <Home />
        Home
      </Link>
      <Link href="/shop" className={pathname === "/shop" ? "active" : ""}>
        <Grid2X2 />
        Shop
      </Link>
      <Link href="/wishlist" className={pathname === "/wishlist" ? "active" : ""}>
        <span className="mobile-nav-icon">
          <Heart />
          <AnimatedCounter
            count={favoritesCount}
            className="counter mobile-nav-counter"
            ariaLabel={`${favoritesCount} wishlist items`}
            display={formatBadge(favoritesCount)}
          />
        </span>
        Wishlist
      </Link>
      <Link href="/cart" className={pathname === "/cart" ? "active" : ""}>
        <span className="mobile-nav-icon">
          <ShoppingBag />
          <AnimatedCounter
            count={cartCount}
            className="counter mobile-nav-counter"
            ariaLabel={`${cartCount} items in cart`}
            display={formatBadge(cartCount)}
          />
        </span>
        Cart
      </Link>
      <Link
        href="/account/profile"
        className={pathname.startsWith("/account") ? "active" : ""}
      >
        <UserRound />
        Account
      </Link>
    </nav>
  );
}

type ProductCardInnerProps = {
  product: Product;
  liked: boolean;
  inCart: boolean;
  onAdd: (id: string) => void;
  onFavorite: (id: string) => void;
  cardRef?: (el: HTMLElement | null) => void;
  index?: number;
  stagger?: boolean;
  priority?: boolean;
};

const ProductCardInner = memo(function ProductCardInner({
  product: p,
  liked,
  inCart,
  onAdd,
  onFavorite,
  cardRef,
  index = 0,
  stagger = false,
  priority = false,
}: ProductCardInnerProps) {
  const [imgLoaded, setImgLoaded] = useState(false);
  const [justAdded, setJustAdded] = useState(false);
  const addedTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (addedTimerRef.current !== null) {
        window.clearTimeout(addedTimerRef.current);
      }
    };
  }, []);

  const handleAddClick = () => {
    onAdd(p.id);
    setJustAdded(true);
    if (addedTimerRef.current !== null) {
      window.clearTimeout(addedTimerRef.current);
    }
    addedTimerRef.current = window.setTimeout(() => {
      setJustAdded(false);
    }, 950);
  };

  const imageAsset =
    productImageAssets[p.image] ?? productImages[p.image] ?? "/test-file-stub.jpg";
  const cardStyle = stagger
    ? ({ "--stagger-index": Math.min(index, 11) } as CSSProperties)
    : undefined;

  return (
    <article
      className={`product-card${stagger ? " product-card--stagger" : ""}`}
      ref={cardRef}
      style={cardStyle}
    >
      {p.badge && <span className="product-badge">{p.badge}</span>}
      <button
        type="button"
        className={`favorite ${liked ? "is-favorite" : ""}`}
        aria-label={`${liked ? "Remove" : "Add"} ${p.name} ${liked ? "from" : "to"} favorites`}
        aria-pressed={liked}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          onFavorite(p.id);
        }}
      >
        <Heart size={20} strokeWidth={1.9} fill={liked ? "currentColor" : "none"} />
      </button>
      <Link href={`/product/${p.id}`} className="product-image">
        {!imgLoaded && <span className="product-image-skeleton" aria-hidden="true" />}
        <Image
          src={imageAsset}
          alt={p.name}
          width={220}
          height={220}
          sizes="(max-width: 767px) 160px, (max-width: 1100px) 200px, 220px"
          loading={priority ? "eager" : "lazy"}
          priority={priority}
          decoding="async"
          className={imgLoaded ? "is-loaded" : ""}
          onLoad={() => setImgLoaded(true)}
          onError={() => setImgLoaded(true)}
        />
      </Link>
      <p className="category">{p.category}</p>
      <Link href={`/product/${p.id}`}>
        <h3>{p.name}</h3>
      </Link>
      <p className="unit">{p.unit}</p>
      <div className="product-rating">
        <Star />
        <span>{p.rating}</span>
        <span className="text-muted-foreground">({p.reviews})</span>
      </div>
      <div className="flex justify-between items-center mt-auto pt-1 gap-1.5 relative">
        <div className="product-price">
          {money(p.price)}
          {p.original > p.price && <del>{money(p.original)}</del>}
        </div>
        <div className="relative inline-flex items-center">
          {justAdded && (
            <span className="added-feedback" role="status" aria-live="polite">
              Added
            </span>
          )}
          <Button
            className={`add-small${inCart ? " is-in-cart" : ""}${justAdded ? " is-just-added" : ""}`}
            size="icon"
            variant="secondary"
            onClick={handleAddClick}
            aria-label={`Add ${p.name} to cart`}
            disabled={p.stock === 0}
          >
            {inCart || justAdded ? <Check size={13} /> : <Plus size={14} />}
          </Button>
        </div>
      </div>
    </article>
  );
});

export function ProductCardSkeleton() {
  return (
    <div className="product-card product-card--skeleton" aria-hidden="true">
      <div className="product-image">
        <span className="product-image-skeleton" />
      </div>
      <span className="skeleton-line skeleton-line--xs" />
      <span className="skeleton-line skeleton-line--title" />
      <span className="skeleton-line skeleton-line--sm" />
      <span className="skeleton-line skeleton-line--xs" />
      <div className="flex justify-between items-center mt-auto pt-2 gap-1.5">
        <span className="skeleton-line skeleton-line--price" />
        <span className="skeleton-btn" />
      </div>
    </div>
  );
}

export function ProductGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="product-grid" aria-busy="true" aria-label="Loading products">
      {Array.from({ length: count }).map((_, idx) => (
        <ProductCardSkeleton key={idx} />
      ))}
    </div>
  );
}

export function ProductCard({
  product: p,
  cardRef,
}: {
  product: Product;
  cardRef?: (el: HTMLElement | null) => void;
}) {
  const { add, favorite, favorites, cart } = useDemo();
  return (
    <ProductCardInner
      product={p}
      liked={favorites.includes(p.id)}
      inCart={Boolean(cart[p.id])}
      onAdd={add}
      onFavorite={favorite}
      cardRef={cardRef}
    />
  );
}

const FLIP_EASING = "cubic-bezier(0.22, 1, 0.36, 1)";
const FLIP_DURATION_MS = 200;
const ENTER_DURATION_MS = 180;

export function ProductGrid({
  products,
  stagger = false,
  revealed = true,
  priorityCount = 0,
}: {
  products: Product[];
  stagger?: boolean;
  revealed?: boolean;
  priorityCount?: number;
}) {
  const { add, favorite, favorites, cart } = useDemo();
  const favoritesSet = useMemo(() => new Set(favorites), [favorites]);
  const itemRefs = useRef<Map<string, HTMLElement>>(new Map());
  const refCallbacks = useRef<Map<string, (el: HTMLElement | null) => void>>(new Map());
  const prevRectsRef = useRef<Map<string, { left: number; top: number }>>(new Map());
  const activeFlipAnimsRef = useRef<Map<string, Animation>>(new Map());
  const hasMountedRef = useRef(false);

  const getItemRef = useCallback((id: string) => {
    let cb = refCallbacks.current.get(id);
    if (!cb) {
      cb = (el: HTMLElement | null) => {
        if (el) {
          itemRefs.current.set(id, el);
        } else {
          itemRefs.current.delete(id);
        }
      };
      refCallbacks.current.set(id, cb);
    }
    return cb;
  }, []);

  useLayoutEffect(() => {
    const scrollX = window.scrollX || 0;
    const scrollY = window.scrollY || 0;
    const prefersReducedMotion =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const nextRects = new Map<string, { left: number; top: number }>();

    for (const product of products) {
      const el = itemRefs.current.get(product.id);
      if (!el) continue;

      const activeAnim = activeFlipAnimsRef.current.get(product.id);
      if (activeAnim) {
        activeAnim.cancel();
        activeFlipAnimsRef.current.delete(product.id);
      }

      const rect = el.getBoundingClientRect();
      const docLeft = rect.left + scrollX;
      const docTop = rect.top + scrollY;
      nextRects.set(product.id, { left: docLeft, top: docTop });

      if (!hasMountedRef.current || prefersReducedMotion || typeof el.animate !== "function") {
        continue;
      }

      const prev = prevRectsRef.current.get(product.id);
      if (prev) {
        const dx = prev.left - docLeft;
        const dy = prev.top - docTop;
        if (Math.abs(dx) > 0.5 || Math.abs(dy) > 0.5) {
          const anim = el.animate(
            [
              { transform: `translate3d(${dx}px, ${dy}px, 0)`, opacity: 0.9 },
              { transform: "translate3d(0, 0, 0)", opacity: 1 },
            ],
            {
              duration: FLIP_DURATION_MS,
              easing: FLIP_EASING,
            },
          );
          if (anim) activeFlipAnimsRef.current.set(product.id, anim);
        }
      } else {
        const anim = el.animate(
          [
            { transform: "translate3d(0, 8px, 0)", opacity: 0 },
            { transform: "translate3d(0, 0, 0)", opacity: 1 },
          ],
          {
            duration: ENTER_DURATION_MS,
            easing: FLIP_EASING,
          },
        );
        if (anim) activeFlipAnimsRef.current.set(product.id, anim);
      }
    }

    prevRectsRef.current = nextRects;
    hasMountedRef.current = true;
  }, [products]);

  return (
    <div
      className={`product-grid${stagger ? " product-grid--stagger" : ""}${revealed ? " is-revealed" : ""}`}
    >
      {products.map((p, idx) => (
        <ProductCardInner
          key={p.id}
          product={p}
          liked={favoritesSet.has(p.id)}
          inCart={Boolean(cart[p.id])}
          onAdd={add}
          onFavorite={favorite}
          cardRef={getItemRef(p.id)}
          index={idx}
          stagger={stagger}
          priority={idx < priorityCount}
        />
      ))}
    </div>
  );
}

export function RevealSection({
  className = "",
  initialVisible = false,
  children,
}: {
  className?: string;
  initialVisible?: boolean;
  children: ReactNode | ((revealed: boolean) => ReactNode);
}) {
  const { ref, revealed } = useScrollReveal<HTMLElement>({ initialVisible });

  return (
    <section
      ref={ref}
      className={`${className} reveal-section${revealed ? " is-revealed" : ""}`.trim()}
    >
      {typeof children === "function" ? children(revealed) : children}
    </section>
  );
}

export function SectionHeading({
  title,
  subtitle,
  search = {},
  className = "",
}: {
  title: string;
  subtitle?: string;
  search?: ShopSearch;
  className?: string;
}) {
  return (
    <div className={`section-heading flex-1 ${className}`.trim()}>
      <div>
        <h2>{title}</h2>
        {subtitle && <p>{subtitle}</p>}
      </div>
      <Link href={shopHref(search)} className="view-all">
        View all
        <ArrowRight size={14} />
      </Link>
    </div>
  );
}

export function Quantity({
  value,
  onChange,
}: {
  value: number;
  onChange: (amount: number) => void;
}) {
  const [draft, setDraft] = useState(String(value));
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    if (!focused) {
      setDraft(String(value));
    }
  }, [value, focused]);

  const commitValue = (raw: string) => {
    const cleaned = raw.replace(/\D/g, "");
    setDraft(cleaned);
    if (!cleaned) return;
    const next = Number(cleaned);
    if (next >= 1 && next !== value) {
      onChange(next - value);
    }
  };

  return (
    <div className="quantity">
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label="Decrease quantity"
        onClick={() => onChange(-1)}
      >
        <Minus size={12} />
      </Button>
      <input
        type="text"
        inputMode="numeric"
        pattern="[0-9]*"
        aria-label="Quantity"
        value={focused ? draft : String(value)}
        onFocus={(e) => {
          setFocused(true);
          setDraft(String(value));
          e.currentTarget.select();
        }}
        onChange={(e) => commitValue(e.target.value)}
        onBlur={() => {
          setFocused(false);
          setDraft(String(value));
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.currentTarget.blur();
          }
        }}
      />
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label="Increase quantity"
        onClick={() => onChange(1)}
      >
        <Plus size={12} />
      </Button>
    </div>
  );
}

export function Breadcrumb({ items }: { items: string[] }) {
  return (
    <div className="breadcrumb">
      <Link href="/">Home</Link>
      {items.map((x, i) => (
        <span key={i} className="flex items-center gap-2">
          <ChevronRight size={12} />
          {x}
        </span>
      ))}
    </div>
  );
}

export function Status({ value }: { value: string }) {
  return (
    <span
      className={`status ${["Pending", "Preparing", "Assigned", "In transit", "Open", "Pending review"].includes(value) ? "pending" : ""} ${["Rejected", "Cancelled", "Offline"].includes(value) ? "rejected" : ""}`}
    >
      <span className="h-1 w-1 rounded-full bg-current" />
      {value}
    </span>
  );
}

export function Empty({
  title,
  text,
  icon = ShoppingBag,
}: {
  title: string;
  text: string;
  icon?: typeof ShoppingBag;
}) {
  const Icon = icon;
  return (
    <div className="empty-state">
      <Icon size={40} strokeWidth={1.3} />
      <h2>{title}</h2>
      <p>{text}</p>
      <Button asChild>
        <Link href="/shop">
          Explore fresh finds
          <ArrowRight />
        </Link>
      </Button>
    </div>
  );
}
