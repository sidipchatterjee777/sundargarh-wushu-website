export interface PageHeaderCopy {
  kicker: string;
  title: string;
  accentWord: string;
  description: string;
  currentPage: string;
}

export interface DojosPageCopy {
  header: PageHeaderCopy;
  loadingLabel: string;
  errorLabel: string;
  filterAriaLabel: string;
  allTabLabel: string;
  showingPrefix: string;
  centreSingular: string;
  centrePlural: string;
  branchPrefix: string;
  facultyLabel: string;
  credentialLabel: string;
  disciplinesLabel: string;
  phoneLabel: string;
  emailLabel: string;
  contactLabel: string;
  contactComingSoonLabel: string;
  locationLabel: string;
  openMapLabel: string;
  enquireLabel: string;
}

export interface EventsPageCopy {
  header: PageHeaderCopy;
  loadingLabel: string;
  errorLabel: string;
  featuredBannerDefaults: {
    kicker: string;
    noticeBadgeLabel: string;
    ctaTitle: string;
    ctaDescription: string;
    ctaLabel: string;
    secondaryCtaLabel: string;
  };
  calendar: {
    kicker: string;
    heading: string;
    previousMonthAriaLabel: string;
    nextMonthAriaLabel: string;
    scheduledOnPrefix: string;
    eventsInPrefix: string;
    showAllMonthLabel: string;
    emptyStatePrefix: string;
    emptyStateSuffix: string;
  };
  regulations: {
    kicker: string;
    heading: string;
    tabsAriaLabel: string;
    taoluTabLabel: string;
    sandaTabLabel: string;
    docsTabLabel: string;
    sandaWeightsHeading: string;
    sandaEquipmentLabel: string;
    sandaCircularNote: string;
    mandatoryBadgeLabel: string;
  };
  milestones: {
    kicker: string;
    headingPrefix: string;
    headingAccent: string;
    ctaLabel: string;
    filterAriaLabel: string;
    allTabLabel: string;
    galleryCtaLabel: string;
  };
}

export interface GalleryPageCopy {
  header: PageHeaderCopy;
  loadingLabel: string;
  errorLabel: string;
  mediaTypeAriaLabel: string;
  photoAlbumsTabLabel: string;
  videoGalleryTabLabel: string;
  categoryAriaLabel: string;
  allTabLabel: string;
  albumsHeading: string;
  albumsSubtitle: string;
  albumSingular: string;
  albumPlural: string;
  photoSingular: string;
  photoPlural: string;
  openAlbumLabel: string;
  breadcrumbAriaLabel: string;
  allAlbumsBreadcrumbLabel: string;
  backToAlbumsLabel: string;
  videos: {
    heading: string;
    subtitle: string;
    videoSingular: string;
    videoPlural: string;
    watchDetailsLabel: string;
    closeAriaLabel: string;
    openArchiveLabel: string;
    closeLabel: string;
  };
}

export interface AchievementsPageCopy {
  header: PageHeaderCopy;
  loadingLabel: string;
  errorLabel: string;
  stats: {
    nationalGamesTitle: string;
    nationalsTitle: string;
    nationalsSubtitle: string;
    stateTitle: string;
    honourSingular: string;
    honourPlural: string;
    rollOfHonourTitle: string;
    rollOfHonourSubtitle: string;
  };
  tierTally: {
    kicker: string;
    heading: string;
    showAllLabel: string;
    tierSuffix: string;
    goldLabel: string;
    silverLabel: string;
    bronzeLabel: string;
    pioneerLabel: string;
  };
  rollFilter: {
    ariaLabel: string;
    allTabLabel: string;
    showingPrefix: string;
    tierSuffix: string;
  };
  cta: {
    heading: string;
    description: string;
    primaryLabel: string;
    secondaryLabel: string;
  };
}

export interface NewsPageCopy {
  header: PageHeaderCopy;
  loadingLabel: string;
  errorLabel: string;
  filterAriaLabel: string;
  allTabLabel: string;
  countPrefix: string;
  itemSingular: string;
  itemPlural: string;
  readFullLabel: string;
  newsroomHeading: string;
  newsroomDescription: string;
  newsroomCtaLabel: string;
  modalCloseAriaLabel: string;
  modalCloseButtonLabel: string;
}

export interface FaqsPageCopy {
  header: PageHeaderCopy;
  loadingLabel: string;
  errorLabel: string;
  topicSingular: string;
  topicPlural: string;
  topicsSummarySuffix: string;
  expandAllLabel: string;
  collapseAllLabel: string;
  ctaHeading: string;
  ctaDescription: string;
  ctaPrimaryLabel: string;
  ctaSecondaryLabel: string;
}

export interface NotFoundPageCopy {
  loadingLabel: string;
  errorLabel: string;
  kicker: string;
  headingPrefix: string;
  headingAccent: string;
  description: string;
  homeCtaLabel: string;
  dojosCtaLabel: string;
  contactCtaLabel: string;
}
