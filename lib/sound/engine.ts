/* eslint-disable @typescript-eslint/no-explicit-any */
// React Bits Sound Lab dvigatelining ixchamlashtirilgan nusxasi (faqat tone/noise qatlamlari va reverb).
// Tovush Web Audio orqali dasturiy ravishda hosil qilinadi — audio fayl kerak emas.

const TAU = Math.PI * 2;
const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));
const db = (v: number) => Math.pow(10, v / 20);

const random = (seed: number) => {
  let state = seed >>> 0 || 1;
  return () => {
    state = (state + 1831565813) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

export type SoundRecipe = any;

const rampShape = (ramp: any, scaleTime: number, log: boolean) => {
  if (typeof ramp === "number") return () => ramp;
  const delay = (ramp.delay ?? 0) * scaleTime;
  const span = Math.max(1e-4, (ramp.time ?? 0.1) * scaleTime);
  const curve = ramp.curve ?? 2;
  return (time: number) => {
    const y = clamp((time - delay) / span, 0, 1);
    const e = curve >= 1 ? 1 - Math.pow(1 - y, curve) : Math.pow(y, 1 / curve);
    return log && ramp.from > 0 && ramp.to > 0
      ? ramp.from * Math.pow(ramp.to / ramp.from, e)
      : ramp.from + (ramp.to - ramp.from) * e;
  };
};

const envelopeLength = (env: any) =>
  (env.attack ?? 2e-3) + (env.hold ?? 0) + (env.decay ?? 0.2) + ((env.sustain ?? 0) > 0 ? (env.release ?? 0.1) : 0);

const envelopeShape = (env: any) => {
  const attack = Math.max(4e-4, env.attack ?? 2e-3);
  const hold = env.hold ?? 0;
  const decay = Math.max(2e-3, env.decay ?? 0.2);
  const sustain = clamp(env.sustain ?? 0, 0, 1);
  const release = Math.max(2e-3, env.release ?? 0.1);
  const k = env.curve ?? 5;
  const fall = (y: number) => (Math.exp(-k * y) - Math.exp(-k)) / (1 - Math.exp(-k));
  return (time: number) => {
    if (time <= 0) return 0;
    if (time < attack) return Math.sin(((time / attack) * Math.PI) / 2);
    let t = time - attack;
    if (t < hold) return 1;
    t -= hold;
    if (t < decay) return sustain + (1 - sustain) * fall(t / decay);
    if (sustain <= 0) return 0;
    t -= decay;
    if (t < release) return sustain * fall(t / release);
    return 0;
  };
};

const applyCurve = (
  param: AudioParam,
  shape: (t: number) => number,
  start: number,
  length: number,
  rate: number,
  map: (v: number) => number = (v) => v,
) => {
  const steps = clamp(Math.ceil(length * rate), 2, 4096);
  const values = new Float32Array(steps);
  for (let i = 0; i < steps; i += 1) values[i] = map(shape((i / (steps - 1)) * length));
  param.value = values[0];
  param.setValueCurveAtTime(values, start, length);
};

const noiseBuffer = (context: BaseAudioContext, color: string, length: number, seed: number) => {
  const frames = Math.max(1, Math.ceil(length * context.sampleRate));
  const buffer = context.createBuffer(1, frames, context.sampleRate);
  const data = buffer.getChannelData(0);
  const next = random(seed);
  let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0, brown = 0;
  for (let i = 0; i < frames; i += 1) {
    const white = next() * 2 - 1;
    if (color === "pink") {
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.969 * b2 + white * 0.153852;
      b3 = 0.8665 * b3 + white * 0.3104856;
      b4 = 0.55 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.016898;
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11;
      b6 = white * 0.115926;
    } else if (color === "brown") {
      brown = (brown + 0.02 * white) / 1.02;
      data[i] = brown * 3.5;
    } else {
      data[i] = white;
    }
  }
  return buffer;
};

const impulse = (context: BaseAudioContext, decay: number, predelay: number, damp: number, seed: number) => {
  const rate = context.sampleRate;
  const length = Math.ceil((decay * 1.15 + predelay) * rate);
  const buffer = context.createBuffer(2, length, rate);
  const taps = [71e-4, 0.0113, 0.0167, 0.0229, 0.0311, 0.0373];
  for (let channel = 0; channel < 2; channel += 1) {
    const data = buffer.getChannelData(channel);
    const next = random(seed * 31 + channel * 977 + 17);
    let low = 0;
    let energy = 0;
    for (let i = 0; i < length; i += 1) {
      const time = i / rate - predelay;
      if (time < 0) continue;
      const cutoff = damp * Math.pow(0.18, time / decay) + 300;
      const a = 1 - Math.exp((-TAU * cutoff) / rate);
      low += a * (next() * 2 - 1 - low);
      const swell = Math.min(1, time / 4e-3);
      const value = low * Math.exp((-6.9 * time) / decay) * swell;
      data[i] = value;
      energy += value * value;
    }
    taps.forEach((tap, index) => {
      const at = Math.round((predelay + tap * (channel ? 1.13 : 1)) * rate);
      if (at < length) data[at] += (0.5 - index * 0.06) * Math.sqrt(energy / length) * 3;
    });
    let total = 0;
    for (let i = 0; i < length; i += 1) total += data[i] * data[i];
    const scale = 1 / Math.sqrt(Math.max(total, 1e-12));
    for (let i = 0; i < length; i += 1) data[i] *= scale;
  }
  return buffer;
};

const filtersOf = (layer: any): any[] => (layer.filter ? (Array.isArray(layer.filter) ? layer.filter : [layer.filter]) : []);

const buildLayer = (
  context: OfflineAudioContext,
  layer: any,
  index: number,
  destination: AudioNode,
  recipe: SoundRecipe,
  end: number,
) => {
  const rate = context.sampleRate;
  const start = layer.at ?? 0;
  const env = layer.env ?? { attack: 2e-3, decay: 0.2 };
  const span = Math.min(envelopeLength(env) + 0.01, end - start);
  if (span <= 0) return;
  const nyquist = rate / 2 - 100;
  const output = context.createGain();
  output.gain.value = db(layer.gain ?? 0);
  let tail: AudioNode = output;
  filtersOf(layer).forEach((spec) => {
    const node = context.createBiquadFilter();
    node.type = spec.type;
    applyCurve(node.frequency, rampShape(spec.freq, 1, true), start, span, 400, (v) => clamp(v, 10, nyquist));
    if (spec.q !== undefined) applyCurve(node.Q, rampShape(spec.q, 1, false), start, span, 200);
    tail.connect(node);
    tail = node;
  });
  tail.connect(destination);
  const seed = (recipe.seed ?? 1) * 7919 + index * 104729;
  if (layer.type === "noise") {
    const source = context.createBufferSource();
    source.buffer = noiseBuffer(context, layer.color ?? "white", span + 0.05, seed);
    const amp = context.createGain();
    applyCurve(amp.gain, envelopeShape(env), start, span, 600);
    source.connect(amp);
    amp.connect(output);
    source.start(start);
    source.stop(start + span);
    return;
  }
  const freqShape = rampShape(layer.freq, 1, true);
  const amp = context.createGain();
  applyCurve(amp.gain, envelopeShape(env), start, span, 600);
  amp.connect(output);
  const osc = context.createOscillator();
  osc.type = layer.wave ?? "sine";
  applyCurve(osc.frequency, freqShape, start, span, 400, (v) => clamp(v, 1, nyquist));
  osc.connect(amp);
  osc.start(start);
  osc.stop(start + span);
};

const loudness = (channels: Float32Array[], rate: number) => {
  const win = Math.max(1, Math.round(rate * 0.05));
  let best = 0;
  const length = channels[0].length;
  for (let start = 0; start < length; start += Math.round(win / 2)) {
    let sum = 0;
    const stop = Math.min(length, start + win);
    for (let i = start; i < stop; i += 1) for (const data of channels) sum += data[i] * data[i];
    best = Math.max(best, sum / ((stop - start) * channels.length));
  }
  return Math.sqrt(best);
};

const finish = (buffer: AudioBuffer, recipe: SoundRecipe) => {
  const rate = buffer.sampleRate;
  const channels = Array.from({ length: buffer.numberOfChannels }, (_, i) => buffer.getChannelData(i));
  const floor = db(-70);
  let first = channels[0].length;
  channels.forEach((data) => {
    for (let i = 0; i < first; i += 1) {
      if (Math.abs(data[i]) > floor) {
        first = i;
        break;
      }
    }
  });
  const lead = Math.max(0, first - Math.round(rate * 2e-3));
  if (lead > 0) {
    channels.forEach((data) => {
      data.copyWithin(0, lead);
      data.fill(0, data.length - lead);
    });
  }
  let last = 0;
  channels.forEach((data) => {
    for (let i = data.length - 1; i > last; i -= 1) {
      if (Math.abs(data[i]) > floor) {
        last = i;
        break;
      }
    }
  });
  const length = Math.min(buffer.length, last + Math.round(rate * 0.02));
  const fadeOut = Math.min(Math.round(rate * 0.02), length);
  const fadeIn = Math.round(rate * 6e-4);
  let mean = 0;
  channels.forEach((data) => {
    for (let i = 0; i < length; i += 1) mean += data[i];
  });
  mean /= length * channels.length;
  const level = loudness(channels, rate);
  const target = db(recipe.loudness ?? -16);
  let gain = level > 1e-6 ? target / level : 1;
  let peak = 0;
  channels.forEach((data) => {
    for (let i = 0; i < length; i += 1) peak = Math.max(peak, Math.abs(data[i] - mean));
  });
  if (peak * gain > db(-1)) gain = db(-1) / peak;
  gain *= db(recipe.gain ?? 0);
  channels.forEach((data) => {
    for (let i = 0; i < data.length; i += 1) {
      if (i >= length) {
        data[i] = 0;
        continue;
      }
      let value = (data[i] - mean) * gain;
      if (i < fadeIn) value *= Math.sin(((i / fadeIn) * Math.PI) / 2);
      const remaining = length - i;
      if (remaining < fadeOut) value *= 0.5 - 0.5 * Math.cos((remaining / fadeOut) * Math.PI);
      data[i] = Math.abs(value) > 0.999 ? Math.sign(value) * 0.999 : value;
    }
  });
  const out = new AudioBuffer({ length, numberOfChannels: buffer.numberOfChannels, sampleRate: rate });
  channels.forEach((data, c) => out.copyToChannel(data.subarray(0, length), c));
  return out;
};

async function renderSound(recipe: SoundRecipe, sampleRate = 48000) {
  const reverb = recipe.reverb;
  const echoless = 0.05;
  const end = recipe.duration + (reverb ? reverb.decay * 1.1 + (reverb.predelay ?? 0) : 0) + echoless;
  const context = new OfflineAudioContext(2, Math.ceil(end * sampleRate), sampleRate);
  const bus = context.createGain();
  recipe.layers.forEach((layer: any, i: number) => buildLayer(context, layer, i, bus, recipe, recipe.duration));
  const highpass = context.createBiquadFilter();
  highpass.type = "highpass";
  highpass.frequency.value = recipe.highpass ?? 24;
  highpass.Q.value = 0.6;
  const lowpass = context.createBiquadFilter();
  lowpass.type = "lowpass";
  lowpass.frequency.value = clamp(recipe.lowpass ?? 16000, 400, sampleRate / 2 - 200);
  lowpass.Q.value = 0.5;
  bus.connect(highpass);
  highpass.connect(lowpass);
  const mix = context.createGain();
  lowpass.connect(mix);
  if (reverb && reverb.mix > 0) {
    const convolver = context.createConvolver();
    convolver.normalize = false;
    convolver.buffer = impulse(context, reverb.decay, reverb.predelay ?? 0.01, reverb.damp ?? 6500, recipe.seed ?? 1);
    const wet = context.createGain();
    wet.gain.value = clamp(reverb.mix, 0, 0.9) * 2.2;
    lowpass.connect(convolver);
    convolver.connect(wet);
    wet.connect(mix);
  }
  mix.connect(context.destination);
  return finish(await context.startRendering(), recipe);
}

let sharedContext: AudioContext | null = null;
const cache = new Map<SoundRecipe, Promise<AudioBuffer>>();

const audio = () => {
  if (!sharedContext) {
    const Ctx = window.AudioContext || (window as any).webkitAudioContext;
    sharedContext = new Ctx({ latencyHint: "interactive" });
  }
  return sharedContext!;
};

const bufferFor = (recipe: SoundRecipe, rate: number) => {
  let pending = cache.get(recipe);
  if (!pending) {
    pending = renderSound(recipe, rate);
    cache.set(recipe, pending);
  }
  return pending;
};

/** Tovushni oldindan tayyorlaydi (birinchi bosishda kechikish bo'lmasligi uchun). */
export function preloadSound(recipe: SoundRecipe) {
  if (typeof window === "undefined") return;
  bufferFor(recipe, audio().sampleRate).catch(() => undefined);
}

export async function playSound(recipe: SoundRecipe, volume = 1) {
  if (typeof window === "undefined") return;
  const context = audio();
  if (context.state === "suspended") await context.resume();
  const buffer = await bufferFor(recipe, context.sampleRate);
  const source = context.createBufferSource();
  source.buffer = buffer;
  const gain = context.createGain();
  gain.gain.value = clamp(volume, 0, 1);
  source.connect(gain);
  gain.connect(context.destination);
  source.start();
}
