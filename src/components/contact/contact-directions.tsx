"use client";
import { ToastOnMessage } from "@/components/shared/ui/Toast/ToastProvider";

import { FieldLabel } from "@/components/shared/form/Field";
import { useState, type FormEvent } from "react";

const destination =
  "Satyam International School, Devi Dayal Marg, Lodipur, Zamania, Uttar Pradesh 232329, India";

type TravelMode = "walking" | "driving" | "bicycling";

const modeLabels: Record<TravelMode, string> = {
  walking: "Walking",
  driving: "Driving",
  bicycling: "Cycling",
};

export function ContactDirections() {
  const [mode, setMode] = useState<TravelMode>("walking");
  const [origin, setOrigin] = useState("");
  const [mapOrigin, setMapOrigin] = useState("");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const mapsUrl = new URL("https://www.google.com/maps/dir/");
  if (mapOrigin) mapsUrl.searchParams.set("api", "1");
  if (mapOrigin) mapsUrl.searchParams.set("origin", mapOrigin);
  mapsUrl.searchParams.set("destination", destination);
  mapsUrl.searchParams.set("travelmode", mode);

  const embedUrl = new URL("https://www.google.com/maps");
  embedUrl.searchParams.set("output", "embed");
  embedUrl.searchParams.set("daddr", destination);
  embedUrl.searchParams.set(
    "dirflg",
    mode === "walking" ? "w" : mode === "bicycling" ? "b" : "d",
  );
  if (mapOrigin) embedUrl.searchParams.set("saddr", mapOrigin);

  function submitOrigin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = origin.trim();
    if (value.length > 200) {
      setError("Starting location must be 200 characters or fewer.");
      return;
    }
    if (!value) {
      setMapOrigin("");
      setError("Enter a starting place or use your current location.");
      return;
    }
    setMapOrigin(value);
    setError("");
  }

  function useCurrentLocation() {
    setError("");
    if (!navigator.geolocation) {
      setError("Location access is not available in this browser.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const value = `${coords.latitude},${coords.longitude}`;
        setOrigin(value);
        setMapOrigin(value);
      },
      () =>
        setError(
          "Location permission was denied or your location could not be found.",
        ),
      { enableHighAccuracy: true, timeout: 10000 },
    );
  }

  async function copyAddress() {
    try {
      await navigator.clipboard.writeText(destination);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setError(
        "Could not copy the address. Please select and copy it manually.",
      );
    }
  }

  return (
    <section
      aria-labelledby="directions-title"
      className="rounded-3xl border border-[#f2ddd2] bg-white p-5 shadow-sm sm:p-7"
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[.14em] text-[#e36005]">
            Visit us
          </p>
          <h2
            id="directions-title"
            className="mt-2 text-2xl font-semibold text-[#131325] sm:text-3xl"
          >
            Our Location &amp; Directions
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-[#4f4e67]">
            Find the school and get a live route from your starting point.
          </p>
        </div>
        <div
          className="flex flex-wrap gap-2"
          role="group"
          aria-label="Travel mode"
        >
          {(Object.keys(modeLabels) as TravelMode[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setMode(key)}
              aria-pressed={mode === key}
              className={`min-h-10 rounded-full border px-4 text-sm font-semibold transition ${mode === key ? "border-[#e36005] bg-[#e36005] text-white" : "border-[#f2ddd2] bg-[#fff9f5] text-[#252b4e] hover:border-[#e36005]"}`}
            >
              {modeLabels[key]}
            </button>
          ))}
        </div>
      </div>

      <form
        noValidate
        onSubmit={submitOrigin}
        className="mt-5 flex flex-col gap-2 sm:flex-row"
      >
        <FieldLabel className="sr-only" htmlFor="route-origin">
          Starting location
        </FieldLabel>
        <input
          id="route-origin"
          value={origin}
          onChange={(event) => setOrigin(event.target.value)}
          placeholder="Enter a starting place"
          className="min-h-11 min-w-0 flex-1 rounded-xl border border-[#e9ae94] bg-white px-4 text-sm text-[#131325] outline-none focus:border-[#e36005] focus:ring-2 focus:ring-[#e3600533]"
        />
        <button
          type="submit"
          className="min-h-11 rounded-xl bg-[#252b4e] px-5 text-sm font-semibold text-white hover:bg-[#131325]"
        >
          Show route
        </button>
        <button
          type="button"
          onClick={useCurrentLocation}
          className="min-h-11 rounded-xl border border-[#e9ae94] bg-[#fff9f5] px-5 text-sm font-semibold text-[#252b4e] hover:border-[#e36005]"
        >
          Use my location
        </button>
      </form>
      <ToastOnMessage message={error} variant="error" />

      <div className="mt-5 overflow-hidden rounded-2xl border border-[#f2ddd2] bg-[#fff9f5]">
        <iframe
          title={`Google Maps ${modeLabels[mode].toLowerCase()} directions to Satyam International School`}
          src={embedUrl.toString()}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className="h-[330px] w-full border-0 sm:h-[410px]"
        />
      </div>
      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="m-0 text-sm leading-6 text-[#4f4e67]">
          Google Maps provides the live route and estimated distance and time
          for your selected travel mode.
        </p>
        <a
          href={mapsUrl.toString()}
          target="_blank"
          rel="noreferrer"
          className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-xl bg-[#e36005] px-5 text-sm font-semibold text-white hover:bg-[#c94a00]"
        >
          Open directions in Google Maps
        </a>
      </div>
      <button
        type="button"
        onClick={copyAddress}
        className="mt-3 text-sm font-semibold text-[#252b4e] underline underline-offset-4 hover:text-[#e36005]"
      >
        {copied ? "Address copied" : "Copy school address"}
      </button>
    </section>
  );
}
