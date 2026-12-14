import React from "react";
import { Icon } from "../../components/Icons";
import { VerifyBadge } from "../../components/VerifyBadge";
import { Link } from "../../router";
import type { EventItem } from "../../services/contentService";

interface FeaturedEventBannerProps {
  featuredEvent: EventItem;
}

export const FeaturedEventBanner: React.FC<FeaturedEventBannerProps> = ({ featuredEvent }) => (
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

      <h2 className="display-heading text-2xl sm:text-3xl lg:text-4xl">{featuredEvent.title}</h2>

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
);
