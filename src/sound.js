// Original, local Web Audio score. One bar = eight ticks. Each tune is an
// eight-bar phrase, harmonised by the four notes of its matching chord.
const harmony = [
  [48,55,60,64], [43,55,59,62], [45,52,57,60], [41,53,57,60],
  [50,53,57,62], [40,52,55,59], [43,53,59,62], [48,52,55,60],
];
const themes = {
  dusk: [
    [64,0,67,0,72,0,71,69], [67,0,0,0,62,0,0,0],
    [60,0,64,0,69,0,67,64], [65,0,0,0,60,0,0,0],
    [62,0,65,0,69,0,72,0], [71,0,67,0,64,0,0,0],
    [65,0,62,0,59,0,62,0], [60,0,0,0,0,0,0,0],
  ],
  street: [
    [0,64,67,0,72,0,67,64], [0,62,67,0,71,0,67,0],
    [0,60,64,0,69,0,76,0], [72,0,69,0,65,0,0,0],
    [62,65,0,69,0,65,62,0], [64,0,67,0,71,0,64,0],
    [62,0,59,0,65,0,67,0], [64,0,60,0,0,0,0,0],
  ],
  hymn: [
    [60,0,0,0,64,0,67,0], [71,0,0,0,67,0,0,0],
    [69,0,72,0,76,0,0,0], [72,0,0,0,69,0,0,0],
    [65,0,69,0,74,0,72,0], [71,0,67,0,64,0,0,0],
    [62,0,0,0,65,0,59,0], [60,0,0,0,0,0,0,0],
  ],
};
// Melody, tempo, transposition, relative gain. Court intentionally has no score.
const scores = {
  menu:       ['dusk',   78,  0, .74],
  park:       ['dusk',   72, -2, .69],
  restaurant: ['street', 92,  3, .60],
  window:     ['street', 99,  0, .56],
  diner:      ['street',104,  2, .59],
  lady:       ['street', 90,  0, .61],
  theater:    ['street',112,  5, .65],
  umbrella:   ['dusk',   77, -4, .60],
  homeward:   ['dusk',   62, -5, .35],
  church:     ['hymn',   63,  2, .72],
};
const hz = midi => 440 * 2 ** ((midi - 69) / 12);

// One beat per half second. The glass interrupts the first phrase.
// The same three notes return in the upper voice of the church organ.
const prelude = [
  [45,64,0,67,0,0,0,0,0], [40,0,0,0,0,59,62,64,0],
  [45,69,0,0,67,64,0,59,0], [41,60,0,64,0,67,0,0,0],
  [48,72,0,71,67,64,0,0,0],
];

export class Sound {
  constructor() {
    this.id = 'menu';
    this.muted = false;
    this.onVisible = () => this.sync();
  }

