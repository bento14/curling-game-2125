// Procedural rink sound, no audio files: granite clack, sliding rumble, brush
// swish and a small harbor bell for a score. Created on first user gesture.
export function makeRinkSound() {
  let ctx = null, master = null, muted = false, rumble = null;
  function ensure() {
    if (ctx) { if (ctx.state === "suspended") ctx.resume(); return true; }
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      master = ctx.createGain(); master.gain.value = 0.5; master.connect(ctx.destination);
      return true;
    } catch { return false; }
  }
  function noiseBuffer(seconds) {
    const buffer = ctx.createBuffer(1, ctx.sampleRate * seconds, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    return buffer;
  }
  return {
    unlock() { ensure(); },
    toggleMute() { muted = !muted; if (master) master.gain.value = muted ? 0 : 0.5; return muted; },
    get muted() { return muted; },
    clack(power) {
      if (!ensure() || muted) return;
      const t = ctx.currentTime, gain = ctx.createGain();
      const osc = ctx.createOscillator(), filter = ctx.createBiquadFilter();
      osc.type = "triangle"; osc.frequency.setValueAtTime(1900 + power * 2, t);
      osc.frequency.exponentialRampToValueAtTime(620, t + 0.09);
      filter.type = "bandpass"; filter.frequency.value = 2400;
      gain.gain.setValueAtTime(Math.min(0.5, 0.08 + power / 500), t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
      osc.connect(filter).connect(gain).connect(master); osc.start(t); osc.stop(t + 0.16);
    },
    setRumble(speed, sweeping) {
      if (!ctx || muted) return;
      if (speed > 25 && !rumble) {
        const source = ctx.createBufferSource(); source.buffer = noiseBuffer(2); source.loop = true;
        const filter = ctx.createBiquadFilter(); filter.type = "lowpass"; filter.frequency.value = 420;
        const gain = ctx.createGain(); gain.gain.value = 0;
        source.connect(filter).connect(gain).connect(master); source.start();
        rumble = { source, gain, filter };
      }
      if (rumble) {
        rumble.gain.gain.setTargetAtTime(Math.min(0.16, speed / 2600) + (sweeping ? 0.05 : 0), ctx.currentTime, 0.08);
        rumble.filter.frequency.setTargetAtTime(sweeping ? 1500 : 420, ctx.currentTime, 0.1);
        if (speed <= 25) { const old = rumble; rumble = null; setTimeout(() => { try { old.source.stop(); } catch {} }, 250); }
      }
    },
    bell(points) {
      if (!ensure() || muted) return;
      for (let i = 0; i < Math.max(1, points); i++) {
        const t = ctx.currentTime + i * 0.22, osc = ctx.createOscillator(), gain = ctx.createGain();
        osc.type = "sine"; osc.frequency.value = 880 + i * 110;
        gain.gain.setValueAtTime(0.16, t); gain.gain.exponentialRampToValueAtTime(0.001, t + 0.7);
        osc.connect(gain).connect(master); osc.start(t); osc.stop(t + 0.75);
      }
    },
  };
}
