{
const N=12000,R=Math.random,TAU=Math.PI*2,$=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,touch=matchMedia('(hover:none)').matches;
const clamp=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a+(b-a)*t,rnd=(a,b)=>a+R()*(b-a),sgn=()=>R()<.5?-1:1;
if(touch){$('#hint').textContent='Drag a finger through my name. Tap to scatter it.'}
if(calm)$('#hint').remove();

/* ---------- shape helpers: a builder returns [x,y,z,heat]; heat 1 is orange, -1 is faint ---------- */
const pick=pts=>{const L=[0];for(let i=1;i<pts.length;i++)L.push(L[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));
  return()=>{const d=R()*L[L.length-1];let i=1;while(L[i]<d)i++;const t=(d-L[i-1])/((L[i]-L[i-1])||1);return[mix(pts[i-1][0],pts[i][0],t),mix(pts[i-1][1],pts[i][1],t)]}};
const smooth=(p,k=8)=>{const o=[];for(let i=0;i<p.length-1;i++){const a=p[i-1]||p[i],b=p[i],c=p[i+1],d=p[i+2]||c;
  for(let j=0;j<k;j++){const t=j/k,q=n=>.5*(2*b[n]+(c[n]-a[n])*t+(2*a[n]-5*b[n]+4*c[n]-d[n])*t*t+(3*b[n]-a[n]-3*c[n]+d[n])*t*t*t);o.push([q(0),q(1)])}}o.push(p[p.length-1]);return o};
const inside=(x,y,P)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])c=!c}return c};
const box=(x0,x1,y0,y1,z0,z1,edge=.45)=>()=>{let x=rnd(x0,x1),y=rnd(y0,y1),z=rnd(z0,z1);
  if(R()<edge){const e=R()*3|0;if(e!==0)x=R()<.5?x0:x1;if(e!==1)y=R()<.5?y0:y1;if(e!==2)z=R()<.5?z0:z1}
  else{const A=(x1-x0)*(y1-y0),B=(x1-x0)*(z1-z0),C=(y1-y0)*(z1-z0),r=R()*(A+B+C);if(r<A)z=R()<.5?z0:z1;else if(r<A+B)y=R()<.5?y0:y1;else x=R()<.5?x0:x1}return[x,y,z]};
const ball=(cx,cy,cz,rx,ry=rx,rz=rx)=>()=>{const u=rnd(-1,1),a=R()*TAU,s=Math.sqrt(1-u*u);return[cx+rx*s*Math.cos(a),cy+ry*u,cz+rz*s*Math.sin(a)]};
const heat=(f,h=1)=>(...a)=>{const p=f(...a);return[p[0],p[1],p[2],h]};
function pack(parts,o){
  const W=parts.reduce((s,p)=>s+p[0],0),a=[];
  for(const[w,f]of parts){const n=Math.round(N*w/W);for(let i=0;i<n;i++)a.push(f(i,n))}
  while(a.length<N)a.push(a[R()*a.length|0].slice());a.length=N;
  let lo=[9,9,9],hi=[-9,-9,-9];for(const p of a)for(let k=0;k<3;k++){lo[k]=Math.min(lo[k],p[k]);hi[k]=Math.max(hi[k],p[k])}
  const c=lo.map((v,k)=>(v+hi[k])/2);a.sort((p,q)=>p[0]-q[0]+(R()-.5)*.12);
  const P=new Float32Array(N*3),H=new Float32Array(N);
  a.forEach((p,i)=>{P[i*3]=p[0]-c[0];P[i*3+1]=p[1]-c[1];P[i*3+2]=p[2]-c[2];H[i]=p[3]||0});
  const q={P,H,yaw:0,pitch:0,sway:.3,spin:0,fit:.9,dot:0,push:1,flat:false,...o};
  /* size the shape as it looks once turned and tilted, so it stays inside its stage */
  const w=(hi[0]-lo[0])/2,h=(hi[1]-lo[1])/2,d=(hi[2]-lo[2])/2,a1=Math.abs(q.yaw),deep=q.spin?Math.hypot(w,d):w*Math.sin(a1)+d*Math.cos(a1);
  q.w=q.spin?Math.hypot(w,d):w*Math.cos(a1)+d*Math.sin(a1);q.h=h*Math.cos(q.pitch)+deep*Math.sin(Math.abs(q.pitch));return q;
}
function word(t,o){
  const c=document.createElement('canvas'),x=c.getContext('2d',{willReadFrequently:true}),F='900 200px Archivo,"Arial Black",sans-serif';
  x.font=F;const m=x.measureText(t),w=c.width=Math.ceil(m.width)+24,h=c.height=300;x.font=F;x.textBaseline='alphabetic';x.fillText(t,12,220);
  const D=x.getImageData(0,0,w,h).data;let ink=0;for(let i=3;i<D.length;i+=4)if(D[i]>127)ink++;
  let g=Math.sqrt(ink/N),pts;do{pts=[];for(let j=g/2;j<h;j+=g)for(let i=g/2;i<w;i+=g)if(D[((j|0)*w+(i|0))*4+3]>127)pts.push([i,j]);g*=.985}while(pts.length<N);
  for(let i=pts.length-1;i>0;i--){const j=R()*(i+1)|0;[pts[i],pts[j]]=[pts[j],pts[i]]}
  const s=2/w;return pack([[1,i=>{const p=pts[i%pts.length];return[p[0]*s,-p[1]*s,rnd(-.02,.02)]}]],{sway:.16,dot:g*s*1.02,fit:.93,...o});
}

