import type { Metadata } from "next";
import { ClerkProvider } from "@clerk/nextjs";

import "@/app/globals.css";
import { MainNav } from "@/components/nav/main-nav";
import { isClerkConfigured } from "@/lib/clerk";

export const metadata: Metadata = {
  title: "ClearSource",
  description: "Look up rennet and enzyme origins for U.S. cheese and cheese-containing foods.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const content = (
    <html lang="en">
      <body>
        <MainNav />
        <main className="mx-auto w-full max-w-6xl px-4 py-8">{children}</main>
      </body>
    </html>
  );

  if (!isClerkConfigured()) {
    return content;
  }

  return <ClerkProvider>{content}</ClerkProvider>;
}
