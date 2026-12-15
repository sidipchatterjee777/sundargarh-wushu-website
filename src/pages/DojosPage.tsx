import React, { useState } from "react";
import { Icon } from "../components/Icons";
import { PageErrorState, PageLoadingState } from "../components/PageAsyncState";
import { PageHeader } from "../components/PageHeader";
import { VerifyBadge } from "../components/VerifyBadge";
import { WebpImage } from "../components/WebpImage";
import { useAsyncData } from "../hooks/useAsyncData";
import { Link, useRouter } from "../router";
import { getDojosContent, type DojoBlock } from "../services/contentService";
import { isSafeUrl } from "../utils/url";

export const DojosPage: React.FC = () => {
  const { searchParams } = useRouter();
  const initialBlockParam = searchParams.get("block");
  const { data, isLoading, error, retry } = useAsyncData(getDojosContent);

  const [selectedBlock, setSelectedBlock] = useState<DojoBlock>("All");
  const [prevBlockParam, setPrevBlockParam] = useState<string | null>(null);

  if (isLoading && !data) {
    return <PageLoadingState label="Loading Sundargarh dojos..." />;
  }
  if (error || !data) {
    return <PageErrorState message={error ?? "Unable to load dojos directory."} onRetry={retry} />;
  }

  const {
    backdropImage,
    pageCopy,
    dojoLocalities: DOJO_LOCALITIES,
    dojoPageNotes: DOJO_PAGE_NOTES,
    dojos: DOJOS,
  } = data;

  const visibleDojos = DOJOS.filter((dojo) => !dojo.isHidden);
  const visibleFilterBlocks = DOJO_LOCALITIES.filter(
    (loc): loc is typeof loc & { dojoBlock: Exclude<DojoBlock, "All"> } =>
      !loc.isHidden && loc.isDojoFilter && Boolean(loc.dojoBlock),
  ).map((loc) => loc.dojoBlock);
  const blockFilters: DojoBlock[] = ["All", ...visibleFilterBlocks];

  const isValidBlock = (val: string | null): val is DojoBlock =>
    !!val && blockFilters.includes(val as DojoBlock);

  if (initialBlockParam !== prevBlockParam) {
    setPrevBlockParam(initialBlockParam);
    if (isValidBlock(initialBlockParam)) {
      setSelectedBlock(initialBlockParam);
    }
  }

  const filteredDojos =
    selectedBlock === "All"
      ? visibleDojos
      : visibleDojos.filter((dojo) => dojo.block === selectedBlock);

  return (
    <div>
      <PageHeader
        kicker={pageCopy.header.kicker}
        title={pageCopy.header.title}
        accentWord={pageCopy.header.accentWord}
        description={pageCopy.header.description}
        currentPage={pageCopy.header.currentPage}
        backdropImage={backdropImage}
      />

      <section className="py-12 md:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Interactive Block Filter Bar */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
            <div
              className="flex items-center gap-2 overflow-x-auto pb-1"
              role="tablist"
              aria-label={pageCopy.filterAriaLabel}
            >
              {blockFilters.map((block) => {
                const count =
                  block === pageCopy.allTabLabel
                    ? visibleDojos.length
                    : visibleDojos.filter((d) => d.block === block).length;
                const active = selectedBlock === block;
                return (
                  <button
                    key={block}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSelectedBlock(block)}
                    className={`filter-pill${active ? " active" : ""}`}
                  >
                    {block} ({count})
                  </button>
                );
              })}
            </div>
            <p className="text-xs font-bold text-[var(--muted)]">
              {pageCopy.showingPrefix} {filteredDojos.length}{" "}
              {filteredDojos.length === 1 ? pageCopy.centreSingular : pageCopy.centrePlural}
            </p>
          </div>

          {/* Dojo Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredDojos.map((dojo) => (
              <article key={dojo.id} className="sdwa-card p-4 sm:p-5 flex flex-col">
                <div className="aspect-[4/3] w-full overflow-hidden rounded-2xl relative border border-[var(--gold)]/25 mb-4">
                  <WebpImage
                    src={dojo.image}
                    alt={`${dojo.name} training centre`}
                    bleed
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />
                  <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-black/70 border border-white/20 px-3 py-1 text-[11px] font-bold text-white">
                      <Icon name="pin" size={13} />
                      {dojo.block}
                    </span>
                    {dojo.verified ? (
                      <span className="rounded-full bg-emerald-600/90 px-2.5 py-0.5 text-[10px] font-extrabold text-white uppercase">
                        Confirmed
                      </span>
                    ) : (
                      <span className="rounded-full bg-[var(--gold)] px-2.5 py-0.5 text-[10px] font-extrabold text-[var(--on-gold)] uppercase">
                        [VERIFY]
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--gold-text)]">
                      {dojo.subArea}
                    </span>
                    <h2 className="mt-1 text-xl font-extrabold tracking-tight">{dojo.name}</h2>
                  </div>
                </div>

                {dojo.branches && (
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {dojo.branches.map((branch) => (
                      <span
                        key={branch}
                        className="rounded-full border border-[var(--line)] bg-white/5 px-2.5 py-0.5 text-[11px] font-bold text-[var(--text-soft)]"
                      >
                        {pageCopy.branchPrefix} {branch}
                      </span>
                    ))}
                  </div>
                )}

                <p className="mt-3 text-xs sm:text-sm text-[var(--muted)] leading-relaxed flex-1">
                  {dojo.description}
                </p>

                <div className="mt-4 space-y-2 rounded-xl border border-[var(--line)] bg-white/[0.03] p-3.5 text-xs">
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-[var(--muted)] font-semibold">
                      {pageCopy.facultyLabel}
                    </span>
                    <span className="font-extrabold text-right">{dojo.coach}</span>
                  </div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-[var(--muted)] font-semibold">
                      {pageCopy.credentialLabel}
                    </span>
                    <span className="font-semibold text-[var(--gold-text)] text-right">
                      {dojo.coachCredential}
                    </span>
                  </div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-[var(--muted)] font-semibold">
                      {pageCopy.disciplinesLabel}
                    </span>
                    <span className="font-semibold text-right">{dojo.disciplines.join(" · ")}</span>
                  </div>
                  {dojo.phone && (
                    <div className="flex items-center justify-between gap-2 pt-1 border-t border-[var(--line)]">
                      <span className="text-[var(--muted)] font-semibold">
                        {pageCopy.phoneLabel}
                      </span>
                      <a
                        href={`tel:${dojo.phone}`}
                        className="font-extrabold hover:text-[var(--gold-text)] inline-flex items-center gap-1"
                      >
                        <Icon name="phone" size={13} />
                        {dojo.phone}
                      </a>
                    </div>
                  )}
                  {dojo.email && (
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[var(--muted)] font-semibold">
                        {pageCopy.emailLabel}
                      </span>
                      <a
                        href={`mailto:${dojo.email}`}
                        className="font-extrabold hover:text-[var(--gold-text)] inline-flex items-center gap-1"
                      >
                        <Icon name="mail" size={13} />
                        {dojo.email}
                      </a>
                    </div>
                  )}
                  {!dojo.phone && !dojo.email && (
                    <div className="flex items-center justify-between gap-2 pt-1 border-t border-[var(--line)]">
                      <span className="text-[var(--muted)] font-semibold">
                        {pageCopy.contactLabel}
                      </span>
                      <span className="font-semibold text-[var(--muted)]">
                        {pageCopy.contactComingSoonLabel}
                      </span>
                    </div>
                  )}
                  {isSafeUrl(dojo.mapUrl) && (
                    <div className="flex items-center justify-between gap-2 pt-1 border-t border-[var(--line)]">
                      <span className="text-[var(--muted)] font-semibold">
                        {pageCopy.locationLabel}
                      </span>
                      <a
                        href={dojo.mapUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-extrabold text-[var(--gold-text)] hover:underline inline-flex items-center gap-1"
                      >
                        <Icon name="map" size={13} />
                        <span>
                          {dojo.coordinates
                            ? `${dojo.coordinates.lat.toFixed(4)}° N, ${dojo.coordinates.lng.toFixed(4)}° E`
                            : pageCopy.openMapLabel}
                        </span>
                        <Icon name="external" size={12} />
                      </a>
                    </div>
                  )}
                </div>

                <div className="mt-4 pt-3 border-t border-[var(--line)] flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold text-[var(--muted)]">
                    {dojo.schedule}
                  </span>
                  <Link
                    to={`/contact?topic=dojo&block=${encodeURIComponent(dojo.block)}`}
                    className="btn-mini shrink-0"
                  >
                    <span>{pageCopy.enquireLabel}</span>
                    <Icon name="arrow" size={14} />
                  </Link>
                </div>
              </article>
            ))}
          </div>

          {/* SAI SAG Clarification & Verification Note */}
          <div className="mt-12 grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="sdwa-card p-6 flex items-start gap-4 border-[var(--gold)]/35">
              <div className="icon-box-md">
                <Icon name="info" size={28} />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <h3 className="text-base font-extrabold">{DOJO_PAGE_NOTES.saiSagTitle}</h3>
                </div>
                <p className="text-xs sm:text-sm text-[var(--muted)] leading-relaxed">
                  {DOJO_PAGE_NOTES.saiSagPrefix}
                  <strong>{DOJO_PAGE_NOTES.saiSagEmphasis}</strong>
                  {DOJO_PAGE_NOTES.saiSagSuffix}
                </p>
              </div>
            </div>

            <div className="sdwa-card p-6 flex items-start gap-4">
              <div className="icon-box-md">
                <Icon name="shield" size={28} />
              </div>
              <div className="flex-1">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                  <h3 className="text-base font-extrabold">{DOJO_PAGE_NOTES.checklistTitle}</h3>
                  <VerifyBadge label={DOJO_PAGE_NOTES.checklistBadgeLabel} />
                </div>
                <p className="text-xs sm:text-sm text-[var(--muted)] leading-relaxed">
                  {DOJO_PAGE_NOTES.checklistBody}
                </p>
                <div className="mt-3">
                  <Link to="/contact" className="btn-mini">
                    <span>{DOJO_PAGE_NOTES.checklistCtaLabel}</span>
                    <Icon name="arrow" size={14} />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
