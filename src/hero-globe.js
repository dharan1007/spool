const MARKERS=[{lat:40.7128,lng:-74.006,label:"New York"},{lat:51.5074,lng:-.1278,label:"London"},{lat:35.6762,lng:139.6503,label:"Tokyo"},{lat:-33.8688,lng:151.2093,label:"Sydney"},{lat:48.8566,lng:2.3522,label:"Paris"},{lat:28.6139,lng:77.209,label:"New Delhi"},{lat:55.7558,lng:37.6173,label:"Moscow"},{lat:-22.9068,lng:-43.1729,label:"Rio de Janeiro"},{lat:31.2304,lng:121.4737,label:"Shanghai"},{lat:25.2048,lng:55.2708,label:"Dubai"},{lat:-34.6037,lng:-58.3816,label:"Buenos Aires"},{lat:1.3521,lng:103.8198,label:"Singapore"},{lat:37.5665,lng:126.978,label:"Seoul"}];
let dispose=()=>{};
export function initHeroGlobe(root){
 dispose();
 const canvas=root.querySelector("[data-spool-globe]");if(!canvas)return;
 const c=canvas.getContext("2d");if(!c)return;
 const earth=new Image();earth.crossOrigin="anonymous";
 const avatars=MARKERS.map((m,i)=>{const im=new Image();im.crossOrigin="anonymous";im.src="https://assets.aceternity.com/avatars/"+(i+1)+".webp";return im});
 const tex=document.createElement("canvas"),tc=tex.getContext("2d",{willReadFrequently:true});
 let pixels=null,lon=-75*Math.PI/180,lat=0.18,w=1,h=1,r=1,frame=0,drag=false,lastX=0,lastY=0,prev=0,dead=false;
 const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
 const surface=document.createElement("canvas"),sc=surface.getContext("2d");let geometry=[],image;
 function resize(){const b=canvas.getBoundingClientRect();w=Math.max(1,b.width);h=Math.max(1,b.height);const d=Math.min(devicePixelRatio,2);canvas.width=w*d;canvas.height=h*d;c.setTransform(d,0,0,d,0,0);r=Math.min(w*.47,h*.96);const n=Math.max(2,Math.min(700,Math.round(r)));surface.width=n*2;surface.height=n;image=sc.createImageData(n*2,n);geometry=[];for(let y=0;y<n;y++)for(let x=0;x<n*2;x++){const a=(x+.5-n)/n,b=(n-y-.5)/n,q=1-a*a-b*b;if(q>0)geometry.push([(y*n*2+x)*4,a,b,Math.sqrt(q)])}draw()}
 function draw(){c.clearRect(0,0,w,h);if(!pixels)return;const sl=Math.sin(lat),cl=Math.cos(lat),tw=tex.width,th=tex.height,out=image.data;
 for(const [i,x,y,z] of geometry){const yy=y*cl+z*sl,zz=z*cl-y*sl;const u=((Math.atan2(x,zz)+lon)/(2*Math.PI)+.5+1)%1,v=.5-Math.asin(Math.max(-1,Math.min(1,yy)))/Math.PI;const j=(Math.min(th-1,Math.floor(v*th))*tw+Math.floor(u*tw))*4;const light=.10+.90*Math.max(0,-.38*x+.45*y+.80*z);out[i]=pixels[j]*light;out[i+1]=pixels[j+1]*light;out[i+2]=pixels[j+2]*light+8*(1-z);out[i+3]=255}
 sc.putImageData(image,0,0);c.drawImage(surface,w/2-r,h-r,2*r,r);
 for(let i=0;i<MARKERS.length;i++){const m=MARKERS[i],p=m.lat*Math.PI/180,l=m.lng*Math.PI/180-lon,x=Math.cos(p)*Math.sin(l),yy=Math.sin(p),zz=Math.cos(p)*Math.cos(l),y=yy*cl-zz*sl,z=yy*sl+zz*cl;if(z<.1||y<0)continue;const a=w/2+x*r,b=h-y*r,ax=w/2+x*(r+35),ay=h-y*(r+35)-18;c.strokeStyle="rgba(210,225,255,.7)";c.beginPath();c.moveTo(a,b);c.lineTo(ax,ay);c.stroke();c.save();c.beginPath();c.arc(ax,ay,14,0,Math.PI*2);c.clip();const im=avatars[i];if(im.complete&&im.naturalWidth)c.drawImage(im,ax-14,ay-14,28,28);else{c.fillStyle="#91a9d0";c.fillRect(ax-14,ay-14,28,28)}c.restore();c.beginPath();c.arc(ax,ay,14,0,Math.PI*2);c.stroke()}
 }
 earth.onload=()=>{if(dead)return;tex.width=2048;tex.height=1024;tc.drawImage(earth,0,0,2048,1024);try{pixels=tc.getImageData(0,0,2048,1024).data;draw()}catch(e){console.warn("Earth texture unavailable",e)}};
 earth.src="https://cdn.jsdelivr.net/npm/three-globe@2.44.2/example/img/earth-blue-marble.jpg";
 function tick(t){if(dead)return;if(!drag&&!reduced){lon+=(Math.min(50,t-(prev||t)))*.00012;draw()}prev=t;frame=requestAnimationFrame(tick)}
 canvas.onpointerdown=e=>{drag=true;lastX=e.clientX;lastY=e.clientY;canvas.setPointerCapture(e.pointerId);canvas.classList.add("is-dragging")};
 canvas.onpointermove=e=>{if(!drag)return;lon-=(e.clientX-lastX)*.006;lat=Math.max(-1.4,Math.min(1.4,lat+(e.clientY-lastY)*.006));lastX=e.clientX;lastY=e.clientY;draw()};
 canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=()=>{drag=false;canvas.classList.remove("is-dragging")};
 const ro=new ResizeObserver(resize);ro.observe(canvas);resize();frame=requestAnimationFrame(tick);dispose=()=>{dead=true;cancelAnimationFrame(frame);ro.disconnect()};
}
