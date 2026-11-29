import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Activity, Globe2, ShieldCheck } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { Button, Field, Input } from "../components/ui";
import { getErrorMessage } from "../utils/format";
const schema = z.object({
  email: z.string().trim().email("Enter a valid email"),
  password: z.string().min(1, "Enter your password").max(72),
});
export function Login() {
  const auth = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<z.infer<typeof schema>>({ resolver: zodResolver(schema) });
  if (auth.isAuthenticated) return <Navigate to="/dashboard" replace />;
  return (
    <div className="grid min-h-screen bg-white dark:bg-slate-950 lg:grid-cols-2">
      <section className="relative hidden flex-col justify-between overflow-hidden bg-[#171936] p-16 text-white lg:flex">
        <div className="flex items-center gap-3 text-xl font-semibold">
          <Activity /> Central Admin
        </div>
        <div className="absolute -right-40 top-28 h-[520px] w-[520px] rounded-full border border-white/10" />
        <div className="absolute -right-16 top-52 h-80 w-80 rounded-full border border-white/10" />
        <div className="relative max-w-lg">
          <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-2 text-sm text-violet-200">
            <Globe2 size={16} /> One workspace. Every website.
          </div>
          <h1 className="text-5xl font-semibold leading-tight tracking-tight">
            A clearer view of
            <br />
            your entire business.
          </h1>
          <p className="mt-6 text-lg leading-relaxed text-slate-300">
            Manage conversations, discover talent, and keep your websites moving
            forward — all in one place.
          </p>
        </div>
        <p className="text-sm text-slate-400">
          Your connected operations workspace
        </p>
      </section>
      <main className="flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-sm">
          <div className="mb-8 grid h-12 w-12 place-items-center rounded-2xl bg-brand-soft text-brand">
            <ShieldCheck />
          </div>
          <h2 className="text-3xl font-semibold tracking-tight">
            Welcome back
          </h2>
          <p className="mb-8 mt-2 text-muted">
            Sign in to your admin workspace.
          </p>
          <form
            className="grid gap-5"
            onSubmit={handleSubmit(async (values) => {
              setError("");
              try {
                await auth.login(values.email, values.password);
                navigate("/dashboard", { replace: true });
              } catch (e) {
                setError(getErrorMessage(e));
              }
            })}
          >
            <Field label="Email address" error={errors.email?.message}>
              <Input
                autoComplete="username"
                type="email"
                placeholder="you@company.com"
                {...register("email")}
              />
            </Field>
            <Field label="Password" error={errors.password?.message}>
              <Input
                type="password"
                autoComplete="current-password"
                {...register("password")}
              />
            </Field>
            {error && (
              <p role="alert" className="text-sm text-rose-600">
                {error}
              </p>
            )}
            <Button disabled={isSubmitting} className="mt-2 w-full">
              {isSubmitting ? "Signing in…" : "Sign in"}
            </Button>
          </form>
          <p className="mt-6 text-sm text-muted">
            Need access? Contact your workspace administrator.
          </p>
        </div>
      </main>
    </div>
  );
}