/* ---------- one shape per activity ---------- */
const cube=()=>pack([[7600,box(-.62,.62,-.62,.62,-.62,.62,.1)],[2700,box(-.62,.62,-.62,.62,-.62,.62,1)],[1700,heat(ball(0,0,0,.2))]],{yaw:.6,pitch:.34,spin:.3,sway:.4,fit:.74});
function towers(){
  const T=[[-1.05,-.6,-.3,.25,.95],[-.52,-.06,-.42,.1,1.5],[.02,.5,-.25,.3,1.95],[.58,1.02,-.38,.12,1.2],[-.3,.12,.22,.62,.62],[.55,.95,.24,.6,.5]];
  const lit=(a,b,c)=>{const s=Math.sin(a*12.9+b*78.2+c*37.7)*43758.5;return s-Math.floor(s)<.09?1:0};
  const face=([x0,x1,z0,z1,h],n)=>()=>{const f=R()*4|0,nu=5,nv=Math.round(h*10),a=R()*nu|0,b=R()*nv|0,u=(a+rnd(.22,.78))/nu,v=(b+rnd(.25,.8))/nv*h;
    return[...(f<2?[mix(x0,x1,u),v,f?z0:z1]:[f===2?x0:x1,v,mix(z0,z1,u)]),lit(a+n*7,b,f)]};
  return pack([...T.flatMap((t,n)=>[[t[4]*1300,face(t,n)],[t[4]*330,box(t[0],t[1],0,t[4],t[2],t[3],1)]]),[700,()=>[rnd(-1.25,1.25),0,rnd(-.65,.8),-.6]]],{yaw:.55,pitch:.24,sway:.4,fit:.9});
}
function bust(){
  const sh=()=>{let p;do p=ball(0,-.52,0,.82,.5,.36)();while(p[1]<-.52);return p};
  const corner=()=>{const s=sgn(),t=sgn(),x=.5,y=.5,l=R()*.2;return R()<.5?[s*(x-l),.62+t*y,.42]:[s*x,.62+t*(y-l),.42]};
  const bar=(x0,x1,y)=>()=>[rnd(x0,x1),y+rnd(-.032,.032),.42];
  return pack([[4300,ball(0,.62,0,.31,.4,.33)],[600,()=>{const a=R()*TAU;return[.13*Math.cos(a),rnd(-.02,.24),.13*Math.sin(a)]}],[4600,sh],[1100,heat(corner)],[900,heat(bar(.66,1.36,.86))],[600,heat(bar(.66,1.12,.68))]],{sway:.32,pitch:.03,fit:.84});
}
function chart(){
  const line=smooth([[-1.1,.35],[-.85,.55],[-.6,.5],[-.35,.8],[-.1,.98],[.12,1.02],[.34,.78],[.52,.42],[.7,.3],[.9,.46],[1.1,.72]],10),on=pick(line);
  const at=x=>{let i=1;while(i<line.length-1&&line[i][0]<x)i++;const a=line[i-1],b=line[i];return mix(a[1],b[1],clamp((x-a[0])/((b[0]-a[0])||1),0,1))};
  const bars=()=>{const k=R()*34|0,x=-1.07+k*.0648,h=at(x)-.06;return box(x-.02,x+.02,0,h,-.16,.16,.5)()};
  return pack([[7200,bars],[3300,()=>{const p=on();return[p[0],p[1]+rnd(-.012,.012),rnd(-.17,.17),p[0]>.2?1:0]}],[1500,()=>[rnd(-1.15,1.15),0,rnd(-.4,.4),-.5]]],{yaw:-.3,pitch:.16,sway:.22,fit:.92});
}
function car(){
  const top=smooth([[-.97,.16],[-1,.29],[-.97,.41],[-.8,.46],[-.62,.5],[-.36,.665],[-.08,.725],[.14,.69],[.42,.5],[.7,.435],[.91,.36],[1,.25],[.97,.13]]);
  const arch=(cx,a)=>[cx+.2*Math.cos(a),.13+.2*Math.sin(a)],arc=cx=>Array.from({length:13},(_,i)=>arch(cx,Math.PI*i/12));
  const body=[...top,...arc(.62),...arc(-.62)],glass=[[-.47,.51],[-.31,.635],[-.07,.685],[.11,.655],[.31,.515]];
  const W=y=>y<.47?.42:.42-(y-.47)*.55,onTop=pick(top),onGlass=pick([...glass,glass[0]]);
  const wheel=()=>{const a=R()*TAU,k=R(),cx=.62*sgn(),z=sgn();if(k<.6){const r=rnd(.125,.165);return[cx+r*Math.cos(a),.15+r*Math.sin(a),z*rnd(.3,.43)]}
    if(k<.9){const b=(R()*5|0)/5*TAU+.3,r=rnd(.02,.12);return[cx+r*Math.cos(b),.15+r*Math.sin(b),z*.43]}return[cx+.03*Math.cos(a),.15+.03*Math.sin(a),z*.43]};
  return pack([
    [3600,()=>{let x,y;do{x=rnd(-1,1);y=rnd(.12,.73)}while(!inside(x,y,body)||(inside(x,y,glass)&&R()<.93));return[x,y,sgn()*W(y)]}],
    [2900,()=>{let p;do p=onTop();while(((p[0]>.17&&p[0]<.4)||(p[0]>-.58&&p[0]<-.38))&&R()<.8);return[p[0],p[1],rnd(-1,1)*W(p[1])]}],
    [1500,()=>{const p=onTop();return[p[0],p[1],sgn()*W(p[1])]}],[600,()=>{const p=onGlass();return[p[0],p[1],sgn()*W(p[1])]}],
    [500,()=>{const p=arch(.62*sgn(),R()*Math.PI);return[p[0],p[1],sgn()*.425]}],[2200,wheel],
    [420,()=>[rnd(.93,.985),rnd(.29,.345),sgn()*rnd(.2,.4),1]],[280,()=>[-.99,rnd(.34,.39),sgn()*rnd(.16,.4),1]]],{yaw:-.58,pitch:.17,sway:.24,fit:.97});
}
function bank(){
  const shaft=(x,z)=>()=>{const a=((R()*12|0)+rnd(0,.25))/12*TAU,y=rnd(.24,.9),r=.078-.018*(y-.24)/.66;return[x+r*Math.cos(a),y,z+r*Math.sin(a)]};
  const cap=(x,z)=>()=>box(x-.1,x+.1,...(R()<.5?[.21,.25]:[.89,.93]),z-.1,z+.1)();
  const xs=[-.9,-.54,-.18,.18,.54,.9],cols=[...xs.map(x=>[x,.42,560,130]),...xs.map(x=>[x,-.42,170,40]),[-.9,0,220,40],[.9,0,220,40]];
  const ped=(z,w)=>()=>{const k=R(),t=R(),s=sgn();if(k<w)return[s*1.04*(1-t),1.1+.36*t,z+rnd(-.02,.02)];if(k<w+.2)return[rnd(-1.04,1.04),1.1,z];const y=R();return[rnd(-1,1)*(1-y)*.93,1.13+.3*y,z-.03]};
  return pack([[620,box(-1.2,1.2,0,.07,-.72,.72)],[560,box(-1.12,1.12,.07,.14,-.64,.64)],[520,box(-1.04,1.04,.14,.21,-.56,.56)],
    ...cols.flatMap(([x,z,n,m])=>[[n,shaft(x,z)],[m,cap(x,z)]]),[1300,box(-1.04,1.04,.93,1.08,-.52,.52)],[1100,ped(.52,.5)],[300,ped(-.52,.7)],
    [700,()=>{const t=R(),s=sgn();return[s*1.04*(1-t),1.1+.36*t,rnd(-.52,.52)]}],[420,()=>{const a=R()*TAU,r=R()<.6?rnd(.075,.092):rnd(0,.05);return[r*Math.cos(a),1.235+r*Math.sin(a),.54,1]}]],{yaw:.5,pitch:.16,sway:.3,fit:.92});
}
function capitol(){
  const col=(x,z,y0,y1,r)=>()=>{const a=((R()*8|0)+rnd(0,.3))/8*TAU;return[x+r*Math.cos(a),rnd(y0,y1),z+r*Math.sin(a)]};
  const ring=(r,y,t=.012)=>()=>{const a=R()*TAU;return[r*Math.cos(a),y+rnd(-t,t),r*Math.sin(a)]};
  const front=[-.35,-.21,-.07,.07,.21,.35].map(x=>[150,col(x,.52,.24,.6,.03)]);
  const wings=[-1.08,-.92,-.76,-.6,.6,.76,.92,1.08].map(x=>[95,col(x,.36,.22,.48,.024)]);
  const drum=()=>{const a=((R()*20|0)+rnd(0,.35))/20*TAU;return[.33*Math.cos(a),rnd(.76,1.02),.33*Math.sin(a)]};
  const dome=()=>{const u=Math.pow(R(),.8),rib=R()<.6,a=rib?((R()*20|0)+rnd(-.05,.05))/20*TAU:R()*TAU,p=u*Math.PI/2;return[.34*Math.cos(p)*Math.cos(a),1.06+.43*Math.sin(p),.34*Math.cos(p)*Math.sin(a)]};
  return pack([[900,box(-1.28,1.28,0,.06,-.55,.7)],[700,box(-1.22,1.22,.06,.14,-.48,.62)],[1500,box(-1.16,1.16,.14,.54,-.36,.3)],[300,box(-1.18,1.18,.48,.54,-.38,.4,1)],
    [1200,box(-.44,.44,.14,.62,-.44,.46)],...front,...wings,[500,()=>{const t=R();return R()<.6?[sgn()*.46*(1-t),.62+.15*t,.56]:[rnd(-1,1)*.46*(1-t),.62+.15*t,.55]}],
    [500,box(-.4,.4,.62,.74,-.4,.4)],[900,drum],[260,ring(.36,.76)],[320,ring(.37,1.04)],[2500,dome],[260,ring(.08,1.5)],[240,()=>{const a=((R()*6|0)+rnd(0,.3))/6*TAU;return[.07*Math.cos(a),rnd(1.5,1.62),.07*Math.sin(a)]}],[260,heat(ball(0,1.66,0,.07,.05))],[160,heat(()=>[rnd(-.012,.012),rnd(1.7,1.86),rnd(-.012,.012)])]],{yaw:.42,pitch:.14,sway:.3,fit:.95});
}
const vote=()=>{const at=k=>k<8?[(k%4-1.5)*.46,.46-(k/4|0)*.46,0]:[(k-9)*.46,-.5,0];
  return pack([[9600,i=>{const[x,y,z]=at(i%8);return ball(x,y,z,.18)()}],[2400,i=>{const[x,y]=at(8+i%3),a=R()*TAU,r=rnd(.165,.185);return[x+r*Math.cos(a),y+r*Math.sin(a),rnd(-.02,.02),-.35]}]],{sway:.4,fit:.66})};
