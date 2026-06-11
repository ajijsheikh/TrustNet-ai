import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "TrustNet AI",
  description: "Decentralized credential verification ecosystem",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-surface text-gray-900 antialiased">
        {children}
      </body>
    </html>
  );
}
