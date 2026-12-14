import React from "react";
import type { MemberItem } from "../services/contentService";
import { Icon } from "./Icons";
import { VerifyBadge } from "./VerifyBadge";
import { WebpImage } from "./WebpImage";

export type TierAccent = "president" | "senior" | "admin" | "member";

export interface TreeCardData {
  id: string;
  role: string;
  name: string;
  verified: boolean;
  note?: string;
  reportsTo?: string;
  image?: string;
  tierAccent: TierAccent;
}

export function mapMemberToTreeCard(
  member: MemberItem,
  tierAccent: TierAccent,
  overrides: Partial<Pick<TreeCardData, "id" | "role">> = {},
): TreeCardData {
  return {
    id: overrides.id ?? member.id,
    role: overrides.role ?? member.role,
    name: member.name,
    verified: member.verified,
    note: member.note,
    reportsTo: member.reportsTo,
    image: member.image,
    tierAccent,
  };
}

export const CommitteeMemberCard: React.FC<{
  card: TreeCardData;
  className?: string;
}> = ({ card, className = "" }) => {
  const isPresident = card.tierAccent === "president";

  return (
    <article
      className={`sdwa-card sdwa-org-card relative overflow-hidden flex flex-col justify-between gap-4 w-full h-full ${
        isPresident ? "sdwa-org-card-president p-6 sm:p-7" : "p-5 sm:p-6"
      } ${className}`.trim()}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-5 top-0 h-[2px] rounded-full"
        style={{
          background: isPresident
            ? "linear-gradient(90deg, transparent, #9d183f 15%, #ffbf2f 50%, #9d183f 85%, transparent)"
            : "linear-gradient(90deg, transparent, rgba(157, 24, 63, 0.75) 25%, rgba(255, 191, 47, 0.75) 50%, rgba(157, 24, 63, 0.75) 75%, transparent)",
        }}
      />

      <div className="space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            {card.image ? (
              <div className="w-12 h-12 rounded-xl overflow-hidden border border-[var(--gold)]/35 shrink-0">
                <WebpImage
                  src={card.image}
                  alt={card.name}
                  bleed
                  className="h-full w-full object-cover object-top"
                />
              </div>
            ) : (
              <div
                aria-hidden="true"
                className={`icon-box-sm shrink-0 ${
                  isPresident
                    ? "!border-[var(--gold)]/55 !bg-[var(--gold)]/20"
                    : "!border-[var(--gold)]/30"
                }`}
              >
                <Icon
                  name={
                    isPresident
                      ? "award"
                      : card.tierAccent === "senior"
                        ? "shield"
                        : card.tierAccent === "admin"
                          ? "fileText"
                          : "users"
                  }
                  size={20}
                />
              </div>
            )}

            <div className="min-w-0">
              <span className="block text-[11px] font-extrabold uppercase tracking-[0.14em] text-[var(--gold-text)] leading-snug break-words">
                {card.role}
              </span>
              <h3
                className={`mt-1 font-extrabold leading-snug break-words ${
                  isPresident ? "text-lg sm:text-xl" : "text-base sm:text-lg"
                }`}
              >
                {card.name}
              </h3>
            </div>
          </div>

          <div className="shrink-0">
            {card.verified ? (
              <span className="verified-pill">
                <Icon name="check" size={12} />
                Confirmed
              </span>
            ) : (
              <VerifyBadge />
            )}
          </div>
        </div>

        {card.note && (
          <p className="text-xs sm:text-sm text-[var(--muted)] leading-relaxed break-words">
            {card.note}
          </p>
        )}
      </div>

      {card.reportsTo && (
        <div className="pt-3 border-t border-[var(--line)] text-[11px] font-semibold text-[var(--muted)] leading-relaxed">
          Reports to: <span className="text-[var(--gold-text)] font-bold">{card.reportsTo}</span>
        </div>
      )}
    </article>
  );
};

export const TierHeadingPill: React.FC<{ level: string; label: string }> = ({ level, label }) => (
  <div className="sdwa-org-tier-pill inline-flex items-center gap-2 rounded-full border border-[var(--gold)]/40 px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-[0.14em] shadow-sm">
    <span className="sdwa-org-tier-level">{level}</span>
    <span aria-hidden="true" className="w-1 h-1 rounded-full bg-[var(--gold)]" />
    <span className="text-[var(--gold-text)]">{label}</span>
  </div>
);
