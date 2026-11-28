import { bindings, defineConfig, type Json } from "cf/config";
import { Bot } from "grammy";
import type { BotFullInfo } from "grammy/types";

import * as entrypoint from "./src/index" with { type: "cf-worker" };

type JsonObject<T> = T & Record<string, Json>;

const bot = new Bot(process.env.BOT_TOKEN!);
await bot.init();

export default defineConfig({
  worker: {
    name: "yaibot",
    compatibilityDate: "2026-11-24",
    entrypoint: entrypoint,
    workersDev: false,
    observability: {
      enabled: true,
      traces: {
        enabled: true,
      },
    },
    env: {
      FREEZE: bindings.json(1),
      BOT_TOKEN: bindings.secret(),
      SECRET_TOKEN: bindings.secret(),
      BOT_INFO: bindings.json(bot.botInfo as JsonObject<BotFullInfo>),
      DB: bindings.d1({
        name: "inline",
      }),
    },
  },
});
