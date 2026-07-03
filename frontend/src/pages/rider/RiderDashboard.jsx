import { LocateFixed, Navigation, Search, X } from "lucide-react";
import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { requestRide } from "../../api/bookingApi.js";
import Button from "../../components/Button.jsx";
import LocationInput from "../../components/LocationInput.jsx";
import MapCanvas from "../../components/MapCanvas.jsx";
import Modal from "../../components/Modal.jsx";
import Toast from "../../components/Toast.jsx";
import { EVENTS, publish } from "../../lib/broadcast.js";
import { distanceKm, estimateFare } from "../../lib/haversine.js";
import { reverseGeocode } from "../../lib/nominatim.js";
import { getDrivingRoute } from "../../lib/osrm.js";
import { getSession } from "../../lib/session.js";

const vehicles = [
  { id: "bike", name: "Bike", seats: "1 seat", multiplier: 0.55, emoji: "🏍️", eta: 3 },
  { id: "auto", name: "Auto", seats: "3 seats", multiplier: 0.72, emoji: "🛺", eta: 4 },
  { id: "cab", name: "Cab", seats: "4 seats", multiplier: 0.92, emoji: "🚕", eta: 5 },
  { id: "sedan", name: "Sedan", seats: "4 seats", multiplier: 1.08, emoji: "🚘", eta: 6 },
];

