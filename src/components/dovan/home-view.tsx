"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState, type CSSProperties } from "react";
import { ArrowRight } from "lucide-react";
import { HeroCarousel } from "@/components/dovan/hero-carousel";
import {
  ProductGrid,
  RevealSection,
  SectionHeading,
  shopHref,
} from "@/components/dovan/shared";
import { useDemo } from "@/lib/dovan/store";
import { categoryPhotographyAssets } from "@/components/dovan/images";

const quickFilterCategories = [
  "All",
  "Fruits & Vegetables",
  "Dairy & Eggs",
  "Bakery",
  "Beverages",
  "Snacks & Sweets",
] as const;

const photoCategories = [
  {
    name: "Fruits & Vegetables",
    image: "vegetables",
    href: shopHref({ category: "Fruits & Vegetables" }),
    accent: "mint",
  },
  {
    name: "Dairy & Eggs",
    image: "dairy",
    href: shopHref({ category: "Dairy & Eggs" }),
    accent: "cream",
  },
  {
    name: "Fresh Fruits",
    image: "fruits",
    href: shopHref({ category: "Fruits & Vegetables" }),
    accent: "peach",
  },
  {
    name: "Bakery",
    image: "bakery",
    href: shopHref({ category: "Bakery" }),
    accent: "lavender",
  },
  {
    name: "Meat & Seafood",
    image: "meat",
    href: shopHref({ category: "Meat & Seafood" }),
    accent: "peach",
  },
  {
    name: "Snacks",
    image: "snacks",
    href: shopHref({ category: "Snacks & Sweets" }),
    accent: "cream",
  },
  {
    name: "Beverages",
    image: "beverages",
    href: shopHref({ category: "Beverages" }),
    accent: "mint",
  },
  {
    name: "Rice & Grains",
    image: "grains",
    href: shopHref({ category: "Pantry Essentials" }),
    accent: "cream",
  },
  {
    name: "Spices & Masalas",
    image: "spices",
    href: shopHref({ category: "Pantry Essentials" }),
    accent: "peach",
  },
  {
    name: "Frozen Foods",
    image: "frozen",
    href: shopHref({ category: "Dairy & Eggs" }),
    accent: "lavender",
  },
  {
    name: "Personal Care",
    image: "personal",
    href: shopHref({ category: "Household" }),
    accent: "lavender",
  },
  {
    name: "Household Essentials",
    image: "household",
    href: shopHref({ category: "Household" }),
    accent: "mint",
  },
] as const;

function CategoryPhotoCard({
  name,
  image,
  href,
  accent,
  index,
}: {
  name: string;
  image: keyof typeof categoryPhotographyAssets;
  href: string;
  accent: string;
  index: number;
}) {
  const [loaded, setLoaded] = useState(false);

  return (
    <Link
      className={`cat-photo-card cat-photo-card--${accent}`}
      href={href}
      style={{ "--stagger-index": Math.min(index, 11) } as CSSProperties}
    >
      {!loaded && <span className="cat-photo-skeleton" aria-hidden="true" />}
      <Image
        src={
          categoryPhotographyAssets[image] ??
          categoryPhotographyAssets["vegetables"] ??
          "/test-file-stub.jpg"
        }
        alt={name}
        loading="lazy"
        decoding="async"
        width={320}
        height={200}
        sizes="(max-width: 767px) 156px, (max-width: 1100px) 180px, 220px"
        className={loaded ? "is-loaded" : ""}
        onLoad={() => setLoaded(true)}
        onError={() => setLoaded(true)}
      />
      <div className="cat-photo-overlay" aria-hidden="true" />
      <div className="cat-photo-content">
        <h3>{name}</h3>
        <span className="cat-photo-arrow" aria-hidden="true">
          <ArrowRight size={13} strokeWidth={2.2} />
        </span>
      </div>
    </Link>
  );
}

export function HomeView() {
  const { products, heroSlides } = useDemo();
  const [activeCategory, setActiveCategory] = useState<string>("All");

  const activeSlides = useMemo(() => {
    const publishedSlides = heroSlides.filter((s) => s.status === "Published");
    return publishedSlides.length > 0 ? publishedSlides : heroSlides.slice(0, 1);
  }, [heroSlides]);

  const todaysChoices = useMemo(() => {
    if (activeCategory === "All") return products.slice(0, 6);
    const filtered = products.filter((p) => p.category === activeCategory);
    return (filtered.length > 0 ? filtered : products).slice(0, 6);
  }, [products, activeCategory]);

  const specialDeals = useMemo(
    () =>
      [...products]
        .sort((a, b) => b.original - b.price - (a.original - a.price))
        .slice(0, 6),
    [products],
  );

  const popularProducts = useMemo(
    () => [...products].sort((a, b) => b.reviews - a.reviews).slice(0, 6),
    [products],
  );

  const justArrived = useMemo(() => [...products].reverse().slice(0, 6), [products]);
  const pickedForYou = useMemo(() => products.slice(2, 8), [products]);

  return (
    <>
      <HeroCarousel slides={activeSlides.slice(0, 1)} />
      <main className="container-dovan">
        <RevealSection className="category-section" initialVisible>
          <SectionHeading title="Shop by category" />
          <div className="cat-photo-grid">
            {photoCategories.map(({ name, image, href, accent }, idx) => (
              <CategoryPhotoCard
                key={name}
                name={name}
                image={image}
                href={href}
                accent={accent}
                index={idx}
              />
            ))}
          </div>
        </RevealSection>

        <RevealSection className="product-section" initialVisible>
          {(revealed) => (
            <>
              <SectionHeading
                title="Today’s choices"
                subtitle="Fresh favorites, handpicked for your everyday."
                search={activeCategory !== "All" ? { category: activeCategory } : {}}
              />
              <div
                className="home-category-pills"
                role="tablist"
                aria-label="Filter today's choices by category"
              >
                {quickFilterCategories.map((cat) => {
                  const selected = activeCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      className={`home-category-pill${selected ? " is-active" : ""}`}
                      onClick={() => setActiveCategory(cat)}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
              <ProductGrid products={todaysChoices} stagger revealed={revealed} priorityCount={6} />
            </>
          )}
        </RevealSection>

        <RevealSection className="product-section">
          {(revealed) => (
            <>
              <SectionHeading
                title="Special deals"
                subtitle="A little more goodness. A little less to spend."
                search={{ deals: true }}
              />
              <ProductGrid products={specialDeals} stagger revealed={revealed} />
            </>
          )}
        </RevealSection>

        <RevealSection className="product-section">
          {(revealed) => (
            <>
              <SectionHeading
                title="Popular with our community"
                subtitle="The fresh finds everyone is coming back for."
              />
              <ProductGrid products={popularProducts} stagger revealed={revealed} />
            </>
          )}
        </RevealSection>

        <RevealSection className="product-section">
          {(revealed) => (
            <>
              <SectionHeading
                title="Just arrived"
                subtitle="Discover something fresh for your next basket."
                search={{ sort: "new" }}
              />
              <ProductGrid products={justArrived} stagger revealed={revealed} />
            </>
          )}
        </RevealSection>

        <RevealSection className="product-section">
          {(revealed) => (
            <>
              <SectionHeading
                title="Picked for you"
                subtitle="A few everyday favorites we think you’ll love."
              />
              <ProductGrid products={pickedForYou} stagger revealed={revealed} />
            </>
          )}
        </RevealSection>
      </main>
    </>
  );
}
