import type { Greeting } from "@/keep/dialogue";
import type { Climate } from "@/lib/weather";

const loops = ["wind", "night", "stream", "rain", "fan", "rail", "plane"] as const;
type Layer = (typeof loops)[number];
type Cue =
  | "gust"
  | "door"
  | "shut"
  | "step1"
  | "step2"
  | "paper"
  | "chime"
  | "birds"
  | "click"
  | "thunder"
  | "brake"
  | "keys";
type Mix = Record<Layer, number>;

// Load and decode recordings only after the listener opts in.
export class Soundscape {
  private context = new AudioContext();
  private master = this.context.createGain();
  private buffers = new Map<string, Promise<AudioBuffer>>();
  private levels = new Map<Layer, GainNode>();
  private calls = new Map<"birds" | "thunder", GainNode>();
  private mix: Mix = { wind: 0, night: 0, stream: 0, rain: 0, rail: 0, fan: 0, plane: 0 };
  private propeller?: AudioBufferSourceNode;
  private voice?: AudioBufferSourceNode;
  private voiceLevel = this.context.createAnalyser();
  private samples = new Uint8Array(128);
  private throttle = false;
  private enabled = false;
  private hidden = false;
  private generation = 0;
  private sleepTimer = 0;

  get audible() {
    return this.enabled && !this.hidden;
  }

  constructor() {
    this.master.gain.value = 0;
    this.voiceLevel.fftSize = 128;
    this.voiceLevel.connect(this.master);
    this.master.connect(this.context.destination);
  }

  private load(id: Layer | Cue | `host-${Greeting}`): Promise<AudioBuffer> {
    if (id === "gust") return this.load("thunder");
    let pending = this.buffers.get(id);
    if (!pending) {
      pending = fetch((id.startsWith("host-") ? "/keep/" + id.slice(5) : "/audio/" + id) + ".mp3")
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
      if (id === "plane") {
        this.propeller = source;
        source.playbackRate.value = this.throttle ? 1.12 : 0.93;
      }
      source.connect(gain).connect(this.master);
      gain.gain.value = 0;
      gain.gain.setTargetAtTime(this.mix[id], this.context.currentTime, 0.38);
      source.start();
    } catch {
      this.levels.delete(id);
    }
  }

  fly(active: boolean, climbing = false) {
    this.throttle = climbing;
    const at = this.context.currentTime;
    this.mix.plane = active ? (climbing ? 0.36 : 0.25) : 0;
    if (active && this.enabled) void this.layer("plane");
    this.levels.get("plane")?.gain.setTargetAtTime(this.mix.plane, at, 0.09);
    this.propeller?.playbackRate.setTargetAtTime(climbing ? 1.12 : 0.93, at, 0.16);
  }

  setMix(climate: Climate, studio: boolean, reading: boolean, rail = 0, fan = 0) {
    const { sky, phase, wind, intensity } = climate;
    const wet = sky === "rain" || sky === "storm";
    if (wet || phase === "night" || sky === "snow")
      this.calls.get("birds")?.gain.setTargetAtTime(0, this.context.currentTime, 0.16);
    if (sky !== "storm")
      this.calls.get("thunder")?.gain.setTargetAtTime(0, this.context.currentTime, 0.3);
    this.lastWater = -1;
    const level = reading ? 0.38 : 1;
    this.ambientLevel = level;
    this.mix = {
      plane: this.mix.plane,
      rail: rail * level,
      fan: fan * level,
      wind: (0.09 + Math.abs(wind) * 0.1) * level,
      night: phase === "night" && !wet ? 0.21 * level : 0,
      stream: studio ? (wet ? 0.12 : 0.3) * level : 0,
      rain: wet ? Math.min(0.55, intensity * 0.46) * level : 0,
    };
    for (const id of loops) {
      this.levels.get(id)?.gain.setTargetAtTime(this.mix[id], this.context.currentTime, 0.55);
      if (this.enabled && this.mix[id]) void this.layer(id);
    }
  }

  private lastWater = -1;
  private ambientLevel = 1;
  environment(gust: number, flow: number, proximity: number) {
    if (!this.audible) return;
    const wind = Math.min(0.43, 0.035 + Math.sqrt(gust) * 0.095) * this.ambientLevel;
    if (Math.abs(wind - this.mix.wind) > 0.014) {
      this.mix.wind = wind;
      this.levels.get("wind")?.gain.setTargetAtTime(wind, this.context.currentTime, 0.24);
    }
    const amount = Math.min(0.49, proximity * (0.032 + flow * 0.31)) * this.ambientLevel;
    if (Math.abs(this.lastWater - amount) < 0.012) return;
    this.lastWater = amount;
    this.mix.stream = amount;
    if (amount > 0) void this.layer("stream");
    this.levels.get("stream")?.gain.setTargetAtTime(amount, this.context.currentTime, 0.38);
  }

  setActive(enabled: boolean, hidden = document.hidden) {
    if (!enabled || hidden) this.stopGreeting();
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
        gust: 0.5,
        door: 0.25,
        shut: 0.2,
        step1: 0.17,
        step2: 0.16,
        paper: 0.6,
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
      const at = this.context.currentTime + delay;
      if (id === "gust") {
        gain.gain.setTargetAtTime(0, at + 0.28, 0.24);
        source.start(at, 0.36, 1.9);
      } else source.start(at);
    } catch {
      /* Missing recordings should never interrupt navigation. */
    }
  }
  private utterance = 0;
  stopGreeting() {
    this.utterance++;
    this.voice?.stop();
    this.voice = undefined;
  }

  async speak(id: Greeting) {
    this.stopGreeting();
    if (!this.audible) return;
    const token = this.utterance;
    try {
      const data = await this.load(`host-${id}`);
      if (!this.audible || token !== this.utterance) return;
      const node = this.context.createBufferSource();
      this.voice = node;
      node.buffer = data;
      node.connect(this.voiceLevel);
      node.onended = () => {
        if (this.voice === node) this.voice = undefined;
      };
      node.start();
    } catch {
      /* Captions remain available. */
    }
  }

  mouth() {
    if (!this.voice) return 0;
    this.voiceLevel.getByteTimeDomainData(this.samples);
    return Math.min(1, this.samples.reduce((total, v) => total + Math.abs(v - 128), 0) / 650);
  }

  close() {
    this.generation++;
    clearTimeout(this.sleepTimer);
    void this.context.close();
  }
}
