import { Input } from "./core/input.js";
import { Game } from "./game/game.js";

const canvas = document.getElementById('game') as HTMLCanvasElement;
const ctx = canvas.getContext('2d')!;
const input = new Input(canvas);

function resize(){
  const dpr = window.devicePixelRatio || 1;
  const logicalW = window.innerWidth;
  const logicalH = window.innerHeight;
  canvas.width = Math.round(logicalW * dpr);
  canvas.height = Math.round(logicalH * dpr);
  canvas.style.width = logicalW + 'px';
  canvas.style.height = logicalH + 'px';
  // Reset then apply exact transform so we stay in logical pixel space.
  ctx.setTransform(dpr,0,0,dpr,0,0);
}
resize();
window.addEventListener('resize', resize);

const game = new Game(ctx, input, { onGameOver() { /* placeholder */ } });
game.start();

// Cursor styling
document.body.style.cursor = 'crosshair';
// Click canvas to lock pointer for better focus
canvas.addEventListener('dblclick', ()=> (document as any).pointerLockElement ? null : canvas.requestPointerLock());

// Show a brief start message
const msg = document.getElementById('message');
if (msg){
  msg.textContent = 'Z U R V I V E';
  msg.classList.remove('hidden');
  setTimeout(()=> msg.classList.add('hidden'), 1800);
}
