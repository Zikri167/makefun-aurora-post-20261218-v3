// Aurora Post — tiny WebAudio synth: deal, place, combo, bust, win and loss cues.
'use strict';
var AuroraPost = window.AuroraPost || (window.AuroraPost = {});

AuroraPost.Audio = {
  context: null,
  muted: false,
  ensure() {
    if (!this.context && typeof window.AudioContext === 'function') {
      this.context = new window.AudioContext();
    }
    if (this.context && this.context.state === 'suspended') this.context.resume();
    return this.context;
  },
  tone(frequency, seconds, type, delay, gainValue) {
    if (this.muted) return;
    const context = this.ensure();
    if (!context) return;
    const start = context.currentTime + (delay || 0);
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = type || 'sine';
    oscillator.frequency.setValueAtTime(frequency, start);
    gain.gain.setValueAtTime(gainValue || 0.08, start);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
    oscillator.connect(gain).connect(context.destination);
    oscillator.start(start);
    oscillator.stop(start + seconds + 0.02);
  },
  deal() { this.tone(520, 0.09, 'triangle', 0, 0.05); this.tone(660, 0.09, 'triangle', 0.07, 0.05); },
  place() { this.tone(340, 0.12, 'triangle', 0, 0.09); this.tone(510, 0.1, 'sine', 0.05, 0.06); },
  combo() { [660, 880, 1100].forEach((note, i) => this.tone(note, 0.16, 'sine', i * 0.09, 0.07)); },
  bust() { this.tone(160, 0.3, 'sawtooth', 0, 0.07); this.tone(110, 0.34, 'sawtooth', 0.08, 0.06); },
  exact() { [784, 988, 1175, 1568].forEach((note, i) => this.tone(note, 0.2, 'triangle', i * 0.1, 0.07)); },
  win() { [523, 659, 784, 1047, 1319].forEach((note, i) => this.tone(note, 0.34, 'triangle', i * 0.14, 0.08)); },
  loss() { [392, 330, 262, 196].forEach((note, i) => this.tone(note, 0.36, 'sine', i * 0.17, 0.07)); },
  click() { this.tone(720, 0.06, 'sine', 0, 0.04); },
};
