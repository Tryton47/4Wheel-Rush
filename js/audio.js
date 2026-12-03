(function (global) {
  'use strict';

  const FourWheel = (global.FourWheel = global.FourWheel || {});

  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.muted = false;
      this.musicEnabled = true;
      this.musicPlaying = false;
      this.musicTimer = null;
      this.musicStep = 0;
      this.rollGain = null;
      this.rollFilter = null;
      this.windGain = null;
      this.windFilter = null;
      this.unlocked = false;
    }

    init() {
      if (this.ctx) {
        if (this.ctx.state === 'suspended') {
          this.ctx.resume().catch(() => {});
        }
        return;
      }
      const AudioCtx = global.AudioContext || global.webkitAudioContext;
      if (!AudioCtx) return;

      try {
        this.ctx = new AudioCtx();
        this._setupRollLoop();
        this.unlocked = true;
      } catch (_err) {
        this.ctx = null;
      }
    }

    _setupRollLoop() {
      if (!this.ctx) return;
      const bufferSize = this.ctx.sampleRate;
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * 0.4;
      }
      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;
      noise.loop = true;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 180;
      filter.Q.value = 1.6;

      const gain = this.ctx.createGain();
      gain.gain.value = 0;

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);
      noise.start();

      this.rollFilter = filter;
      this.rollGain = gain;

      // Airborne wind whoosh channel
      const windNoise = this.ctx.createBufferSource();
      windNoise.buffer = buffer;
      windNoise.loop = true;

      const windFilter = this.ctx.createBiquadFilter();
      windFilter.type = 'lowpass';
      windFilter.frequency.value = 320;
      windFilter.Q.value = 0.8;

      const windGain = this.ctx.createGain();
      windGain.gain.value = 0;

      windNoise.connect(windFilter);
      windFilter.connect(windGain);
      windGain.connect(this.ctx.destination);
      windNoise.start();

      this.windFilter = windFilter;
      this.windGain = windGain;
    }

    setMuted(muted) {
      this.muted = !!muted;
      if (this.muted && this.ctx) {
        if (this.rollGain) this.rollGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.04);
        if (this.windGain) this.windGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.04);
      }
    }

    setMusicEnabled(enabled) {
      this.musicEnabled = !!enabled;
      if (!this.musicEnabled) this.stopMusic();
    }

    startMusic() {
      if (!this.ctx || !this.musicEnabled || this.musicPlaying) return;
      this.musicPlaying = true;
      const bassNotes = [130.81, 0, 130.81, 155.56, 174.61, 0, 196.0, 155.56, 130.81, 0, 130.81, 196.0, 233.08, 0, 196.0, 174.61];
      const leadNotes = [523.25, 0, 622.25, 523.25, 698.46, 0, 783.99, 0, 523.25, 622.25, 783.99, 0, 932.33, 783.99, 698.46, 622.25];
      this.musicTimer = global.setInterval(() => {
        if (!this.musicPlaying || this.muted || !this.musicEnabled || !this.ctx || this.ctx.state !== 'running') return;
        const step = this.musicStep % 16;
        this.musicStep++;
        if (step % 4 === 0) {
          this._tone(110, 42, 0.09, 'sine', 0.075, 0);
        }
        if (step % 2 === 1) {
          this._tone(3200, 1800, 0.025, 'triangle', 0.015, 0);
        }
        const bass = bassNotes[step];
        if (bass > 0) {
          this._tone(bass, bass * 0.98, 0.11, 'sawtooth', 0.028, 0);
        }
        const lead = leadNotes[step];
        if (lead > 0 && (this.musicStep > 16)) {
          this._tone(lead, lead, 0.1, 'triangle', 0.026, 0);
        }
      }, 135);
    }

    stopMusic() {
      this.musicPlaying = false;
      if (this.musicTimer !== null) {
        global.clearInterval(this.musicTimer);
        this.musicTimer = null;
      }
    }

    updateRoll(speedRatio, grounded, isBoosting, airSpeedRatio) {
      if (!this.ctx || !this.rollGain || !this.rollFilter) return;
      const now = this.ctx.currentTime;
      if (this.muted || !grounded || speedRatio < 0.05) {
        this.rollGain.gain.setTargetAtTime(0, now, 0.05);
      } else {
        const targetGain = Math.min(0.08, speedRatio * (isBoosting ? 0.08 : 0.048));
        const targetFreq = 130 + speedRatio * 420 + (isBoosting ? 180 : 0);
        this.rollGain.gain.setTargetAtTime(targetGain, now, 0.05);
        this.rollFilter.frequency.setTargetAtTime(targetFreq, now, 0.06);
      }

      if (this.windGain && this.windFilter) {
        const air = airSpeedRatio || 0;
        if (this.muted || grounded || air < 0.15) {
          this.windGain.gain.setTargetAtTime(0, now, 0.06);
        } else {
          this.windGain.gain.setTargetAtTime(Math.min(0.065, air * 0.055), now, 0.06);
          this.windFilter.frequency.setTargetAtTime(260 + air * 650, now, 0.07);
        }
      }
    }

    _tone(freqStart, freqEnd, duration, type, volume, delay) {
      if (this.muted || !this.ctx) return;
      const t0 = this.ctx.currentTime + (delay || 0);
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = type || 'triangle';
      osc.frequency.setValueAtTime(freqStart, t0);
      if (freqEnd !== freqStart) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(30, freqEnd), t0 + duration);
      }

      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.linearRampToValueAtTime(volume || 0.14, t0 + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t0);
      osc.stop(t0 + duration + 0.02);
    }

    playCountdown(isGo) {
      if (isGo) {
        this._tone(523.25, 1046.5, 0.34, 'triangle', 0.18, 0);
        this._tone(659.25, 1318.5, 0.34, 'sine', 0.12, 0.02);
      } else {
        this._tone(440, 410, 0.16, 'triangle', 0.14, 0);
      }
    }

    playJump() {
      this._tone(190, 460, 0.15, 'triangle', 0.14, 0);
    }

    playAirHop() {
      this._tone(310, 680, 0.13, 'sine', 0.14, 0);
      this._tone(520, 880, 0.1, 'triangle', 0.08, 0.02);
    }

    playRocket() {
      this._tone(160, 520, 0.36, 'sawtooth', 0.11, 0);
      this._tone(440, 1280, 0.32, 'triangle', 0.12, 0.04);
    }

    playLand(intensity) {
      const vol = Math.min(0.18, 0.04 + intensity * 0.12);
      this._tone(130, 48, 0.11, 'sine', vol, 0);
    }

    playBounce() {
      this._tone(210, 690, 0.24, 'sine', 0.18, 0);
      this._tone(320, 880, 0.18, 'triangle', 0.09, 0.03);
    }

    playBumper() {
      this._tone(280, 620, 0.16, 'sine', 0.18, 0);
      this._tone(420, 920, 0.14, 'triangle', 0.1, 0.02);
    }

    playStunt(combo) {
      const pitch = Math.min(1.6, 1 + ((combo || 1) - 1) * 0.12);
      this._tone(440 * pitch, 880 * pitch, 0.14, 'triangle', 0.14, 0);
      this._tone(659 * pitch, 1175 * pitch, 0.18, 'sine', 0.12, 0.06);
    }

    playBoostPad() {
      this._tone(360, 980, 0.24, 'sawtooth', 0.09, 0);
      this._tone(540, 1240, 0.2, 'triangle', 0.1, 0.04);
    }

    playCoin() {
      this._tone(987.77, 987.77, 0.07, 'sine', 0.12, 0);
      this._tone(1318.51, 1318.51, 0.15, 'sine', 0.13, 0.065);
    }

    playPickup() {
      this._tone(440, 660, 0.09, 'triangle', 0.13, 0);
      this._tone(660, 990, 0.14, 'triangle', 0.13, 0.07);
    }

    playCheckpoint() {
      this._tone(523.25, 523.25, 0.09, 'triangle', 0.13, 0);
      this._tone(659.25, 659.25, 0.09, 'triangle', 0.13, 0.07);
      this._tone(783.99, 783.99, 0.22, 'triangle', 0.15, 0.14);
    }

    playShockBlast() {
      this._tone(190, 42, 0.32, 'sawtooth', 0.2, 0);
      this._tone(780, 180, 0.22, 'square', 0.08, 0);
    }

    playHit() {
      this._tone(220, 75, 0.19, 'sawtooth', 0.16, 0);
    }

    playFall() {
      this._tone(520, 130, 0.32, 'sine', 0.13, 0);
    }

    playWin() {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, i) => {
        this._tone(n, n, 0.22, 'triangle', 0.15, i * 0.09);
      });
    }
  }

  FourWheel.audio = new SoundEngine();
})(window);
