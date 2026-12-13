import type { Metadata } from "next";
import { ScrollRevealObserver } from "@/components/ScrollRevealObserver";
import "./globals.css";

export const metadata: Metadata = {
  title: "Arch Design Studio | Architecture, Engineering & Construction",
  description:
    "Architecture and civil engineering shaped around people, place and purpose.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>
        <ScrollRevealObserver />
        {children}
      </body>
    </html>
  );
}
