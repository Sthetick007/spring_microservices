import { ArrowLeft, CarFront } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { loginUser, registerUser } from "../../api/userApi.js";
import Button from "../../components/Button.jsx";
import Input from "../../components/Input.jsx";
import Toast from "../../components/Toast.jsx";
import { setSession } from "../../lib/session.js";

export default function RiderAuthPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "rider@demo.com", password: "password" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      if (mode === "register") {
        const registerRes = await registerUser({ ...form, role: "USER" });
        if (registerRes.error) throw new Error(registerRes.error);
      }
      const loginRes = await loginUser({ email: form.email, password: form.password });
      if (loginRes.error) throw new Error(loginRes.error);
      setSession(loginRes.data);
      navigate("/rider");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell accent="coral" title="User access" subtitle="Book a ride with fare selection and live trip tracking.">
      <AuthForm mode={mode} setMode={setMode} form={form} setForm={setForm} error={error} loading={loading} submit={submit} role="User" />
    </AuthShell>
  );
}

export function AuthShell({ children, accent, title, subtitle }) {
  const isCoral = accent === "coral";
  return (
    <main className="warm-shell flex min-h-screen items-center justify-center px-5 py-8">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-[36px] bg-white shadow-[0_28px_90px_rgba(23,33,31,0.18)] lg:grid-cols-[0.95fr_1.05fr]">
        <section className={`hidden p-10 lg:flex lg:flex-col lg:justify-between ${isCoral ? "bg-[#ff7d66] text-[#17211f]" : "bg-[#17211f] text-[#fff8ef]"}`}>
          <Link to="/" className="inline-flex w-fit items-center gap-2 rounded-full bg-white/80 px-4 py-2 text-sm font-black text-[#17211f]">
            <ArrowLeft className="h-4 w-4" />
            Back
          </Link>
          <div>
            <div className={`mb-8 inline-flex rounded-3xl p-5 ${isCoral ? "bg-[#17211f] text-white" : "bg-teal-400 text-[#17211f]"}`}>
              <CarFront className="h-12 w-12" />
            </div>
            <h1 className="font-display text-6xl font-black leading-tight">{title}</h1>
            <p className={`mt-5 text-xl font-semibold leading-8 ${isCoral ? "text-[#263330]" : "text-stone-300"}`}>{subtitle}</p>
          </div>
          <div className="rounded-[28px] bg-white/30 p-5 font-black backdrop-blur">
            Demo credentials are prefilled.
          </div>
        </section>
        <section className="p-6 sm:p-10">
          <Link to="/" className="mb-8 inline-flex items-center gap-2 rounded-full bg-stone-100 px-4 py-2 text-sm font-black text-stone-700 lg:hidden">
            <ArrowLeft className="h-4 w-4" />
            Back
          </Link>
          {children}
        </section>
      </div>
    </main>
  );
}

function AuthForm({ mode, setMode, form, setForm, error, loading, submit, role }) {
  return (
    <div className="mx-auto max-w-md">
      <h2 className="font-display text-4xl font-black text-[#17211f]">{role} sign in</h2>
      <div className="mt-8 grid grid-cols-2 rounded-2xl bg-stone-100 p-1">
        {["login", "register"].map((item) => (
          <button
            key={item}
            type="button"
            className={`rounded-xl px-4 py-3 text-sm font-black capitalize ${mode === item ? "bg-white text-[#17211f] shadow" : "text-stone-500"}`}
            onClick={() => setMode(item)}
          >
            {item}
          </button>
        ))}
      </div>
      <form className="mt-6 space-y-4" onSubmit={submit}>
        {mode === "register" ? <Input label="Name" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required /> : null}
        <Input label="Email" type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} required />
        <Input label="Password" type="password" minLength={6} value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} required />
        <Toast message={error} />
        <Button className="w-full" loading={loading} type="submit" variant="dark">
          {mode === "login" ? `Log in as ${role}` : `Create ${role} account`}
        </Button>
      </form>
      <p className="mt-5 rounded-2xl bg-stone-100 px-4 py-3 text-sm font-black text-stone-600">
        Demo: {role === "User" ? "rider@demo.com" : "driver@demo.com"} / password
      </p>
    </div>
  );
}
