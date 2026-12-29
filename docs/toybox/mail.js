// The mailbox at the end of every post. Holly waits next to it, and the flag goes up when you sign up.
// LIST is the Buttondown username. While it's empty, the box stays hidden on the real site.
const LIST = 'provolve';

const here = new URL('.', import.meta.url), live = /(^|\.)provolve\.net$/.test(location.hostname);
// posts already have these two typefaces; the Simplify It page doesn't
if (![...document.fonts].some(f => /Schola/.test(f.family))) {
  const s = document.createElement('style');
  s.textContent = `@font-face{font-family:Schola;src:url(${here}schola-regular.woff2);font-display:swap}@font-face{font-family:Schola;font-style:italic;src:url(${here}schola-italic.woff2);font-display:swap}@font-face{font-family:Schola;font-weight:700;src:url(${here}schola-bold.woff2);font-display:swap}@font-face{font-family:Hand;src:url(${here}hand.woff2);font-display:swap}`;
  document.head.append(s);
}
const css = `
:host{display:block}
*{box-sizing:border-box;min-width:0}
.set{display:grid;grid-template-columns:200px minmax(0,1fr);align-items:end;font:18px/1.45 Schola,"Century Schoolbook",Georgia,serif;letter-spacing:normal;color:#23211e}
.toy{position:relative;aspect-ratio:520/420;margin:0 -46px -4px 0;z-index:1;pointer-events:none}
.toy img{position:absolute;inset:0;width:100%;height:100%;display:block}
.toy .up{opacity:0}
.sent .toy .up{opacity:1}.sent .toy .down{opacity:0}
.card{background:#fdfcf9;padding:20px 24px 16px 40px;box-shadow:0 1px 1px #0003,0 5px 14px -5px #0005;transform:rotate(.5deg)}
.line{margin:0 0 12px;font-size:21px;font-weight:700;line-height:1.3;text-wrap:balance}
form{display:flex;flex-wrap:wrap;gap:12px 16px;align-items:end;margin:0}
label{flex:1 1 190px}
label span{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
input{display:block;width:100%;height:46px;margin:0;padding:6px 2px 0;font:27px/1 Hand,cursive;color:#234a8c;background:none;border:0;border-bottom:2px solid #6e6a64;border-radius:0;outline-offset:4px;appearance:none}
input::placeholder{color:#8a857c;opacity:1}
button{font:700 18px/1 Schola,Georgia,serif;color:#fdfaf2;min-height:46px;padding:0 20px 2px;border:0;border-radius:5px;cursor:pointer;background:#b3301f url(${here}paint_red.jpg) center/240px;text-shadow:0 1px 0 #0005;box-shadow:inset 0 2px 1px #ffffff40,inset 0 -4px 3px #0000002e,0 5px 9px -3px #0006}
button:active{transform:translateY(2px);box-shadow:inset 0 2px 1px #ffffff40,inset 0 -2px 2px #0000002e,0 2px 4px -2px #0006}
.fine{margin:12px 0 0;font-size:15px;font-style:italic;color:#6b665e}
.fine a{color:inherit;text-underline-offset:3px}
input:focus{outline:none;border-bottom:3px solid #234a8c;height:47px;margin-bottom:-1px}
:focus-visible{outline:2px solid #234a8c;outline-offset:3px}
.done{margin:0 0 8px;font:29px/1.15 Hand,cursive;color:#234a8c}
[hidden]{display:none!important}
@media(max-width:560px){.set{grid-template-columns:1fr}.toy{width:176px;margin:0 0 -26px -6px}.card{padding:32px 18px 16px;transform:none}form button{flex:1 1 100%}}
`;
customElements.define('mail-box', class extends HTMLElement {
  connectedCallback() {
    if (this.shadowRoot) return;
    if (!LIST && live) { this.hidden = true; return; }
    const from = this.getAttribute('from') || 'site', root = this.attachShadow({ mode: 'open' });
    root.innerHTML = `<style>${css}</style><div class="set"><div class="toy"><img class="down" src="${here}mail_down.webp" alt="" width="520" height="420"><img class="up" src="${here}mail_up.webp" alt="" width="520" height="420"></div>
<div class="card"><p class="line">The next toy isn't finished yet. Want me to mail it to you when it is?</p>
<form method="post" target="_blank" action="https://buttondown.com/api/emails/embed-subscribe/${LIST}?utm_source=provolve&utm_campaign=${from}"><label><span>Your email address</span><input type="email" name="email" required autocomplete="email" placeholder="your email"></label><input type="hidden" name="embed" value="1"><button>mail it to me</button></form>
<div role="status"></div>
<p class="fine">One email when there's a new post, and nothing else. <a href="https://buttondown.com" target="_blank" rel="noopener">Buttondown</a> keeps the list.</p></div></div>`;
    const set = root.querySelector('.set'), form = root.querySelector('form');
    form.addEventListener('submit', e => {
      if (!LIST) e.preventDefault();                       // the private preview: nothing is sent
      const done = document.createElement('p'); done.className = 'done';
      done.textContent = 'Almost done! Check your email and say yes there.';
      set.classList.add('sent');
      setTimeout(() => { form.hidden = true; root.querySelector('[role=status]').append(done); }, 0);
      window.goatcounter?.count?.({ path: 'signup-' + from, title: 'Signed up after ' + from, event: true });
    });
  }
});
