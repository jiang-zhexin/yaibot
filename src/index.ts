import { env } from "cloudflare:workers";
import { Bot, webhookCallback } from "grammy";

import { forward } from "./forward";
import { help } from "./help";
import { inlineQuery } from "./inline";
import { log } from "./log";

const bot = new Bot<yaibContext>(env.BOT_TOKEN, { botInfo: env.BOT_INFO });

bot.use(log);
bot.use(help);

if (!env.FREEZE) bot.use(forward);

bot.use(inlineQuery);

export default {
  async fetch(request, env): Promise<Response> {
    return await webhookCallback(bot, "cloudflare-mod", {
      secretToken: env.SECRET_TOKEN,
    })(request).catch((err) => {
      console.error(err);
      return new Response(null, { status: 200 });
    });
  },
} satisfies ExportedHandler<Env>;
