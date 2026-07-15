// Web Audio synthesis — no binary assets, works offline.
type SoundKey = "chime" | "alert" | "siren" | "success" | "error";

let ctx: AudioContext | null = null;
let masterGain: GainNode | null = null;
let muted = false;
let volume = 0.6;

function ensureCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const AC =
      (window as unknown as { AudioContext?: typeof AudioContext; webkitAudioContext?: typeof AudioContext }).AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    masterGain = ctx.createGain();
    masterGain.gain.value = volume;
    masterGain.connect(ctx.destination);
  }
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

export function setSoundVolume(v: number) {
  volume = Math.max(0, Math.min(1, v));
  if (masterGain) masterGain.gain.value = muted ? 0 : volume;
  if (typeof localStorage !== "undefined") localStorage.setItem("bk_sound_vol", String(volume));
}

export function setSoundMuted(m: boolean) {
  muted = m;
  if (masterGain) masterGain.gain.value = m ? 0 : volume;
  if (typeof localStorage !== "undefined") localStorage.setItem("bk_sound_muted", m ? "1" : "0");
}

export function loadSoundPrefs() {
  if (typeof localStorage === "undefined") return;
  const v = parseFloat(localStorage.getItem("bk_sound_vol") ?? "0.6");
  if (!isNaN(v)) volume = v;
  muted = localStorage.getItem("bk_sound_muted") === "1";
}

function tone(freq: number, dur: number, type: OscillatorType = "sine", startDelay = 0, gain = 0.4) {
  const c = ensureCtx();
  if (!c || !masterGain) return;
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  const t0 = c.currentTime + startDelay;
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g);
  g.connect(masterGain);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

export function playSound(key: SoundKey) {
  if (muted) return;
  switch (key) {
    case "chime":
      tone(880, 0.18, "sine", 0, 0.28);
      tone(1320, 0.22, "sine", 0.08, 0.22);
      break;
    case "success":
      tone(660, 0.12, "triangle", 0, 0.3);
      tone(990, 0.18, "triangle", 0.09, 0.3);
      break;
    case "error":
      tone(220, 0.16, "sawtooth", 0, 0.28);
      tone(180, 0.22, "sawtooth", 0.1, 0.28);
      break;
    case "alert": {
      // three ascending pings
      for (let i = 0; i < 3; i++) tone(700 + i * 220, 0.15, "square", i * 0.18, 0.22);
      break;
    }
    case "siren": {
      // 4s wailing siren
      const c = ensureCtx();
      if (!c || !masterGain) return;
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = "sawtooth";
      const t0 = c.currentTime;
      osc.frequency.setValueAtTime(520, t0);
      for (let i = 0; i < 8; i++) {
        osc.frequency.linearRampToValueAtTime(1100, t0 + i * 0.5 + 0.25);
        osc.frequency.linearRampToValueAtTime(520, t0 + (i + 1) * 0.5);
      }
      g.gain.setValueAtTime(0.35, t0);
      g.gain.setValueAtTime(0.35, t0 + 3.8);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 4);
      osc.connect(g);
      g.connect(masterGain);
      osc.start(t0);
      osc.stop(t0 + 4.05);
      break;
    }
  }
}
