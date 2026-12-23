const MARKERS=[{lat:40.7128,lng:-74.006,label:"New York"},{lat:51.5074,lng:-.1278,label:"London"},{lat:35.6762,lng:139.6503,label:"Tokyo"},{lat:-33.8688,lng:151.2093,label:"Sydney"},{lat:48.8566,lng:2.3522,label:"Paris"},{lat:28.6139,lng:77.209,label:"New Delhi"},{lat:55.7558,lng:37.6173,label:"Moscow"},{lat:-22.9068,lng:-43.1729,label:"Rio de Janeiro"},{lat:31.2304,lng:121.4737,label:"Shanghai"},{lat:25.2048,lng:55.2708,label:"Dubai"},{lat:-34.6037,lng:-58.3816,label:"Buenos Aires"},{lat:1.3521,lng:103.8198,label:"Singapore"},{lat:37.5665,lng:126.978,label:"Seoul"}];
const RAD=Math.PI/180;
function project(lat,lng,rotation,r,cx,cy){const p=lat*RAD,l=(lng+rotation)*RAD;return{x:cx+r*Math.cos(p)*Math.sin(l),y:cy-r*Math.sin(p),z:Math.cos(p)*Math.cos(l)}}
function init(canvas){
 if(canvas.dataset.globeReady)return;canvas.dataset.globeReady="1";
 const c=canvas.getContext("2d");if(!c)return;
 const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
 let w=1,h=1,dpr=1,r=1,cx=0,cy=0,rotation=-18,drag=false,lastX=0,velocity=0,raf=0,lastTime=0,active=true;
 function resize(){const b=canvas.getBoundingClientRect();w=Math.max(1,b.width);h=Math.max(1,b.height);dpr=Math.min(devicePixelRatio||1,2);canvas.width=w*dpr;canvas.height=h*dpr;c.setTransform(dpr,0,0,dpr,0,0);r=Math.min(w*.49,h*.98);cx=w/2;cy=h-Math.max(1,r*.025);draw()}
 function draw(){
  c.clearRect(0,0,w,h);
  const glow=c.createRadialGradient(cx-r*.2,cy-r*.5,r*.02,cx,cy-r*.4,r*1.1);glow.addColorStop(0,"rgba(32,170,125,.16)");glow.addColorStop(1,"rgba(0,0,0,0)");c.fillStyle=glow;c.fillRect(0,0,w,h);
  c.save();c.beginPath();c.arc(cx,cy,r,Math.PI,Math.PI*2);c.clip();
  const ocean=c.createRadialGradient(cx-r*.3,cy-r*.8,r*.05,cx,cy-r*.4,r*1.3);ocean.addColorStop(0,"rgba(25,88,76,.5)");ocean.addColorStop(.72,"rgba(8,35,31,.86)");ocean.addColorStop(1,"rgba(3,16,15,.98)");c.fillStyle=ocean;c.fillRect(cx-r,cy-r,r*2,r);
  function grid(points,alpha,lw){c.beginPath();let started=false;for(const q of points){const p=project(q.lat,q.lng,rotation,r,cx,cy);if(p.z<=.015){started=false;continue}if(!started){c.moveTo(p.x,p.y);started=true}else c.lineTo(p.x,p.y)}c.strokeStyle="rgba(139,255,207,"+alpha+")";c.lineWidth=lw;c.stroke()}
  for(let lat=-75;lat<=75;lat+=15){const pts=[];for(let lng=-180;lng<=180;lng+=3)pts.push({lat,lng});grid(pts,lat===0?.25:.12,lat===0?1.2:.7)}
  for(let lng=-180;lng<180;lng+=15){const pts=[];for(let lat=-90;lat<=90;lat+=3)pts.push({lat,lng});grid(pts,.14,.7)}
  for(const m of MARKERS){const p=project(m.lat,m.lng,rotation,r,cx,cy);if(p.z<=.04||p.y>cy)continue;const pulse=2.5+Math.sin((lastTime/650)+m.lng)*.7;c.beginPath();c.arc(p.x,p.y,pulse+4,0,Math.PI*2);c.fillStyle="rgba(103,255,194,.13)";c.fill();c.beginPath();c.arc(p.x,p.y,pulse,0,Math.PI*2);c.fillStyle="#a5ffd5";c.fill();if(p.z>.72&&w>720){c.font="600 10px Inter,system-ui,sans-serif";c.fillStyle="rgba(225,255,242,.75)";c.fillText(m.label,p.x+9,p.y-8)}}
  c.restore();c.beginPath();c.ellipse(cx,cy,r,Math.max(3,r*.018),0,Math.PI,Math.PI*2);c.strokeStyle="rgba(142,255,207,.48)";c.lineWidth=1.2;c.stroke();
 }
 function tick(t){if(!active)return;const dt=Math.min(40,t-(lastTime||t));lastTime=t;if(!drag&&!reduced){rotation+=(.006+velocity)*dt;velocity*=.96;if(Math.abs(velocity)<.00003)velocity=0;draw()}raf=requestAnimationFrame(tick)}
 function down(e){drag=true;lastX=e.clientX;canvas.classList.add("is-dragging");canvas.setPointerCapture?.(e.pointerId)}
 function move(e){if(!drag)return;const dx=e.clientX-lastX;lastX=e.clientX;rotation+=dx*.28;velocity=dx*.00008;draw()}
 function up(){drag=false;canvas.classList.remove("is-dragging")}
 canvas.addEventListener("pointerdown",down);canvas.addEventListener("pointermove",move);canvas.addEventListener("pointerup",up);canvas.addEventListener("pointercancel",up);canvas.addEventListener("lostpointercapture",up);
 const ro=new ResizeObserver(resize);ro.observe(canvas);resize();if(!reduced)raf=requestAnimationFrame(tick);
 return()=>{active=false;cancelAnimationFrame(raf);ro.disconnect();canvas.removeEventListener("pointerdown",down);canvas.removeEventListener("pointermove",move);canvas.removeEventListener("pointerup",up);canvas.removeEventListener("pointercancel",up);canvas.removeEventListener("lostpointercapture",up)}
}
export function initHeroGlobe(root){const canvas=root.querySelector("[data-spool-globe]");if(canvas)init(canvas)}
