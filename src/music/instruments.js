// A small acoustic ensemble, synthesized entirely on the Web Audio clock.
// Each row starts at the fundamental. The reed favours odd harmonics, the
// brass opens into a much brighter spectrum, and the organ matches the stops
// used by the five playable notes outside the church.
const spectra = {
  felt:     [1,.22,.078,.024,.012],
  piano:    [1,.4,.17,.065,.046,.017,.01],
  wire:     [1,.51,.21,.32,.07,.16,.12,.03,.045],
  bass:     [1,.68,.35,.19,.09,.042,.02],
  pizz:     [1,.58,.37,.19,.08,.03,.07,.024],
  clarinet: [1,.057,.405,.043,.157,.032,.061,.014,.022],
  strings:  [1,.64,.42,.24,.18,.14,.11,.12,.073,.066,.053,.045,.022],
  organ:    [1,.34,.125,.05,.015,.02],
  brass:    [1,.78,.68,.53,.32,.23,.17,.095,.07,.034,.022],
};
const seats = { piano:-.12, felt:-.07, pizz:.25, strings:-.22, clarinet:.13,
  celesta:.18, brass:.09, brush:.21, snare:-.14 };
const banks = new WeakMap();

// Cache the room and the band-limited wavetables, never a scene's output bus.
function bankFor(ctx) {
  if (!banks.has(ctx)) banks.set(ctx, {waves:new Map()});
  return banks.get(ctx);
}

function timbre(ctx, name) {
  const {waves} = bankFor(ctx);
  if (!waves.has(name)) {
    const sine = Float32Array.of(0, ...spectra[name]);
    waves.set(name, ctx.createPeriodicWave(new Float32Array(sine.length), sine));
  }
  return waves.get(name);
}

// A short stereo chamber. The first reflections come from different walls;
// higher frequencies dissipate quickly in the diffuse tail. Normalise energy
// per channel so 44.1 and 48 kHz devices get the same amount of ambience.
function chamber(ctx) {
  const bank = bankFor(ctx);
  if (bank.room) return bank.room;
  const rate = ctx.sampleRate;
  const ir = ctx.createBuffer(2, Math.ceil(rate*.8), rate);
  for (let side=0;side<2;side++) {
    const data = ir.getChannelData(side);
    for (const [ms,amp] of [[13,.32],[29,-.26],[47,.19],[68,-.16]]) {
      data[Math.round(rate*(ms+side*(amp>0?5:-4))/1000)] = amp;
    }
    let smooth=0, low=0, energy=0;
    for (let i=0;i<data.length;i++) {
      const t = i/rate;
      if (t>.025) {
        smooth += (.48-.39*t)*(2*Math.random()-1-smooth);
        low += .025*(smooth-low);
        data[i] += (smooth-low)*Math.exp(-8*t)*.1;
      }
      energy += data[i]*data[i];
    }
    const scale = 1/Math.sqrt(energy);
    for (let i=0;i<data.length;i++) data[i] *= scale;
  }
  bank.room = ir;
  return ir;
}

