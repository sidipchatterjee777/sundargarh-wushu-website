import React, { useRef } from "react";
import { Icon } from "../../components/Icons";
import { VerifyBadge } from "../../components/VerifyBadge";
import { WebpImage } from "../../components/WebpImage";
import { useDialogFocus } from "../../hooks/useDialogFocus";
import type { GalleryPageCopy, GalleryVideo } from "../../services/contentService";
import { isSafeUrl } from "../../utils/url";

interface GalleryVideoModalProps {
  selectedVideo: GalleryVideo;
  copy: GalleryPageCopy["videos"];
  onClose: () => void;
}

export const GalleryVideoModal: React.FC<GalleryVideoModalProps> = ({
  selectedVideo,
  copy,
  onClose,
}) => {
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);

  useDialogFocus({
    isOpen: true,
    containerRef: dialogRef,
    initialFocusRef: closeButtonRef,
    onClose,
  });

  return (
    <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4 sm:p-6">
      <button
        type="button"
        tabIndex={-1}
        aria-label={copy.closeAriaLabel}
        onClick={onClose}
        className="fixed inset-0 bg-transparent cursor-default"
      />
      <div
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label={selectedVideo.title}
        className="relative z-10 w-full max-w-2xl rounded-2xl border border-white/20 bg-[var(--surface-deep)] text-white overflow-hidden shadow-2xl"
      >
        <div className="aspect-[16/9] w-full relative overflow-hidden">
          <WebpImage
            src={selectedVideo.thumbnail}
            alt={selectedVideo.title}
            priority
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[var(--surface-deep)] via-black/45 to-transparent" />
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 w-10 h-10 rounded-full bg-black/70 border border-white/25 text-white hover:bg-[var(--gold)] hover:text-[var(--on-gold)] grid place-items-center cursor-pointer transition-colors"
            aria-label={copy.closeAriaLabel}
          >
            <Icon name="close" size={18} />
          </button>
          <div className="absolute bottom-4 left-6 right-6 flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-[var(--gold)] px-3 py-1 text-xs font-extrabold text-[var(--on-gold)]">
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
          <p className="text-sm text-[var(--on-dark-soft)] leading-relaxed">
            {selectedVideo.description}
          </p>
          <div className="pt-4 border-t border-white/15 flex flex-wrap items-center justify-between gap-3">
            {isSafeUrl(selectedVideo.videoUrl) && (
              <a
                href={selectedVideo.videoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary"
              >
                <span>{copy.openArchiveLabel}</span>
                <Icon name="external" size={16} />
              </a>
            )}
            <button type="button" onClick={onClose} className="btn-ghost !text-white">
              <span>{copy.closeLabel}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
