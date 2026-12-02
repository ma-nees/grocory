import "@testing-library/jest-dom/jest-globals";
import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import { DemoProvider, useDemo } from "@/lib/dovan/store";
import { CartView } from "@/components/dovan/cart-view";
import { CheckoutView } from "@/components/dovan/checkout-view";
import { HomeView } from "@/components/dovan/home-view";
import { ProductDetailView } from "@/components/dovan/product-detail-view";
import { WishlistView } from "@/components/dovan/wishlist-view";
import { MobileNav, ProductCard, ProductGrid, ProductGridSkeleton, shopHref } from "@/components/dovan/shared";
import { initialProducts } from "@/lib/dovan/catalog";

let mockSearchParams = new URLSearchParams();

jest.mock("next/navigation", () => ({
  useRouter: () => ({
    push: jest.fn(),
    replace: jest.fn(),
    refresh: jest.fn(),
    back: jest.fn(),
    prefetch: jest.fn(),
  }),
  usePathname: () => "/",
  useSearchParams: () => mockSearchParams,
}));

describe("Next.js storefront views & routing helpers", () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.sessionStorage.clear();
    mockSearchParams = new URLSearchParams();
  });

  it("builds clean shop query URLs", () => {
    expect(shopHref()).toBe("/shop");
    expect(shopHref({ deals: true })).toBe("/shop?deals=true");
    expect(shopHref({ category: "Dairy & Eggs", sort: "low" })).toBe(
      "/shop?category=Dairy+%26+Eggs&sort=low",
    );
  });

  it("renders the homepage storefront inside DemoProvider", () => {
    render(
      <DemoProvider>
        <HomeView />
      </DemoProvider>,
    );

    expect(screen.getByText(/Fresh finds\./i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Shop fresh now/i })).toHaveAttribute("href", "/shop");
  });

  it("renders product details for a valid catalog item", () => {
    render(
      <DemoProvider>
        <ProductDetailView id="avocado" />
      </DemoProvider>,
    );

    expect(screen.getByRole("heading", { name: /Fresh Hass Avocado/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Buy now/i })).toHaveAttribute(
      "href",
      "/checkout?buyNow=avocado&qty=1",
    );
  });

  it("renders all wishlist products, units, and live unique count updates", () => {
    window.localStorage.setItem(
      "dovan-demo-v1",
      JSON.stringify({ favorites: ["avocado", "avocado", "banana", "strawberry"] }),
    );

    function WishlistHarness() {
      const { favorite } = useDemo();
      return (
        <>
          <button type="button" onClick={() => favorite("milk")}>
            Favorite milk
          </button>
          <WishlistView />
        </>
      );
    }

    render(
      <DemoProvider>
        <WishlistHarness />
      </DemoProvider>,
    );

    expect(screen.getByRole("heading", { name: /Wishlist\s*\(3\)/i })).toBeInTheDocument();
    expect(screen.getByText(/Fresh Hass Avocado/i)).toBeInTheDocument();
    expect(screen.getByText("2 pcs")).toBeInTheDocument();
    expect(screen.getByText(/Organic Bananas/i)).toBeInTheDocument();
    expect(screen.getByText("1 dozen")).toBeInTheDocument();
    expect(screen.getByText(/Sweet Strawberries/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Favorite milk/i }));
    expect(screen.getByRole("heading", { name: /Wishlist\s*\(4\)/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Add Fresh Hass Avocado to cart/i }));
    expect(screen.getByRole("button", { name: /Add Fresh Hass Avocado to cart/i })).toHaveTextContent(
      /Add \(1\)/i,
    );
    expect(screen.getByRole("heading", { name: /Wishlist\s*\(4\)/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Remove Fresh Hass Avocado from wishlist/i }));

    expect(screen.getByRole("heading", { name: /Wishlist\s*\(3\)/i })).toBeInTheDocument();
    expect(screen.queryByText(/Fresh Hass Avocado/i)).not.toBeInTheDocument();
  });

  it("renders empty state on wishlist when no items are saved", () => {
    render(
      <DemoProvider>
        <WishlistView />
      </DemoProvider>,
    );

    expect(screen.getByRole("heading", { name: /Wishlist\s*\(0\)/i })).toBeInTheDocument();
    expect(screen.getByText(/Your wishlist is waiting/i)).toBeInTheDocument();
  });

  it("displays live Wishlist and Cart quantity badges in MobileNav", () => {
    window.localStorage.setItem(
      "dovan-demo-v1",
      JSON.stringify({
        favorites: ["avocado", "strawberry"],
        cart: { banana: 2, strawberry: 3 },
      }),
    );

    function NavHarness() {
      const { add, favorite } = useDemo();
      return (
        <>
          <button type="button" onClick={() => favorite("milk")}>
            Add fav
          </button>
          <button type="button" onClick={() => add("avocado", 1)}>
            Add cart
          </button>
          <MobileNav />
        </>
      );
    }

    render(
      <DemoProvider>
        <NavHarness />
      </DemoProvider>,
    );

    expect(screen.getByLabelText("2 wishlist items")).toHaveTextContent("2");
    expect(screen.getByLabelText("5 items in cart")).toHaveTextContent("5");

    fireEvent.click(screen.getByRole("button", { name: /Add fav/i }));
    fireEvent.click(screen.getByRole("button", { name: /Add cart/i }));

    expect(screen.getByLabelText("3 wishlist items")).toHaveTextContent("3");
    expect(screen.getByLabelText("6 items in cart")).toHaveTextContent("6");
  });

  it("toggles wishlist from ProductCard and syncs with MobileNav", () => {
    const avocado = initialProducts[0];
    if (!avocado) throw new Error("Expected initialProducts[0] to exist");
    render(
      <DemoProvider>
        <ProductCard product={avocado} />
        <MobileNav />
      </DemoProvider>,
    );

    const addBtn = screen.getByRole("button", {
      name: new RegExp(`Add ${avocado.name} to favorites`, "i"),
    });
    expect(addBtn).toHaveAttribute("aria-pressed", "false");
    expect(screen.queryByLabelText(/^\d+ wishlist items$/i)).not.toBeInTheDocument();

    fireEvent.click(addBtn);

    const removeBtn = screen.getByRole("button", {
      name: new RegExp(`Remove ${avocado.name} from favorites`, "i"),
    });
    expect(removeBtn).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByLabelText("1 wishlist items")).toHaveTextContent("1");

    fireEvent.click(removeBtn);
    expect(screen.queryByLabelText(/^\d+ wishlist items$/i)).not.toBeInTheDocument();
  });

  it("asks for confirmation before deleting an item from CartView", () => {
    window.localStorage.setItem(
      "dovan-demo-v1",
      JSON.stringify({ cart: { avocado: 2 } }),
    );

    render(
      <DemoProvider>
        <CartView />
      </DemoProvider>,
    );

    expect(screen.getByText(/Fresh Hass Avocado/i)).toBeInTheDocument();

    const qtyInput = screen.getByRole("textbox", { name: /Quantity/i });
    expect(qtyInput).toHaveValue("2");
    fireEvent.focus(qtyInput);
    fireEvent.change(qtyInput, { target: { value: "5" } });
    fireEvent.blur(qtyInput);
    expect(qtyInput).toHaveValue("5");

    fireEvent.click(screen.getByRole("button", { name: /Remove Fresh Hass Avocado/i }));
    expect(screen.getByRole("dialog", { name: /Remove item from basket\?/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Cancel/i }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByText(/Fresh Hass Avocado/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Remove Fresh Hass Avocado/i }));
    fireEvent.click(screen.getByRole("button", { name: /^Remove$/i }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByText(/Your basket is waiting/i)).toBeInTheDocument();
  });

  it("checks out only the buyNow product in CheckoutView without touching existing cart", () => {
    window.localStorage.setItem(
      "dovan-demo-v1",
      JSON.stringify({ cart: { banana: 2, milk: 1, bread: 1 } }),
    );
    mockSearchParams = new URLSearchParams("buyNow=avocado&qty=3");

    function DirectBuyProbe() {
      const { cart, orders } = useDemo();
      return (
        <>
          <span data-testid="cart-json">{JSON.stringify(cart)}</span>
          <span data-testid="latest-order-items">{JSON.stringify(orders[0]?.items ?? [])}</span>
          <CheckoutView />
        </>
      );
    }

    render(
      <DemoProvider>
        <DirectBuyProbe />
      </DemoProvider>,
    );

    expect(screen.getByText(/Fresh Hass Avocado/i)).toBeInTheDocument();
    expect(screen.getByText(/2 pcs × 3/i)).toBeInTheDocument();
    expect(screen.queryByText(/Organic Bananas/i)).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Continue/i }));
    fireEvent.click(screen.getByRole("button", { name: /Continue/i }));
    fireEvent.click(screen.getByRole("button", { name: /Place demo order/i }));

    expect(screen.getByText(/is confirmed\./i)).toBeInTheDocument();
    expect(screen.getByText(/Order Receipt/i)).toBeInTheDocument();
    expect(screen.getByText(/Items ordered \(3\)/i)).toBeInTheDocument();
    expect(screen.getByText(/House 24, Lazimpat Road, Kathmandu/i)).toBeInTheDocument();
    expect(screen.getByTestId("latest-order-items")).toHaveTextContent(
      JSON.stringify([{ id: "avocado", quantity: 3 }]),
    );
    expect(screen.getByTestId("cart-json")).toHaveTextContent(
      JSON.stringify({ banana: 2, milk: 1, bread: 1 }),
    );
  });

  it("supports direct buy when cart is empty and regular checkout when buyNow is absent", () => {
    mockSearchParams = new URLSearchParams("buyNow=banana&qty=2");

    const { unmount } = render(
      <DemoProvider>
        <CheckoutView />
      </DemoProvider>,
    );

    expect(screen.getByText(/Organic Bananas/i)).toBeInTheDocument();
    expect(screen.getByText(/1 dozen × 2/i)).toBeInTheDocument();
    unmount();

    window.localStorage.setItem(
      "dovan-demo-v1",
      JSON.stringify({ cart: { banana: 2, avocado: 1 } }),
    );
    mockSearchParams = new URLSearchParams();

    render(
      <DemoProvider>
        <CheckoutView />
      </DemoProvider>,
    );

    expect(screen.getByText(/Organic Bananas/i)).toBeInTheDocument();
    expect(screen.getByText(/Fresh Hass Avocado/i)).toBeInTheDocument();
  });

  it("animates product reordering with FLIP transforms and respects prefers-reduced-motion", () => {
    const first = initialProducts[0];
    const second = initialProducts[1];
    if (!first || !second) throw new Error("Expected at least two products");

    const animateMock = jest.fn();
    const originalAnimate = HTMLElement.prototype.animate;
    HTMLElement.prototype.animate = animateMock as unknown as typeof HTMLElement.prototype.animate;

    const originalGetBCR = HTMLElement.prototype.getBoundingClientRect;
    let swapped = false;
    HTMLElement.prototype.getBoundingClientRect = function () {
      const heading = this.querySelector("h3")?.textContent ?? "";
      const isFirst = heading === first.name;
      const col = swapped ? (isFirst ? 1 : 0) : isFirst ? 0 : 1;
      return {
        left: col * 240,
        top: 0,
        right: col * 240 + 220,
        bottom: 300,
        width: 220,
        height: 300,
        x: col * 240,
        y: 0,
        toJSON: () => ({}),
      } as DOMRect;
    };

    try {
      const { rerender } = render(
        <DemoProvider>
          <ProductGrid products={[first, second]} />
        </DemoProvider>,
      );

      expect(animateMock).not.toHaveBeenCalled();

      swapped = true;
      rerender(
        <DemoProvider>
          <ProductGrid products={[second, first]} />
        </DemoProvider>,
      );

      expect(animateMock).toHaveBeenCalledTimes(2);
      expect(animateMock).toHaveBeenCalledWith(
        [
          { transform: "translate3d(-240px, 0px, 0)", opacity: 0.9 },
          { transform: "translate3d(0, 0, 0)", opacity: 1 },
        ],
        { duration: 200, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
      );

      animateMock.mockClear();
      const originalMatchMedia = window.matchMedia;
      window.matchMedia = jest.fn((query: unknown) => ({
        matches: query === "(prefers-reduced-motion: reduce)",
        media: String(query),
        onchange: null,
        addListener: jest.fn(),
        removeListener: jest.fn(),
        addEventListener: jest.fn(),
        removeEventListener: jest.fn(),
        dispatchEvent: jest.fn(),
      })) as unknown as typeof window.matchMedia;

      swapped = false;
      rerender(
        <DemoProvider>
          <ProductGrid products={[first, second]} />
        </DemoProvider>,
      );

      expect(animateMock).not.toHaveBeenCalled();
      window.matchMedia = originalMatchMedia;
    } finally {
      HTMLElement.prototype.animate = originalAnimate;
      HTMLElement.prototype.getBoundingClientRect = originalGetBCR;
    }
  });

  it("switches homepage quick-filter categories without reload and shows Add-to-Cart feedback", () => {
    render(
      <DemoProvider>
        <HomeView />
      </DemoProvider>,
    );

    const dairyTab = screen.getByRole("tab", { name: "Dairy & Eggs" });
    expect(dairyTab).toHaveAttribute("aria-selected", "false");
    fireEvent.click(dairyTab);
    expect(dairyTab).toHaveAttribute("aria-selected", "true");

    const avocado = initialProducts[0];
    if (!avocado) throw new Error("Expected initialProducts[0] to exist");
    const addButtons = screen.getAllByRole("button", {
      name: new RegExp(`Add ${avocado.name} to cart`, "i"),
    });
    fireEvent.click(addButtons[0]!);
    expect(screen.getByRole("status")).toHaveTextContent("Added");
  });

  it("renders accessible skeleton placeholders via ProductGridSkeleton", () => {
    render(<ProductGridSkeleton count={4} />);
    const grid = screen.getByLabelText("Loading products");
    expect(grid).toHaveAttribute("aria-busy", "true");
    expect(grid.querySelectorAll(".product-card--skeleton")).toHaveLength(4);
  });
});
