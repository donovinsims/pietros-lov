import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Phone, NavBar, LargeTitle, PrimaryButton } from "@/ios/ui";

export const Route = createFileRoute("/auth")({ component: AuthPage });

function AuthPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit() {
    setErr(null); setLoading(true);
    try {
      if (mode === "signup") {
        const { error } = await supabase.auth.signUp({
          email, password,
          options: { emailRedirectTo: `${window.location.origin}/`, data: { name } },
        });
        if (error) throw error;
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      }
      router.navigate({ to: "/" });
    } catch (e: any) {
      setErr(e.message ?? "Auth failed");
    } finally { setLoading(false); }
  }

  return (
    <Phone>
      <NavBar title={mode === "signin" ? "Sign in" : "Create account"} showBack />
      <div className="px-5 pt-2">
        <LargeTitle title={mode === "signin" ? "Welcome back" : "Join Pietro's"} subtitle="Order your favorites in seconds." />
        <div className="space-y-3 mt-4">
          {mode === "signup" && (
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name"
              className="w-full h-12 px-4 rounded-[12px] bg-[var(--ios-fill)] text-[17px] outline-none" />
          )}
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email"
            className="w-full h-12 px-4 rounded-[12px] bg-[var(--ios-fill)] text-[17px] outline-none" />
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password"
            className="w-full h-12 px-4 rounded-[12px] bg-[var(--ios-fill)] text-[17px] outline-none" />
          {err && <div className="text-[13px] text-[var(--ios-red)]">{err}</div>}
          <PrimaryButton onClick={submit} disabled={loading}>
            {loading ? "…" : mode === "signin" ? "Sign in" : "Create account"}
          </PrimaryButton>
          <button onClick={() => setMode(mode === "signin" ? "signup" : "signin")}
            className="w-full text-[15px] text-[var(--ios-accent)] py-2">
            {mode === "signin" ? "New here? Create an account" : "Have an account? Sign in"}
          </button>

          <div className="mt-4 p-4 rounded-[14px] border border-[var(--ios-separator)] bg-[var(--ios-fill)]">
            <div className="text-[13px] font-semibold text-[var(--ios-label)]">Owner / Admin demo login</div>
            <div className="mt-1 text-[13px] text-[var(--ios-label-secondary)] leading-5">
              Email: <span className="font-mono text-[var(--ios-label)]">test@gmail.com</span><br />
              Password: <span className="font-mono text-[var(--ios-label)]">Roscoe123</span>
            </div>
            <button
              onClick={() => { setMode("signup"); setEmail("test@gmail.com"); setPassword("Roscoe123"); setName("Owner"); }}
              className="mt-3 text-[13px] text-[var(--ios-accent)]"
            >
              Auto-fill credentials →
            </button>
          </div>
        </div>

      </div>
    </Phone>
  );
}