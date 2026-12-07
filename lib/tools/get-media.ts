import { z } from "zod";
import mediaSnapshot from "../../data/media.json" with { type: "json" };

const mediaItemSchema = z.discriminatedUnion("type", [
  z
    .object({
      type: z.literal("image"),
      url: z.string().url(),
      alt: z.string().trim().min(1),
    })
    .strict(),
  z
    .object({
      type: z.literal("video"),
      url: z.string().url(),
      posterUrl: z.string().url(),
      alt: z.string().trim().min(1),
    })
    .strict(),
]);

const mediaSchema = z.array(
  z
    .object({
      id: z.string().trim().min(1),
      experienceId: z.string().trim().min(1).nullable(),
      type: z.literal("gallery"),
      title: z.string().trim().min(1),
      items: z.array(mediaItemSchema),
      sourceUrl: z.string().url(),
    })
    .strict(),
);

const media = mediaSchema.parse(mediaSnapshot);

export type MediaRecord = z.infer<typeof mediaSchema>[number];
export type MediaItem = z.infer<typeof mediaItemSchema>;

export const getMediaInputSchema = z
  .object({
        experienceId: z
      .string()
      .trim()
      .optional()
      .describe("Optional exact experience ID. Omit this field to get everything."),
  })
  .strict();

export function getMedia(input: unknown = {}) {
  const { experienceId } = getMediaInputSchema.parse(input);
  const matches = media.filter(
    (item) =>
      (!experienceId || item.experienceId === experienceId) &&
      item.items.length > 0,
  );

  if (matches.length === 0) {
    return { found: false } as const;
  }

  return { found: true, media: matches } as const;
}
