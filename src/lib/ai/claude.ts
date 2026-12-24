import type Anthropic from "@anthropic-ai/sdk";

/**
 * The model behind every AI tool and the site assistant. Claude Haiku 5.5:
 * about a tenth of Haiku 4.5's price for these short prompts. It thinks
 * adaptively by default, so responses can start with `thinking` blocks and
 * thinking counts toward `max_tokens` — read replies with `replyText`.
 */
export const AI_MODEL = "claude-haiku-5-5";

/** All text blocks of a reply joined, skipping thinking blocks. */
export function replyText(message: Anthropic.Message): string {
  return message.content
    .filter((b): b is Anthropic.TextBlock => b.type === "text")
    .map((b) => b.text)
    .join("")
    .trim();
}

/** True when a safety classifier declined the request (HTTP 200, no answer). */
export function isRefusal(message: Pick<Anthropic.Message, "stop_reason">): boolean {
  return message.stop_reason === "refusal";
}

export const REFUSAL_MESSAGE = "We couldn't generate this one. Try rewording your request, or message us and we'll help directly.";
