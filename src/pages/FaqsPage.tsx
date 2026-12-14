import React, { useState } from "react";
import { Icon } from "../components/Icons";
import { PageErrorState, PageLoadingState } from "../components/PageAsyncState";
import { PageHeader } from "../components/PageHeader";
import { VerifyBadge } from "../components/VerifyBadge";
import { useAsyncData } from "../hooks/useAsyncData";
import { Link } from "../router";
import { getFaqsContent } from "../services/contentService";

export const FaqsPage: React.FC = () => {
  const { data, isLoading, error, retry } = useAsyncData(getFaqsContent);
  const [openIds, setOpenIds] = useState<string[]>(["taolu-vs-sanda", "trial-documents"]);

  if (isLoading && !data) {
    return <PageLoadingState label="Loading frequently asked questions..." />;
  }
  if (error || !data) {
    return <PageErrorState message={error ?? "Unable to load FAQs."} onRetry={retry} />;
  }

  const visibleFaqs = data.faqs.filter((faq) => !faq.isHidden);

  const toggleItem = (id: string) => {
    setOpenIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };

  const allExpanded = visibleFaqs.length > 0 && openIds.length === visibleFaqs.length;

  return (
    <div>
      <PageHeader
        kicker="Athlete, Parent & Coach Guide"
        title="Frequently Asked"
        accentWord="Questions"
        description="Everything athletes and parents need to know about Taolu vs. Sanda, Sub-Junior/Junior/Senior age brackets, mandatory trial documents, qualification pathways, and joining a dojo in Sundargarh."
        currentPage="FAQs"
        backdropImage={data.backdropImage}
      />

      <section className="py-12 md:py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <p className="text-sm font-bold text-[var(--muted)]">
              {visibleFaqs.length} {visibleFaqs.length === 1 ? "topic" : "topics"} covering rules,
              eligibility, and admission
            </p>
            <button
              type="button"
              onClick={() => setOpenIds(allExpanded ? [] : visibleFaqs.map((f) => f.id))}
              className="btn-mini self-start sm:self-auto"
            >
              <span>{allExpanded ? "Collapse All" : "Expand All"}</span>
            </button>
          </div>

          <div className="space-y-4">
            {visibleFaqs.map((faq) => {
              const isOpen = openIds.includes(faq.id);
              return (
                <article key={faq.id} className="sdwa-card overflow-hidden">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={`faq-panel-${faq.id}`}
                    onClick={() => toggleItem(faq.id)}
                    className="w-full p-5 sm:p-6 text-left flex items-center justify-between gap-4 cursor-pointer"
                  >
                    <div className="flex items-start sm:items-center gap-4">
                      <div className="icon-box-sm shrink-0">
                        <Icon name={isOpen ? "check" : "info"} size={22} />
                      </div>
                      <div>
                        <div className="flex flex-wrap items-center gap-2 mb-1">
                          <span className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--gold-text)]">
                            {faq.category}
                          </span>
                          {faq.hasVerifyNote && <VerifyBadge />}
                        </div>
                        <h2 className="text-base sm:text-lg font-extrabold leading-snug">
                          {faq.question}
                        </h2>
                      </div>
                    </div>

                    <span
                      className={`w-9 h-9 rounded-full border border-[var(--line)] grid place-items-center shrink-0 transition-transform duration-200 ${
                        isOpen
                          ? "rotate-180 bg-[var(--gold)] text-[var(--on-gold)] border-[var(--gold)]"
                          : ""
                      }`}
                    >
                      <Icon name="chevron" size={18} />
                    </span>
                  </button>

                  {isOpen && (
                    <div
                      id={`faq-panel-${faq.id}`}
                      className="px-5 sm:px-6 pb-6 pt-0 pl-[76px] sm:pl-[84px]"
                    >
                      <div className="border-t border-[var(--line)] pt-4 text-sm text-[var(--muted)] leading-relaxed">
                        {faq.answer}
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>

          <div className="sdwa-card p-6 sm:p-8 text-center space-y-4">
            <div className="icon-box-md mx-auto">
              <Icon name="mail" size={28} />
            </div>
            <h3 className="text-xl font-extrabold">Still Have a Question?</h3>
            <p className="text-sm text-[var(--muted)] max-w-lg mx-auto">
              Reach out to our block coordinators, PUMAS International, Surabhi Sports Society, or
              the Wushu Association of Odisha (WAO) Bhubaneswar Secretariat for confirmation.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Link to="/contact" className="btn-primary">
                <span>Contact Us</span>
                <Icon name="arrow" size={16} />
              </Link>
              <Link to="/dojos" className="btn-ghost">
                <span>Explore Dojos</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
