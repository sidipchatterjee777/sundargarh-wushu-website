import React, { useRef } from "react";
import { Icon } from "../../components/Icons";
import { WebpImage } from "../../components/WebpImage";
import { useDialogFocus } from "../../hooks/useDialogFocus";
import type { GalleryAlbum } from "../../services/contentService";

interface GalleryLightboxModalProps {
  activeAlbum: GalleryAlbum;
  lightboxIndex: number;
  onChangeIndex: (nextIndex: number) => void;
  onClose: () => void;
}

export const GalleryLightboxModal: React.FC<GalleryLightboxModalProps> = ({
  activeAlbum,
  lightboxIndex,
  onChangeIndex,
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

  const currentPhoto = activeAlbum.photos[lightboxIndex];
  if (!currentPhoto) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4 sm:p-6">
      <button
        type="button"
        tabIndex={-1}
        aria-label="Close lightbox"
        onClick={onClose}
        className="fixed inset-0 bg-transparent cursor-default"
      />
      <div
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label={currentPhoto.caption}
        className="relative z-10 w-full max-w-4xl rounded-2xl border border-white/20 bg-[var(--surface-deep)] text-white overflow-hidden shadow-2xl"
      >
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/15">
          <div className="text-xs font-bold text-[var(--gold)]">
            {activeAlbum.title} · Photo {lightboxIndex + 1} of {activeAlbum.photos.length}
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full border border-white/20 bg-white/10 hover:bg-[var(--gold)] hover:text-[var(--on-gold)] grid place-items-center cursor-pointer transition-colors"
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
                  onChangeIndex(
                    (lightboxIndex - 1 + activeAlbum.photos.length) % activeAlbum.photos.length,
                  )
                }
                className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/70 border border-white/25 text-white hover:bg-[var(--gold)] hover:text-[var(--on-gold)] grid place-items-center cursor-pointer transition-colors"
                aria-label="Previous photo"
              >
                <Icon name="chevronLeft" size={20} />
              </button>
              <button
                type="button"
                onClick={() => onChangeIndex((lightboxIndex + 1) % activeAlbum.photos.length)}
                className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/70 border border-white/25 text-white hover:bg-[var(--gold)] hover:text-[var(--on-gold)] grid place-items-center cursor-pointer transition-colors"
                aria-label="Next photo"
              >
                <Icon name="chevronRight" size={20} />
              </button>
            </>
          )}
        </div>

        <div className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-t border-white/15">
          <p className="text-sm font-bold">{currentPhoto.caption}</p>
          <span className="text-xs text-[var(--on-dark-muted)] shrink-0">
            {currentPhoto.credit} · {currentPhoto.date}
          </span>
        </div>
      </div>
    </div>
  );
};
