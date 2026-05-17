import 'dotenv/config';
import TelegramBot from 'node-telegram-bot-api';

const escMd = str =>
  String(str).replace(/([_*[\]()~`>#+\-=|{}.!\\])/g, '\\$1');

const escCode = str =>
  String(str).replace(/([`\\])/g, '\\$1');

const TYPE_LABEL = {
  informational: 'Informational',
  teaching: 'Teaching',
  humor: 'Humor',
  current_affairs: 'Current Affairs',
};

export async function notifyPosts(posts) {
  const bot = new TelegramBot(process.env.TELEGRAM_BOT_TOKEN, { polling: false });
  const chatId = process.env.TELEGRAM_CHAT_ID;

  const today = new Date().toLocaleDateString('en-IN', {
    timeZone: 'Asia/Kolkata',
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });

  await bot.sendMessage(
    chatId,
    `*LinkedIn Posts — ${escMd(today)}*`,
    { parse_mode: 'MarkdownV2' }
  );

  for (const [i, post] of posts.entries()) {
    const typeLabel = TYPE_LABEL[post.type] || post.type;
    const hashtags = post.hashtags.map(h => `#${h}`).join(' ');
    const fullPost = `${post.hook}\n\n${post.body}\n\n${hashtags}`;

    const msg = [
      `*Post ${i + 1} \\| ${escMd(typeLabel)}*`,
      `_${escMd(post.topic)}_`,
      `_Inspired by: ${escMd(post.inspiration)}_`,
      '',
      '```',
      escCode(fullPost),
      '```',
    ].join('\n');

    await bot.sendMessage(chatId, msg, { parse_mode: 'MarkdownV2' });
  }
}
