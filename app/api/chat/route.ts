import {
  convertToModelMessages,
  RetryError,
  stepCountIs,
  streamText,
  type UIMessage,
} from "ai";
import { createOpenRouter } from "@openrouter/ai-sdk-provider";
import { z } from "zod";
import { systemPrompt } from "../../../lib/prompts/system.ts";
import { chatTools } from "../../../lib/tools/ai-tools.ts";

export const maxDuration = 30;

const MAX_REQUEST_BYTES = 32_768;
const MAX_MESSAGES = 40;
const MAX_USER_TURNS = 12;

const requestSchema = z
  .object({
    messages: z.array(z.unknown()).min(1).max(MAX_MESSAGES),
  })
  .passthrough();

const messageRoleSchema = z
  .object({
    role: z.enum(["user", "assistant"]),
  })
  .passthrough();

const userMessageSchema = z
  .object({
    id: z.string().trim().min(1).max(128),
    role: z.literal("user"),
    parts: z
      .array(
        z
          .object({
            type: z.literal("text"),
            text: z.string().trim().min(1).max(4_000),
          })
          .strict(),
      )
      .min(1)
      .max(4),
  })
  .strict();

const freeModelIdSchema = z
  .string()
  .trim()
  .min(1)
  .refine(
    (modelId) => modelId === "openrouter/free" || modelId.endsWith(":free"),
  );

const configurationSchema = z
  .object({
    apiKey: z.string().trim().min(1),
    model: freeModelIdSchema,
    fallbackModel: freeModelIdSchema,
  })
  .refine(({ model, fallbackModel }) => model !== fallbackModel);

const errorResponse = (status: number, message: string) =>
  Response.json({ error: message }, { status });

const userFacingError =
  "Something went wrong on our side. Try again, or reach the team directly.";

type ProviderErrorDetails = {
  statusCode?: number;
  responseBody?: unknown;
};

export async function POST(request: Request) {
  const contentType = request.headers
    .get("content-type")
    ?.split(";")[0]
    .trim()
    .toLowerCase();

  if (contentType !== "application/json") {
    return errorResponse(415, "Send a JSON chat request.");
  }

  const contentLength = Number(request.headers.get("content-length"));
  if (Number.isFinite(contentLength) && contentLength > MAX_REQUEST_BYTES) {
    return errorResponse(413, "Chat request is too large.");
  }

  const rawBody = await request.text();
  if (new TextEncoder().encode(rawBody).byteLength > MAX_REQUEST_BYTES) {
    return errorResponse(413, "Chat request is too large.");
  }

  let body: unknown;
  try {
    body = JSON.parse(rawBody) as unknown;
  } catch (error) {
    if (error instanceof SyntaxError) {
      return errorResponse(400, "Invalid chat request.");
    }
    throw error;
  }

  const parsedRequest = requestSchema.safeParse(body);
  if (!parsedRequest.success) {
    return errorResponse(400, "Invalid chat request.");
  }

  const userMessages: UIMessage[] = [];

  for (const candidate of parsedRequest.data.messages) {
    const roleResult = messageRoleSchema.safeParse(candidate);
    if (!roleResult.success) {
      return errorResponse(400, "Invalid chat request.");
    }

    if (roleResult.data.role === "assistant") {
      continue;
    }

    const messageResult = userMessageSchema.safeParse(candidate);
    if (!messageResult.success) {
      return errorResponse(400, "Invalid chat request.");
    }

    userMessages.push(messageResult.data);
  }

  if (userMessages.length === 0) {
    return errorResponse(400, "Add a message before sending.");
  }

  const config = configurationSchema.safeParse({
    apiKey: process.env.OPENROUTER_API_KEY,
    model: process.env.OPENROUTER_MODEL,
    fallbackModel: process.env.OPENROUTER_FALLBACK_MODEL,
  });

  if (!config.success) {
    return errorResponse(503, userFacingError);
  }

  const openrouter = createOpenRouter({
    apiKey: config.data.apiKey,
    compatibility: "strict",
  });

  const result = streamText({
    model: openrouter(config.data.model, {
      models: [config.data.fallbackModel],
    }),
    instructions: systemPrompt,
    messages: await convertToModelMessages(userMessages.slice(-MAX_USER_TURNS)),
    tools: chatTools,
    stopWhen: stepCountIs(5),
    toolCallConcurrency: 1,
    maxOutputTokens: 512,
    temperature: 0,
    maxRetries: 1,
    streamRetries: 1,
    timeout: {
      totalMs: 27_000,
      firstChunkMs: 15_000,
    },
    abortSignal: request.signal,
    onError: ({ error }) => {
      const isRetryError = RetryError.isInstance(error);
      const cause = isRetryError ? error.lastError : error;
      const details = cause as ProviderErrorDetails;

      console.error("Chat model request failed", {
        errorName: error instanceof Error ? error.name : "UnknownError",
        reason: isRetryError ? error.reason : undefined,
        statusCode: details?.statusCode,
        message: cause instanceof Error ? cause.message : String(cause),
        responseBody: details?.responseBody,
      });
    },
  });

  return result.toUIMessageStreamResponse({
    onError: () => userFacingError,
  });
}