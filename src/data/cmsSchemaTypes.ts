export type CmsFieldType =
  | "text"
  | "textarea"
  | "url"
  | "image"
  | "date"
  | "boolean"
  | "number"
  | "select"
  | "list";

export interface CmsFieldSchema {
  name: string;
  label: string;
  type: CmsFieldType;
  required?: boolean;
  maxLength?: number;
  options?: string[];
  placeholder?: string;
  hint?: string;
  editPermission?: string;
  approvePermission?: string;
}

export type CmsSectionGroup =
  | "Home & Branding"
  | "About & Leadership"
  | "Dojos & Localities"
  | "Events & Trials"
  | "Media & News"
  | "Achievements"
  | "FAQs & Contact";

export interface CmsSectionSchema {
  key: string;
  label: string;
  kind: "one" | "many";
  group: CmsSectionGroup;
  description: string;
  primaryField: string;
  secondaryField?: string;
  fields: CmsFieldSchema[];
}