function heart(){
  const f=(x,y,z)=>{const q=x*x+2.25*z*z+y*y-1;return q*q*q-x*x*y*y*y-.1125*z*z*y*y*y};
  const skin=()=>{const u=rnd(-1,1),a=R()*TAU,s=Math.sqrt(1-u*u),d=[s*Math.cos(a),u,s*Math.sin(a)*.8];let lo=0,hi=1.6;for(let i=0;i<16;i++){const m=(lo+hi)/2;f(d[0]*m,d[1]*m,d[2]*m)<0?lo=m:hi=m}return[d[0]*lo,d[1]*lo,d[2]*lo]};
  const on=pick([[-1.5,-.5],[-.95,-.28],[-.7,-.5],[-.3,.02],[-.05,-.2],[.35,.36],[.6,.18],[1.5,1.02]]);
  return pack([[10000,skin],[2000,()=>{const p=on();return[p[0],p[1]+rnd(-.022,.022),.74+rnd(-.02,.02),1]}]],{sway:.55,pitch:.06,fit:.8});
}
function book(){
  const h=u=>.27*Math.sin(Math.PI*Math.pow(u,.55))*(1-.28*u)+.02,at=(u,s)=>s*(.02+u*.98);
  const line=()=>{const r=R()*15|0,s=sgn(),end=r%5===4?.55:.9;const u=rnd(.13,end);return[at(s>0?u:1.03-u,s),h(s>0?u:1.03-u)+.012,-.58+r*.083]};
  const page=()=>{const u=R(),s=sgn();return[at(u,s),h(u),rnd(-.7,.7)]};
  const edge=()=>{const s=sgn(),k=R();if(k<.55){const u=R();return[at(u,s),h(u)*rnd(.1,1)-.05,R()<.8?.7:-.7]}if(k<.8)return[at(1,s),rnd(-.05,h(1)),rnd(-.7,.7)];const u=R();return[at(u,s),h(u),sgn()*.7]};
  const cover=()=>{const k=R();return k<.6?[rnd(-1.08,1.08),-.07,sgn()*.77]:k<.9?[sgn()*1.08,-.07,rnd(-.77,.77)]:[rnd(-.03,.03),h(0),rnd(-.7,.7)]};
  const mote=()=>{const t=Math.pow(R(),1.5),a=R()*TAU,r=.1+.5*t;return[r*Math.cos(a+t*4),.25+t*1.15,r*Math.sin(a+t*4)*.6,R()<.4?1:0]};
  return pack([[5200,line],[2300,page],[2300,edge],[1300,cover],[900,mote]],{pitch:.68,sway:.3,fit:.9});
}
function posts(X,Z,win,s,tall,fit){
  const b=s*.31,col=(i,top,hot)=>{const x=(i%X-(X-1)/2)*s,z=((i/X|0)-(Z-1)/2)*s,k=R();
    if(k<(hot?.06:.4))return[x+rnd(-b,b),top,z+rnd(-b,b),hot];const y=rnd(0,top),q=rnd(-b,b),d=sgn()*b;return R()<.45?[x+d,y,z+(R()<.5?sgn()*b:q),hot]:[x+(R()<.5?sgn()*b:q),y,z+d,hot]};
  const n=X*Z;return pack([[n>100?8900:9600,i=>{let k=i%n;if(k===win)k=(k+1)%n;return col(k,s*.74,0)}],[n>100?3100:2400,()=>col(win,tall,1)]],{yaw:.62,pitch:.42,sway:.3,fit});
}
function king(){
  const prof=smooth([[.44,0],[.46,.05],[.4,.11],[.36,.15],[.39,.2],[.3,.28],[.21,.46],[.165,.76],[.15,1],[.25,1.04],[.25,1.09],[.17,1.13],[.2,1.24],[.28,1.5],[.22,1.56],[.1,1.62],[.05,1.66]],6),on=pick(prof);
  const lathe=()=>{let p;do p=on();while(R()>p[0]/.42+.12);const a=R()*TAU;return[p[0]*Math.cos(a),p[1],p[0]*Math.sin(a)]};
  const rim=()=>{const[r,y]=[[.46,.05],[.39,.2],[.25,1.065],[.28,1.5]][R()*4|0],a=R()*TAU;return[r*Math.cos(a),y+rnd(-.008,.008),r*Math.sin(a)]};
  return pack([[9300,lathe],[1700,rim],[560,heat(box(-.04,.04,1.63,1.94,-.035,.035))],[440,heat(box(-.12,.12,1.76,1.84,-.035,.035))]],{pitch:.2,spin:.35,sway:.4,fit:.78});
}
function star(){
  const V=Array.from({length:10},(_,i)=>{const a=Math.PI/2+i*Math.PI/5,r=i%2?.42:1;return[r*Math.cos(a),r*Math.sin(a)]}),dz=.3;
  const face=()=>{let k;do k=R()*10|0;while(k%2&&R()<.72);const a=V[k],b=V[(k+1)%10];let u=R(),v=R();if(u+v>1){u=1-u;v=1-v}return[a[0]*u+b[0]*v,a[1]*u+b[1]*v,sgn()*dz*(1-u-v)]};
  const ridge=()=>{const a=V[R()*10|0],t=R();return[a[0]*t,a[1]*t,sgn()*dz*(1-t)]},rim=()=>{const k=R()*10|0,a=V[k],b=V[(k+1)%10],t=R();return[mix(a[0],b[0],t),mix(a[1],b[1],t),0]};
  return pack([[8200,face],[1900,ridge],[1900,rim]],{sway:.5,fit:.76});
}
function coins(){
  const n=[2,4,6,9],coin=(x,y,h)=>()=>{const a=R()*TAU,k=R();return k<.62?[x+.23*Math.cos(a),y+rnd(0,.085),.23*Math.sin(a),h]:(q=>[x+q*Math.cos(a),y+(R()<.8?.085:0),q*Math.sin(a),h])(k<.8?rnd(.16,.175):.23*Math.sqrt(R()))};
  return pack(n.flatMap((c,i)=>Array.from({length:c},(_,j)=>[j===c-1?800:520,coin((i-1.5)*.56,j*.12,j===c-1?1:0)])),{pitch:.32,yaw:-.18,sway:.35,fit:.8});
}
function ballot(){
  const slip=()=>[rnd(-.26,.26),rnd(.96,1.5),rnd(-.012,.012)+.0,1],mark=pick([[-.12,1.26],[-.03,1.17],[.14,1.38]]);
  return pack([[5600,box(-.72,.72,0,.92,-.48,.48,.12)],[2700,box(-.72,.72,0,.92,-.48,.48,1)],[1000,box(-.8,.8,.92,1,-.55,.55,.8)],[500,()=>[rnd(-.34,.34),1.005,sgn()*.035]],[1700,slip],[500,()=>{const p=mark();return[p[0]+rnd(-.014,.014),p[1]+rnd(-.014,.014),.05]}]],{yaw:.5,pitch:.24,sway:.38,fit:.84});
}
function curl(){
  const lock=(x,z,t,h)=>()=>{const u=R(),a=u*TAU*t+x*3,q=.15*(1-.35*u),w=R()*TAU,m=.034*(1-.5*u);return[x+q*Math.cos(a)+m*Math.cos(w),1-2*u+m*Math.sin(w),z+q*Math.sin(a)+m*Math.sin(w)*.5,h]};
  return pack([[2300,lock(-.78,-.05,5,0)],[2500,lock(-.39,.1,6,0)],[2600,lock(0,0,5.5,1)],[2500,lock(.39,.1,6,0)],[2300,lock(.78,-.05,5,0)]],{sway:.55,pitch:.05,fit:.8});
}
/* five candidates, one shortlisted */
function people(){
  const one=(x,z,k,h)=>{const head=ball(x,.66*k,z,.13*k,.16*k,.13*k),sh=ball(x,0,z,.24*k,.44*k,.15*k);return()=>{let p;if(R()<.34)p=head();else do p=sh();while(p[1]<0);return[p[0],p[1],p[2],h]}};
  return pack([[2150,one(-1.02,-.3,.9,0)],[2300,one(-.52,-.1,.96,0)],[2900,one(0,.12,1.12,1)],[2300,one(.52,-.1,.96,0)],[2150,one(1.02,-.3,.9,0)]],{sway:.4,pitch:.08,fit:.84});
}
function house(){
  const slope=()=>{const t=R(),q=sgn();return[rnd(-.86,.86),1.2-.52*t,q*.66*t]},gable=()=>{const t=R();return[sgn()*.72,.7+.42*t,rnd(-1,1)*.55*(1-t)]};
  const lines=()=>{const k=R();return k<.35?[rnd(-.86,.86),1.2,0]:k<.65?[rnd(-.86,.86),.68,sgn()*.66]:(t=>[sgn()*.86,1.2-.52*t,sgn()*.66*t])(R())};
  const pane=(x,y)=>()=>{const k=R();return k<.7?(R()<.5?[x+sgn()*.13,y+rnd(-.13,.13),.56]:[x+rnd(-.13,.13),y+sgn()*.13,.56]):(R()<.5?[x,y+rnd(-.13,.13),.56]:[x+rnd(-.13,.13),y,.56])};
  return pack([[3300,box(-.72,.72,0,.7,-.55,.55,.3)],[1000,box(-.72,.72,0,.7,-.55,.55,1)],[3000,slope],[900,gable],[1300,lines],[500,box(.32,.5,.95,1.36,-.36,-.18,.6)],[420,pane(-.42,.38)],[420,pane(.42,.38)],[900,heat(()=>[rnd(-.13,.13),rnd(0,.44),.56])],[600,()=>[rnd(-1.15,1.15),0,rnd(-.9,.95),-.6]]],{yaw:.58,pitch:.2,sway:.35,fit:.86});
}
function bag(){
  const loop=()=>{const a=R()*Math.PI,t=rnd(-.018,.018);return[(.21+t)*Math.cos(a),1.18+(.34+t)*Math.sin(a),sgn()*.27]};
  const fold=()=>{const k=R();return k<.5?[sgn()*.5,rnd(.12,1.18),rnd(-.012,.012)]:[sgn()*.5,rnd(0,.12)*1,rnd(-.27,.27)]};
  return pack([[6900,box(-.5,.5,0,1.18,-.27,.27,.12)],[2600,box(-.5,.5,0,1.18,-.27,.27,1)],[700,fold],[1500,heat(loop)]],{yaw:.52,pitch:.16,sway:.42,fit:.8});
}
function football(){
  const q=x=>.55*Math.pow(Math.cos(x*Math.PI/2),.72),c=Math.cos(.3),n=Math.sin(.3),tip=p=>[p[0]*c-p[1]*n,p[0]*n+p[1]*c,p[2],p[3]];
  const skin=()=>{let x;do x=rnd(-.995,.995);while(R()>q(x)/.55+.1);const a=R()*TAU;return tip([x,q(x)*Math.cos(a),q(x)*Math.sin(a),0])};
  const band=()=>{const x=sgn()*rnd(.6,.68),a=R()*TAU;return tip([x,q(x)*1.01*Math.cos(a),q(x)*1.01*Math.sin(a),0])};
  const lace=()=>{const f=.75;if(R()<.35){const x=rnd(-.32,.32);return tip([x,q(x)*1.03*Math.cos(f)+rnd(-.012,.012),q(x)*1.03*Math.sin(f),1])}const x=((R()*7|0)-3)*.1+rnd(-.013,.013),a=f+rnd(-.17,.17);return tip([x,q(x)*1.03*Math.cos(a),q(x)*1.03*Math.sin(a),1])};
  return pack([[8300,skin],[2300,band],[1400,lace]],{yaw:-.3,pitch:.1,sway:.45,fit:.84});
}
function bubble(){
  const w=1,h=.62,k=.26,edge=()=>{const L=[2*(w-k),2*(h-k)],per=2*(L[0]+L[1])+TAU*k;let d=R()*per;if(d<L[0])return[-w+k+d,h];d-=L[0];if(d<L[0])return[-w+k+d,-h];d-=L[0];if(d<L[1])return[-w,-h+k+d];d-=L[1];if(d<L[1])return[w,-h+k+d];
    const a=R()*TAU,x=Math.cos(a),y=Math.sin(a);return[Math.sign(x)*(w-k)+k*x,Math.sign(y)*(h-k)+k*y]};
  const rim=()=>{const p=edge();return[p[0],p[1],rnd(-.14,.14)]},plate=()=>{const p=edge(),t=Math.sqrt(R());return[p[0]*t,p[1]*t,sgn()*.14]};
  const tail=()=>{let u=R(),v=R();if(u+v>1){u=1-u;v=1-v}return[-.62+.42*u-.12*v,-h-.4*v,sgn()*.14*(1-v)]};
  return pack([[4300,rim],[4700,plate],[1000,tail],...[-.46,0,.46].map(x=>[667,heat(ball(x,0,.14,.12))])],{sway:.45,yaw:-.12,fit:.8});
}
/* 3,245 submissions: 504 stand up, one is mine */
function subs(){
  const X=65,Z=50,T=3245,s=2/X,ids=Array.from({length:T},(_,i)=>i),mine=X*31+36;for(let i=T-1;i>0;i--){const j=R()*(i+1)|0;[ids[i],ids[j]]=[ids[j],ids[i]]}
  const ok=ids.filter(i=>i!==mine).slice(0,503),up=new Set([...ok,mine]),no=ids.filter(i=>!up.has(i)),at=i=>[(i%X-(X-1)/2)*s,((i/X|0)-(Z-1)/2)*s],j=()=>rnd(-.0035,.0035);
  return pack([[2741*1.6,i=>{const p=at(no[i%no.length]);return[p[0]+j(),0,p[1]+j(),-.75]}],[6900,i=>{const p=at(ok[i%503]),t=(i/503|0)%13/12;return[p[0]+j(),t*.13,p[1]+j()]}],[720,()=>{const p=at(mine);return[p[0]+rnd(-.011,.011),Math.pow(R(),.8)*.62,p[1]+rnd(-.011,.011),1]}]],{yaw:.42,pitch:.52,sway:.22,fit:.96});
}

