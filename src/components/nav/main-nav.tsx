import Link from "next/link";
import { SignedIn, SignedOut, SignInButton, UserButton } from "@clerk/nextjs";
import { UserRole } from "@prisma/client";

import { Button } from "@/components/ui/button";

export function MainNav({
  role,
  clerkEnabled,
}: {
  role?: UserRole;
  clerkEnabled: boolean;
}) {
  return (
    <header className="border-b bg-white/80 backdrop-blur">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4">
        <Link href="/" className="text-lg font-semibold">
          ClearSource
        </Link>
        <nav className="flex items-center gap-3">
          <Link href="/dashboard" className="text-sm text-muted-foreground hover:text-foreground">
            Dashboard
          </Link>
          <Link
            href="/submissions/new"
            className="text-sm text-muted-foreground hover:text-foreground"
          >
            New Submission
          </Link>
          {role === UserRole.ADMIN && (
            <Link href="/admin" className="text-sm text-muted-foreground hover:text-foreground">
              Admin
            </Link>
          )}
          {!clerkEnabled ? (
            <span className="rounded-full bg-secondary px-3 py-1 text-xs text-secondary-foreground">
              Demo auth mode
            </span>
          ) : (
            <>
              <SignedOut>
                <SignInButton mode="modal">
                  <Button variant="outline" size="sm">
                    Sign in
                  </Button>
                </SignInButton>
              </SignedOut>
              <SignedIn>
                <UserButton />
              </SignedIn>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
