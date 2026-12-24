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
      this.noiseBuffer = buffer;
    }

    _noiseBurst(duration, freq, filterType, volume, delay) {
      if (this.muted || !this.ctx || !this.noiseBuffer) return;
      const t0 = this.ctx.currentTime + (delay || 0);
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = filterType || 'bandpass';
      filter.frequency.setValueAtTime(freq || 1200, t0);
      filter.Q.value = 1.2;

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.linearRampToValueAtTime(volume || 0.12, t0 + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + (duration || 0.12));

      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);
      src.start(t0);
      src.stop(t0 + (duration || 0.12) + 0.02);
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

    startMusic(courseId) {
      if (!this.ctx || !this.musicEnabled) return;
      this.stopMusic();
      this.musicPlaying = true;
      this.musicStep = 0;

      const tracks = {
        // Arena 1 (Sunny Bay): Upbeat C-Major Tropical Arcade Pop
        skyward: {
          stepMs: 112,
          bass: [130.81, 0, 196.0, 0, 146.83, 0, 196.0, 0, 164.81, 0, 196.0, 0, 174.61, 196.0, 164.81, 146.83],
          lead: [523.25, 659.25, 783.99, 0, 659.25, 783.99, 880.0, 0, 783.99, 659.25, 587.33, 523.25, 659.25, 0, 783.99, 1046.5],
          leadType: 'triangle',
          bassType: 'triangle',
        },
        // Arena 2 (Neon Factory): Driving A-Minor Electro Synthwave
        factory: {
          stepMs: 102,
          bass: [110.0, 220.0, 110.0, 220.0, 130.81, 261.63, 130.81, 261.63, 146.83, 293.66, 146.83, 293.66, 164.81, 146.83, 130.81, 123.47],
          lead: [440.0, 0, 523.25, 587.33, 659.25, 0, 523.25, 440.0, 587.33, 0, 659.25, 783.99, 880.0, 783.99, 659.25, 523.25],
          leadType: 'square',
          bassType: 'sawtooth',
        },
        // Arena 3 (Summit Gauntlet): Heroic D-Minor Chiptune Climb
        gauntlet: {
          stepMs: 96,
          bass: [146.83, 0, 146.83, 220.0, 174.61, 0, 174.61, 220.0, 196.0, 0, 196.0, 233.08, 220.0, 196.0, 174.61, 164.81],
          lead: [587.33, 698.46, 880.0, 0, 783.99, 698.46, 659.25, 587.33, 698.46, 880.0, 1046.5, 0, 932.33, 880.0, 783.99, 659.25],
          leadType: 'triangle',
          bassType: 'square',
        },
        // Arena 4 (Volcano Turbo Spire): Intense E-Phrygian Boss Rush
        volcano: {
          stepMs: 90,
          bass: [82.41, 82.41, 164.81, 82.41, 87.31, 87.31, 174.61, 87.31, 98.0, 98.0, 196.0, 98.0, 110.0, 98.0, 87.31, 82.41],
          lead: [659.25, 0, 698.46, 659.25, 783.99, 698.46, 659.25, 587.33, 659.25, 783.99, 987.77, 0, 1046.5, 987.77, 783.99, 698.46],
          leadType: 'sawtooth',
          bassType: 'sawtooth',
        },
        // Arena 5 (Lava Caldera): Heavy Volcanic C-Minor Drum & Synth Climb
        lavacaldera: {
          stepMs: 98,
          bass: [98.0, 0, 98.0, 146.83, 110.0, 0, 110.0, 146.83, 130.81, 0, 130.81, 164.81, 146.83, 130.81, 116.54, 98.0],
          lead: [392.0, 466.16, 587.33, 0, 523.25, 466.16, 392.0, 0, 466.16, 587.33, 783.99, 0, 698.46, 587.33, 523.25, 466.16],
          leadType: 'square',
          bassType: 'sawtooth',
        },
      };

      const tr = tracks[courseId] || tracks.skyward;
      this.musicTimer = global.setInterval(() => {
        if (!this.musicPlaying || this.muted || !this.musicEnabled || !this.ctx || this.ctx.state !== 'running') return;
        const step = this.musicStep % 16;
        this.musicStep++;

        // Punchy Kick on 0, 4, 8, 12
        if (step % 4 === 0) {
          this._tone(135, 42, 0.1, 'sine', 0.1, 0);
        }
        // Snare / Clap on 4 & 12
        if (step === 4 || step === 12) {
          this._noiseBurst(0.08, 1800, 'highpass', 0.045, 0);
        }
        // Crisp Hi-hat on off-beats
        if (step % 2 === 1) {
          this._noiseBurst(0.03, 5500, 'highpass', 0.022, 0);
        }

        const bass = tr.bass[step];
        if (bass > 0) {
          this._tone(bass, bass * 0.99, 0.095, tr.bassType, 0.034, 0);
        }
        const lead = tr.lead[step];
        if (lead > 0 && this.musicStep > 8) {
          this._tone(lead, lead, 0.095, tr.leadType, 0.028, 0);
        }
      }, tr.stepMs);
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
      this._tone(210, 580, 0.14, 'triangle', 0.16, 0);
      this._tone(340, 740, 0.1, 'sine', 0.09, 0.02);
      this._noiseBurst(0.07, 1600, 'bandpass', 0.06, 0);
    }

    playAirHop() {
      this._tone(380, 880, 0.13, 'sine', 0.15, 0);
      this._tone(620, 1180, 0.11, 'triangle', 0.1, 0.03);
    }

    playRocket() {
      this._noiseBurst(0.32, 900, 'bandpass', 0.18, 0);
      this._tone(140, 560, 0.34, 'sawtooth', 0.12, 0);
      this._tone(420, 1320, 0.3, 'triangle', 0.12, 0.04);
    }

    playLand(intensity) {
      const vol = Math.min(0.22, 0.06 + intensity * 0.15);
      this._tone(145, 42, 0.12, 'sine', vol, 0);
      this._noiseBurst(0.06, 650, 'lowpass', vol * 0.6, 0);
    }

    playBounce() {
      this._tone(180, 780, 0.24, 'sine', 0.2, 0);
      this._tone(310, 1020, 0.2, 'triangle', 0.11, 0.025);
    }

    playBumper() {
      this._tone(880, 1320, 0.12, 'sine', 0.14, 0);
      this._tone(240, 620, 0.16, 'triangle', 0.16, 0.01);
    }

    playStunt(combo) {
      const pitch = Math.min(1.6, 1 + ((combo || 1) - 1) * 0.12);
      this._tone(440 * pitch, 880 * pitch, 0.14, 'triangle', 0.15, 0);
      this._tone(659 * pitch, 1175 * pitch, 0.18, 'sine', 0.13, 0.05);
    }

    playBoostPad() {
      this._noiseBurst(0.18, 1900, 'bandpass', 0.11, 0);
      this._tone(340, 1120, 0.24, 'sawtooth', 0.1, 0);
      this._tone(580, 1480, 0.2, 'triangle', 0.11, 0.04);
    }

    playCoin() {
      this._tone(987.77, 987.77, 0.065, 'sine', 0.14, 0);
      this._tone(1318.51, 1318.51, 0.14, 'sine', 0.15, 0.055);
      this._tone(1975.53, 1975.53, 0.12, 'triangle', 0.06, 0.07);
    }

    playPickup() {
      this._tone(440, 660, 0.09, 'triangle', 0.14, 0);
      this._tone(660, 1100, 0.15, 'sine', 0.14, 0.06);
    }

    playCheckpoint() {
      this._tone(523.25, 523.25, 0.09, 'triangle', 0.14, 0);
      this._tone(659.25, 659.25, 0.09, 'triangle', 0.14, 0.07);
      this._tone(783.99, 1046.5, 0.24, 'sine', 0.16, 0.14);
    }

    playShockBlast() {
      this._noiseBurst(0.28, 700, 'lowpass', 0.22, 0);
      this._tone(210, 38, 0.32, 'sawtooth', 0.2, 0);
      this._tone(780, 160, 0.22, 'square', 0.09, 0);
    }

    playHit() {
      this._noiseBurst(0.14, 950, 'bandpass', 0.18, 0);
      this._tone(240, 62, 0.2, 'sawtooth', 0.18, 0);
    }

    playLavaSizzle() {
      this._noiseBurst(0.22, 2600, 'highpass', 0.16, 0);
      this._tone(320, 120, 0.2, 'sawtooth', 0.14, 0);
    }

    playFall() {
      this._tone(540, 120, 0.34, 'sine', 0.14, 0);
      this._noiseBurst(0.24, 480, 'lowpass', 0.07, 0.04);
    }

    playBoostStart() {
      this._noiseBurst(0.14, 1450, 'bandpass', 0.09, 0);
      this._tone(240, 760, 0.16, 'sawtooth', 0.08, 0);
      this._tone(420, 980, 0.12, 'triangle', 0.07, 0.03);
    }

    playBotBump() {
      this._tone(160, 72, 0.09, 'triangle', 0.11, 0);
      this._noiseBurst(0.05, 520, 'lowpass', 0.06, 0);
    }

    playRespawn() {
      this._tone(440, 660, 0.1, 'sine', 0.11, 0);
      this._tone(660, 990, 0.16, 'triangle', 0.1, 0.06);
    }

    playWin() {
      const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
      notes.forEach((n, i) => {
        this._tone(n, n, 0.24, 'triangle', 0.16, i * 0.085);
        this._tone(n * 0.5, n * 0.5, 0.24, 'sine', 0.09, i * 0.085);
      });
    }
  }

  FourWheel.audio = new SoundEngine();
})(window);
