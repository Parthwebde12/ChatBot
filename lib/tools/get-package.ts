import { z } from "zod";
import packages from "../../data/packages.json" with { type: "json" };

export const getPackageInputSchema = z
  .object({
    id: z
      .string()
      .trim()
      .min(1)
      .describe("Package ID such as pattaya-eco, or the exact package name such as ECO."),
  })
  .strict();

export function getPackage(input: unknown) {
  const { id } = getPackageInputSchema.parse(input);
  const wanted = id.toLowerCase();
  const packageDetails = packages.find(
    (item) => item.id.toLowerCase() === wanted || item.name.toLowerCase() === wanted,
  );

  if (!packageDetails) {
    return { found: false } as const;
  }

  return { found: true, package: packageDetails } as const;
}