/* ---------- the lottery: every dot cluster is a person ---------- */
const G=[{n:'Under 30',v:60,q:22},{n:'30 to 44',v:440,q:25},{n:'45 to 64',v:800,q:33},{n:'65 and over',v:700,q:20}],REAL=2000,SEATP=8000;
let seed=4,where=0,fakes=100,shown=false,slots=[],seats=[],L=null,order=null,mine=[],poolOf=[],count=0;
const jit=Array.from({length:N},()=>[R()*TAU,Math.sqrt(R())]);
const rng=()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const spread=()=>where<4?G.map((_,i)=>i===where?fakes:0):G.map((_,i)=>Math.floor(fakes/4)+(i<fakes%4?1:0));
const mean=()=>spread().reduce((s,f,i)=>s+G[i].q*f/(G[i].v+f),0);
function draw100(){
  const f=spread();slots=[];seats=[];
  G.forEach((g,gi)=>{
    const a=[];for(let i=0;i<g.v+f[gi];i++)a.push({g:gi,fake:i>=g.v,seat:-1});
    for(let i=a.length-1;i>0;i--){const j=rng()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}a.forEach((p,i)=>p.at=i);
    const ids=a.map((_,i)=>i);for(let s=0;s<g.q;s++){const j=s+(rng()*(ids.length-s)|0);[ids[s],ids[j]]=[ids[j],ids[s]];const p=a[ids[s]];p.seat=seats.length;p.k=s;rng();seats.push(p)}
    slots.push(...a);
  });
  count=seats.filter(p=>p.fake).length;
}
function lay(){
  const el=$('#simstage'),W=el.clientWidth,col=W/4,w=col-Math.max(12,W*.034),sc=w>120?6:w>90?5:4,sp=w/sc,pp=w>120?Math.min(7.4,w/22):Math.max(4.4,w/17),pc=Math.floor(w/pp),y0=Math.ceil(33/sc)*sp+Math.max(26,W*.04),H=y0+Math.ceil(1000/pc)*pp+4;
  el.style.height=H+'px';L={W,H,col,sc,sp,pp,pc,y0,sr:sp*.37};
}
const seatXY=p=>[p.g*L.col+(p.k%L.sc+.5)*L.sp,((p.k/L.sc|0)+.5)*L.sp],slotXY=p=>[p.g*L.col+(p.at%L.pc+.5)*L.pp,L.y0+((p.at/L.pc|0)+.5)*L.pp];
function target(){
  const S=shapes.sim||(shapes.sim={P:new Float32Array(N*3),H:new Float32Array(N),yaw:0,pitch:0,sway:0,spin:0,fit:1,dot:0,push:.2,flat:true}),u=2/L.W;
  S.w=1;S.h=L.H/L.W;const T=new Array(N);
  for(let r=0;r<N;r++){let x,y;
    if(r<SEATP){const p=seats[r%100],j=(r/100|0),out=j<28,a=out?j/28*TAU:j*2.39996,d=L.sr*(out?.93:.8*Math.sqrt((j-27.5)/52));[x,y]=seatXY(p);x+=d*Math.cos(a);y+=d*Math.sin(a)}
    else{const p=slots[(r-SEATP)%slots.length],[a,d]=jit[r];if(p.seat>=0){[x,y]=seatXY(p);x+=L.sr*d*Math.cos(a);y+=L.sr*d*Math.sin(a)}else{[x,y]=slotXY(p);x+=L.pp*.17*d*Math.cos(a);y+=L.pp*.17*d*Math.sin(a)}}
    T[r]=[x,y]}
  if(!order)order=T.map((t,r)=>[t[0]+(R()-.5)*L.W*.05,r]).sort((a,b)=>a[0]-b[0]).reduce((o,[,r],i)=>(o[r]=i,o),new Int32Array(N));
  mine=seats.map(()=>[]);poolOf=new Map();
  for(let r=0;r<N;r++){const i=order[r],o=i*3;S.P[o]=T[r][0]*u-1;S.P[o+1]=S.h-T[r][1]*u;S.P[o+2]=0;
    if(r<SEATP)mine[r%100].push(i);else{const p=slots[(r-SEATP)%slots.length];if(p.seat>=0)mine[p.seat].push(i);else if(p.fake){if(!poolOf.has(p))poolOf.set(p,[]);poolOf.get(p).push(i)}}}
  tint();
}
function tint(near){
  const S=shapes.sim;S.H.fill(0);
  seats.forEach((p,i)=>{if(p.fake&&(shown||p.found))for(const q of mine[i])S.H[q]=1});
  for(const[p,a]of poolOf){let on=shown;if(!on&&near){const[x,y]=slotXY(p);on=Math.hypot(x-near[0],y-near[1])<44}if(on)for(const q of a)S.H[q]=1}
}
function inspect(){
  if(!L||cur!==shapes.sim||shown||!ptr.on||!ptr.used)return;
  const r=$('#simstage').getBoundingClientRect(),x=ptr.x-r.left,y=ptr.y-r.top;let hit=false;
  if(x>-30&&x<L.W+30&&y>-30&&y<L.H+30)for(const p of seats)if(p.fake&&!p.found){const[a,b]=seatXY(p);if(Math.hypot(a-x,b-y)<L.sp*.62)p.found=hit=true}
  tint([x,y]);if(hit)say();
}
function say(){
  const n=seats.filter(p=>p.fake&&p.found).length;
  $('#found').textContent=!count?'Everyone on this panel is real.':shown?'The orange people are fake.':n===count?`You found all ${count}. The lottery never noticed.`:n?`Found ${n} of ${count}. Keep looking.`:touch?'Drag a finger over the panel to check people.':'Sweep your cursor over the panel to check people.';
}
function words(){
  $('#n').textContent=count>1?count+' of these 100 people don’t exist.':count?'1 of these 100 people doesn’t exist.':fakes?'This time, no fakes got in.':'All 100 of these people exist.';
  const pc=Math.round(100*fakes/(REAL+fakes)),f=spread();
  $('#read').innerHTML=fakes?`Fakes are <em>${pc}%</em> of the pool and hold <em>${count}%</em> of the seats. This attack averages <em>${mean().toFixed(1)} seats</em> a draw.`:'There are no fakes in the pool, so everyone on the panel is real.';
  $('#simstage').setAttribute('aria-label',`Four age groups, each with panel seats above and its pool of volunteers below. ${count} of the 100 people picked are fake.`);
  $('#heads').innerHTML=G.map((g,i)=>`<div><b>${g.n}</b><span>${g.q} seats<br>${shown&&f[i]?`${g.v} real, ${f[i]} fake`:(g.v+f[i])+' entered'}</span></div>`).join('');say();
}
function again(fly=true){
  draw100();target();words();
  if(!gl)return;
  if(fly&&!calm&&cur===shapes.sim){const r=$('#simstage').getBoundingClientRect();since=0;
    seats.forEach((p,i)=>{const[x,y]=slotXY(p),w=R()*.5;for(const q of mine[i]){pos[q*3]=r.left+x+rnd(-4,4);pos[q*3+1]=r.top+y+rnd(-4,4);pos[q*3+2]=0;vel[q*3]=vel[q*3+1]=vel[q*3+2]=0;wait[q]=w}})}
  still&&still();
}

