import React, { useRef } from "react";
import { Icon } from "../../components/Icons";
import { VerifyBadge } from "../../components/VerifyBadge";
import { WebpImage } from "../../components/WebpImage";
import { useDialogFocus } from "../../hooks/useDialogFocus";
import type { NewsArticle } from "../../services/contentService";

interface NewsArticleModalProps {
  selectedArticle: NewsArticle;
  closeAriaLabel: string;
  closeButtonLabel: string;
  onClose: () => void;
}

export const NewsArticleModal: React.FC<NewsArticleModalProps> = ({
  selectedArticle,
  closeAriaLabel,
  closeButtonLabel,
  onClose,
}) => {
  const dialogRef = useRef<HTMLElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);

  useDialogFocus({
    isOpen: true,
    containerRef: dialogRef,
    initialFocusRef: closeButtonRef,
    onClose,
  });

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
      <button
        type="button"
        tabIndex={-1}
        aria-label={closeAriaLabel}
        onClick={onClose}
        className="fixed inset-0 bg-transparent cursor-default"
      />
      <article
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label={selectedArticle.title}
        className="relative z-10 w-full max-w-2xl rounded-2xl border border-[var(--line)] bg-[var(--surface-deep-2)] text-white overflow-hidden shadow-2xl my-auto"
      >
        <div className="aspect-[16/9] w-full relative overflow-hidden">
          <WebpImage
            src={selectedArticle.image}
            alt={selectedArticle.title}
            priority
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[var(--surface-deep-2)] via-black/35 to-transparent" />
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 w-10 h-10 rounded-full bg-black/70 border border-white/25 text-white hover:bg-[var(--gold)] hover:text-[var(--on-gold)] grid place-items-center cursor-pointer transition-colors"
            aria-label={closeAriaLabel}
          >
            <Icon name="close" size={18} />
          </button>
          <div className="absolute bottom-4 left-6 right-6 flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-[var(--gold)] px-3 py-1 text-xs font-extrabold text-[var(--on-gold)]">
              {selectedArticle.date}
            </span>
            <span className="rounded-full bg-black/70 border border-white/25 px-3 py-1 text-xs font-bold text-white">
              {selectedArticle.category}
            </span>
            {!selectedArticle.verified && <VerifyBadge />}
          </div>
        </div>

        <div className="p-6 sm:p-8 space-y-4">
          <span className="text-xs font-extrabold uppercase tracking-[0.16em] text-[var(--gold)]">
            {selectedArticle.tag}
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold leading-tight">
            {selectedArticle.title}
          </h2>

          <div className="space-y-3 text-sm text-[var(--on-dark-soft)] leading-relaxed">
            {selectedArticle.body.map((paragraph, i) => (
              <p key={`${selectedArticle.id}-p-${i}`}>{paragraph}</p>
            ))}
          </div>

          <div className="pt-4 border-t border-white/15 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <span className="text-xs text-[var(--on-dark-muted)]">
              {selectedArticle.sourceNote}
            </span>
            <button type="button" onClick={onClose} className="btn-primary">
              <span>{closeButtonLabel}</span>
            </button>
          </div>
        </div>
      </article>
    </div>
  );
};
