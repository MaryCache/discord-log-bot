// 記録状態と整形ロジック

export type LogEntry = {
  ts: Date;
  userTag: string;   // username#discriminator 互換（v14はdiscriminator無しユーザもあり）
  userId: string;
  content: string;
  attachments: string[];
};

class ChannelRecorder {
  private recordingChannels = new Map<string, LogEntry[]>(); // channelId -> entries

  start(channelId: string) {
    if (!this.recordingChannels.has(channelId)) {
      this.recordingChannels.set(channelId, []);
    }
  }

  stop(channelId: string) {
    // 停止はフラグ無し。収集停止は呼び出し側で判定（isRecording）する
  }

  isRecording(channelId: string) {
    return this.recordingChannels.has(channelId);
  }

  push(channelId: string, entry: LogEntry) {
    const arr = this.recordingChannels.get(channelId);
    if (arr) arr.push(entry);
  }

  exportText(channelName: string, channelId: string): { filename: string; text: string } {
    const entries = this.recordingChannels.get(channelId) ?? [];
    const pad = (n: number) => n.toString().padStart(2, "0");
    const fmt = (d: Date) =>
      `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;

    const lines: string[] = [];
    lines.push(`# Replay Log: #${channelName} (${channelId})`);
    lines.push(`# Exported at: ${fmt(new Date())}`);
    lines.push("");

    for (const e of entries) {
      const head = `[${fmt(e.ts)}] ${e.userTag} (${e.userId})`;
      lines.push(`${head}`);
      if (e.content.trim().length) lines.push(e.content);
      if (e.attachments.length) {
        for (const url of e.attachments) lines.push(`(attachment) ${url}`);
      }
      lines.push(""); // 空行区切り
    }

    const safeName = channelName.replace(/[^\w\-一-龠ぁ-んァ-ヶ]/g, "_");
    const filename = `${safeName || "channel"}_${Date.now()}.txt`;
    return { filename, text: lines.join("\n") };
  }

  clear(channelId: string) {
    this.recordingChannels.delete(channelId);
  }
}

export const recorder = new ChannelRecorder();
