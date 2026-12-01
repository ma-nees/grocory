"use client";

import Link from "next/link";
import { Check, Heart, Plus, Star } from "lucide-react";
import { Empty } from "@/components/dovan/shared";
import { productImages } from "@/components/dovan/images";
import { useDemo } from "@/lib/dovan/store";
import { money } from "@/lib/dovan/catalog";

export function WishlistView() {
  const { products, favorites, favorite, add, cart } = useDemo();
  const wishlistProducts = products.filter((p) => favorites.includes(p.id));

  return (
    <main className="container-dovan pt-2 sm:pt-6">
      <div className="favorites-header">
        <h1>
          Wishlist <span>({wishlistProducts.length})</span>
        </h1>
      </div>

      {wishlistProducts.length ? (
        <div className="favorites-list">
          {wishlistProducts.map((p) => {
            const qty = cart[p.id] ?? 0;
            return (
              <article key={p.id} className="favorites-row">
                <Link href={`/product/${p.id}`} className="favorites-thumb">
                  <img
                    src={productImages[p.image]}
                    alt={p.name}
                    width={80}
                    height={80}
                    loading="lazy"
                  />
                </Link>
                <div className="favorites-details">
                  <div className="favorites-top-row">
                    <Link href={`/product/${p.id}`} className="favorites-name">
                      {p.name}
                    </Link>
                    <button
                      type="button"
                      className="favorites-heart"
                      aria-label={`Remove ${p.name} from wishlist`}
                      onClick={() => favorite(p.id)}
                    >
                      <Heart size={18} fill="currentColor" />
                    </button>
                  </div>
                  {p.badge && (
                    <div className="favorites-badge-row">
                      <span className="favorites-badge">{p.badge}</span>
                    </div>
                  )}
                  <div className="favorites-meta">
                    <span>{p.unit}</span>
                    <span aria-hidden="true">·</span>
                    <span className="favorites-rating">
                      <Star />
                      <span>{p.rating}</span>
                      <span className="favorites-reviews">({p.reviews})</span>
                    </span>
                  </div>
                  <div className="favorites-bottom-row">
                    <div className="favorites-price-row">
                      <span className="favorites-price">{money(p.price)}</span>
                      {p.original > p.price && (
                        <del className="favorites-original">{money(p.original)}</del>
                      )}
                    </div>
                    <button
                      type="button"
                      className={`favorites-add${qty > 0 ? " in-cart" : ""}`}
                      onClick={() => add(p.id)}
                      disabled={p.stock === 0}
                      aria-label={`Add ${p.name} to cart`}
                    >
                      {p.stock === 0 ? (
                        "Out"
                      ) : qty > 0 ? (
                        <>
                          <Check size={13} />
                          <span>Add ({qty})</span>
                        </>
                      ) : (
                        <>
                          <Plus size={13} />
                          <span>Add</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <Empty
          title="Your wishlist is waiting"
          text="Tap the heart on a product to keep your favorite fresh finds here."
          icon={Heart}
        />
      )}
    </main>
  );
}
