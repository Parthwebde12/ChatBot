import { z } from "zod";
import policies from "../../data/policies.json" with { type: "json" };

export const getPolicyInputSchema = z
  .object({
    experienceId: z.string().trim().min(1).optional(),
  })
  .strict();

export function getPolicy(input: unknown = {}) {
  const { experienceId } = getPolicyInputSchema.parse(input);
  const matches = experienceId
    ? policies.filter((item) => item.experienceId === experienceId)
    : policies;

  if (matches.length === 0) {
    return { found: false } as const;
  }

  return { found: true, policies: matches } as const;
}
