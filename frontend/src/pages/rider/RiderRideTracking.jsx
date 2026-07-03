import { CheckCircle2, MessageSquareText, Star, UserRound, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useLocation, useParams } from "react-router-dom";
import Button from "../../components/Button.jsx";
import MapCanvas from "../../components/MapCanvas.jsx";
import Modal from "../../components/Modal.jsx";
import StatusStepper from "../../components/StatusStepper.jsx";
import { EVENTS, subscribe } from "../../lib/broadcast.js";
import { getBooking, getDriverByUserId, getUserById, saveBooking } from "../../lib/mockDb.js";

function money(value) {
  const amount = Number(value || 0);
  return amount > 999 ? Math.round(amount / 10) : amount;
}

const labels = {
  REQUESTED: "Waiting for driver confirmation",
  CONFIRMED: "Driver assigned",
  ARRIVING: "Driver is arriving",
  ARRIVED: "Driver reached pickup",
  STARTED: "Ride in process",
  COMPLETED: "Ride completed",
};

export default function RiderRideTracking() {
  const { bookingId } = useParams();
  const location = useLocation();
  const [booking, setBooking] = useState(location.state?.booking || getBooking(bookingId));
  const [status, setStatus] = useState(booking?.status || "REQUESTED");
  const [rating, setRating] = useState(5);
  const [showConfirmed, setShowConfirmed] = useState(false);

  useEffect(() => subscribe((event) => {
    if (!event?.payload?.booking || Number(event.payload.booking.id) !== Number(bookingId)) return;
    const next = saveBooking(event.payload.booking);
    setBooking(next);
    if (event.type === EVENTS.RIDE_CONFIRMED) {
      setStatus("CONFIRMED");
      setShowConfirmed(true);
    }
    if (event.type === EVENTS.DRIVER_ARRIVING) setStatus("ARRIVING");
    if (event.type === EVENTS.DRIVER_ARRIVED) setStatus("ARRIVED");
    if (event.type === EVENTS.RIDE_STARTED) setStatus("STARTED");
    if (event.type === EVENTS.RIDE_COMPLETED) setStatus("COMPLETED");
  }), [bookingId]);

  useEffect(() => {
    if (!booking || status !== "REQUESTED") return undefined;
    const timer = window.setTimeout(() => {
      const confirmed = { ...booking, driverId: 2, status: "CONFIRMED" };
      saveBooking(confirmed);
      setBooking(confirmed);
      setStatus("CONFIRMED");
      setShowConfirmed(true);
    }, 1800);
    return () => window.clearTimeout(timer);
  }, [booking, status]);

  const driver = booking?.driverId ? getDriverByUserId(booking.driverId) : null;
  const driverUser = booking?.driverId ? getUserById(booking.driverId) : null;
  const pickupCoords = booking ? { lat: booking.pickupLat, lng: booking.pickupLng } : null;
  const dropCoords = booking ? { lat: booking.dropLat, lng: booking.dropLng } : null;
  const driverCoords = driver ? { lat: driver.latitude, lng: driver.longitude } : null;

  return (
    <main className="warm-shell min-h-screen p-5 lg:p-8">
      <div className="mx-auto grid max-w-7xl gap-5 lg:grid-cols-[420px_1fr]">
        <aside className="ink-panel rounded-[32px] p-6 shadow-2xl">
          <p className="text-sm font-black uppercase tracking-[0.22em] text-[#ffb3a5]">Trip status</p>
          <h1 className="mt-4 font-display text-4xl font-black">{labels[status]}</h1>
          <p className="mt-3 text-sm font-semibold text-stone-300">Booking #{booking?.id} · {booking?.vehicleType}</p>
          <div className="mt-8"><StatusStepper status={status} /></div>
          <div className="mt-6 rounded-[24px] bg-white p-4 text-[#17211f]">
            <p className="text-xs font-black uppercase text-stone-400">Fare</p>
            <p className="font-mono text-4xl font-black">Rs {money(booking?.fare)}</p>
          </div>
          {booking?.driverId ? (
            <div className="mt-4 rounded-[24px] bg-white p-4 text-[#17211f]">
              <div className="flex gap-3">
                <UserRound className="h-10 w-10 text-teal-600" />
                <div>
                  <p className="font-display text-2xl font-black">{driverUser?.name || "Aman Driver"}</p>
                  <p className="text-sm font-bold text-stone-500">{driver?.vehicleNumber || "DL01AB1234"}</p>
                </div>
              </div>
            </div>
          ) : null}
        </aside>
        <MapCanvas
          pickup={booking?.pickupLocation}
          drop={booking?.dropLocation}
          pickupCoords={pickupCoords}
          dropCoords={dropCoords}
          driverCoords={driverCoords}
          routeGeometry={booking?.routeGeometry}
          status={status === "REQUESTED" ? "searching" : "idle"}
        />
      </div>

      <Modal open={showConfirmed}>
        <div className="flex justify-end">
          <button className="rounded-full bg-stone-100 p-2 text-stone-600" onClick={() => setShowConfirmed(false)}>
            <X className="h-5 w-5" />
          </button>
        </div>
        <CheckCircle2 className="mx-auto h-16 w-16 text-teal-600" />
        <h2 className="mt-4 text-center font-display text-4xl font-black text-[#17211f]">Booking confirmed</h2>
        <p className="mt-2 text-center font-semibold text-stone-600">
          {driverUser?.name || "Aman Driver"} accepted your ride and is heading to pickup.
        </p>
        <Button className="mt-6 w-full teal-button" onClick={() => setShowConfirmed(false)}>
          Continue tracking
        </Button>
      </Modal>

      <Modal open={status === "COMPLETED"}>
        <MessageSquareText className="mx-auto h-12 w-12 text-[#ff6f55]" />
        <h2 className="mt-4 text-center font-display text-4xl font-black text-[#17211f]">Review driver</h2>
        <div className="mt-6 flex justify-center gap-2">
          {[1, 2, 3, 4, 5].map((star) => (
            <button key={star} onClick={() => setRating(star)} className="text-[#ffb000]">
              <Star className={`h-10 w-10 ${star <= rating ? "fill-current" : ""}`} />
            </button>
          ))}
        </div>
        <Button className="mt-6 w-full coral-button">Submit review</Button>
      </Modal>
    </main>
  );
}
