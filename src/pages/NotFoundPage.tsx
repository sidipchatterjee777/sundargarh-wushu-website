import React from "react";
import { Icon } from "../components/Icons";
import { useAsyncData } from "../hooks/useAsyncData";
import { Link } from "../router";
import { DEFAULT_NOT_FOUND_COPY, getNotFoundContent } from "../services/contentService";

export const NotFoundPage: React.FC = () => {
  const { data } = useAsyncData(getNotFoundContent);
  const copy = data ?? DEFAULT_NOT_FOUND_COPY;

  return (
    <section className="pt-36 pb-20 md:pt-44 md:pb-24 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-2xl">
        <div className="sdwa-card relative overflow-hidden p-8 sm:p-12 text-center space-y-6">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-8 top-0 h-[2px] rounded-full sdwa-accent-rule"
          />

          <div className="mx-auto icon-box-lg">
            <Icon name="map" size={32} />
          </div>

          <div className="space-y-2">
            <div className="section-kicker justify-center">
              <span>{copy.kicker}</span>
            </div>
            <h1 className="display-heading text-4xl sm:text-5xl text-[var(--text-main)]">
              {copy.headingPrefix} <em>{copy.headingAccent}</em>
            </h1>
            <p className="mt-3 text-sm sm:text-base text-[var(--muted)] leading-relaxed max-w-lg mx-auto">
              {copy.description}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link to="/" className="btn-primary">
              <Icon name="chevronLeft" size={16} />
              <span>{copy.homeCtaLabel}</span>
            </Link>
            <Link to="/dojos" className="btn-ghost">
              <span>{copy.dojosCtaLabel}</span>
            </Link>
            <Link to="/contact" className="btn-mini">
              <span>{copy.contactCtaLabel}</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};
