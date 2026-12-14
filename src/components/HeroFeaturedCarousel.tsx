import React, { useCallback, useEffect, useRef, useState } from "react";
import type { AppRoute } from "../router";
import { HeroCarouselCard } from "./HeroCarouselCard";
import { HeroFeaturedModal } from "./HeroFeaturedModal";
import { Icon } from "./Icons";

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

          // Ensure wrapping card passes behind the active and incoming side card
          let zIndex = 30;
          if (pos === "left") {
            zIndex = direction === "next" ? 20 : 12;
          } else if (pos === "right") {
            zIndex = direction === "prev" ? 20 : 12;
          }

          return (
            <HeroCarouselCard
              key={card.id}
              card={card}
              pos={pos}
              zIndex={zIndex}
              shouldSuppressClick={() => suppressClickRef.current}
              onOpenModal={openModal}
            />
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

      {modalCard && (
        <HeroFeaturedModal
          modalCard={modalCard}
          isClosing={isModalClosing}
          closeButtonRef={closeButtonRef}
          onClose={closeModal}
          onNavigateAway={() => {
            clearPendingCloseTimer();
            setModalCard(null);
          }}
        />
      )}
    </div>
  );
};
