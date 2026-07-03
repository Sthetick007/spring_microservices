import { Gauge, MapPin } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { registerDriver } from "../../api/driverApi.js";
import { loginUser, registerUser } from "../../api/userApi.js";
import Button from "../../components/Button.jsx";
import Input from "../../components/Input.jsx";
import Select from "../../components/Select.jsx";
import Toast from "../../components/Toast.jsx";
import { setSession } from "../../lib/session.js";
import { AuthShell } from "../rider/RiderAuthPage.jsx";

export default function DriverAuthPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState("login");
  const [step, setStep] = useState(1);
  const [account, setAccount] = useState({ name: "", email: "driver@demo.com", password: "password" });
  const [vehicle, setVehicle] = useState({ vehicleNumber: "DL01AB1234", vehicleType: "Sedan", latitude: 28.6139, longitude: 77.209 });
  const [pendingUser, setPendingUser] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      if (mode === "login") {
        const res = await loginUser({ email: account.email, password: account.password });
        if (res.error) throw new Error(res.error);
        setSession(res.data);
        navigate("/driver");
        return;
      }
      if (step === 1) {
        const registerRes = await registerUser({ ...account, role: "DRIVER" });
        if (registerRes.error) throw new Error(registerRes.error);
        const loginRes = await loginUser({ email: account.email, password: account.password });
        setPendingUser(loginRes.data);
        setStep(2);
        return;
      }
      await registerDriver({ userId: pendingUser.id, ...vehicle, available: false, latitude: Number(vehicle.latitude), longitude: Number(vehicle.longitude) });
      setSession(pendingUser);
      navigate("/driver");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell accent="teal" title="Driver console" subtitle="A focused dispatch board for accepting and completing rides.">
      <div className="mx-auto max-w-md">
        <div className="mb-6 inline-flex rounded-3xl bg-[#17211f] p-4 text-white">
          <Gauge className="h-8 w-8" />
        </div>
        <h2 className="font-display text-4xl font-black text-[#17211f]">Driver sign in</h2>
        <div className="mt-8 grid grid-cols-2 rounded-2xl bg-stone-100 p-1">
          {["login", "register"].map((item) => (
            <button key={item} type="button" className={`rounded-xl px-4 py-3 text-sm font-black capitalize ${mode === item ? "bg-white text-[#17211f] shadow" : "text-stone-500"}`} onClick={() => { setMode(item); setStep(1); }}>
              {item}
            </button>
          ))}
        </div>
        <form className="mt-6 space-y-4" onSubmit={submit}>
          {mode === "register" && step === 1 ? <Input label="Name" value={account.name} onChange={(event) => setAccount({ ...account, name: event.target.value })} required /> : null}
          {step === 1 ? (
            <>
              <Input label="Email" type="email" value={account.email} onChange={(event) => setAccount({ ...account, email: event.target.value })} required />
              <Input label="Password" type="password" minLength={6} value={account.password} onChange={(event) => setAccount({ ...account, password: event.target.value })} required />
            </>
          ) : (
            <>
              <Input label="Vehicle number" value={vehicle.vehicleNumber} onChange={(event) => setVehicle({ ...vehicle, vehicleNumber: event.target.value.toUpperCase() })} required />
              <Select label="Vehicle type" value={vehicle.vehicleType} onChange={(event) => setVehicle({ ...vehicle, vehicleType: event.target.value })}>
                <option>Sedan</option>
                <option>Hatchback</option>
                <option>SUV</option>
                <option>Auto</option>
              </Select>
              <div className="grid grid-cols-2 gap-3">
                <Input label="Latitude" type="number" step="0.0001" value={vehicle.latitude} onChange={(event) => setVehicle({ ...vehicle, latitude: event.target.value })} required />
                <Input label="Longitude" type="number" step="0.0001" value={vehicle.longitude} onChange={(event) => setVehicle({ ...vehicle, longitude: event.target.value })} required />
              </div>
              <Button type="button" variant="ghost" className="w-full" icon={MapPin}>Use Current Location</Button>
            </>
          )}
          <Toast message={error} />
          <Button className="w-full" loading={loading} type="submit" variant="green">
            {mode === "login" ? "Log in as Driver" : step === 1 ? "Create account" : "Register vehicle"}
          </Button>
        </form>
        <p className="mt-5 rounded-2xl bg-stone-100 px-4 py-3 text-sm font-black text-stone-600">Demo: driver@demo.com / password</p>
      </div>
    </AuthShell>
  );
}
