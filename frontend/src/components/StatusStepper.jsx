const steps = [
  { key: "REQUESTED", label: "Requested" },
  { key: "CONFIRMED", label: "Assigned" },
  { key: "ARRIVING", label: "Arriving" },
  { key: "ARRIVED", label: "Pickup" },
  { key: "STARTED", label: "In ride" },
  { key: "COMPLETED", label: "Done" },
];

const order = {
  REQUESTED: 0,
  CONFIRMED: 1,
  ARRIVING: 2,
  ARRIVED: 3,
  STARTED: 4,
  COMPLETED: 5,
  CANCELLED: -1,
};

export default function StatusStepper({ status }) {
  const active = order[status] ?? 0;

  return (
    <div className="rounded-[24px] bg-[#fff8ef] p-4 text-[#17211f]">
      <div className="space-y-3">
        {steps.map((step, index) => {
          const done = index <= active;
          const current = index === active;
          return (
            <div key={step.key} className="flex items-center gap-3">
              <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 transition ${done ? "border-[#ff7d66] bg-[#ff7d66]" : "border-stone-300 bg-white"}`}>
                {done ? <span className="h-2.5 w-2.5 rounded-full bg-[#17211f]" /> : null}
              </span>
              <span className={`text-sm font-black ${current ? "text-[#17211f]" : done ? "text-stone-700" : "text-stone-400"}`}>{step.label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