/** Returns play(instrument, MIDI pitch, absolute start, key-down seconds, peak gain). */
export function createOrchestra(ctx, destination, noise) {
  const parts = new Map();
  let room;
  function seat(voice) {
    if (parts.has(voice)) return parts.get(voice);
    const part = ctx.createStereoPanner?.() || ctx.createGain();
    if (part.pan) part.pan.value = seats[voice] || 0;
    part.connect(destination);
    if (ctx.createConvolver && voice!=='kick' && voice!=='bass') {
      if (!room) {
        room = ctx.createConvolver();
        room.normalize = false;
        room.buffer = chamber(ctx);
        room.connect(destination);
      }
      const send = ctx.createGain();
      send.gain.value = voice==='organ' ? .29 : voice==='strings' ? .2 : .115;
      part.connect(send);
      send.connect(room);
    }
    parts.set(voice,part);
    return part;
  }

  return function play(voice, midi, time, seconds, level) {
    if (!(level>0 && seconds>0)) return;
    const output=seat(voice), f=440*2**((midi-69)/12);
    const gate=Math.max(.015, seconds);

    // A short key press shortens the attack too. Never schedule an envelope
    // backwards, or leave a source connected to a running oscillator.
    function envelope(source, node, volume, attack, decay, length, tail, offset=0) {
      const amp=ctx.createGain(), peak=level*volume;
      const end=time+length, stop=end+tail+.008;
      const held=peak*Math.max(.001,Math.exp(-decay*length));
      amp.gain.setValueAtTime(0,time);
      amp.gain.linearRampToValueAtTime(peak,time+Math.min(length*.6,attack));
      amp.gain.exponentialRampToValueAtTime(held,end);
      amp.gain.exponentialRampToValueAtTime(held*.004,end+tail);
      amp.gain.linearRampToValueAtTime(0,stop);
      node.connect(amp);
      amp.connect(output);
      source.start(time,offset);
      source.stop(stop);
    }

    function tone(name, hz, volume, attack, decay, tail, length=gate) {
      if (hz>ctx.sampleRate*.46) return;
      const osc=ctx.createOscillator();
      if (spectra[name] && ctx.createPeriodicWave) osc.setPeriodicWave(timbre(ctx,name));
      osc.frequency.setValueAtTime(hz,time);
      envelope(osc,osc,volume,attack,decay,length,tail);
      return osc;
    }

    function air(hz, width, volume, attack, length) {
      if (!noise || !ctx.createBufferSource || !ctx.createBiquadFilter) return;
      const source=ctx.createBufferSource(), band=ctx.createBiquadFilter();
      source.buffer=noise;
      source.loop=true;
      band.type='bandpass';
      band.frequency.value=Math.min(hz,ctx.sampleRate*.44);
      band.Q.value=width;
      source.connect(band);
      envelope(source,band,volume,attack,3/length,length,.025,Math.random()*noise.duration);
    }

    // Settle into a wind note just below pitch. Vibrato arrives only after
    // the attack and stays off short staccato notes.
    function wind(name, depth, bend) {
      const osc=tone(name,f,.93,.048,.085,.155);
      if (!osc?.detune) return;
      osc.detune.setValueAtTime(-bend,time);
      osc.detune.linearRampToValueAtTime(0,time+.065);
      if (gate<.32) return;
      const vibrato=ctx.createOscillator(), amount=ctx.createGain();
      vibrato.frequency.value=4.9+.04*(midi%9);
      amount.gain.setValueAtTime(0,time+.14);
      amount.gain.linearRampToValueAtTime(depth,time+Math.min(.5,gate));
      vibrato.connect(amount);
      amount.connect(osc.detune);
      vibrato.start(time);
      vibrato.stop(time+gate+.17);
    }

    switch (voice) {
      case 'piano':
      case 'felt': {
        // Paired strings drift apart very slowly. The hammer excites a
        // second, slightly stretched octave that dies faster than the body.
        const soft=voice==='felt', damp=(f/330)**.26;
        tone(voice,f,soft?.64:.53,soft?.012:.004,1.55*damp,.22);
        tone('felt',f*1.0011,.235,.009,2.1*damp,.2);
        tone('wire',f*2.0027,soft?.085:.235,.003,7.3*damp,.08,Math.min(gate,.55));
        air(soft?830:1750,.7,soft?.065:.105,.002,.038);
        break;
      }
      case 'bass':
      case 'pizz': {
        const low=voice==='bass';
        tone(voice,f,.79,.006,low?2.85:6.1,.135);
        tone('wire',f*2.006,.23,.003,14,.06,Math.min(gate,.24));
        air(low?760:1820,1,.15,.002,.057);
        break;
      }
      case 'clarinet':
        wind('clarinet',4.8,12);
        air(1500,1.1,.06,.018,Math.min(gate,.24));
        break;
      case 'brass':
        wind('brass',7,32);
        tone('wire',f*2,.135,.034,10,.054,Math.min(gate,.24));
        break;
      case 'strings':
        tone('strings',f,.49,.104,.07,.32);
        tone('strings',f*.9968,.29,.16,.11,.31);
        tone('strings',f*1.0039,.24,.21,.09,.32);
        break;
      case 'organ':
        tone('organ',f,.82,.081,.025,.32);
        tone('sine',f*2.001,.12,.12,.02,.28);
        air(1250,.9,.055,.012,.065);
        break;
      case 'celesta':
        tone('sine',f,.68,.005,2.1,.22);
        tone('sine',f*2.995,.21,.003,6.2,.14);
        tone('sine',f*5.43,.095,.002,11,.09,Math.min(gate,.34));
        break;
      case 'brush':
        air(6250,.88,.85,.023,Math.min(gate,.23));
        break;
      case 'kick': {
        const drum=tone('sine',123,.95,.002,21,.07,Math.min(gate,.21));
        drum.frequency.exponentialRampToValueAtTime(54,time+.071);
        air(1700,.6,.17,.002,.035);
        break;
      }
      case 'snare':
        tone('sine',186,.45,.0015,29,.04,Math.min(gate,.125));
        air(3400,.6,.88,.003,Math.min(gate,.154));
        break;
    }
  };
}
