export class SoundEngine {
  constructor() { this.context = null; }

  tone(frequency, duration, volume = 0.12, type = 'square', delay = 0) {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    try {
      this.context ||= new AudioContext();
      if (this.context.state === 'suspended') this.context.resume();
      const start = this.context.currentTime + delay;
      const oscillator = this.context.createOscillator();
      const gain = this.context.createGain();
      oscillator.type = type;
      oscillator.frequency.setValueAtTime(frequency, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(Math.max(0.001, volume), start + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
      oscillator.connect(gain).connect(this.context.destination);
      oscillator.start(start);
      oscillator.stop(start + duration + 0.01);
    } catch { /* Audio is optional when the browser blocks it. */ }
  }

  effect(name, volume) {
    if (!volume) return;
    const notes = {
      click: [[620, .06], [830, .07]],
      pick: [[440, .08], [660, .1]],
      reveal: [[330, .1], [495, .1], [660, .16]],
      clash: [[110, .24], [82, .3]],
      win: [[523, .12], [659, .12], [784, .12], [1047, .3]],
      lose: [[392, .14], [330, .14], [262, .3]],
      draw: [[392, .1], [392, .1], [523, .2]],
    }[name] || [];
    let delay = 0;
    for (const [frequency, duration] of notes) {
      this.tone(frequency, duration, volume * .12, name === 'clash' ? 'sawtooth' : 'square', delay);
      delay += duration * .8;
    }
  }

  music(step, volume) {
    if (!volume) return;
    const melody = [262, 330, 392, 523, 392, 330, 294, 392, 440, 587, 440, 392, 330, 392, 262, 196];
    this.tone(melody[step % melody.length], .19, volume * .035, 'triangle');
    if (step % 4 === 0) this.tone(131, .27, volume * .025, 'sine');
  }
}
