import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { ProjectFrontmatterSchema, type ProjectFrontmatter } from "@/data/schemas";

const WORK_CONTENT_DIR = path.join(process.cwd(), "content", "work");

export interface ProjectRecord {
  frontmatter: ProjectFrontmatter;
  content: string;
}

export function getAllProjects(): ProjectRecord[] {
  const files = fs
    .readdirSync(WORK_CONTENT_DIR)
    .filter((file) => file.endsWith(".mdx"));

  const projects = files.map((file) => {
    const raw = fs.readFileSync(path.join(WORK_CONTENT_DIR, file), "utf8");
    const { data, content } = matter(raw);
    const frontmatter = ProjectFrontmatterSchema.parse(data);
    return { frontmatter, content };
  });

  return projects.sort(
    (a, b) => a.frontmatter.featuredOrder - b.frontmatter.featuredOrder
  );
}

export function getProjectBySlug(slug: string): ProjectRecord | null {
  const filePath = path.join(WORK_CONTENT_DIR, `${slug}.mdx`);
  if (!fs.existsSync(filePath)) return null;
  const raw = fs.readFileSync(filePath, "utf8");
  const { data, content } = matter(raw);
  const frontmatter = ProjectFrontmatterSchema.parse(data);
  return { frontmatter, content };
}

export function getAllProjectSlugs(): string[] {
  return getAllProjects().map((p) => p.frontmatter.slug);
}
