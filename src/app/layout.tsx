import type { Metadata } from "next";
import "./globals.css";
import { Header } from "@/components/header";

export const metadata: Metadata = {
  title: "ShopTolochna",
  description: "E-commerce clothing shop"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru">
      <body>
        <Header />
        <main className="container-page py-8">{children}</main>
      </body>
    </html>
  );
}
