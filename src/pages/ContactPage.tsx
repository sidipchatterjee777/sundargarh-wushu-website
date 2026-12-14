import React, { useState } from "react";
import { Icon } from "../components/Icons";
import { PageErrorState, PageLoadingState } from "../components/PageAsyncState";
import { PageHeader } from "../components/PageHeader";
import { VerifyBadge } from "../components/VerifyBadge";
import { useAsyncData } from "../hooks/useAsyncData";
import { useRouter } from "../router";
import {
  ApiError,
  getContactContent,
  submitContactMessageRequest,
  type ContactMessage,
} from "../services/contactService";

export const ContactPage: React.FC = () => {
  const { searchParams } = useRouter();
  const topicParam = searchParams.get("topic") ?? "";
  const blockParam = searchParams.get("block") ?? "";
  const { data, isLoading, error, retry } = useAsyncData(getContactContent);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [block, setBlock] = useState("");
  const [topic, setTopic] = useState("");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submittedMessage, setSubmittedMessage] = useState<ContactMessage | null>(null);
  const [prevSyncKey, setPrevSyncKey] = useState("");

  if (isLoading && !data) {
    return <PageLoadingState label="Loading contact channels..." />;
  }
  if (error || !data) {
    return <PageErrorState message={error ?? "Unable to load contact details."} onRetry={retry} />;
  }

  const {
    backdropImage,
    contactDetails: CONTACT_DETAILS,
    dojoLocalities: DOJO_LOCALITIES,
    enquiryTopics: ENQUIRY_TOPICS,
    locationMap: LOCATION_MAP,
  } = data;

  const visibleLocalities = DOJO_LOCALITIES.filter((loc) => !loc.isHidden);
  const visibleTopics = ENQUIRY_TOPICS.filter((item) => !item.isHidden);

  const defaultBlock = visibleLocalities[0]?.label ?? "Rourkela";
  const defaultTopic = visibleTopics[0]?.label ?? "Training & Dojo Admission";

  const syncKey = `${topicParam}|${blockParam}|${visibleLocalities.length}|${visibleTopics.length}`;
  if (syncKey !== prevSyncKey) {
    setPrevSyncKey(syncKey);
    const nextTopic = visibleTopics.find((item) => item.slug === topicParam)?.label;
    const nextBlock = visibleLocalities.find((loc) => loc.label === blockParam)?.label;
    if (nextTopic) {
      setTopic(nextTopic);
    } else if (!topic) {
      setTopic(defaultTopic);
    }
    if (nextBlock) {
      setBlock(nextBlock);
    } else if (!block) {
      setBlock(defaultBlock);
    }
  }

  const selectedBlock = block || defaultBlock;
  const selectedTopic = topic || defaultTopic;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    if (!name.trim() || !message.trim()) {
      setSubmitError("Please fill in your full name and message.");
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);
    try {
      const response = await submitContactMessageRequest({
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim(),
        block: selectedBlock,
        topic: selectedTopic,
        message: message.trim(),
      });
      setSubmittedMessage(response.message);
    } catch (err) {
      setSubmitError(
        err instanceof ApiError
          ? err.message
          : "Unable to submit your enquiry right now. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div>
      <PageHeader
        kicker="District Secretariat · WAO Verification Desk"
        title="Contact"
        accentWord="SDWA"
        description="Connect with Sundargarh District Wushu Association training hubs, confirm trial registration documents, or reach the Wushu Association of Odisha (WAO) office in Bhubaneswar."
        currentPage="Contact Us"
        backdropImage={backdropImage}
      />

      <section className="py-12 md:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Official Secretariat & Reference Offices */}
            <div className="lg:col-span-5 space-y-5">
              <article className="sdwa-card p-6 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="icon-box-sm">
                      <Icon name="building" size={24} />
                    </div>
                    <div>
                      <h2 className="text-lg font-extrabold">{CONTACT_DETAILS.secretariatTitle}</h2>
                      <span className="text-xs text-[var(--muted)]">
                        {CONTACT_DETAILS.secretariatLocation}
                      </span>
                    </div>
                  </div>
                  {!CONTACT_DETAILS.secretariatVerified && <VerifyBadge />}
                </div>

                <div className="space-y-2.5 text-sm text-[var(--muted)] pt-2 border-t border-[var(--line)]">
                  <div className="flex items-start gap-2.5">
                    <Icon
                      name="pin"
                      size={16}
                      className="text-[var(--gold-text)] mt-0.5 shrink-0"
                    />
                    <span>
                      {CONTACT_DETAILS.secretariatAddressStatus}{" "}
                      {!CONTACT_DETAILS.secretariatVerified && <VerifyBadge label="[VERIFY]" />}
                      <br />
                      {CONTACT_DETAILS.primaryTrialsVenue}
                    </span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Icon name="phone" size={16} className="text-[var(--gold-text)] shrink-0" />
                    <span>
                      {CONTACT_DETAILS.secretariatPhoneStatus}{" "}
                      {!CONTACT_DETAILS.secretariatVerified && <VerifyBadge label="[VERIFY]" />}
                    </span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Icon name="mail" size={16} className="text-[var(--gold-text)] shrink-0" />
                    <span>
                      {CONTACT_DETAILS.secretariatEmailStatus}{" "}
                      {!CONTACT_DETAILS.secretariatVerified && <VerifyBadge label="[VERIFY]" />}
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
                      <h2 className="text-lg font-extrabold">{CONTACT_DETAILS.waoTitle}</h2>
                      <span className="text-xs font-bold text-[var(--gold-text)]">
                        {CONTACT_DETAILS.waoSubtitle}
                      </span>
                    </div>
                  </div>
                  <VerifyBadge />
                </div>

                <div className="space-y-2.5 text-sm text-[var(--muted)] pt-2 border-t border-[var(--line)]">
                  <p className="flex items-start gap-2.5">
                    <Icon
                      name="pin"
                      size={16}
                      className="text-[var(--gold-text)] mt-0.5 shrink-0"
                    />
                    <span>{CONTACT_DETAILS.waoAddress}</span>
                  </p>
                  <p className="flex items-center gap-2.5">
                    <Icon name="phone" size={16} className="text-[var(--gold-text)] shrink-0" />
                    <span>
                      {CONTACT_DETAILS.waoPhones.length > 0 ? (
                        CONTACT_DETAILS.waoPhones.map((phoneItem, index) => (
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
                    {CONTACT_DETAILS.waoEmail ? (
                      <a
                        href={`mailto:${CONTACT_DETAILS.waoEmail}`}
                        className="hover:text-[var(--gold-text)] font-bold"
                      >
                        {CONTACT_DETAILS.waoEmail}
                      </a>
                    ) : (
                      <span>Contact details coming soon</span>
                    )}
                  </p>
                </div>

                <a
                  href={CONTACT_DETAILS.waoWebsiteUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-mini w-full justify-center"
                >
                  <span>{CONTACT_DETAILS.waoWebsiteLabel}</span>
                  <Icon name="external" size={14} />
                </a>
              </article>

              <article className="sdwa-card p-6 space-y-3">
                <h3 className="text-base font-extrabold">{CONTACT_DETAILS.clubDesksHeading}</h3>
                {CONTACT_DETAILS.clubDesks.map((desk) => (
                  <div key={desk.id} className="sdwa-subcard p-3.5 text-xs space-y-1">
                    <strong className="block text-sm">{desk.title}</strong>
                    <span className="block text-[var(--muted)]">{desk.subtitle}</span>
                    <span className="block font-bold text-[var(--gold-text)]">
                      {desk.contactLine}
                    </span>
                  </div>
                ))}
              </article>
            </div>

            {/* Block / Topic Inquiry Form */}
            <div className="lg:col-span-7 space-y-6">
              <div className="sdwa-card p-6 sm:p-8">
                <div className="flex items-center gap-3 mb-6">
                  <div className="icon-box-md">
                    <Icon name="mail" size={28} />
                  </div>
                  <div>
                    <h2 className="text-2xl font-extrabold tracking-tight">
                      {CONTACT_DETAILS.formTitle}
                    </h2>
                    <p className="text-xs sm:text-sm text-[var(--muted)]">
                      {CONTACT_DETAILS.formSubtitle}
                    </p>
                  </div>
                </div>

                {submittedMessage ? (
                  <div className="sdwa-subcard p-6 space-y-4">
                    <div className="flex items-center gap-3">
                      <span className="verified-pill">
                        <Icon name="check" size={13} />
                        Enquiry Saved
                      </span>
                    </div>
                    <h3 className="text-xl font-extrabold">
                      Thank you, {submittedMessage.name}. Your enquiry has been received.
                    </h3>
                    <p className="text-sm text-[var(--muted)] leading-relaxed">
                      Your message has been logged with the SDWA Enquiry Desk. Please keep your
                      Reference ID for follow-up.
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
                      <button
                        type="button"
                        onClick={() => {
                          setSubmittedMessage(null);
                          setMessage("");
                        }}
                        className="btn-ghost"
                      >
                        <span>Submit Another Enquiry</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-4">
                    {submitError && (
                      <div
                        role="alert"
                        className="rounded-xl border border-[#9d183f]/60 bg-[#9d183f]/15 px-4 py-3 text-xs sm:text-sm font-semibold text-[#fecdd3]"
                      >
                        {submitError}
                      </div>
                    )}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <label className="block space-y-1.5 text-xs font-bold text-[var(--text-soft)]">
                        <span>Full Name *</span>
                        <input
                          type="text"
                          required
                          maxLength={120}
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Athlete or parent name"
                          className="sdwa-input"
                        />
                      </label>

                      <label className="block space-y-1.5 text-xs font-bold text-[var(--text-soft)]">
                        <span>Phone / WhatsApp</span>
                        <input
                          type="tel"
                          maxLength={40}
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="+91-XXXXXXXXXX"
                          className="sdwa-input"
                        />
                      </label>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <label className="block space-y-1.5 text-xs font-bold text-[var(--text-soft)]">
                        <span>Email Address</span>
                        <input
                          type="email"
                          maxLength={160}
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="athlete@example.com"
                          className="sdwa-input"
                        />
                      </label>

                      <label className="block space-y-1.5 text-xs font-bold text-[var(--text-soft)]">
                        <span>Sundargarh Block *</span>
                        <select
                          value={selectedBlock}
                          onChange={(e) => setBlock(e.target.value)}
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
                        value={selectedTopic}
                        onChange={(e) => setTopic(e.target.value)}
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
                        rows={5}
                        required
                        maxLength={3000}
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Share athlete age group, preferred discipline (Taolu / Sanda), or enquiry details..."
                        className="sdwa-input resize-y"
                      />
                    </label>

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="btn-primary w-full disabled:opacity-60"
                    >
                      <span>{isSubmitting ? "Sending Enquiry..." : "Submit Enquiry"}</span>
                      <Icon name="arrow" size={16} />
                    </button>
                  </form>
                )}
              </div>

              {/* District Map Pin Card */}
              <div className="sdwa-card p-6 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="icon-box-sm">
                      <Icon name="map" size={24} />
                    </div>
                    <div>
                      <h3 className="text-lg font-extrabold">{LOCATION_MAP.title}</h3>
                      <p className="text-xs text-[var(--muted)]">
                        {LOCATION_MAP.primaryVenueSummary} · {LOCATION_MAP.latitude},{" "}
                        {LOCATION_MAP.longitude}
                      </p>
                    </div>
                  </div>
                  <a
                    href={LOCATION_MAP.googleMapsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-mini shrink-0"
                  >
                    <span>{LOCATION_MAP.ctaLabel}</span>
                    <Icon name="external" size={14} />
                  </a>
                </div>

                <div className="relative rounded-2xl border border-[var(--line)] overflow-hidden p-5 sm:p-6 bg-[#07162f] text-white">
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 opacity-25"
                    style={{
                      backgroundImage:
                        "radial-gradient(circle at 62% 54%, rgba(255,191,47,0.45) 0, transparent 28%), radial-gradient(circle at 26% 35%, rgba(38,112,225,0.45) 0, transparent 34%), linear-gradient(to right, rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.08) 1px, transparent 1px)",
                      backgroundSize: "100% 100%, 100% 100%, 32px 32px, 32px 32px",
                    }}
                  />
                  <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    {LOCATION_MAP.pins.map((pin) => (
                      <div
                        key={pin.id}
                        className={`rounded-xl p-3.5 ${
                          pin.isPrimary
                            ? "border border-[#ffbf2f]/50 bg-[#041126]/85"
                            : "border border-white/15 bg-[#041126]/75"
                        }`}
                      >
                        <div
                          className={`flex items-center gap-2 text-xs font-extrabold ${
                            pin.isPrimary ? "text-[#ffbf2f]" : "text-white"
                          }`}
                        >
                          <Icon
                            name="pin"
                            size={15}
                            className={pin.isPrimary ? undefined : "text-[#ffbf2f]"}
                          />
                          <span>{pin.title}</span>
                        </div>
                        <p
                          className={`mt-1 text-xs ${
                            pin.isPrimary ? "text-[#cbd5e1]" : "text-[#9ba8bb]"
                          }`}
                        >
                          {pin.description}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
