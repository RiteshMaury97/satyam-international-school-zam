"use client";

import { useEffect, useState } from "react";
import Snowfall from "react-cinematic-snow";

type SnowfallSettings = {
  enabled: boolean;
  density: number;
};

const INITIAL_SETTINGS: SnowfallSettings = { enabled: false, density: 900 };

export function GlobalSnowfall() {
  const [settings, setSettings] = useState(INITIAL_SETTINGS);

  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const smallScreen = window.matchMedia("(max-width: 767px)");

    const updateSettings = () => {
      setSettings({
        enabled: !reducedMotion.matches,
        density: smallScreen.matches ? 320 : 900,
      });
    };

    updateSettings();
    reducedMotion.addEventListener("change", updateSettings);
    smallScreen.addEventListener("change", updateSettings);

    return () => {
      reducedMotion.removeEventListener("change", updateSettings);
      smallScreen.removeEventListener("change", updateSettings);
    };
  }, []);

  if (!settings.enabled) return null;

  return (
    <div aria-hidden="true" className="global-snowfall">
      <Snowfall
        density={settings.density}
        speed={1.2}
        wind={0.2}
        color="#ffffff"
        roughness={0.9}
        opacity={0.82}
        renderer="auto"
      />
    </div>
  );
}
