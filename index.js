import { fetchTrendingTopics } from './trends.js';
import { generatePosts } from './generator.js';
import { notifyPosts } from './notify.js';

async function main() {
  console.log('Fetching trending topics from HackerNews...');
  const trends = await fetchTrendingTopics();
  console.log(`Got ${trends.length} trending topics.`);

  console.log('Generating LinkedIn posts...');
  const posts = await generatePosts(trends);
  console.log(`Generated ${posts.length} posts.`);

  console.log('Sending to Telegram...');
  await notifyPosts(posts);

  console.log('Done.');
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
