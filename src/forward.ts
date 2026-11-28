import { Menu } from "@grammyjs/menu";
import { env } from "cloudflare:workers";
import { Composer } from "grammy";
import type {
  MessageOriginChannel,
  MessageOriginChat,
  MessageOriginHiddenUser,
  MessageOriginUser,
} from "grammy/types";

import deleteInline from "./sql/delete_inline.sql";
import insertInline from "./sql/insert_inline.sql";

export const forward = new Composer<yaibContext>();

const menu = new Menu<yaibContext>("delete inline").text(
  {
    text: "我手滑了，删除它",
    payload: (c) => c.payload,
  },
  async (c) => {
    await deleteInline.run(env.DB, { id: parseInt(c.match) });
    await c.deleteMessage();
  },
);

forward.use(menu);

forward.on("msg:forward_origin", async (c) => {
  if (c.chat.type !== "private") return;

  if (c.msg.from?.id === c.me.id) {
    await c.reply("禁止套娃!");
    return;
  }
  const inline = (() => {
    if (c.msg.text) {
      return {
        type: "article",
        title: c.msg.text,
        description: getUserInfo(c.msg.forward_origin),
        entities: c.msg.entities,
      };
    } else if (c.msg.photo) {
      return {
        type: "photo",
        title: c.msg.caption,
        description: getUserInfo(c.msg.forward_origin),
        entities: c.msg.caption_entities,
        file_id: c.msg.photo.pop()?.file_id,
      };
    } else if (c.msg.animation) {
      return {
        type: "gif",
        title: c.msg.caption,
        description: getUserInfo(c.msg.forward_origin),
        entities: c.msg.caption_entities,
        file_id: c.msg.animation.file_id,
      };
    } else if (c.msg.audio) {
      return {
        type: "audio",
        title: c.msg.caption,
        description: getUserInfo(c.msg.forward_origin),
        entities: c.msg.caption_entities,
        file_id: c.msg.audio.file_id,
      };
    } else if (c.msg.sticker) {
      return {
        type: "sticker",
        description: getUserInfo(c.msg.forward_origin),
        file_id: c.msg.sticker.file_id,
      };
    }
    throw "unspport type message";
  })();

  const { id } = await insertInline.run(env.DB, {
    type: inline.type,
    title: inline.title ?? null,
    description: inline.description,
    entities: inline.entities ? JSON.stringify(inline.entities) : null,
    file_id: inline.file_id ?? null,
  });

  c.payload = id.toString();

  await c.reply(`${inline.title || inline.type}\n—— ${inline.description}\n\n已添加`, {
    entities: inline.entities,
    reply_markup: menu,
  });
});

function getUserInfo(
  forward_origin:
    | MessageOriginUser
    | MessageOriginHiddenUser
    | MessageOriginChat
    | MessageOriginChannel,
): string {
  switch (forward_origin.type) {
    case "hidden_user":
      return forward_origin.sender_user_name;
    case "user":
      return forward_origin.sender_user.first_name + (forward_origin.sender_user.last_name || "");
    case "chat":
      switch (forward_origin.sender_chat.type) {
        case "supergroup":
        case "group":
        case "channel":
          return forward_origin.sender_chat.title;
        case "private":
          return (
            forward_origin.sender_chat.first_name + (forward_origin.sender_chat.last_name || "")
          );
      }
    /* falls through */
    case "channel":
      return forward_origin.chat.title;
  }
}
