import { Input } from "../../core/input.js";
import { Vec2, dist2, normalize } from "../../core/types.js";

export type PlayerShootCallback = (origin:{x:number;y:number}, dir:{x:number;y:number})=>void;

export interface Bullet { x:number; y:number; px:number; py:number; vx:number; vy:number; life:number; age:number; damage:number; }

export class Player {
  speed = 300;
  radius = 16;
  color = '#33f5ff';
  health = 100; maxHealth = 100;
  fireCooldown = 0;
  constructor(public x:number, public y:number, private input:Input, private bullets:Bullet[], private onShoot?:PlayerShootCallback) {}

  update(dt:number){
    let dx=0, dy=0;
    if (this.input.pressed('w')) dy -= 1;
    if (this.input.pressed('s')) dy += 1;
    if (this.input.pressed('a')) dx -= 1;
    if (this.input.pressed('d')) dx += 1;
    if (dx||dy){ const n = normalize({x:dx,y:dy}); dx=n.x; dy=n.y; }
    this.x += dx * this.speed * dt;
    this.y += dy * this.speed * dt;
    this.fireCooldown -= dt;
  }

  tryShoot(targetX:number, targetY:number){
    if (this.fireCooldown > 0) return;
    this.fireCooldown = 0.15;
    const dx = targetX - this.x;
    const dy = targetY - this.y;
    const l = Math.hypot(dx,dy)||1;
  const speed = 780; // slightly slower so you lead a bit
  const damage = 25; // base damage
  this.bullets.push({ x:this.x, y:this.y, px:this.x, py:this.y, vx:dx/l*speed, vy:dy/l*speed, life:0.9, age:0, damage });
  // Debug fire event
  console.log('[FIRE]', { x:this.x, y:this.y, dir:{x:(dx/l).toFixed(3), y:(dy/l).toFixed(3)}, bullets:this.bullets.length, time:performance.now().toFixed(1) });
    this.onShoot?.({x:this.x,y:this.y},{x:dx/l,y:dy/l});
  }

  damage(d:number){ this.health = Math.max(0, this.health - d); }
  get dead(){ return this.health <= 0; }

  render(ctx:CanvasRenderingContext2D, aimX:number, aimY:number){
    // Glow
    ctx.save();
    const grd = ctx.createRadialGradient(this.x, this.y, 4, this.x, this.y, 40);
    grd.addColorStop(0, '#55ffff');
    grd.addColorStop(1, 'rgba(0,180,255,0)');
    ctx.fillStyle = grd;
    ctx.beginPath(); ctx.arc(this.x, this.y, 40, 0, Math.PI*2); ctx.fill();
    ctx.restore();
    // Body
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#fff';
    ctx.fillStyle = this.color;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI*2);
    ctx.fill();
    ctx.stroke();
    // Aim line
    ctx.strokeStyle = 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.moveTo(this.x, this.y);
    ctx.lineTo(aimX, aimY);
    ctx.stroke();
  }
}
