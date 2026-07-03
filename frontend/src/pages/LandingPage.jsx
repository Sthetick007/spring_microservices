import { CarFront, Gauge, MoveRight } from "lucide-react";
import { Link } from "react-router-dom";

export default function LandingPage() {
  return (
    <main className="warm-shell min-h-screen px-6 py-8">
      <div className="mx-auto flex min-h-[calc(100vh-64px)] max-w-6xl flex-col">
        <nav className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="rounded-2xl bg-[#17211f] p-3 text-[#fff8ef]">
              <CarFront className="h-6 w-6" />
            </div>
            <div>
              <p className="font-display text-2xl font-black text-[#17211f]">OlaFlow</p>
              <p className="text-sm font-bold text-stone-500">Ride booking dashboard</p>
            </div>
          </div>
        </nav>

        <section className="grid flex-1 items-center gap-10 py-12 lg:grid-cols-[0.86fr_1.14fr]">
          <div>
            <p className="mb-5 inline-flex rounded-full bg-white px-4 py-2 text-sm font-black text-[#ff6f55] shadow">
              Fast route search, fare choice, live trip control
            </p>
            <h1 className="max-w-2xl font-display text-5xl font-black leading-[1.02] text-[#17211f] md:text-7xl">
              Book and manage rides from one clean map UI.
            </h1>
            <p className="mt-6 max-w-xl text-lg font-semibold leading-8 text-stone-600">
              A fresh light interface with a map-first user flow and a focused dispatch board for drivers.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <EntryCard
              to="/rider/auth"
              icon={CarFront}
              title="User"
              text="Search route, compare fares, book, track, and review."
              button="Book a ride"
              tone="coral"
            />
            <EntryCard
              to="/driver/auth"
              icon={Gauge}
              title="Driver"
              text="Go online, accept requests, arrive, start, and end rides."
              button="Open driver console"
              tone="teal"
            />
          </div>
        </section>
      </div>
    </main>
  );
}

function EntryCard({ to, icon: Icon, title, text, button, tone }) {
  const isCoral = tone === "coral";
  return (
    <Link
      to={to}
      className={`group flex min-h-[360px] flex-col justify-between rounded-[34px] p-7 shadow-[0_22px_70px_rgba(23,33,31,0.14)] transition hover:-translate-y-1 ${
        isCoral ? "bg-[#ff7d66] text-[#17211f]" : "bg-[#17211f] text-[#fff8ef]"
      }`}
    >
      <div>
        <div className={`mb-8 inline-flex rounded-3xl p-4 ${isCoral ? "bg-[#17211f] text-white" : "bg-teal-400 text-[#17211f]"}`}>
          <Icon className="h-10 w-10" />
        </div>
        <h2 className="font-display text-5xl font-black">{title}</h2>
        <p className={`mt-4 text-lg font-semibold leading-7 ${isCoral ? "text-[#263330]" : "text-stone-300"}`}>{text}</p>
      </div>
      <div className={`mt-8 flex items-center justify-between rounded-2xl px-5 py-4 font-black ${isCoral ? "bg-white" : "bg-white text-[#17211f]"}`}>
        {button}
        <MoveRight className="h-5 w-5 transition group-hover:translate-x-1" />
      </div>
    </Link>
  );
}
