import type { Metadata } from "next";
import type { ReactNode } from "react";
import "../styles.css";
import { Providers } from "@/components/providers";

export const metadata: Metadata = {
  title: "Dovan — Fresh finds, everyday",
  description:
    "Thoughtfully chosen fresh groceries and everyday essentials, delivered with care by Dovan.",
  authors: [{ name: "Dovan" }],
  openGraph: {
    title: "Dovan — Fresh finds, everyday",
    description: "Fresh groceries and everyday essentials, delivered with care.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Dovan — Fresh finds, everyday",
    description: "Fresh groceries and everyday essentials, delivered with care.",
  },
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon-48x48.png", sizes: "48x48", type: "image/png" },
      { url: "/favicon.ico", sizes: "any" },
    ],
    shortcut: "/favicon.ico",
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Manrope:wght@400;500;600;700;800&display=swap"
        />
      </head>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
