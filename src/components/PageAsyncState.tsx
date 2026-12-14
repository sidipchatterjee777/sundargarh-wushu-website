import React from "react";
import { Icon } from "./Icons";

export const PageLoadingState: React.FC<{ label?: string }> = ({
  label = "Loading page content...",
}) => (
  <section className="pt-40 pb-20 min-h-[60vh] flex items-center justify-center px-4">
    <div
      role="status"
      aria-live="polite"
      className="sdwa-card px-8 py-7 text-center max-w-md w-full space-y-3"
    >
      <div className="icon-box-md mx-auto">
        <Icon name="spark" size={26} />
      </div>
      <p className="text-sm font-bold text-[var(--text-soft)]">{label}</p>
    </div>
  </section>
);

export const PageErrorState: React.FC<{
  message: string;
  onRetry: () => void;
}> = ({ message, onRetry }) => (
  <section className="pt-40 pb-20 min-h-[60vh] flex items-center justify-center px-4">
    <div role="alert" className="sdwa-card px-8 py-8 text-center max-w-md w-full space-y-4">
      <div className="icon-box-md mx-auto">
        <Icon name="info" size={26} />
      </div>
      <div className="space-y-1.5">
        <h2 className="text-lg font-extrabold">Unable to load page content</h2>
        <p className="text-sm text-[var(--muted)]">{message}</p>
      </div>
      <button type="button" onClick={onRetry} className="btn-primary mx-auto">
        <span>Try again</span>
        <Icon name="arrow" size={16} />
      </button>
    </div>
  </section>
);
