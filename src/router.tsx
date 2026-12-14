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
  },
  {
    path: "/about",
    label: "About Us",
    shortLabel: "About",
    title: "About Us · Sundargarh District Wushu Association",
  },
  {
    path: "/dojos",
    label: "Explore Dojos",
    shortLabel: "Dojos",
    title: "Explore Dojos · Sundargarh District Wushu Association",
  },
  {
    path: "/events",
    label: "Events & Trials",
    shortLabel: "Events",
    title: "Events & Trials · Sundargarh District Wushu Association",
  },
  {
    path: "/gallery",
    label: "Gallery",
    shortLabel: "Gallery",
    title: "Gallery · Sundargarh District Wushu Association",
  },
  {
    path: "/achievements",
    label: "Achievements",
    shortLabel: "Achievements",
    title: "Achievements · Sundargarh District Wushu Association",
  },
  {
    path: "/news",
    label: "News",
    shortLabel: "News",
    title: "News & Circulars · Sundargarh District Wushu Association",
  },
  {
    path: "/faqs",
    label: "FAQs",
    shortLabel: "FAQs",
    title: "FAQs · Sundargarh District Wushu Association",
  },
  {
    path: "/contact",
    label: "Contact Us",
    shortLabel: "Contact",
    title: "Contact Us · Sundargarh District Wushu Association",
  },
];

const INTERNAL_ROUTE_TITLES: Record<InternalRoute, string> = {
  "/login": "Staff Sign-In · Sundargarh District Wushu Association",
  "/admin": "Admin Portal · Sundargarh District Wushu Association",
};

const NOT_FOUND_TITLE = "Page Not Found · Sundargarh District Wushu Association";

const VALID_ROUTES = new Set<string>([
  ...NAV_ITEMS.map((item) => item.path),
  ...Object.keys(INTERNAL_ROUTE_TITLES),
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
    const internalTitle =
      locationState.pathname in INTERNAL_ROUTE_TITLES
        ? INTERNAL_ROUTE_TITLES[locationState.pathname as InternalRoute]
        : undefined;
    const isKnownRoute = VALID_ROUTES.has(locationState.pathname);
    document.title =
      current?.title ??
      internalTitle ??
      (isKnownRoute ? "Sundargarh District Wushu Association" : NOT_FOUND_TITLE);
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
