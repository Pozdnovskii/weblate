import { defineArrayMember, defineField, defineType } from "sanity";
import { ComposeIcon } from "@sanity/icons/Compose";
import {
  translatedField,
  LANGUAGES,
  LANGUAGE_TITLES,
  DEFAULT_LOCALE,
} from "../lib/constants";
import type { Locale } from "@i18n/ui";

export const thought = defineType({
  name: "thought",
  title: "Thought",
  type: "document",
  icon: ComposeIcon,

  groups: [
    { name: "preview", title: "Preview" },
    { name: "seo", title: "SEO" },
    { name: "meta", title: "Meta" },
    { name: "content", title: "Content" },
  ],

  fields: [
    translatedField("title", "Title", { group: "preview" }),

    translatedField("description", "Description", {
      type: "text",
      rows: 3,
      group: "preview",
    }),

    defineField({
      name: "mainImage",
      title: "Main Image",
      type: "image",
      group: "preview",
      options: { hotspot: true },
      fields: [translatedField("alt", "Alt text", { required: false })],
      validation: (r) => r.required(),
    }),

    defineField({
      name: "slug",
      title: "Slugs",
      type: "object",
      group: "seo",
      fields: LANGUAGES.map((lang) =>
        defineField({
          name: lang,
          title: LANGUAGE_TITLES[lang as Locale],
          type: "slug",
          options: { source: `title.${lang}`, maxLength: 96 },
          validation:
            lang === DEFAULT_LOCALE ? (r) => r.required() : undefined,
        }),
      ),
    }),

    translatedField("metaTitle", "Meta Title", {
      required: false,
      group: "seo",
    }),
    translatedField("metaDescription", "Meta Description", {
      required: false,
      type: "text",
      rows: 3,
      group: "seo",
    }),

    defineField({
      name: "date",
      title: "Date",
      type: "date",
      group: "meta",
      initialValue: () => new Date().toISOString().slice(0, 10),
      validation: (r) => r.required(),
    }),

    defineField({
      name: "order",
      title: "Order",
      type: "number",
      group: "meta",
      description: "Lower numbers appear first",
      initialValue: 100,
      validation: (r) => r.required(),
    }),

    defineField({
      name: "sanityDisclosure",
      title: "Sanity disclosure",
      description:
        "Adds a short line at the end: Ivan is a Sanity Pioneer and may receive benefits from Sanity. Required by the program terms for posts about Sanity published after joining.",
      type: "boolean",
      group: "meta",
      initialValue: false,
    }),

    defineField({
      name: "faq",
      title: "FAQ",
      type: "array",
      group: "content",
      of: [
        defineArrayMember({
          type: "object",
          name: "faqItem",
          title: "FAQ Item",
          fields: [
            translatedField("question", "Question"),
            translatedField("answer", "Answer", { type: "text", rows: 3 }),
          ],
          preview: {
            select: { title: `question.${DEFAULT_LOCALE}` },
            prepare: ({ title }) => ({ title: title ?? "Question" }),
          },
        }),
      ],
    }),

    defineField({
      name: "body",
      title: "Body",
      type: "object",
      group: "content",
      fields: LANGUAGES.map((lang) =>
        defineField({
          name: lang,
          title: LANGUAGE_TITLES[lang as Locale],
          type: "array",
          of: [
            defineArrayMember({
              type: "block",
              styles: [
                { title: "Normal", value: "normal" },
                { title: "H2", value: "h2" },
                { title: "H3", value: "h3" },
                { title: "H4", value: "h4" },
                { title: "Quote", value: "blockquote" },
              ],
              lists: [
                { title: "Bullet", value: "bullet" },
                { title: "Numbered", value: "number" },
              ],
              marks: {
                decorators: [
                  { title: "Bold", value: "strong" },
                  { title: "Italic", value: "em" },
                  { title: "Code", value: "code" },
                ],
                annotations: [
                  defineField({
                    name: "link",
                    type: "object",
                    title: "Link",
                    fields: [
                      defineField({
                        name: "href",
                        type: "url",
                        title: "URL",
                        validation: (r) =>
                          r.uri({
                            allowRelative: true,
                            scheme: ["http", "https", "mailto", "tel"],
                          }),
                      }),
                      defineField({
                        name: "blank",
                        type: "boolean",
                        title: "Open in new tab",
                        initialValue: false,
                      }),
                    ],
                  }),
                ],
              },
            }),
            defineArrayMember({
              type: "object",
              name: "contacts",
              title: "Contact icons",
              description: "The site's contact icons, as in the Contacts section.",
              // An object needs a field; this one only labels the block in Studio.
              fields: [defineField({ name: "label", type: "string", hidden: true })],
              preview: { prepare: () => ({ title: "Contact icons" }) },
            }),
            defineArrayMember({
              type: "image",
              options: { hotspot: true },
              fields: [
                defineField({ name: "alt", title: "Alt text", type: "string" }),
                defineField({ name: "caption", title: "Caption", type: "string" }),
              ],
            }),
          ],
        }),
      ),
    }),
  ],

  orderings: [
    {
      title: "Order",
      name: "order",
      by: [
        { field: "order", direction: "asc" },
        { field: "date", direction: "desc" },
      ],
    },
    {
      title: "Newest first",
      name: "dateDesc",
      by: [{ field: "date", direction: "desc" }],
    },
  ],

  preview: {
    select: {
      title: `title.${DEFAULT_LOCALE}`,
      media: "mainImage",
      date: "date",
      order: "order",
    },
    prepare: ({ title, media, date, order }) => ({
      title: title ?? "Untitled",
      subtitle: [
        order != null ? `#${order}` : null,
        date ? new Date(date).toLocaleDateString("en-GB") : null,
      ]
        .filter(Boolean)
        .join(" · "),
      media,
    }),
  },
});
