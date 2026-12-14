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
                submittedMessage={submittedMessage}
                onNameChange={setName}
                onPhoneChange={setPhone}
                onEmailChange={setEmail}
                onBlockChange={setBlock}
                onTopicChange={setTopic}
                onMessageChange={setMessage}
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
