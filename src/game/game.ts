import { Input } from "../core/input.js";
import { Engine, SoundManager } from "../core/engine.js";
import { Player, Bullet, PlayerShootCallback } from "./entities/player.js";
import { Zombie } from "./entities/zombie.js";
import { Particle } from "./entities/particle.js";

interface GameEvents { onGameOver: ()=>void; }

export class Game {
  player: Player;
  zombies: Zombie[] = [];
  bullets: Bullet[] = [];
  particles: Particle[] = [];
  round = 1;
  spawnTimer = 0; // time accumulator for spawn cadence
  spawnInterval = 1.2; // seconds between spawns (will decrease)
  score = 0; // total kills
  killsThisRound = 0;
  baseKillsPerRound = 20; // baseline kills required for first round
  speedMult = 1;
  healthMult = 1;
  maxOnFieldBase = 18;
  engine: Engine;
  sounds = new SoundManager();
  messageEl: HTMLElement;
  healthBar: HTMLElement; healthLabel: HTMLElement; killCountEl: HTMLElement; waveEl: HTMLElement; fpsEl: HTMLElement;
  constructor(private ctx:CanvasRenderingContext2D, private input:Input, private events:GameEvents){
    const dpr = window.devicePixelRatio || 1;
  this.player = new Player((ctx.canvas.width/dpr)/2, (ctx.canvas.height/dpr)/2, input, this.bullets, (origin,dir)=>this.onPlayerShoot(origin,dir));
    this.engine = new Engine(dt=>this.update(dt), ()=>this.render());
    this.messageEl = document.getElementById('message')!;
    this.healthBar = document.getElementById('healthBar')!;
    this.healthLabel = document.getElementById('healthLabel')!;
    this.killCountEl = document.getElementById('killCount')!;
  this.waveEl = document.getElementById('wave')!;
  this.fpsEl = document.getElementById('fps')!;
  // Initialize round progress UI
  this.waveEl.textContent = `Round ${this.round} (0/${this.killsNeededForRound(this.round)})`;

    // Immediate click-to-shoot (single shot even if tiny click)
    const canvas = this.ctx.canvas;
    canvas.addEventListener('mousedown', (e)=>{
      if (e.button === 0){
        // If not locked, update once from client position. If locked, use current clamped mouse.
        if (document.pointerLockElement !== canvas){
          const rect = canvas.getBoundingClientRect();
          this.input.mouse.x = Math.max(0, Math.min(rect.width, e.clientX - rect.left));
          this.input.mouse.y = Math.max(0, Math.min(rect.height, e.clientY - rect.top));
        }
        this.player.tryShoot(this.input.mouse.x, this.input.mouse.y);
    this.sounds.resume();
      }
    });
  // Optional: press 'l' to lock pointer
  window.addEventListener('keydown', (e)=>{ if (e.key.toLowerCase()==='l') this.input.requestPointerLock(); });
  }
  start(){ this.engine.start(); }
  stop(){ this.engine.stop(); }

  private spawnZombie(){
    const edge = Math.floor(Math.random()*4);
    const dpr = window.devicePixelRatio || 1;
    const w = this.ctx.canvas.width / dpr, h = this.ctx.canvas.height / dpr;
    let x=0,y=0;
    const margin = 50;
    if(edge===0){ x = -margin; y = Math.random()*h; }
    else if(edge===1){ x = w+margin; y = Math.random()*h; }
    else if(edge===2){ y = -margin; x = Math.random()*w; }
    else { y = h+margin; x = Math.random()*w; }
    const baseSpeed = 80 + Math.random()*30; // baseline variability
    const baseHealth = 30;
    this.zombies.push(new Zombie(x,y, baseSpeed, baseHealth, this.speedMult, this.healthMult));
  }

  private killsNeededForRound(r:number){
    // Slightly increasing requirement each round (linear + small exponential flavor)
    return Math.round(this.baseKillsPerRound * (1 + (r-1)*0.35));
  }

