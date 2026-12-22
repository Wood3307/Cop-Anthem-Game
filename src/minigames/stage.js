import { chapters } from '../story.js';

// Keep the normal HUD, fonts and controls on the same 480 × 270 stage as the street.
const styles = `
.episode {position:absolute;inset:0;outline:none;touch-action:manipulation}
.episode canvas.playfield {position:absolute;inset:0;width:100%;height:100%;touch-action:none}
.episode .hud {pointer-events:none}
.episode .deck {position:absolute;bottom:3.55%;left:5%;width:90%;padding:1.33cqw 2cqw;
  background:#131727fa;border:.16cqw solid #d1aa6e;box-shadow:0 0 0 .28cqw #191625,inset 0 0 0 .32cqw #131727,inset 0 0 0 .39cqw #957557;
  font-size:1.4cqw;line-height:1.55}
.episode .deck b {color:var(--gold);font:700 1.76cqw/1.4 var(--serif);letter-spacing:.08em}
.episode .deck .row {display:flex;align-items:center;gap:1.4cqw}
.episode .deck .push {margin-left:auto}
.episode .deck kbd {font-size:1.06cqw;letter-spacing:0}
.episode .deck .primary {font-weight:bold;font-size:1.53cqw;min-height:4.1cqw}
.episode .deck .primary kbd {box-shadow:none;background:#f8be61;color:#422922;border-color:#835728ad;margin-left:.8cqw}
.episode .deck .primary:disabled {opacity:.72}
.episode .deck .note {color:#e7d7bd;font-size:1.27cqw}
.episode .deck .msg {font-size:1.54cqw;color:#fff4da}
`;

export const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

export function stage({ id, root, signal, skip, cancel }, goal, content, css = '', title) {
  const chapter = chapters.find(c => c.id === id);
  const name=title||chapter.game;
  root.innerHTML = `<style>${styles}${css}</style>
    <section class="episode" tabindex="-1" aria-label="${name}">
      <canvas class="playfield" width="480" height="270" aria-label="${goal}"></canvas>
      <section class="hud"><b>${name}</b><time>${chapter.place}</time><p>${goal}</p></section>
      <nav class="hudnav"><button class="leave">返回<small>Esc</small></button><button class="pass">仅跳过操作<small>›</small></button></nav>
      ${content}
    </section>`;
  const find = selector => root.querySelector(selector);
  const canvas = find('.playfield');
  const ctx = canvas.getContext('2d', { alpha: false });
  ctx.imageSmoothingEnabled = false;
  const on = (element, event, handler) => element.addEventListener(event, handler, { signal });
  // A mouse adjustment should leave Space available for the primary action.
  on(root, 'mousedown', e => {
    if (e.button === 0 && e.target.closest('button')) e.preventDefault();
  });
  on(find('.leave'), 'click', cancel);
  on(find('.pass'), 'click', skip);
  find('.episode').focus({ preventScroll: true });

  function run(frame, input) {
    on(window, 'keydown', e => {
      if (e.isComposing || e.ctrlKey || e.metaKey || e.altKey || e.defaultPrevented) return;
      const key = e.key.toLowerCase();
      if (key === 'escape' || key === 'tab') return;
      if ((key === 'enter' || key === ' ') && e.target instanceof HTMLButtonElement &&
          e.target.matches(':focus-visible')) return;
      const confirm = ['enter',' ','e'].includes(key);
      if (confirm) e.preventDefault();
      if (e.repeat && confirm) return;
      if (input(key, confirm, e.repeat)) e.preventDefault();
    });
    let handle, last, t = 0;
    function tick(ms) {
      if (signal.aborted) return;
      const delta = last == null || document.hidden ? 0 : Math.min(.05, (ms-last)/1000);
      last = ms;
      t += delta;
      frame(ctx, t, delta);
      if (!signal.aborted) handle = requestAnimationFrame(tick);
    }
    handle = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(handle);
  }
  return { find, canvas, on, run };
}
