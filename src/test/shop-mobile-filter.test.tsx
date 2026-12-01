import "@testing-library/jest-dom/jest-globals";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, jest } from "@jest/globals";
import { DemoProvider } from "@/lib/dovan/store";
import { ShopView } from "@/components/dovan/shop-view";
import type { Product } from "@/lib/dovan/catalog";

let mockSearchParams = new URLSearchParams();

jest.mock("next/navigation", () => ({
  useRouter: () => ({
    push: jest.fn(),
    replace: jest.fn(),
    refresh: jest.fn(),
    back: jest.fn(),
    prefetch: jest.fn(),
  }),
  usePathname: () => "/shop",
  useSearchParams: () => mockSearchParams,
}));

jest.mock("@/components/dovan/shared", () => {
  const actual = jest.requireActual<typeof import("@/components/dovan/shared")>(
    "@/components/dovan/shared",
  );
  return {
    ...actual,
    ProductGrid: ({ products }: { products: Product[] }) => (
      <div data-testid="product-grid">
        {products.map((p) => (
          <div key={p.id} data-testid="product-item">
            {p.name}
          </div>
        ))}
      </div>
    ),
  };
});

describe("ShopView mobile filter bottom sheet", () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.sessionStorage.clear();
    document.body.style.overflow = "";
    mockSearchParams = new URLSearchParams();
  });

  it("opens as a dialog bottom sheet, locks body scroll, applies filters, shows active count, preserves state on close, and resets", () => {
    render(
      <DemoProvider>
        <ShopView />
      </DemoProvider>,
    );

    const trigger = screen.getByRole("button", { name: /^Filters/i });
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("dialog", { name: "Filters" })).not.toBeInTheDocument();

    // Open mobile filter sheet
    fireEvent.click(trigger);

    const dialog = screen.getByRole("dialog", { name: "Filters" });
    expect(dialog).toBeInTheDocument();
    expect(dialog).toHaveAttribute("data-state", "open");
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(document.body.style.overflow).toBe("hidden");

    // Select a category chip & rating inside the sheet
    const dairyChip = within(dialog).getByRole("button", { name: "Dairy & Eggs" });
    fireEvent.click(dairyChip);
    expect(dairyChip).toHaveAttribute("aria-pressed", "true");

    const ratingCheckbox = within(dialog).getByLabelText(/4.8 stars & above/i);
    fireEvent.click(ratingCheckbox);
    expect(ratingCheckbox).toBeChecked();

    // Apply Filters updates results, closes sheet, unlocks scroll, and displays active count
    fireEvent.click(within(dialog).getByRole("button", { name: "Apply Filters" }));
    expect(dialog).toHaveAttribute("data-state", "closed");
    expect(document.body.style.overflow).toBe("");
    expect(screen.getByLabelText("2 active filters")).toHaveTextContent("2");

    // Re-opening preserves applied filters; closing with X discards unapplied draft changes
    fireEvent.click(trigger);
    const reopenedDialog = screen.getByRole("dialog", { name: "Filters" });
    expect(within(reopenedDialog).getByRole("button", { name: "Dairy & Eggs" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(within(reopenedDialog).getByLabelText(/4.8 stars & above/i)).toBeChecked();

    // Change category in draft, then close via X without applying
    fireEvent.click(within(reopenedDialog).getByRole("button", { name: "Bakery" }));
    fireEvent.click(within(reopenedDialog).getByRole("button", { name: "Close filters" }));
    expect(reopenedDialog).toHaveAttribute("data-state", "closed");
    expect(screen.getByLabelText("2 active filters")).toHaveTextContent("2");

    // Re-open and click Reset -> clears all filters and active count
    fireEvent.click(trigger);
    const resetDialog = screen.getByRole("dialog", { name: "Filters" });
    fireEvent.click(within(resetDialog).getByRole("button", { name: "Reset" }));
    expect(within(resetDialog).getByRole("button", { name: "All products" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(within(resetDialog).getByLabelText(/4.8 stars & above/i)).not.toBeChecked();
    expect(screen.queryByLabelText(/active filters/i)).not.toBeInTheDocument();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it("stays mounted during exit transition, supports immediate reopen mid-close, and unmounts after exit finishes", () => {
    jest.useFakeTimers();

    render(
      <DemoProvider>
        <ShopView />
      </DemoProvider>,
    );

    const trigger = screen.getByRole("button", { name: /^Filters/i });
    fireEvent.click(trigger);

    const dialog = screen.getByRole("dialog", { name: "Filters" });
    expect(dialog).toHaveAttribute("data-state", "open");
    expect(dialog).toHaveAttribute("data-visible", "false");

    // Advance two animation frames so entry transition activates
    act(() => {
      jest.advanceTimersByTime(40);
    });
    expect(dialog).toHaveAttribute("data-visible", "true");

    // Close via backdrop click -> stays mounted while animating out
    const backdrop = document.querySelector(".filter-sheet-backdrop");
    expect(backdrop).not.toBeNull();
    fireEvent.click(backdrop!);
    expect(dialog).toHaveAttribute("data-state", "closed");
    expect(dialog).toHaveAttribute("data-visible", "false");
    expect(screen.getByRole("dialog", { name: "Filters" })).toBeInTheDocument();

    // Immediately reopen mid-close -> cancels unmount and transitions back open
    act(() => {
      jest.advanceTimersByTime(100);
    });
    fireEvent.click(trigger);
    expect(dialog).toHaveAttribute("data-state", "open");
    act(() => {
      jest.advanceTimersByTime(40);
    });
    expect(dialog).toHaveAttribute("data-visible", "true");

    // Close again and let exit duration complete -> unmounts cleanly
    fireEvent.click(within(dialog).getByRole("button", { name: "Close filters" }));
    expect(dialog).toHaveAttribute("data-state", "closed");
    act(() => {
      jest.advanceTimersByTime(320);
    });
    expect(screen.queryByRole("dialog", { name: "Filters" })).not.toBeInTheDocument();
  });

  it("shows Clear filters only when at least one filter is applied", () => {
    render(
      <DemoProvider>
        <ShopView />
      </DemoProvider>,
    );

    expect(screen.queryByRole("button", { name: /Clear filters/i })).not.toBeInTheDocument();

    fireEvent.click(screen.getByLabelText("Dairy & Eggs"));
    const clearBtn = screen.getByRole("button", { name: /Clear filters/i });
    expect(clearBtn).toBeInTheDocument();

    fireEvent.click(clearBtn);
    expect(screen.queryByRole("button", { name: /Clear filters/i })).not.toBeInTheDocument();
  });
});
