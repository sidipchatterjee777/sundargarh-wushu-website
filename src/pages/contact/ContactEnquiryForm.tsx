import React from "react";
import { FormFieldError } from "../../components/FormFieldError";
import { Icon } from "../../components/Icons";
import type {
  ContactDetailsInfo,
  ContactMessage,
  EnquiryTopicOption,
  LocalityOption,
} from "../../services/contactService";

interface ContactEnquiryFormProps {
  contactDetails: ContactDetailsInfo;
  visibleLocalities: LocalityOption[];
  visibleTopics: EnquiryTopicOption[];
  name: string;
  phone: string;
  email: string;
  selectedBlock: string;
  selectedTopic: string;
  message: string;
  isSubmitting: boolean;
  submitError: string | null;
  fieldErrors?: Record<string, string>;
  submittedMessage: ContactMessage | null;
  onNameChange: (value: string) => void;
  onPhoneChange: (value: string) => void;
  onEmailChange: (value: string) => void;
  onBlockChange: (value: string) => void;
  onTopicChange: (value: string) => void;
  onMessageChange: (value: string) => void;
  onSubmit: (e: React.FormEvent) => void;
  onResetSubmitted: () => void;
}

export const ContactEnquiryForm: React.FC<ContactEnquiryFormProps> = ({
  contactDetails,
  visibleLocalities,
  visibleTopics,
  name,
  phone,
  email,
  selectedBlock,
  selectedTopic,
  message,
  isSubmitting,
  submitError,
  fieldErrors = {},
  submittedMessage,
  onNameChange,
  onPhoneChange,
  onEmailChange,
  onBlockChange,
  onTopicChange,
  onMessageChange,
  onSubmit,
  onResetSubmitted,
}) => (
  <div className="sdwa-card p-6 sm:p-8">
    <div className="flex items-center gap-3 mb-6">
      <div className="icon-box-md">
        <Icon name="mail" size={28} />
      </div>
      <div>
        <h2 className="text-2xl font-extrabold tracking-tight">{contactDetails.formTitle}</h2>
        <p className="text-xs sm:text-sm text-[var(--muted)]">{contactDetails.formSubtitle}</p>
      </div>
    </div>

    {submittedMessage ? (
      <div className="sdwa-subcard p-6 space-y-4">
        <div className="flex items-center gap-3">
          <span className="verified-pill">
            <Icon name="check" size={13} />
            {contactDetails.formMessages.savedBadge}
          </span>
        </div>
        <h3 className="text-xl font-extrabold">
          {contactDetails.formMessages.savedHeadingPrefix} {submittedMessage.name}
          {contactDetails.formMessages.savedHeadingSuffix}
        </h3>
        <p className="text-sm text-[var(--muted)] leading-relaxed">
          {contactDetails.formMessages.savedBody}
        </p>
        <div className="rounded-xl border border-[var(--line)] bg-[var(--panel)] p-4 text-xs space-y-1">
          <div>
            <strong>Reference ID:</strong> {submittedMessage.id}
          </div>
          <div>
            <strong>Block:</strong> {submittedMessage.block}
          </div>
          <div>
            <strong>Topic:</strong> {submittedMessage.topic}
          </div>
          <div>
            <strong>Phone:</strong> {submittedMessage.phone || "Not provided"}
          </div>
          <div>
            <strong>Email:</strong> {submittedMessage.email || "Not provided"}
          </div>
          <div>
            <strong>Message:</strong> {submittedMessage.message}
          </div>
        </div>
        <div className="flex flex-wrap gap-3 pt-2">
          <button type="button" onClick={onResetSubmitted} className="btn-ghost">
            <span>{contactDetails.formMessages.resetButtonLabel}</span>
          </button>
        </div>
      </div>
    ) : (
      <form onSubmit={onSubmit} noValidate className="space-y-4">
        {submitError && (
          <div
            role="alert"
            className="sdwa-alert-error rounded-xl border px-4 py-3 text-xs sm:text-sm font-semibold"
          >
            {submitError}
          </div>
        )}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="block space-y-1.5 text-xs font-bold text-[var(--text-soft)]">
            <span>Full Name *</span>
            <input
              id="contact-name"
              name="name"
              type="text"
              autoComplete="name"
              maxLength={120}
              value={name}
              onChange={(e) => onNameChange(e.target.value)}
              placeholder="Athlete / Parent / Coach name"
              aria-invalid={Boolean(fieldErrors.name)}
              aria-describedby={fieldErrors.name ? "contact-name-err" : undefined}
              className={`sdwa-input ${fieldErrors.name ? "sdwa-input-error" : ""}`}
            />
            <FormFieldError id="contact-name-err" message={fieldErrors.name} />
          </label>

          <label className="block space-y-1.5 text-xs font-bold text-[var(--text-soft)]">
            <span>Phone / WhatsApp</span>
            <input
              id="contact-phone"
              name="phone"
              type="tel"
              autoComplete="tel"
              maxLength={40}
              value={phone}
              onChange={(e) => onPhoneChange(e.target.value)}
              placeholder="+91-XXXXXXXXXX"
              aria-invalid={Boolean(fieldErrors.phone)}
              aria-describedby={fieldErrors.phone ? "contact-phone-err" : undefined}
              className={`sdwa-input ${fieldErrors.phone ? "sdwa-input-error" : ""}`}
            />
            <FormFieldError id="contact-phone-err" message={fieldErrors.phone} />
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="block space-y-1.5 text-xs font-bold text-[var(--text-soft)]">
            <span>Email Address</span>
            <input
              id="contact-email"
              name="email"
              type="email"
              autoComplete="email"
              maxLength={160}
              value={email}
              onChange={(e) => onEmailChange(e.target.value)}
              placeholder="athlete@example.com"
              aria-invalid={Boolean(fieldErrors.email)}
              aria-describedby={fieldErrors.email ? "contact-email-err" : undefined}
              className={`sdwa-input ${fieldErrors.email ? "sdwa-input-error" : ""}`}
            />
            <FormFieldError id="contact-email-err" message={fieldErrors.email} />
          </label>

          <label className="block space-y-1.5 text-xs font-bold text-[var(--text-soft)]">
            <span>Sundargarh Block *</span>
            <select
              id="contact-block"
              name="block"
              value={selectedBlock}
              onChange={(e) => onBlockChange(e.target.value)}
              className="sdwa-input"
            >
              {visibleLocalities.map((loc) => (
                <option key={loc.id} value={loc.label}>
                  {loc.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        <label className="block space-y-1.5 text-xs font-bold text-[var(--text-soft)]">
          <span>Enquiry Topic *</span>
          <select
            id="contact-topic"
            name="topic"
            value={selectedTopic}
            onChange={(e) => onTopicChange(e.target.value)}
            className="sdwa-input"
          >
            {visibleTopics.map((item) => (
              <option key={item.id} value={item.label}>
                {item.label}
              </option>
            ))}
          </select>
        </label>

        <label className="block space-y-1.5 text-xs font-bold text-[var(--text-soft)]">
          <span>Message *</span>
          <textarea
            id="contact-message"
            name="message"
            rows={5}
            maxLength={3000}
            value={message}
            onChange={(e) => onMessageChange(e.target.value)}
            placeholder="Share athlete age group, preferred discipline (Taolu / Sanda), or enquiry details..."
            aria-invalid={Boolean(fieldErrors.message)}
            aria-describedby={fieldErrors.message ? "contact-msg-err" : undefined}
            className={`sdwa-input resize-y ${fieldErrors.message ? "sdwa-input-error" : ""}`}
          />
          <FormFieldError id="contact-msg-err" message={fieldErrors.message} />
        </label>

        <button
          type="submit"
          disabled={isSubmitting}
          className="btn-primary w-full disabled:opacity-60"
        >
          <span>
            {isSubmitting
              ? contactDetails.formMessages.submittingButtonLabel
              : contactDetails.formMessages.submitButtonLabel}
          </span>
          <Icon name="arrow" size={16} />
        </button>
      </form>
    )}
  </div>
);
