import React from "react";
import { Icon } from "./Icons";

interface SampleContentBannerProps {
  message?: string;
}

export const SampleContentBanner: React.FC<SampleContentBannerProps> = ({
  message = "This site is showing sample content. Unconfirmed details are marked [VERIFY] pending official SDWA / WAO confirmation.",
}) => (
  <aside
    aria-label="Sample content notice"
    className="border-y border-[var(--line)] bg-[var(--panel-strong)] text-[var(--text-soft)]"
  >
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-2.5 flex items-center justify-center gap-2 text-center text-xs font-semibold">
      <Icon name="info" size={14} className="shrink-0 text-[var(--gold-text)]" />
      <span>{message}</span>
    </div>
  </aside>
);
