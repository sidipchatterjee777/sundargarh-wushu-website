import React, { useState } from "react";
import { Icon } from "../../components/Icons";
import { VerifyBadge } from "../../components/VerifyBadge";
import { WebpImage } from "../../components/WebpImage";
import { Link } from "../../router";
import type {
  EventCategory,
  EventCategoryOption,
  EventItem,
  EventsPageCopy,
} from "../../services/contentService";

interface EventMilestonesSectionProps {
  milestoneEvents: EventItem[];
  eventCategories: EventCategoryOption[];
  copy: EventsPageCopy["milestones"];
}

export const EventMilestonesSection: React.FC<EventMilestonesSectionProps> = ({
  milestoneEvents,
  eventCategories,
  copy,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<EventCategory>("All");

  const activeEventCategories = eventCategories
    .filter((cat) => !cat.isHidden && milestoneEvents.some((ev) => ev.category === cat.label))
    .map((cat) => cat.label);

  const eventFilterTabs: EventCategory[] =
    milestoneEvents.length > 0 ? [copy.allTabLabel as EventCategory, ...activeEventCategories] : [];

  const effectiveCategory: EventCategory = eventFilterTabs.includes(selectedCategory)
    ? selectedCategory
    : (copy.allTabLabel as EventCategory);

  const filteredMilestones =
    effectiveCategory === (copy.allTabLabel as EventCategory)
      ? milestoneEvents
      : milestoneEvents.filter((ev) => ev.category === effectiveCategory);

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
        <div>
          <div className="section-kicker mb-2">
            <span>{copy.kicker}</span>
          </div>
          <h2 className="display-heading text-3xl sm:text-4xl">
            {copy.headingPrefix} <em>{copy.headingAccent}</em>
          </h2>
        </div>
        <Link to="/achievements" className="btn-ghost">
          <span>{copy.ctaLabel}</span>
          <Icon name="trophy" size={18} />
        </Link>
      </div>

      {eventFilterTabs.length > 0 && (
        <div
          className="flex items-center gap-2 overflow-x-auto pb-2 mb-6"
          role="tablist"
          aria-label={copy.filterAriaLabel}
        >
          {eventFilterTabs.map((cat) => {
            const count =
              cat === copy.allTabLabel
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
                  <span>{copy.galleryCtaLabel}</span>
                  <Icon name="arrow" size={13} />
                </Link>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
};