/* ---------- WebGL ---------- */
const cv=$('#field'),gl=cv.getContext('webgl',{alpha:false,antialias:false,powerPreference:'high-performance'});
const prog=(v,f)=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(h));gl.attachShader(p,h)}gl.bindAttribLocation(p,0,'a');gl.linkProgram(p);return p};
let ground,dots,U,quad,buf;const data=new Float32Array(N*4);
if(gl){
  ground=prog('attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}',
  `precision mediump float;uniform vec2 r,m;uniform float t;
  void main(){vec2 u=gl_FragCoord.xy/r.y,c=m/r.y;float d=length(u-c);u+=(u-c)*.22*exp(-d*d*6.);
  float n=sin(u.x*2.1+t*.13+sin(u.y*1.7-t*.08)*1.3)*.5+.5,k=sin(u.y*2.7-u.x*1.3+t*.1+n*1.6)*.5+.5;
  vec3 q=mix(vec3(.066,.043,.60),vec3(.115,.09,.87),n*.55+k*.45)+vec3(.04,.09,.08)*exp(-d*d*5.);
  q+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9,78.2)))*43758.5)-.5)/200.;gl_FragColor=vec4(q,1.);}`);
  dots=prog(`attribute vec4 a;uniform vec2 r;uniform float s;varying float h,z;
  void main(){float f=2600./(2600.-a.z);vec2 p=(a.xy-r*.5)*f/(r*.5);gl_Position=vec4(p.x,-p.y,0.,1.);gl_PointSize=s*f*(1.+clamp(a.w,0.,1.)*.35);h=a.w;z=a.z;}`,
  `precision mediump float;varying float h,z;void main(){float d=length(gl_PointCoord-.5);float a=smoothstep(.5,.34,d);if(a<.02)discard;
  float w=clamp(h,0.,1.),q=clamp(-h,0.,1.),e=clamp(.9+z/520.,.42,1.);vec3 c=mix(mix(vec3(.62,.70,1.),vec3(1.),e),vec3(1.,.70,.22),w);c=mix(c,vec3(.60,.64,1.),q);gl_FragColor=vec4(c,a*max(e,w)*(1.-.45*q));}`);
  U={gr:gl.getUniformLocation(ground,'r'),gm:gl.getUniformLocation(ground,'m'),gt:gl.getUniformLocation(ground,'t'),dr:gl.getUniformLocation(dots,'r'),ds:gl.getUniformLocation(dots,'s')};
  quad=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,quad);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,data,gl.DYNAMIC_DRAW);
  gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.enableVertexAttribArray(0);
}
let vw,vh,dpr;const size=()=>{vw=cv.clientWidth;vh=cv.clientHeight;dpr=Math.min(devicePixelRatio||1,2);cv.width=vw*dpr;cv.height=vh*dpr};

