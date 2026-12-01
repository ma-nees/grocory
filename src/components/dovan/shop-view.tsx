"use client";

import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  SlidersHorizontal,
  Star,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ProductGrid, Empty, shopHref, type ShopSearch } from "@/components/dovan/shared";
import { useDemo } from "@/lib/dovan/store";
import { categories, money } from "@/lib/dovan/catalog";

function parseShopSearch(searchParams: Pick<URLSearchParams, "get">): ShopSearch {
  const q = searchParams.get("q") ?? undefined;
  const category = searchParams.get("category") ?? undefined;
  const deals = searchParams.get("deals") === "true" ? true : undefined;
  const sort = searchParams.get("sort") ?? undefined;
  return {
    ...(q ? { q } : {}),
    ...(category ? { category } : {}),
    ...(deals ? { deals: true } : {}),
    ...(sort ? { sort } : {}),
  };
}

export function ShopView() {
  const searchParams = useSearchParams();
  const { products } = useDemo();
  const searchParamsKey = searchParams.toString();

  const [params, setParams] = useState<ShopSearch>(() => parseShopSearch(searchParams));
  const [maxPrice, setMaxPrice] = useState(500);
  const [available, setAvailable] = useState(false);
  const [rated, setRated] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [filtersMounted, setFiltersMounted] = useState(false);
  const [sheetVisible, setSheetVisible] = useState(false);
  const [sheetAnimating, setSheetAnimating] = useState(false);
  const [draftCategory, setDraftCategory] = useState<string | undefined>(params.category);
  const [draftMaxPrice, setDraftMaxPrice] = useState(maxPrice);
  const [draftAvailable, setDraftAvailable] = useState(available);
  const [draftRated, setDraftRated] = useState(rated);
  const [page, setPage] = useState(1);

  useEffect(() => {
    setParams(parseShopSearch(new URLSearchParams(searchParamsKey)));
    setPage(1);
  }, [searchParamsKey]);

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (filtersOpen) {
      setFiltersMounted(true);
      if (prefersReducedMotion) {
        setSheetVisible(true);
        setSheetAnimating(false);
        return;
      }
      setSheetAnimating(true);
      let raf2 = 0;
      const raf1 = window.requestAnimationFrame(() => {
        raf2 = window.requestAnimationFrame(() => {
          setSheetVisible(true);
        });
      });
      return () => {
        window.cancelAnimationFrame(raf1);
        window.cancelAnimationFrame(raf2);
      };
    }

    if (!filtersMounted) return;
    setSheetVisible(false);
    if (prefersReducedMotion) {
      setSheetAnimating(false);
      setFiltersMounted(false);
      return;
    }
    setSheetAnimating(true);
    const timer = window.setTimeout(() => {
      setSheetAnimating(false);
      setFiltersMounted(false);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [filtersOpen, filtersMounted]);

  useEffect(() => {
    if (!filtersOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setFiltersOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [filtersOpen]);

  const sort = params.sort ?? "featured";

  const filtered = useMemo(() => {
    const queryLower = params.q?.toLowerCase();
    const list = products.filter(
      (p) =>
        p.status === "Approved" &&
        (!params.category || p.category === params.category) &&
        (!queryLower || p.name.toLowerCase().includes(queryLower)) &&
        p.price <= maxPrice &&
        (!available || p.stock > 0) &&
        (!rated || p.rating >= 4.8) &&
        (!params.deals || p.original > p.price),
    );
    if (sort === "featured") return list;
    return list.sort((a, b) =>
      sort === "low"
        ? a.price - b.price
        : sort === "high"
          ? b.price - a.price
          : sort === "rating"
            ? b.rating - a.rating
            : sort === "new"
              ? b.id.localeCompare(a.id)
              : 0,
    );
  }, [products, params.category, params.q, params.deals, maxPrice, available, rated, sort]);

  const pageProducts = useMemo(() => filtered.slice((page - 1) * 8, page * 8), [filtered, page]);

  const update = useCallback((values: ShopSearch) => {
    setPage(1);
    setParams(values);
    const nextHref = shopHref(values);
    if (typeof window !== "undefined" && window.location.pathname === "/shop") {
      window.history.replaceState(null, "", nextHref);
    }
  }, []);

  const activeFilterCount =
    (params.category ? 1 : 0) + (maxPrice < 500 ? 1 : 0) + (available ? 1 : 0) + (rated ? 1 : 0);
  const hasActiveFilters = activeFilterCount > 0 || Boolean(params.q || params.deals);

  const clearAllFilters = useCallback(() => {
    setMaxPrice(500);
    setAvailable(false);
    setRated(false);
    update({});
  }, [update]);

  const openFilterSheet = useCallback(() => {
    setDraftCategory(params.category);
    setDraftMaxPrice(maxPrice);
    setDraftAvailable(available);
    setDraftRated(rated);
    setFiltersMounted(true);
    setFiltersOpen(true);
  }, [params.category, maxPrice, available, rated]);

  const closeFilterSheet = useCallback(() => {
    setFiltersOpen(false);
  }, []);

  const resetFilterSheet = useCallback(() => {
    setDraftCategory(undefined);
    setDraftMaxPrice(500);
    setDraftAvailable(false);
    setDraftRated(false);
    clearAllFilters();
  }, [clearAllFilters]);

  const applyFilterSheet = useCallback(() => {
    setMaxPrice(draftMaxPrice);
    setAvailable(draftAvailable);
    setRated(draftRated);
    if (draftCategory) {
      update({ ...params, category: draftCategory });
    } else {
      const { category: _removed, ...rest } = params;
      update(rest);
    }
    setFiltersOpen(false);
  }, [draftCategory, draftMaxPrice, draftAvailable, draftRated, params, update]);

  return (
    <main className="container-dovan pt-6">
      <h1 className="page-title">
        {params.q
          ? `Results for “${params.q}”`
          : (params.category ?? (params.deals ? "Special deals" : "Fresh finds for every day"))}
      </h1>
      <p className="page-subtitle">
        Good food, thoughtful essentials, and your next favorite find.
      </p>
      <div className="listing-layout">
        <aside className="listing-filters">
          <div className="filter-block pt-0">
            <h3>Categories</h3>
            <label>
              <input
                type="radio"
                name="category"
                checked={!params.category}
                onChange={() => {
                  const { category: _removed, ...rest } = params;
                  update(rest);
                }}
              />
              All products
            </label>
            {categories.map((c) => (
              <label key={c}>
                <input
                  type="radio"
                  name="category"
                  checked={params.category === c}
                  onChange={() => update({ ...params, category: c })}
                />
                {c}
              </label>
            ))}
          </div>
          <div className="filter-block">
            <div className="flex items-center justify-between gap-2 mb-3">
              <h3 className="!mb-0">Price range</h3>
              <PriceInput
                value={maxPrice}
                ariaLabel="Maximum price amount"
                onChange={(next) => {
                  setMaxPrice(next);
                  setPage(1);
                }}
              />
            </div>
            <input
              type="range"
              min={0}
              max={500}
              step={10}
              value={maxPrice}
              aria-label="Maximum price"
              onChange={(e) => {
                setMaxPrice(Number(e.target.value));
                setPage(1);
              }}
              className="w-full"
            />
            <div className="flex justify-between text-xs mt-3">
              <span>Rs. 0</span>
              <span>{money(maxPrice)}</span>
            </div>
          </div>
          <div className="filter-block">
            <h3>Availability & rating</h3>
            <label>
              <input
                type="checkbox"
                checked={available}
                onChange={(e) => {
                  setAvailable(e.target.checked);
                  setPage(1);
                }}
              />
              In stock only
            </label>
            <label>
              <input
                type="checkbox"
                checked={rated}
                onChange={(e) => {
                  setRated(e.target.checked);
                  setPage(1);
                }}
              />
              4.8 stars & above
            </label>
          </div>
          {hasActiveFilters && (
            <Button variant="ghost" className="mt-3 text-xs" onClick={clearAllFilters}>
              Clear filters <X size={12} />
            </Button>
          )}
        </aside>
        <section>
          <div className="flex justify-between items-center gap-3 mb-6">
            <span className="text-xs text-muted-foreground">{filtered.length} products found</span>
            <Button
              variant="outline"
              size="sm"
              className="md:hidden mobile-filter-trigger"
              aria-haspopup="dialog"
              aria-expanded={filtersOpen}
              onClick={() => (filtersOpen ? closeFilterSheet() : openFilterSheet())}
            >
              <SlidersHorizontal size={14} />
              <span>Filters</span>
              {activeFilterCount > 0 && (
                <span
                  className="mobile-filter-count"
                  aria-label={`${activeFilterCount} active filters`}
                >
                  {activeFilterCount}
                </span>
              )}
            </Button>
            <SortSelect
              value={sort}
              onChange={(nextSort) => update({ ...params, sort: nextSort })}
            />
          </div>
          {pageProducts.length ? (
            <ProductGrid products={pageProducts} />
          ) : (
            <Empty
              title="No fresh finds here yet"
              text="Try another category or a wider price range."
            />
          )}
          <div className="flex justify-between items-center mt-8 text-xs text-muted-foreground">
            <span>
              Showing {filtered.length ? (page - 1) * 8 + 1 : 0}–
              {Math.min(page * 8, filtered.length)} of {filtered.length}
            </span>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="icon"
                aria-label="Previous page"
                disabled={page === 1}
                onClick={() => setPage(page - 1)}
              >
                <ArrowLeft />
              </Button>
              <Button variant="secondary" size="icon">
                {page}
              </Button>
              <Button
                variant="outline"
                size="icon"
                aria-label="Next page"
                disabled={page * 8 >= filtered.length}
                onClick={() => setPage(page + 1)}
              >
                <ArrowRight />
              </Button>
            </div>
          </div>
        </section>
      </div>
      {filtersMounted && (
        <>
          <div
            className="filter-sheet-backdrop md:hidden"
            data-state={filtersOpen ? "open" : "closed"}
            data-visible={sheetVisible ? "true" : "false"}
            aria-hidden="true"
            onClick={closeFilterSheet}
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Filters"
            data-state={filtersOpen ? "open" : "closed"}
            data-visible={sheetVisible ? "true" : "false"}
            data-animating={sheetAnimating ? "true" : "false"}
            onTransitionEnd={(e) => {
              if (e.target !== e.currentTarget || e.propertyName !== "transform") return;
              setSheetAnimating(false);
              if (!filtersOpen) {
                setFiltersMounted(false);
              }
            }}
            className="filter-sheet md:hidden"
          >
            <div className="filter-sheet-header">
              <h2>Filters</h2>
              <button
                type="button"
                className="filter-sheet-close"
                aria-label="Close filters"
                onClick={closeFilterSheet}
              >
                <X size={18} />
              </button>
            </div>
            <div className="filter-sheet-body">
              <div className="filter-sheet-section">
                <h3>Categories</h3>
                <div className="filter-chip-group" role="group" aria-label="Categories">
                  <button
                    type="button"
                    aria-pressed={!draftCategory}
                    className={`filter-chip${!draftCategory ? " active" : ""}`}
                    onClick={() => setDraftCategory(undefined)}
                  >
                    All products
                  </button>
                  {categories.map((c) => {
                    const active = draftCategory === c;
                    return (
                      <button
                        key={c}
                        type="button"
                        aria-pressed={active}
                        className={`filter-chip${active ? " active" : ""}`}
                        onClick={() => setDraftCategory(c)}
                      >
                        {c}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="filter-sheet-section">
                <div className="filter-sheet-price-head">
                  <h3>Price range</h3>
                  <PriceInput
                    value={draftMaxPrice}
                    ariaLabel="Maximum price amount"
                    onChange={setDraftMaxPrice}
                  />
                </div>
                <input
                  type="range"
                  min={0}
                  max={500}
                  step={10}
                  value={draftMaxPrice}
                  aria-label="Maximum price"
                  onChange={(e) => setDraftMaxPrice(Number(e.target.value))}
                  className="filter-sheet-range"
                />
                <div className="filter-sheet-price-bounds">
                  <span>Rs. 0</span>
                  <span>{money(draftMaxPrice)}</span>
                </div>
              </div>
              <div className="filter-sheet-section">
                <h3>Availability</h3>
                <label className="filter-sheet-toggle">
                  <input
                    type="checkbox"
                    checked={draftAvailable}
                    onChange={(e) => setDraftAvailable(e.target.checked)}
                  />
                  <span>In stock only</span>
                </label>
              </div>
              <div className="filter-sheet-section">
                <h3>Ratings</h3>
                <label className="filter-sheet-toggle">
                  <input
                    type="checkbox"
                    checked={draftRated}
                    onChange={(e) => setDraftRated(e.target.checked)}
                  />
                  <span className="inline-flex items-center gap-1.5">
                    <Star size={13} className="fill-current text-amber-500" />
                    4.8 stars & above
                  </span>
                </label>
              </div>
            </div>
            <div className="filter-sheet-footer">
              <Button type="button" variant="outline" className="flex-1" onClick={resetFilterSheet}>
                Reset
              </Button>
              <Button type="button" className="flex-1" onClick={applyFilterSheet}>
                Apply Filters
              </Button>
            </div>
          </div>
        </>
      )}
    </main>
  );
}

function PriceInput({
  value,
  onChange,
  ariaLabel,
}: {
  value: number;
  onChange: (next: number) => void;
  ariaLabel: string;
}) {
  const [draft, setDraft] = useState(String(value));
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    if (!focused) {
      setDraft(String(value));
    }
  }, [value, focused]);

  return (
    <label className="price-range-input-wrap">
      <span>Rs.</span>
      <input
        type="text"
        inputMode="numeric"
        pattern="[0-9]*"
        aria-label={ariaLabel}
        value={focused ? draft : String(value)}
        onFocus={(e) => {
          setFocused(true);
          setDraft(String(value));
          e.currentTarget.select();
        }}
        onChange={(e) => {
          const cleaned = e.target.value.replace(/\D/g, "");
          setDraft(cleaned);
          if (!cleaned) return;
          const clamped = Math.max(0, Math.min(500, Number(cleaned)));
          if (clamped !== value) {
            onChange(clamped);
          }
        }}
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
    </label>
  );
}

const SORT_OPTIONS = [
  ["featured", "Sort: Featured"],
  ["low", "Price: Low to high"],
  ["high", "Price: High to low"],
  ["rating", "Top rated"],
  ["new", "Newest arrivals"],
] as const;

function SortSelect({ value, onChange }: { value: string; onChange: (nextValue: string) => void }) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    if (open) {
      setMounted(true);
      return;
    }
    if (!mounted) return;
    const timer = window.setTimeout(() => setMounted(false), 320);
    return () => window.clearTimeout(timer);
  }, [open, mounted]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  const activeLabel = SORT_OPTIONS.find(([id]) => id === value)?.[1] ?? "Sort: Featured";

  return (
    <div className="relative">
      <button
        type="button"
        aria-label="Sort products"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className="sort-select-trigger"
      >
        <span className="truncate">{activeLabel}</span>
        <ChevronDown size={14} className={`sort-select-chevron${open ? " open" : ""}`} />
      </button>
      {mounted && (
        <>
          <div
            className="notifications-backdrop"
            data-state={open ? "open" : "closed"}
            aria-hidden="true"
            onClick={() => setOpen(false)}
          />
          <ul
            role="listbox"
            aria-label="Sort products"
            data-state={open ? "open" : "closed"}
            onAnimationEnd={(e) => {
              if (e.target === e.currentTarget && !open) setMounted(false);
            }}
            className="sort-select-menu"
          >
            {SORT_OPTIONS.map(([id, label], idx) => {
              const selected = value === id;
              return (
                <li
                  key={id}
                  role="option"
                  aria-selected={selected}
                  style={{ "--item-index": idx } as React.CSSProperties}
                  className="sort-select-item-wrap"
                >
                  <button
                    type="button"
                    onClick={() => {
                      onChange(id);
                      setOpen(false);
                    }}
                    className={`sort-select-option${selected ? " selected" : ""}`}
                  >
                    <span>{label}</span>
                    {selected && <Check size={13} />}
                  </button>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </div>
  );
}
