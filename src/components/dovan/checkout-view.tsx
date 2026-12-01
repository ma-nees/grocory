"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Truck,
  CreditCard,
  Banknote,
  Smartphone,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Empty, Status } from "@/components/dovan/shared";
import { productImages } from "./images";
import { OrderSummary } from "./cart-view";
import { useDemo } from "@/lib/dovan/store";
import { cartTotal, money, type DemoOrder } from "@/lib/dovan/catalog";

export type CheckoutMode = "cart_checkout" | "direct_buy";

export function CheckoutView() {
  const { cart, products, clearCart, directBuyItem, clearDirectBuy, setOrders } = useDemo();
  const searchParams = useSearchParams();
  const fallbackParams =
    typeof window !== "undefined" ? new URLSearchParams(window.location.search) : null;
  const buyNowId = searchParams.get("buyNow") ?? fallbackParams?.get("buyNow") ?? null;
  const rawQty = searchParams.get("qty") ?? fallbackParams?.get("qty");
  const checkoutMode: CheckoutMode = buyNowId ? "direct_buy" : "cart_checkout";
  const resolvedId =
    checkoutMode === "direct_buy" ? (buyNowId ?? directBuyItem?.id ?? null) : null;
  const buyNowProduct = resolvedId ? products.find((p) => p.id === resolvedId) : undefined;
  const buyNowQty = buyNowProduct
    ? Math.max(
        1,
        Math.min(
          buyNowProduct.stock || 1,
          Number(rawQty) || (directBuyItem?.id === buyNowProduct.id ? directBuyItem.quantity : 1),
        ),
      )
    : 0;
  const isDirectBuy = checkoutMode === "direct_buy" && Boolean(buyNowProduct && buyNowProduct.stock > 0);
  const activeItems: Record<string, number> =
    isDirectBuy && buyNowProduct ? { [buyNowProduct.id]: buyNowQty } : cart;
  const [step, setStep] = useState(0);
  const [address, setAddress] = useState({
    name: "Abishek Stha",
    phone: "9841234567",
    street: "House 24, Lazimpat Road",
    city: "Kathmandu",
    note: "",
  });
  const [slot, setSlot] = useState("Today · 4:00 PM – 6:00 PM");
  const [payment, setPayment] = useState("Cash on delivery");
  const [confirmed, setConfirmed] = useState("");
  const [receipt, setReceipt] = useState<{
    order: DemoOrder;
    subtotal: number;
    delivery: number;
    customerName: string;
    phone: string;
    slot: string;
    note: string;
  } | null>(null);

  const place = () => {
    const subtotal = cartTotal(activeItems, products);
    const delivery = subtotal >= 2000 ? 0 : 100;
    const amount = subtotal + delivery;
    const id = `DV-${10500 + Math.floor(Math.random() * 9000)}`;
    const newOrder: DemoOrder = {
      id,
      date: new Date().toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      }),
      total: amount,
      status: "Preparing",
      items: Object.entries(activeItems).map(([itemId, quantity]) => ({ id: itemId, quantity })),
      address: `${address.street}, ${address.city}`,
      payment,
    };
    setOrders((old) => [newOrder, ...old]);
    setReceipt({
      order: newOrder,
      subtotal,
      delivery,
      customerName: address.name,
      phone: address.phone,
      slot,
      note: address.note,
    });
    setConfirmed(id);
    if (isDirectBuy) {
      clearDirectBuy();
    } else {
      clearCart();
    }
    toast.success("Your demo order is confirmed!");
  };

  if (confirmed && receipt) {
    return (
      <main className="container-dovan">
        <div className="empty-state max-w-xl mx-auto py-6 sm:py-14 px-0 sm:px-5">
          <CheckCircle2 size={52} />
          <span className="text-primary text-xs font-semibold">
            A LITTLE GOODNESS IS ON ITS WAY
          </span>
          <h1 className="page-title mt-3">Thank you, {receipt.customerName.split(" ")[0]}!</h1>
          <p>
            Your demo order <strong>{confirmed}</strong> is confirmed.
          </p>
          <div className="record-card text-left my-6 space-y-4">
            <div className="flex items-center justify-between gap-3 pb-3 border-b border-border">
              <div>
                <p className="text-xs font-bold">Order Receipt · {receipt.order.id}</p>
                <p className="text-[11px] text-muted-foreground mt-0.5">{receipt.order.date}</p>
              </div>
              <Status value={receipt.order.status} />
            </div>

            <div className="space-y-2.5 pb-3 border-b border-border">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                Items ordered ({receipt.order.items.reduce((sum, i) => sum + i.quantity, 0)})
              </p>
              {receipt.order.items.map((item) => {
                const p = products.find((prod) => prod.id === item.id);
                if (!p) return null;
                return (
                  <div key={item.id} className="flex items-center gap-3">
                    <img
                      src={productImages[p.image]}
                      alt={p.name}
                      width={36}
                      height={36}
                      className="w-9 h-9 object-contain shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium truncate">{p.name}</p>
                      <p className="text-[11px] text-muted-foreground">
                        {p.unit} · {money(p.price)} × {item.quantity}
                      </p>
                    </div>
                    <span className="text-xs font-semibold shrink-0">
                      {money(p.price * item.quantity)}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="space-y-1.5 pb-3 border-b border-border">
              <div className="summary-row my-1">
                <span className="text-muted-foreground">Recipient</span>
                <strong className="text-xs text-right">
                  {receipt.customerName} · {receipt.phone}
                </strong>
              </div>
              <div className="summary-row my-1 gap-3">
                <span className="text-muted-foreground shrink-0">Delivery address</span>
                <strong className="text-xs text-right">{receipt.order.address}</strong>
              </div>
              <div className="summary-row my-1 gap-3">
                <span className="text-muted-foreground shrink-0">Delivery slot</span>
                <strong className="text-xs text-right">{receipt.slot}</strong>
              </div>
              <div className="summary-row my-1 gap-3">
                <span className="text-muted-foreground shrink-0">Payment</span>
                <strong className="text-xs text-right">{receipt.order.payment}</strong>
              </div>
              {receipt.note.trim() && (
                <div className="summary-row my-1 gap-3">
                  <span className="text-muted-foreground shrink-0">Note</span>
                  <span className="text-xs text-right">{receipt.note}</span>
                </div>
              )}
            </div>

            <div className="space-y-1.5">
              <div className="summary-row my-1">
                <span className="text-muted-foreground">Subtotal</span>
                <span>{money(receipt.subtotal)}</span>
              </div>
              <div className="summary-row my-1">
                <span className="text-muted-foreground">Delivery</span>
                <span className={receipt.delivery === 0 ? "text-primary font-medium" : ""}>
                  {receipt.delivery === 0 ? "Free" : money(receipt.delivery)}
                </span>
              </div>
              <div className="summary-row border-t border-border pt-3 mt-2 mb-0 font-bold text-sm">
                <span>Total</span>
                <span>{money(receipt.order.total)}</span>
              </div>
            </div>
          </div>
          <div className="flex flex-wrap gap-3 justify-center">
            <Button asChild>
              <Link href="/account/orders">
                View my orders
                <ArrowRight />
              </Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/shop">Keep exploring</Link>
            </Button>
          </div>
          <p className="text-xs mt-7">This is a demonstration. No payment has been collected.</p>
        </div>
      </main>
    );
  }

  if (!Object.keys(activeItems).length) {
    return (
      <main className="container-dovan">
        <Empty
          title="Let’s start with a fresh basket"
          text="Add your favorite products before checking out."
        />
      </main>
    );
  }

  return (
    <main className="container-dovan pt-3 sm:pt-6 pb-6">
      <h1 className="page-title">A fresh delivery, on your terms.</h1>
      <p className="page-subtitle">Just a few details, and we’ll take care of the rest.</p>
      <div className="step-line">
        {["Delivery address", "Delivery slot", "Payment"].map((s, i) => (
          <span key={s} className={i <= step ? "current" : ""}>
            <b className="step-number">{i < step ? <Check size={13} /> : i + 1}</b>
            {s}
          </span>
        ))}
      </div>
      <div className="order-layout">
        <section>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (step === 0 && !/^\d{10}$/.test(address.phone)) {
                toast.error("Enter a valid 10-digit phone number.");
                return;
              }
              if (step < 2) setStep(step + 1);
              else place();
            }}
          >
            {step === 0 ? (
              <>
                <h2 className="text-base sm:text-lg font-bold mb-4 sm:mb-5">
                  Where shall we deliver?
                </h2>
                <div className="form-grid">
                  {[
                    ["name", "Full name"],
                    ["phone", "Phone number"],
                    ["street", "Street address"],
                    ["city", "City"],
                  ].map(([key, label]) => {
                    const k = key as keyof typeof address;
                    return (
                      <label className="form-field" key={key}>
                        {label}
                        <input
                          required
                          value={address[k]}
                          onChange={(e) => setAddress({ ...address, [k]: e.target.value })}
                          {...(key === "phone"
                            ? { inputMode: "tel" as const, pattern: "[0-9]{10}" }
                            : { minLength: 2 })}
                        />
                      </label>
                    );
                  })}
                  <label className="form-field md:col-span-2">
                    Delivery instructions (optional)
                    <textarea
                      value={address.note}
                      onChange={(e) => setAddress({ ...address, note: e.target.value })}
                      placeholder="A landmark or anything we should know"
                      rows={3}
                    />
                  </label>
                </div>
              </>
            ) : step === 1 ? (
              <>
                <h2 className="text-base sm:text-lg font-bold mb-1">
                  Choose a little time for freshness.
                </h2>
                <p className="text-xs text-muted-foreground mb-4 sm:mb-5">
                  Available delivery windows for {address.city}.
                </p>
                {[
                  "Today · 4:00 PM – 6:00 PM",
                  "Today · 6:00 PM – 8:00 PM",
                  "Tomorrow · 8:00 AM – 10:00 AM",
                  "Tomorrow · 10:00 AM – 12:00 PM",
                ].map((x) => (
                  <label key={x} className="choice">
                    <input
                      type="radio"
                      name="slot"
                      checked={slot === x}
                      onChange={() => setSlot(x)}
                    />
                    <Truck size={20} className="text-primary" />
                    {x}
                  </label>
                ))}
              </>
            ) : (
              <>
                <h2 className="text-base sm:text-lg font-bold mb-1">How would you like to pay?</h2>
                <p className="text-xs text-muted-foreground mb-4 sm:mb-5">
                  Demo selection only — no payment will be processed.
                </p>
                {[
                  [Banknote, "Cash on delivery"],
                  [Smartphone, "Digital wallet"],
                  [CreditCard, "Credit / debit card"],
                ].map(([Icon, label]) => {
                  const I = Icon as typeof Banknote;
                  return (
                    <label key={String(label)} className="choice">
                      <input
                        type="radio"
                        name="payment"
                        checked={payment === label}
                        onChange={() => setPayment(String(label))}
                      />
                      <I size={20} className="text-primary" />
                      <div>
                        <strong className="block text-sm">{String(label)}</strong>
                        <span className="text-[10px] text-muted-foreground">
                          {label === "Cash on delivery"
                            ? "Pay when your fresh finds arrive"
                            : "Demo payment method — no details needed"}
                        </span>
                      </div>
                    </label>
                  );
                })}
                <div className="bg-muted p-4 rounded-md mt-6 text-xs leading-6">
                  <strong>Delivering to {address.name}</strong>
                  <p>
                    {address.street}, {address.city}
                  </p>
                  <p>
                    {address.phone} · {slot}
                  </p>
                  <Button
                    type="button"
                    variant="link"
                    size="sm"
                    className="px-0"
                    onClick={() => setStep(0)}
                  >
                    Edit delivery details
                  </Button>
                </div>
              </>
            )}
            <div className="flex justify-between items-center gap-3 mt-5 sm:mt-7">
              {step > 0 ? (
                <Button type="button" variant="outline" onClick={() => setStep(step - 1)}>
                  <ArrowLeft />
                  Back
                </Button>
              ) : (
                <Button variant="ghost" className="px-2 sm:px-4" asChild>
                  <Link href={isDirectBuy && buyNowProduct ? `/product/${buyNowProduct.id}` : "/cart"}>
                    <ArrowLeft />
                    {isDirectBuy ? "Back to product" : "Back to cart"}
                  </Link>
                </Button>
              )}
              <Button type="submit" className="h-10 sm:h-11">
                {step === 2 ? "Place demo order" : "Continue"}
                <ArrowRight />
              </Button>
            </div>
          </form>
        </section>
        <OrderSummary checkout itemsOverride={isDirectBuy ? activeItems : undefined} />
      </div>
    </main>
  );
}
