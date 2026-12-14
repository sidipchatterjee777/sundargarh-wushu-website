import React from "react";
import { Link, NAV_ITEMS } from "../router";
import type { ShellContentData } from "../services/contentService";
import { Icon } from "./Icons";
import { VerifyBadge } from "./VerifyBadge";

interface SiteFooterProps {
  pathname: string;
  shellData: ShellContentData | null;
  hasSignedInUser: boolean;
}

export const SiteFooter: React.FC<SiteFooterProps> = ({ pathname, shellData, hasSignedInUser }) => (
  <footer className="sdwa-footer">
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14">
      <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12">
        <div className="lg:col-span-4 space-y-4">
          <Link to="/" className="footer-brand">
            {shellData?.emblem && (
              <span className="brand-mark">
                <img src={shellData.emblem} alt={shellData.footerInfo.brandEmblemAlt} />
              </span>
            )}
            <div>
              <strong className="text-white">
                {shellData?.footerInfo.brandTitle ?? "Sundargarh District"}
              </strong>
              <small>{shellData?.footerInfo.brandSubtitle ?? "Wushu Association"}</small>
            </div>
          </Link>
          <p className="text-sm text-[var(--on-dark-muted)] leading-relaxed max-w-sm">
            {shellData?.footerInfo.description ?? ""}
          </p>
          <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[var(--gold)]">
            {shellData?.footerInfo.motto ?? ""}
          </p>
        </div>

        <div className="lg:col-span-4">
          <h3 className="text-xs font-extrabold uppercase tracking-[0.16em] text-[var(--gold)] mb-4">
            {shellData?.footerInfo.exploreHeading ?? "Explore SDWA"}
          </h3>
          <div className="grid grid-cols-2 gap-y-2.5 gap-x-4 text-sm font-semibold text-[var(--on-dark-soft)]">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`hover:text-[var(--gold)] transition-colors ${
                  pathname === item.path ? "text-[var(--gold)]" : ""
                }`}
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>

        <div className="lg:col-span-4 space-y-4">
          <h3 className="text-xs font-extrabold uppercase tracking-[0.16em] text-[var(--gold)]">
            {shellData?.footerInfo.governanceHeading ?? "Governance & Verification"}
          </h3>
          <div className="rounded-2xl border border-white/15 bg-white/5 p-4 space-y-2 text-xs text-[var(--on-dark-soft)]">
            <div className="flex items-center justify-between gap-2">
              <strong className="text-white">
                {shellData?.footerInfo.secretariatTitle ?? "District Secretariat (Rourkela)"}
              </strong>
              <VerifyBadge />
            </div>
            <p className="text-[var(--on-dark-muted)]">
              {shellData?.footerInfo.secretariatNote ?? ""}
            </p>
            {shellData && (
              <p className="pt-1 border-t border-white/10">
                <strong className="text-white">{shellData.footerInfo.waoOfficeLabel}</strong>{" "}
                {[
                  shellData.contactDetails.waoAddress,
                  shellData.contactDetails.waoPhones[0]?.display,
                  shellData.contactDetails.waoEmail,
                  !shellData.contactDetails.waoPhones.length && !shellData.contactDetails.waoEmail
                    ? "Contact details coming soon"
                    : "",
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
            )}
            <div className="pt-2 border-t border-white/10 flex items-center justify-between gap-2">
              <span className="text-[var(--on-dark-muted)]">ERP Governance Desk</span>
              <Link
                to={hasSignedInUser ? "/admin" : "/login"}
                className="inline-flex items-center gap-1.5 font-extrabold text-[var(--gold)] hover:underline"
              >
                <Icon name="shield" size={13} />
                <span>{hasSignedInUser ? "Admin Portal" : "Staff Sign-In"}</span>
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-12 pt-6 border-t border-white/15 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs uppercase tracking-[0.1em] text-[var(--on-dark-subtle)]">
        <span>{shellData?.footerInfo.affiliationsLine ?? ""}</span>
        <span>{shellData?.footerInfo.locationLine ?? ""}</span>
      </div>
      <div className="mt-3 text-[11px] text-[var(--on-dark-faint)]">
        © {new Date().getFullYear()} {shellData?.footerInfo.disclaimerText ?? ""}
      </div>
    </div>
  </footer>
);
