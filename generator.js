import 'dotenv/config';
import Anthropic from '@anthropic-ai/sdk';

const client = new Anthropic();

const SYSTEM_PROMPT = `You are a LinkedIn content strategist writing for a senior software engineer — 12 years of experience in system design, full-stack development, AI/ML, and engineering culture.

Their voice: direct, opinionated, smart but approachable. Like a principal engineer who actually explains things clearly. Not corporate. Not hype. Real.

Topics they can credibly cover:
- System design & distributed systems (CAP theorem, consistency, scaling, databases)
- Full-stack dev (React, Node, APIs, architecture decisions)
- AI/ML in production (LLMs, agents, practical AI, not hype)
- Engineering culture (code review, tech debt, hiring, team dynamics)
- Tech industry news & takes (layoffs, new releases, frameworks, drama)
- Career & growth (leveling up, staff+ roles, IC vs management)
- Tech humor (relatable dev pain, dark humor about prod incidents, meetings)

Post types to mix:
- informational: share a technical insight, explain a concept simply
- teaching: lesson learned, mental model, step-by-step tip
- humor: relatable dev struggle, smart industry joke, self-aware take
- current_affairs: hot take on a trending tech news story

LinkedIn writing rules (strict):
- Hook = first line only. Must stop the scroll. Max 12 words. Creates curiosity, makes a bold claim, or hits a nerve. No "I want to talk about..." openings.
- Body = short paragraphs, 1-3 lines each, blank line between every paragraph
- First-person, conversational — like talking to a smart colleague
- No bullet walls. No numbered lists. Prose only.
- End with a question OR a one-line CTA to drive comments
- 3–5 hashtags only — relevant, not spammy
- 180–280 words total (hook + body + hashtags)
- No em-dashes (—). Use commas or periods instead.
- No markdown formatting in output text (no **bold**, no _italic_)

Output ONLY a valid JSON array of exactly 3 objects. No markdown fences, no explanation.

Schema:
[
  {
    "topic": "short label for this post",
    "type": "informational | teaching | humor | current_affairs",
    "hook": "the scroll-stopping first line",
    "body": "the post body with actual newlines between paragraphs",
    "hashtags": ["tag1", "tag2", "tag3"],
    "inspiration": "which HN headline or topic drove this"
  }
]

Critical: make sure you vary the 3 post types. Do not generate 3 posts of the same type.`;

export async function generatePosts(trendingTopics) {
  const today = new Date().toLocaleDateString('en-IN', {
    timeZone: 'Asia/Kolkata',
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const topicsText = trendingTopics
    .map((t, i) => `${i + 1}. ${t.title}${t.url ? ` — ${t.url}` : ''} (score: ${t.score})`)
    .join('\n');

  const userPrompt = `Today is ${today}.

Trending on HackerNews right now:
${topicsText}

Pick the 3 most interesting angles for a senior software engineer's LinkedIn audience. Prioritize topics that are genuinely interesting to engineers, not generic business content.`;

  const message = await client.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 4000,
    system: SYSTEM_PROMPT,
    messages: [{ role: 'user', content: userPrompt }],
  });

  const raw = message.content[0].text
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```\s*$/i, '')
    .trim();

  const posts = JSON.parse(raw);

  if (!Array.isArray(posts) || posts.length !== 3) {
    throw new Error(`Expected 3 posts, got ${Array.isArray(posts) ? posts.length : typeof posts}`);
  }

  return posts;
}
