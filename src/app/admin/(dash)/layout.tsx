import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { requireUser } from "@/lib/server/auth";
import { logoutAction } from "@/lib/server/admin-actions";
import { AdminNav } from "@/components/admin/AdminNav";

export const metadata: Metadata = { title: "Dashboard", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function DashLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  return (
    <div className="min-h-dvh bg-[#f2f5f9] lg:grid lg:grid-cols-[14rem_1fr]">
      <header className="flex flex-col gap-4 bg-midnight p-4 text-white lg:sticky lg:top-0 lg:h-dvh lg:p-5">
        <div className="flex items-center justify-between lg:block">
          <Link href="/admin" className="font-display text-2xl">Akwaaba Trips</Link>
          <Link href="/" className="text-sm text-white/80 underline underline-offset-4 lg:mt-1 lg:block">View website</Link>
        </div>
        <Suspense><AdminNav admin={user.role === "admin"} /></Suspense>
        <form action={logoutAction} className="flex items-center justify-between gap-3 text-sm lg:mt-auto lg:block">
          <p className="truncate text-white/85">{user.name} ({user.role})</p>
          <button className="min-h-9 font-semibold underline underline-offset-4">Sign out</button>
        </form>
      </header>
      <main id="main" className="min-w-0 p-4 sm:p-6 lg:p-8">{children}</main>
    </div>
  );
}
