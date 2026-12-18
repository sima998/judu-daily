const fallbackQuotes = [
  { id: 'wangbo', lang: 'zh', category: 'poem', text: '落霞与孤鹜齐飞，秋水共长天一色。', author: '王勃', work: '滕王阁序' },
  { id: 'sushi', lang: 'zh', category: 'poem', text: '但愿人长久，千里共婵娟。', author: '苏轼', work: '水调歌头·明月几时有' },
  { id: 'libai', lang: 'zh', category: 'poem', text: '长风破浪会有时，直挂云帆济沧海。', author: '李白', work: '行路难·其一' },
  { id: 'wangwei', lang: 'zh', category: 'poem', text: '行到水穷处，坐看云起时。', author: '王维', work: '终南别业' },
  { id: 'dufu', lang: 'zh', category: 'poem', text: '会当凌绝顶，一览众山小。', author: '杜甫', work: '望岳' },
  { id: 'liuyuxi', lang: 'zh', category: 'poem', text: '沉舟侧畔千帆过，病树前头万木春。', author: '刘禹锡', work: '酬乐天扬州初逢席上见赠' },
  { id: 'luyou', lang: 'zh', category: 'poem', text: '山重水复疑无路，柳暗花明又一村。', author: '陆游', work: '游山西村' },
  { id: 'xin-qiji', lang: 'zh', category: 'poem', text: '众里寻他千百度，蓦然回首，那人却在，灯火阑珊处。', author: '辛弃疾', work: '青玉案·元夕' },
  { id: 'tao-yuanming', lang: 'zh', category: 'poem', text: '采菊东篱下，悠然见南山。', author: '陶渊明', work: '饮酒·其五' },
  { id: 'meng-haoran', lang: 'zh', category: 'poem', text: '春眠不觉晓，处处闻啼鸟。', author: '孟浩然', work: '春晓' },
  { id: 'zhu-xi', lang: 'zh', category: 'poem', text: '问渠那得清如许？为有源头活水来。', author: '朱熹', work: '观书有感·其一' },
  { id: 'luxun', lang: 'zh', category: 'zh', text: '其实地上本没有路，走的人多了，也便成了路。', author: '鲁迅', work: '故乡' },
  { id: 'austen', lang: 'en', category: 'en', text: 'It is a truth universally acknowledged, that a single man in possession of a good fortune, must be in want of a wife.', author: 'Jane Austen', work: 'Pride and Prejudice' },
  { id: 'dickinson', lang: 'en', category: 'en', text: '“Hope” is the thing with feathers —\nThat perches in the soul —', author: 'Emily Dickinson', work: '“Hope” is the thing with feathers' },
  { id: 'shakespeare', lang: 'en', category: 'en', text: 'We are such stuff\nAs dreams are made on.', author: 'William Shakespeare', work: 'The Tempest, Act IV, Scene I' },
  { id: 'wilde', lang: 'en', category: 'en', text: 'We are all in the gutter, but some of us are looking at the stars.', author: 'Oscar Wilde', work: 'Lady Windermere’s Fan, Act III' }
];

const icons = {
  bookmark: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3.75h12a1 1 0 0 1 1 1v15.5l-7-4.7-7 4.7V4.75a1 1 0 0 1 1-1Z"/></svg>',
  copy: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/></svg>',
  share: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 16V3m0 0L7 8m5-5 5 5M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/></svg>'
};

const zone = 'Asia/Shanghai';
const dateParts = new Intl.DateTimeFormat('en-CA', { timeZone: zone, year: 'numeric', month: '2-digit', day: '2-digit' });
const dateKey = () => dateParts.format(new Date());
const currentDate = () => new Intl.DateTimeFormat('zh-CN', { timeZone: zone, year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' }).format(new Date());
const dayNumber = key => [...key].reduce((sum, char) => sum * 31 + char.charCodeAt(0) >>> 0, 7);
const stored = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } };
const save = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch {} };

let day = dateKey();
let liveQuotes = stored(`daily-lines-${day}`, []);
let favorites = stored('daily-lines-favorites', {});
let filter = 'all';
let onlySaved = false;
let toastTimer;

function sharedQuote() {
  const params = new URLSearchParams(location.search);
  const id = params.get('quote');
  const text = params.get('text');
  const author = params.get('author');
  const work = params.get('work');
  if (![id, text, author, work].every(value => value && value.length <= 500)) return null;
  return { id, text, author, work, lang: params.get('lang') === 'en' ? 'en' : 'zh', category: params.get('lang') === 'en' ? 'en' : 'poem' };
}

function shareUrl(quote) {
  const url = new URL(location.href);
  url.search = '';
  url.searchParams.set('quote', quote.id);
  url.searchParams.set('text', quote.text);
  url.searchParams.set('author', quote.author);
  url.searchParams.set('work', quote.work);
  url.searchParams.set('lang', quote.lang);
  return url;
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
}

function allQuotes() {
  const quotes = [sharedQuote(), ...fallbackQuotes, ...liveQuotes, ...Object.values(favorites)].filter(Boolean);
  return quotes.filter((quote, index) => quotes.findIndex(item => item.id === quote.id) === index);
}

