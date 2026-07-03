export default function Input({ label, error, className = "", ...props }) {
  return (
    <label className="block">
      {label ? <span className="mb-2 block text-sm font-semibold text-slate-600">{label}</span> : null}
      <input
        className={`min-h-12 w-full rounded-2xl border border-stone-300 bg-stone-50 px-4 font-semibold text-[#17211f] outline-none transition placeholder:text-stone-500 focus:border-[#ff7d66] focus:bg-white focus:ring-4 focus:ring-orange-100 ${className}`}
        {...props}
      />
      {error ? <span className="mt-2 block text-sm font-semibold text-red-600">{error}</span> : null}
    </label>
  );
}
