import React, { useMemo, useState } from "react";
import { Icon } from "../../components/Icons";
import { VerifyBadge } from "../../components/VerifyBadge";
import type { EventItem } from "../../services/contentService";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;

const parseYearMonth = (iso: string): { year: number; monthIndex: number } => {
  const [y, m] = iso.split("-").map(Number);
  return { year: y, monthIndex: (m || 1) - 1 };
};

const formatMonthKey = (year: number, monthIndex: number): string =>
  `${year}-${String(monthIndex + 1).padStart(2, "0")}`;

const formatMonthLabel = (year: number, monthIndex: number): string =>
  new Date(year, monthIndex, 1).toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
  });

const formatShortMonthLabel = (monthKey: string): string => {
  const { year, monthIndex } = parseYearMonth(`${monthKey}-01`);
  return new Date(year, monthIndex, 1).toLocaleDateString("en-IN", {
    month: "short",
    year: "numeric",
  });
};

interface EventsCalendarSectionProps {
  visibleEvents: EventItem[];
}

export const EventsCalendarSection: React.FC<EventsCalendarSectionProps> = ({ visibleEvents }) => {
  const datedEvents = useMemo(
    () => visibleEvents.filter((ev): ev is EventItem & { dateISO: string } => Boolean(ev.dateISO)),
    [visibleEvents],
  );

  const eventMonthKeys = useMemo(() => {
    const keys = Array.from(new Set(datedEvents.map((ev) => ev.dateISO.slice(0, 7))));
    return keys.sort();
  }, [datedEvents]);

  const defaultMonthKey = useMemo(() => {
    const upcomingOrLatest = eventMonthKeys.find((k) => k >= "2026-12") ?? eventMonthKeys[0];
    return upcomingOrLatest ?? "2026-12";
  }, [eventMonthKeys]);

  const [calendarMonthKey, setCalendarMonthKey] = useState<string | null>(null);
  const [selectedDateISO, setSelectedDateISO] = useState<string | null>(null);
  const activeMonthKey = calendarMonthKey ?? defaultMonthKey;

  const { year: calYear, monthIndex: calMonthIndex } = parseYearMonth(`${activeMonthKey}-01`);
  const daysInMonth = new Date(calYear, calMonthIndex + 1, 0).getDate();
  const firstDayOfWeek = new Date(calYear, calMonthIndex, 1).getDay();

  const calendarCells = useMemo(() => {
    const cells: (number | null)[] = [];
    for (let i = 0; i < firstDayOfWeek; i++) cells.push(null);
    for (let day = 1; day <= daysInMonth; day++) cells.push(day);
    return cells;
  }, [firstDayOfWeek, daysInMonth]);

  const eventsByDate = useMemo(() => {
    const map = new Map<string, EventItem[]>();
    for (const ev of datedEvents) {
      const existing = map.get(ev.dateISO) ?? [];
      existing.push(ev);
      map.set(ev.dateISO, existing);
    }
    return map;
  }, [datedEvents]);

  const monthEvents = useMemo(
    () => datedEvents.filter((ev) => ev.dateISO.startsWith(activeMonthKey)),
    [datedEvents, activeMonthKey],
  );

  const displayedCalendarEvents = useMemo(() => {
    if (selectedDateISO) {
      return eventsByDate.get(selectedDateISO) ?? [];
    }
    return monthEvents;
  }, [selectedDateISO, eventsByDate, monthEvents]);

  const shiftCalendarMonth = (delta: number) => {
    const nextDate = new Date(calYear, calMonthIndex + delta, 1);
    setCalendarMonthKey(formatMonthKey(nextDate.getFullYear(), nextDate.getMonth()));
    setSelectedDateISO(null);
  };

  return (
    <div className="sdwa-card p-6 sm:p-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[var(--line)] pb-5">
        <div>
          <div className="section-kicker mb-2">
            <span>Synced Automatically With SDWA Events</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            District &amp; State Events Calendar
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {eventMonthKeys.map((key) => {
            const active = key === activeMonthKey;
            return (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setCalendarMonthKey(key);
                  setSelectedDateISO(null);
                }}
                className={`filter-pill${active ? " active" : ""}`}
              >
                {formatShortMonthLabel(key)}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 sdwa-subcard p-4 sm:p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => shiftCalendarMonth(-1)}
              aria-label="Previous month"
              className="w-9 h-9 rounded-full border border-[var(--line)] grid place-items-center hover:border-[var(--gold)] hover:text-[var(--gold-text)] cursor-pointer transition-colors"
            >
              <Icon name="chevronLeft" size={18} />
            </button>
            <strong className="text-base sm:text-lg font-extrabold">
              {formatMonthLabel(calYear, calMonthIndex)}
            </strong>
            <button
              type="button"
              onClick={() => shiftCalendarMonth(1)}
              aria-label="Next month"
              className="w-9 h-9 rounded-full border border-[var(--line)] grid place-items-center hover:border-[var(--gold)] hover:text-[var(--gold-text)] cursor-pointer transition-colors"
            >
              <Icon name="chevronRight" size={18} />
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] font-extrabold uppercase tracking-wider text-[var(--muted)]">
            {WEEKDAYS.map((day) => (
              <div key={day} className="py-1">
                {day}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1.5">
            {calendarCells.map((day, idx) => {
              if (day === null) {
                return (
                  <div key={`empty-${calYear}-${calMonthIndex}-${idx}`} className="h-10 sm:h-11" />
                );
              }
              const iso = `${activeMonthKey}-${String(day).padStart(2, "0")}`;
              const dayEvents = eventsByDate.get(iso) ?? [];
              const hasEvents = dayEvents.length > 0;
              const isSelected = selectedDateISO === iso;

              return (
                <button
                  key={iso}
                  type="button"
                  disabled={!hasEvents}
                  onClick={() => setSelectedDateISO((prev) => (prev === iso ? null : iso))}
                  aria-label={
                    hasEvents ? `${iso}: ${dayEvents.map((e) => e.title).join(", ")}` : iso
                  }
                  className={`h-10 sm:h-11 rounded-xl text-xs font-bold flex flex-col items-center justify-center relative transition-all ${
                    isSelected
                      ? "bg-[var(--gold)] text-[var(--on-gold)] font-extrabold shadow-md cursor-pointer"
                      : hasEvents
                        ? "border border-[var(--gold)]/60 bg-[var(--gold)]/15 text-[var(--text-main)] hover:bg-[var(--gold)]/25 cursor-pointer"
                        : "border border-transparent text-[var(--muted)] opacity-60 cursor-default"
                  }`}
                >
                  <span>{day}</span>
                  {hasEvents && (
                    <span
                      className={`w-1.5 h-1.5 rounded-full mt-0.5 ${
                        isSelected ? "bg-[var(--on-gold)]" : "bg-[var(--gold)]"
                      }`}
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-extrabold uppercase tracking-wider text-[var(--gold-text)]">
              {selectedDateISO
                ? `Scheduled on ${selectedDateISO}`
                : `Events in ${formatMonthLabel(calYear, calMonthIndex)}`}
            </span>
            {selectedDateISO && (
              <button
                type="button"
                onClick={() => setSelectedDateISO(null)}
                className="text-[11px] font-bold text-[var(--muted)] hover:text-[var(--gold-text)] cursor-pointer"
              >
                Show All Month
              </button>
            )}
          </div>

          {displayedCalendarEvents.length > 0 ? (
            <div className="space-y-3">
              {displayedCalendarEvents.map((ev) => (
                <article key={ev.id} className="sdwa-subcard p-4 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-full bg-[var(--gold)]/15 border border-[var(--gold)]/35 px-2.5 py-0.5 text-[10px] font-extrabold uppercase text-[var(--gold-text)]">
                      {ev.category}
                    </span>
                    {!ev.verified && <VerifyBadge />}
                  </div>
                  <h3 className="text-base font-extrabold leading-snug">{ev.title}</h3>
                  <p className="text-xs text-[var(--muted)] flex items-center gap-1.5">
                    <Icon name="pin" size={13} className="text-[var(--gold-text)] shrink-0" />
                    <span>
                      {ev.location} · {ev.dateISO}
                    </span>
                  </p>
                  <p className="text-xs text-[var(--muted)] leading-relaxed">{ev.summary}</p>
                </article>
              ))}
            </div>
          ) : (
            <div className="sdwa-subcard p-5 text-xs text-[var(--muted)] leading-relaxed">
              No SDWA championship or trial dates scheduled for{" "}
              {formatMonthLabel(calYear, calMonthIndex)}. Select a highlighted month chip above to
              view official meets.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
