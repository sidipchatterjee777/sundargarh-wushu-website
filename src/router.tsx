import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

export type PublicRoute =
  | "/"
  | "/about"
  | "/dojos"
  | "/events"
  | "/gallery"
  | "/achievements"
  | "/news"
  | "/faqs"
  | "/contact";

export type InternalRoute = "/login" | "/admin";

export type AppRoute = PublicRoute | InternalRoute;

export interface NavItem {
  path: PublicRoute;
  label: string;
  shortLabel: string;
  title: string;
  description: string;
}

/**
 * Platform Admin Only (`navbar.view`, `navbar.edit` / `look.edit`).
 * Navigation structure, route paths, and top-level labels remain locked here
 * so Association Admins cannot alter site routes or primary navbar taxonomy.
 */
export const NAV_ITEMS: readonly NavItem[] = [
  {
    path: "/",
    label: "Home",
    shortLabel: "Home",
    title: "Sundargarh District Wushu Association (SDWA)",
    description:
      "Official Sundargarh District Wushu Association (SDWA) portal: Taolu & Sanda disciplines, Rourkela & block dojos, district selection trials, and National Games podium honours.",
  },
  {
    path: "/about",
    label: "About Us",
    shortLabel: "About",
    title: "About Us · Sundargarh District Wushu Association",
    description:
      "Learn about SDWA governance under the Wushu Association of Odisha (WAO), our executive committee structure, coaching faculty, and national WAI athlete pathways.",
  },
  {
    path: "/dojos",
    label: "Explore Dojos",
    shortLabel: "Dojos",
    title: "Explore Dojos · Sundargarh District Wushu Association",
    description:
      "Browse Sundargarh District Wushu training hubs and affiliated dojos across Rourkela, Rajgangpur, Panposh, and Talasara with discipline schedules.",
  },
  {
    path: "/events",
    label: "Events & Trials",
    shortLabel: "Events",
    title: "Events & Trials · Sundargarh District Wushu Association",
    description:
      "View upcoming Sundargarh District Wushu Selection Trials, district and state event calendar dates, Taolu forms, Sanda weight categories, and mandatory trial documents.",
  },
  {
    path: "/gallery",
    label: "Gallery",
    shortLabel: "Gallery",
    title: "Gallery · Sundargarh District Wushu Association",
    description:
      "Browse championship photo albums from the 38th National Games, 30th Odisha State Wushu Championship in Rourkela, and Sundargarh coaching camps.",
  },
  {
    path: "/achievements",
    label: "Achievements",
    shortLabel: "Achievements",
    title: "Achievements · Sundargarh District Wushu Association",
    description:
      "Explore Sundargarh District Wushu medal tallies and athlete honours across the National Games, National Wushu Championships, and Odisha State meets.",
  },
  {
    path: "/news",
    label: "News",
    shortLabel: "News",
    title: "News & Circulars · Sundargarh District Wushu Association",
    description:
      "Read official Sundargarh District Wushu circulars, selection trial notifications, championship updates, and athlete medal reports.",
  },
  {
    path: "/faqs",
    label: "FAQs",
    shortLabel: "FAQs",
    title: "FAQs · Sundargarh District Wushu Association",
    description:
      "Find answers to frequently asked questions about Wushu age categories, weigh-in requirements, Taolu & Sanda eligibility, and district dojo admissions.",
  },
  {
    path: "/contact",
    label: "Contact Us",
    shortLabel: "Contact",
    title: "Contact Us · Sundargarh District Wushu Association",
    description:
      "Submit enquiries to the Sundargarh District Wushu Association Secretariat, select your training locality, and view Rourkela and district hub map pins.",
  },
];

const INTERNAL_ROUTE_META: Record<InternalRoute, { title: string; description: string }> = {
  "/login": {
    title: "Staff Sign-In · Sundargarh District Wushu Association",
    description: "Authorized SDWA office-bearer and coordinator sign-in portal.",
  },
  "/admin": {
    title: "Admin Portal · Sundargarh District Wushu Association",
    description: "Role-based SDWA administration and governance workspace.",
  },
};

const NOT_FOUND_META = {
  title: "Page Not Found · Sundargarh District Wushu Association",
  description: "The requested Sundargarh District Wushu Association page could not be found.",
};

