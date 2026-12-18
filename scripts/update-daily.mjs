import { writeFile } from 'node:fs/promises';

const date = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Shanghai', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());

async function readQuote(url, parse) {
  const response = await fetch(url, { signal: AbortSignal.timeout(12000) });
  if (!response.ok) throw new Error(`Source returned ${response.status}`);
  const quote = parse(await response.json());
  if (![quote.text, quote.author, quote.work].every(value => typeof value === 'string' && value.trim())) throw new Error('Missing attribution');
  quote.text = quote.text.trim().slice(0, 350);
  quote.author = quote.author.trim().slice(0, 120);
  quote.work = quote.work.trim().slice(0, 150);
  return quote;
}

const sources = [
  () => readQuote('https://v1.jinrishici.com/all.json', data => ({ id: `daily-zh-${date}`, lang: 'zh', category: 'poem', text: data.content, author: data.author, work: data.origin })),
  () => readQuote('https://poetrydb.org/random/1', data => ({ id: `daily-en-${date}`, lang: 'en', category: 'en', text: data[0].lines.filter(Boolean).slice(0, 3).join('\n'), author: data[0].author, work: data[0].title }))
];

const results = await Promise.allSettled(sources.map(source => source()));
const quotes = results.filter(result => result.status === 'fulfilled').map(result => result.value);
if (!quotes.length) throw new Error('Both sources failed; keep the previous file and retry on the next run.');
await writeFile(new URL('../docs/daily.json', import.meta.url), JSON.stringify({ date, quotes }, null, 2) + '\n');
console.log(`Wrote ${quotes.length} attributed quotes for ${date}`);