export default function RiderDashboard() {
  const navigate = useNavigate();
  const session = getSession();
  const [pickupText, setPickupText] = useState("");
  const [dropText, setDropText] = useState("");
  const [pickup, setPickup] = useState(null);
  const [drop, setDrop] = useState(null);
  const [pickupSelected, setPickupSelected] = useState(false);
  const [dropSelected, setDropSelected] = useState(false);
  const [route, setRoute] = useState(null);
  const [selectedVehicle, setSelectedVehicle] = useState(vehicles[2]);
  const [searching, setSearching] = useState(false);
  const [showFares, setShowFares] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState("");

  const approximateDistance = useMemo(() => distanceKm(pickup, drop), [pickup, drop]);
  const distance = route?.distanceKm || approximateDistance;
  const eta = route?.durationMin || Math.max(8, Math.round(distance * 2.1));
  const fare = Math.round(estimateFare(distance) * selectedVehicle.multiplier);

  async function searchRides() {
    setError("");
    if (!pickupSelected || !dropSelected) {
      setError("Select a location from suggestions.");
      return;
    }
    setSearching(true);
    try {
      const routeResult = await getDrivingRoute(pickup, drop);
      setRoute(routeResult);
      setShowFares(true);
    } finally {
      setSearching(false);
    }
  }

  async function useCurrentLocation() {
    if (!navigator.geolocation) return setError("Geolocation is not available.");
    navigator.geolocation.getCurrentPosition(async (position) => {
      const lat = position.coords.latitude;
      const lon = position.coords.longitude;
      setPickup({ lat, lng: lon });
      setPickupSelected(true);
      setRoute(null);
      try {
        const place = await reverseGeocode(lat, lon);
        setPickupText(place.display_name);
      } catch {
        setPickupText(`${lat.toFixed(5)}, ${lon.toFixed(5)}`);
      }
    });
  }

  async function bookRide() {
    setConfirming(true);
    const booking = await requestRide({
      riderId: session.id,
      pickupLocation: pickupText,
      dropLocation: dropText,
      pickupLat: pickup.lat,
      pickupLng: pickup.lng,
      dropLat: drop.lat,
      dropLng: drop.lng,
      fare,
      vehicleType: selectedVehicle.name,
      distanceKm: distance,
      etaMin: eta,
    });
    const enrichedBooking = { ...booking, distanceKm: distance, etaMin: eta, routeGeometry: route?.geometry };
    publish(EVENTS.RIDE_REQUESTED, {
      booking: enrichedBooking,
      rider: session,
      trip: { pickup, drop, distanceKm: distance, etaMin: eta, fare, vehicle: selectedVehicle.name, routeGeometry: route?.geometry },
    });
    window.setTimeout(() => navigate(`/rider/ride/${booking.id}`, { state: { booking: enrichedBooking } }), 900);
  }

  return (
    <main className="warm-shell min-h-screen p-5 lg:p-8">
      <div className="mx-auto grid max-w-7xl gap-5 lg:grid-cols-[390px_1fr]">
        <aside className="ink-panel rounded-[32px] p-6 shadow-2xl">
          <div className="mb-8">
            <p className="text-sm font-black uppercase tracking-[0.22em] text-[#ffb3a5]">User</p>
            <h1 className="mt-2 font-display text-4xl font-black">Plan your ride</h1>
            <p className="mt-2 text-sm font-semibold text-stone-300">Enter route, calculate distance, choose fare.</p>
          </div>

          <div className="space-y-4 rounded-[28px] bg-white p-4">
            <LocationInput
              label="Pickup"
              value={pickupText}
              onChange={(value) => {
                setPickupText(value);
                setPickupSelected(false);
                setRoute(null);
              }}
              onSelect={(place) => {
                setPickupText(place.display_name);
                setPickup({ lat: place.lat, lng: place.lon });
                setPickupSelected(true);
                setRoute(null);
              }}
            />
            <LocationInput
              label="Destination"
              value={dropText}
              onChange={(value) => {
                setDropText(value);
                setDropSelected(false);
                setRoute(null);
              }}
              onSelect={(place) => {
                setDropText(place.display_name);
                setDrop({ lat: place.lat, lng: place.lon });
                setDropSelected(true);
                setRoute(null);
              }}
            />
            <Button type="button" variant="ghost" className="w-full" icon={LocateFixed} onClick={useCurrentLocation}>Use current location</Button>
            <Button type="button" className="w-full coral-button hover:coral-button" icon={Search} loading={searching} onClick={searchRides}>Search rides</Button>
          </div>

          <div className="mt-5 grid grid-cols-3 gap-3 text-center">
            <Metric label="Distance" value={`${distance.toFixed(1)} km`} />
            <Metric label="ETA" value={`${eta} min`} />
            <Metric label="From" value={`Rs ${Math.round(estimateFare(distance) * vehicles[0].multiplier)}`} />
          </div>
          <Toast message={error} />
        </aside>

        <section className="space-y-5">
          <MapCanvas
            pickup={pickupText}
            drop={dropText}
            pickupCoords={pickup}
            dropCoords={drop}
            routeGeometry={route?.geometry}
            status={searching ? "searching" : "idle"}
          />
          <div className="rounded-[28px] bg-white p-5 shadow-xl">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
              <div>
                <p className="text-sm font-black uppercase tracking-[0.16em] text-[#ff6f55]">Route summary</p>
                <h2 className="font-display text-3xl font-black text-[#17211f]">
                  {pickupText && dropText ? `${pickupText.split(",")[0]} to ${dropText.split(",")[0]}` : "Select pickup and destination"}
                </h2>
              </div>
              <Button icon={Search} loading={searching} onClick={searchRides} className="coral-button">Calculate fares</Button>
            </div>
          </div>
        </section>
      </div>

      <Modal open={showFares}>
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-black uppercase tracking-[0.16em] text-[#ff6f55]">Choose ride</p>
            <h2 className="mt-1 font-display text-4xl font-black text-[#17211f]">Available fares</h2>
          </div>
          <button className="rounded-full bg-stone-100 p-3" onClick={() => setShowFares(false)}><X className="h-5 w-5" /></button>
        </div>
        <div className="mt-6 space-y-3">
          {vehicles.map((vehicle) => {
            const active = vehicle.id === selectedVehicle.id;
            const vehicleFare = Math.round(estimateFare(distance) * vehicle.multiplier);
            return (
              <button key={vehicle.id} onClick={() => setSelectedVehicle(vehicle)} className={`flex w-full items-center gap-4 rounded-[24px] border-2 p-4 text-left ${active ? "border-[#ff7d66] bg-orange-50" : "border-stone-200 bg-white"}`}>
                <div className="grid h-12 w-12 place-items-center rounded-2xl bg-[#17211f] text-2xl">{vehicle.emoji}</div>
                <div className="flex-1">
                  <p className="font-display text-2xl font-black text-[#17211f]">{vehicle.name}</p>
                  <p className="text-sm font-bold text-stone-500">{vehicle.seats} · {vehicle.eta} min pickup</p>
                </div>
                <p className="font-mono text-2xl font-black text-[#17211f]">Rs {vehicleFare}</p>
              </button>
            );
          })}
        </div>
        <Button className="mt-6 w-full coral-button" icon={Navigation} loading={confirming} onClick={bookRide}>
          Confirm booking · Rs {fare}
        </Button>
      </Modal>
    </main>
  );
}

function Metric({ label, value }) {
  return (
    <div className="rounded-2xl bg-white/10 p-3">
      <p className="text-[11px] font-black uppercase text-stone-400">{label}</p>
      <p className="font-mono text-lg font-black text-white">{value}</p>
    </div>
  );
}
