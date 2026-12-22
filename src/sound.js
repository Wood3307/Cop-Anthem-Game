import { hymn } from './music/motifs.js';
import { scores } from './music/score.js';
import { createOrchestra } from './music/instruments.js';

const hz = midi => 440 * 2 ** ((midi - 69) / 12);

export class Sound {
  constructor() {
    this.id = this.track = 'menu';
    this.level = 1;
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

  // The location determines effects (notably the pitch of mini-game sounds).
  // The score can change several times without leaving that location.
  scene(id, track=id, level=1) {
    const silenceChanged=(this.id==='silent')!==(id==='silent');
    this.id=id;
    this.cue(track,level,silenceChanged);
  }

  cue(track, level=1, restart=false) {
    const changed=this.track!==track || restart;
    const previousLevel=this.level;
    this.track=track;
    this.level=level;
    if (changed) {
      this.origin=null;
      this.sync();
    } else if (this.music && previousLevel!==level) {
      this.music.gain.setTargetAtTime(level,this.ctx.currentTime,.095);
    }
  }

  // The theater cursor follows the same clock as the drums. Without audio it
  // falls back to the mini-game's own timer.
  get elapsed() {
    if (this.origin==null || this.ctx?.state!=='running') return null;
    return Math.max(0,(this.hiddenAt ?? this.ctx.currentTime)-this.origin);
  }

  sync() {
    const ctx=this.ctx;
    if (!ctx) return;
    const now=ctx.currentTime;
    const hidden=globalThis.document?.hidden;
    if (hidden) this.hiddenAt ??= now;
    else if (this.hiddenAt!=null) {
      if (this.origin!=null) this.origin+=now-this.hiddenAt;
      this.hiddenAt=null;
    }
    const quiet=this.muted || this.id==='silent' || hidden;
    const score=scores[this.track];
    this.master.gain.setTargetAtTime(quiet?0:.55,now,.007);
    clearInterval(this.timer);
    this.timer=null;
    if (this.music) {
      const old=this.music;
      // Short cuts leave space for the crash, the player's organ and the verdict.
      const cut=quiet || this.filmPlay || !score || ['shoes','pavement','stop','home'].includes(this.track);
      old.gain.setTargetAtTime(0,now,cut?.012:.098);
      setTimeout(()=>old.disconnect(),cut?95:640);
      this.music=null;
    }
    this.filmPlay=null;
    if (!score) return;
    this.origin ??= (this.hiddenAt ?? now)+.045;
    if (quiet) return;
    const {events,length,loop}=score;
    let start=this.origin;
    if (loop && now>start) start+=Math.floor((now-start)/length)*length;
    if (!loop && now>=start+length) return;
    const bus=ctx.createGain();
    this.music=bus;
    bus.gain.value=this.id==='opening'?this.level:0;
    bus.gain.setTargetAtTime(this.level,now,.036);
    bus.connect(this.master);
    const play=createOrchestra(ctx,bus,this.noise);
    // The 20-second film owns its own clock. Each half-second beat is fired
    // by playOpening, including after a pause, never by a second timer.
    if (this.id==='opening') {
      this.filmPlay=play;
      return;
    }
    let index=0;

    // Schedule against absolute times. Skip expired notes after a long frame
    // instead of playing the missed bars in a burst or shifting the downbeat.
    const schedule=()=>{
      const time=ctx.currentTime;
      if (loop && time>=start+length) {
        start+=Math.floor((time-start)/length)*length;
        index=0;
      }
      while (start+events[index][0]<time+.24) {
        const [offset,voice,pitch,duration,gain]=events[index++];
        if (start+offset>=time-.018)
          play(voice,pitch,Math.max(time,start+offset),duration,gain);
        if (index===events.length) {
          if (!loop) {
            clearInterval(this.timer);
            this.timer=null;
            return;
          }
          start+=length;
          index=0;
        }
      }
    };
    this.timer=setInterval(schedule,80);
    schedule();
  }

  openingBeat(tick) {
    if (this.id!=='opening' || !this.music || this.muted) return;
    const at=this.ctx.currentTime;
    for (const [offset,voice,midi,duration,gain] of scores.opening.events) {
      if (offset!==tick/2) continue;
      if (this.filmPlay) this.filmPlay(voice,midi,at,duration,gain);
      else this.tone(hz(midi),at,duration,gain,'sine',this.music);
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

  play(name,pitch) {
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
        fx(hz(pitch ?? hymn[0][0]),pitch == null ? .94 : .42,.113); break;
      case 'confirm':
        // Don't play a victory jingle over the punchline of a failed attempt.
        if (this.id==='lady' && this.track==='lady') fx(698,.19,.045);
        else if (this.id!=='umbrella') this.rustle(950,.1,.043);
        break;
    }
  }

  dispose() {
    clearInterval(this.timer);
    globalThis.document?.removeEventListener('visibilitychange', this.onVisible);
    this.ctx?.close().catch(() => {});
    this.ctx = this.music = this.master = this.noise = this.filmPlay = null;
    this.origin = this.hiddenAt = this.timer = null;
    this.lastStep = undefined;
  }
}
