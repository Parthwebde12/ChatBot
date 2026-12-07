import { tool } from "ai";
import { getFaq, getFaqInputSchema } from "./get-faq.ts";
import { getMedia, getMediaInputSchema } from "./get-media.ts";
import { getPackage, getPackageInputSchema } from "./get-package.ts";
import { getPolicy, getPolicyInputSchema } from "./get-policy.ts";
import { listPackages, listPackagesInputSchema } from "./list-packages.ts";
import { proposeBooking, proposeBookingInputSchema } from "./propose-booking.ts";
import { requestHuman, requestHumanInputSchema } from "./request-human.ts";

export const chatTools = {
  listPackages: tool({
    description:
      "List packages from the local site snapshot. Optionally filter by an exact experience ID.",
    inputSchema: listPackagesInputSchema,
    execute: listPackages,
  }),
  getPackage: tool({
    description: "Get one package by its exact ID from the local site snapshot.",
    inputSchema: getPackageInputSchema,
    execute: getPackage,
  }),
  getFaq: tool({
    description: "Read FAQ records from the local site snapshot.",
    inputSchema: getFaqInputSchema,
    execute: getFaq,
  }),
  getPolicy: tool({
    description: "Read policy records from the local site snapshot.",
    inputSchema: getPolicyInputSchema,
    execute: getPolicy,
  }),
  getMedia: tool({
    description:
      "Read available local photos or videos. Return not-found when none are recorded.",
    inputSchema: getMediaInputSchema,
    execute: getMedia,
  }),
  proposeBooking: tool({
    description:
      "Create a non-binding, signed 15-minute booking proposal for a selected local package and date. It never saves a booking.",
    inputSchema: proposeBookingInputSchema,
    execute: (input) => proposeBooking(input),
  }),
  requestHuman: tool({
    description:
      "Return the human contact options recorded in the local site snapshot. This does not send a request.",
    inputSchema: requestHumanInputSchema,
    execute: requestHuman,
  }),
};
