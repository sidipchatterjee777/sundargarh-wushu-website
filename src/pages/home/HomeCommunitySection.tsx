import React from "react";
import { Icon } from "../../components/Icons";
import { VerifyBadge } from "../../components/VerifyBadge";
import { WebpImage } from "../../components/WebpImage";
import { Link } from "../../router";
import type {
  AffiliationItem,
  CorporatePartner,
  DojoItem,
  TestimonialItem,
} from "../../services/contentService";

interface HomeCommunitySectionProps {
  totalDojosCount: number;
  spotlightDojos: DojoItem[];
  featuredTestimonials: TestimonialItem[];
  visibleAffiliations: AffiliationItem[];
  visiblePartners: CorporatePartner[];
}

export const HomeCommunitySection: React.FC<HomeCommunitySectionProps> = ({
  totalDojosCount,
  spotlightDojos,
  featuredTestimonials,
  visibleAffiliations,
  visiblePartners,
}) => (
  <>
    {/* Dojo Quick-Links */}
    <section className="py-16 md:py-24 border-t border-[var(--line)]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <div className="section-kicker mb-3">
              <span>Train Across Sundargarh</span>
            </div>
            <h2 className="display-heading text-3xl sm:text-4xl lg:text-5xl">
              Dojo <em>Quick-Links</em>
            </h2>
          </div>
          <Link to="/dojos" className="btn-primary">
            <span>View All {totalDojosCount} Dojos &amp; Block Hubs</span>
            <Icon name="arrow" size={16} />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {spotlightDojos.map((dojo) => (
            <article key={dojo.id} className="sdwa-card p-4 flex flex-col">
              <div className="aspect-[4/3] w-full overflow-hidden rounded-xl relative mb-4 border border-[var(--gold)]/25">
                <WebpImage
                  src={dojo.image}
                  alt={`${dojo.name} training centre`}
                  bleed
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
                <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-black/70 border border-white/20 px-3 py-1 text-[11px] font-bold text-white">
                  <Icon name="pin" size={13} />
                  {dojo.block} · {dojo.subArea}
                </span>
              </div>
              <h3 className="text-lg font-extrabold tracking-tight">{dojo.name}</h3>
              <p className="mt-1 text-xs font-bold text-[var(--gold-text)]">
                {dojo.coach} · {dojo.coachCredential}
              </p>
              <p className="mt-2 text-xs sm:text-sm text-[var(--muted)] leading-relaxed flex-1">
                {dojo.description}
              </p>
              <div className="mt-4 pt-3 border-t border-[var(--line)] flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[var(--muted)]">
                  {dojo.phone ? dojo.phone : "Contact details coming soon"}
                </span>
                <Link
                  to={`/dojos?block=${dojo.block}`}
                  className="btn-mini"
                  aria-label={`Explore ${dojo.name}`}
                >
                  <span>Details</span>
                  <Icon name="arrow" size={14} />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>

    {/* Athlete, Parent & Coach Testimonials */}
    {featuredTestimonials.length > 0 && (
      <section className="py-16 md:py-24 sdwa-band-alt border-t border-[var(--line)]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div>
              <div className="section-kicker mb-3">
                <span>Voices From The Mat</span>
              </div>
              <h2 className="display-heading text-3xl sm:text-4xl lg:text-5xl">
                Athlete &amp; Coach <em>Testimonials</em>
              </h2>
            </div>
            <Link to="/about" className="btn-ghost">
              <span>Meet SDWA Faculty</span>
              <Icon name="users" size={18} />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {featuredTestimonials.map((item) => (
              <article key={item.id} className="sdwa-card p-6 flex flex-col justify-between gap-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="icon-box-sm">
                      <Icon name="award" size={22} />
                    </div>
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
                  <span className="block text-xs font-semibold text-[var(--gold-text)] mt-0.5">
                    {item.role}
                  </span>
                  <span className="block text-[11px] text-[var(--muted)] mt-0.5">
                    {item.affiliation}
                  </span>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    )}

    {/* Affiliation & Partner Strip */}
    <section className="py-16 md:py-24 border-t border-[var(--line)]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <div className="section-kicker justify-center mb-3">
            <span>Recognised Sporting Governance</span>
          </div>
          <h2 className="display-heading text-3xl sm:text-4xl">
            Recognised <em>Affiliations</em>
          </h2>
          <p className="mt-3 text-sm text-[var(--muted)]">
            {visiblePartners.length > 0
              ? "Operating within India's official Olympic and Wushu governance pyramid alongside Odisha's premier public-sector sports supporters."
              : "Operating within India's official Olympic and Wushu governance pyramid."}
          </p>
        </div>

        <div
          className={`grid grid-cols-1 md:grid-cols-3 gap-5${
            visiblePartners.length > 0 ? " mb-10" : ""
          }`}
        >
          {visibleAffiliations.map((aff) => (
            <div key={aff.code} className="sdwa-card p-6 flex items-start gap-4">
              <div className="icon-box-md font-extrabold text-sm">{aff.code}</div>
              <div>
                <h3 className="text-base font-extrabold">{aff.name}</h3>
                <span className="block text-xs font-bold text-[var(--gold-text)] mt-0.5">
                  {aff.role}
                </span>
                <p className="mt-2 text-xs text-[var(--muted)] leading-relaxed">{aff.note}</p>
              </div>
            </div>
          ))}
        </div>

        {visiblePartners.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {visiblePartners.map((partner) => (
              <article key={partner.name} className="sdwa-card p-5 text-center flex flex-col">
                <div className="aspect-[16/9] w-full rounded-xl bg-[#f8f8f6] p-4 flex items-center justify-center overflow-hidden border border-black/10 mb-4">
                  <WebpImage
                    src={partner.image}
                    alt={`${partner.name} logo`}
                    className="max-h-full max-w-full object-contain"
                  />
                </div>
                <h3 className="text-base font-extrabold">{partner.name}</h3>
                <p className="mt-1.5 text-xs text-[var(--muted)] leading-relaxed flex-1">
                  {partner.note}
                </p>
                <div className="mt-4">
                  <Link to="/contact" className="btn-mini w-full">
                    <span>Partnership Enquiry</span>
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  </>
);
