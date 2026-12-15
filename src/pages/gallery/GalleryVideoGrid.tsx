import React from "react";
import { Icon } from "../../components/Icons";
import { VerifyBadge } from "../../components/VerifyBadge";
import { WebpImage } from "../../components/WebpImage";
import type { GalleryPageCopy, GalleryVideo } from "../../services/contentService";

interface GalleryVideoGridProps {
  videos: GalleryVideo[];
  copy: GalleryPageCopy["videos"];
  onSelectVideo: (video: GalleryVideo) => void;
}

export const GalleryVideoGrid: React.FC<GalleryVideoGridProps> = ({
  videos,
  copy,
  onSelectVideo,
}) => (
  <>
    <div className="flex items-center justify-between gap-4">
      <div>
        <h2 className="text-2xl font-extrabold tracking-tight">{copy.heading}</h2>
        <p className="text-sm text-[var(--muted)] mt-1">{copy.subtitle}</p>
      </div>
      <span className="text-xs font-extrabold uppercase tracking-wider text-[var(--gold-text)]">
        {videos.length} {videos.length === 1 ? copy.videoSingular : copy.videoPlural}
      </span>
    </div>

    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {videos.map((video) => (
        <article key={video.id} className="sdwa-card p-4 flex flex-col">
          <button
            type="button"
            onClick={() => onSelectVideo(video)}
            className="aspect-[16/10] w-full overflow-hidden rounded-2xl relative border border-[var(--line)] mb-4 group cursor-pointer"
          >
            <WebpImage
              src={video.thumbnail}
              alt={video.title}
              bleed
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
            <span className="absolute inset-0 m-auto w-12 h-12 rounded-full bg-[var(--gold)] text-[var(--on-gold)] grid place-items-center shadow-lg transition-transform group-hover:scale-110">
              <Icon name="play" size={20} />
            </span>
            <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
              <span className="rounded-full bg-black/75 border border-white/20 px-2.5 py-0.5 text-[10px] font-bold text-white">
                {video.date}
              </span>
              <span className="rounded-full bg-[var(--gold)] px-2.5 py-0.5 text-[10px] font-extrabold text-[var(--on-gold)]">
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
              onClick={() => onSelectVideo(video)}
              className="btn-mini w-full justify-between"
            >
              <span>{copy.watchDetailsLabel}</span>
              <Icon name="play" size={14} />
            </button>
          </div>
        </article>
      ))}
    </div>
  </>
);
