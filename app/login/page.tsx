import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import LoginForm from "./login-form";

export default async function LoginPage() {
  if (await getCurrentUser()) redirect("/");
  return <main className="login-wrap">
    <section className="login-panel">
      <div className="login-brand">OCEANSKY <span>CAMPUS</span></div>
      <div className="eyebrow">Institutional management platform</div>
      <h1>Welcome back</h1>
      <p className="sub">Sign in using your institution account.</p>
      <LoginForm />
      <p className="login-foot">Access is restricted to authorised institutional users.</p>
    </section>
  </main>;
}
