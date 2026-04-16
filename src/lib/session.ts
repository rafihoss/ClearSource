"use server";

import { auth } from "@clerk/nextjs/server";
import { UserRole } from "@prisma/client";

import { isClerkConfigured } from "@/lib/clerk";
import { prisma } from "@/lib/prisma";

export type SessionUser = {
  id: string;
  email: string;
  fullName: string | null;
  role: UserRole;
};

export async function getCurrentUser(): Promise<SessionUser> {
  if (!isClerkConfigured()) {
    return getFallbackUser();
  }

  const { userId } = await auth();

  if (userId) {
    const existing = await prisma.user.findUnique({
      where: { clerkId: userId },
    });

    if (existing) {
      return existing;
    }

    const created = await prisma.user.create({
      data: {
        clerkId: userId,
        email: `${userId}@clerk.local`,
        fullName: "New User",
        role: UserRole.USER,
      },
    });

    return created;
  }

  return getFallbackUser();
}

export async function requireAdmin() {
  const user = await getCurrentUser();
  if (user.role !== UserRole.ADMIN) {
    throw new Error("Admin access required.");
  }
  return user;
}

async function getFallbackUser() {
  const fallbackEmail = process.env.DEMO_USER_EMAIL ?? "user1@example.com";
  const fallback = await prisma.user.findUnique({
    where: { email: fallbackEmail },
  });

  if (!fallback) {
    throw new Error(
      "No authenticated user and no DEMO_USER_EMAIL match. Run prisma seed and set DEMO_USER_EMAIL.",
    );
  }

  return fallback;
}
