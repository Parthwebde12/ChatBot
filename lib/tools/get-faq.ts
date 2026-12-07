import { z } from "zod";
import faqs from "../../data/faqs.json" with { type: "json" };

export const getFaqInputSchema = z
  .object({
       experienceId: z
      .string()
      .trim()
      .optional()
      .describe("Optional exact experience ID. Omit this field to get everything."),
  })
  .strict();

export function getFaq(input: unknown = {}) {
  const { experienceId } = getFaqInputSchema.parse(input);
  const matches = experienceId
    ? faqs.filter((item) => item.experienceId === experienceId)
    : faqs;

  if (matches.length === 0) {
    return { found: false } as const;
  }

  return { found: true, faqs: matches } as const;
}
