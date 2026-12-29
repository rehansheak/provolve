// The one list of series. Add a part here and it shows up on the Simplify It page
// and at the bottom of every post in that series.
export const SERIES = [
  {
    id: 'calculus', name: 'Understanding Calculus',
    blurb: 'I feel like most people memorize calculus; I am a victim of this myself. This is a break from the rote memorization and an attempt at helping you gain a deeper understanding of what it is that you are actually learning.',
    img: '/calculus-1-the-missing-frame/cover.jpg', alt: 'An old camera films a wooden doll on a bike as she rides down a wooden hill, past a blue mailbox and a cardboard sky',
    parts: [{ title: 'The missing frame', href: '/calculus-1-the-missing-frame/', date: 'December 28, 2026' }],
    next: 'Where does the 2 come from?',
  },
];

const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };

export function blocks(series, part) {
  const list = el('ol');
  series.parts.forEach((p, i) => {
    const row = el('li', i + 1 === part ? 'here' : ''), link = el('a'), words = el('div');
    link.href = p.href; if (i + 1 === part) link.setAttribute('aria-current', 'page');
    words.append(el('b', '', p.title), el('small', '', i + 1 === part ? 'You just read this one' : p.date));
    link.append(el('span', 'block on', String(i + 1)), words); row.append(link); list.append(row);
  });
  if (series.next) {
    const row = el('li'), box = el('span'), words = el('div');
    words.append(el('b', '', series.next), el('small', '', 'Next, not written yet'));
    box.append(el('i', 'block', String(series.parts.length + 1)), words); box.firstChild.style.fontStyle = 'normal'; row.append(box); list.append(row);
  }
  return list;
}

for (const nav of document.querySelectorAll('nav[data-series]')) {
  const s = SERIES.find(x => x.id === nav.dataset.series), other = SERIES.filter(x => x !== s && x.parts.length);
  nav.setAttribute('aria-label', s.name);
  nav.append(el('h2', '', s.name), blocks(s, +nav.dataset.part));
  for (const o of other) { const p = el('p', 'also', 'Or start '), a = el('a', '', o.name); a.href = o.parts[0].href; p.style.marginTop = '1em'; p.append(a, `: ${o.parts[0].title}`); nav.append(p); }
}
