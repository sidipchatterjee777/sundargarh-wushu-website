import React from "react";
import { createPortal } from "react-dom";
import { Link } from "../router";
import type { FeaturedHeroCard } from "./HeroFeaturedCarousel";
import { Icon } from "./Icons";
import { WebpImage } from "./WebpImage";

interface HeroFeaturedModalProps {
  modalCard: FeaturedHeroCard;
  isClosing: boolean;
  closeButtonRef: React.RefObject<HTMLButtonElement | null>;
  onClose: () => void;
  onNavigateAway: () => void;
}

export const HeroFeaturedModal: React.FC<HeroFeaturedModalProps> = ({
  modalCard,
  isClosing,
  closeButtonRef,
  onClose,
  onNavigateAway,
}) => {
  if (typeof document === "undefined") return null;

  return createPortal(
    <div
      className={`sdwa-hero-modal-backdrop fixed inset-0 z-[60] bg-[#020917]/88 backdrop-blur-md flex items-center justify-center p-4 sm:p-6 ${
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
        role="dialog"
        aria-modal="true"
        aria-labelledby="sdwa-hero-modal-title"
        className={`sdwa-hero-modal-panel relative z-10 w-full max-w-2xl rounded-2xl border border-[#ffbf2f]/40 bg-[#06142b] text-white overflow-hidden shadow-[0_32px_90px_rgba(0,0,0,0.78)] ${
          isClosing ? "is-closing" : "is-open"
        }`}
      >
        <div
          aria-hidden="true"
          className="h-[3px] w-full"
          style={{
            background: "linear-gradient(90deg, #9d183f 0%, #ffbf2f 50%, #9d183f 100%)",
          }}
        />

        <div className="aspect-[16/10] w-full relative overflow-hidden bg-[#030b19]">
          <WebpImage
            src={modalCard.image}
            alt={modalCard.imageAlt}
            priority
            className={`h-full w-full object-cover ${
              modalCard.imagePosition === "top" ? "object-top" : "object-center"
            }`}
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(180deg, rgba(4,17,38,0.22) 0%, rgba(6,20,43,0.18) 45%, #06142b 100%)",
            }}
          />

          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close preview"
            className="absolute top-3.5 right-3.5 w-10 h-10 rounded-full bg-[#041126]/85 border border-[#ffbf2f]/50 text-white hover:bg-[#ffbf2f] hover:text-[#041126] grid place-items-center cursor-pointer shadow-lg transition-colors"
          >
            <Icon name="close" size={18} />
          </button>

          {modalCard.kicker && (
            <div className="absolute bottom-3 left-5 right-5 flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-[#ffbf2f] px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-[#041126] shadow-md">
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
              <p className="mt-1 text-xs sm:text-sm font-bold text-[#ffbf2f]">
                {modalCard.subtitle}
              </p>
            )}
          </div>

          <p className="text-sm text-[#d0d8e3] leading-relaxed">{modalCard.description}</p>

          {modalCard.meta && modalCard.meta.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {modalCard.meta.map((item) => (
                <span
                  key={item}
                  className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-semibold text-[#cbd5e1]"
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
