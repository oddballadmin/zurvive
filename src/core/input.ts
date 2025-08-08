export class Input {
  private keys: Record<string, boolean> = {};
  mouse = { x: 0, y: 0, down: false, worldX: 0, worldY: 0 };
  private canvas: HTMLCanvasElement;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    // Allow focusing canvas for key events
    if (!this.canvas.hasAttribute('tabindex')) this.canvas.setAttribute('tabindex','0');
    this.canvas.addEventListener('click', ()=> this.canvas.focus());
    
    window.addEventListener('keydown', e => this.keys[e.key.toLowerCase()] = true);
    window.addEventListener('keyup', e => this.keys[e.key.toLowerCase()] = false);
    window.addEventListener('blur', () => this.keys = {});
  canvas.addEventListener('mousedown', (e) => { if (e.button === 0) this.mouse.down = true; });
    window.addEventListener('mouseup', () => this.mouse.down = false);
    window.addEventListener('mousemove', e => this.updateMouse(e));
    window.addEventListener('contextmenu', e => e.preventDefault());
    document.addEventListener('pointerlockchange', ()=>{
      if (document.pointerLockElement === this.canvas){
        const rect = this.canvas.getBoundingClientRect();
        this.mouse.x = rect.width/2;
        this.mouse.y = rect.height/2;
      }
    });
  }

  updateMouse(e: MouseEvent) {
    const rect = this.canvas.getBoundingClientRect();
    if (document.pointerLockElement === this.canvas) {
      // Relative motion when locked
      this.mouse.x += e.movementX;
      this.mouse.y += e.movementY;
      const c = this.clampToCanvas(this.mouse.x, this.mouse.y);
      this.mouse.x = c.x; this.mouse.y = c.y;
    } else {
      const x = (e.clientX - rect.left);
      const y = (e.clientY - rect.top);
      const c = this.clampToCanvas(x, y);
      this.mouse.x = c.x; this.mouse.y = c.y;
    }
  }

  private clampToCanvas(x: number, y: number) {
    const rect = this.canvas.getBoundingClientRect();
    const cx = Math.max(0, Math.min(rect.width, x));
    const cy = Math.max(0, Math.min(rect.height, y));
    return { x: cx, y: cy };
  }

  requestPointerLock() { this.canvas.requestPointerLock(); }

  pressed(key: string) { return !!this.keys[key.toLowerCase()]; }
}
