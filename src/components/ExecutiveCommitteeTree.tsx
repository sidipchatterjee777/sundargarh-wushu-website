import React from "react";
import type { MemberItem } from "../data/sdwaData";
import { Icon } from "./Icons";
import { VerifyBadge } from "./VerifyBadge";
import { WebpImage } from "./WebpImage";

interface ExecutiveCommitteeTreeProps {
  members: MemberItem[];
}

interface TreeCardData {
  id: string;
  role: string;
  name: string;
  verified: boolean;
  note?: string;
  reportsTo?: string;
  image?: string;
  tierAccent?: "president" | "senior" | "admin" | "member";
}

const CommitteeMemberCard: React.FC<{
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
      {/* Subtle martial arts top accent bar */}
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
          Reports to:{" "}
          <span className="text-[var(--gold-text)] font-bold">{card.reportsTo}</span>
        </div>
      )}
    </article>
  );
};

const TierHeadingPill: React.FC<{ level: string; label: string }> = ({ level, label }) => (
  <div className="sdwa-org-tier-pill inline-flex items-center gap-2 rounded-full border border-[var(--gold)]/40 px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-[0.14em] shadow-sm">
    <span className="sdwa-org-tier-level">{level}</span>
    <span aria-hidden="true" className="w-1 h-1 rounded-full bg-[var(--gold)]" />
    <span className="text-[var(--gold-text)]">{label}</span>
  </div>
);