const VALID_ROUTES = new Set<string>([
  ...NAV_ITEMS.map((item) => item.path),
  ...Object.keys(INTERNAL_ROUTE_META),
]);

const getBasePath = (): string => {
  const base = import.meta.env.BASE_URL || "/";
  if (base === "/") return "";
  return base.endsWith("/") ? base.slice(0, -1) : base;
};

export const normalizeRoutePath = (rawPathname: string): string => {
  const base = getBasePath();
  let path = rawPathname;
  if (base && path.startsWith(base)) {
    path = path.slice(base.length) || "/";
  }
  if (path.length > 1 && path.endsWith("/")) {
    path = path.slice(0, -1);
  }
  return path || "/";
};

interface RouterContextValue {
  pathname: string;
  search: string;
  searchParams: URLSearchParams;
  navigate: (to: string) => void;
  buildHref: (to: string) => string;
}

const RouterContext = createContext<RouterContextValue | null>(null);

export const RouterProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [locationState, setLocationState] = useState(() => ({
    pathname: normalizeRoutePath(window.location.pathname),
    search: window.location.search,
  }));

  useEffect(() => {
    const handlePopState = () => {
      setLocationState({
        pathname: normalizeRoutePath(window.location.pathname),
        search: window.location.search,
      });
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  useEffect(() => {
    const current = NAV_ITEMS.find((item) => item.path === locationState.pathname);
    const internalMeta =
      locationState.pathname in INTERNAL_ROUTE_META
        ? INTERNAL_ROUTE_META[locationState.pathname as InternalRoute]
        : undefined;
    const isKnownRoute = VALID_ROUTES.has(locationState.pathname);

    const nextTitle =
      current?.title ??
      internalMeta?.title ??
      (isKnownRoute ? "Sundargarh District Wushu Association" : NOT_FOUND_META.title);
    const nextDescription =
      current?.description ??
      internalMeta?.description ??
      (isKnownRoute ? NAV_ITEMS[0].description : NOT_FOUND_META.description);

    document.title = nextTitle;

    let metaTag = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    if (!metaTag) {
      metaTag = document.createElement("meta");
      metaTag.name = "description";
      document.head.appendChild(metaTag);
    }
    metaTag.content = nextDescription;
  }, [locationState.pathname]);

  const buildHref = useCallback((to: string) => {
    const base = getBasePath();
    if (!to.startsWith("/")) return `${base}/${to}`;
    return `${base}${to}`;
  }, []);

  const navigate = useCallback((to: string) => {
    const [rawPath, rawSearch] = to.split("?");
    const nextPath = normalizeRoutePath(rawPath || "/");
    const nextSearch = rawSearch ? `?${rawSearch}` : "";
    const targetUrl = `${getBasePath()}${nextPath}${nextSearch}`;

    if (window.location.pathname + window.location.search !== targetUrl) {
      window.history.pushState(null, "", targetUrl);
    }

    setLocationState({
      pathname: nextPath,
      search: nextSearch,
    });
    window.scrollTo({ top: 0, behavior: "auto" });
  }, []);

  const searchParams = useMemo(
    () => new URLSearchParams(locationState.search),
    [locationState.search],
  );

  const value = useMemo<RouterContextValue>(
    () => ({
      pathname: locationState.pathname,
      search: locationState.search,
      searchParams,
      navigate,
      buildHref,
    }),
    [locationState.pathname, locationState.search, searchParams, navigate, buildHref],
  );

  return <RouterContext.Provider value={value}>{children}</RouterContext.Provider>;
};

export const useRouter = (): RouterContextValue => {
  const ctx = useContext(RouterContext);
  if (!ctx) {
    throw new Error("useRouter must be used inside RouterProvider");
  }
  return ctx;
};

interface LinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  to: string;
}

export const Link: React.FC<LinkProps> = ({ to, onClick, target, children, ...rest }) => {
  const { navigate, buildHref } = useRouter();

  const handleClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event);
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      target === "_blank" ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }
    event.preventDefault();
    navigate(to);
  };

  return (
    <a href={buildHref(to)} onClick={handleClick} target={target} {...rest}>
      {children}
    </a>
  );
};
