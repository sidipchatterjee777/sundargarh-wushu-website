import React, { useState } from "react";
import { PageErrorState, PageLoadingState } from "../components/PageAsyncState";
import { PageHeader } from "../components/PageHeader";
import { useAsyncData } from "../hooks/useAsyncData";
import { useRouter } from "../router";
import {
  ApiError,
  getContactContent,
  submitContactMessageRequest,
  type ContactMessage,
} from "../services/contactService";
import { ContactDirectoryColumn } from "./contact/ContactDirectoryColumn";
import { ContactEnquiryForm } from "./contact/ContactEnquiryForm";
import { SundargarhMapCard } from "./contact/SundargarhMapCard";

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
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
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
    setSubmitError(null);
    const errs: Record<string, string> = {};
    if (!name.trim()) errs.name = "Full name is required.";
    if (phone.trim() && !/^[+\d][\d\s()-]{6,19}$/.test(phone.trim())) {
      errs.phone = "Enter a valid phone number (digits, spaces, +, -, parentheses).";
    }
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errs.email = "Please enter a valid email address.";
    }
    if (!message.trim()) errs.message = "Enquiry message is required.";
    setFieldErrors(errs);
    if (Object.keys(errs).length > 0) {
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await submitContactMessageRequest({
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim(),
        block: selectedBlock,
        topic: selectedTopic,
        message: message.trim(),
      });
      setFieldErrors({});
      setSubmittedMessage(response.message);
    } catch (err) {
      if (err instanceof ApiError && err.status === 0) {
        setSubmitError(CONTACT_DETAILS.formMessages.networkError);
      } else {
        setSubmitError(
          err instanceof ApiError ? err.message : CONTACT_DETAILS.formMessages.genericSubmitError,
        );
        if (err instanceof ApiError && err.fieldErrors) {
          setFieldErrors(err.fieldErrors);
        }
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div>
      <PageHeader
        kicker={CONTACT_DETAILS.pageHeader.kicker}
        title={CONTACT_DETAILS.pageHeader.title}
        accentWord={CONTACT_DETAILS.pageHeader.accentWord}
        description={CONTACT_DETAILS.pageHeader.description}
        currentPage={CONTACT_DETAILS.pageHeader.currentPage}
        backdropImage={backdropImage}
      />

      <section className="py-12 md:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <ContactDirectoryColumn contactDetails={CONTACT_DETAILS} />

            <div className="lg:col-span-7 space-y-6">
              <ContactEnquiryForm
                contactDetails={CONTACT_DETAILS}
                visibleLocalities={visibleLocalities}
                visibleTopics={visibleTopics}
                name={name}
                phone={phone}
                email={email}
                selectedBlock={selectedBlock}
                selectedTopic={selectedTopic}
                message={message}
                isSubmitting={isSubmitting}
                submitError={submitError}
                fieldErrors={fieldErrors}
                submittedMessage={submittedMessage}
                onNameChange={(val) => {
                  setName(val);
                  setFieldErrors((p) => ({ ...p, name: "" }));
                }}
                onPhoneChange={(val) => {
                  setPhone(val);
                  setFieldErrors((p) => ({ ...p, phone: "" }));
                }}
                onEmailChange={(val) => {
                  setEmail(val);
                  setFieldErrors((p) => ({ ...p, email: "" }));
                }}
                onBlockChange={setBlock}
                onTopicChange={setTopic}
                onMessageChange={(val) => {
                  setMessage(val);
                  setFieldErrors((p) => ({ ...p, message: "" }));
                }}
                onSubmit={handleSubmit}
                onResetSubmitted={() => {
                  setSubmittedMessage(null);
                  setMessage("");
                }}
              />

              <SundargarhMapCard locationMap={LOCATION_MAP} />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
