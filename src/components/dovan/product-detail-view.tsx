"use client";

import Link from "next/link";
import { useState } from "react";
import {
  Heart,
  ShoppingCart,
  Star,
  Truck,
  ShieldCheck,
  Leaf,
  Check,
  ArrowRight,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Quantity,
  ProductGrid,
  SectionHeading,
  Empty,
} from "@/components/dovan/shared";
import {
  ProductDetailsSection,
  ProductQuestionsSection,
  ProductReviewsSection,
} from "@/components/dovan/product-sections";
import { productImages } from "@/components/dovan/images";
import { useDemo } from "@/lib/dovan/store";
import { money } from "@/lib/dovan/catalog";

export function ProductDetailView({ id }: { id: string }) {
  const { products, add, startDirectBuy, favorites, favorite } = useDemo();
  const [quantity, setQuantity] = useState(1);
  const [gallery, setGallery] = useState(0);

  const p = products.find((item) => item.id === id);
  if (!p) {
    return (
      <main className="container-dovan">
        <Empty title="Product not found" text="Let’s find something else for your basket." />
      </main>
    );
  }

  const liked = favorites.includes(id);

  return (
    <main className="container-dovan pt-6">
      <div className="detail-layout">
        <div>
          <div className="detail-main-image">
            <img
              src={productImages[p.image]}
              alt={p.name}
              width={500}
              height={500}
              className={gallery === 1 ? "scale-110" : ""}
            />
          </div>
          <div className="flex gap-3 mt-4">
            {[0, 1].map((i) => (
              <Button
                key={i}
                variant="outline"
                className={`h-20 w-20 p-2 ${gallery === i ? "border-primary" : ""}`}
                onClick={() => setGallery(i)}
                aria-label={i ? "View close-up" : "View product"}
              >
                <img src={productImages[p.image]} alt="" width={60} height={60} />
              </Button>
            ))}
          </div>
        </div>
        <div className="detail-copy">
          <span className="status">
            <Leaf size={12} />
            Fresh & thoughtfully selected
          </span>
          <h1>{p.name}</h1>
          <div className="flex gap-2 items-center text-xs">
            <Star size={14} className="text-warning fill-warning" />
            <strong>{p.rating}</strong>
            <span className="text-muted-foreground">({p.reviews} reviews)</span>
            <span className="text-border">|</span>
            <span className="text-primary">{p.stock > 0 ? "In stock" : "Out of stock"}</span>
          </div>
          <div className="flex gap-3 items-center mt-7 mb-3">
            <strong className="text-3xl text-primary">{money(p.price)}</strong>
            <del className="text-muted-foreground text-lg">{money(p.original)}</del>
            <span className="status">Save {Math.round((1 - p.price / p.original) * 100)}%</span>
          </div>
          <p className="text-xs">Price per {p.unit} · Inclusive of all taxes</p>
          <p className="text-sm mt-6 mb-7">{p.description}</p>
          <div className="border-t border-border pt-5">
            <div className="flex items-center justify-between gap-4 mb-4">
              <div className="flex items-center gap-3">
                <span className="text-xs font-medium text-muted-foreground">Quantity</span>
                <Quantity
                  value={quantity}
                  onChange={(n) => setQuantity(Math.max(1, Math.min(p.stock, quantity + n)))}
                />
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => favorite(id)}
                aria-label="Favorite product"
                aria-pressed={liked}
                className={`h-9 gap-1.5 px-3 ${
                  liked
                    ? "border-destructive/30 bg-destructive/5 text-destructive hover:bg-destructive/10 hover:text-destructive"
                    : "text-muted-foreground"
                }`}
              >
                <Heart size={15} fill={liked ? "currentColor" : "none"} />
                <span className="text-xs">{liked ? "Saved" : "Save"}</span>
              </Button>
            </div>
            <div className="flex gap-3">
              <Button className="h-11 flex-1" onClick={() => add(id, quantity)} disabled={!p.stock}>
                <ShoppingCart />
                Add to cart
              </Button>
              <Button
                variant="outline"
                className={`h-11 flex-1 ${!p.stock ? "pointer-events-none opacity-50" : ""}`}
                asChild
              >
                <Link
                  href={`/checkout?buyNow=${encodeURIComponent(id)}&qty=${quantity}`}
                  onClick={() => startDirectBuy(id, quantity)}
                >
                  Buy now
                  <ArrowRight />
                </Link>
              </Button>
            </div>
          </div>
          <div className="mt-6 space-y-3 text-xs text-muted-foreground">
            <div className="flex gap-2 items-center">
              <Truck size={16} className="text-primary" />
              Delivered fresh to your door · Same-day slots available
            </div>
            <div className="flex gap-2 items-center">
              <ShieldCheck size={16} className="text-primary" />
              Quality checked. Carefully packed.
            </div>
            <div className="flex gap-2 items-center">
              <Check size={16} className="text-primary" />
              Free delivery on orders over Rs. 2,000
            </div>
          </div>
        </div>
      </div>

      <ProductDetailsSection product={p} />
      <ProductReviewsSection product={p} />
      <ProductQuestionsSection product={p} />

      <section className="product-section mt-10">
        <SectionHeading title="You might also love" />
        <ProductGrid products={products.filter((x) => x.id !== id).slice(0, 6)} />
      </section>
    </main>
  );
}
