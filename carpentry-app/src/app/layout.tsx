import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Carpentry Project Manager",
  description: "Manage carpentry and design/build projects",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="h-full">
      <body className="min-h-full bg-stone-50 text-stone-900 antialiased">{children}</body>
    </html>
  );
}
