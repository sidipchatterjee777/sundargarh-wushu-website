import React from "react";
import type { FeaturedHeroCard } from "./HeroFeaturedCarousel";
import { Icon } from "./Icons";
import { WebpImage } from "./WebpImage";

interface HeroCarouselCardProps {
  card: FeaturedHeroCard;
  pos: "center" | "left" | "right";
  zIndex: number;
  shouldSuppressClick: () => boolean;
  onOpenModal: (card: FeaturedHeroCard) => void;
}

export const HeroCarouselCard: React.FC<HeroCarouselCardProps> = ({
  card,
  pos,
  zIndex,
  shouldSuppressClick,
  onOpenModal,
}) => {
  const isActive = pos === "center";

  return (
    <button
      type="button"
      data-pos={pos}
      style={{ zIndex }}
      onClick={() => {
        if (shouldSuppressClick()) return;
        onOpenModal(card);
      }}
      aria-label={`${card.ariaLabel} — open preview`}
      aria-current={isActive ? "true" : undefined}
      className="sdwa-carousel-card group text-left rounded-2xl border bg-[var(--surface-card-dark)] p-2 sm:p-2.5 backdrop-blur-md cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--gold)]"
    >
      {/* Subtle top martial arts accent bar on active card */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-6 top-0 h-[2px] rounded-full sdwa-accent-rule transition-opacity duration-500 ${
          isActive ? "opacity-100" : "opacity-0"
        }`}
      />

      <div className="aspect-[16/10] w-full overflow-hidden rounded-xl relative">
        <WebpImage
          src={card.image}
          alt={card.imageAlt}
          bleed={pos !== "center"}
          priority
          className={`h-full w-full object-cover ${
            card.imagePosition === "top" ? "object-top" : "object-center"
          } transition-transform duration-500 group-hover:scale-105`}
        />
        <div
          className={`absolute inset-0 transition-opacity duration-500 ${
            isActive ? "sdwa-carousel-overlay-active" : "sdwa-carousel-overlay-idle"
          }`}
        />

        <span
          aria-hidden="true"
          className={`absolute top-2.5 right-2.5 w-8 h-8 rounded-full border grid place-items-center transition-all duration-300 ${
            isActive
              ? "bg-[var(--on-gold)]/75 border-[var(--gold)]/45 text-[var(--gold)] opacity-85 group-hover:opacity-100 group-hover:bg-[var(--gold)] group-hover:text-[var(--on-gold)]"
              : "bg-[var(--on-gold)]/65 border-white/20 text-white/80 opacity-0 group-hover:opacity-100"
          }`}
        >
          <Icon name="zoom" size={15} />
        </span>

        <div className="absolute bottom-2.5 left-3 right-3 sm:bottom-3.5 sm:left-4 sm:right-4 flex items-end justify-between gap-3">
          <div className="min-w-0">
            {card.kicker && (
              <span className="block truncate text-[10px] font-extrabold uppercase tracking-[0.16em] text-[var(--gold)]">
                {card.kicker}
              </span>
            )}
            <p
              className={`truncate font-extrabold text-white transition-all duration-300 ${
                isActive ? "text-sm sm:text-base mt-0.5" : "text-xs sm:text-sm"
              }`}
            >
              {card.title}
            </p>
          </div>

          {isActive && (
            <span
              aria-hidden="true"
              className="w-8 h-8 rounded-full bg-[var(--gold)] text-[var(--on-gold)] grid place-items-center shrink-0 shadow-lg transition-transform duration-300 group-hover:scale-105"
            >
              <Icon name="arrow" size={16} />
            </span>
          )}
        </div>
      </div>
    </button>
  );
};
