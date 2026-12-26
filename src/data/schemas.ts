import { z } from "zod";

const publicUrlSchema = z
  .string()
  .min(1)
  .refine(
    (v) => v.startsWith("https://") || v.startsWith("http://") || v.startsWith("mailto:"),
    { message: "Must be a valid http(s) or mailto URL" }
  );

export const ProjectStatusSchema = z.enum([
  "deployed",
  "ci-validated",
  "foundation",
  "rest-api",
]);

export const ProjectLayerSchema = z.enum([
  "distributed",
  "messaging",
  "security",
  "api",
]);

export const ProjectMetricSchema = z.object({
  label: z.string().min(1),
  value: z.string().min(1),
  context: z.string().min(1),
});

export const ProjectLabAnchorSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  href: z.string().startsWith("/lab#"),
});

export const ProjectTocItemSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
});

export const ProjectFrontmatterSchema = z.object({
  slug: z.string().min(1),
  index: z.string().min(2),
  title: z.string().min(1),
  subtitle: z.string().min(1),
  summary: z.string().min(1),
  status: ProjectStatusSchema,
  statusLabel: z.string().min(1),
  statusNote: z.string().min(1),
  projectType: z.string().min(1),
  role: z.string().min(1),
  layers: z.array(ProjectLayerSchema).min(1),
  stack: z.array(z.string().min(1)).min(1),
  primaryPersistence: z.string().min(1),
  reliabilityMechanism: z.string().min(1),
  testsSummary: z.string().min(1),
  repoUrl: publicUrlSchema,
  liveUrl: publicUrlSchema.optional(),
  labAnchors: z.array(ProjectLabAnchorSchema).default([]),
  keyMetrics: z.array(ProjectMetricSchema).default([]),
  diagramId: z.enum(["flowforge", "orderflow", "kage", "incidenthub"]),
  toc: z.array(ProjectTocItemSchema).min(1),
  resumeBullets: z.array(z.string().min(1)).min(1),
  layoutVariant: z.enum(["wide-ledger", "asymmetric-split", "strata-band", "contract-sheet"]),
  featuredOrder: z.number().int().positive(),
});

export type ProjectStatus = z.infer<typeof ProjectStatusSchema>;
export type ProjectLayer = z.infer<typeof ProjectLayerSchema>;
export type ProjectFrontmatter = z.infer<typeof ProjectFrontmatterSchema>;

export const SkillItemSchema = z.object({
  name: z.string().min(1),
  projectSlug: z.string().optional(),
  projectLabel: z.string().optional(),
});

export const SkillGroupSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  note: z.string().min(1),
  items: z.array(SkillItemSchema).min(1),
});

export const PublicChannelSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  handle: z.string().min(1),
  href: publicUrlSchema,
  description: z.string().min(1),
  copyableValue: z.string().optional(),
});

export const ProfileSchema = z.object({
  name: z.string().min(1),
  wordmark: z.string().min(1),
  targetRole: z.string().min(1),
  location: z.string().min(1),
  email: z.string().email(),
  heroHeadline: z.string().min(1),
  heroSupport: z.string().min(1),
  summaryShort: z.string().min(1),
  ethosQuote: z.string().min(1),
  redactedResumePdfPath: z.string().nullable(),
  education: z.object({
    degree: z.string().min(1),
    institution: z.string().min(1),
    location: z.string().min(1),
    timeline: z.string().min(1),
    cgpa: z.string().min(1),
  }),
  certifications: z.array(
    z.object({
      title: z.string().min(1),
      issuer: z.string().min(1),
    })
  ),
  principles: z.array(
    z.object({
      index: z.string().min(2),
      title: z.string().min(1),
      detail: z.string().min(1),
    })
  ),
  skills: z.array(SkillGroupSchema).min(1),
  channels: z.array(PublicChannelSchema).min(1),
});

export type Profile = z.infer<typeof ProfileSchema>;