  // Call synchronously inside a click/keydown handler. An unsupported audio
  // backend or denied autoplay must never block the story.
  unlock() {
    const Audio = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!Audio) return;
    try {
      if (!this.ctx) {
        const ctx = new Audio();
        this.ctx = ctx;
        this.master = ctx.createGain();
        this.master.gain.value = .55;
        this.master.connect(ctx.destination);
        this.noise = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * .6), ctx.sampleRate);
        const wave = this.noise.getChannelData(0);
        for (let i=0; i<wave.length; ++i) wave[i] = 2*Math.random()-1;
        globalThis.document?.addEventListener('visibilitychange', this.onVisible);
        this.sync();
      }
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
    } catch {
      // Audio devices can also be unavailable in embedded browsers.
      this.dispose();
    }
  }

  mute(value) {
    if (this.muted !== Boolean(value)) {
      this.muted = Boolean(value);
      this.sync();
    }
  }

  scene(id) {
    if (this.id === id) return;
    this.id = id;
    this.sync();
  }

  sync() {
    const ctx = this.ctx;
    if (!ctx) return;
    const now = ctx.currentTime;
    const quiet = this.muted || this.id === 'silent' || globalThis.document?.hidden;
    this.master.gain.setTargetAtTime(quiet ? 0 : .55, now, .01);
    clearInterval(this.timer);
    if (this.music) this.music.gain.setTargetAtTime(0, now, .045);
    this.music = null;
    if (quiet || (!scores[this.id] && this.id!=='opening')) return;
    this.music = ctx.createGain();
    this.music.connect(this.master);
    if(this.id==='opening')return; // Driven by the film clock, including pauses.
    const [tune, bpm, shift, level] = scores[this.id];
    this.music.gain.value = level;
    let tick = 0, at = now + .05;
    const period = 30 / bpm;
    // A short lookahead keeps notes on the audio clock, independent of FPS.
    const schedule = () => {
      const time = ctx.currentTime;
      if (at < time) at = time + .02;
      while (at < time + .20) {
        this.beat(tune, shift, tick, at, period);
        tick = (tick + 1) % 64;
        at += period;
      }
    };
    schedule();
    this.timer = setInterval(schedule, 100);
  }

  openingBeat(tick) {
    if(this.id!=='opening'||!this.music||!prelude[tick>>3])return;
    const [bass,...melody]=prelude[tick>>3], n=tick%8;
    const at=this.ctx.currentTime, organ=tick>=24 && tick<34;
    const voice=(m,d,g,attack)=>this.tone(hz(m),at,d,g,'sine',this.music,attack);
    if(!n || n===4 && tick>=12) {
      voice(bass,2.4,.088,.12);
      voice(bass+7,2,.044,.15);
    }
    if(melody[n]) {
      voice(melody[n],organ?1.63:1.23,.108,organ ? .12 : .012);
      voice(melody[n]+12,organ?1.48:.67,.036,organ ? .14 : .006);
      if(organ)voice(melody[n]-12,1.68,.048,.15);
    }
  }

  beat(tune, shift, tick, time, period) {
    const bar = Math.floor(tick / 8), n = tick % 8;
    const chord = harmony[bar], notes = themes[tune][bar];
    const note = (midi, len, gain, type='sine', swell=.015) =>
      this.tone(hz(midi+shift), time, period*len, gain, type, this.music, swell);
    if (tune === 'hymn') {
      if (!n) {
        chord.forEach((m, i) => note(m-12,8.55,i ? .05 : .088,'sine',.22));
        note(chord[1],8.3,.027,'triangle',.20);
      }
      if (notes[n]) {
        const duration = (notes.slice(n+1).findIndex(Boolean)+1) || 8-n;
        note(notes[n],duration+.46,.103,'sine',.09);
        note(notes[n]+12,duration+.36,.042,'sine',.11);
        note(notes[n]+19,duration+.26,.012,'sine',.12);
      }
    } else {
      const jaunty = tune === 'street';
      if (n % 4 === 0) note(chord[n ? 1 : 0],jaunty ? 1.55 : 4.2,.078);
      if (n % 4 === 2) {
        note(chord[2],jaunty ? 1 : 3,.033);
        note(chord[3],jaunty ? 1 : 3,.031);
      }
      if (notes[n]) note(notes[n]+(jaunty ? 0 : 12),jaunty ? 1.15 : 3.15,
        jaunty ? .063 : .044,jaunty ? 'triangle' : 'sine');
    }
  }

  tone(freq, at, duration, level, type='sine', bus=this.master, attack=.005, endFreq=0) {
    const ctx = this.ctx;
    const osc = ctx.createOscillator(), env = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, at);
    if (endFreq) osc.frequency.exponentialRampToValueAtTime(endFreq,at+duration);
    env.gain.setValueAtTime(0,at);
    env.gain.linearRampToValueAtTime(level,at+attack);
    if (attack > .06) env.gain.linearRampToValueAtTime(level*.83,at+duration-.22);
    env.gain.exponentialRampToValueAtTime(.0001,at+duration);
    osc.connect(env);
    env.connect(bus);
    osc.start(at);
    osc.stop(at+duration+.01);
  }

  rustle(frequency, duration, gain) {
    const ctx=this.ctx, at=ctx.currentTime;
    const source=ctx.createBufferSource(), env=ctx.createGain(), filter=ctx.createBiquadFilter();
    source.buffer=this.noise;
    filter.type='bandpass';
    filter.frequency.value=frequency;
    env.gain.setValueAtTime(0,at);
    env.gain.linearRampToValueAtTime(gain,at+.006);
    env.gain.exponentialRampToValueAtTime(.0001,at+duration);
    source.connect(filter);
    filter.connect(env);
    env.connect(this.master);
    source.start(at);
    source.stop(at+duration);
  }

  play(name) {
    if (!this.ctx || this.muted || this.id === 'silent' || globalThis.document?.hidden) return;
    const now = this.ctx.currentTime;
    const fx = (f,d,v,offset=0,end=0,type='sine') =>
      this.tone(f,now+offset,d,v,type,this.id==='opening'?this.music:this.master,.005,end);
    switch (name) {
      case 'chime':
        [1,2.03,2.42,3.07,4.21].forEach((h,i)=>fx(196*h,4.7/(1+i*.48),.13/(i+1)));
        break;
      case 'boot': case 'bootNear': {
        const gain=name==='boot' ? .085 : .165;
        this.rustle(840,.16,gain);
        fx(156,.125,gain,0,60,'triangle');fx(225,.08,gain*.47,.07,96);
        break;
      }
      case 'gavel':
        this.rustle(1370,.11,.34);fx(291,.19,.3,0,114,'triangle');
        fx(656,.09,.12,0,490);fx(174,.32,.076,.08,98);break;
      case 'click': fx(750,.075,.055,0,500); break;
      case 'bite': this.rustle(1350,.08,.046);fx(280,.055,.029,0,170);break;
      case 'gulp': fx(168,.085,.043,0,90);fx(105,.07,.028,.06,142);break;
      case 'hooves': fx(166,.075,.065,0,92,'triangle');fx(204,.067,.05,.09,121,'triangle');break;
      case 'step':
        if (now - this.lastStep < .115) return;
        this.lastStep=now;
        this.rustle(700,.09,.068); fx(110,.068,.044,0,56); break;
      case 'glass':
        this.rustle(4100,.37,.22);
        [1847,2601,1142,3291,2538,1754,6170].forEach((f,i)=>fx(f,.24,.041,i*i*.009));
        break;
      case 'door':
        fx(175,.27,.09,0,94,'triangle'); this.rustle(400,.25,.14);
        fx(990,.52,.04,.09); fx(1488,.45,.12/3,.115); break;
      case 'coin': fx(1319,.1,.06); fx(1760,.29,.055,.085); break;
      case 'fall': this.rustle(420,.42,.29); fx(207,.35,.16,0,46,'triangle'); break;
      case 'pencil':
        this.rustle(2600,.32,.09);
        this.rustle(1250,.23,.045);
        break;
      case 'bell':
        [1,2.01,3.04,4.17].forEach((h,i)=>fx(330*h,2.6/(i+1),.124/(i+1))); break;
      case 'note':
        this.index = ((this.index ?? -1)+1)%5;
        fx(hz([62,66,69,73,69][this.index]),.94,.113); break;
      case 'confirm': [523,659,784].forEach((f,i)=>fx(f,.415,.082,i*.07)); break;
    }
  }

  coda(midi) {
    if (!this.ctx || this.muted) return;
    const at=this.ctx.currentTime, f=hz(midi+2);
    this.tone(f,at,1.65,.105,'sine',this.master,.09);
    this.tone(2*f,at,1.2,.045,'sine',this.master,.08);
  }

  dispose() {
    clearInterval(this.timer);
    globalThis.document?.removeEventListener('visibilitychange', this.onVisible);
    this.ctx?.close().catch(() => {});
    this.ctx = this.music = this.master = this.noise = null;
    this.lastStep = undefined;
  }
}