export const ExecutiveCommitteeTree: React.FC<ExecutiveCommitteeTreeProps> = ({ members }) => {
  const byId = new Map(members.map((member) => [member.id, member]));

  const president = byId.get("exec-president");
  const vicePresident = byId.get("exec-vice-president");
  const generalSecretary = byId.get("exec-general-secretary");
  const treasurer = byId.get("exec-treasurer");
  const jointSecretary = byId.get("exec-joint-secretary");
  const committeeGroup = byId.get("exec-committee-members");

  const knownIds = new Set([
    "exec-president",
    "exec-vice-president",
    "exec-general-secretary",
    "exec-treasurer",
    "exec-joint-secretary",
    "exec-committee-members",
  ]);
  const extraMembers = members.filter((m) => !knownIds.has(m.id));

  const presidentCard: TreeCardData | null = president
    ? {
        id: president.id,
        role: president.role,
        name: president.name,
        verified: president.verified,
        note: president.note,
        reportsTo: president.reportsTo,
        image: president.image,
        tierAccent: "president",
      }
    : null;

  const seniorCards: TreeCardData[] = vicePresident
    ? [
        {
          id: `${vicePresident.id}-1`,
          role: "Vice President I",
          name: vicePresident.name,
          verified: vicePresident.verified,
          note: vicePresident.note,
          reportsTo: vicePresident.reportsTo,
          image: vicePresident.image,
          tierAccent: "senior",
        },
        {
          id: `${vicePresident.id}-2`,
          role: "Vice President II",
          name: vicePresident.name,
          verified: vicePresident.verified,
          note: vicePresident.note,
          reportsTo: vicePresident.reportsTo,
          image: vicePresident.image,
          tierAccent: "senior",
        },
      ]
    : [];

  const adminCards = {
    treasurer: treasurer
      ? {
          id: treasurer.id,
          role: treasurer.role,
          name: treasurer.name,
          verified: treasurer.verified,
          note: treasurer.note,
          reportsTo: treasurer.reportsTo,
          image: treasurer.image,
          tierAccent: "admin" as const,
        }
      : null,
    generalSecretary: generalSecretary
      ? {
          id: generalSecretary.id,
          role: generalSecretary.role,
          name: generalSecretary.name,
          verified: generalSecretary.verified,
          note: generalSecretary.note,
          reportsTo: generalSecretary.reportsTo,
          image: generalSecretary.image,
          tierAccent: "admin" as const,
        }
      : null,
    jointSecretary: jointSecretary
      ? {
          id: jointSecretary.id,
          role: jointSecretary.role,
          name: jointSecretary.name,
          verified: jointSecretary.verified,
          note: jointSecretary.note,
          reportsTo: jointSecretary.reportsTo,
          image: jointSecretary.image,
          tierAccent: "admin" as const,
        }
      : null,
  };

  const executiveSlotCards: TreeCardData[] = [
    ...(committeeGroup
      ? [1, 2, 3, 4].map((slot) => ({
          id: `${committeeGroup.id}-${slot}`,
          role: `Executive Member ${slot} of 4`,
          name: committeeGroup.name,
          verified: committeeGroup.verified,
          note: committeeGroup.note,
          reportsTo: committeeGroup.reportsTo,
          image: committeeGroup.image,
          tierAccent: "member" as const,
        }))
      : []),
    ...extraMembers.map((member) => ({
      id: member.id,
      role: member.role,
      name: member.name,
      verified: member.verified,
      note: member.note,
      reportsTo: member.reportsTo,
      image: member.image,
      tierAccent: "member" as const,
    })),
  ];

  const hasAdminTier = Boolean(
    adminCards.treasurer || adminCards.generalSecretary || adminCards.jointSecretary,
  );
  const hasSeniorTier = seniorCards.length > 0;
  const hasExecutiveTier = executiveSlotCards.length > 0;

  return (
    <div
      className="sdwa-org-tree relative w-full"
      role="region"
      aria-label="Sundargarh District Wushu Association Executive Committee hierarchy"
    >
      {/* LEVEL 1 – DISTRICT LEADERSHIP */}
      {presidentCard && (
        <div className="flex flex-col items-center">
          <div className="mb-3">
            <TierHeadingPill level="Level 1" label="District Leadership" />
          </div>

          <div className="w-full max-w-lg relative">
            <CommitteeMemberCard card={presidentCard} />
            {(hasSeniorTier || hasAdminTier || hasExecutiveTier) && (
              <span
                aria-hidden="true"
                className="sdwa-org-node absolute -bottom-1.5 left-1/2 -translate-x-1/2 z-20"
              />
            )}
          </div>

          {(hasSeniorTier || hasAdminTier || hasExecutiveTier) && (
            <div aria-hidden="true" className="sdwa-org-vstem h-5 sm:h-6" />
          )}
        </div>
      )}

      {/* LEVEL 2 – SENIOR LEADERSHIP (VICE PRESIDENT I & II) */}
      {hasSeniorTier && (
        <div className="relative mx-auto max-w-5xl">
          <div className="flex flex-col items-center">
            <TierHeadingPill level="Level 2" label="Senior Leadership" />
            <div aria-hidden="true" className="hidden md:block sdwa-org-vstem h-4" />
            <div aria-hidden="true" className="md:hidden sdwa-org-vstem h-3" />
          </div>

          {/* Bus starts at top-0; grid starts at pt-8 (32px) so h-8 -mt-8 stems meet top-0 cleanly */}
          <div className="relative md:pt-8">
            {seniorCards.length === 2 && (
              <div
                aria-hidden="true"
                className="hidden md:block sdwa-org-hbar absolute top-0 left-1/4 right-1/4"
              />
            )}

            {(hasAdminTier || hasExecutiveTier) && (
              <div
                aria-hidden="true"
                className="hidden md:block sdwa-org-vstem absolute top-0 bottom-0 left-1/2 -translate-x-1/2"
              />
            )}

            <span
              aria-hidden="true"
              className="hidden md:block sdwa-org-node absolute -top-1 left-1/2 -translate-x-1/2 z-20"
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-0 items-stretch">
              {seniorCards.map((card) => (
                <div
                  key={card.id}
                  className="relative md:px-6 lg:px-10 flex flex-col items-center"
                >
                  <div
                    aria-hidden="true"
                    className="hidden md:block sdwa-org-vstem h-8 -mt-8"
                  />
                  <span
                    aria-hidden="true"
                    className="hidden md:block sdwa-org-node relative -mt-1.5 -mb-1.5 z-20"
                  />
                  <CommitteeMemberCard card={card} />
                </div>
              ))}
            </div>
          </div>

          {(hasAdminTier || hasExecutiveTier) && (
            <div className="flex justify-center">
              <div aria-hidden="true" className="sdwa-org-vstem h-5 md:h-6" />
            </div>
          )}
        </div>
      )}

      {/* LEVEL 3 – ADMINISTRATION (TREASURER · GENERAL SECRETARY · JOINT SECRETARY) */}
      {hasAdminTier && (
        <div className="relative mx-auto max-w-7xl">
          <div className="flex flex-col items-center">
            <TierHeadingPill level="Level 3" label="Administration" />
            <div aria-hidden="true" className="hidden md:block sdwa-org-vstem h-4" />
            <div aria-hidden="true" className="md:hidden sdwa-org-vstem h-3" />
          </div>

          <div className="relative md:pt-8">
            {/* Bus connects Treasurer (16.6667%) and General Secretary (50%) directly to District President spine */}
            {adminCards.treasurer && adminCards.generalSecretary && (
              <div
                aria-hidden="true"
                className="hidden md:block sdwa-org-hbar absolute top-0 left-[16.6667%] right-1/2"
              />
            )}

            <span
              aria-hidden="true"
              className="hidden md:block sdwa-org-node absolute -top-1 left-1/2 -translate-x-1/2 z-20"
            />

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-0 items-stretch">
              {/* Column 1: Treasurer (Reports to District President) */}
              <div className="relative md:px-3 lg:px-4 flex flex-col items-center order-2 md:order-1">
                {adminCards.treasurer && (
                  <>
                    <div
                      aria-hidden="true"
                      className="hidden md:block sdwa-org-vstem h-8 -mt-8"
                    />
                    <span
                      aria-hidden="true"
                      className="hidden md:block sdwa-org-node relative -mt-1.5 -mb-1.5 z-20"
                    />
                    <CommitteeMemberCard card={adminCards.treasurer} />
                  </>
                )}
              </div>

              {/* Column 2: General Secretary (Reports to District President; supervises Joint Secretary & Executive Members) */}
              <div className="relative md:px-3 lg:px-4 flex flex-col items-center order-1 md:order-2">
                {adminCards.generalSecretary && (
                  <>
                    <div
                      aria-hidden="true"
                      className="hidden md:block sdwa-org-vstem h-8 -mt-8"
                    />
                    <span
                      aria-hidden="true"
                      className="hidden md:block sdwa-org-node relative -mt-1.5 -mb-1.5 z-20"
                    />
                    <div className="relative w-full h-full flex">
                      <CommitteeMemberCard card={adminCards.generalSecretary} />

                      {/* Direct horizontal branch from General Secretary -> Joint Secretary */}
                      {adminCards.jointSecretary && (
                        <div
                          aria-hidden="true"
                          className="hidden md:flex items-center absolute top-1/2 -translate-y-1/2 left-[calc(100%-5px)] w-[calc(1.5rem+10px)] lg:w-[calc(2rem+10px)] z-20 pointer-events-none"
                        >
                          <span className="sdwa-org-node shrink-0" />
                          <span className="sdwa-org-hbar flex-1" />
                          <span className="sdwa-org-node shrink-0" />
                        </div>
                      )}
                    </div>
                  </>
                )}
              </div>

              {/* Column 3: Joint Secretary (Reports to General Secretary) */}
              <div className="relative md:px-3 lg:px-4 flex flex-col items-center order-3">
                {adminCards.jointSecretary && (
                  <>
                    <div
                      aria-hidden="true"
                      className="md:hidden flex flex-col items-center -mt-2 mb-1"
                    >
                      <div className="sdwa-org-vstem h-4" />
                    </div>
                    <CommitteeMemberCard card={adminCards.jointSecretary} />
                  </>
                )}
              </div>
            </div>
          </div>

          {hasExecutiveTier && (
            <div className="flex justify-center">
              <div aria-hidden="true" className="sdwa-org-vstem h-5 md:h-6" />
            </div>
          )}
        </div>
      )}

      {/* LEVEL 4 – EXECUTIVE COMMITTEE (4 DISTRIBUTED EXECUTIVE MEMBER SEATS) */}
      {hasExecutiveTier && (
        <div className="relative mx-auto max-w-7xl">
          <div className="flex flex-col items-center">
            <TierHeadingPill
              level="Level 4"
              label={committeeGroup ? committeeGroup.role : "Executive Committee"}
            />
            <div aria-hidden="true" className="hidden md:block sdwa-org-vstem h-4" />
            <div aria-hidden="true" className="md:hidden sdwa-org-vstem h-3" />
          </div>

          <div className="relative md:pt-8">
            {/* Desktop (4-column) horizontal distribution bus spanning 12.5% -> 87.5% */}
            {executiveSlotCards.length === 4 && (
              <div
                aria-hidden="true"
                className="hidden lg:block sdwa-org-hbar absolute top-0 left-[12.5%] right-[12.5%]"
              />
            )}

            {/* Tablet (2-column) horizontal distribution bus spanning 25% -> 75% */}
            <div
              aria-hidden="true"
              className="hidden md:block lg:hidden sdwa-org-hbar absolute top-0 left-1/4 right-1/4"
            />

            <span
              aria-hidden="true"
              className="hidden md:block sdwa-org-node absolute -top-1 left-1/2 -translate-x-1/2 z-20"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-y-5 md:gap-x-0 lg:gap-0 items-stretch">
              {executiveSlotCards.map((card, index) => (
                <div
                  key={card.id}
                  className="relative md:px-2.5 lg:px-3 flex flex-col items-center"
                >
                  {/* Desktop 4-col vertical drop stems */}
                  <div
                    aria-hidden="true"
                    className="hidden lg:block sdwa-org-vstem h-8 -mt-8"
                  />
                  <span
                    aria-hidden="true"
                    className="hidden lg:block sdwa-org-node relative -mt-1.5 -mb-1.5 z-20"
                  />

                  {/* Tablet 2-col vertical drop stems for top pair */}
                  {index < 2 && (
                    <>
                      <div
                        aria-hidden="true"
                        className="hidden md:block lg:hidden sdwa-org-vstem h-8 -mt-8"
                      />
                      <span
                        aria-hidden="true"
                        className="hidden md:block lg:hidden sdwa-org-node relative -mt-1.5 -mb-1.5 z-20"
                      />
                    </>
                  )}

                  <CommitteeMemberCard card={card} />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ExecutiveCommitteeTree;
