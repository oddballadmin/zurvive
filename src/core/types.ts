export interface Vec2 { x: number; y: number; }
export function vec(x=0,y=0): Vec2 { return {x,y}; }
export function add(a:Vec2,b:Vec2):Vec2 { return {x:a.x+b.x,y:a.y+b.y}; }
export function sub(a:Vec2,b:Vec2):Vec2 { return {x:a.x-b.x,y:a.y-b.y}; }
export function scale(a:Vec2,s:number):Vec2 { return {x:a.x*s,y:a.y*s}; }
export function length(a:Vec2):number { return Math.hypot(a.x,a.y); }
export function normalize(a:Vec2):Vec2 { const l=length(a)||1; return {x:a.x/l,y:a.y/l}; }
export function dist2(a:Vec2,b:Vec2):number { const dx=a.x-b.x, dy=a.y-b.y; return dx*dx+dy*dy; }