  private advanceRound(){
    this.round++;
    this.killsThisRound = 0;
    // Scale difficulty
    this.speedMult *= 1.08;
    this.healthMult *= 1.18;
    this.spawnInterval = Math.max(0.35, this.spawnInterval * 0.92);
    this.waveEl.textContent = `Round ${this.round}`;
    this.showMessage(`ROUND ${this.round - 1} COMPLETE`);
    setTimeout(()=> this.showMessage(`ROUND ${this.round}`), 1300);
  }

  private showMessage(text:string){
    this.messageEl.textContent = text;
    this.messageEl.classList.remove('hidden');
    setTimeout(()=> this.messageEl.classList.add('hidden'), 1600);
  }

  private onPlayerShoot(origin:{x:number;y:number}, dir:{x:number;y:number}){
    // Muzzle flash particles
    for(let i=0;i<5;i++){
      const ang = Math.atan2(dir.y, dir.x) + (Math.random()-0.5)*0.6;
      const sp = 200 + Math.random()*260;
      this.particles.push(new Particle(origin.x, origin.y, Math.cos(ang)*sp, Math.sin(ang)*sp, 0.18+Math.random()*0.12,'rgba(255,200,120,0.9)'));
    }
  // Clicky shoot sound
  this.sounds.playClick(920, 0.03, 0.18);
  }

  update(dt:number){
    if (this.player.dead){ this.messageEl.classList.remove('hidden'); this.messageEl.textContent='YOU DIED'; this.stop(); this.events.onGameOver(); return; }
    // Spawn cadence (continuous trickle up to cap)
    this.spawnTimer += dt;
    const currentMax = Math.round(this.maxOnFieldBase * (1 + (this.round-1)*0.25));
    if (this.spawnTimer >= this.spawnInterval && this.zombies.length < currentMax){
      this.spawnTimer = 0;
      this.spawnZombie();
    }
    // Player
    this.player.update(dt);
    // Fire conditions: left mouse hold OR spacebar hold
    if (this.input.mouse.down || this.input.pressed(' ') || this.input.pressed('space')) {
      this.player.tryShoot(this.input.mouse.x, this.input.mouse.y);
    }

    // Bullets
    for (const b of this.bullets){
      b.age += dt;
      b.px = b.x; b.py = b.y;
      b.x += b.vx*dt;
      b.y += b.vy*dt;
    }
    // Zombies
    for (const z of this.zombies){
      z.update(dt, this.player);
      const dx = z.x - this.player.x, dy = z.y - this.player.y;
      const r = z.radius + this.player.radius;
      if (dx*dx+dy*dy < r*r){
        this.player.damage(12*dt);
      }
    }
    // Bullet collisions
    // Bullet collisions with segment-circle intersection to prevent tunneling
    for (const z of this.zombies){
      const r = z.radius + 4; const r2 = r*r;
      for (const b of this.bullets){
        if (b.age> b.life) continue;
        // segment (px,py)->(x,y)
        const vx = b.x - b.px; const vy = b.y - b.py;
        const wx = z.x - b.px; const wy = z.y - b.py;
        const vv = vx*vx + vy*vy;
        let t = vv ? (wx*vx + wy*vy)/vv : 0;
        if (t < 0) t = 0; else if (t>1) t = 1;
        const cx = b.px + vx*t; const cy = b.py + vy*t;
        const dx = z.x - cx; const dy = z.y - cy;
        if (dx*dx + dy*dy <= r2){
          z.damage(b.damage);
          b.age = b.life+1; // mark consumed
          for(let i=0;i<7;i++){
            const ang = Math.random()*Math.PI*2; const sp = 140+Math.random()*160;
            this.particles.push(new Particle(z.x, z.y, Math.cos(ang)*sp, Math.sin(ang)*sp, 0.35+Math.random()*0.25,'rgba(255,80,120,0.9)'));
          }
        }
      }
    }
    // Cleanup
  this.zombies = this.zombies.filter(z=>{
      if (z.dead){
        this.score++;
        this.killsThisRound++;
        this.killCountEl.textContent = `Kills ${this.score}`;
        const need = this.killsNeededForRound(this.round);
        if (this.killsThisRound >= need){
          this.advanceRound();
        } else {
          this.waveEl.textContent = `Round ${this.round} (${this.killsThisRound}/${need})`;
        }
    // Pop effect on death
    this.sounds.playPop(200+Math.random()*80, 0.18);
    this.spawnShockwave(z.x, z.y);
        return false;
      }
      return true;
    });
    // Preserve bullet array reference so Player (holding original array) continues pushing into the live list.
    for (let i = this.bullets.length - 1; i >= 0; i--) {
      if (this.bullets[i].age > this.bullets[i].life) this.bullets.splice(i,1);
    }
    for (const p of this.particles) p.update(dt);
    this.particles = this.particles.filter(p=>!p.dead);

    // UI
    const hpPct = this.player.health / this.player.maxHealth;
    (this.healthBar as HTMLElement).style.width = `${(hpPct*100).toFixed(1)}%`;
    this.healthLabel.textContent = `${Math.round(this.player.health)} / ${this.player.maxHealth}`;
  this.fpsEl.textContent = `FPS ${Math.round(this.engine.fps).toString().padStart(2,'0')} | B ${this.bullets.length}`;
  }

