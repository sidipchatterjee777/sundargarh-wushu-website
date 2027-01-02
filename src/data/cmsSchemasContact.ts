import type { CmsSectionSchema } from "./cmsSchemaTypes";

export const CMS_SCHEMAS_CONTACT: CmsSectionSchema[] = [
  {
    key: "contact",
    label: "Contact Details",
    kind: "one",
    group: "FAQs & Contact",
    description: "District Secretariat & WAO State Office public contact info.",
    primaryField: "secretariatTitle",
    fields: [
      {
        name: "secretariatTitle",
        label: "Secretariat Title",
        type: "text",
        required: true,
        maxLength: 100,
      },
      { name: "secretariatLocation", label: "Location", type: "text", maxLength: 120 },
      { name: "secretariatPhoneStatus", label: "Phone Status Text", type: "text", maxLength: 120 },
      { name: "secretariatEmailStatus", label: "Email Status Text", type: "text", maxLength: 120 },
      { name: "waoTitle", label: "WAO Office Title", type: "text", maxLength: 100 },
      { name: "waoAddress", label: "WAO Office Address", type: "textarea", maxLength: 240 },
      { name: "waoWebsiteUrl", label: "WAO Website URL", type: "url" },
    ],
  },
  {
    key: "map",
    label: "District Location Map",
    kind: "one",
    group: "FAQs & Contact",
    description: "Primary district map coordinates and Google Maps link.",
    primaryField: "title",
    fields: [
      { name: "title", label: "Map Card Title", type: "text", required: true, maxLength: 100 },
      { name: "primaryVenueSummary", label: "Primary Venue Summary", type: "text", maxLength: 160 },
      { name: "latitude", label: "Latitude", type: "number", required: true },
      { name: "longitude", label: "Longitude", type: "number", required: true },
      { name: "googleMapsUrl", label: "HTTPS Google Maps URL", type: "url", required: true },
      { name: "ctaLabel", label: "Button Label", type: "text", maxLength: 40 },
    ],
  },
  {
    key: "topics",
    label: "Enquiry Topics",
    kind: "many",
    group: "FAQs & Contact",
    description: "Options inside the public Contact enquiry dropdown.",
    primaryField: "label",
    secondaryField: "slug",
    fields: [
      { name: "id", label: "Topic ID", type: "text", required: true, maxLength: 30 },
      { name: "slug", label: "URL Slug", type: "text", maxLength: 30 },
      { name: "label", label: "Topic Label", type: "text", required: true, maxLength: 80 },
    ],
  },
];
