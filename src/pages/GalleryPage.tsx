import React, { useEffect, useState } from "react";
import { Icon } from "../components/Icons";
import { PageErrorState, PageLoadingState } from "../components/PageAsyncState";
import { PageHeader } from "../components/PageHeader";
import { WebpImage } from "../components/WebpImage";
import { useAsyncData } from "../hooks/useAsyncData";
import {
  getGalleryContent,
  type GalleryAlbum,
  type GalleryCategory,
  type GalleryVideo,
} from "../services/contentService";
import { GalleryLightboxModal } from "./gallery/GalleryLightboxModal";
import { GalleryVideoGrid } from "./gallery/GalleryVideoGrid";
import { GalleryVideoModal } from "./gallery/GalleryVideoModal";

type GalleryMode = "photos" | "videos";

export const GalleryPage: React.FC = () => {
  const { data, isLoading, error, retry } = useAsyncData(getGalleryContent);
  const [mode, setMode] = useState<GalleryMode>("photos");
  const [selectedCategory, setSelectedCategory] = useState<GalleryCategory>("All");
  const [activeAlbumId, setActiveAlbumId] = useState<string | null>(null);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [selectedVideo, setSelectedVideo] = useState<GalleryVideo | null>(null);

  const visibleAlbums: GalleryAlbum[] = (data?.galleryAlbums ?? [])
    .filter((album) => !album.isHidden)
    .map((album) => ({
      ...album,
      photos: album.photos.filter((photo) => !photo.isHidden),
    }));

  const visibleVideos: GalleryVideo[] = (data?.galleryVideos ?? []).filter(
    (video) => !video.isHidden,
  );

  const activeCategoryLabels = (data?.galleryCategories ?? [])
    .filter((cat) => {
      if (cat.isHidden) return false;
      return mode === "photos"
        ? visibleAlbums.some((a) => a.category === cat.label)
        : visibleVideos.some((v) => v.category === cat.label);
    })
    .map((cat) => cat.label);

  const activeAlbum: GalleryAlbum | undefined = visibleAlbums.find(
    (album) => album.id === activeAlbumId,
  );

  const categoryTabs: GalleryCategory[] =
    (mode === "photos" ? visibleAlbums.length : visibleVideos.length) > 0
      ? ["All", ...activeCategoryLabels]
      : [];

  const effectiveCategory: GalleryCategory = categoryTabs.includes(selectedCategory)
    ? selectedCategory
    : "All";

  const filteredAlbums =
    effectiveCategory === "All"
      ? visibleAlbums
      : visibleAlbums.filter((album) => album.category === effectiveCategory);

  const filteredVideos =
    effectiveCategory === "All"
      ? visibleVideos
      : visibleVideos.filter((video) => video.category === effectiveCategory);

  useEffect(() => {
    if (lightboxIndex === null || !activeAlbum || activeAlbum.photos.length === 0) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") {
        setLightboxIndex((prev) => (prev === null ? null : (prev + 1) % activeAlbum.photos.length));
      } else if (e.key === "ArrowLeft") {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev - 1 + activeAlbum.photos.length) % activeAlbum.photos.length,
        );
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxIndex, activeAlbum]);

  if (isLoading && !data) {
    return <PageLoadingState label="Loading gallery albums..." />;
  }
  if (error || !data) {
    return <PageErrorState message={error ?? "Unable to load media gallery."} onRetry={retry} />;
  }

  const { pageCopy } = data;

  return (
    <div>
      <PageHeader
        kicker={pageCopy.header.kicker}
        title={pageCopy.header.title}
        accentWord={pageCopy.header.accentWord}
        description={
          visibleVideos.length > 0
            ? pageCopy.header.description
            : pageCopy.header.description.replace(/\s+and highlight videos\b/i, "")
        }
        currentPage={pageCopy.header.currentPage}
        backdropImage={data.backdropImage}
      />

      <section className="py-12 md:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
          {/* Photo Albums / Video Gallery Switcher + Category Filters */}
          {!activeAlbum && (
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div
                className="flex flex-wrap items-center gap-2"
                role="tablist"
                aria-label={pageCopy.mediaTypeAriaLabel}
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === "photos"}
                  onClick={() => {
                    setMode("photos");
                    setActiveAlbumId(null);
                    setLightboxIndex(null);
                  }}
                  className={`filter-pill${mode === "photos" ? " active" : ""}`}
                >
                  {pageCopy.photoAlbumsTabLabel} ({visibleAlbums.length})
                </button>
                {visibleVideos.length > 0 && (
                  <button
                    type="button"
                    role="tab"
                    aria-selected={mode === "videos"}
                    onClick={() => {
                      setMode("videos");
                      setActiveAlbumId(null);
                      setLightboxIndex(null);
                    }}
                    className={`filter-pill${mode === "videos" ? " active" : ""}`}
                  >
                    {pageCopy.videoGalleryTabLabel} ({visibleVideos.length})
                  </button>
                )}
              </div>

              {categoryTabs.length > 0 && (
                <div
                  className="flex flex-wrap items-center gap-2"
                  role="tablist"
                  aria-label={pageCopy.categoryAriaLabel}
                >
                  {categoryTabs.map((cat) => {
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
                        {cat}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {mode === "photos" || visibleVideos.length === 0 ? (
            !activeAlbum ? (
              <>
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <h2 className="text-2xl font-extrabold tracking-tight">
                      {pageCopy.albumsHeading}
                    </h2>
                    <p className="text-sm text-[var(--muted)] mt-1">{pageCopy.albumsSubtitle}</p>
                  </div>
                  <span className="shrink-0 whitespace-nowrap text-xs font-extrabold uppercase tracking-wider text-[var(--gold-text)]">
                    {filteredAlbums.length}{" "}
                    {filteredAlbums.length === 1 ? pageCopy.albumSingular : pageCopy.albumPlural}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {filteredAlbums.map((album) => (
                    <button
                      key={album.id}
                      type="button"
                      onClick={() => {
                        setActiveAlbumId(album.id);
                        setLightboxIndex(null);
                      }}
                      className="sdwa-card p-4 text-left group flex flex-col cursor-pointer transition-transform hover:-translate-y-1"
                    >
                      <div className="aspect-[4/3] w-full overflow-hidden rounded-2xl relative border border-[var(--line)] mb-4">
                        <WebpImage
                          src={album.cover}
                          alt={album.title}
                          bleed
                          className="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />
                        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
                          <span className="rounded-full bg-[var(--gold)] px-3 py-1 text-[11px] font-extrabold text-[var(--on-gold)]">
                            {album.year}
                          </span>
                          <span className="rounded-full bg-black/70 border border-white/25 px-3 py-1 text-[11px] font-bold text-white">
                            {album.photos.length}{" "}
                            {album.photos.length === 1
                              ? pageCopy.photoSingular
                              : pageCopy.photoPlural}
                          </span>
                        </div>
                      </div>

                      <span className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--gold-text)]">
                        {album.category} · {album.location}
                      </span>
                      <h3 className="mt-1 text-xl font-extrabold leading-snug group-hover:text-[var(--gold-text)] transition-colors">
                        {album.title}
                      </h3>
                      <p className="mt-2 text-xs sm:text-sm text-[var(--muted)] leading-relaxed flex-1">
                        {album.description}
                      </p>
                      <div className="mt-4 pt-3 border-t border-[var(--line)] flex items-center justify-between text-xs font-extrabold text-[var(--gold-text)]">
                        <span>{pageCopy.openAlbumLabel}</span>
                        <Icon name="arrow" size={16} />
                      </div>
                    </button>
                  ))}
                </div>
              </>
            ) : (
              <div>
                {/* Breadcrumb & Album Drill-Down Header */}
                <div className="sdwa-card p-5 sm:p-6 mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-2">
                    <nav
                      aria-label={pageCopy.breadcrumbAriaLabel}
                      className="flex items-center gap-2 text-xs font-bold text-[var(--muted)]"
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setActiveAlbumId(null);
                          setLightboxIndex(null);
                        }}
                        className="hover:text-[var(--gold-text)] cursor-pointer"
                      >
                        {pageCopy.allAlbumsBreadcrumbLabel}
                      </button>
                      <Icon name="chevronRight" size={14} />
                      <span className="text-[var(--gold-text)]">{activeAlbum.title}</span>
                    </nav>
                    <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                      {activeAlbum.title}
                    </h2>
                    <p className="text-xs sm:text-sm text-[var(--muted)] max-w-2xl">
                      {activeAlbum.description}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setActiveAlbumId(null);
                      setLightboxIndex(null);
                    }}
                    className="btn-ghost shrink-0"
                  >
                    <Icon name="chevronLeft" size={18} />
                    <span>{pageCopy.backToAlbumsLabel}</span>
                  </button>
                </div>

                {/* Photo Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                  {activeAlbum.photos.map((photo, index) => (
                    <button
                      key={photo.id}
                      type="button"
                      onClick={() => setLightboxIndex(index)}
                      className="sdwa-card p-3 text-left group cursor-pointer flex flex-col transition-transform hover:-translate-y-1"
                    >
                      <div className="aspect-[4/3] w-full overflow-hidden rounded-xl relative border border-[var(--line)]">
                        <WebpImage
                          src={photo.src}
                          alt={photo.caption}
                          bleed
                          className="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
                        <span className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-black/70 border border-white/25 text-white grid place-items-center opacity-85 group-hover:opacity-100 group-hover:bg-[var(--gold)] group-hover:text-[var(--on-gold)] transition-colors">
                          <Icon name="zoom" size={16} />
                        </span>
                        <span className="absolute bottom-2.5 left-2.5 rounded-full bg-black/70 px-2.5 py-0.5 text-[10px] font-bold text-[var(--gold)]">
                          {photo.date}
                        </span>
                      </div>
                      <p className="mt-3 text-xs sm:text-sm font-bold leading-snug">
                        {photo.caption}
                      </p>
                      <span className="mt-1 text-[11px] font-semibold text-[var(--muted)]">
                        {photo.credit}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )
          ) : (
            <GalleryVideoGrid
              videos={filteredVideos}
              copy={pageCopy.videos}
              onSelectVideo={setSelectedVideo}
            />
          )}
        </div>
      </section>

      {activeAlbum && lightboxIndex !== null && (
        <GalleryLightboxModal
          activeAlbum={activeAlbum}
          lightboxIndex={lightboxIndex}
          onChangeIndex={setLightboxIndex}
          onClose={() => setLightboxIndex(null)}
        />
      )}

      {selectedVideo && (
        <GalleryVideoModal
          selectedVideo={selectedVideo}
          copy={pageCopy.videos}
          onClose={() => setSelectedVideo(null)}
        />
      )}
    </div>
  );
};
