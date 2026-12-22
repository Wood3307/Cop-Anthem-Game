import park from './park.js';
import restaurant from './restaurant.js';
import windowGame from './window.js';
import diner from './diner.js';
import wash from './diner/wash.js';
import { door, pave, ask, listen, claim } from './kind.js';
import lady from './lady.js';
import theater from './theater.js';
import umbrella from './umbrella.js';
import church from './church.js';

export const registry = { park, restaurant, window: windowGame, diner, lady, theater, umbrella, church };
const active = new WeakMap();
const alternate={wash,door,pave,ask,listen,claim};

// Cleanup belongs to an already finished session. Never route late failures
// to the story, where a different chapter may now be running.
function runCleanup(cleanup) {
  if (!cleanup) return;
  const report = error => console.error('小游戏清理失败', error);
  try {
    Promise.resolve(cleanup()).catch(report);
  } catch (error) {
    report(error);
  }
}

/**
 * Only the first terminal action is accepted. The host owns the outer element
 * and its visibility. The game owns a fresh inner element on every mount.
 * @returns {() => void} Silent, idempotent disposal for navigation or Escape.
 */
export function startMinigame(id, { root, sound, onComplete, onSkip, onCancel, onError, onImpact, variant }) {
  const controller = new AbortController();
  let container, cleanup, pending;
  let mounting = false, finished = false;

  function finish(callback, ...args) {
    if (finished) return;
    finished = true;
    if (active.get(root) === dispose) active.delete(root);
    container?.remove();
    controller.abort();
    runCleanup(cleanup);
    cleanup = null;
    // A synchronous complete() can come before mount returns its disposer.
    if (mounting) pending = () => callback?.(...args);
    else callback?.(...args);
  }
  function dispose() { finish(); }
  function fail(error) { finish(onError, error); }
  function acceptCleanup(fn) {
    if (fn == null) return;
    if (typeof fn !== 'function') {
      fail(new TypeError(`小游戏 ${id} 的 mount 必须返回清理函数或不返回值`));
    } else if (finished) runCleanup(fn);
    else cleanup = fn;
  }

  active.get(root)?.();
  root?.replaceChildren();
  if (!Object.hasOwn(registry, id)) {
    fail(new Error(`未注册的小游戏：${id}`));
    return dispose;
  }
  const mount = variant?alternate[variant]:registry[id];
  if (mount === null) {
    finish(onSkip);
    return dispose;
  }

  let result;
  mounting = true;
  try {
    container = root.ownerDocument.createElement('div');
    container.className = 'minigame-root';
    container.style.cssText = 'position:relative;width:100%;height:100%';
    root.replaceChildren(container);
    active.set(root, dispose);
    result = mount({
      id, sound, root: container, signal: controller.signal,
      impact: score => {
        if(finished||variant||!onImpact)return;
        onImpact(score);
        const leave=container.querySelector('.leave');
        if(leave)leave.innerHTML='结束操作<small>Esc</small>';
      },
      complete: result => finish(onComplete, result),
      skip: () => finish(onSkip),
      cancel: () => finish(onCancel),
    });
  } catch (error) {
    fail(error);
  }
  mounting = false;
  if (typeof result === 'function' || result == null) acceptCleanup(result);
  else Promise.resolve(result).then(acceptCleanup, fail);
  pending?.();
  return dispose;
}
