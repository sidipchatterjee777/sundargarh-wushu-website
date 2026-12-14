import React, { useMemo, useState } from "react";
import { Icon } from "../components/Icons";
import { PageErrorState, PageLoadingState } from "../components/PageAsyncState";
import { PageHeader } from "../components/PageHeader";
import { VerifyBadge } from "../components/VerifyBadge";
import { WebpImage } from "../components/WebpImage";
import { useAsyncData } from "../hooks/useAsyncData";
import { Link, useRouter } from "../router";
import { getEventsContent, type EventCategory, type EventItem } from "../services/contentService";

type TrialTab = "taolu" | "sanda" | "docs";

const isValidTab = (v: string | null): v is TrialTab =>
  v === "taolu" || v === "sanda" || v === "docs";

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

export const EventsPage: React.FC = () => {
  const { searchParams } = useRouter();
  const tabParam = searchParams.get("tab");
  const { data, isLoading, error, retry } = useAsyncData(getEventsContent);

  const [activeTab, setActiveTab] = useState<TrialTab>(isValidTab(tabParam) ? tabParam : "taolu");
  const [selectedCategory, setSelectedCategory] = useState<EventCategory>("All");
  const [prevTabParam, setPrevTabParam] = useState<string | null>(tabParam);

  if (tabParam !== prevTabParam) {
    setPrevTabParam(tabParam);
    if (isValidTab(tabParam)) {
      setActiveTab(tabParam);
    }
  }

  const visibleEvents = useMemo(() => (data?.events ?? []).filter((ev) => !ev.isHidden), [data]);
  const featuredEvent = visibleEvents.find((ev) => ev.isFeatured);
  const milestoneEvents = visibleEvents.filter((ev) => !ev.isFeatured);

  const visibleTaoluEvents = (data?.taoluEvents ?? []).filter(
    (item) => !item.isHidden && (!featuredEvent || item.eventId === featuredEvent.id),
  );
  const visibleSandaClasses = (data?.sandaWeightClasses ?? []).filter(
    (item) => !item.isHidden && (!featuredEvent || item.eventId === featuredEvent.id),
  );
  const visibleTrialDocs = (data?.trialDocuments ?? []).filter(
    (item) => !item.isHidden && (!featuredEvent || item.eventId === featuredEvent.id),
  );

  // Read-only Events Calendar state derived strictly from visible EVENTS (calendar.view)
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

  if (isLoading && !data) {
    return <PageLoadingState label="Loading events and selection trials..." />;
  }
  if (error || !data) {
    return <PageErrorState message={error ?? "Unable to load events."} onRetry={retry} />;
  }

  const EVENT_CATEGORIES = data.eventCategories;

  const shiftCalendarMonth = (delta: number) => {
    const nextDate = new Date(calYear, calMonthIndex + delta, 1);
    setCalendarMonthKey(formatMonthKey(nextDate.getFullYear(), nextDate.getMonth()));
    setSelectedDateISO(null);
  };

  // Category filter for milestone cards (eventcategories.*)
  const activeEventCategories = EVENT_CATEGORIES.filter(
    (cat) => !cat.isHidden && milestoneEvents.some((ev) => ev.category === cat.label),
  ).map((cat) => cat.label);

  const eventFilterTabs: EventCategory[] =
    milestoneEvents.length > 0 ? ["All", ...activeEventCategories] : [];

  const effectiveCategory: EventCategory = eventFilterTabs.includes(selectedCategory)
    ? selectedCategory
    : "All";

  const filteredMilestones =
    effectiveCategory === "All"
      ? milestoneEvents
      : milestoneEvents.filter((ev) => ev.category === effectiveCategory);

  return (
    <div>
      <PageHeader
        kicker="District Selections · State Championships · National Pathways"
        title="Events &"
        accentWord="Selection Trials"
        description="Upcoming Sundargarh District Championship & Selection Trials at Sector-7 Community Centre, Rourkela, sub-event technical regulations, read-only season calendar, and recent milestones."
        currentPage="Events & Trials"
        backdropImage={data.backdropImage}
      />

      <section className="py-12 md:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
          {/* Featured Upcoming District Championship & Selection Trials */}
          {featuredEvent && (
            <div className="sdwa-card overflow-hidden grid grid-cols-1 lg:grid-cols-12">
              <div className="lg:col-span-3 p-6 sm:p-8 flex flex-col justify-between bg-gradient-to-br from-[#ffd45f] to-[#f3aa16] text-[#041126]">
                <div>
                  <span className="inline-block rounded-full bg-[#041126]/15 px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.16em]">
                    {featuredEvent.tag}
                  </span>
                  <div className="mt-6">
                    <strong className="block text-5xl sm:text-6xl font-extrabold leading-none tracking-tight">
                      {featuredEvent.yearBadge ?? featuredEvent.date}
                    </strong>
                    <span className="mt-2 block text-sm font-extrabold uppercase tracking-[0.14em]">
                      {featuredEvent.seasonLabel ?? featuredEvent.date}
                    </span>
                  </div>
                </div>
                <p className="mt-6 text-xs font-bold leading-relaxed text-[#041126]/85">
                  {featuredEvent.highlight}
                </p>
              </div>

              <div className="lg:col-span-6 p-6 sm:p-8 flex flex-col justify-center space-y-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-extrabold uppercase tracking-[0.16em] text-[var(--gold-text)]">
                    {featuredEvent.kicker ?? "District Selection Notice"}
                  </span>
                  {!featuredEvent.verified && (
                    <VerifyBadge label={featuredEvent.noticeBadgeLabel ?? "[VERIFY]"} />
                  )}
                </div>

                <h2 className="display-heading text-2xl sm:text-3xl lg:text-4xl">
                  {featuredEvent.title}
                </h2>

                <div className="space-y-2 text-sm text-[var(--muted)]">
                  <p className="flex items-center gap-2 font-semibold text-[var(--text-main)]">
                    <Icon name="pin" size={18} className="text-[var(--gold-text)] shrink-0" />
                    <span>{featuredEvent.location}</span>
                  </p>
                  {featuredEvent.scheduleSummary && (
                    <p className="flex items-center gap-2">
                      <Icon name="clock" size={18} className="text-[var(--gold-text)] shrink-0" />
                      <span>{featuredEvent.scheduleSummary}</span>
                    </p>
                  )}
                </div>

                <p className="text-xs sm:text-sm text-[var(--muted)] leading-relaxed">
                  {featuredEvent.summary}
                </p>
              </div>

              <div className="lg:col-span-3 p-6 sm:p-8 border-t lg:border-t-0 lg:border-l border-[var(--line)] flex flex-col justify-center gap-4">
                <div className="icon-box-md">
                  <Icon name="calendar" size={28} />
                </div>
                <div>
                  <h3 className="text-base font-extrabold">
                    {featuredEvent.ctaTitle ?? "Register Athlete Interest"}
                  </h3>
                  <p className="mt-1 text-xs text-[var(--muted)] leading-relaxed">
                    {featuredEvent.ctaDescription ??
                      "Submit athlete block, age group, and Taolu/Sanda preference ahead of weigh-in."}
                  </p>
                </div>
                <Link to="/contact?topic=trials" className="btn-primary w-full">
                  <span>{featuredEvent.ctaLabel ?? "Register Interest"}</span>
                  <Icon name="arrow" size={16} />
                </Link>
                <Link to="/faqs" className="btn-mini w-full">
                  <span>{featuredEvent.secondaryCtaLabel ?? "Trial Eligibility FAQs"}</span>
                </Link>
              </div>
            </div>
          )}

          {/* Read-Only Events Calendar (calendar.view — auto-populated from EVENTS) */}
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
                      return <div key={`empty-${idx}`} className="h-10 sm:h-11" />;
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
                            ? "bg-[var(--gold)] text-[#041126] font-extrabold shadow-md cursor-pointer"
                            : hasEvents
                              ? "border border-[var(--gold)]/60 bg-[var(--gold)]/15 text-[var(--text-main)] hover:bg-[var(--gold)]/25 cursor-pointer"
                              : "border border-transparent text-[var(--muted)] opacity-60 cursor-default"
                        }`}
                      >
                        <span>{day}</span>
                        {hasEvents && (
                          <span
                            className={`w-1.5 h-1.5 rounded-full mt-0.5 ${
                              isSelected ? "bg-[#041126]" : "bg-[var(--gold)]"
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
                    {formatMonthLabel(calYear, calMonthIndex)}. Select a highlighted month chip
                    above to view official meets.
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Nested Sub-Event Tabs / Views */}
          <div className="sdwa-card p-6 sm:p-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6 pb-6 border-b border-[var(--line)]">
              <div>
                <div className="section-kicker mb-2">
                  <span>Sub-Event Divisions &amp; Compliance</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                  Trial Sub-Events &amp; Documentation
                </h2>
              </div>

              <div className="flex flex-wrap gap-2" role="tablist" aria-label="Sub-event tabs">
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === "taolu"}
                  onClick={() => setActiveTab("taolu")}
                  className={`filter-pill${activeTab === "taolu" ? " active" : ""}`}
                >
                  Taolu (Forms &amp; Weapons)
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === "sanda"}
                  onClick={() => setActiveTab("sanda")}
                  className={`filter-pill${activeTab === "sanda" ? " active" : ""}`}
                >
                  Sanda (Combat &amp; Weights)
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === "docs"}
                  onClick={() => setActiveTab("docs")}
                  className={`filter-pill${activeTab === "docs" ? " active" : ""}`}
                >
                  Weigh-In, Medical &amp; Waivers
                </button>
              </div>
            </div>

            {activeTab === "taolu" && (
              <div
                role="tabpanel"
                aria-label="Taolu events"
                className="grid grid-cols-1 md:grid-cols-2 gap-5"
              >
                {visibleTaoluEvents.map((group) => (
                  <article key={group.id} className="sdwa-subcard p-5 space-y-3">
                    <div className="flex items-center gap-3">
                      <div className="icon-box-sm">
                        <Icon name="spark" size={24} />
                      </div>
                      <h3 className="text-lg font-extrabold">{group.category}</h3>
                    </div>
                    <ul className="space-y-1.5 text-sm font-semibold">
                      {group.events.map((ev) => (
                        <li key={ev} className="flex items-center gap-2">
                          <Icon
                            name="check"
                            size={15}
                            className="text-[var(--gold-text)] shrink-0"
                          />
                          <span>{ev}</span>
                        </li>
                      ))}
                    </ul>
                    <p className="text-xs text-[var(--muted)] leading-relaxed pt-2 border-t border-[var(--line)]">
                      {group.notes}
                    </p>
                  </article>
                ))}
              </div>
            )}

            {activeTab === "sanda" && (
              <div role="tabpanel" aria-label="Sanda weight categories" className="space-y-4">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                  {visibleSandaClasses.map((tier) => (
                    <article
                      key={tier.id}
                      className="sdwa-subcard p-5 flex flex-col justify-between gap-4"
                    >
                      <div>
                        <div className="flex items-center gap-3 mb-3">
                          <div className="icon-box-sm">
                            <Icon name="shield" size={24} />
                          </div>
                          <h3 className="text-lg font-extrabold">{tier.division}</h3>
                        </div>
                        <span className="block text-[11px] font-extrabold uppercase tracking-wider text-[var(--gold-text)] mb-1">
                          Standard Weight Classes
                        </span>
                        <p className="text-sm font-bold leading-relaxed">{tier.weights}</p>
                      </div>
                      <p className="text-xs text-[var(--muted)] leading-relaxed pt-3 border-t border-[var(--line)]">
                        <strong className="text-[var(--text-main)]">Equipment &amp; Format:</strong>{" "}
                        {tier.gear}
                      </p>
                    </article>
                  ))}
                </div>
                <p className="text-xs text-[var(--muted)] flex items-center gap-2">
                  <VerifyBadge />
                  <span>
                    Final weight-class brackets follow the WAO / WAI competition circular published
                    for the current season.
                  </span>
                </p>
              </div>
            )}

            {activeTab === "docs" && (
              <div
                role="tabpanel"
                aria-label="Weigh-in and medical documents"
                className="grid grid-cols-1 md:grid-cols-2 gap-5"
              >
                {visibleTrialDocs.map((doc) => (
                  <article key={doc.id} className="sdwa-subcard p-5 flex items-start gap-4">
                    <div className="icon-box-sm">
                      <Icon name="fileText" size={24} />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="text-base font-extrabold">{doc.title}</h3>
                        {doc.mandatory && (
                          <span className="rounded-full bg-[var(--gold)]/15 border border-[var(--gold)]/35 px-2 py-0.5 text-[10px] font-extrabold text-[var(--gold-text)] uppercase">
                            Mandatory
                          </span>
                        )}
                      </div>
                      <p className="text-xs sm:text-sm text-[var(--muted)] leading-relaxed">
                        {doc.detail}
                      </p>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>

          {/* Past & Pathway Milestones */}
          <div>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
              <div>
                <div className="section-kicker mb-2">
                  <span>State, Collegiate &amp; Camp Calendar</span>
                </div>
                <h2 className="display-heading text-3xl sm:text-4xl">
                  Key Championship <em>Milestones</em>
                </h2>
              </div>
              <Link to="/achievements" className="btn-ghost">
                <span>View Athlete Medalists</span>
                <Icon name="trophy" size={18} />
              </Link>
            </div>

            {eventFilterTabs.length > 0 && (
              <div
                className="flex items-center gap-2 overflow-x-auto pb-2 mb-6"
                role="tablist"
                aria-label="Filter events by category"
              >
                {eventFilterTabs.map((cat) => {
                  const count =
                    cat === "All"
                      ? milestoneEvents.length
                      : milestoneEvents.filter((ev) => ev.category === cat).length;
                  const active = effectiveCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setSelectedCategory(cat)}
                      className={`filter-pill${active ? " active" : ""}`}
                    >
                      {cat} ({count})
                    </button>
                  );
                })}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredMilestones.map((event) => (
                <article
                  key={event.id}
                  className="sdwa-card p-5 flex flex-col sm:flex-row gap-5 items-start"
                >
                  <div className="w-full sm:w-44 aspect-[4/3] rounded-xl overflow-hidden shrink-0 border border-[var(--line)]">
                    <WebpImage
                      src={event.image}
                      alt={event.title}
                      bleed
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="flex-1 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--gold-text)]">
                        {event.tag}
                      </span>
                      {!event.verified && <VerifyBadge />}
                    </div>
                    <h3 className="text-lg font-extrabold leading-snug">{event.title}</h3>
                    <p className="text-xs font-bold text-[var(--text-main)] flex items-center gap-1.5">
                      <Icon name="pin" size={14} className="text-[var(--gold-text)]" />
                      {event.location} · {event.date}
                    </p>
                    <p className="text-xs sm:text-sm text-[var(--muted)] leading-relaxed">
                      {event.summary}
                    </p>
                    <div className="pt-2 flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[11px] font-bold text-[var(--gold-text)]">
                        {event.highlight}
                      </span>
                      <Link to="/gallery" className="btn-mini">
                        <span>Gallery</span>
                        <Icon name="arrow" size={13} />
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
