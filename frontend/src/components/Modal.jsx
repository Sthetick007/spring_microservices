export default function Modal({ open, children }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#17211f]/50 p-5 backdrop-blur-sm">
      <div className="w-full max-w-xl animate-slide-up rounded-[32px] bg-white p-6 shadow-2xl">
        {children}
      </div>
    </div>
  );
}
