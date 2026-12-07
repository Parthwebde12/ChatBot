import { neon } from "@neondatabase/serverless";
import type { BookingProposal } from "../tools/propose-booking.ts";

type ConfirmedBooking = BookingProposal["payload"];

export type BookingSaveResult = "created" | "replayed";

export async function saveConfirmedBooking(
  booking: ConfirmedBooking,
): Promise<BookingSaveResult> {
  const databaseUrl = process.env.DATABASE_URL?.trim();

  if (!databaseUrl) {
    throw new Error("Booking storage is unavailable.");
  }

  const sql = neon(databaseUrl);
  await sql`
    CREATE TABLE IF NOT EXISTS bookings (
      proposal_id UUID PRIMARY KEY,
      package_id TEXT NOT NULL,
      package_name TEXT NOT NULL,
      jump_date DATE NOT NULL,
      price TEXT NOT NULL,
      confirmed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;
  const rows = await sql`
    INSERT INTO bookings (proposal_id, package_id, package_name, jump_date, price)
    VALUES (${booking.proposalId}, ${booking.packageId}, ${booking.packageName}, ${booking.date}, ${booking.price})
    ON CONFLICT (proposal_id) DO NOTHING
    RETURNING proposal_id
  `;

  return rows.length === 1 ? "created" : "replayed";
}
