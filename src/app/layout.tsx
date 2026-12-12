import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SEEN — Summarising Everything Everyone Neglected",
  description: "Discover the personalities, patterns, and fictional universe inside your conversations.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
