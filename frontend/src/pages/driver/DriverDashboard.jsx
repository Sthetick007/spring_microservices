import { Check, Gauge, MapPinned, Navigation, Power, Route, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { completeRide, confirmBooking } from "../../api/bookingApi.js";
import Button from "../../components/Button.jsx";
import MapCanvas from "../../components/MapCanvas.jsx";
import Modal from "../../components/Modal.jsx";
import StatusStepper from "../../components/StatusStepper.jsx";
import { EVENTS, publish, subscribe } from "../../lib/broadcast.js";
import { distanceKm } from "../../lib/haversine.js";
import { getDriverByUserId, saveBooking } from "../../lib/mockDb.js";
import { getDrivingRoute, getFallbackRoute } from "../../lib/osrm.js";
import { getSession } from "../../lib/session.js";

const seededPickup = { lat: 28.6315, lng: 77.2167 };
const seededDrop = { lat: 28.4949, lng: 77.0884 };
const seededRoute = getFallbackRoute(seededPickup, seededDrop);

const seededRide = {
  booking: {
    id: 777,
    riderId: 1,
    driverId: null,
    pickupLocation: "Connaught Place, New Delhi",
    dropLocation: "Cyber City, Gurugram",
    pickupLat: seededPickup.lat,
    pickupLng: seededPickup.lng,
    dropLat: seededDrop.lat,
    dropLng: seededDrop.lng,
    status: "REQUESTED",
    fare: 538,
    vehicleType: "Comfort Sedan",
    distanceKm: Number(seededRoute.distanceKm.toFixed(1)),
    etaMin: seededRoute.durationMin,
    routeGeometry: seededRoute.geometry,
    createdAt: new Date().toISOString(),
  },
  rider: { id: 1, name: "Rahul Verma", email: "rider@demo.com", role: "USER" },
  trip: {
    pickup: seededPickup,
    drop: seededDrop,
    distanceKm: Number(seededRoute.distanceKm.toFixed(1)),
    etaMin: seededRoute.durationMin,
    fare: 538,
    vehicle: "Comfort Sedan",
    routeGeometry: seededRoute.geometry,
  },
};

export default function DriverDashboard() {
  const session = getSession();
  const [profile, setProfile] = useState({ ...getDriverByUserId(session.id), available: true });
  const [incoming, setIncoming] = useState(null);
  const [activeRide, setActiveRide] = useState(null);
  const [stage, setStage] = useState("IDLE");
  const [showAccepted, setShowAccepted] = useState(false);

  useEffect(() => {
    saveBooking(seededRide.booking);
    setIncoming(seededRide);
    getDrivingRoute(seededPickup, seededDrop).then((route) => {
      const nextSeededRide = {
        ...seededRide,
        booking: {
          ...seededRide.booking,
          distanceKm: Number(route.distanceKm.toFixed(1)),
          etaMin: route.durationMin,
          routeGeometry: route.geometry,
        },
        trip: {
          ...seededRide.trip,
          distanceKm: Number(route.distanceKm.toFixed(1)),
          etaMin: route.durationMin,
          routeGeometry: route.geometry,
        },
      };
      saveBooking(nextSeededRide.booking);
      setIncoming((current) => current?.booking?.id === seededRide.booking.id ? nextSeededRide : current);
    });
    return subscribe((event) => {
      if (event.type === EVENTS.RIDE_REQUESTED) {
        saveBooking(event.payload.booking);
        setIncoming(event.payload);
      }
    });
  }, []);

  const pickupDistance = useMemo(() => {
    const ride = incoming?.booking || activeRide;
    if (!ride) return 0;
    return distanceKm(
      { lat: profile?.latitude || 28.6139, lng: profile?.longitude || 77.209 },
      { lat: ride.pickupLat, lng: ride.pickupLng }
    );
  }, [incoming, activeRide, profile]);

  async function acceptRide() {
    const ride = incoming.booking;
    const confirmed = await confirmBooking(ride.id, session.id);
    const enriched = { ...ride, ...confirmed, driverId: session.id, status: "CONFIRMED" };
    saveBooking(enriched);
    setActiveRide(enriched);
    setIncoming(null);
    setStage("CONFIRMED");
    setShowAccepted(true);
    publish(EVENTS.RIDE_CONFIRMED, { booking: enriched, driver: profile, driverUser: session });
    window.setTimeout(() => setShowAccepted(false), 900);
  }

  function advance(nextStage, eventType, status) {
    const booking = { ...activeRide, status };
    saveBooking(booking);
    setActiveRide(booking);
    setStage(nextStage);
    publish(eventType, { booking, driver: profile, driverUser: session });
  }

  async function finishRide() {
    const complete = await completeRide(activeRide.id);
    const booking = { ...activeRide, ...complete, status: "COMPLETED" };
    saveBooking(booking);
    setActiveRide(booking);
    setStage("COMPLETED");
    publish(EVENTS.RIDE_COMPLETED, { booking, driver: profile, driverUser: session });
  }

  const displayedRide = activeRide || incoming?.booking || seededRide.booking;
  const pickupCoords = { lat: displayedRide.pickupLat, lng: displayedRide.pickupLng };
  const dropCoords = { lat: displayedRide.dropLat, lng: displayedRide.dropLng };
  const driverCoords = { lat: profile?.latitude || 28.6139, lng: profile?.longitude || 77.209 };

  return (
    <main className="min-h-screen bg-[#101816] p-5 text-[#fff8ef] lg:p-8">
      <div className="mx-auto grid max-w-7xl gap-5 lg:grid-cols-[420px_1fr]">
        <aside className="rounded-[32px] bg-[#fff8ef] p-6 text-[#17211f] shadow-2xl">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm font-black uppercase tracking-[0.22em] text-teal-700">Driver</p>
              <h1 className="mt-2 font-display text-4xl font-black">Dispatch board</h1>
              <p className="mt-2 text-sm font-bold text-stone-500">Ride request is seeded for preview.</p>
            </div>
            <button
              onClick={() => setProfile({ ...profile, available: !profile.available })}
              className={`rounded-2xl p-4 ${profile.available ? "bg-teal-500 text-[#17211f]" : "bg-stone-200 text-stone-500"}`}
            >
              <Power className="h-6 w-6" />
            </button>
          </div>

          <div className="mt-6 rounded-[28px] bg-[#17211f] p-5 text-white">
            <p className="text-xs font-black uppercase tracking-[0.16em] text-stone-400">Status</p>
            <p className="mt-2 font-display text-4xl font-black">{profile.available ? "Online" : "Offline"}</p>
          </div>

          {incoming ? (
            <div className="mt-5 rounded-[28px] border-2 border-[#ff7d66] bg-white p-5 shadow-xl">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-black uppercase tracking-[0.16em] text-[#ff6f55]">Incoming ride</p>
                  <h2 className="mt-1 font-display text-3xl font-black">{incoming.rider.name}</h2>
                </div>
                <Route className="h-9 w-9 text-[#ff6f55]" />
              </div>
              <div className="mt-5 grid grid-cols-2 gap-3">
                <Stat label="Fare" value={`Rs ${incoming.booking.fare}`} />
                <Stat label="Trip" value={`${incoming.booking.distanceKm} km`} />
                <Stat label="Pickup" value={`${pickupDistance.toFixed(1)} km`} />
                <Stat label="ETA" value={`${incoming.booking.etaMin} min`} />
              </div>
              <div className="mt-5 space-y-3">
                <TripLine label="Pickup" value={incoming.booking.pickupLocation} />
                <TripLine label="Drop" value={incoming.booking.dropLocation} />
              </div>
              <div className="mt-5 grid grid-cols-2 gap-3">
                <Button variant="ghost" icon={X} onClick={() => setIncoming(null)}>Skip</Button>
                <Button className="teal-button" icon={Check} onClick={acceptRide}>Confirm</Button>
              </div>
            </div>
          ) : (
            <div className="mt-5 rounded-[28px] border border-stone-200 bg-white p-5">
              <p className="font-display text-2xl font-black">No pending request</p>
              <p className="mt-1 text-sm font-bold text-stone-500">Confirmed trip controls appear below.</p>
            </div>
          )}
        </aside>

        <section className="space-y-5">
          <MapCanvas
            pickup={displayedRide.pickupLocation}
            drop={displayedRide.dropLocation}
            pickupCoords={pickupCoords}
            dropCoords={dropCoords}
            driverCoords={driverCoords}
            routeGeometry={displayedRide.routeGeometry}
            driver
            status={incoming ? "searching" : "idle"}
          />
          <div className="rounded-[32px] bg-[#fff8ef] p-6 text-[#17211f] shadow-2xl">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
              <div>
                <p className="text-sm font-black uppercase tracking-[0.16em] text-teal-700">Active ride control</p>
                <h2 className="font-display text-4xl font-black">{titleFor(stage)}</h2>
              </div>
              <Gauge className="h-10 w-10 text-teal-700" />
            </div>
            {activeRide ? (
              <div className="mt-5 space-y-5">
                <StatusStepper status={stage === "CONFIRMED" ? "CONFIRMED" : stage} />
                {stage === "CONFIRMED" ? <Button className="w-full coral-button" icon={Navigation} onClick={() => advance("ARRIVING", EVENTS.DRIVER_ARRIVING, "CONFIRMED")}>Expected to arrive</Button> : null}
                {stage === "ARRIVING" ? <Button className="w-full teal-button" icon={MapPinned} onClick={() => advance("ARRIVED", EVENTS.DRIVER_ARRIVED, "CONFIRMED")}>Confirm reached pickup</Button> : null}
                {stage === "ARRIVED" ? <Button className="w-full coral-button" icon={Navigation} onClick={() => advance("STARTED", EVENTS.RIDE_STARTED, "STARTED")}>Start ride</Button> : null}
                {stage === "STARTED" ? <Button className="w-full teal-button" icon={Check} onClick={finishRide}>End ride at destination</Button> : null}
                {stage === "COMPLETED" ? <Button className="w-full" variant="dark" onClick={() => setStage("IDLE")}>Ready for next ride</Button> : null}
              </div>
            ) : (
              <p className="mt-4 text-lg font-bold text-stone-500">Confirm the request to unlock trip actions.</p>
            )}
          </div>
        </section>
      </div>

      <Modal open={showAccepted}>
        <Check className="mx-auto h-14 w-14 text-teal-600" />
        <h2 className="mt-4 text-center font-display text-4xl font-black text-[#17211f]">Ride confirmed</h2>
        <p className="mt-2 text-center font-semibold text-stone-600">User has been notified.</p>
      </Modal>
    </main>
  );
}

function titleFor(stage) {
  return {
    IDLE: "Waiting for confirmation",
    CONFIRMED: "Drive to pickup",
    ARRIVING: "Arriving at pickup",
    ARRIVED: "User pickup reached",
    STARTED: "Ride in progress",
    COMPLETED: "Ride completed",
  }[stage];
}

function Stat({ label, value }) {
  return (
    <div className="rounded-2xl bg-stone-100 p-3">
      <p className="text-[11px] font-black uppercase text-stone-500">{label}</p>
      <p className="font-mono text-lg font-black">{value}</p>
    </div>
  );
}

function TripLine({ label, value }) {
  return (
    <div>
      <p className="text-[11px] font-black uppercase tracking-[0.12em] text-stone-400">{label}</p>
      <p className="font-bold">{value}</p>
    </div>
  );
}
