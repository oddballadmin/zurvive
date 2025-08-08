import { dist2, normalize } from "../../core/types.js";

export class Zombie {
  radius = 14;
  speed: number;
  health: number; maxHealth: number;
  hitFlash = 0;
  constructor(public x:number, public y:number, baseSpeed:number, baseHealth:number, speedMult:number, healthMult:number) {
    this.speed = baseSpeed * (1 + (Math.random()*0.25)) * speedMult;
    this.health = baseHealth * healthMult;
    this.maxHealth = this.health;
  }
  update(dt:number, target:{x:number;y:number}){
    const dx = target.x - this.x, dy = target.y - this.y;
    const d = Math.hypot(dx,dy)||1;
    const s = this.speed * dt;
    this.x += dx/d * s;
    this.y += dy/d * s;
    this.hitFlash -= dt;
  }
  damage(d:number){ this.health -= d; this.hitFlash = 0.15; }
  get dead(){ return this.health <= 0; }
  render(ctx:CanvasRenderingContext2D){
    ctx.save();
    const grd = ctx.createRadialGradient(this.x, this.y, 2, this.x, this.y, 36);
    grd.addColorStop(0, 'rgba(255,60,80,0.9)');
    grd.addColorStop(1, 'rgba(255,0,60,0)');
    ctx.fillStyle = grd;
    ctx.beginPath(); ctx.arc(this.x, this.y, 36, 0, Math.PI*2); ctx.fill();
    ctx.restore();
    ctx.fillStyle = this.hitFlash>0 ? '#fff' : '#ff3355';
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI*2);
    ctx.fill();
  // Health bar (always shown for clarity)
  {
      const pct = Math.max(0, this.health/this.maxHealth);
      const w = this.radius*2; const h = 4; const x = this.x - w/2; const y = this.y - this.radius - 10;
      ctx.fillStyle = 'rgba(0,0,0,0.55)';
      ctx.fillRect(x, y, w, h);
      const grd = ctx.createLinearGradient(x, y, x+w, y);
      grd.addColorStop(0,'#33ffa8'); grd.addColorStop(1,'#ff3366');
      ctx.fillStyle = grd;
      ctx.fillRect(x, y, w*pct, h);
      ctx.strokeStyle = 'rgba(255,255,255,0.2)';
      ctx.lineWidth = 1;
      ctx.strokeRect(x+0.5, y+0.5, w-1, h-1);
    }
  }
}
