import type { Metadata } from "next";
import { Inter, Cormorant_Garamond, Fraunces } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://vikkyscafe.vercel.app"),
  title: "Vikky's Gardens | Premium Café & Restaurant in Bangalore",
  description: "Experience the fine editorial blend of nature & gastronomy at Vikky's Gardens. Explore our curated signature coffee, wood-fired pizzas, cheesecakes and tiramisu.",
  keywords: ["Vikky's Gardens", "café Bangalore", "restaurant", "coffee", "pizza", "cheesecake", "tiramisu", "best café"],
  authors: [{ name: "Vikky's Gardens" }],
  openGraph: {
    title: "Vikky's Gardens | Premium Café & Restaurant",
    description: "A curated editorial experience of nature, flavor & artisanal craft. 200+ gourmet specialties, artisanal coffees, wood-fired pizzas & handcrafted desserts.",
    type: "website",
    locale: "en_IN",
    siteName: "Vikky's Gardens",
    images: [
      {
        url: "/images/tandoori_pizza.png",
        width: 600,
        height: 600,
        alt: "Vikky's Gardens Signature Dishes",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Vikky's Gardens | Premium Café & Restaurant",
    description: "A curated editorial experience of nature, flavor & artisanal craft. 200+ gourmet items.",
    images: ["/images/tandoori_pizza.png"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${cormorant.variable} ${fraunces.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
