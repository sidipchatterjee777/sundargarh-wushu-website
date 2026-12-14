import React from "react";
import { Icon } from "../../components/Icons";
import type { LocationMapInfo } from "../../types/sdwa";

export const SundargarhMapCard: React.FC<{ locationMap: LocationMapInfo }> = ({ locationMap }) => (
  <div className="sdwa-card p-6 space-y-4">
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div className="flex items-center gap-3">
        <div className="icon-box-sm">
          <Icon name="map" size={24} />
        </div>
        <div>
          <h3 className="text-lg font-extrabold">{locationMap.title}</h3>
          <p className="text-xs text-[var(--muted)]">
            {locationMap.primaryVenueSummary} · {locationMap.latitude}, {locationMap.longitude}
          </p>
        </div>
      </div>
      <a
        href={locationMap.googleMapsUrl}
        target="_blank"
        rel="noreferrer"
        className="btn-mini shrink-0"
      >
        <span>{locationMap.ctaLabel}</span>
        <Icon name="external" size={14} />
      </a>
    </div>

    <div className="relative rounded-2xl border border-[var(--line)] overflow-hidden p-5 sm:p-6 bg-[#07162f] text-white">
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-25"
        style={{
          backgroundImage:
            "radial-gradient(circle at 62% 54%, rgba(255,191,47,0.45) 0, transparent 28%), radial-gradient(circle at 26% 35%, rgba(38,112,225,0.45) 0, transparent 34%), linear-gradient(to right, rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.08) 1px, transparent 1px)",
          backgroundSize: "100% 100%, 100% 100%, 32px 32px, 32px 32px",
        }}
      />
      <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {locationMap.pins.map((pin) => (
          <div
            key={pin.id}
            className={`rounded-xl p-3.5 ${
              pin.isPrimary
                ? "border border-[#ffbf2f]/50 bg-[#041126]/85"
                : "border border-white/15 bg-[#041126]/75"
            }`}
          >
            <div
              className={`flex items-center gap-2 text-xs font-extrabold ${
                pin.isPrimary ? "text-[#ffbf2f]" : "text-white"
              }`}
            >
              <Icon name="pin" size={15} className={pin.isPrimary ? undefined : "text-[#ffbf2f]"} />
              <span>{pin.title}</span>
            </div>
            <p className={`mt-1 text-xs ${pin.isPrimary ? "text-[#cbd5e1]" : "text-[#9ba8bb]"}`}>
              {pin.description}
            </p>
          </div>
        ))}
      </div>
    </div>
  </div>
);
