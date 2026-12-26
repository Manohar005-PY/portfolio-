# Manohar D — The Systems Atlas

Personal engineering portfolio built with Next.js App Router, TypeScript, Tailwind CSS v4, Motion, MDX, and Zod.

## Local Development
```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Production Check
```bash
npm run typecheck
npm run build
npm run start
```

## Content & Privacy
- Verified profile, public links, skills, education, and certifications live in `src/data/profile.ts` (Zod-validated).
- Project case studies live in `content/work/*.mdx` (Zod-validated frontmatter).
- Personal phone number is intentionally omitted from public pages and bundles. To enable a direct PDF download button on `/contact#resume`, place a **redacted** PDF at `public/manohar-d-resume.pdf` and set `redactedResumePdfPath: "/manohar-d-resume.pdf"` in `src/data/profile.ts`.
