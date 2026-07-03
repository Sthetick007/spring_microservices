import { LogOut } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { clearSession } from "../lib/session.js";

export default function Header({ title, subtitle }) {
  const navigate = useNavigate();
  return (
    <header className="mb-8 flex items-start justify-between gap-4">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.22em] text-blue-700">Ola Demo</p>
        <h1 className="mt-1 font-display text-4xl font-bold text-slate-950">{title}</h1>
        {subtitle ? <p className="mt-2 text-sm font-semibold text-slate-600">{subtitle}</p> : null}
      </div>
      <button
        className="rounded-2xl bg-white p-3 text-muted shadow-soft transition hover:text-ink"
        aria-label="Log out"
        onClick={() => {
          clearSession();
          navigate("/");
        }}
      >
        <LogOut className="h-5 w-5" />
      </button>
    </header>
  );
}
