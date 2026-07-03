import { MapPin } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { searchLocation } from "../lib/nominatim.js";
import Input from "./Input.jsx";

export default function LocationInput({ label, value, onChange, onSelect, placeholder }) {
  const [results, setResults] = useState([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const query = useMemo(() => value || "", [value]);

  useEffect(() => {
    if (query.trim().length < 3) {
      setResults([]);
      return;
    }
    const timer = window.setTimeout(async () => {
      setLoading(true);
      try {
        setResults(await searchLocation(query));
        setOpen(true);
      } catch {
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 400);
    return () => window.clearTimeout(timer);
  }, [query]);

  return (
    <div className="relative">
      <Input label={label} value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} />
      {loading ? <span className="absolute right-3 top-10 text-xs font-bold text-stone-500">...</span> : null}
      {open && results.length > 0 ? (
        <div className="absolute z-20 mt-2 max-h-64 w-full overflow-auto rounded-2xl border border-stone-200 bg-white p-2 shadow-[0_18px_50px_rgba(23,33,31,0.16)]">
          {results.map((place) => (
            <button
              type="button"
              key={`${place.display_name}-${place.lat}-${place.lon}`}
              className="flex w-full gap-3 rounded-xl px-3 py-3 text-left text-sm font-semibold text-[#17211f] hover:bg-orange-50"
              onClick={() => {
                onSelect(place);
                setOpen(false);
              }}
            >
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" />
              <span className="line-clamp-2">{place.display_name}</span>
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