  private renderBackground(){
  const c = this.ctx.canvas;
  const dpr = window.devicePixelRatio || 1;
  const g = this.ctx.createLinearGradient(0,0,c.width/dpr,c.height/dpr);
    g.addColorStop(0,'#090d14');
    g.addColorStop(1,'#101b2d');
    this.ctx.fillStyle = g;
  this.ctx.fillRect(0,0,c.width/dpr,c.height/dpr);
    // vignette
  const v = this.ctx.createRadialGradient(c.width/(2*dpr),c.height/(2*dpr), Math.min(c.width,c.height)/(3*dpr), c.width/(2*dpr),c.height/(2*dpr), Math.max(c.width,c.height)/(1.1*dpr));
    v.addColorStop(0,'rgba(0,0,0,0)');
    v.addColorStop(1,'rgba(0,0,0,0.75)');
    this.ctx.fillStyle = v;
  this.ctx.fillRect(0,0,c.width/dpr,c.height/dpr);
  }

  render(){
    this.renderBackground();
    // Soft light layer
    this.ctx.globalCompositeOperation = 'lighter';
    for (const p of this.particles) p.render(this.ctx);
    this.ctx.globalCompositeOperation = 'source-over';
    for (const z of this.zombies) z.render(this.ctx);
    for (const b of this.bullets){
      const t = 1 - (b.age/b.life);
      const radius = 4; // consistent sized white dot
      this.ctx.fillStyle = `rgba(255,255,255,${t})`;
      this.ctx.beginPath();
      this.ctx.arc(b.x, b.y, radius, 0, Math.PI*2);
      this.ctx.fill();
    }
    this.player.render(this.ctx, this.input.mouse.x, this.input.mouse.y);
  }

  private spawnShockwave(x:number,y:number){
    const maxR = 60;
    const life = 0.28;
    const start = performance.now();
    const draw = (now:number) => {
      const t = (now-start)/1000;
      if (t>life) return;
      const a = 1 - (t/life);
      const r = (1 - a) * maxR;
      this.ctx.save();
      this.ctx.globalCompositeOperation = 'lighter';
      this.ctx.strokeStyle = `rgba(255,150,180,${a*0.6})`;
      this.ctx.lineWidth = 3;
      this.ctx.beginPath(); this.ctx.arc(x,y,r,0,Math.PI*2); this.ctx.stroke();
      this.ctx.restore();
      requestAnimationFrame(draw);
    };
    requestAnimationFrame(draw);
  }
}
