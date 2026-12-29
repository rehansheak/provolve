// Counts visits with GoatCounter. No cookies. CODE is the account name; while it's empty, nothing is counted.
(() => {
  const CODE = 'provolve';
  if (!CODE || !/(^|\.)provolve\.net$/.test(location.hostname)) return;
  const s = document.createElement('script');
  s.async = true; s.src = 'https://gc.zgo.at/count.js';
  s.dataset.goatcounter = `https://${CODE}.goatcounter.com/count`;
  document.head.append(s);
})();
