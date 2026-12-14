import React, { useEffect, useState } from "react";
import { Icon } from "../components/Icons";
import { PageErrorState, PageLoadingState } from "../components/PageAsyncState";
import { PageHeader } from "../components/PageHeader";
import { VerifyBadge } from "../components/VerifyBadge";
import { WebpImage } from "../components/WebpImage";
import { useAsyncData } from "../hooks/useAsyncData";
import {
  getGalleryContent,
  type GalleryAlbum,
  type GalleryCategory,
  type GalleryVideo,
} from "../services/contentService";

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
      if (e.key === "Escape") {
        setLightboxIndex(null);
      } else if (e.key === "ArrowRight") {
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

  useEffect(() => {
    if (!selectedVideo) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedVideo(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedVideo]);

  const currentPhoto =
    activeAlbum && lightboxIndex !== null ? activeAlbum.photos[lightboxIndex] : null;

  if (isLoading && !data) {
    return <PageLoadingState label="Loading gallery albums..." />;
  }
  if (error || !data) {
    return <PageErrorState message={error ?? "Unable to load media gallery."} onRetry={retry} />;
  }

  return (
    <div>
      <PageHeader
        kicker="Athletes · Teams · Championship Moments"
        title="SDWA"
        accentWord="Media Gallery"
        description="Browse official championship photo albums and highlight videos from the 38th National Games in Dehradun, the 30th Odisha State Championship in Rourkela, and District Coaching Camps."
        currentPage="Gallery"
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
                aria-label="Gallery media type"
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
                  Photo Albums ({visibleAlbums.length})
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
                    Video Gallery ({visibleVideos.length})
                  </button>
                )}
              </div>

              {categoryTabs.length > 0 && (
                <div
                  className="flex items-center gap-2 overflow-x-auto pb-1"
                  role="tablist"
                  aria-label="Filter gallery by category"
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
                    <h2 className="text-2xl font-extrabold tracking-tight">Championship Albums</h2>
                    <p className="text-sm text-[var(--muted)] mt-1">
                      Select any album below to view its photo grid and enlarge images.
                    </p>
                  </div>
                  <span className="text-xs font-extrabold uppercase tracking-wider text-[var(--gold-text)]">
                    {filteredAlbums.length} {filteredAlbums.length === 1 ? "Album" : "Albums"}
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
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />
                        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
                          <span className="rounded-full bg-[#ffbf2f] px-3 py-1 text-[11px] font-extrabold text-[#041126]">
                            {album.year}
                          </span>
                          <span className="rounded-full bg-black/70 border border-white/25 px-3 py-1 text-[11px] font-bold text-white">
                            {album.photos.length} {album.photos.length === 1 ? "Photo" : "Photos"}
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
                        <span>Open Album</span>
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
                      aria-label="Album breadcrumb"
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
                        All Albums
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
                    <span>Back to Albums</span>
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
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
                        <span className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-black/70 border border-white/25 text-white grid place-items-center opacity-85 group-hover:opacity-100 group-hover:bg-[#ffbf2f] group-hover:text-[#041126] transition-colors">
                          <Icon name="zoom" size={16} />
                        </span>
                        <span className="absolute bottom-2.5 left-2.5 rounded-full bg-black/70 px-2.5 py-0.5 text-[10px] font-bold text-[#ffbf2f]">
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
            <>
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-extrabold tracking-tight">Video Highlights</h2>
                  <p className="text-sm text-[var(--muted)] mt-1">
                    Competition reels, Taolu demonstrations, and coaching camp highlights.
                  </p>
                </div>
                <span className="text-xs font-extrabold uppercase tracking-wider text-[var(--gold-text)]">
                  {filteredVideos.length} {filteredVideos.length === 1 ? "Video" : "Videos"}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {filteredVideos.map((video) => (
                  <article key={video.id} className="sdwa-card p-4 flex flex-col">
                    <button
                      type="button"
                      onClick={() => setSelectedVideo(video)}
                      className="aspect-[16/10] w-full overflow-hidden rounded-2xl relative border border-[var(--line)] mb-4 group cursor-pointer"
                    >
                      <WebpImage
                        src={video.thumbnail}
                        alt={video.title}
                        bleed
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
                      <span className="absolute inset-0 m-auto w-12 h-12 rounded-full bg-[#ffbf2f] text-[#041126] grid place-items-center shadow-lg transition-transform group-hover:scale-110">
                        <Icon name="play" size={20} />
                      </span>
                      <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
                        <span className="rounded-full bg-black/75 border border-white/20 px-2.5 py-0.5 text-[10px] font-bold text-white">
                          {video.date}
                        </span>
                        <span className="rounded-full bg-[#ffbf2f] px-2.5 py-0.5 text-[10px] font-extrabold text-[#041126]">
                          {video.duration}
                        </span>
                      </div>
                    </button>

                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--gold-text)]">
                        {video.category}
                      </span>
                      {!video.verified && <VerifyBadge />}
                    </div>
                    <h3 className="text-lg font-extrabold leading-snug mb-2">{video.title}</h3>
                    <p className="text-xs sm:text-sm text-[var(--muted)] leading-relaxed flex-1">
                      {video.description}
                    </p>
                    <div className="mt-4 pt-3 border-t border-[var(--line)] flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => setSelectedVideo(video)}
                        className="btn-mini w-full justify-between"
                      >
                        <span>Watch Highlight Details</span>
                        <Icon name="play" size={14} />
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </>
          )}
        </div>
      </section>

      {/* Lightbox Modal */}
      {currentPhoto && activeAlbum && lightboxIndex !== null && (
        <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4 sm:p-6">
          <button
            type="button"
            tabIndex={-1}
            aria-label="Close lightbox"
            onClick={() => setLightboxIndex(null)}
            className="fixed inset-0 bg-transparent cursor-default"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label={currentPhoto.caption}
            className="relative z-10 w-full max-w-4xl rounded-2xl border border-white/20 bg-[#06142b] text-white overflow-hidden shadow-2xl"
          >
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/15">
              <div className="text-xs font-bold text-[#ffbf2f]">
                {activeAlbum.title} · Photo {lightboxIndex + 1} of {activeAlbum.photos.length}
              </div>
              <button
                type="button"
                onClick={() => setLightboxIndex(null)}
                className="w-9 h-9 rounded-full border border-white/20 bg-white/10 hover:bg-[#ffbf2f] hover:text-[#041126] grid place-items-center cursor-pointer transition-colors"
                aria-label="Close lightbox"
              >
                <Icon name="close" size={18} />
              </button>
            </div>

            <div className="relative bg-black flex items-center justify-center">
              <div className="aspect-[16/9] w-full max-h-[70vh]">
                <WebpImage
                  src={currentPhoto.src}
                  alt={currentPhoto.caption}
                  priority
                  className="h-full w-full object-contain"
                />
              </div>

              {activeAlbum.photos.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIndex(
                        (lightboxIndex - 1 + activeAlbum.photos.length) % activeAlbum.photos.length,
                      )
                    }
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/70 border border-white/25 text-white hover:bg-[#ffbf2f] hover:text-[#041126] grid place-items-center cursor-pointer transition-colors"
                    aria-label="Previous photo"
                  >
                    <Icon name="chevronLeft" size={20} />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIndex((lightboxIndex + 1) % activeAlbum.photos.length)
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/70 border border-white/25 text-white hover:bg-[#ffbf2f] hover:text-[#041126] grid place-items-center cursor-pointer transition-colors"
                    aria-label="Next photo"
                  >
                    <Icon name="chevronRight" size={20} />
                  </button>
                </>
              )}
            </div>

            <div className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-t border-white/15">
              <p className="text-sm font-bold">{currentPhoto.caption}</p>
              <span className="text-xs text-[#9ba8bb] shrink-0">
                {currentPhoto.credit} · {currentPhoto.date}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Video Detail Modal */}
      {selectedVideo && (
        <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4 sm:p-6">
          <button
            type="button"
            tabIndex={-1}
            aria-label="Close video preview"
            onClick={() => setSelectedVideo(null)}
            className="fixed inset-0 bg-transparent cursor-default"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label={selectedVideo.title}
            className="relative z-10 w-full max-w-2xl rounded-2xl border border-white/20 bg-[#06142b] text-white overflow-hidden shadow-2xl"
          >
            <div className="aspect-[16/9] w-full relative overflow-hidden">
              <WebpImage
                src={selectedVideo.thumbnail}
                alt={selectedVideo.title}
                priority
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#06142b] via-black/45 to-transparent" />
              <button
                type="button"
                onClick={() => setSelectedVideo(null)}
                className="absolute top-4 right-4 w-10 h-10 rounded-full bg-black/70 border border-white/25 text-white hover:bg-[#ffbf2f] hover:text-[#041126] grid place-items-center cursor-pointer transition-colors"
                aria-label="Close video preview"
              >
                <Icon name="close" size={18} />
              </button>
              <div className="absolute bottom-4 left-6 right-6 flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-[#ffbf2f] px-3 py-1 text-xs font-extrabold text-[#041126]">
                  {selectedVideo.duration}
                </span>
                <span className="rounded-full bg-black/70 border border-white/25 px-3 py-1 text-xs font-bold text-white">
                  {selectedVideo.category}
                </span>
                {!selectedVideo.verified && <VerifyBadge />}
              </div>
            </div>

            <div className="p-6 space-y-4">
              <h3 className="text-xl sm:text-2xl font-extrabold leading-tight">
                {selectedVideo.title}
              </h3>
              <p className="text-sm text-[#cbd5e1] leading-relaxed">{selectedVideo.description}</p>
              <div className="pt-4 border-t border-white/15 flex flex-wrap items-center justify-between gap-3">
                <a
                  href={selectedVideo.videoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-primary"
                >
                  <span>Open Official Archive</span>
                  <Icon name="external" size={16} />
                </a>
                <button
                  type="button"
                  onClick={() => setSelectedVideo(null)}
                  className="btn-ghost !text-white"
                >
                  <span>Close</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
