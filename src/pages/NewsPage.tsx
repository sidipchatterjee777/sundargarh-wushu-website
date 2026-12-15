import React, { useState } from "react";
import { Icon } from "../components/Icons";
import { PageErrorState, PageLoadingState } from "../components/PageAsyncState";
import { PageHeader } from "../components/PageHeader";
import { VerifyBadge } from "../components/VerifyBadge";
import { WebpImage } from "../components/WebpImage";
import { useAsyncData } from "../hooks/useAsyncData";
import { Link } from "../router";
import { getNewsContent, type NewsArticle, type NewsCategory } from "../services/contentService";
import { NewsArticleModal } from "./news/NewsArticleModal";

export const NewsPage: React.FC = () => {
  const { data, isLoading, error, retry } = useAsyncData(getNewsContent);
  const [category, setCategory] = useState<NewsCategory>("All");
  const [selectedArticle, setSelectedArticle] = useState<NewsArticle | null>(null);

  if (isLoading && !data) {
    return <PageLoadingState label="Loading news and circulars..." />;
  }
  if (error || !data) {
    return <PageErrorState message={error ?? "Unable to load news updates."} onRetry={retry} />;
  }

  const visibleArticles = data.newsArticles.filter((item) => !item.isHidden);
  const visibleCategories = data.newsCategories
    .filter((cat) => !cat.isHidden)
    .map((cat) => cat.label);
  const newsFilters: NewsCategory[] = ["All", ...visibleCategories];

  const effectiveCategory: NewsCategory = newsFilters.includes(category) ? category : "All";

  const filteredArticles =
    effectiveCategory === "All"
      ? visibleArticles
      : visibleArticles.filter((item) => item.category === effectiveCategory);

  return (
    <div>
      <PageHeader
        kicker="Press Highlights · Results · WAO Circulars"
        title="News &"
        accentWord="Official Circulars"
        description="Chronological updates from Sundargarh District Wushu Association, Odisha State Championships, National Games coverage, and WAO governance directives."
        currentPage="News"
        backdropImage={data.backdropImage}
      />

      <section className="py-12 md:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
            <div
              className="flex items-center gap-2 overflow-x-auto pb-1"
              role="tablist"
              aria-label="Filter news and circulars"
            >
              {newsFilters.map((cat) => {
                const count =
                  cat === "All"
                    ? visibleArticles.length
                    : visibleArticles.filter((a) => a.category === cat).length;
                const active = effectiveCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setCategory(cat)}
                    className={`filter-pill${active ? " active" : ""}`}
                  >
                    {cat} ({count})
                  </button>
                );
              })}
            </div>
            <span className="text-xs font-bold text-[var(--muted)]">
              Chronological feed · {filteredArticles.length}{" "}
              {filteredArticles.length === 1 ? "item" : "items"}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredArticles.map((article) => (
              <article key={article.id} className="sdwa-card p-4 sm:p-5 flex flex-col">
                <div className="aspect-[4/3] w-full overflow-hidden rounded-2xl relative border border-[var(--line)] mb-4">
                  <WebpImage
                    src={article.image}
                    alt={article.title}
                    bleed
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />
                  <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
                    <span className="rounded-full bg-[var(--gold)] px-3 py-1 text-[11px] font-extrabold text-[var(--on-gold)]">
                      {article.date}
                    </span>
                    <span className="rounded-full bg-black/70 border border-white/20 px-2.5 py-0.5 text-[10px] font-bold text-white">
                      {article.category}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--gold-text)]">
                    {article.tag}
                  </span>
                  {!article.verified && <VerifyBadge />}
                </div>

                <h2 className="text-lg font-extrabold leading-snug mb-2">{article.title}</h2>
                <p className="text-xs sm:text-sm text-[var(--muted)] leading-relaxed flex-1">
                  {article.excerpt}
                </p>

                <div className="mt-4 pt-3 border-t border-[var(--line)] flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold text-[var(--muted)] truncate">
                    {article.sourceNote}
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedArticle(article)}
                    className="btn-mini shrink-0"
                  >
                    <span>Read Full</span>
                    <Icon name="arrow" size={14} />
                  </button>
                </div>
              </article>
            ))}
          </div>

          <div className="mt-10 sdwa-card p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="icon-box-sm">
                <Icon name="fileText" size={24} />
              </div>
              <div>
                <h3 className="text-base font-extrabold">Newsroom &amp; Official Circulars</h3>
                <p className="mt-1 text-xs sm:text-sm text-[var(--muted)]">
                  Looking for an official tournament circular or press verification from WAO? Reach
                  out via our Contact Secretariat page.
                </p>
              </div>
            </div>
            <Link to="/contact?topic=media" className="btn-primary shrink-0">
              <span>Press &amp; Circular Desk</span>
              <Icon name="arrow" size={16} />
            </Link>
          </div>
        </div>
      </section>

      {selectedArticle && (
        <NewsArticleModal
          selectedArticle={selectedArticle}
          onClose={() => setSelectedArticle(null)}
        />
      )}
    </div>
  );
};
