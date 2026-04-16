import type { Metadata } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import { UserRole } from "@prisma/client";

import "@/app/globals.css";
import { MainNav } from "@/components/nav/main-nav";
import { isClerkConfigured } from "@/lib/clerk";
import { getCurrentUser } from "@/lib/session";

export const metadata: Metadata = {
  title: "ClearSource MVP",
  description: "Ingredient verification workflow assistant",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  let role: UserRole | undefined;

  try {
    const user = await getCurrentUser();
    role = user.role;
  } catch {
    role = undefined;
  }

  const content = (
    <html lang="en">
      <body>
        <MainNav role={role} clerkEnabled={isClerkConfigured()} />
        <main className="mx-auto w-full max-w-6xl px-4 py-8">{children}</main>
      </body>
    </html>
  );

  if (!isClerkConfigured()) {
    return content;
  }

  return <ClerkProvider>{content}</ClerkProvider>;
}
