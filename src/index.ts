import "dotenv/config";
import {
  AttachmentBuilder,
  ChannelType,
  Client,
  GatewayIntentBits,
  PermissionsBitField,
} from "discord.js";
import type {
  ChatInputCommandInteraction,
  Interaction,
  Message,
  TextChannel,
} from "discord.js";
import { recorder } from "./recorder.js";

const token = process.env.DISCORD_TOKEN!;
if (!token) throw new Error("DISCORD_TOKEN is missing in .env");

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
  ],
});

client.once("ready", () => {
  console.log(`Logged in as ${client.user?.tag}`);
});

// 記録中のみ収集
client.on("messageCreate", async (msg: Message) => {
  if (msg.author.bot) return;
  if (!msg.guild) return;
  if (!recorder.isRecording(msg.channelId)) return;

  const userTag =
    msg.author.discriminator === "0"
      ? `${msg.author.username}`
      : `${msg.author.username}#${msg.author.discriminator}`;

  const attachments = [...msg.attachments.values()].map((a) => a.url);

  recorder.push(msg.channelId, {
    ts: new Date(),
    userTag,
    userId: msg.author.id,
    content: msg.content ?? "",
    attachments,
  });
});

client.on("interactionCreate", async (interaction: Interaction) => {
  if (!interaction.isChatInputCommand()) return;
  if (interaction.commandName !== "log") return;

  const ci = interaction as ChatInputCommandInteraction;
  const sub = ci.options.getSubcommand();

  // チャンネル種別確認（DMは弾く）
  const channel = ci.channel;
  if (!channel || channel.type !== ChannelType.GuildText) {
    return ci.reply({
      content: "テキストチャンネルで実行してください。",
      ephemeral: true,
    });
  }
  const textChannel = channel as TextChannel;

  // 権限チェック（GuildChannelに絞ったので permissionsFor 可）
  const me = await ci.guild!.members.fetchMe();
  const perms = textChannel.permissionsFor(me);

  if (
    !perms?.has(PermissionsBitField.Flags.ViewChannel) ||
    !perms?.has(PermissionsBitField.Flags.SendMessages)
  ) {
    return ci.reply({
      content: "権限不足：このチャンネルでメッセージ送信/閲覧ができません。",
      ephemeral: true,
    });
  }
  if (!perms?.has(PermissionsBitField.Flags.AttachFiles) && sub === "export") {
    return ci.reply({
      content: "権限不足：添付ファイルを送信できません（Attach Files）。",
      ephemeral: true,
    });
  }

  try {
    if (sub === "start") {
      recorder.start(textChannel.id);
      return ci.reply({
        content: `✅ 記録開始：#${textChannel.name}`,
        ephemeral: true,
      });
    }

    if (sub === "stop") {
      return ci.reply({
        content:
          "⏸ 記録停止（最小版では厳密停止は未対応）。/log export → /log clear の順で運用してください。",
        ephemeral: true,
      });
    }

    if (sub === "export") {
      const { filename, text } = recorder.exportText(
        textChannel.name,
        textChannel.id
      );
      const file = new AttachmentBuilder(Buffer.from(text, "utf8"), {
        name: filename,
      });
      await ci.reply({
        content: `📄 ログを出力しました：**${filename}**`,
        files: [file],
        ephemeral: false,
      });
      return;
    }

    if (sub === "clear") {
      recorder.clear(textChannel.id);
      return ci.reply({
        content: "🧹 このチャンネルの記録バッファを破棄しました。",
        ephemeral: true,
      });
    }
  } catch (e) {
    console.error(e);
    return ci.reply({ content: "内部エラーが発生しました。", ephemeral: true });
  }
});

client.login(token);