/* ---------- which shape is showing ---------- */
const pos=new Float32Array(N*3),vel=new Float32Array(N*3),stiff=new Float32Array(N),wait=new Float32Array(N),shapes={};
let cur=null,box0=null,since=0,now=0,dotSize=2,still=null,lastY=scrollY,over=null;
const ptr={x:innerWidth*.7,y:innerHeight*.35,lx:0,ly:0,v:0,on:false,used:false},soft={x:.2,y:0},waves=[];
const scenes=$$('main>section').flatMap(s=>{const st=s.querySelector(':scope>.stage')||s.querySelector('#simstage'),rows=[...s.querySelectorAll('.rows>li')];
  return rows.length?[{s,st,rows},...rows.map(r=>({s,st:r.querySelector('.slot'),row:r}))]:[{s,st}]});
const links=$$('nav a');links.forEach(l=>l.dataset.for=l.hash==='#attack'?'research':l.hash.slice(1));
function choose(){
  let b=1e9,a=null;
  for(const c of scenes){if(!c.st.offsetParent)continue;const r=c.st.getBoundingClientRect(),d=Math.abs((r.top+r.bottom)/2-innerHeight/2);if(d<b){b=d;a=c}}
  if(!a)return;box0=a.st;let row=a.row||null,key=a.s.dataset.shape;
  if(a.rows){if(over&&a.s.contains(over))row=over.closest('.rows>li');else{let m=1e9;for(const r of a.rows){const q=r.getBoundingClientRect(),d=Math.abs((q.top+q.bottom)/2-innerHeight*.5);if(d<m){m=d;row=r}}}}
  if(row)key=over&&row.contains(over)?over.dataset.shape:row.dataset.shape;
  for(const r of $$('.rows>li'))r.classList.toggle('on',r===row);
  for(const l of links)l.dataset.for===a.s.dataset.nav?l.setAttribute('aria-current','true'):l.removeAttribute('aria-current');
  if(shapes[key]&&shapes[key]!==cur){cur=shapes[key];since=0}still&&still();
}
const move=(x,y)=>{ptr.used=ptr.on=true;ptr.x=x;ptr.y=y;calm&&(inspect(),still&&still())};
const burst=(x,y)=>{if(!calm)waves.push({x,y,t:0})};

function step(k){
  if(!cur||!box0)return;now+=k/60;since+=k/60;
  const r=box0.getBoundingClientRect();
  if(!ptr.used&&since>1.5&&now<9){const a=now*1.5;ptr.on=true;ptr.x=mix(r.left,r.right,.5+.42*Math.sin(a));ptr.y=mix(r.top,r.bottom,.5+.12*Math.sin(a*2.3))}else if(!ptr.used)ptr.on=false;
  inspect();
  const mv=Math.hypot(ptr.x-ptr.lx,ptr.y-ptr.ly);ptr.v=mix(ptr.v,Math.min(mv,60),.25);ptr.lx=ptr.x;ptr.ly=ptr.y;
  soft.x+=((ptr.x/vw*2-1)-soft.x)*.05*k;soft.y+=((ptr.y/vh*2-1)-soft.y)*.05*k;
  const S=Math.min(r.width/2/cur.w,r.height/2/cur.h)*cur.fit,cx=(r.left+r.right)/2,cy=(r.top+r.bottom)/2+(r.height>=vh*.98?22:0);
  const yaw=cur.yaw+soft.x*cur.sway+(cur.spin?now*cur.spin:Math.sin(now*.5)*cur.sway*.25),pit=cur.pitch+(cur.flat?0:soft.y*.1);
  const ca=Math.cos(yaw),sa=Math.sin(yaw),cp=Math.cos(pit),sp=Math.sin(pit),P=cur.P,H=cur.H;
  const want=cur.dot?clamp(cur.dot*S,1.25,4.2):cur.flat?clamp(L.pp*.42,1.9,3.1):clamp(S*.0085,1.5,2.9);dotSize+=(want-dotSize)*.08*k;
  const rad=touch?84:Math.min(150,70+vw*.055),r2=rad*rad,pow=(1.1+ptr.v*.09)*k*cur.push,damp=Math.pow(.86,k);
  const y0=scrollY,dy=lastY-y0;lastY=y0;
  for(const w of waves)w.t+=k*13;while(waves[0]&&waves[0].t>900)waves.shift();
  for(let i=0,j=0;i<N;i++,j+=3){
    const X=P[j],Y=P[j+1],Z=P[j+2],x1=X*ca+Z*sa,z1=-X*sa+Z*ca,y2=Y*cp-z1*sp,z2=Y*sp+z1*cp,o=i*4;
    const tx=cx+x1*S,ty=cy-y2*S,tz=z2*S;
    if(calm){data[o]=tx;data[o+1]=ty;data[o+2]=tz;data[o+3]=H[i];continue}
    let x=pos[j],y=pos[j+1]+dy*.9,z=pos[j+2];
    const go=clamp((since-wait[i])*2.2,0,1),st=stiff[i]*go*k;let ax=(tx-x)*st,ay=(ty-y)*st,az=(tz-z)*st;
    if(go<1){const q=(1-go)*(cur.flat?.05:.35)*k;ax+=Math.sin(y*.011+now*2+i)*q;ay+=Math.cos(x*.011-now*2+i)*q}
    if(ptr.on||waves.length){const f=2600/(2600-z),px=vw/2+(x-vw/2)*f,py=vh/2+(y-vh/2)*f;
      if(ptr.on){const dx=px-ptr.x,ey=py-ptr.y,d2=dx*dx+ey*ey;if(d2<r2){const d=Math.sqrt(d2)+.01,q=1-d/rad,s=q*q*pow*3.4;ax+=(dx*.86-ey*.5)/d*s;ay+=(ey*.86+dx*.5)/d*s;az+=s*1.1}}
      for(const w of waves){const dx=px-w.x,ey=py-w.y,d=Math.sqrt(dx*dx+ey*ey)+.01,g=Math.abs(d-w.t);if(g<60){const s=(1-g/60)*Math.max(0,1-w.t/900)*5.2*k;ax+=dx/d*s;ay+=ey/d*s;az+=(stiff[i]*28-1)*s}}}
    const vx=vel[j]=(vel[j]+ax)*damp,vy=vel[j+1]=(vel[j+1]+ay)*damp,vz=vel[j+2]=(vel[j+2]+az)*damp;
    x+=vx*k;y+=vy*k;z=clamp(z+vz*k,-700,700);pos[j]=x;pos[j+1]=y;pos[j+2]=z;
    data[o]=x;data[o+1]=y;data[o+2]=z;const spd=cur.flat||go<1?0:clamp((Math.abs(vx)+Math.abs(vy))*.085-.12,0,1);data[o+3]=spd>.03?Math.max(H[i],spd):H[i]*go;
  }
}
function draw(){
  gl.viewport(0,0,cv.width,cv.height);
  gl.useProgram(ground);gl.bindBuffer(gl.ARRAY_BUFFER,quad);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  gl.uniform2f(U.gr,cv.width,cv.height);gl.uniform2f(U.gm,(soft.x+1)/2*cv.width,(1-soft.y)/2*cv.height);gl.uniform1f(U.gt,now);gl.drawArrays(gl.TRIANGLES,0,3);
  gl.useProgram(dots);gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferSubData(gl.ARRAY_BUFFER,0,data);gl.vertexAttribPointer(0,4,gl.FLOAT,false,0,0);
  gl.uniform2f(U.dr,vw,vh);gl.uniform1f(U.ds,dotSize*dpr);gl.drawArrays(gl.POINTS,0,N);
}

