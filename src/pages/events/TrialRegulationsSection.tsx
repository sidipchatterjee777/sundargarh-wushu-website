import React from "react";
import { Icon } from "../../components/Icons";
import { VerifyBadge } from "../../components/VerifyBadge";
import type {
  SandaWeightClass,
  TaoluEventGroup,
  TrialDocumentItem,
} from "../../services/contentService";

export type TrialTab = "taolu" | "sanda" | "docs";

interface TrialRegulationsSectionProps {
  activeTab: TrialTab;
  onChangeTab: (tab: TrialTab) => void;
  visibleTaoluEvents: TaoluEventGroup[];
  visibleSandaClasses: SandaWeightClass[];
  visibleTrialDocs: TrialDocumentItem[];
}

export const TrialRegulationsSection: React.FC<TrialRegulationsSectionProps> = ({
  activeTab,
  onChangeTab,
  visibleTaoluEvents,
  visibleSandaClasses,
  visibleTrialDocs,
}) => (
  <div className="sdwa-card p-6 sm:p-8">
    <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6 pb-6 border-b border-[var(--line)]">
      <div>
        <div className="section-kicker mb-2">
          <span>Sub-Event Divisions &amp; Compliance</span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
          Trial Sub-Events &amp; Documentation
        </h2>
      </div>

      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Sub-event tabs">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "taolu"}
          onClick={() => onChangeTab("taolu")}
          className={`filter-pill${activeTab === "taolu" ? " active" : ""}`}
        >
          Taolu (Forms &amp; Weapons)
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "sanda"}
          onClick={() => onChangeTab("sanda")}
          className={`filter-pill${activeTab === "sanda" ? " active" : ""}`}
        >
          Sanda (Combat &amp; Weights)
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "docs"}
          onClick={() => onChangeTab("docs")}
          className={`filter-pill${activeTab === "docs" ? " active" : ""}`}
        >
          Weigh-In, Medical &amp; Waivers
        </button>
      </div>
    </div>

    {activeTab === "taolu" && (
      <div
        role="tabpanel"
        aria-label="Taolu events"
        className="grid grid-cols-1 md:grid-cols-2 gap-5"
      >
        {visibleTaoluEvents.map((group) => (
          <article key={group.id} className="sdwa-subcard p-5 space-y-3">
            <div className="flex items-center gap-3">
              <div className="icon-box-sm">
                <Icon name="spark" size={24} />
              </div>
              <h3 className="text-lg font-extrabold">{group.category}</h3>
            </div>
            <ul className="space-y-1.5 text-sm font-semibold">
              {group.events.map((ev) => (
                <li key={ev} className="flex items-center gap-2">
                  <Icon name="check" size={15} className="text-[var(--gold-text)] shrink-0" />
                  <span>{ev}</span>
                </li>
              ))}
            </ul>
            <p className="text-xs text-[var(--muted)] leading-relaxed pt-2 border-t border-[var(--line)]">
              {group.notes}
            </p>
          </article>
        ))}
      </div>
    )}

    {activeTab === "sanda" && (
      <div role="tabpanel" aria-label="Sanda weight categories" className="space-y-4">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {visibleSandaClasses.map((tier) => (
            <article key={tier.id} className="sdwa-subcard p-5 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center gap-3 mb-3">
                  <div className="icon-box-sm">
                    <Icon name="shield" size={24} />
                  </div>
                  <h3 className="text-lg font-extrabold">{tier.division}</h3>
                </div>
                <span className="block text-[11px] font-extrabold uppercase tracking-wider text-[var(--gold-text)] mb-1">
                  Standard Weight Classes
                </span>
                <p className="text-sm font-bold leading-relaxed">{tier.weights}</p>
              </div>
              <p className="text-xs text-[var(--muted)] leading-relaxed pt-3 border-t border-[var(--line)]">
                <strong className="text-[var(--text-main)]">Equipment &amp; Format:</strong>{" "}
                {tier.gear}
              </p>
            </article>
          ))}
        </div>
        <p className="text-xs text-[var(--muted)] flex items-center gap-2">
          <VerifyBadge />
          <span>
            Final weight-class brackets follow the WAO / WAI competition circular published for the
            current season.
          </span>
        </p>
      </div>
    )}

    {activeTab === "docs" && (
      <div
        role="tabpanel"
        aria-label="Weigh-in and medical documents"
        className="grid grid-cols-1 md:grid-cols-2 gap-5"
      >
        {visibleTrialDocs.map((doc) => (
          <article key={doc.id} className="sdwa-subcard p-5 flex items-start gap-4">
            <div className="icon-box-sm">
              <Icon name="fileText" size={24} />
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <h3 className="text-base font-extrabold">{doc.title}</h3>
                {doc.mandatory && (
                  <span className="rounded-full bg-[var(--gold)]/15 border border-[var(--gold)]/35 px-2 py-0.5 text-[10px] font-extrabold text-[var(--gold-text)] uppercase">
                    Mandatory
                  </span>
                )}
              </div>
              <p className="text-xs sm:text-sm text-[var(--muted)] leading-relaxed">{doc.detail}</p>
            </div>
          </article>
        ))}
      </div>
    )}
  </div>
);
