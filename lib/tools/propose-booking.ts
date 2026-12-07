import { createHmac, randomUUID, timingSafeEqual } from "node:crypto";
import { z } from "zod";
import packages from "../../data/packages.json" with { type: "json" };

const proposalLifetimeMs = 15 * 60 * 1_000;
const bookingWindowDays = 365;

export const proposeBookingInputSchema = z
  .object({
    packageId: z.string().trim().min(1),
    date: z.string().date(),
  })
  .strict();

const proposalPayloadSchema = z
  .object({
    version: z.literal(1),
    proposalId: z.string().uuid(),
    packageId: z.string(),
    packageName: z.string(),
    date: z.string().date(),
    price: z.string(),
    expiresAt: z.string().datetime(),
  })
  .strict();

export const bookingProposalSchema = z
  .object({
    payload: proposalPayloadSchema,
    signature: z.string().regex(/^[A-Za-z0-9_-]{43}$/),
  })
  .strict();

export type BookingProposal = z.infer<typeof bookingProposalSchema>;

function bookingSecret() {
  const secret = process.env.BOOKING_PROPOSAL_SECRET?.trim();

  if (!secret || secret.length < 32) {
    return null;
  }

  return secret;
}

function signPayload(payload: BookingProposal["payload"], secret: string) {
  return createHmac("sha256", secret)
    .update(JSON.stringify(payload))
    .digest("base64url");
}

function isDateAvailableToPropose(date: string, now: Date) {
  const selectedDate = new Date(`${date}T00:00:00.000Z`);
  const today = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()),
  );
  const latestDate = new Date(today);
  latestDate.setUTCDate(latestDate.getUTCDate() + bookingWindowDays);

  return selectedDate >= today && selectedDate <= latestDate;
}

export function proposeBooking(input: unknown, now = new Date()) {
  const { packageId, date } = proposeBookingInputSchema.parse(input);
  const packageInfo = packages.find((item) => item.id === packageId);

  if (!packageInfo) {
    return { found: false } as const;
  }

  if (!isDateAvailableToPropose(date, now)) {
    return { found: false, reason: "date-unavailable" } as const;
  }

  const secret = bookingSecret();
  if (!secret) {
    return { found: false, reason: "unavailable" } as const;
  }

  const payload = {
    version: 1 as const,
    proposalId: randomUUID(),
    packageId: packageInfo.id,
    packageName: packageInfo.name,
    date,
    price: packageInfo.price,
    expiresAt: new Date(now.getTime() + proposalLifetimeMs).toISOString(),
  };

  return {
    found: true,
    proposal: {
      payload,
      signature: signPayload(payload, secret),
    },
  } as const;
}

export function verifyBookingProposal(input: unknown, now = new Date()) {
  const parsed = bookingProposalSchema.safeParse(input);
  const secret = bookingSecret();

  if (!parsed.success || !secret) {
    return { valid: false } as const;
  }

  const expectedSignature = signPayload(parsed.data.payload, secret);
  const signatureMatches = timingSafeEqual(
    Buffer.from(parsed.data.signature),
    Buffer.from(expectedSignature),
  );
  const packageInfo = packages.find(
    (item) => item.id === parsed.data.payload.packageId,
  );

  if (
    !signatureMatches ||
    new Date(parsed.data.payload.expiresAt) <= now ||
    !packageInfo ||
    packageInfo.name !== parsed.data.payload.packageName ||
    packageInfo.price !== parsed.data.payload.price ||
    !isDateAvailableToPropose(parsed.data.payload.date, now)
  ) {
    return { valid: false } as const;
  }

  return { valid: true, proposal: parsed.data } as const;
}
