import assert from "node:assert/strict";
import { afterEach, describe, it } from "node:test";
import { confirmBooking } from "./route.ts";
import { proposeBooking, verifyBookingProposal } from "../../../lib/tools/propose-booking.ts";

const originalSecret = process.env.BOOKING_PROPOSAL_SECRET;

afterEach(() => {
  if (originalSecret === undefined) {
    delete process.env.BOOKING_PROPOSAL_SECRET;
  } else {
    process.env.BOOKING_PROPOSAL_SECRET = originalSecret;
  }
});

function request(body: unknown, contentType = "application/json") {
  return new Request("http://localhost/api/bookings", {
    method: "POST",
    headers: { "content-type": contentType },
    body: JSON.stringify(body),
  });
}

function signedProposal() {
  process.env.BOOKING_PROPOSAL_SECRET = "a-secure-test-secret-with-at-least-32-characters";
  const result = proposeBooking(
    { packageId: "pattaya-eco", date: "2026-12-12" },
    new Date("2026-12-07T12:00:00.000Z"),
  );
  assert.equal(result.found, true);
  if (!result.found) {
    throw new Error("Expected a proposal");
  }
  return result.proposal;
}

describe("POST /api/bookings", () => {
  it("requires explicit JSON confirmation with a valid signed proposal", async () => {
    const nonJson = await confirmBooking(request({}, "text/plain"));
    const malformed = await confirmBooking(request({}));
    const proposal = signedProposal();
    const invalid = await confirmBooking(
      request({ proposal: { ...proposal, signature: `${proposal.signature.slice(0, -1)}x` } }),
    );

    assert.equal(nonJson.status, 415);
    assert.equal(malformed.status, 400);
    assert.equal(invalid.status, 400);
  });

  it("saves a verified proposal once and reports replay attempts", async () => {
    const proposal = signedProposal();
    const confirmed = await confirmBooking(request({ proposal }), {
      verify: (input) => verifyBookingProposal(input, new Date("2026-12-07T12:01:00.000Z")),
      save: async () => "created",
    });
    const replayed = await confirmBooking(request({ proposal }), {
      verify: (input) => verifyBookingProposal(input, new Date("2026-12-07T12:01:00.000Z")),
      save: async () => "replayed",
    });

    assert.equal(confirmed.status, 201);
    assert.deepEqual(await confirmed.json(), {
      booking: { packageName: "ECO", date: "2026-12-12", price: "฿9,500 per person" },
    });
    assert.equal(replayed.status, 409);
  });

  it("rejects expired proposals and never calls storage", async () => {
    const proposal = signedProposal();
    let writes = 0;
    const response = await confirmBooking(request({ proposal }), {
      verify: (input) => verifyBookingProposal(input, new Date("2026-12-07T12:16:00.000Z")),
      save: async () => {
        writes += 1;
        return "created";
      },
    });

    assert.equal(response.status, 400);
    assert.equal(writes, 0);
  });
});
