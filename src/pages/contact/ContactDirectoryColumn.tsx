import React from "react";
import { Icon } from "../../components/Icons";
import { VerifyBadge } from "../../components/VerifyBadge";
import type { ContactDetailsInfo } from "../../services/contentService";
import { isSafeUrl } from "../../utils/url";

export const ContactDirectoryColumn: React.FC<{ contactDetails: ContactDetailsInfo }> = ({
  contactDetails,
}) => (
  <div className="lg:col-span-5 space-y-5">
    <article className="sdwa-card p-6 space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="icon-box-sm">
            <Icon name="building" size={24} />
          </div>
          <div>
            <h2 className="text-lg font-extrabold">{contactDetails.secretariatTitle}</h2>
            <span className="text-xs text-[var(--muted)]">
              {contactDetails.secretariatLocation}
            </span>
          </div>
        </div>
        {!contactDetails.secretariatVerified && <VerifyBadge />}
      </div>

      <div className="space-y-2.5 text-sm text-[var(--muted)] pt-2 border-t border-[var(--line)]">
        <div className="flex items-start gap-2.5">
          <Icon name="pin" size={16} className="text-[var(--gold-text)] mt-0.5 shrink-0" />
          <span>
            {contactDetails.secretariatAddressStatus}{" "}
            {!contactDetails.secretariatVerified && <VerifyBadge label="[VERIFY]" />}
            <br />
            {contactDetails.primaryTrialsVenue}
          </span>
        </div>
        <div className="flex items-center gap-2.5">
          <Icon name="phone" size={16} className="text-[var(--gold-text)] shrink-0" />
          <span>
            {contactDetails.secretariatPhoneStatus}{" "}
            {!contactDetails.secretariatVerified && <VerifyBadge label="[VERIFY]" />}
          </span>
        </div>
        <div className="flex items-center gap-2.5">
          <Icon name="mail" size={16} className="text-[var(--gold-text)] shrink-0" />
          <span>
            {contactDetails.secretariatEmailStatus}{" "}
            {!contactDetails.secretariatVerified && <VerifyBadge label="[VERIFY]" />}
          </span>
        </div>
      </div>
    </article>

    <article className="sdwa-card p-6 space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="icon-box-sm">
            <Icon name="shield" size={24} />
          </div>
          <div>
            <h2 className="text-lg font-extrabold">{contactDetails.waoTitle}</h2>
            <span className="text-xs font-bold text-[var(--gold-text)]">
              {contactDetails.waoSubtitle}
            </span>
          </div>
        </div>
        <VerifyBadge />
      </div>

      <div className="space-y-2.5 text-sm text-[var(--muted)] pt-2 border-t border-[var(--line)]">
        <p className="flex items-start gap-2.5">
          <Icon name="pin" size={16} className="text-[var(--gold-text)] mt-0.5 shrink-0" />
          <span>{contactDetails.waoAddress}</span>
        </p>
        <p className="flex items-center gap-2.5">
          <Icon name="phone" size={16} className="text-[var(--gold-text)] shrink-0" />
          <span>
            {contactDetails.waoPhones.length > 0 ? (
              contactDetails.waoPhones.map((phoneItem, index) => (
                <React.Fragment key={phoneItem.tel}>
                  {index > 0 && " · "}
                  <a
                    href={`tel:${phoneItem.tel}`}
                    className="hover:text-[var(--gold-text)] font-bold"
                  >
                    {phoneItem.display}
                  </a>
                </React.Fragment>
              ))
            ) : (
              <span>Contact details coming soon</span>
            )}
          </span>
        </p>
        <p className="flex items-center gap-2.5">
          <Icon name="mail" size={16} className="text-[var(--gold-text)] shrink-0" />
          {contactDetails.waoEmail ? (
            <a
              href={`mailto:${contactDetails.waoEmail}`}
              className="hover:text-[var(--gold-text)] font-bold"
            >
              {contactDetails.waoEmail}
            </a>
          ) : (
            <span>Contact details coming soon</span>
          )}
        </p>
      </div>

      {isSafeUrl(contactDetails.waoWebsiteUrl) && (
        <a
          href={contactDetails.waoWebsiteUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-mini w-full justify-center"
        >
          <span>{contactDetails.waoWebsiteLabel}</span>
          <Icon name="external" size={14} />
        </a>
      )}
    </article>

    <article className="sdwa-card p-6 space-y-3">
      <h3 className="text-base font-extrabold">{contactDetails.clubDesksHeading}</h3>
      {contactDetails.clubDesks.map((desk) => (
        <div key={desk.id} className="sdwa-subcard p-3.5 text-xs space-y-1">
          <strong className="block text-sm">{desk.title}</strong>
          <span className="block text-[var(--muted)]">{desk.subtitle}</span>
          <span className="block font-bold text-[var(--gold-text)]">{desk.contactLine}</span>
        </div>
      ))}
    </article>
  </div>
);
