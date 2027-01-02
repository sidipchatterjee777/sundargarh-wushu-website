import React, { useCallback, useMemo, useState } from "react";
import { CMS_SCHEMAS, CMS_SECTION_GROUPS, type CmsSectionSchema } from "../../../data/cmsSchemas";
import { useAuth } from "../../../context/AuthContext";
import { useAsyncData } from "../../../hooks/useAsyncData";
import {
  fetchAdminCmsOne,
  fetchUploadStatus,
  saveAdminCmsOne,
} from "../../../services/cmsService";
import { CmsItemForm } from "./CmsItemForm";
import { CmsListPanel } from "./CmsListPanel";

interface CmsWorkspacePanelProps {
  initialSectionKey?: string;
}

const CmsSingletonPanel: React.FC<{
  schema: CmsSectionSchema;
  uploadNotice?: string | null;
}> = ({ schema, uploadNotice }) => {
  const { hasPermission } = useAuth();
  const canEdit = hasPermission(`${schema.key}.edit`);
  const loadOne = useCallback(() => fetchAdminCmsOne(schema.key), [schema.key]);
  const { data, isLoading, error, retry } = useAsyncData(loadOne);
  const [notice, setNotice] = useState<string | null>(null);

  if (isLoading && !data) {
    return (
      <div className="sdwa-card p-6 text-center text-xs text-[var(--muted)]">
        Loading {schema.label.toLowerCase()}...
      </div>
    );
  }
  if (error) {
    return (
      <div role="alert" className="sdwa-card p-5 space-y-2">
        <p className="text-xs font-semibold text-[var(--text-main)]">{error}</p>
        <button type="button" onClick={retry} className="btn-mini">
          Try again
        </button>
      </div>
    );
  }

  return (
    <div className="sdwa-card p-6 space-y-4">
      <div>
        <h3 className="text-lg font-extrabold text-[var(--text-main)]">{schema.label}</h3>
        <p className="text-xs text-[var(--muted)]">{schema.description}</p>
      </div>
      {notice && (
        <div
          role="status"
          className="rounded-xl border border-emerald-400/40 bg-emerald-500/10 px-4 py-2.5 text-xs font-semibold text-[var(--text-main)]"
        >
          {notice}
        </div>
      )}
      <CmsItemForm
        key={`${schema.key}-${data?.updatedAt ?? "init"}`}
        schema={schema}
        initialData={data?.data ?? {}}
        canSave={canEdit}
        uploadNotice={uploadNotice}
        onSave={async (payload) => {
          await saveAdminCmsOne(schema.key, payload.data);
          setNotice("Changes saved.");
          retry();
        }}
      />
    </div>
  );
};

export const CmsWorkspacePanel: React.FC<CmsWorkspacePanelProps> = ({ initialSectionKey }) => {
  const { hasPermission } = useAuth();
  const visibleSections = useMemo(
    () => CMS_SCHEMAS.filter((section) => hasPermission(`${section.key}.view`)),
    [hasPermission],
  );
  const [selectedKey, setSelectedKey] = useState<string>(
    initialSectionKey && visibleSections.some((s) => s.key === initialSectionKey)
      ? initialSectionKey
      : (visibleSections[0]?.key ?? ""),
  );

  const { data: uploadStatus } = useAsyncData(fetchUploadStatus);

  const activeSection =
    visibleSections.find((s) => s.key === selectedKey) ?? visibleSections[0] ?? null;

  const uploadNotice = uploadStatus
    ? uploadStatus.configured
      ? "Image uploads: JPG, PNG, or WebP up to 5 MB with required alt text."
      : "Image upload awaits server Cloudinary setup. You can still enter verified HTTPS URLs or bundled asset keys (e.g. asset:wushuHero)."
    : null;

  if (visibleSections.length === 0) {
    return (
      <div className="sdwa-card p-6 text-sm text-[var(--muted)]">
        No website content sections are available for your current role.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      <aside className="lg:col-span-3 sdwa-card p-4 space-y-4 h-fit">
        <div>
          <h2 className="text-sm font-extrabold uppercase tracking-wider text-[var(--gold-text)]">
            Website Content
          </h2>
          <p className="text-[11px] text-[var(--muted)] mt-0.5">
            {visibleSections.length} editable sections
          </p>
        </div>

        <nav className="space-y-4" aria-label="Content sections">
          {CMS_SECTION_GROUPS.map((group) => {
            const groupSections = visibleSections.filter((s) => s.group === group);
            if (groupSections.length === 0) return null;
            return (
              <div key={group} className="space-y-1">
                <p className="text-[10px] font-extrabold uppercase tracking-wider text-[var(--muted)] px-2">
                  {group}
                </p>
                {groupSections.map((section) => {
                  const active = activeSection?.key === section.key;
                  return (
                    <button
                      key={section.key}
                      type="button"
                      onClick={() => setSelectedKey(section.key)}
                      className={`w-full text-left rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                        active
                          ? "bg-[var(--gold)]/15 text-[var(--gold-text)] border border-[var(--gold)]/40"
                          : "text-[var(--text-soft)] hover:bg-[var(--ink-soft)] border border-transparent"
                      }`}
                    >
                      {section.label}
                    </button>
                  );
                })}
              </div>
            );
          })}
        </nav>
      </aside>

      <div className="lg:col-span-9 min-w-0">
        {activeSection &&
          (activeSection.kind === "one" ? (
            <CmsSingletonPanel
              key={activeSection.key}
              schema={activeSection}
              uploadNotice={uploadNotice}
            />
          ) : (
            <CmsListPanel
              key={activeSection.key}
              schema={activeSection}
              uploadNotice={uploadNotice}
            />
          ))}
      </div>
    </div>
  );
};
