import { Loader2 } from "lucide-react";

const variants = {
  primary: "coral-button",
  dark: "bg-[#17211f] text-[#fff8ef] hover:bg-[#24332f]",
  green: "teal-button",
  danger: "bg-red-600 text-white hover:bg-red-700",
  ghost: "bg-slate-100 text-slate-800 hover:bg-slate-200",
};

export default function Button({
  children,
  className = "",
  variant = "primary",
  loading = false,
  icon: Icon,
  as: Component = "button",
  ...props
}) {
  return (
    <Component
      className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl px-5 font-bold shadow-sm transition duration-200 hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-55 ${variants[variant]} ${className}`}
      disabled={loading || props.disabled}
      {...props}
    >
      {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : Icon ? <Icon className="h-4 w-4" /> : null}
      <span>{children}</span>
    </Component>
  );
}
