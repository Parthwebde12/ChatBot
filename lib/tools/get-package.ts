import { z } from "zod";
import packages from "../../data/packages.json" with { type: "json" };

export const getPackageInputSchema = z
  .object({
    id: z.string().trim().min(1),
  })
  .strict();

export function getPackage(input: unknown) {
  const { id } = getPackageInputSchema.parse(input);
  const packageDetails = packages.find((item) => item.id === id);

  if (!packageDetails) {
    return { found: false } as const;
  }

  return { found: true, package: packageDetails } as const;
}