/* ---------- controls ---------- */
$('#where').insertAdjacentHTML('beforeend',[...G.map(g=>g.n),'Every group'].map((n,i)=>`<label class="pick"><input type="radio" name="w" value="${i}"${i?'':' checked'}><span>${n}</span></label>`).join(''));
$('#where').addEventListener('change',e=>{where=+e.target.value;again()});
$('#amt').addEventListener('input',e=>{fakes=+e.target.value;$('#amtv').textContent=fakes;again(false)});
$('#again').addEventListener('click',()=>again());
$('#show').addEventListener('click',e=>{shown=!shown;e.currentTarget.textContent=shown?'Hide the fakes':'Show the fakes';e.currentTarget.setAttribute('aria-pressed',shown);if(!shown)seats.forEach(p=>p.found=false);tint();words();still&&still()});
$('#copy').addEventListener('click',async e=>{const b=e.currentTarget;try{await navigator.clipboard.writeText('maneshsbiz@gmail.com');b.textContent='Email address copied'}catch{getSelection().selectAllChildren($('#mail'));b.textContent='Selected, now copy it'}setTimeout(()=>b.textContent='Copy email address',2400)});
if(!touch)for(const r of $$('.rows [data-shape]')){r.addEventListener('pointerover',e=>{e.stopPropagation();if(over!==r){over=r;choose()}});r.addEventListener('pointerleave',()=>{over=null;choose()})}
const mags=$$('.mag'),lean=()=>{if(calm||touch)return;for(const m of mags){const b=m.getBoundingClientRect(),dx=ptr.x-(b.left+b.right)/2,dy=ptr.y-(b.top+b.bottom)/2,d=Math.hypot(dx,dy),q=d<150?(1-d/150)*.3:0;m.style.transform=q?`translate(${dx*q}px,${dy*q}px)`:''}};
addEventListener('pointermove',e=>{move(e.clientX,e.clientY);lean()},{passive:true});
addEventListener('touchmove',e=>move(e.touches[0].clientX,e.touches[0].clientY),{passive:true});
for(const n of['touchend','pointercancel'])addEventListener(n,()=>{if(touch)ptr.on=false},{passive:true});
document.documentElement.addEventListener('pointerleave',()=>ptr.on=false);
addEventListener('pointerdown',e=>{move(e.clientX,e.clientY);if(!e.target.closest('a,button,input,label')&&cur!==shapes.sim)burst(e.clientX,e.clientY);if(cur===shapes.sim)inspect()},{passive:true});

/* ---------- start ---------- */
lay();draw100();words();
if(gl){
  for(let i=0,j=0;i<N;i++,j+=3){pos[j]=R()*innerWidth;pos[j+1]=R()*innerHeight;pos[j+2]=rnd(-300,300);stiff[i]=rnd(.022,.05);wait[i]=Math.pow(R(),1.6)*.55}
  size();let lw=innerWidth;addEventListener('resize',()=>{size();if(innerWidth!==lw){lw=innerWidth;lay();order=null;target()}choose()});addEventListener('scroll',choose,{passive:true});
  const F='900 100px Archivo';
  Promise.race([document.fonts.load(F,'Manesh 30%').catch(()=>{}),new Promise(r=>setTimeout(r,1800))]).then(()=>{
    shapes.name=word('Manesh');lay();target();choose();
    const later=[['capitol',capitol],['heart',heart],['book',book],['vote',vote],['car',car],['people',people],['house',house],['bag',bag],['king',king],['posts',()=>posts(15,14,107,.135,1.25,.92)],['star',star],['posts28',()=>posts(7,4,17,.3,1.05,.88)],['bank',bank],['ball',football],['bubble',bubble],['w100',()=>word('100+',{sway:.4,fit:.88})],['y27',()=>word('2027',{sway:.4,fit:.88})],['cube',cube],['towers',towers],['bust',bust],['coins',coins],['chart',chart],['ballot',ballot],['curl',curl],['subs',subs],['w300',()=>word('300K',{sway:.4,fit:.88})],['w30',()=>word('−30%',{sway:.4,fit:.88})],['wsum',()=>word('=SUM',{sway:.4,fit:.88})],['hi',()=>word('hi',{sway:.4,fit:.66})]];
    const next=()=>{const s=later.shift();if(!s)return;shapes[s[0]]=s[1]();choose();setTimeout(next,16)};setTimeout(next,60);
    if(calm){still=()=>{if(!cur)return;soft.x=soft.y=0;step(1);const r=box0.getBoundingClientRect();if(cur.dot)dotSize=clamp(cur.dot*Math.min(r.width/2/cur.w,r.height/2/cur.h)*cur.fit,1.25,4.2);else dotSize=2;draw()};still();return}
    let last=performance.now();const loop=t=>{const k=clamp((t-last)*.06,.2,2.2);last=t;step(k);draw();requestAnimationFrame(loop)};requestAnimationFrame(loop);
  });
}else{$('#hint')&&$('#hint').remove();addEventListener('scroll',choose,{passive:true})}
}
