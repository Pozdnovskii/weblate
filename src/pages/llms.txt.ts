import type { APIRoute } from "astro";

import { languages, ui } from "@i18n/ui";
import {
  getContacts,
  getProjects,
  getServiceCards,
  getThoughtCards,
} from "@lib/queries";

/**
 * /llms.txt (llmstxt.org): a Markdown map of the site for AI assistants, built
 * from Sanity so new articles and projects appear on the next deploy. Lighthouse's
 * agentic audit wants an H1 and real Markdown links, not bare URLs.
 */
const SITE = "https://weblateweb.dev";

const CONTACT_NAMES = {
  contra: "Contra",
  upwork: "Upwork",
  github: "GitHub",
  linkedin: "LinkedIn",
  telegram: "Telegram",
  email: "Email",
} as const;

const line = (s: string) => s.replace(/\s+/g, " ").trim();

export const GET: APIRoute = async () => {
  const [services, thoughts, projects, contacts] = await Promise.all([
    getServiceCards("en"),
    getThoughtCards("en"),
    getProjects("en"),
    getContacts(),
  ]);
  const t = ui.en;

  const md = [
    "# Ivan Pozdnovskii: Web Developer",
    "",
    `> ${t["meta.description"]}`,
    "",
    "Freelance web developer based in Sofia, Bulgaria, working remotely with clients worldwide. Main stack: Astro, Sanity and Cloudflare. The site has an AI chat that answers questions about Ivan's services, projects and articles.",
    "",
    "## Services",
    "",
    ...services.map((s) => `- [${s.title}](${SITE}/#services): ${line(s.paragraphs[0] ?? "")}`),
    "",
    "## Articles",
    "",
    ...thoughts.map((a) => `- [${a.title}](${SITE}/thoughts/${a.slug}): ${line(a.description)}`),
    "",
    "## Projects",
    "",
    ...projects.map((p) => {
      const link = p.link ?? `${SITE}/#projects`;
      const caseStudy = p.caseStudySlug
        ? ` [Read the case study](${SITE}/thoughts/${p.caseStudySlug}).`
        : "";
      return `- [${p.title}](${link}): ${line(p.description)}${caseStudy}`;
    }),
    "",
    "## Contacts",
    "",
    ...contacts.map((c) => `- [${CONTACT_NAMES[c.platform]}](${c.url})`),
    "",
    "## Optional",
    "",
    ...Object.entries(languages)
      .filter(([code]) => code !== "en")
      .map(([code, name]) => `- [${name} version](${SITE}/${code})`),
    `- [Sitemap](${SITE}/sitemap-index.xml)`,
    "",
  ].join("\n");

  return new Response(md, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
};
