import { z } from "zod";
import contact from "../../data/contact.json" with { type: "json" };

export const requestHumanInputSchema = z.object({}).strict();

export function requestHuman(input: unknown = {}) {
  requestHumanInputSchema.parse(input);

  if (contact.channels.length === 0) {
    return { found: false } as const;
  }

  return { found: true, channels: contact.channels } as const;
}
