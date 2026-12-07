import { z } from "zod";
import { saveConfirmedBooking, type BookingSaveResult } from "../../../lib/db/bookings.ts";
import {
  bookingProposalSchema,
  verifyBookingProposal,
  type BookingProposal,
} from "../../../lib/tools/propose-booking.ts";

const requestSchema = z.object({ proposal: bookingProposalSchema }).strict();
const userFacingError =
  "Something went wrong on our side. Try again, or reach the team directly.";

type ConfirmDependencies = {
  save: (booking: BookingProposal["payload"]) => Promise<BookingSaveResult>;
  verify: typeof verifyBookingProposal;
};

const defaultDependencies: ConfirmDependencies = {
  save: saveConfirmedBooking,
  verify: verifyBookingProposal,
};

export async function confirmBooking(
  request: Request,
  dependencies: ConfirmDependencies = defaultDependencies,
) {
  if (request.headers.get("content-type")?.split(";")[0] !== "application/json") {
    return Response.json({ error: "Send a JSON booking confirmation." }, { status: 415 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid booking confirmation." }, { status: 400 });
  }

  const parsed = requestSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ error: "Invalid booking confirmation." }, { status: 400 });
  }

  const verified = dependencies.verify(parsed.data.proposal);
  if (!verified.valid) {
    return Response.json(
      { error: "This booking proposal is no longer valid. Please choose a new date." },
      { status: 400 },
    );
  }

  try {
    const result = await dependencies.save(verified.proposal.payload);
    if (result === "replayed") {
      return Response.json({ error: "This booking has already been confirmed." }, { status: 409 });
    }

    return Response.json(
      {
        booking: {
          packageName: verified.proposal.payload.packageName,
          date: verified.proposal.payload.date,
          price: verified.proposal.payload.price,
        },
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Booking confirmation failed", {
      errorName: error instanceof Error ? error.name : "UnknownError",
    });
    return Response.json({ error: userFacingError }, { status: 503 });
  }
}

export function POST(request: Request) {
  return confirmBooking(request);
}
