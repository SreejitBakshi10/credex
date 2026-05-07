import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"),
  title: "Credex AI Spend Audit",
  description: "A no-login audit for startup AI tool spend, plan fit, and Credex credit opportunities.",
  openGraph: {
    title: "Credex AI Spend Audit",
    description: "Find the AI bill hiding in plain sight.",
    type: "website"
  },
  twitter: {
    card: "summary_large_image",
    title: "Credex AI Spend Audit",
    description: "Find the AI bill hiding in plain sight."
  }
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
