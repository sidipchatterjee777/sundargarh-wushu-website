import React from "react";
import type { MemberItem } from "../services/contentService";
import {
  CommitteeMemberCard,
  TierHeadingPill,
  mapMemberToTreeCard,
  type TreeCardData,
} from "./ExecutiveTreeCard";

interface ExecutiveCommitteeTreeProps {
  members: MemberItem[];
}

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

  const presidentCard = president ? mapMemberToTreeCard(president, "president") : null;

  const seniorCards: TreeCardData[] = vicePresident
    ? [
        mapMemberToTreeCard(vicePresident, "senior", {
          id: `${vicePresident.id}-1`,
          role: "Vice President I",
        }),
        mapMemberToTreeCard(vicePresident, "senior", {
          id: `${vicePresident.id}-2`,
          role: "Vice President II",
        }),
      ]
    : [];

  const adminCards = {
    treasurer: treasurer ? mapMemberToTreeCard(treasurer, "admin") : null,
    generalSecretary: generalSecretary ? mapMemberToTreeCard(generalSecretary, "admin") : null,
    jointSecretary: jointSecretary ? mapMemberToTreeCard(jointSecretary, "admin") : null,
  };

  const executiveSlotCards: TreeCardData[] = [
    ...(committeeGroup
      ? [1, 2, 3, 4].map((slot) =>
          mapMemberToTreeCard(committeeGroup, "member", {
            id: `${committeeGroup.id}-${slot}`,
            role: `Executive Member ${slot} of 4`,
          }),
        )
      : []),
    ...extraMembers.map((member) => mapMemberToTreeCard(member, "member")),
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
                <div key={card.id} className="relative md:px-6 lg:px-10 flex flex-col items-center">
                  <div aria-hidden="true" className="hidden md:block sdwa-org-vstem h-8 -mt-8" />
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
              <div className="relative md:px-3 lg:px-4 flex flex-col items-center order-2 md:order-1">
                {adminCards.treasurer && (
                  <>
                    <div aria-hidden="true" className="hidden md:block sdwa-org-vstem h-8 -mt-8" />
                    <span
                      aria-hidden="true"
                      className="hidden md:block sdwa-org-node relative -mt-1.5 -mb-1.5 z-20"
                    />
                    <CommitteeMemberCard card={adminCards.treasurer} />
                  </>
                )}
              </div>

              <div className="relative md:px-3 lg:px-4 flex flex-col items-center order-1 md:order-2">
                {adminCards.generalSecretary && (
                  <>
                    <div aria-hidden="true" className="hidden md:block sdwa-org-vstem h-8 -mt-8" />
                    <span
                      aria-hidden="true"
                      className="hidden md:block sdwa-org-node relative -mt-1.5 -mb-1.5 z-20"
                    />
                    <div className="relative w-full h-full flex">
                      <CommitteeMemberCard card={adminCards.generalSecretary} />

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

      {/* LEVEL 4 – EXECUTIVE COMMITTEE */}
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
            {executiveSlotCards.length === 4 && (
              <div
                aria-hidden="true"
                className="hidden lg:block sdwa-org-hbar absolute top-0 left-[12.5%] right-[12.5%]"
              />
            )}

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
                  <div aria-hidden="true" className="hidden lg:block sdwa-org-vstem h-8 -mt-8" />
                  <span
                    aria-hidden="true"
                    className="hidden lg:block sdwa-org-node relative -mt-1.5 -mb-1.5 z-20"
                  />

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
