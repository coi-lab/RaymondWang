// Card table motion: dealing, shuffling, and picking a project card up off the table.
// Everything here is skipped for visitors who ask their device for less motion.
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const EASE = 'cubic-bezier(.22, .8, .24, 1)';
let held = null;

// Cards leave from, and return to, the chosen word in the intro.
function pileFrame(card, grid, index) {
  const word = document.querySelector('.word[aria-pressed="true"]').getBoundingClientRect();
  const rect = card.getBoundingClientRect();
  const x = word.left + word.width / 2 - rect.left - rect.width / 2;
  const y = word.top + word.height / 2 - rect.top - rect.height / 2;
  return `translate(${x}px, ${y}px) rotate(${((index * 37) % 11) - 5}deg) scale(.16)`;
}
const cardsIn = (grid) => [...grid.querySelectorAll('.project-card')];

export async function gather(grid) {
  if (!grid || reduced()) return;
  await Promise.all(cardsIn(grid).map((card, index) => card.animate(
    [{ transform: 'none' }, { transform: pileFrame(card, grid, index) }],
    { duration: 300, easing: 'ease-in', fill: 'forwards' },
  ).finished));
}

export function deal(grid) {
  if (!grid || reduced()) return;
  cardsIn(grid).forEach((card, index) => {
    card.getAnimations().forEach((animation) => animation.cancel());
    card.animate(
      [{ transform: pileFrame(card, grid, index) }, { transform: 'none' }],
      { duration: 520, delay: 45 * index, easing: EASE, fill: 'backwards' },
    );
  });
}

function makeGhost(card, rect) {
  const ghost = card.cloneNode(true);
  ghost.classList.add('card-ghost');
  ghost.inert = true;
  Object.assign(ghost.style, {
    visibility: 'visible', left: `${rect.left}px`, top: `${rect.top}px`, width: `${rect.width}px`, height: `${rect.height}px`,
  });
  const veil = document.createElement('div');
  veil.className = 'table-veil';
  document.body.append(veil, ghost);
  return { ghost, veil };
}

function toCentre(rect) {
  const x = window.innerWidth / 2 - rect.left - rect.width / 2;
  const y = window.innerHeight / 2 - rect.top - rect.height / 2;
  const scale = Math.min(1.15, (window.innerHeight - 40) / rect.height);
  return { x, y, scale };
}

const at = (x, y, tilt, scale) => `translate(${x}px, ${y}px) rotate(${tilt}deg) scale(${scale})`;

// Lifts the card off the table. The details dialog takes over when this resolves.
export async function pickUp(card) {
  if (!card || reduced() || held) return;
  const rect = card.getBoundingClientRect();
  const { x, y, scale } = toCentre(rect);
  held = { card, ...makeGhost(card, rect) };
  card.style.visibility = 'hidden';
  held.veil.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 460, fill: 'forwards' });
  await held.ghost.animate([
    { transform: at(0, 0, 0, 1) },
    { transform: at(x * 0.1, y * 0.1 - 24, x > 0 ? -4 : 4, 1.07), offset: 0.38 },
    { transform: at(x, y, 0, scale) },
  ], { duration: 460, easing: 'ease-in-out', fill: 'forwards' }).finished;
}

const panelFrames = [{ transform: 'scale(.86)', opacity: 0 }, { transform: 'none', opacity: 1 }];

export function openFromCard(panel) {
  if (!held) return;
  const { ghost, veil } = held;
  veil.remove();
  panel.animate(panelFrames, { duration: 220, easing: 'ease-out' });
  ghost.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: 'forwards' }).finished.then(() => ghost.remove());
}

// Slides the open card out to the side and tucks it behind the next one.
// Returns false while a card is still moving.
export function sendToBack(panel, direction) {
  const dialog = panel.parentElement;
  if (dialog.querySelector('.panel-ghost') || held?.returning) return false;
  if (reduced()) return true;
  const ghost = panel.cloneNode(true);
  ghost.classList.add('panel-ghost');
  ghost.inert = true;
  ghost.querySelectorAll('[id]').forEach((element) => element.removeAttribute('id'));
  Object.assign(ghost.style, {
    left: `${panel.offsetLeft}px`, top: `${panel.offsetTop}px`, width: `${panel.offsetWidth}px`, height: `${panel.offsetHeight}px`,
  });
  dialog.append(ghost);
  ghost.scrollTop = panel.scrollTop;
  const out = `translateX(${-direction * 64}%) rotate(${-direction * 5}deg)`;
  panel.animate([{ transform: 'scale(.93)' }, { transform: 'none' }], { duration: 420, easing: EASE });
  ghost.animate([{ transform: 'none' }, { transform: out }], { duration: 240, easing: 'ease-out', fill: 'forwards' }).finished
    .then(() => {
      ghost.style.zIndex = 0;
      return ghost.animate([{ transform: out }, { transform: 'scale(.9)' }], { duration: 240, easing: 'ease-in', fill: 'forwards' }).finished;
    })
    .finally(() => ghost.remove());
  return true;
}

// The details now show another card, so that one is the gap on the table.
export function swapHeld(card) {
  if (!held || !card) return;
  held.card.style.visibility = '';
  held.card = card;
  card.style.visibility = 'hidden';
}

// Puts the card back in its place on the table.
export async function putDown(panel, dialog) {
  if (!held || held.returning) return;
  held.returning = true;
  await panel.animate([...panelFrames].reverse(), { duration: 170, easing: 'ease-in', fill: 'forwards' }).finished;
  dialog.close();
  const { card } = held;
  card.scrollIntoView({ block: 'nearest' });
  const rect = card.getBoundingClientRect();
  const { x, y, scale } = toCentre(rect);
  Object.assign(held, makeGhost(card, rect));
  held.veil.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 320, fill: 'forwards' });
  await held.ghost.animate(
    [{ transform: at(x, y, 0, scale) }, { transform: at(0, 0, 0, 1) }],
    { duration: 340, easing: EASE, fill: 'forwards' },
  ).finished;
  letGo();
  card.querySelector('.card-link')?.focus({ preventScroll: true });
}

export function letGo() {
  if (!held) return;
  held.card.style.visibility = '';
  held.ghost.remove();
  held.veil.remove();
  held = null;
}
