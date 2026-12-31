import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { currentUser, hasUsers } from "@/lib/server/auth";
import { loginAction, setupAction } from "@/lib/server/admin-actions";
import { ActionForm, Submit, input, label } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Sign In", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function LoginPage() {
  if (await currentUser()) redirect("/admin");
  const setup = !(await hasUsers());
  return (
    <main className="flex min-h-dvh items-center justify-center bg-midnight p-4">
      <div className="w-full max-w-md rounded-xl bg-white p-7 sm:p-9">
        <h1 className="font-display text-3xl text-midnight">{setup ? "Create the first administrator" : "Akwaaba Trips dashboard"}</h1>
        <p className="mt-2 text-graphite/85">{setup ? "This account can manage bookings, listings, prices and staff." : "Sign in with your staff account."}</p>
        <ActionForm action={setup ? setupAction : loginAction} className="mt-6 grid gap-4">
          {setup && <label className={label}>Your name<input name="name" required autoComplete="name" className={input} /></label>}
          <label className={label}>Email<input name="email" type="email" required autoComplete="username" className={input} /></label>
          <label className={label}>Password<input name="password" type="password" required minLength={setup ? 10 : undefined} autoComplete={setup ? "new-password" : "current-password"} className={input} /></label>
          {setup && process.env.NODE_ENV === "production" && <label className={label}>Setup key<input name="key" type="password" required className={input} /><span className="mt-1 block font-normal text-graphite/80">The ADMIN_SETUP_KEY value from the server environment.</span></label>}
          <Submit>{setup ? "Create account" : "Sign in"}</Submit>
        </ActionForm>
      </div>
    </main>
  );
}
