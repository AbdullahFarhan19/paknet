// Three small tips on the real screen. Each one goes away when you have done it, and they never come back.
import { $, h, finger } from './dom.js';
import { memory } from './dom.js';

// the third words are for a touch screen
const TIPS = [['moved', 'Scroll to zoom. Click a city to go inside, and the name at the top to come back.', 'Pinch to zoom. Tap a city to go inside, and the name at the top to come back.'], ['send', 'Now press Send.'], ['packet', 'Click a packet to open it.', 'Tap a packet to open it.']];
export class Tips {
  constructor(app) { this.app = app; this.i = memory.get('tips') || 0; this.on = false; }
  begin() { this.on = true; this.show(); }
  show() { const e = $('#tip'); if (!this.on || this.i >= TIPS.length || this.app.labs.on) { e.hidden = true; return; } e.replaceChildren(h('span', {}, (finger() && TIPS[this.i][2]) || TIPS[this.i][1]), h('button', { type: 'button', onclick: () => { this.i = TIPS.length; this.save(); this.show(); } }, 'Skip')); e.hidden = false; this.app.bar.place(); }
  save() { memory.set('tips', this.i); }
  did(what, a) { if (!this.on || this.i >= TIPS.length) return; const need = TIPS[this.i][0]; if (what !== need || (what === 'moved' && !(a.view === 'city' || a.view === 'room'))) return; this.i++; this.save(); this.show(); }
}
