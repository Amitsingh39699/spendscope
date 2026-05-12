import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SpendScope — AI Spend Audit",
  description:
    "Find out in 60 seconds where your team is overpaying for AI tools. Get a free, instant audit with actionable recommendations.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_BASE_URL ?? "https://spendscope.credex.rocks"),
  openGraph: {
    title: "SpendScope — Free AI Spend Audit",
    description:
      "Find out in 60 seconds where your team is overpaying for AI tools. Free, instant audit.",
    images: ["/og-default.png"],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "SpendScope — Free AI Spend Audit",
    description: "Find out in 60 seconds where your team is overpaying for AI tools.",
    images: ["/og-default.png"],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
