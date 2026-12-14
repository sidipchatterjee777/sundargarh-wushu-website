import React, { useEffect, useMemo, useState } from "react";
import emblem from "../assets/sdwa/emblem.png";
import { useAuth } from "../context/AuthContext";
import {
  CONTACT_DETAILS,
  EVENTS,
  FOOTER_INFO,
  NEWS_ARTICLES,
  NEWS_TICKER_CONFIG,
  TOPBAR_INFO,
} from "../data/sdwaData";
import { Link, NAV_ITEMS, useRouter } from "../router";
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

  const tickerItems = useMemo<TickerEntry[]>(() => {
    const newsItems: TickerEntry[] = NEWS_ARTICLES.filter((article) => !article.isHidden).map(
      (article) => ({
        id: `news-${article.id}`,
        tag: article.date,
        label: article.title,
        to: "/news",
      }),
    );
    const eventItems: TickerEntry[] = EVENTS.filter((ev) => !ev.isHidden && ev.isFeatured).map(
      (ev) => ({
        id: `event-${ev.id}`,
        tag: ev.date,
        label: ev.title,
        to: "/events",
      }),
    );
    const extraItems: TickerEntry[] = NEWS_TICKER_CONFIG.extraAnnouncements.map(
      (announcement, idx) => ({
        id: `extra-${idx}`,
        tag: "Notice",
        label: announcement,
        to: "/news",
      }),
    );
    return [...eventItems, ...newsItems, ...extraItems];
  }, []);

  const showTicker = NEWS_TICKER_CONFIG.enabled && !tickerDismissed && tickerItems.length > 0;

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
      title: TOPBAR_INFO.shareTitle,
      text: TOPBAR_INFO.shareText,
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
        {showTicker && (
          <div className="news-ticker-bar" role="region" aria-label="SDWA latest bulletins">
            <span className="shrink-0 rounded-full bg-[var(--gold)] px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#041126]">
              {NEWS_TICKER_CONFIG.badge}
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
          <Link className="brand" to="/" aria-label={TOPBAR_INFO.brandAriaLabel}>
            <span className="brand-mark">
              <img src={emblem} alt="SDWA Emblem" />
            </span>
            <span className="brand-copy">
              <strong>{TOPBAR_INFO.brandTitle}</strong>
              <small>{TOPBAR_INFO.brandSubtitle}</small>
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
            <Link className="nav-cta" to={TOPBAR_INFO.ctaPath}>
              <span>{TOPBAR_INFO.ctaLabel}</span>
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
                <span className="brand-mark">
                  <img src={emblem} alt="" />
                </span>
                <span className="brand-copy">
                  <strong>{TOPBAR_INFO.drawerBrandTitle}</strong>
                  <small>{TOPBAR_INFO.drawerBrandSubtitle}</small>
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
              <Link className="btn-primary w-full" to={TOPBAR_INFO.drawerPrimaryCtaPath}>
                <span>{TOPBAR_INFO.drawerPrimaryCtaLabel}</span>
                <Icon name="arrow" size={16} />
              </Link>
              <Link className="btn-ghost w-full" to={TOPBAR_INFO.drawerSecondaryCtaPath}>
                <span>{TOPBAR_INFO.drawerSecondaryCtaLabel}</span>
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
                <span className="brand-mark">
                  <img src={emblem} alt={FOOTER_INFO.brandEmblemAlt} />
                </span>
                <div>
                  <strong className="text-white">{FOOTER_INFO.brandTitle}</strong>
                  <small>{FOOTER_INFO.brandSubtitle}</small>
                </div>
              </Link>
              <p className="text-sm text-[#9ba8bb] leading-relaxed max-w-sm">
                {FOOTER_INFO.description}
              </p>
              <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[var(--gold)]">
                {FOOTER_INFO.motto}
              </p>
            </div>

            <div className="lg:col-span-4">
              <h3 className="text-xs font-extrabold uppercase tracking-[0.16em] text-[var(--gold)] mb-4">
                {FOOTER_INFO.exploreHeading}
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
                {FOOTER_INFO.governanceHeading}
              </h3>
              <div className="rounded-2xl border border-white/15 bg-white/5 p-4 space-y-2 text-xs text-[#cbd5e1]">
                <div className="flex items-center justify-between gap-2">
                  <strong className="text-white">{FOOTER_INFO.secretariatTitle}</strong>
                  <VerifyBadge />
                </div>
                <p className="text-[#9ba8bb]">{FOOTER_INFO.secretariatNote}</p>
                <p className="pt-1 border-t border-white/10">
                  <strong className="text-white">{FOOTER_INFO.waoOfficeLabel}</strong>{" "}
                  {[
                    CONTACT_DETAILS.waoAddress,
                    CONTACT_DETAILS.waoPhones[0]?.display,
                    CONTACT_DETAILS.waoEmail,
                    !CONTACT_DETAILS.waoPhones.length && !CONTACT_DETAILS.waoEmail
                      ? "Contact details coming soon"
                      : "",
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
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
            <span>{FOOTER_INFO.affiliationsLine}</span>
            <span>{FOOTER_INFO.locationLine}</span>
          </div>
          <div className="mt-3 text-[11px] text-[#66758b]">
            © {new Date().getFullYear()} {FOOTER_INFO.disclaimerText}
          </div>
        </div>
      </footer>
    </div>
  );
};
