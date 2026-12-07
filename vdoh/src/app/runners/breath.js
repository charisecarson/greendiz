import { $ } from '../core/dom.js';
import { BreathPlayer } from '../breath/player.js';

export function breath(p, host, done, resume, stage) {
  const s = stage.screen(host, '<div data-player></div>');
  const player = BreathPlayer($('[data-player]', s), { pattern: p.pattern, duration: p.seconds || 0, onDone: done });
  return () => player.stop();
}
