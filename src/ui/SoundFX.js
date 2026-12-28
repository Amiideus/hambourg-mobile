/**
 * Procedural WebAudio micro-SFX synthesizer for Hambourg Mobile.
 * Zero external audio assets; unlocked on first pointer/key gesture.
 */
const MUTE_KEY = 'hambourg_mobile_mute';

export class SoundFX {
  constructor() {
    this.ctx = null;
    this.muted = false;
    try {
      this.muted = window.localStorage.getItem(MUTE_KEY) === '1';
    } catch {
      this.muted = false;
    }
    this.lastPickupSound = 0;
    this.lastLoadSound = 0;
  }

  unlock() {
    try {
      if (!this.ctx) {
        const AudioCtor = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtor) return;
        this.ctx = new AudioCtor();
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
    } catch {
      // Ignore in restricted or headless browsers
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    try {
      window.localStorage.setItem(MUTE_KEY, this.muted ? '1' : '0');
    } catch {
      // Ignore storage errors
    }
    if (!this.muted) this.unlock();
    return this.muted;
  }

  playTone(freq, duration, type = 'sine', gainPeak = 0.08, freqEnd = null, delay = 0) {
    if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
    try {
      const now = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (freqEnd !== null) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + duration);
      }
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(gainPeak, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    } catch {
      // Ignore audio scheduling errors
    }
  }

  vibrate(pattern) {
    if (this.muted) return;
    try {
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        navigator.vibrate(pattern);
      }
    } catch {
      // Ignore vibration errors in unsupported browsers
    }
  }

  playEvents(events) {
    if (this.muted || !this.ctx || !Array.isArray(events) || events.length === 0) return;
    for (let i = 0; i < events.length; i += 1) {
      const e = events[i];
      if (e.type === 'pickup') {
        const now = performance.now();
        if (now - this.lastPickupSound > 45) {
          this.lastPickupSound = now;
          const step = Math.min(10, (e.stackLen || 1) - 1);
          const f = 320 * Math.pow(1.075, step);
          this.playTone(f, 0.085, 'triangle', 0.07, f * 1.18);
          this.vibrate(8);
        }
      } else if (e.type === 'item_loaded') {
        const now = performance.now();
        if (now - this.lastLoadSound >= 90) {
          this.lastLoadSound = now;
          this.playTone(620, 0.08, 'triangle', 0.06, 860, 0);
        }
      } else if (e.type === 'deliver' || e.type === 'warehouse_deposit') {
        this.playTone(190, 0.075, 'sine', 0.055, 110);
      } else if (e.type === 'cash_pickup' || e.type === 'autobank_sweep') {
        this.playTone(760, 0.09, 'sine', 0.06, 980, 0);
        this.playTone(1040, 0.14, 'triangle', 0.055, 1320, 0.045);
      } else if (e.type === 'truck_dispatched') {
        this.playTone(185, 0.18, 'sawtooth', 0.032, 185, 0);
        this.playTone(233, 0.22, 'sawtooth', 0.028, 233, 0.02);
        this.vibrate(16);
      } else if (e.type === 'train_dispatched') {
        this.playTone(146, 0.34, 'sawtooth', 0.036, 146, 0);
        this.playTone(220, 0.34, 'sawtooth', 0.03, 220, 0.03);
        this.vibrate(16);
      } else if (e.type === 'pad_unlocked') {
        this.playTone(523, 0.12, 'triangle', 0.08, 523, 0);
        this.playTone(659, 0.14, 'triangle', 0.08, 659, 0.08);
        this.playTone(784, 0.26, 'triangle', 0.09, 1046, 0.16);
        this.vibrate([18, 28, 24]);
      } else if (e.type === 'vip_delivered') {
        this.playTone(880, 0.12, 'triangle', 0.07, 1175, 0);
        this.playTone(1318, 0.22, 'sine', 0.07, 1568, 0.08);
      } else if (e.type === 'vip_missed') {
        this.playTone(220, 0.2, 'square', 0.03, 140);
      } else if (e.type === 'overclock_started') {
        this.playTone(392, 0.14, 'sawtooth', 0.05, 784, 0);
        this.playTone(587, 0.22, 'triangle', 0.07, 1175, 0.07);
        this.vibrate([18, 28, 24]);
      } else if (e.type === 'streak_lost') {
        this.playTone(210, 0.24, 'sawtooth', 0.04, 110, 0);
      } else if (e.type === 'express_train_arrived') {
        this.playTone(523, 0.14, 'triangle', 0.07, 523, 0);
        this.playTone(659, 0.18, 'triangle', 0.07, 659, 0.12);
      } else if (e.type === 'priority_changed') {
        if (e.letter) {
          this.playTone(440, 0.09, 'triangle', 0.065, 520, 0);
          this.playTone(660, 0.14, 'triangle', 0.07, 740, 0.065);
        } else {
          this.playTone(330, 0.1, 'sine', 0.05, 220, 0);
        }
      } else if (e.type === 'unit_stalled') {
        this.playTone(250, 0.11, 'square', 0.03, 210, 0);
        this.playTone(190, 0.14, 'square', 0.03, 150, 0.12);
      } else if (e.type === 'wrench_rescue') {
        this.playTone(540, 0.07, 'triangle', 0.07, 760, 0);
        this.playTone(680, 0.18, 'sawtooth', 0.045, 1180, 0.06);
        this.vibrate(16);
      } else if (e.type === 'blueprint_spent') {
        this.playTone(523, 0.09, 'triangle', 0.07, 523, 0);
        this.playTone(659, 0.1, 'triangle', 0.07, 659, 0.07);
        this.playTone(1046, 0.22, 'sine', 0.08, 1318, 0.14);
      } else if (e.type === 'contract_complete') {
        this.playTone(587, 0.09, 'triangle', 0.07, 587, 0);
        this.playTone(880, 0.11, 'triangle', 0.075, 880, 0.07);
        this.playTone(1175, 0.22, 'sine', 0.08, 1318, 0.14);
        this.vibrate(16);
      } else if (e.type === 'port_chartered') {
        this.playTone(196, 0.3, 'sawtooth', 0.035, 196, 0);
        this.playTone(523, 0.15, 'triangle', 0.08, 659, 0.12);
        this.playTone(784, 0.32, 'triangle', 0.09, 1046, 0.24);
        this.vibrate([18, 28, 24]);
      } else if (e.type === 'flagship_arrived') {
        this.playTone(98, 0.55, 'sawtooth', 0.045, 92, 0);
        this.playTone(146, 0.55, 'sawtooth', 0.032, 138, 0.04);
        this.vibrate([24, 36, 30]);
      } else if (e.type === 'flagship_drop') {
        this.playTone(784, 0.1, 'triangle', 0.075, 1046, 0);
        this.playTone(1046, 0.18, 'sine', 0.08, 1568, 0.07);
        this.vibrate(14);
      } else if (e.type === 'flagship_complete') {
        this.playTone(523, 0.14, 'triangle', 0.08, 523, 0);
        this.playTone(659, 0.14, 'triangle', 0.08, 659, 0.1);
        this.playTone(784, 0.16, 'triangle', 0.09, 784, 0.2);
        this.playTone(1046, 0.42, 'triangle', 0.1, 1046, 0.32);
        this.vibrate([18, 28, 24]);
      }
    }
  }
}
