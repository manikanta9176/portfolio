import type { Climate } from "@/lib/weather";

const loops = ["wind", "night", "stream", "rain", "fan", "rail"] as const;
type Layer = (typeof loops)[number];
type Cue = "chime" | "birds" | "click" | "thunder" | "brake" | "keys";
type Mix = Record<Layer, number>;

// Load and decode recordings only after the listener opts in.
export class Soundscape {
  private context = new AudioContext();
  private master = this.context.createGain();
  private buffers = new Map<string, Promise<AudioBuffer>>();
  private levels = new Map<Layer, GainNode>();
  private calls = new Map<"birds" | "thunder", GainNode>();
  private mix: Mix = { wind: 0, night: 0, stream: 0, rain: 0, rail: 0, fan: 0 };
  private enabled = false;
  private hidden = false;
  private generation = 0;
  private sleepTimer = 0;

  get audible() {
    return this.enabled && !this.hidden;
  }

  constructor() {
    this.master.gain.value = 0;
    this.master.connect(this.context.destination);
  }

  private load(id: Layer | Cue) {
    let pending = this.buffers.get(id);
    if (!pending) {
      pending = fetch("/audio/" + id + ".mp3")
        .then((r) => r.arrayBuffer())
        .then((data) => this.context.decodeAudioData(data));
      this.buffers.set(id, pending);
      pending.catch(() => this.buffers.delete(id));
    }
    return pending;
  }

  private async layer(id: Layer) {
    if (this.levels.has(id)) return;
    const gain = this.context.createGain();
    this.levels.set(id, gain);
    try {
      const buffer = await this.load(id);
      if (this.context.state === "closed") return;
      const source = this.context.createBufferSource();
      source.buffer = buffer;
      source.loop = true;
      source.connect(gain).connect(this.master);
      gain.gain.value = 0;
      gain.gain.setTargetAtTime(this.mix[id], this.context.currentTime, 0.38);
      source.start();
    } catch {
      this.levels.delete(id);
    }
  }

  setMix(climate: Climate, studio: boolean, reading: boolean, rail = 0, fan = 0) {
    const { sky, phase, wind, intensity } = climate;
    const wet = sky === "rain" || sky === "storm";
    if (wet || phase === "night" || sky === "snow")
      this.calls.get("birds")?.gain.setTargetAtTime(0, this.context.currentTime, 0.16);
    if (sky !== "storm")
      this.calls.get("thunder")?.gain.setTargetAtTime(0, this.context.currentTime, 0.3);
    const level = reading ? 0.38 : 1;
    this.mix = {
      rail: rail * level,
      fan: fan * level,
      wind: (0.09 + Math.abs(wind) * 0.1) * level,
      night: phase === "night" && !wet ? 0.21 * level : 0,
      stream: studio && !wet ? 0.21 * level : 0,
      rain: wet ? Math.min(0.55, intensity * 0.46) * level : 0,
    };
    for (const id of loops) {
      this.levels.get(id)?.gain.setTargetAtTime(this.mix[id], this.context.currentTime, 0.55);
      if (this.enabled && this.mix[id]) void this.layer(id);
    }
  }

  setActive(enabled: boolean, hidden = document.hidden) {
    this.enabled = enabled;
    this.hidden = hidden;
    this.generation++;
    clearTimeout(this.sleepTimer);
    const active = enabled && !hidden;
    this.master.gain.setTargetAtTime(active ? 0.86 : 0, this.context.currentTime, 0.03);
    if (active) {
      void this.context.resume();
      for (const id of loops) if (this.mix[id]) void this.layer(id);
      for (const id of ["chime", "birds", "click"] as const) void this.load(id);
    } else {
      this.sleepTimer = window.setTimeout(() => void this.context.suspend(), 180);
    }
  }

  async cue(id: Cue, pan = 0, delay = 0, pitch = 1) {
    if (!this.enabled || this.hidden) return;
    const current = this.generation;
    try {
      const buffer = await this.load(id);
      if (current !== this.generation) return;
      const source = this.context.createBufferSource();
      const gain = this.context.createGain();
      const position = this.context.createStereoPanner();
      position.pan.value = Math.max(-1, Math.min(1, pan));
      gain.gain.value = {
        click: 0.3,
        chime: 0.62,
        birds: 0.52,
        brake: 0.44,
        keys: 0.5,
        thunder: 0.58,
      }[id];
      if (id === "birds" || id === "thunder") {
        this.calls.get(id)?.gain.setTargetAtTime(0, this.context.currentTime, 0.1);
        this.calls.set(id, gain);
      }
      source.buffer = buffer;
      source.playbackRate.value = pitch;
      source.connect(gain).connect(position).connect(this.master);
      source.start(this.context.currentTime + delay);
    } catch {
      /* Missing recordings should never interrupt navigation. */
    }
  }
  close() {
    this.generation++;
    clearTimeout(this.sleepTimer);
    void this.context.close();
  }
}
