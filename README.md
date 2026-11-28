# Yet Another Inline Bot

快速体验 [@yet_another_inline_bot](https://t.me/yet_another_inline_bot)

## 部署

在 `.env` 中写入如下内容：

```env
BOT_TOKEN = ""
WEB_HOOK = "https://your-web-hook"
SECRET_TOKEN = "your-web-hook-token"
```

创建你的 d1 数据库，name 为 inline，并复制 database_id 到 `cloudflare.config.ts` 对应位置。

随后运行：

```bash
npm run deploy
```

## 开发指南

修改 `reylo/schema.sql` 后运行

```bash
npm run reylo migrate new <name>

npm run reylo migrate dev
```
