import { CMS_SCHEMAS_CONTACT } from "./cmsSchemasContact";
import { CMS_SCHEMAS_CORE } from "./cmsSchemasCore";
import { CMS_SCHEMAS_DISTRICT } from "./cmsSchemasDistrict";
import type { CmsSectionGroup, CmsSectionSchema } from "./cmsSchemaTypes";

export type {
  CmsFieldSchema,
  CmsFieldType,
  CmsSectionGroup,
  CmsSectionSchema,
} from "./cmsSchemaTypes";

export const CMS_SECTION_GROUPS: CmsSectionGroup[] = [
  "Media & News",
  "Events & Trials",
  "Home & Branding",
  "About & Leadership",
  "Dojos & Localities",
  "Achievements",
  "FAQs & Contact",
];

export const CMS_SCHEMAS: CmsSectionSchema[] = [
  ...CMS_SCHEMAS_CORE,
  ...CMS_SCHEMAS_DISTRICT,
  ...CMS_SCHEMAS_CONTACT,
];

export function getCmsSchemaByKey(key: string): CmsSectionSchema | undefined {
  return CMS_SCHEMAS.find((s) => s.key === key);
}
