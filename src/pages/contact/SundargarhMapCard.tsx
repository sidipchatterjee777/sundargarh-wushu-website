import React from "react";
import { Icon } from "../../components/Icons";
import type { LocationMapInfo } from "../../types/sdwa";
import { isSafeUrl } from "../../utils/url";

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
      {isSafeUrl(locationMap.googleMapsUrl) && (
        <a
          href={locationMap.googleMapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-mini shrink-0"
        >
          <span>{locationMap.ctaLabel}</span>
          <Icon name="external" size={14} />
        </a>
      )}
    </div>

    <div className="relative rounded-2xl border border-[var(--line)] overflow-hidden p-5 sm:p-6 bg-[var(--surface-deep-2)] text-white">
      <div aria-hidden="true" className="absolute inset-0 opacity-25 sdwa-map-grid" />
      <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {locationMap.pins.map((pin) => (
          <div
            key={pin.id}
            className={`rounded-xl p-3.5 ${
              pin.isPrimary
                ? "border border-[var(--gold)]/50 bg-[var(--on-gold)]/85"
                : "border border-white/15 bg-[var(--on-gold)]/75"
            }`}
          >
            <div
              className={`flex items-center gap-2 text-xs font-extrabold ${
                pin.isPrimary ? "text-[var(--gold)]" : "text-white"
              }`}
            >
              <Icon
                name="pin"
                size={15}
                className={pin.isPrimary ? undefined : "text-[var(--gold)]"}
              />
              <span>{pin.title}</span>
            </div>
            <p
              className={`mt-1 text-xs ${
                pin.isPrimary ? "text-[var(--on-dark-soft)]" : "text-[var(--on-dark-muted)]"
              }`}
            >
              {pin.description}
            </p>
          </div>
        ))}
      </div>
    </div>
  </div>
);
