export default function Toast({ message, tone = "error" }) {
  if (!message) return null;
  const colors = tone === "success" ? "border-emerald-500/30 bg-mintsoft text-emerald-700" : "border-red-600/30 bg-red-50 text-red-700";
  return <div className={`rounded-xl border px-4 py-3 text-sm font-semibold ${colors}`}>{message}</div>;
}
