import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";

export function MainNav() {
  return (
    <header className="border-b bg-white/80">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-4 sm:gap-3">
        <Link href="/" className="text-lg font-semibold">
          ClearSource
        </Link>
        <nav aria-label="Main navigation" className="flex items-center gap-2 sm:gap-4">
          <Link href="/#about" className="text-sm font-medium text-muted-foreground hover:text-primary">
            About
          </Link>
          <Link href="/submissions/new" className={buttonVariants({ variant: "outline", size: "sm" })}>
            Request a review
          </Link>
        </nav>
      </div>
    </header>
  );
}
