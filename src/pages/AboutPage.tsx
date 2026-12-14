import React from "react";
import { ExecutiveCommitteeTree } from "../components/ExecutiveCommitteeTree";
import { Icon } from "../components/Icons";
import { PageErrorState, PageLoadingState } from "../components/PageAsyncState";
import { PageHeader } from "../components/PageHeader";
import { VerifyBadge } from "../components/VerifyBadge";
import { WebpImage } from "../components/WebpImage";
import { useAsyncData } from "../hooks/useAsyncData";
import { Link } from "../router";
import { getAboutContent } from "../services/contentService";

export const AboutPage: React.FC = () => {
  const { data, isLoading, error, retry } = useAsyncData(getAboutContent);

  if (isLoading && !data) {
    return <PageLoadingState label="Loading association details..." />;
  }
  if (error || !data) {
    return <PageErrorState message={error ?? "Unable to load about content."} onRetry={retry} />;
  }

  const {
    aboutIntro: ABOUT_INTRO,
    visionMission: VISION_MISSION,
    coreValues: CORE_VALUES,
    governancePathway: GOVERNANCE_PATHWAY,
    members: MEMBERS,
    testimonials: TESTIMONIALS,
  } = data;

  const coreValueList = [CORE_VALUES.discipline, CORE_VALUES.strength, CORE_VALUES.unity];
  const visiblePathway = GOVERNANCE_PATHWAY.filter((step) => !step.isHidden);
  const visibleMembers = MEMBERS.filter((member) => !member.isHidden);
  const executiveMembers = visibleMembers.filter((member) => member.category === "Executive");
  const technicalProfiles = visibleMembers.filter((member) => member.category === "Technical");
  const visibleTestimonials = TESTIMONIALS.filter((item) => !item.isHidden);

  return (
    <div>
      <PageHeader
        kicker={ABOUT_INTRO.pageKicker}
        title={ABOUT_INTRO.pageTitle}
        accentWord={ABOUT_INTRO.pageAccentWord}
        description={ABOUT_INTRO.pageDescription}
        currentPage="About Us"
        backdropImage={ABOUT_INTRO.pageBackdropImage}
      />

      {/* Mission & Story */}
      <section className="py-14 md:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 space-y-5">
            <div className="section-kicker">
              <span>{ABOUT_INTRO.storyKicker}</span>
            </div>
            <h2 className="display-heading text-3xl sm:text-4xl">
              {ABOUT_INTRO.storyHeadingPrefix} <em>{ABOUT_INTRO.storyHeadingAccent}</em>{" "}
              {ABOUT_INTRO.storyHeadingSuffix}
            </h2>
            <p className="text-sm sm:text-base text-[var(--muted)] leading-relaxed">
              {ABOUT_INTRO.storyParagraph}
            </p>
            <p className="text-sm sm:text-base text-[var(--muted)] leading-relaxed">
              <strong className="text-[var(--text-main)]">{VISION_MISSION.visionTitle}:</strong>{" "}
              {VISION_MISSION.visionStatement}
            </p>
            <p className="text-sm sm:text-base text-[var(--muted)] leading-relaxed">
              {VISION_MISSION.missionStatement}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
              {coreValueList.map((val) => (
                <div key={val.id} className="sdwa-subcard p-4">
                  <div className="icon-box-sm mb-3">
                    <Icon name={val.icon} size={24} />
                  </div>
                  <strong className="block text-sm font-extrabold">{val.title}</strong>
                  <span className="text-xs text-[var(--muted)]">{val.subtitle}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="sdwa-card p-3 sm:p-4">
              <div className="aspect-[4/3] w-full overflow-hidden rounded-2xl relative">
                <WebpImage
                  src={ABOUT_INTRO.image}
                  alt={ABOUT_INTRO.imageAlt}
                  bleed
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />
                <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-4">
                  <div>
                    <span className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-[var(--gold)]">
                      {ABOUT_INTRO.imageKicker}
                    </span>
                    <p className="text-sm sm:text-base font-bold text-white">
                      {ABOUT_INTRO.imageCaption}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Recognition & Governance Pathway */}
      <section className="py-14 md:py-20 sdwa-band-alt border-t border-[var(--line)]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <div className="section-kicker justify-center mb-3">
              <span>{ABOUT_INTRO.pathwayKicker}</span>
            </div>
            <h2 className="display-heading text-3xl sm:text-4xl">
              {ABOUT_INTRO.pathwayHeadingPrefix} <em>{ABOUT_INTRO.pathwayHeadingAccent}</em>
            </h2>
            <p className="mt-3 text-sm text-[var(--muted)]">{ABOUT_INTRO.pathwayDescription}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {visiblePathway.map((step, idx) => (
              <article
                key={step.abbr}
                className="sdwa-card p-6 relative flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-5">
                    <div className="icon-box-md font-extrabold text-sm">{step.stage}</div>
                    <span className="rounded-full border border-[var(--gold)]/35 bg-[var(--gold)]/15 px-3 py-1 text-[11px] font-extrabold text-[var(--gold-text)]">
                      {step.abbr}
                    </span>
                  </div>
                  <h3 className="text-base font-extrabold leading-snug">{step.title}</h3>
                  <p className="mt-2.5 text-xs sm:text-sm text-[var(--muted)] leading-relaxed">
                    {step.description}
                  </p>
                </div>
                {idx < visiblePathway.length - 1 && (
                  <div className="mt-5 pt-3 border-t border-[var(--line)] flex items-center gap-2 text-xs font-bold text-[var(--gold-text)]">
                    <span>Feeds directly into next tier</span>
                    <Icon name="arrow" size={14} />
                  </div>
                )}
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Executive Committee */}
      <section className="py-14 md:py-20 border-t border-[var(--line)]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div>
              <div className="section-kicker mb-3">
                <span>{ABOUT_INTRO.executiveKicker}</span>
              </div>
              <h2 className="display-heading text-3xl sm:text-4xl">
                {ABOUT_INTRO.executiveHeadingPrefix} <em>{ABOUT_INTRO.executiveHeadingAccent}</em>
              </h2>
            </div>
            <div className="flex items-center gap-2">
              <VerifyBadge label="[VERIFY] Roster Pending" />
            </div>
          </div>

          <div className="sdwa-card p-5 mb-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-[var(--gold)]/35">
            <div className="flex items-start gap-3.5">
              <div className="icon-box-sm">
                <Icon name="info" size={24} />
              </div>
              <div>
                <h3 className="text-sm font-extrabold">{ABOUT_INTRO.executiveNoticeTitle}</h3>
                <p className="mt-1 text-xs sm:text-sm text-[var(--muted)] leading-relaxed">
                  {ABOUT_INTRO.executiveNoticeBody}
                </p>
              </div>
            </div>
            <Link to="/contact" className="btn-mini shrink-0">
              <span>Request Verification</span>
            </Link>
          </div>

          <ExecutiveCommitteeTree members={executiveMembers} />
        </div>
      </section>

      {/* Technical & Coaching Profiles */}
      <section className="py-14 md:py-20 sdwa-band-alt border-t border-[var(--line)]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div>
              <div className="section-kicker mb-3">
                <span>{ABOUT_INTRO.technicalKicker}</span>
              </div>
              <h2 className="display-heading text-3xl sm:text-4xl">
                {ABOUT_INTRO.technicalHeadingPrefix} <em>{ABOUT_INTRO.technicalHeadingAccent}</em>
              </h2>
            </div>
            <Link to="/dojos" className="btn-primary">
              <span>Explore Their Dojos</span>
              <Icon name="arrow" size={16} />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {technicalProfiles.map((profile) => (
              <article
                key={profile.id}
                className="sdwa-card p-5 sm:p-6 flex flex-col sm:flex-row gap-5 items-start"
              >
                {profile.image && (
                  <div className="w-28 sm:w-32 aspect-square rounded-2xl overflow-hidden border border-[var(--gold)]/30 shrink-0">
                    <WebpImage
                      src={profile.image}
                      alt={profile.name}
                      bleed
                      className="h-full w-full object-cover object-top"
                    />
                  </div>
                )}
                <div className="flex-1 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-extrabold uppercase tracking-wider text-[var(--gold-text)]">
                      {profile.club}
                    </span>
                    {profile.verified ? (
                      <span className="verified-pill">
                        <Icon name="check" size={12} />
                        Confirmed Profile
                      </span>
                    ) : (
                      <VerifyBadge />
                    )}
                  </div>
                  <h3 className="text-xl font-extrabold">{profile.name}</h3>
                  <p className="text-xs font-bold text-[var(--text-main)]">{profile.role}</p>
                  <p className="text-xs sm:text-sm text-[var(--muted)] leading-relaxed">
                    {profile.highlight}
                  </p>
                  {profile.reportsTo && (
                    <p className="text-[11px] font-semibold text-[var(--muted)]">
                      Reports to:{" "}
                      <span className="text-[var(--gold-text)] font-bold">{profile.reportsTo}</span>
                    </p>
                  )}
                  <div className="pt-2 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-[var(--muted)]">
                    {profile.location && (
                      <span className="inline-flex items-center gap-1.5">
                        <Icon name="pin" size={14} className="text-[var(--gold-text)]" />
                        {profile.location}
                      </span>
                    )}
                    {profile.phone && (
                      <a
                        href={`tel:${profile.phone}`}
                        className="inline-flex items-center gap-1.5 hover:text-[var(--gold-text)] font-bold"
                      >
                        <Icon name="phone" size={14} className="text-[var(--gold-text)]" />
                        {profile.phone}
                      </a>
                    )}
                    {profile.email && (
                      <a
                        href={`mailto:${profile.email}`}
                        className="inline-flex items-center gap-1.5 hover:text-[var(--gold-text)] font-bold"
                      >
                        <Icon name="mail" size={14} className="text-[var(--gold-text)]" />
                        {profile.email}
                      </a>
                    )}
                    {!profile.phone && !profile.email && (
                      <span className="inline-flex items-center gap-1.5 font-semibold">
                        <Icon name="phone" size={14} className="text-[var(--gold-text)]" />
                        Contact details coming soon
                      </span>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Athlete, Parent & Coach Testimonials */}
      {visibleTestimonials.length > 0 && (
        <section className="py-14 md:py-20 border-t border-[var(--line)]">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-10">
              <div className="section-kicker justify-center mb-3">
                <span>{ABOUT_INTRO.testimonialsKicker}</span>
              </div>
              <h2 className="display-heading text-3xl sm:text-4xl">
                {ABOUT_INTRO.testimonialsHeadingPrefix}{" "}
                <em>{ABOUT_INTRO.testimonialsHeadingAccent}</em>
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {visibleTestimonials.map((item) => (
                <article
                  key={item.id}
                  className="sdwa-card p-6 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-extrabold uppercase tracking-wider text-[var(--gold-text)]">
                        {item.affiliation}
                      </span>
                      {item.verified ? (
                        <span className="verified-pill">
                          <Icon name="check" size={12} />
                          Confirmed
                        </span>
                      ) : (
                        <VerifyBadge />
                      )}
                    </div>
                    <p className="text-sm text-[var(--text-soft)] leading-relaxed italic">
                      &ldquo;{item.quote}&rdquo;
                    </p>
                  </div>
                  <div className="pt-3 border-t border-[var(--line)]">
                    <strong className="block text-sm font-extrabold">{item.name}</strong>
                    <span className="block text-xs text-[var(--muted)]">{item.role}</span>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
};
