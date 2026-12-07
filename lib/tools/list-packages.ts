import { z } from "zod";
import packages from "../../data/packages.json" with { type: "json" };

export type PackageRecord = (typeof packages)[number];

export const listPackagesInputSchema = z
  .object({
        experienceId: z
      .string()
      .trim()
      .optional()
      .describe("Optional exact experience ID. Omit this field to get everything."),
  })
  .strict();

export function listPackages(input: unknown = {}) {
  const { experienceId } = listPackagesInputSchema.parse(input);
  const matches = experienceId
    ? packages.filter((item) => item.experienceId === experienceId)
    : packages;

  if (matches.length === 0) {
    return { found: false } as const;
  }

  return { found: true, packages: matches } as const;
}
