import "dotenv/config";
import { REST } from "@discordjs/rest";
import { Routes } from "discord-api-types/v10";
import type {
  APIApplicationCommandOption,
  RESTPostAPIApplicationGuildCommandsJSONBody,
} from "discord-api-types/v10";

const token = process.env.DISCORD_TOKEN!;
const clientId = process.env.CLIENT_ID!;
const guildId = process.env.DEV_GUILD_ID!;

const logSub: RESTPostAPIApplicationGuildCommandsJSONBody = {
  name: "log",
  description: "チャンネルのログ記録を操作します",
  options: [
    {
      type: 1, // SUB_COMMAND
      name: "start",
      description: "このチャンネルの記録を開始",
    } as APIApplicationCommandOption,
    {
      type: 1,
      name: "stop",
      description: "このチャンネルの記録を停止（最小版は案内のみ）",
    } as APIApplicationCommandOption,
    {
      type: 1,
      name: "export",
      description: "これまでの記録を.txtで出力して送信",
    } as APIApplicationCommandOption,
    {
      type: 1,
      name: "clear",
      description: "記録バッファを破棄（注意：エクスポート前に消すと復元不可）",
    } as APIApplicationCommandOption,
  ],
};

async function main() {
  const rest = new REST({ version: "10" }).setToken(token);
  await rest.put(Routes.applicationGuildCommands(clientId, guildId), {
    body: [logSub],
  });
  console.log("Slash commands registered to guild:", guildId);
}

main().catch(console.error);
