import type { Metadata } from "next";
import { Cairo, Inter, Playfair_Display } from "next/font/google";
import "./globals.css";

const headingSerif = Playfair_Display({
  variable: "--font-heading",
  subsets: ["latin"],
});

const bodySans = Inter({
  variable: "--font-body",
  subsets: ["latin"],
});

const arabicSans = Cairo({
  variable: "--font-arabic",
  subsets: ["arabic", "latin"],
});

export const metadata: Metadata = {
  title: "SIGN Salon | Luxury Hair & Beauty in Kuwait",
  description:
    "SIGN Salon offers refined hair, nail, and beauty services in Kuwait. Book your appointment online.",
  openGraph: {
    title: "SIGN Salon | Luxury Hair & Beauty in Kuwait",
    description:
      "SIGN Salon offers refined hair, nail, and beauty services in Kuwait. Book your appointment online.",
    type: "website",
    url: "https://signsalon.example.com",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${headingSerif.variable} ${bodySans.variable} ${arabicSans.variable}`}>
        {children}
      </body>
    </html>
  );
}
