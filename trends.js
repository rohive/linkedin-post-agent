const HN_API = 'https://hacker-news.firebaseio.com/v0';

async function fetchJson(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}: ${url}`);
  return res.json();
}

export async function fetchTrendingTopics() {
  const topIds = await fetchJson(`${HN_API}/topstories.json`);

  const stories = await Promise.all(
    topIds.slice(0, 30).map(id => fetchJson(`${HN_API}/item/${id}.json`))
  );

  return stories
    .filter(s => s && s.title && s.type === 'story' && s.score > 10)
    .map(s => ({ title: s.title, url: s.url || '', score: s.score }))
    .slice(0, 20);
}
