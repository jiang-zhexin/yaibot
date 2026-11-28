import { env } from "cloudflare:workers";
import { Composer, InlineQueryResultBuilder } from "grammy";
import type { MessageEntity } from "grammy/types";

import searchInlines, { type Row as InlineRow } from "./sql/search_inlines.sql";

type InlineType = "article" | "gif" | "photo" | "sticker" | "audio";

export const inlineQuery = new Composer<yaibContext>();

const limitInline = 10;

inlineQuery.on("inline_query", async (c) => {
  const { type, keyword, username } = matchQuery(c.inlineQuery.query);

  const rawResults = await searchInlines.run(env.DB, {
    type: type ?? "article",
    keyword: keyword || null,
    username: username || null,
    limit: limitInline,
  });

  const results = rawResults.map(resultTransformer);
  await c.answerInlineQuery(results, {
    cache_time: 1,
    button: { text: "我也加一条", start_parameter: "start" },
  });
});

function matchQuery(query: string) {
  const match = query.match(/^(gif|photo|sticker|audio)?\s*(\S+?)?(\s*by\s+\S+)?$/);
  const type: InlineType | undefined = match?.[1]?.trim() as InlineType;
  const keyword: string | undefined = match?.[2]?.trim();
  const username: string | undefined = match?.[3]?.trimStart()?.slice(2)?.trim();
  return { type, keyword, username };
}

function resultTransformer(rr: InlineRow) {
  const id = rr.id.toString();
  const entities = rr.entities ? (JSON.parse(rr.entities) as MessageEntity[]) : undefined;

  switch (rr.type) {
    case "article":
      return InlineQueryResultBuilder.article(id, rr.title as string, {
        description: `by ${rr.description}`,
      }).text(rr.title as string, {
        entities,
      });
  }

  if (!rr.file_id) throw "unreachable";

  switch (rr.type) {
    case "audio":
      return InlineQueryResultBuilder.audioCached(id, rr.file_id, {
        caption: rr.title ?? undefined,
        caption_entities: entities,
      });
    case "photo":
      return InlineQueryResultBuilder.photoCached(id, rr.file_id, {
        caption: rr.title ?? undefined,
        caption_entities: entities,
        description: `by ${rr.description}`,
      });
    case "gif":
      return InlineQueryResultBuilder.gifCached(id, rr.file_id, {
        caption: rr.title ?? undefined,
        caption_entities: entities,
      });
    case "sticker":
      return InlineQueryResultBuilder.stickerCached(id, rr.file_id);
    default:
      throw new Error(`Unsupported inline type: ${rr.type}`);
  }
}
