export type HeroSlide = {
  id: string;
  eyebrow: string;
  titleLine1: string;
  titleLine2: string;
  highlight: string;
  description: string;
  ctaLabel: string;
  ctaHref: string;
  badgeText: string;
  image: string;
  status: "Published" | "Draft";
};

export type CmsPage = {
  id: string;
  title: string;
  slug: string;
  status: "Published" | "Draft";
  template: "Standard" | "Landing" | "Promo";
  eyebrow: string;
  excerpt: string;
  content: string;
  ctaLabel: string;
  ctaHref: string;
  updatedAt: string;
};

export const initialHeroSlides: HeroSlide[] = [
  {
    id: "slide-1",
    eyebrow: "FRESH PICKS. EVERY DAY.",
    titleLine1: "Fresh finds.",
    titleLine2: "Everyday",
    highlight: "goodness.",
    description:
      "From farm-fresh produce to your favorite essentials. A little better, delivered to your door.",
    ctaLabel: "Shop fresh now",
    ctaHref: "/shop",
    badgeText: "Freshness you can count on.",
    image: "fresh-market",
    status: "Published",
  },
  {
    id: "slide-2",
    eyebrow: "LOCAL HARVEST",
    titleLine1: "Farm to table.",
    titleLine2: "Purely",
    highlight: "organic.",
    description:
      "Hand-selected seasonal fruits and leafy greens sourced directly from trusted Kathmandu Valley growers.",
    ctaLabel: "Explore produce",
    ctaHref: "/shop?category=Fruits+%26+Vegetables",
    badgeText: "Harvested within 24 hours.",
    image: "fresh-market",
    status: "Published",
  },
  {
    id: "slide-3",
    eyebrow: "WEEKEND SPECIALS",
    titleLine1: "Smart savings.",
    titleLine2: "Up to",
    highlight: "25% off.",
    description:
      "Stock up on pantry staples, dairy, and bakery favorites with free delivery on orders over Rs. 2,000.",
    ctaLabel: "View special deals",
    ctaHref: "/shop?deals=true",
    badgeText: "Limited-time member offers.",
    image: "fresh-market",
    status: "Published",
  },
  {
    id: "slide-4",
    eyebrow: "MORNING ESSENTIALS",
    titleLine1: "Warm loaves.",
    titleLine2: "Chilled",
    highlight: "sips.",
    description:
      "Pair stone-baked artisan sourdough with cold-pressed citrus juice and pasture-raised eggs.",
    ctaLabel: "Shop bakery & dairy",
    ctaHref: "/shop?category=Bakery",
    badgeText: "Baked & bottled every morning.",
    image: "beverages",
    status: "Published",
  },
];

export const initialPages: CmsPage[] = [
  {
    id: "page-about",
    title: "About Dovan",
    slug: "about-dovan",
    status: "Published",
    template: "Standard",
    eyebrow: "OUR STORY",
    excerpt: "Thoughtfully sourced groceries delivered fresh across Kathmandu Valley.",
    content:
      "Dovan connects local farmers, artisan bakers, and trusted producers directly with your kitchen.\n\nEvery order is packed with care, checked for freshness, and delivered right to your doorstep.",
    ctaLabel: "Shop fresh catalog",
    ctaHref: "/shop",
    updatedAt: "Nov 30, 2026",
  },
  {
    id: "page-fresh-promise",
    title: "Freshness Promise",
    slug: "freshness-promise",
    status: "Published",
    template: "Landing",
    eyebrow: "QUALITY GUARANTEE",
    excerpt: "100% farm-fresh quality or an instant replacement on every delivery.",
    content:
      "We inspect every batch of produce, dairy, and bakery items before it leaves our hub.\n\nIf anything arrives below your expectations, our support team will replace or refund it immediately.",
    ctaLabel: "Browse daily picks",
    ctaHref: "/shop?sort=new",
    updatedAt: "Nov 29, 2026",
  },
  {
    id: "page-seasonal-guide",
    title: "Winter Harvest Guide",
    slug: "winter-harvest-guide",
    status: "Draft",
    template: "Promo",
    eyebrow: "SEASONAL GUIDE",
    excerpt: "Upcoming seasonal produce picks and recipe pairings.",
    content:
      "Discover crisp greens, citrus, and root vegetables coming into peak season this month.",
    ctaLabel: "Explore fruits & veggies",
    ctaHref: "/shop?category=Fruits+%26+Vegetables",
    updatedAt: "Nov 28, 2026",
  },
  {
    id: "page-delivery-zones",
    title: "Delivery Areas & Schedule",
    slug: "delivery-areas",
    status: "Published",
    template: "Standard",
    eyebrow: "LOCAL DELIVERY",
    excerpt: "Same-day morning and evening delivery slots across Kathmandu, Lalitpur, and Bhaktapur.",
    content:
      "Choose your preferred delivery window at checkout. Orders over Rs. 2,000 qualify for free doorstep delivery.\n\nCold-chain items are packed in insulated crates so dairy, berries, and chilled fillets arrive fresh.",
    ctaLabel: "Start shopping",
    ctaHref: "/shop",
    updatedAt: "Nov 27, 2026",
  },
  {
    id: "page-sell-with-us",
    title: "Partner With Dovan",
    slug: "partner-with-us",
    status: "Published",
    template: "Landing",
    eyebrow: "FOR LOCAL PRODUCERS",
    excerpt: "Reach thousands of households across the valley with transparent payouts and cold-chain support.",
    content:
      "Whether you run an organic farm, neighborhood bakery, or specialty pantry brand, Dovan helps you manage inventory and reach daily grocery shoppers.",
    ctaLabel: "Visit seller hub",
    ctaHref: "/seller/overview",
    updatedAt: "Nov 26, 2026",
  },
];

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
