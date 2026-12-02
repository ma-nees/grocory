"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { HeroCarousel } from "@/components/dovan/hero-carousel";
import { ProductGrid, SectionHeading, shopHref } from "@/components/dovan/shared";
import { useDemo } from "@/lib/dovan/store";
import { categoryPhotography } from "@/components/dovan/images";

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

export function HomeView() {
  const { products, heroSlides } = useDemo();
  const publishedSlides = heroSlides.filter((s) => s.status === "Published");
  const activeSlides = publishedSlides.length > 0 ? publishedSlides : heroSlides.slice(0, 1);

  return (
    <>
      <HeroCarousel slides={activeSlides.slice(0, 1)} />
      <main className="container-dovan">
        <section className="category-section">
          <SectionHeading title="Shop by category" />
          <div className="cat-photo-grid">
            {photoCategories.map(({ name, image, href, accent }) => (
              <Link className={`cat-photo-card cat-photo-card--${accent}`} key={name} href={href}>
                <img
                  src={categoryPhotography[image]}
                  alt={name}
                  loading="lazy"
                  decoding="async"
                  width={320}
                  height={200}
                />
                <div className="cat-photo-overlay" aria-hidden="true" />
                <div className="cat-photo-content">
                  <h3>{name}</h3>
                  <span className="cat-photo-arrow" aria-hidden="true">
                    <ArrowRight size={13} strokeWidth={2.2} />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>

        <section className="product-section">
          <SectionHeading
            title="Today’s choices"
            subtitle="Fresh favorites, handpicked for your everyday."
          />
          <ProductGrid products={products.slice(0, 6)} />
        </section>

        <section className="product-section">
          <SectionHeading
            title="Special deals"
            subtitle="A little more goodness. A little less to spend."
            search={{ deals: true }}
          />
          <ProductGrid
            products={[...products]
              .sort((a, b) => b.original - b.price - (a.original - a.price))
              .slice(0, 6)}
          />
        </section>

        <section className="product-section">
          <SectionHeading
            title="Popular with our community"
            subtitle="The fresh finds everyone is coming back for."
          />
          <ProductGrid products={[...products].sort((a, b) => b.reviews - a.reviews).slice(0, 6)} />
        </section>

        <section className="product-section">
          <SectionHeading
            title="Just arrived"
            subtitle="Discover something fresh for your next basket."
            search={{ sort: "new" }}
          />
          <ProductGrid products={[...products].reverse().slice(0, 6)} />
        </section>

        <section className="product-section">
          <SectionHeading
            title="Picked for you"
            subtitle="A few everyday favorites we think you’ll love."
          />
          <ProductGrid products={products.slice(2, 8)} />
        </section>
      </main>
    </>
  );
}