function featuredQuote() {
  const sharedId = new URLSearchParams(location.search).get('quote');
  if (sharedId) {
    const quote = allQuotes().find(item => item.id === sharedId);
    if (quote) return quote;
  }
  const picks = fallbackQuotes.filter(quote => quote.lang === 'zh');
  // 有当日在线诗句时优先用它，避免"每日精选"永远在几条内置句子里循环
  const pool = [...liveQuotes.filter(quote => quote.lang === 'zh'), ...picks];
  return pool[dayNumber(day) % pool.length];
}

function categoryName(quote) { return quote.category === 'poem' ? '古诗词' : quote.lang === 'en' ? '英文摘句' : '中文摘句'; }
function credit(quote) { return `<strong>${escapeHtml(quote.author)}</strong> · 《${escapeHtml(quote.work)}》`; }
function quoteText(quote) { return `${quote.text}\n—— ${quote.author}《${quote.work}》`; }

function toast(message) {
  const element = document.getElementById('toast');
  element.textContent = message;
  element.classList.add('visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => element.classList.remove('visible'), 2600);
}

function render() {
  document.getElementById('date-label').textContent = currentDate();
  document.getElementById('today-label').textContent = `${day.replaceAll('-', '.')}  /  今日摘句`;
  const featured = featuredQuote();
  document.getElementById('featured-content').innerHTML = `<div class="featured-quote"><div class="quote-mark">“</div><blockquote>${escapeHtml(featured.text)}</blockquote><div class="quote-credit">选自 ${credit(featured)}</div><div class="featured-actions"><button class="text-action ${favorites[featured.id] ? 'is-saved' : ''}" data-action="save" data-id="${featured.id}" type="button">${icons.bookmark}${favorites[featured.id] ? '已收藏' : '收藏'}</button><button class="text-action" data-action="copy" data-id="${featured.id}" type="button">${icons.copy}复制</button><button class="text-action" data-action="share" data-id="${featured.id}" type="button">${icons.share}分享</button></div></div>`;
  const quotes = allQuotes().filter(quote => onlySaved || quote.id !== featured.id).filter(quote => !onlySaved || favorites[quote.id]).filter(quote => filter === 'all' || (filter === 'zh' ? quote.lang === 'zh' : quote.category === filter));
  document.getElementById('collection-count').textContent = `共 ${quotes.length} 句`;
  document.getElementById('collection-heading').textContent = onlySaved ? '我的收藏' : '更多好句';
  document.getElementById('empty-state').hidden = quotes.length > 0;
  document.querySelector('.saved-toggle').classList.toggle('active', onlySaved);
  document.querySelector('.saved-toggle').setAttribute('aria-pressed', String(onlySaved));
  document.getElementById('quote-list').innerHTML = quotes.map((quote, index) => `<article class="quote-item ${quote.lang}" data-id="${escapeHtml(quote.id)}" tabindex="0" aria-label="查看 ${escapeHtml(quote.author)} 的句子"><div class="item-top"><span class="item-category">${categoryName(quote)}</span><span class="item-number">${String(index + 1).padStart(2, '0')}</span></div><p class="item-text">${escapeHtml(quote.text)}</p><div class="item-bottom"><span class="item-credit">选自 ${credit(quote)}</span><div class="item-actions"><button class="icon-button ${favorites[quote.id] ? 'active' : ''}" type="button" title="${favorites[quote.id] ? '取消收藏' : '收藏'}" aria-label="${favorites[quote.id] ? '取消收藏' : '收藏'}" data-action="save" data-id="${escapeHtml(quote.id)}">${icons.bookmark}</button><button class="icon-button" type="button" title="复制句子及出处" aria-label="复制句子及出处" data-action="copy" data-id="${escapeHtml(quote.id)}">${icons.copy}</button></div></div></article>`).join('');
}

let detailQuote = null;
function openDetail(quote) {
  detailQuote = quote;
  document.getElementById('detail-category').textContent = categoryName(quote);
  document.getElementById('detail-text').textContent = quote.text;
  document.getElementById('detail-credit').textContent = `选自 ${quote.author} · 《${quote.work}》`;
  const detail = document.getElementById('quote-detail');
  detail.classList.add('open');
  detail.setAttribute('aria-hidden', 'false');
  document.getElementById('close-detail').focus();
}
function closeDetail() {
  const detail = document.getElementById('quote-detail');
  detail.classList.remove('open');
  detail.setAttribute('aria-hidden', 'true');
  detailQuote = null;
}

async function copyText(text) {
  try { await navigator.clipboard.writeText(text); toast('句子和出处已复制'); }
  catch { toast('复制失败，请长按句子复制'); }
}

document.addEventListener('click', async event => {
  const button = event.target.closest('[data-action]');
  if (!button) {
    const card = event.target.closest('.quote-item');
    if (card) {
      const quote = allQuotes().find(item => item.id === card.dataset.id);
      if (quote) openDetail(quote);
    }
    return;
  }
  const quote = allQuotes().find(item => item.id === button.dataset.id);
  if (!quote) return;
  if (button.dataset.action === 'save') {
    if (favorites[quote.id]) { delete favorites[quote.id]; toast('已取消收藏'); }
    else { favorites[quote.id] = quote; toast('已加入收藏'); }
    save('daily-lines-favorites', favorites);
    render();
  } else if (button.dataset.action === 'copy') await copyText(quoteText(quote));
  else if (button.dataset.action === 'share') {
    const url = shareUrl(quote);
    if (/MicroMessenger/i.test(navigator.userAgent)) {
      history.replaceState(null, '', url);
      document.getElementById('wechat-share-tip').hidden = false;
    }
    else if (navigator.share) { try { await navigator.share({ title: '句读 · 每日好句', text: quoteText(quote), url: url.href }); } catch {} }
    else {
      history.replaceState(null, '', url);
      try {
        await navigator.clipboard.writeText(`${quoteText(quote)}\n${url.href}`);
        toast('句子和链接已复制，可直接粘贴到微信');
      } catch { toast('复制失败，请长按句子复制'); }
    }
  }
});

document.getElementById('wechat-share-tip').addEventListener('click', event => {
  if (event.target.id === 'wechat-share-tip' || event.target.closest('button')) document.getElementById('wechat-share-tip').hidden = true;
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') { document.getElementById('wechat-share-tip').hidden = true; closeDetail(); }
  if ((event.key === 'Enter' || event.key === ' ') && event.target.classList?.contains('quote-item')) { event.preventDefault(); const quote = allQuotes().find(item => item.id === event.target.dataset.id); if (quote) openDetail(quote); }
});
document.getElementById('quote-detail').addEventListener('click', event => { if (event.target.id === 'quote-detail') closeDetail(); });
document.getElementById('close-detail').addEventListener('click', closeDetail);
document.getElementById('detail-copy').addEventListener('click', () => { if (detailQuote) copyText(quoteText(detailQuote)); });

document.getElementById('enter-site').addEventListener('click', () => {
  document.body.classList.remove('at-entry');
  document.getElementById('return-entry').focus();
});
document.getElementById('return-entry').addEventListener('click', () => {
  closeDetail();
  document.body.classList.add('at-entry');
  document.getElementById('enter-site').focus();
});
document.getElementById('leave-site').addEventListener('click', () => {
  document.getElementById('entry-title').textContent = '今日读到这里。';
  document.getElementById('entry-subtitle').textContent = '下次再来，继续遇见新的句子。';
  document.getElementById('enter-site').textContent = '再读一会儿';
  document.getElementById('leave-site').hidden = true;
});

document.querySelector('.saved-toggle').addEventListener('click', () => { onlySaved = !onlySaved; render(); document.querySelector('.collection').scrollIntoView({ behavior: 'smooth' }); });
document.querySelectorAll('.filter').forEach(button => button.addEventListener('click', () => {
  filter = button.dataset.filter;
  document.querySelectorAll('.filter').forEach(item => { item.classList.toggle('active', item === button); item.setAttribute('aria-selected', String(item === button)); });
  render();
}));

async function loadDailyQuotes() {
  if (liveQuotes.length) return;
  try {
    const response = await fetch('./daily.json', { cache: 'no-store' });
    if (response.ok) {
      const data = await response.json();
      if (data.date === day && Array.isArray(data.quotes) && data.quotes.length) {
        liveQuotes = data.quotes;
        save(`daily-lines-${day}`, liveQuotes);
        render();
        return;
      }
    }
  } catch {}
  const sources = [
    { url: 'https://v1.jinrishici.com/all.json', parse: data => ({ id: `daily-zh-${day}`, lang: 'zh', category: 'poem', text: data.content, author: data.author, work: data.origin }) },
    { url: 'https://poetrydb.org/random/1', parse: data => { const poem = data[0]; return { id: `daily-en-${day}`, lang: 'en', category: 'en', text: poem.lines.filter(Boolean).slice(0, 3).join('\n'), author: poem.author, work: poem.title }; } }
  ];
  const results = await Promise.allSettled(sources.map(async source => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 6500);
    try {
      const response = await fetch(source.url, { signal: controller.signal });
      if (!response.ok) throw new Error('Source unavailable');
      const quote = source.parse(await response.json());
      if (![quote.text, quote.author, quote.work].every(value => typeof value === 'string' && value.trim())) throw new Error('Missing attribution');
      return quote;
    } finally { clearTimeout(timer); }
  }));
  if (day !== dateKey()) return;
  liveQuotes = results.filter(result => result.status === 'fulfilled').map(result => result.value);
  if (liveQuotes.length) { save(`daily-lines-${day}`, liveQuotes); render(); }
}

render();
loadDailyQuotes();
setInterval(() => {
  const next = dateKey();
  if (next !== day) { day = next; liveQuotes = stored(`daily-lines-${day}`, []); render(); loadDailyQuotes(); }
}, 60000);
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState !== 'visible') return;
  const next = dateKey();
  if (next !== day) { day = next; liveQuotes = stored(`daily-lines-${day}`, []); render(); loadDailyQuotes(); }
});
