"use client";

import Link from "next/link";
import { memo, useCallback, useMemo, useState } from "react";
import {
  UserRound,
  MapPin,
  ShoppingBag,
  Bell,
  Gift,
  LifeBuoy,
  Settings,
  Plus,
  ArrowRight,
  Check,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Empty, Modal, Status } from "@/components/dovan/shared";
import { productImages } from "@/components/dovan/images";
import { useDemo } from "@/lib/dovan/store";
import { money, type DemoOrder, type Product } from "@/lib/dovan/catalog";

export const accountPages = [
  ["profile", "My profile", UserRound],
  ["addresses", "Saved addresses", MapPin],
  ["orders", "My orders", ShoppingBag],
  ["notifications", "Notifications", Bell],
  ["rewards", "Dovan rewards", Gift],
  ["support", "Help & support", LifeBuoy],
  ["settings", "Settings", Settings],
] as const;

const ORDER_FILTER_TABS = ["All orders", "Preparing", "Delivered"] as const;
type OrderFilterTab = (typeof ORDER_FILTER_TABS)[number];

const OrderCard = memo(function OrderCard({
  order: o,
  productsById,
  onReorder,
  onSelectOrder,
}: {
  order: DemoOrder;
  productsById: Map<string, Product>;
  onReorder: (order: DemoOrder) => void;
  onSelectOrder: (order: DemoOrder) => void;
}) {
  const { totalUnits, matchedProducts, summaryText, extraCount } = useMemo(() => {
    let units = 0;
    const matched: Product[] = [];
    for (const item of o.items) {
      units += item.quantity;
      const prod = productsById.get(item.id);
      if (prod) matched.push(prod);
    }
    return {
      totalUnits: units,
      matchedProducts: matched,
      summaryText: matched
        .slice(0, 2)
        .map((p) => p.name)
        .join(", "),
      extraCount: Math.max(0, matched.length - 2),
    };
  }, [o.items, productsById]);

  return (
    <article className="order-card">
      <div className="order-card-head">
        <div>
          <strong className="text-sm font-bold">{o.id}</strong>
          <p className="text-[11px] text-muted-foreground mt-0.5">
            {o.date} · {totalUnits} {totalUnits === 1 ? "item" : "items"}
          </p>
        </div>
        <Status value={o.status} />
      </div>

      <div className="order-card-body">
        <div className="order-card-thumbs">
          {matchedProducts.slice(0, 3).map((p) => (
            <span key={p.id} className="order-card-thumb">
              <img
                src={productImages[p.image]}
                alt={p.name}
                width={40}
                height={40}
                loading="lazy"
                decoding="async"
              />
            </span>
          ))}
          {matchedProducts.length > 3 && (
            <span className="order-card-more">+{matchedProducts.length - 3}</span>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-medium text-foreground truncate">
            {summaryText}
            {extraCount > 0 ? ` + ${extraCount} more` : ""}
          </p>
          <p className="text-[11px] text-muted-foreground mt-1 truncate">
            {o.address} · {o.payment}
          </p>
        </div>
      </div>

      <div className="order-card-footer">
        <div>
          <span className="text-[11px] text-muted-foreground block">Total</span>
          <strong className="text-sm font-bold">{money(o.total)}</strong>
        </div>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-8 text-xs text-primary"
            onClick={() => onReorder(o)}
          >
            Reorder
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-8 text-xs"
            onClick={() => onSelectOrder(o)}
          >
            View details
            <ArrowRight size={13} />
          </Button>
        </div>
      </div>
    </article>
  );
});

const OrdersSection = memo(function OrdersSection({
  orders,
  products,
  onAdd,
  onSelectOrder,
}: {
  orders: DemoOrder[];
  products: Product[];
  onAdd: (id: string, amount?: number, notify?: boolean) => void;
  onSelectOrder: (order: DemoOrder) => void;
}) {
  const [tab, setTab] = useState<OrderFilterTab>("All orders");

  const productsById = useMemo(
    () => new Map(products.map((p) => [p.id, p])),
    [products],
  );

  const orderCounts = useMemo(() => {
    const counts: Record<OrderFilterTab, number> = {
      "All orders": orders.length,
      Preparing: 0,
      Delivered: 0,
    };
    for (const o of orders) {
      if (o.status === "Preparing") counts.Preparing += 1;
      else if (o.status === "Delivered") counts.Delivered += 1;
    }
    return counts;
  }, [orders]);

  const filteredOrders = useMemo(() => {
    if (tab === "All orders") return orders;
    return orders.filter((o) => o.status === tab);
  }, [orders, tab]);

  const handleTabClick = useCallback((nextTab: OrderFilterTab) => {
    setTab((prev) => (prev === nextTab ? prev : nextTab));
  }, []);

  const handleReorder = useCallback(
    (orderItem: DemoOrder) => {
      orderItem.items.forEach((item) => onAdd(item.id, item.quantity, false));
      toast.success(`Added items from ${orderItem.id} to your basket.`);
    },
    [onAdd],
  );

  return (
    <>
      <div className="orders-tabs" role="tablist" aria-label="Filter orders by status">
        {ORDER_FILTER_TABS.map((t) => {
          const active = tab === t;
          return (
            <button
              key={t}
              type="button"
              role="tab"
              aria-selected={active}
              className={`orders-tab${active ? " active" : ""}`}
              onClick={() => handleTabClick(t)}
            >
              <span>{t}</span>
              <span className="orders-tab-count">{orderCounts[t]}</span>
            </button>
          );
        })}
      </div>

      <div className="orders-list-stage" role="tabpanel" aria-label={tab}>
        <div key={tab} className="orders-list-panel">
          {!filteredOrders.length ? (
            <Empty
              title="No orders here yet"
              text="When you place an order, it will appear right here."
              icon={ShoppingBag}
            />
          ) : (
            <div className="space-y-3.5">
              {filteredOrders.map((o) => (
                <OrderCard
                  key={o.id}
                  order={o}
                  productsById={productsById}
                  onReorder={handleReorder}
                  onSelectOrder={onSelectOrder}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
});

export function AccountView({ section }: { section: string }) {
  const {
    products,
    orders,
    add,
    points,
    profile,
    setProfile,
    location,
    setLocation,
  } = useDemo();
  const [draftProfile, setDraftProfile] = useState(profile);
  const initials =
    profile.name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("") || "DV";
  const [addresses, setAddresses] = useState([
    {
      id: 1,
      label: "Home",
      name: "Abishek Stha",
      address: "House 24, Lazimpat Road, Kathmandu",
      phone: "9841234567",
    },
  ]);
  const [addressModal, setAddressModal] = useState(false);
  const [order, setOrder] = useState<DemoOrder | null>(null);
  const [notifications, setNotifications] = useState([
    {
      id: 1,
      title: "Your fresh finds have arrived",
      text: "Order DV-10482 was delivered. We hope you enjoy every bite.",
      read: false,
    },
    {
      id: 2,
      title: "A little thank you: 50 reward points",
      text: "Your last order earned you 50 Dovan points. Keep the goodness going.",
      read: false,
    },
    {
      id: 3,
      title: "Fresh deals, just for you",
      text: "Save up to 25% on this week’s seasonal produce.",
      read: true,
    },
  ]);
  const [tickets, setTickets] = useState([
    {
      id: "TK-102",
      subject: "Delivery timing for my order",
      status: "Resolved",
      date: "Nov 25, 2026",
      message: "Can I update my delivery time?",
    },
  ]);
  const [ticketModal, setTicketModal] = useState(false);
  const [ticketDetail, setTicketDetail] = useState<(typeof tickets)[number] | null>(null);
  const [preference, setPreference] = useState({ email: true, sms: false, offers: true });

  return (
    <main className="container-dovan">
      <div className="account-layout">
        <aside>
          <div className="flex gap-3 items-center pb-5 mb-4 border-b border-border">
            <span className="w-10 h-10 rounded-full bg-secondary text-primary grid place-items-center font-semibold">
              {initials}
            </span>
            <div>
              <strong className="text-sm">{profile.name}</strong>
              <p className="text-[10px] text-muted-foreground mt-1">Dovan community member</p>
            </div>
          </div>
          <nav className="account-nav">
            {accountPages.map(([id, label, Icon]) => (
              <Link href={`/account/${id}`} className={section === id ? "active" : ""} key={id}>
                <Icon size={17} />
                {label}
              </Link>
            ))}
          </nav>
        </aside>

        <section>
          <h1 className="page-title">
            {accountPages.find((p) => p[0] === section)?.[1] ?? "My account"}
          </h1>
          <p className="page-subtitle mb-7">
            {section === "rewards"
              ? "Every fresh find brings a little more goodness."
              : "Your everyday details, all in one place."}
          </p>

          {section === "profile" ? (
            <div className="space-y-6 max-w-3xl">
              <div className="panel flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <span className="w-14 h-14 rounded-full bg-secondary text-primary grid place-items-center text-lg font-bold shrink-0">
                    {initials}
                  </span>
                  <div>
                    <h2 className="text-base font-bold">{profile.name}</h2>
                    <p className="text-xs text-muted-foreground mt-0.5">{profile.email}</p>
                    <p className="text-[11px] text-primary font-medium mt-1">
                      Dovan community member · Since Nov 2026
                    </p>
                  </div>
                </div>
                <div className="flex w-full sm:w-auto items-center justify-around sm:justify-start gap-6 text-center pt-3 sm:pt-0 border-t sm:border-t-0 border-border">
                  <div>
                    <strong className="block text-base">{orders.length}</strong>
                    <span className="text-[11px] text-muted-foreground">Orders</span>
                  </div>
                  <div className="h-7 w-px bg-border" />
                  <div>
                    <strong className="block text-base">{points.toLocaleString()}</strong>
                    <span className="text-[11px] text-muted-foreground">Points</span>
                  </div>
                </div>
              </div>

              <form
                className="panel"
                onSubmit={(e) => {
                  e.preventDefault();
                  setProfile(draftProfile);
                  toast.success("Your profile has been updated.");
                }}
              >
                <div className="flex items-center justify-between gap-2 mb-5">
                  <div>
                    <h3 className="text-sm font-bold">Personal information</h3>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Keep your contact details and default city up to date.
                    </p>
                  </div>
                </div>
                <div className="form-grid">
                  {(
                    [
                      ["name", "Full name", "text"],
                      ["email", "Email address", "email"],
                      ["phone", "Phone number", "text"],
                    ] as const
                  ).map(([key, label, type]) => (
                    <label key={key} className="form-field">
                      {label}
                      <input
                        required
                        type={type}
                        value={draftProfile[key]}
                        onChange={(e) =>
                          setDraftProfile({ ...draftProfile, [key]: e.target.value })
                        }
                        {...(key === "phone" ? { pattern: "[0-9]{10}" } : { minLength: 2 })}
                      />
                    </label>
                  ))}
                  <label className="form-field">
                    Delivery city
                    <select value={location} onChange={(e) => setLocation(e.target.value)}>
                      {["Kathmandu", "Lalitpur", "Bhaktapur", "Pokhara"].map((city) => (
                        <option key={city} value={city}>
                          {city}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-border">
                  <div className="flex items-center gap-4 text-xs">
                    <Link
                      href="/account/addresses"
                      className="text-primary font-medium hover:underline"
                    >
                      Manage addresses →
                    </Link>
                    <Link
                      href="/account/orders"
                      className="text-primary font-medium hover:underline"
                    >
                      View orders →
                    </Link>
                  </div>
                  <Button type="submit">
                    Save changes
                    <Check size={15} />
                  </Button>
                </div>
              </form>
            </div>
          ) : section === "addresses" ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                <p className="text-xs text-muted-foreground">Your favorite delivery spots.</p>
                <Button size="sm" onClick={() => setAddressModal(true)}>
                  <Plus />
                  Add address
                </Button>
              </div>
              {addresses.map((a) => (
                <div key={a.id} className="record-card">
                  <div className="flex justify-between">
                    <div>
                      <div className="flex items-center gap-3">
                        <MapPin size={17} className="text-primary" />
                        <h3>{a.label}</h3>
                        {a.id === 1 && <span className="status">Default</span>}
                      </div>
                      <p className="text-sm mt-4">{a.name}</p>
                      <p className="text-xs text-muted-foreground mt-2">{a.address}</p>
                      <p className="text-xs text-muted-foreground mt-2">{a.phone}</p>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label="Remove address"
                      onClick={() => setAddresses(addresses.filter((x) => x.id !== a.id))}
                    >
                      <Trash2 />
                    </Button>
                  </div>
                </div>
              ))}
            </>
          ) : section === "orders" ? (
            <OrdersSection
              orders={orders}
              products={products}
              onAdd={add}
              onSelectOrder={setOrder}
            />
          ) : section === "notifications" ? (
            <>
              <div className="flex justify-end mb-3">
                <Button
                  variant="link"
                  size="sm"
                  onClick={() => {
                    setNotifications(notifications.map((n) => ({ ...n, read: true })));
                    toast.success("All notifications marked as read.");
                  }}
                >
                  Mark all as read
                  <Check />
                </Button>
              </div>
              {notifications.map((n) => (
                <div
                  key={n.id}
                  className={`record-card flex items-start gap-4 ${!n.read ? "bg-secondary" : ""}`}
                >
                  <Bell size={19} className="text-primary flex-shrink-0" />
                  <div className="flex-1">
                    <h3>{n.title}</h3>
                    <p className="text-xs text-muted-foreground mt-2 leading-6">{n.text}</p>
                    {!n.read && (
                      <Button
                        variant="link"
                        size="sm"
                        className="px-0 mt-2"
                        onClick={() =>
                          setNotifications(
                            notifications.map((x) => (x.id === n.id ? { ...x, read: true } : x)),
                          )
                        }
                      >
                        Mark as read
                      </Button>
                    )}
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Dismiss notification"
                    onClick={() => setNotifications(notifications.filter((x) => x.id !== n.id))}
                  >
                    <Trash2 size={14} />
                  </Button>
                </div>
              ))}
            </>
          ) : section === "rewards" ? (
            <>
              <div className="bg-secondary p-5 sm:p-7 rounded-lg flex flex-col-reverse sm:flex-row justify-between gap-5 items-start sm:items-center">
                <div>
                  <span className="text-xs text-primary font-semibold">YOUR DOVAN POINTS</span>
                  <h2 className="text-4xl text-primary mt-3">{points.toLocaleString()}</h2>
                  <p className="text-xs text-muted-foreground mt-3">
                    A little reward for choosing everyday goodness.
                  </p>
                </div>
                <Gift size={64} strokeWidth={1.2} className="text-primary" />
              </div>
              <h3 className="text-lg mt-8 mb-5">Your rewards activity</h3>
              {[
                ["Welcome to Dovan", "+1,000 points", "Nov 20"],
                ["Fresh finds, first order", "+200 points", "Nov 24"],
                ["Order DV-10482", "+50 points", "Nov 27"],
              ].map(([title, value, date]) => (
                <div
                  className="flex justify-between border-b border-border py-5 text-xs"
                  key={title}
                >
                  <span>
                    {title}
                    <span className="text-muted-foreground block mt-2">{date}, 2026</span>
                  </span>
                  <strong className="text-primary">{value}</strong>
                </div>
              ))}
            </>
          ) : section === "support" ? (
            <>
              <div className="flex flex-wrap justify-between items-center gap-3 mb-6">
                <p className="text-sm text-muted-foreground">
                  A little help, whenever you need it.
                </p>
                <Button onClick={() => setTicketModal(true)}>
                  <Plus />
                  New ticket
                </Button>
              </div>
              {tickets.map((t) => (
                <div className="record-card flex justify-between gap-3" key={t.id}>
                  <div>
                    <h3>{t.subject}</h3>
                    <p className="text-xs text-muted-foreground mt-2">
                      {t.id} · {t.date}
                    </p>
                    <Button
                      variant="link"
                      size="sm"
                      className="px-0 mt-2"
                      onClick={() => setTicketDetail(t)}
                    >
                      View conversation
                      <ArrowRight />
                    </Button>
                  </div>
                  <Status value={t.status} />
                </div>
              ))}
              <h3 className="text-lg mt-8 mb-4">Common questions</h3>
              {[
                [
                  "When will my order arrive?",
                  "Select your preferred delivery window during checkout. You can see the status of your order under My orders.",
                ],
                [
                  "Can I change my delivery address?",
                  "Your saved addresses can be managed in your account. Contact us about any changes to an order already placed.",
                ],
                [
                  "What if something isn’t fresh?",
                  "We care about your experience. Open a support ticket with the order number and our demo support team will help.",
                ],
              ].map(([q, a]) => (
                <details key={q} className="py-4 border-b border-border">
                  <summary className="text-sm cursor-pointer font-medium">{q}</summary>
                  <p className="text-xs text-muted-foreground leading-6 mt-3">{a}</p>
                </details>
              ))}
            </>
          ) : (
            <form
              className="max-w-xl"
              onSubmit={(e) => {
                e.preventDefault();
                toast.success("Your preferences have been saved.");
              }}
            >
              <h3 className="text-lg mb-4">Notification preferences</h3>
              {[
                ["email", "Order updates by email"],
                ["sms", "Delivery updates by SMS"],
                ["offers", "Fresh deals and special offers"],
              ].map(([key, label]) => {
                const k = key as keyof typeof preference;
                return (
                  <label
                    className="flex items-center justify-between border-b border-border py-5 text-sm"
                    key={key}
                  >
                    {label}
                    <input
                      type="checkbox"
                      checked={preference[k]}
                      onChange={(e) => setPreference({ ...preference, [k]: e.target.checked })}
                    />
                  </label>
                );
              })}
              <label className="form-field mt-6">
                Preferred language
                <select>
                  <option>English</option>
                  <option>नेपाली</option>
                </select>
              </label>
              <Button type="submit" className="mt-6">
                Save preferences
                <Check />
              </Button>
              <p className="text-xs text-muted-foreground mt-8">
                This is a demo account. No real personal data or authentication is used.
              </p>
            </form>
          )}
        </section>
      </div>

      {addressModal && (
        <Modal title="Add a delivery address" close={() => setAddressModal(false)}>
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              const data = new FormData(e.currentTarget);
              setAddresses([
                ...addresses,
                {
                  id: Date.now(),
                  label: String(data.get("label")),
                  name: String(data.get("name")),
                  address: String(data.get("address")),
                  phone: String(data.get("phone")),
                },
              ]);
              setAddressModal(false);
              toast.success("Delivery address saved.");
            }}
          >
            {[
              ["label", "Address label", "Home or Work"],
              ["name", "Full name", "Your full name"],
              ["address", "Complete address", "Street, area, and city"],
              ["phone", "Phone number", "10-digit number"],
            ].map(([key, label, placeholder]) => (
              <label className="form-field" key={key}>
                {label}
                <input
                  required
                  minLength={2}
                  name={key}
                  placeholder={placeholder}
                  {...(key === "phone" ? { pattern: "[0-9]{10}" } : {})}
                />
              </label>
            ))}
            <Button type="submit" className="w-full">
              Save address
              <Check />
            </Button>
          </form>
        </Modal>
      )}

      {order && (
        <Modal title={`Order ${order.id}`} close={() => setOrder(null)}>
          <div className="flex justify-between items-center mb-5">
            <span className="text-xs text-muted-foreground">{order.date}</span>
            <Status value={order.status} />
          </div>
          {order.items.map((item) => {
            const p = products.find((x) => x.id === item.id);
            return p ? (
              <div key={item.id} className="flex gap-4 items-center py-3 border-b border-border">
                <img
                  src={productImages[p.image]}
                  alt={p.name}
                  width={45}
                  height={45}
                  className="w-12 h-12 object-contain"
                />
                <div className="flex-1">
                  <p className="text-sm font-medium">{p.name}</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {p.unit} × {item.quantity}
                  </p>
                </div>
                <span className="text-xs">{money(p.price * item.quantity)}</span>
              </div>
            ) : null;
          })}
          <div className="summary-row">
            <span>Total</span>
            <strong>{money(order.total)}</strong>
          </div>
          <p className="text-xs text-muted-foreground mt-4">{order.address}</p>
          <p className="text-xs text-muted-foreground mt-2">{order.payment}</p>
          <p className="text-xs text-primary mt-6">
            {order.status === "Delivered"
              ? "Delivered with care. Thank you for shopping with Dovan."
              : "Your order is being carefully prepared for delivery."}
          </p>
        </Modal>
      )}

      {ticketModal && (
        <Modal title="How can we help?" close={() => setTicketModal(false)}>
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              const d = new FormData(e.currentTarget);
              setTickets([
                {
                  id: `TK-${103 + tickets.length}`,
                  subject: String(d.get("subject")),
                  status: "Open",
                  date: "Nov 28, 2026",
                  message: String(d.get("message")),
                },
                ...tickets,
              ]);
              setTicketModal(false);
              toast.success("Your support ticket has been created.");
            }}
          >
            <label className="form-field">
              Subject
              <input name="subject" required minLength={5} placeholder="A short description" />
            </label>
            <label className="form-field">
              Related order (optional)
              <select>
                <option>General question</option>
                {orders.map((o) => (
                  <option key={o.id}>{o.id}</option>
                ))}
              </select>
            </label>
            <label className="form-field">
              Message
              <textarea
                name="message"
                required
                minLength={10}
                rows={4}
                placeholder="Tell us a little more..."
              />
            </label>
            <Button type="submit" className="w-full">
              Send message
              <ArrowRight />
            </Button>
          </form>
        </Modal>
      )}

      {ticketDetail && (
        <Modal title={ticketDetail.subject} close={() => setTicketDetail(null)}>
          <Status value={ticketDetail.status} />
          <div className="bg-muted p-4 rounded-md my-5">
            <p className="text-xs font-semibold">You</p>
            <p className="text-sm mt-2">{ticketDetail.message}</p>
          </div>
          <p className="text-xs text-primary leading-6">
            Dovan support:{" "}
            {ticketDetail.status === "Resolved"
              ? "Your delivery window has been updated. Thank you for reaching out!"
              : "Thanks for your message. Your demo ticket is in our support queue."}
          </p>
        </Modal>
      )}
    </main>
  );
}
