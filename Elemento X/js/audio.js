(function (global) {
  'use strict';

  const EX = (global.ElementoX = global.ElementoX || {});

  class AudioSFX {
    constructor() {
      this.ctx = null;
      this.muted = false;
    }

    unlock() {
      // iOS 17+: hint playback session so game audio plays even if the silent switch is toggled
      try {
        if (navigator.audioSession && navigator.audioSession.type !== 'playback') {
          navigator.audioSession.type = 'playback';
        }
      } catch (_) {}

      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
        }
      }
      if (!this.ctx) return Promise.resolve(false);

      const resumePromise =
        this.ctx.state === 'suspended' ? this.ctx.resume().catch(() => {}) : Promise.resolve();

      // Mobile Safari / Chrome hardware kick: play a silent 1-sample buffer inside the user gesture
      try {
        const buf = this.ctx.createBuffer(1, 1, 22050);
        const src = this.ctx.createBufferSource();
        src.buffer = buf;
        src.connect(this.ctx.destination);
        src.start(0);
      } catch (_) {}

      return resumePromise.then(() => this.ctx && this.ctx.state === 'running');
    }

    toggleMute() {
      this.muted = !this.muted;
      return this.muted;
    }

    _tone(freq, duration, type = 'sine', gainVal = 0.12, delay = 0, freqEnd = null) {
      if (this.muted || !this.ctx) return;
      const now = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (freqEnd !== null) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + duration);
      }
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(gainVal, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    }

    playCountdown(num) {
      this._tone(num === 1 ? 587 : 440, 0.14, 'triangle', 0.13);
    }

    playGo() {
      this._tone(523.25, 0.12, 'triangle', 0.14, 0);
      this._tone(783.99, 0.28, 'triangle', 0.16, 0.09);
    }

    playJump() {
      this._tone(240, 0.14, 'sine', 0.1, 0, 520);
    }

    playBump() {
      this._tone(160, 0.12, 'square', 0.08, 0, 80);
    }

    playSlime() {
      this._tone(280, 0.22, 'sawtooth', 0.09, 0, 95);
    }

    playCorrect() {
      this._tone(523.25, 0.11, 'triangle', 0.14, 0);
      this._tone(659.25, 0.11, 'triangle', 0.14, 0.07);
      this._tone(783.99, 0.22, 'triangle', 0.16, 0.14);
    }

    playWrong() {
      this._tone(210, 0.16, 'sawtooth', 0.11, 0, 150);
      this._tone(155, 0.24, 'sawtooth', 0.11, 0.13, 110);
    }

    playRelocate() {
      this._tone(330, 0.14, 'sine', 0.1, 0, 660);
      this._tone(660, 0.18, 'triangle', 0.1, 0.1, 990);
    }

    playQualified() {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, i) => this._tone(n, 0.2, 'triangle', 0.15, i * 0.09));
    }

    playCrown() {
      const notes = [523.25, 659.25, 783.99, 1046.5, 987.77, 1046.5];
      notes.forEach((n, i) => this._tone(n, 0.24, 'triangle', 0.17, i * 0.1));
    }

    playD20Tick(pitchStep = 0) {
      this._tone(320 + pitchStep * 28, 0.055, 'triangle', 0.08);
    }

    playD20Fail() {
      this._tone(200, 0.18, 'sawtooth', 0.12, 0, 110);
      this._tone(130, 0.28, 'sawtooth', 0.12, 0.14, 75);
    }

    playD20Rare(isEpic = false) {
      const notes = isEpic ? [440, 554.37, 659.25, 880] : [392, 493.88, 587.33];
      notes.forEach((n, i) => this._tone(n, 0.18, 'triangle', 0.14, i * 0.08));
    }

    playD20Legend() {
      const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
      notes.forEach((n, i) => this._tone(n, 0.28, 'triangle', 0.16, i * 0.075));
      this._tone(1046.5, 0.45, 'sine', 0.12, 0.36);
    }
  }

  EX.AudioSFX = AudioSFX;
})(window);
