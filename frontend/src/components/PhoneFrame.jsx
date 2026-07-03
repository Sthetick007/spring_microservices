export default function PhoneFrame({ children }) {
  return (
    <main className="min-h-screen bg-[#eaf3ff] px-5 py-6 lg:px-10">
      <div className="app-shell mx-auto">{children}</div>
    </main>
  );
}
