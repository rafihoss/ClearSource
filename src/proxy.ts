import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";

import { isClerkConfigured } from "@/lib/clerk";

const isProtectedRoute = createRouteMatcher([
  "/dashboard(.*)",
  "/submissions(.*)",
  "/admin(.*)",
]);

export default clerkMiddleware(async (auth, req) => {
  if (!isClerkConfigured()) {
    return;
  }

  if (isProtectedRoute(req)) {
    await auth.protect();
  }
});

export const config = {
  matcher: ["/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpg|png|gif|svg|ttf|woff2?|ico)).*)", "/(api|trpc)(.*)"],
};
