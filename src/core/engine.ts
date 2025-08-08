export interface Updatable { update(dt: number): void; }
export interface Renderable { render(ctx: CanvasRenderingContext2D): void; }

export class Engine {
  private last = performance.now();
  private frameHandle = 0;
  fps = 0;
  constructor(private updateFn:(dt:number)=>void, private renderFn:()=>void){ }

  start() { this.last = performance.now(); this.loop(); }
  stop() { cancelAnimationFrame(this.frameHandle); }

  private loop = () => {
    const now = performance.now();
    const dt = Math.min(0.1, (now - this.last)/1000);
    this.fps = 1/dt;
    this.updateFn(dt);
    this.renderFn();
    this.last = now;
    this.frameHandle = requestAnimationFrame(this.loop);
  };
}

export class SoundManager {
  private ctx: AudioContext | null = null;
  private ensureCtx(){ if (!this.ctx) this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)(); }
  resume(){ this.ensureCtx(); this.ctx!.resume(); }
  playClick(freq=880, time=0.04, volume=0.2){
    this.ensureCtx();
    const ctx = this.ctx!;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = 'triangle'; o.frequency.value = freq;
    g.gain.value = volume; g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + time);
    o.connect(g); g.connect(ctx.destination); o.start(); o.stop(ctx.currentTime + time);
  }
  playPop(base=220, volume=0.25){
    this.ensureCtx();
    const ctx = this.ctx!;
    const o = ctx.createOscillator(); const g = ctx.createGain(); const n = ctx.createOscillator();
    o.type='sawtooth'; o.frequency.setValueAtTime(base*2, ctx.currentTime);
    o.frequency.exponentialRampToValueAtTime(base, ctx.currentTime+0.08);
    n.type='square'; n.frequency.setValueAtTime(base*1.5, ctx.currentTime);
    n.frequency.exponentialRampToValueAtTime(base*0.9, ctx.currentTime+0.05);
    g.gain.value = volume; g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime+0.12);
    o.connect(g); n.connect(g); g.connect(ctx.destination);
    o.start(); n.start(); o.stop(ctx.currentTime+0.12); n.stop(ctx.currentTime+0.12);
  }
}
