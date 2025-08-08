import { Vec2 } from "../../core/types.js";

export class Particle {
  life: number;
  age = 0;
  constructor(public x:number, public y:number, public vx:number, public vy:number, life=0.4, public color='rgba(255,120,80,0.9)') {
    this.life = life;
  }
  update(dt:number) {
    this.age += dt;
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.vx *= 0.92;
    this.vy *= 0.92;
  }
  get dead(){ return this.age >= this.life; }
  render(ctx:CanvasRenderingContext2D){
    const a = 1 - (this.age/this.life);
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = this.color.replace(/0\.9\)/, `${(0.2+0.8*a).toFixed(3)})`);
    ctx.beginPath();
    ctx.arc(this.x, this.y, 2 + a*4, 0, Math.PI*2);
    ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
  }
}
