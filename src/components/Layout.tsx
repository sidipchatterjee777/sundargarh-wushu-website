import React, { useEffect, useMemo, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useAsyncData } from "../hooks/useAsyncData";
import { Link, NAV_ITEMS, useRouter } from "../router";
import { getShellContent } from "../services/contentService";
import { Icon } from "./Icons";
import { VerifyBadge } from "./VerifyBadge";

interface LayoutProps {
  theme: "dark" | "light";
  onToggleTheme: () => void;
  children: React.ReactNode;
}

interface TickerEntry {
  id: string;
  tag: string;
  label: string;
  to: string;
}

export const Layout: React.FC<LayoutProps> = ({ theme, onToggleTheme, children }) => {
  const { pathname } = useRouter();
  const { user } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [shareStatus, setShareStatus] = useState("Share");
  const [tickerPaused, setTickerPaused] = useState(false);
  const [tickerDismissed, setTickerDismissed] = useState(false);
  const { data: shellData } = useAsyncData(getShellContent);

  const tickerItems = useMemo<TickerEntry[]>(() => {
    if (!shellData) return [];
    const newsItems: TickerEntry[] = shellData.newsArticles
      .filter((article) => !article.isHidden)
      .map((article) => ({
        id: `news-${article.id}`,
        tag: article.date,
        label: article.title,
        to: "/news",
      }));
    const eventItems: TickerEntry[] = shellData.events
      .filter((ev) => !ev.isHidden && ev.isFeatured)
      .map((ev) => ({
        id: `event-${ev.id}`,
        tag: ev.date,
        label: ev.title,
        to: "/events",
      }));
    const extraItems: TickerEntry[] = shellData.newsTickerConfig.extraAnnouncements.map(
      (announcement, idx) => ({
        id: `extra-${idx}`,
        tag: "Notice",
        label: announcement,
        to: "/news",
      }),
    );
    return [...eventItems, ...newsItems, ...extraItems];
  }, [shellData]);

  const showTicker =
    Boolean(shellData?.newsTickerConfig.enabled) && !tickerDismissed && tickerItems.length > 0;

  const [prevPathname, setPrevPathname] = useState(pathname);
  if (pathname !== prevPathname) {
    setPrevPathname(pathname);
    setMenuOpen(false);
  }

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  const shareWebsite = async () => {
    const shareData = {
      title: shellData?.topbarInfo.shareTitle ?? "Sundargarh District Wushu Association (SDWA)",
      text:
        shellData?.topbarInfo.shareText ??
        "Explore Wushu training dojos, selection trials, achievements, and news across Sundargarh.",
      url: window.location.href,
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
        setShareStatus("Shared");
      } else {
        await navigator.clipboard.writeText(shareData.url);
        setShareStatus("Copied");
      }
    } catch {
      setShareStatus("Share");
    }
    window.setTimeout(() => setShareStatus("Share"), 2000);
  };

  return (
    <div className="site-shell" data-theme={theme}>
      <div className="topbar-wrap">
        {showTicker && shellData && (
          <div className="news-ticker-bar" role="region" aria-label="SDWA latest bulletins">
            <span className="shrink-0 rounded-full bg-[var(--gold)] px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#041126]">
              {shellData.newsTickerConfig.badge}
            </span>

            <div className="news-ticker-viewport">
              <div className={`news-ticker-track${tickerPaused ? " is-paused" : ""}`}>
                {[0, 1].map((pass) => (
                  <div
                    key={pass}
                    aria-hidden={pass === 1 ? "true" : undefined}
                    className="inline-flex items-center gap-6"
                  >
                    {tickerItems.map((entry) => (
                      <Link
                        key={`${pass}-${entry.id}`}
                        to={entry.to}
                        tabIndex={pass === 1 ? -1 : undefined}
                        className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--text-soft)] hover:text-[var(--gold-text)] transition-colors"
                      >
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-[var(--gold-text)]">
                          [{entry.tag}]
                        </span>
                        <span>{entry.label}</span>
                      </Link>
                    ))}
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => setTickerPaused((prev) => !prev)}
                aria-pressed={tickerPaused}
                aria-label={tickerPaused ? "Resume news ticker" : "Pause news ticker"}
                title={tickerPaused ? "Resume ticker" : "Pause ticker"}
                className="rounded-full border border-[var(--line)] px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[var(--text-soft)] hover:border-[var(--gold)] hover:text-[var(--gold-text)] cursor-pointer transition-colors"
              >
                {tickerPaused ? "Play" : "Pause"}
              </button>
              <button
                type="button"
                onClick={() => setTickerDismissed(true)}
                aria-label="Dismiss news ticker"
                title="Dismiss news ticker"
                className="w-6 h-6 rounded-full border border-[var(--line)] grid place-items-center text-[var(--text-soft)] hover:border-[var(--gold)] hover:text-[var(--gold-text)] cursor-pointer transition-colors"
              >
                <Icon name="close" size={12} />
              </button>
            </div>
          </div>
        )}

        <header className="topbar">
          <Link
            className="brand"
            to="/"
            aria-label={
              shellData?.topbarInfo.brandAriaLabel ?? "Sundargarh District Wushu Association Home"
            }
          >
            {shellData?.emblem && (
              <span className="brand-mark">
                <img src={shellData.emblem} alt="SDWA Emblem" />
              </span>
            )}
            <span className="brand-copy">
              <strong>{shellData?.topbarInfo.brandTitle ?? "Sundargarh District"}</strong>
              <small>{shellData?.topbarInfo.brandSubtitle ?? "Wushu Association"}</small>
            </span>
          </Link>

          <nav className="nav-links" aria-label="Main navigation">
            {NAV_ITEMS.map((item) => {
              const isActive = pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`nav-link${isActive ? " active" : ""}`}
                  aria-current={isActive ? "page" : undefined}
                >
                  {item.shortLabel}
                </Link>
              );
            })}
          </nav>

          <div className="header-actions">
            <button
              className="header-icon-button"
              type="button"
              onClick={onToggleTheme}
              aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
              title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
            >
              <Icon name={theme === "dark" ? "sun" : "moon"} size={18} />
            </button>
            <button
              className="header-icon-button"
              type="button"
              onClick={shareWebsite}
              aria-label="Share this page"
              title={shareStatus}
            >
              <Icon name="share" size={18} />
              <span>{shareStatus}</span>
            </button>
            <Link className="nav-cta" to={shellData?.topbarInfo.ctaPath ?? "/dojos"}>
              <span>{shellData?.topbarInfo.ctaLabel ?? "Join a Dojo"}</span>
              <Icon name="arrow" size={16} />
            </Link>
            <button
              className="menu-button"
              type="button"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((prev) => !prev)}
            >
              <Icon name={menuOpen ? "close" : "menu"} size={22} />
            </button>
          </div>
        </header>
      </div>

      {menuOpen && (
        <>
          <div
            className="mobile-drawer-backdrop"
            onClick={() => setMenuOpen(false)}
            aria-hidden="true"
          />
          <aside className="mobile-drawer" aria-label="Mobile navigation drawer">
            <div className="flex items-center justify-between border-b border-[var(--line)] pb-4">
              <div className="brand">
                {shellData?.emblem && (
                  <span className="brand-mark">
                    <img src={shellData.emblem} alt="" />
                  </span>
                )}
                <span className="brand-copy">
                  <strong>{shellData?.topbarInfo.drawerBrandTitle ?? "SDWA"}</strong>
                  <small>{shellData?.topbarInfo.drawerBrandSubtitle ?? "Navigation"}</small>
                </span>
              </div>
              <button
                type="button"
                className="header-icon-button"
                onClick={() => setMenuOpen(false)}
                aria-label="Close navigation menu"
              >
                <Icon name="close" size={20} />
              </button>
            </div>

            <nav className="flex flex-col gap-1.5" aria-label="Mobile navigation">
              {NAV_ITEMS.map((item) => {
                const isActive = pathname === item.path;
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`flex items-center justify-between rounded-xl px-4 py-3 text-sm font-bold transition-colors ${
                      isActive
                        ? "bg-[var(--gold)] text-[#041126]"
                        : "text-[var(--text-main)] hover:bg-white/10"
                    }`}
                    aria-current={isActive ? "page" : undefined}
                  >
                    <span>{item.label}</span>
                    <Icon name="chevronRight" size={16} />
                  </Link>
                );
              })}
            </nav>

            <div className="mt-auto pt-4 border-t border-[var(--line)] flex flex-col gap-3">
              <Link
                className="btn-primary w-full"
                to={shellData?.topbarInfo.drawerPrimaryCtaPath ?? "/events"}
              >
                <span>{shellData?.topbarInfo.drawerPrimaryCtaLabel ?? "District Trials 2027"}</span>
                <Icon name="arrow" size={16} />
              </Link>
              <Link
                className="btn-ghost w-full"
                to={shellData?.topbarInfo.drawerSecondaryCtaPath ?? "/contact"}
              >
                <span>
                  {shellData?.topbarInfo.drawerSecondaryCtaLabel ?? "Contact Secretariat"}
                </span>
              </Link>
            </div>
          </aside>
        </>
      )}

      <main className="page-main sdwa-atmosphere">{children}</main>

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
              <p className="text-sm text-[#9ba8bb] leading-relaxed max-w-sm">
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
              <div className="grid grid-cols-2 gap-y-2.5 gap-x-4 text-sm font-semibold text-[#cbd5e1]">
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
              <div className="rounded-2xl border border-white/15 bg-white/5 p-4 space-y-2 text-xs text-[#cbd5e1]">
                <div className="flex items-center justify-between gap-2">
                  <strong className="text-white">
                    {shellData?.footerInfo.secretariatTitle ?? "District Secretariat (Rourkela)"}
                  </strong>
                  <VerifyBadge />
                </div>
                <p className="text-[#9ba8bb]">{shellData?.footerInfo.secretariatNote ?? ""}</p>
                {shellData && (
                  <p className="pt-1 border-t border-white/10">
                    <strong className="text-white">{shellData.footerInfo.waoOfficeLabel}</strong>{" "}
                    {[
                      shellData.contactDetails.waoAddress,
                      shellData.contactDetails.waoPhones[0]?.display,
                      shellData.contactDetails.waoEmail,
                      !shellData.contactDetails.waoPhones.length &&
                      !shellData.contactDetails.waoEmail
                        ? "Contact details coming soon"
                        : "",
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                )}
                <div className="pt-2 border-t border-white/10 flex items-center justify-between gap-2">
                  <span className="text-[#9ba8bb]">ERP Governance Desk</span>
                  <Link
                    to={user ? "/admin" : "/login"}
                    className="inline-flex items-center gap-1.5 font-extrabold text-[var(--gold)] hover:underline"
                  >
                    <Icon name="shield" size={13} />
                    <span>{user ? "Admin Portal" : "Staff Sign-In"}</span>
                  </Link>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-12 pt-6 border-t border-white/15 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs uppercase tracking-[0.1em] text-[#8594aa]">
            <span>{shellData?.footerInfo.affiliationsLine ?? ""}</span>
            <span>{shellData?.footerInfo.locationLine ?? ""}</span>
          </div>
          <div className="mt-3 text-[11px] text-[#66758b]">
            © {new Date().getFullYear()} {shellData?.footerInfo.disclaimerText ?? ""}
          </div>
        </div>
      </footer>
    </div>
  );
};
