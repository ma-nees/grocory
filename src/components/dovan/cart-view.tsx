"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Trash2, ShieldCheck, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Quantity, Empty, Modal } from "@/components/dovan/shared";
import { productImages } from "@/components/dovan/images";
import { useDemo } from "@/lib/dovan/store";
import { money, cartTotal, type Product } from "@/lib/dovan/catalog";

export function OrderSummary({
  checkout = false,
  itemsOverride,
}: {
  checkout?: boolean;
  itemsOverride?: Record<string, number>;
}) {
  const { cart, products, clearDirectBuy } = useDemo();
  const activeCart = itemsOverride ?? cart;
  const subtotal = cartTotal(activeCart, products);
  const delivery = subtotal >= 2000 || subtotal === 0 ? 0 : 100;

  return (
    <aside className="summary">
      <h3>Order summary</h3>
      {checkout &&
        products
          .filter((p) => activeCart[p.id])
          .map((p) => (
            <div key={p.id} className="flex gap-3 items-center mb-4">
              <img
                src={productImages[p.image]}
                alt={p.name}
                className="w-11 h-11 object-contain"
                width={44}
                height={44}
              />
              <div className="flex-1">
                <p className="text-xs font-medium">{p.name}</p>
                <p className="text-[10px] text-muted-foreground mt-1">
                  {p.unit} × {activeCart[p.id]}
                </p>
              </div>
              <span className="text-xs">{money(p.price * (activeCart[p.id] ?? 0))}</span>
            </div>
          ))}
      <div className="summary-row">
        <span className="text-muted-foreground">Subtotal</span>
        <span>{money(subtotal)}</span>
      </div>
      <div className="summary-row">
        <span className="text-muted-foreground">Delivery</span>
        <span className={delivery === 0 ? "text-primary" : ""}>
          {delivery === 0 ? "Free" : money(delivery)}
        </span>
      </div>
      <div className="summary-row border-t border-border pt-3 mt-2 font-bold text-base">
        <span>Total</span>
        <span>{money(subtotal + delivery)}</span>
      </div>
      {!checkout && (
        <Button asChild className="w-full h-10 mt-2">
          <Link href="/checkout" onClick={() => clearDirectBuy()}>
            Proceed to checkout
            <ArrowRight />
          </Link>
        </Button>
      )}
      <div className="flex items-center justify-center gap-1.5 text-[11px] text-muted-foreground mt-3">
        <ShieldCheck size={13} />
        Freshness and quality, guaranteed.
      </div>
      {subtotal < 2000 && subtotal > 0 && (
        <p className="text-xs text-primary bg-secondary px-3 py-2 rounded-md mt-3 leading-5">
          Add {money(2000 - subtotal)} more for free delivery.
        </p>
      )}
    </aside>
  );
}

export function CartView() {
  const { cart, products, add, startDirectBuy } = useDemo();
  const [itemToDelete, setItemToDelete] = useState<Product | null>(null);
  const items = products.filter((p) => (cart[p.id] ?? 0) > 0);
  const totalUnits = Object.values(cart).reduce((sum, q) => sum + (q > 0 ? q : 0), 0);

  return (
    <main className="container-dovan pt-2 sm:pt-6">
      <div className="favorites-header sm:hidden">
        <h1>
          Your basket <span>({totalUnits})</span>
        </h1>
      </div>
      <div className="hidden sm:block">
        <h1 className="page-title">Your fresh little basket</h1>
        <p className="page-subtitle">
          {items.length} {items.length === 1 ? "item" : "items"} selected, with a little goodness in
          every one.
        </p>
      </div>
      {!items.length ? (
        <Empty
          title="Your basket is waiting"
          text="Fill it with fresh favorites and everyday goodness."
          icon={ShoppingBag}
        />
      ) : (
        <div className="order-layout">
          <section>
            {items.map((p) => (
              <div className="cart-item" key={p.id}>
                <Link href={`/product/${p.id}`}>
                  <img src={productImages[p.image]} alt={p.name} width={90} height={90} />
                </Link>
                <div className="cart-info">
                  <Link href={`/product/${p.id}`} className="font-semibold text-sm">
                    {p.name}
                  </Link>
                  <p className="text-muted-foreground text-xs mt-1">
                    {p.unit} · {money(p.price)}
                  </p>
                  <Link
                    href={`/checkout?buyNow=${encodeURIComponent(p.id)}&qty=${cart[p.id] ?? 1}`}
                    onClick={() => startDirectBuy(p.id, cart[p.id] ?? 1)}
                    className="inline-block text-[11px] font-medium text-primary hover:underline mt-1"
                  >
                    Buy this item only →
                  </Link>
                </div>
                <div className="cart-qty">
                  <Quantity value={cart[p.id] ?? 0} onChange={(n) => add(p.id, n, false)} />
                </div>
                <strong className="text-sm cart-price">{money(p.price * (cart[p.id] ?? 0))}</strong>
                <Button
                  variant="ghost"
                  size="icon"
                  className="remove-item text-muted-foreground"
                  aria-label={`Remove ${p.name}`}
                  onClick={() => setItemToDelete(p)}
                >
                  <Trash2 size={15} />
                </Button>
              </div>
            ))}
            <Button variant="link" asChild className="px-0 mt-5">
              <Link href="/shop">
                Continue shopping
                <ArrowRight />
              </Link>
            </Button>
          </section>
          <OrderSummary />
        </div>
      )}
      {itemToDelete && (
        <Modal title="Remove item from basket?" close={() => setItemToDelete(null)}>
          <p className="text-sm text-muted-foreground">
            Are you sure you want to remove <strong>{itemToDelete.name}</strong> from your basket?
          </p>
          <div className="flex justify-end gap-2 mt-6">
            <Button variant="outline" onClick={() => setItemToDelete(null)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                add(itemToDelete.id, -(cart[itemToDelete.id] ?? 0));
                setItemToDelete(null);
              }}
            >
              Remove
            </Button>
          </div>
        </Modal>
      )}
    </main>
  );
}
