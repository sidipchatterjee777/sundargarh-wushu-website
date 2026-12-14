import React from "react";
import { Icon } from "../components/Icons";
import { Link } from "../router";

export const NotFoundPage: React.FC = () => (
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
            <span>404 · Route Not Found</span>
          </div>
          <h1 className="display-heading text-4xl sm:text-5xl text-[var(--text-main)]">
            Page <em>Not Found</em>
          </h1>
          <p className="mt-3 text-sm sm:text-base text-[var(--muted)] leading-relaxed max-w-lg mx-auto">
            The requested Sundargarh District Wushu Association page does not exist or has been
            moved. Return to the homepage or browse affiliated dojos and trial updates.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link to="/" className="btn-primary">
            <Icon name="chevronLeft" size={16} />
            <span>Back to Homepage</span>
          </Link>
          <Link to="/dojos" className="btn-ghost">
            <span>Explore Dojos</span>
          </Link>
          <Link to="/contact" className="btn-mini">
            <span>Contact Secretariat</span>
          </Link>
        </div>
      </div>
    </div>
  </section>
);
