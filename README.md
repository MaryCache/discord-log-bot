
# Discord Log Save Bot

TRPGや配信向けに、Discordチャンネルの発言を `.txt` で記録・出力できるBotです。

---

## 🧩 機能

| コマンド | 説明 |
|-----------|------|
| `/log start` | 記録を開始 |
| `/log export` | 記録を.txtで出力 |
| `/log clear` | 記録を削除 |
| `/log stop` | 案内のみ（export→clearで代用） |

---

## ⚙️ 使い方

1. Botをサーバーに招待（Message Content Intent ON）  
2. `.env` に以下を記入：
```

DISCORD_TOKEN=あなたのBotトークン
CLIENT_ID=アプリケーションID
DEV_GUILD_ID=テストギルドID

````
3. 初回登録：
```bash
npm run build
node dist/register-commands.js
````

4. 起動：

   ```bash
   npm start
   ```

   常駐化（PM2使用）：

   ```bash
   pm2 start ./ecosystem.config.cjs
   ```

---

## 📦 開発環境

* Node.js 20+
* TypeScript 5+
* discord.js v14
* PM2 (任意)

---

## 🔒 注意

* 記録はメモリ保持のみ。再起動時は消えます。
* 機密情報（トークン等）は `.env` にのみ記述し、**GitHubに上げないこと**。


---
