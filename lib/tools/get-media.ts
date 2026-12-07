import { z } from "zod";
import media from "../../data/media.json" with { type: "json" };

export const getMediaInputSchema = z
  .object({
    experienceId: z.string().trim().min(1).optional(),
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
