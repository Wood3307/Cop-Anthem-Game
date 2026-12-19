// One set of one-shots per visit. All timing uses the audio clock so leaving
// the scene can also cancel sounds that have not started yet.
export function createFoley(sound, signal) {
  const voices = new Set();
  signal?.addEventListener('abort', () => {
    for (const source of voices) {
      source.stop();
      source.disconnect();
    }
    voices.clear();
  }, { once: true });

  return function fx(name, pitch = 0) {
    const ctx = sound?.ctx;
    if (signal?.aborted || !ctx?.createGain || !ctx.createOscillator || !sound.master || sound.muted ||
        sound.id === 'silent' || globalThis.document?.hidden ||
        ctx.state === 'closed' || ctx.state === 'suspended') return;

    const now = ctx.currentTime;
    const ratio = 2 ** ((Number.isFinite(pitch) ? pitch : 0) / 12);
    const hz = value => Math.max(20, Math.min(ctx.sampleRate * .45, value * ratio));
    const root = sound.id === 'park' ? 233.08 : 311.13; // B-flat outdoors, E-flat in the café

    function voice(source, output, delay, length, level, attack, offset = 0) {
      const at = now + delay;
      const env = ctx.createGain();
      env.gain.setValueAtTime(0, at);
      env.gain.linearRampToValueAtTime(level, at + attack);
      if (attack > .02) {
        env.gain.linearRampToValueAtTime(level * .66, at + (length + attack) / 2);
        env.gain.linearRampToValueAtTime(0, at + length);
      } else {
        env.gain.exponentialRampToValueAtTime(.0001, at + length);
      }
      output.connect(env);
      env.connect(sound.master);
      source.onended = () => voices.delete(source);
      source.start(at, offset);
      source.stop(at + length);
      voices.add(source);
    }

    function tone(delay, length, startHz, endHz, level, type = 'sine') {
      const osc = ctx.createOscillator();
      osc.type = type;
      osc.frequency.setValueAtTime(hz(startHz), now + delay);
      osc.frequency.exponentialRampToValueAtTime(hz(endHz), now + delay + length);
      voice(osc, osc, delay, length, level, .004);
    }

    // Different slices of the host's existing white noise keep repeated
    // gestures from sounding identical. A moving band gives each material a grain.
    function sweep(delay, length, startHz, endHz, level, attack = .006, q = 1) {
      if (!sound.noise || !ctx.createBufferSource || !ctx.createBiquadFilter) return;
      const src = ctx.createBufferSource();
      src.buffer = sound.noise;
      src.loop = true;
      const band = ctx.createBiquadFilter();
      band.type = 'bandpass';
      band.Q.value = q;
      band.frequency.setValueAtTime(hz(startHz), now + delay);
      band.frequency.exponentialRampToValueAtTime(hz(endHz), now + delay + length);
      src.connect(band);
      voice(src, band, delay, length, level, attack, Math.random() * src.buffer.duration);
    }

    switch (name) {
      case 'doorbell':
        for (const f of [330,665,1003]) tone(0,.8,f,f,.05);
        break;
      case 'organ':
        // Semitones from A4, with a softer octave and twelfth like the church score.
        for (const [multiple, level] of [[1,.16],[2,.054],[3,.02]]) {
          const f = 440 * multiple;
          tone(0,.96,f,f,level);
        }
        break;
      case 'pick':
        sweep(0, .12, 860, 2870, .21, .032);
        sweep(.064, .09, 3600, 1900, .17);
        break;
      case 'turn':
        sweep(0, .16, 1650, 4000, .15, .052);
        sweep(.109, .14, 2670, 600, .25);
        break;
      case 'lay':
        sweep(0, .21, 2100, 340, .21, .035);
        tone(.035, .16, 195, 75, .072);
        sweep(.106, .095, 3200, 1200, .095);
        break;
      case 'gust':
        sweep(0, 1.8, 230, 840, .3, .81, .68);
        sweep(.15, 1.65, 2900, 670, .11, .71, 1.3);
        sweep(.2, 1.4, 460, 830, .22, .63, 13);
        // Flutter as the individual sheets lift at the crest of the gust.
        for (const at of [.69, .82, 1.01, 1.22]) sweep(at, .19, 2500, 730, .21);
        break;
      case 'miss':
        tone(0, .2, 188, 69, .11, 'triangle');
        sweep(0, .13, 560, 170, .22);
        break;
      case 'shine':
        tone(0, .34, root * 4, root * 4, .057);
        tone(.082, .42, root * 6, root * 6, .042);
        break;
      case 'brim':
        sweep(0, .14, 1130, 390, .23, .035);
        tone(.067, .13, 296, 176, .075, 'triangle');
        break;
      case 'brush':
        sweep(0, .17, 3900, 670, .17, .03, .75);
        break;
      case 'comb':
        for (let i = 0; i < 7; i++) {
          sweep(i * .023, .042, 2200 + i * 186, 1060, .15, .002, 1.9);
        }
        break;
      case 'slide':
        sweep(0, .23, 370, 2790, .19, .072, 1.6);
        sweep(.144, .08, 1480, 820, .19);
        break;
      case 'button':
        tone(0, .065, 790, 670, .058, 'triangle');
        tone(.049, .086, 1350, 1200, .069);
        sweep(.048, .074, 3900, 1900, .18);
        break;
      case 'sole':
        // A leather creak, just as the camera finds the split shoe.
        sweep(0, .17, 700, 220, .12, .04);
        tone(.045, .11, 298, 471, .044, 'triangle');
        tone(.124, .24, 423, 128, .052, 'triangle');
        break;
      case 'tick':
        tone(0, .081, 940, 774, .039);
        sweep(0, .057, 2050, 900, .095);
        break;
      case 'win':
        // Major sixth with an added ninth, rolled from the bass upwards.
        [0, 4, 7, 9, 14].forEach((n, i) => {
          const f = root * 2 ** (n / 12);
          tone(i * .048, .65, f, f, .058, 'triangle');
        });
        break;
      case 'timeout':
        tone(0, .155, 393, 366, .075, 'triangle');
        tone(.13, .48, 349, 147, .091, 'triangle');
        break;
    }
  };
}
