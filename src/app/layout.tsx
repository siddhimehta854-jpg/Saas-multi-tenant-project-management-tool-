import type { Metadata } from "next";
import "./globals.css";
import "./views.css";

export const metadata: Metadata = {
  title: "Northstar | Team workspace",
  description: "Projects, people, and progress in one shared workspace.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full">{children}</body>
    </html>
  );
}
