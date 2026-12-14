import React, { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link, type AppRoute } from "../router";
import { Icon } from "./Icons";
import { WebpImage } from "./WebpImage";

export interface FeaturedHeroCard {
  id: "gallery" | "events" | "achievements";
  title: string;
  kicker?: string;
  subtitle?: string;
  description: string;
  meta?: string[];
  image: string;
  imageAlt: string;
  imagePosition?: "center" | "top";
  to: AppRoute;
  ctaLabel: string;
  ariaLabel: string;
}

interface HeroFeaturedCarouselProps {
  cards: FeaturedHeroCard[];
  initialIndex?: number;
}

const AUTO_ROTATE_INTERVAL_MS = 4500;
const MODAL_CLOSE_DURATION_MS = 200;
const SWIPE_THRESHOLD_PX = 42;

const getRelativeOffset = (index: number, activeIndex: number, total: number): number => {
  if (total <= 1) return 0;
  let diff = (index - activeIndex + total) % total;
  if (diff > total / 2) diff -= total;
  return diff;
};

export const HeroFeaturedCarousel: React.FC<HeroFeaturedCarouselProps> = ({
  cards,
  initialIndex = 1,
}) => {
  const safeInitialIndex =
    cards.length > 0 ? Math.min(Math.max(initialIndex, 0), cards.length - 1) : 0;

  const [activeIndex, setActiveIndex] = useState<number>(safeInitialIndex);
  const resolvedActiveIndex = cards.length > 0 ? activeIndex % cards.length : 0;
  const [direction, setDirection] = useState<"next" | "prev">("next");
  const [isHovered, setIsHovered] = useState<boolean>(false);
  const [modalCard, setModalCard] = useState<FeaturedHeroCard | null>(null);
  const [isModalClosing, setIsModalClosing] = useState<boolean>(false);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const suppressClickRef = useRef<boolean>(false);
  const closeTimerRef = useRef<number | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const lastFocusedRef = useRef<HTMLElement | null>(null);

  const goNext = useCallback(() => {
    if (cards.length <= 1) return;
    setDirection("next");
    setActiveIndex((prev) => (prev + 1) % cards.length);
  }, [cards.length]);

  const goPrev = useCallback(() => {
    if (cards.length <= 1) return;
    setDirection("prev");
    setActiveIndex((prev) => (prev - 1 + cards.length) % cards.length);
  }, [cards.length]);

  const goToIndex = useCallback(
    (targetIndex: number) => {
      if (cards.length <= 1 || targetIndex === resolvedActiveIndex) return;
      const offset = getRelativeOffset(targetIndex, resolvedActiveIndex, cards.length);
      setDirection(offset >= 0 ? "next" : "prev");
      setActiveIndex(targetIndex);
    },
    [resolvedActiveIndex, cards.length],
  );

  // Single active auto-rotation timer (pauses on hover, open popup, or reduced motion)
  useEffect(() => {
    if (cards.length <= 1 || isHovered || modalCard !== null) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const timerId = window.setInterval(() => {
      setDirection("next");
      setActiveIndex((prev) => (prev + 1) % cards.length);
    }, AUTO_ROTATE_INTERVAL_MS);

    return () => {
      window.clearInterval(timerId);
    };
  }, [activeIndex, cards.length, isHovered, modalCard]);

  const clearPendingCloseTimer = useCallback(() => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const openModal = useCallback(
    (card: FeaturedHeroCard) => {
      clearPendingCloseTimer();
      lastFocusedRef.current = document.activeElement as HTMLElement | null;
      setIsModalClosing(false);
      setModalCard(card);
    },
    [clearPendingCloseTimer],
  );

  const closeModal = useCallback(() => {
    if (!modalCard || isModalClosing) return;
    setIsModalClosing(true);
    clearPendingCloseTimer();
    closeTimerRef.current = window.setTimeout(() => {
      setModalCard(null);
      setIsModalClosing(false);
      closeTimerRef.current = null;
      lastFocusedRef.current?.focus?.();
    }, MODAL_CLOSE_DURATION_MS);
  }, [clearPendingCloseTimer, isModalClosing, modalCard]);

  useEffect(() => {
    return () => {
      clearPendingCloseTimer();
    };
  }, [clearPendingCloseTimer]);

  // Prevent background scrolling, handle Escape key, and focus close control while modal is open
  useEffect(() => {
    if (!modalCard) return;

    const prevBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusTimer = window.setTimeout(() => {
      closeButtonRef.current?.focus();
    }, 20);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeModal();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = prevBodyOverflow;
    };
  }, [modalCard, closeModal]);

  const handleTouchStart = (event: React.TouchEvent<HTMLDivElement>) => {
    if (event.touches.length !== 1) return;
    const touch = event.touches[0];
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
    suppressClickRef.current = false;
  };

  const handleTouchEnd = (event: React.TouchEvent<HTMLDivElement>) => {
    if (!touchStartRef.current || event.changedTouches.length === 0) return;
    const touch = event.changedTouches[0];
    const deltaX = touch.clientX - touchStartRef.current.x;
    const deltaY = touch.clientY - touchStartRef.current.y;
    touchStartRef.current = null;

    if (Math.abs(deltaX) >= SWIPE_THRESHOLD_PX && Math.abs(deltaX) > Math.abs(deltaY) * 1.2) {
      suppressClickRef.current = true;
      if (deltaX < 0) {
        goNext();
      } else {
        goPrev();
      }
      window.setTimeout(() => {
        suppressClickRef.current = false;
      }, 260);
    }
  };

  useEffect(() => {
    if (cards.length <= 1 || modalCard) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      const stageEl = stageRef.current;
      if (!stageEl || !document.activeElement || !stageEl.contains(document.activeElement)) {
        return;
      }
      if (event.key === "ArrowRight") {
        event.preventDefault();
        goNext();
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        goPrev();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [cards.length, goNext, goPrev, modalCard]);

  if (cards.length === 0) return null;

  return (
    <div
      ref={stageRef}
      className="mt-10 w-full max-w-5xl mx-auto select-none"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      role="region"
      aria-roledescription="carousel"
      aria-label="Featured Sundargarh Wushu highlights"
    >
      {/* 3D Carousel Stage */}
      <div
        className="sdwa-carousel-stage relative w-full overflow-hidden"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        {/* Subtle Championship Ambient Glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-1/4 top-1/2 -translate-y-1/2 h-44 rounded-full blur-3xl opacity-45"
          style={{
            background:
              "radial-gradient(circle, rgba(255,191,47,0.22) 0%, rgba(157,24,63,0.24) 55%, transparent 100%)",
          }}
        />

        {cards.map((card, index) => {
          const offset = getRelativeOffset(index, resolvedActiveIndex, cards.length);
          const pos: "center" | "left" | "right" =
            offset === 0 ? "center" : offset < 0 ? "left" : "right";
          const isActive = pos === "center";

          // Ensure wrapping card passes behind the active and incoming side card
          let zIndex = 30;
          if (pos === "left") {
            zIndex = direction === "next" ? 20 : 12;
          } else if (pos === "right") {
            zIndex = direction === "prev" ? 20 : 12;
          }

          return (
            <button
              key={card.id}
              type="button"
              data-pos={pos}
              style={{ zIndex }}
              onClick={() => {
                if (suppressClickRef.current) return;
                openModal(card);
              }}
              aria-label={`${card.ariaLabel} — open preview`}
              aria-current={isActive ? "true" : undefined}
              className="sdwa-carousel-card group text-left rounded-2xl border bg-[#07152b]/88 p-2 sm:p-2.5 backdrop-blur-md cursor-pointer focus-visible:outline-2 focus-visible:outline-[#ffbf2f]"
            >
              {/* Subtle top martial arts accent bar on active card */}
              <span
                aria-hidden="true"
                className={`pointer-events-none absolute inset-x-6 top-0 h-[2px] rounded-full transition-opacity duration-500 ${
                  isActive ? "opacity-100" : "opacity-0"
                }`}
                style={{
                  background:
                    "linear-gradient(90deg, transparent, #9d183f 20%, #ffbf2f 50%, #9d183f 80%, transparent)",
                }}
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
                  className="absolute inset-0 transition-opacity duration-500"
                  style={{
                    background: isActive
                      ? "linear-gradient(180deg, rgba(4,17,38,0.06) 0%, rgba(4,17,38,0.32) 55%, rgba(4,17,38,0.88) 100%)"
                      : "linear-gradient(180deg, rgba(4,17,38,0.22) 0%, rgba(4,17,38,0.82) 100%)",
                  }}
                />

                {/* Top-right subtle expand indicator */}
                <span
                  aria-hidden="true"
                  className={`absolute top-2.5 right-2.5 w-8 h-8 rounded-full border grid place-items-center transition-all duration-300 ${
                    isActive
                      ? "bg-[#041126]/75 border-[#ffbf2f]/45 text-[#ffbf2f] opacity-85 group-hover:opacity-100 group-hover:bg-[#ffbf2f] group-hover:text-[#041126]"
                      : "bg-[#041126]/65 border-white/20 text-white/80 opacity-0 group-hover:opacity-100"
                  }`}
                >
                  <Icon name="zoom" size={15} />
                </span>

                <div className="absolute bottom-2.5 left-3 right-3 sm:bottom-3.5 sm:left-4 sm:right-4 flex items-end justify-between gap-3">
                  <div className="min-w-0">
                    {card.kicker && (
                      <span className="block truncate text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#ffbf2f]">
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
                      className="w-8 h-8 rounded-full bg-[#ffbf2f] text-[#041126] grid place-items-center shrink-0 shadow-lg transition-transform duration-300 group-hover:scale-105"
                    >
                      <Icon name="arrow" size={16} />
                    </span>
                  )}
                </div>
              </div>
            </button>
          );
        })}

        {/* Manual Previous & Next Arrow Controls */}
        {cards.length > 1 && (
          <>
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous featured highlight"
              className="sdwa-carousel-arrow absolute left-1 sm:left-3 top-1/2 -translate-y-1/2 z-40 w-10 h-10 sm:w-11 sm:h-11 rounded-full border border-[#ffbf2f]/40 bg-[#041126]/85 text-white hover:bg-[#ffbf2f] hover:text-[#041126] hover:border-[#ffbf2f] backdrop-blur-md grid place-items-center cursor-pointer shadow-xl transition-all duration-200"
            >
              <Icon name="chevronLeft" size={20} />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Next featured highlight"
              className="sdwa-carousel-arrow absolute right-1 sm:right-3 top-1/2 -translate-y-1/2 z-40 w-10 h-10 sm:w-11 sm:h-11 rounded-full border border-[#ffbf2f]/40 bg-[#041126]/85 text-white hover:bg-[#ffbf2f] hover:text-[#041126] hover:border-[#ffbf2f] backdrop-blur-md grid place-items-center cursor-pointer shadow-xl transition-all duration-200"
            >
              <Icon name="chevronRight" size={20} />
            </button>
          </>
        )}
      </div>

      {/* Symmetrical Slide Indicators */}
      {cards.length > 1 && (
        <div
          className="mt-3 flex items-center justify-center gap-2.5"
          role="tablist"
          aria-label="Select featured highlight"
        >
          {cards.map((card, index) => {
            const selected = index === resolvedActiveIndex;
            return (
              <button
                key={card.id}
                type="button"
                role="tab"
                aria-selected={selected}
                aria-label={`Show ${card.title}`}
                onClick={() => goToIndex(index)}
                className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                  selected
                    ? "w-8 bg-[#ffbf2f] shadow-[0_0_12px_rgba(255,191,47,0.55)]"
                    : "w-2.5 bg-white/25 hover:bg-white/50"
                }`}
              />
            );
          })}
        </div>
      )}

      {/* Animated Preview Modal (portaled above layout stacking contexts) */}
      {modalCard &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className={`sdwa-hero-modal-backdrop fixed inset-0 z-[60] bg-[#020917]/88 backdrop-blur-md flex items-center justify-center p-4 sm:p-6 ${
              isModalClosing ? "is-closing" : "is-open"
            }`}
          >
            <button
              type="button"
              tabIndex={-1}
              aria-label="Close highlight preview"
              onClick={closeModal}
              className="fixed inset-0 bg-transparent cursor-default"
            />
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="sdwa-hero-modal-title"
              className={`sdwa-hero-modal-panel relative z-10 w-full max-w-2xl rounded-2xl border border-[#ffbf2f]/40 bg-[#06142b] text-white overflow-hidden shadow-[0_32px_90px_rgba(0,0,0,0.78)] ${
                isModalClosing ? "is-closing" : "is-open"
              }`}
            >
              {/* Martial arts top accent rule */}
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
                  onClick={closeModal}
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
                  <Link
                    to={modalCard.to}
                    onClick={() => {
                      clearPendingCloseTimer();
                      setModalCard(null);
                    }}
                    className="btn-primary"
                  >
                    <span>{modalCard.ctaLabel}</span>
                    <Icon name="arrow" size={16} />
                  </Link>
                  <button
                    type="button"
                    onClick={closeModal}
                    className="btn-ghost !text-white !border-white/25"
                  >
                    <span>Close</span>
                  </button>
                </div>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
};

export default HeroFeaturedCarousel;
