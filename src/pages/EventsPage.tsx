import React, { useMemo, useState } from "react";
import { PageErrorState, PageLoadingState } from "../components/PageAsyncState";
import { PageHeader } from "../components/PageHeader";
import { useAsyncData } from "../hooks/useAsyncData";
import { useRouter } from "../router";
import { getEventsContent } from "../services/contentService";
import { EventMilestonesSection } from "./events/EventMilestonesSection";
import { EventsCalendarSection } from "./events/EventsCalendarSection";
import { FeaturedEventBanner } from "./events/FeaturedEventBanner";
import { TrialRegulationsSection, type TrialTab } from "./events/TrialRegulationsSection";

const isValidTab = (v: string | null): v is TrialTab =>
  v === "taolu" || v === "sanda" || v === "docs";

export const EventsPage: React.FC = () => {
  const { searchParams } = useRouter();
  const tabParam = searchParams.get("tab");
  const { data, isLoading, error, retry } = useAsyncData(getEventsContent);

  const [activeTab, setActiveTab] = useState<TrialTab>(isValidTab(tabParam) ? tabParam : "taolu");
  const [prevTabParam, setPrevTabParam] = useState<string | null>(tabParam);

  if (tabParam !== prevTabParam) {
    setPrevTabParam(tabParam);
    if (isValidTab(tabParam)) {
      setActiveTab(tabParam);
    }
  }

  const visibleEvents = useMemo(() => (data?.events ?? []).filter((ev) => !ev.isHidden), [data]);
  const featuredEvent = visibleEvents.find((ev) => ev.isFeatured);
  const milestoneEvents = visibleEvents.filter((ev) => !ev.isFeatured);

  const visibleTaoluEvents = (data?.taoluEvents ?? []).filter(
    (item) => !item.isHidden && (!featuredEvent || item.eventId === featuredEvent.id),
  );
  const visibleSandaClasses = (data?.sandaWeightClasses ?? []).filter(
    (item) => !item.isHidden && (!featuredEvent || item.eventId === featuredEvent.id),
  );
  const visibleTrialDocs = (data?.trialDocuments ?? []).filter(
    (item) => !item.isHidden && (!featuredEvent || item.eventId === featuredEvent.id),
  );

  if (isLoading && !data) {
    return <PageLoadingState label="Loading events and selection trials..." />;
  }
  if (error || !data) {
    return <PageErrorState message={error ?? "Unable to load events."} onRetry={retry} />;
  }

  const { pageCopy } = data;

  return (
    <div>
      <PageHeader
        kicker={pageCopy.header.kicker}
        title={pageCopy.header.title}
        accentWord={pageCopy.header.accentWord}
        description={pageCopy.header.description}
        currentPage={pageCopy.header.currentPage}
        backdropImage={data.backdropImage}
      />

      <section className="py-12 md:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
          {featuredEvent && (
            <FeaturedEventBanner
              featuredEvent={featuredEvent}
              defaults={pageCopy.featuredBannerDefaults}
            />
          )}

          <EventsCalendarSection visibleEvents={visibleEvents} copy={pageCopy.calendar} />

          <TrialRegulationsSection
            activeTab={activeTab}
            onChangeTab={setActiveTab}
            copy={pageCopy.regulations}
            visibleTaoluEvents={visibleTaoluEvents}
            visibleSandaClasses={visibleSandaClasses}
            visibleTrialDocs={visibleTrialDocs}
          />

          <EventMilestonesSection
            milestoneEvents={milestoneEvents}
            eventCategories={data.eventCategories}
            copy={pageCopy.milestones}
          />
        </div>
      </section>
    </div>
  );
};
