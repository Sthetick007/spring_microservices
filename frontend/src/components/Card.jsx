export default function Card({ children, className = "", ...props }) {
  return (
    <section className={`rounded-3xl border border-slate-300 bg-white p-6 shadow-[0_18px_50px_rgba(15,23,42,0.10)] ${className}`} {...props}>
      {children}
    </section>
  );
}
