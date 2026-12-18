import { redirect } from "next/navigation";
import { getAdministrator, signIn } from "@/auth";

export const dynamic = "force-dynamic";
export const metadata = { title: "Admin sign-in", robots: { index: false, follow: false } };

export default async function SignInPage({ searchParams }: { searchParams: Promise<{ error?: string; session?: string }> }) {
  if (await getAdministrator()) redirect("/admin");
  const { error, session } = await searchParams;
  return (
    <main className="mx-auto grid min-h-dvh max-w-md place-content-center px-5">
      <section className="rounded-3xl border border-border bg-surface p-8">
        <h1 className="font-display text-3xl font-bold">Portfolio administration</h1>
        <p className="mt-3 text-sm text-muted-foreground">Sign in with your administrator Google account.</p>
        {session === "expired" && <p role="status" className="mt-4 text-sm text-muted-foreground">Your admin session ended. Sign in to continue.</p>}
        {error && <p role="alert" className="mt-4 text-sm text-red-800">Access denied or sign-in could not be completed.</p>}
        <form action={async () => {
          "use server";
          await signIn("google", { redirectTo: "/admin" });
        }}>
          <button className="mt-6 rounded-xl bg-accent px-5 py-3 font-semibold text-white">Continue with Google</button>
        </form>
      </section>
    </main>
  );
}
