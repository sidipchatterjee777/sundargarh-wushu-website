import React, { useRef } from "react";
import { createPortal } from "react-dom";
import { useDialogFocus } from "../hooks/useDialogFocus";
import { Link } from "../router";
import type { FeaturedHeroCard } from "./HeroFeaturedCarousel";
import { Icon } from "./Icons";
import { WebpImage } from "./WebpImage";

interface HeroFeaturedModalProps {
  modalCard: FeaturedHeroCard;
  isClosing: boolean;
  onClose: () => void;
  onNavigateAway: () => void;
}

export const HeroFeaturedModal: React.FC<HeroFeaturedModalProps> = ({
  modalCard,
  isClosing,
  onClose,
  onNavigateAway,
}) => {
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);

  useDialogFocus({
    isOpen: true,
    containerRef: dialogRef,
    initialFocusRef: closeButtonRef,
    onClose,
  });

  if (typeof document === "undefined") return null;

  return createPortal(
    <div
      className={`sdwa-hero-modal-backdrop fixed inset-0 z-[60] bg-[var(--surface-modal-backdrop)] backdrop-blur-md flex items-center justify-center p-4 sm:p-6 ${
        isClosing ? "is-closing" : "is-open"
      }`}
    >
      <button
        type="button"
        tabIndex={-1}
        aria-label="Close highlight preview"
        onClick={onClose}
        className="fixed inset-0 bg-transparent cursor-default"
      />
      <div
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="sdwa-hero-modal-title"
        className={`sdwa-hero-modal-panel relative z-10 w-full max-w-2xl rounded-2xl border border-[var(--gold)]/40 bg-[var(--surface-deep)] text-white overflow-hidden shadow-[0_32px_90px_rgba(0,0,0,0.78)] ${
          isClosing ? "is-closing" : "is-open"
        }`}
      >
        <div aria-hidden="true" className="h-[3px] w-full sdwa-modal-accent-bar" />

        <div className="aspect-[16/10] w-full relative overflow-hidden bg-[var(--surface-deep-3)]">
          <WebpImage
            src={modalCard.image}
            alt={modalCard.imageAlt}
            priority
            className={`h-full w-full object-cover ${
              modalCard.imagePosition === "top" ? "object-top" : "object-center"
            }`}
          />
          <div className="absolute inset-0 sdwa-modal-scrim" />

          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close preview"
            className="absolute top-3.5 right-3.5 w-10 h-10 rounded-full bg-[var(--on-gold)]/85 border border-[var(--gold)]/50 text-white hover:bg-[var(--gold)] hover:text-[var(--on-gold)] grid place-items-center cursor-pointer shadow-lg transition-colors"
          >
            <Icon name="close" size={18} />
          </button>

          {modalCard.kicker && (
            <div className="absolute bottom-3 left-5 right-5 flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-[var(--gold)] px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-[var(--on-gold)] shadow-md">
                {modalCard.kicker}
              </span>
            </div>
          )}
        </div>

        <div className="p-5 sm:p-6 space-y-4">
          <div>
            <h3
              id="sdwa-hero-modal-title"
              className="text-xl sm:text-2xl font-extrabold tracking-tight text-white leading-snug"
            >
              {modalCard.title}
            </h3>
            {modalCard.subtitle && (
              <p className="mt-1 text-xs sm:text-sm font-bold text-[var(--gold)]">
                {modalCard.subtitle}
              </p>
            )}
          </div>

          <p className="text-sm text-[var(--text-soft)] leading-relaxed">{modalCard.description}</p>

          {modalCard.meta && modalCard.meta.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {modalCard.meta.map((item) => (
                <span
                  key={item}
                  className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-semibold text-[var(--on-dark-soft)]"
                >
                  {item}
                </span>
              ))}
            </div>
          )}

          <div className="pt-4 border-t border-white/15 flex flex-wrap items-center justify-between gap-3">
            <Link to={modalCard.to} onClick={onNavigateAway} className="btn-primary">
              <span>{modalCard.ctaLabel}</span>
              <Icon name="arrow" size={16} />
            </Link>
            <button
              type="button"
              onClick={onClose}
              className="btn-ghost !text-white !border-white/25"
            >
              <span>Close</span>
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
};
