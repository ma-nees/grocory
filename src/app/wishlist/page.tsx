import type { Metadata } from "next";
import { WishlistView } from "@/components/dovan/wishlist-view";
import { pageMetadata } from "@/lib/dovan/meta";

export const metadata: Metadata = pageMetadata(
  "Wishlist",
  "View and manage your saved Dovan wishlist items.",
);

export default function WishlistPage() {
  return <WishlistView />;
}
