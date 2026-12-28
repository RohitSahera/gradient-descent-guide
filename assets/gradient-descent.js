/* Gradient Descent Guide: isolated to the shortcode wrapper. */
(()=>{
  const article=document.querySelector('.gd-article');
  if(!article)return;
  const box=article.querySelector('#heroCover');
  const canvas=article.querySelector('#coverCanvas');
  if(!box||!canvas)return;
  const ctx=canvas.getContext('2d');

  let W=1000,H=562,dpr=1;
  let pointerX=0,pointerY=0,targetPX=0,targetPY=0;
  let time=0;

  // Anisotropic quadratic bowl L(x, y) = 0.55*x^2 + 1.15*y^2
  const lossFn=(x,y)=>0.55*x*x+1.15*y*y;
  const gradFn=(x,y)=>[1.10*x,2.30*y];

  // Probe trajectories gliding along continuous gradient flow
  const probes=[
    {x:-1.55,y:-0.88,sx:-1.55,sy:-0.88,speed:0.42,color:'#e88a3d',glow:'rgba(232,138,61,0.24)',trail:[],pause:0,phase:0},
    {x:1.48,y:-0.95,sx:1.48,sy:-0.95,speed:0.36,color:'#087f86',glow:'rgba(8,127,134,0.22)',trail:[],pause:0.8,phase:2.1},
    {x:-1.18,y:1.05,sx:-1.18,sy:1.05,speed:0.39,color:'#329a54',glow:'rgba(50,154,84,0.20)',trail:[],pause:1.6,phase:4.2}
  ];

  // Subtle sunlit ambient motes
  const motes=Array.from({length:22},(_,i)=>({
    u:(i*0.37)%1,
    v:(i*0.61)%1,
    r:1.2+(i%3)*0.8,
    drift:0.15+(i%5)*0.05,
    phase:i*1.3
  }));

  function resize(){
    const rect=box.getBoundingClientRect();
    dpr=Math.min(window.devicePixelRatio||1,2);
    W=Math.max(1,rect.width);
    H=Math.max(1,rect.height);
    canvas.width=Math.round(W*dpr);
    canvas.height=Math.round(H*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
  }

  // Isometric projection of 3D loss bowl into the sunlit lower-right stage
  function project(x,y,z){
    const cx=W*0.58+pointerX*12;
    const cy=H*0.80+pointerY*8;
    const scale=Math.min(W,H)*0.21;
    const isoX=(x-y)*0.84;
    const isoY=(x+y)*0.44-z*0.58;
    return [cx+isoX*scale,cy+isoY*scale];
  }

  function respawnProbe(p,customX,customY){
    if(customX!==undefined){
      p.sx=customX;p.sy=customY;
    }else{
      const ang=Math.random()*Math.PI*2;
      const rad=1.35+Math.random()*0.35;
      p.sx=Math.cos(ang)*rad;
      p.sy=Math.sin(ang)*(rad*0.78);
    }
    p.x=p.sx;
    p.y=p.sy;
    p.trail=[];
    p.pause=0;
  }

  function update(dt){
    time+=dt;
    pointerX+=(targetPX-pointerX)*0.06;
    pointerY+=(targetPY-pointerY)*0.06;

    probes.forEach(p=>{
      if(p.pause>0){
        p.pause-=dt;
        if(p.pause<=0)respawnProbe(p);
        return;
      }
      const [gx,gy]=gradFn(p.x,p.y);
      const dist=Math.hypot(p.x,p.y);
      // Smooth normalized + proportional descent so motion stays graceful all the way to the minimum
      const stepFactor=p.speed*dt*(0.55+0.65*Math.min(1.4,dist));
      p.x-=gx*stepFactor;
      p.y-=gy*stepFactor;

      const z=lossFn(p.x,p.y);
      const [sx,sy]=project(p.x,p.y,z);
      p.trail.push({x:sx,y:sy});
      if(p.trail.length>46)p.trail.shift();

      if(dist<0.045){
        p.pause=1.35;
      }
    });
  }

  function draw(){
    ctx.clearRect(0,0,W,H);

    // 1. Soft Sunlit Alabaster-to-Mist Sky Backdrop
    const bg=ctx.createLinearGradient(0,0,W,H);
    bg.addColorStop(0,'#ffffff');
    bg.addColorStop(0.55,'#f5fafc');
    bg.addColorStop(1,'#e7f3f6');
    ctx.fillStyle=bg;
    ctx.fillRect(0,0,W,H);

    // Warm sunlit halo behind the valley minimum
    const [minX,minY]=project(0,0,0);
    const sun=ctx.createRadialGradient(minX,minY-20,8,minX,minY-20,Math.max(W,H)*0.48);
    sun.addColorStop(0,'rgba(230,185,79,0.16)');
    sun.addColorStop(0.45,'rgba(8,127,134,0.07)');
    sun.addColorStop(1,'rgba(255,255,255,0)');
    ctx.fillStyle=sun;
    ctx.fillRect(0,0,W,H);

    // 2. Subtle Architectural Coordinate Grid
    ctx.strokeStyle='rgba(207,227,235,0.45)';
    ctx.lineWidth=1;
    const gridStep=Math.max(48,W/16);
    for(let gx=gridStep;gx<W;gx+=gridStep){
      ctx.beginPath();ctx.moveTo(gx,0);ctx.lineTo(gx,H);ctx.stroke();
    }
    for(let gy=gridStep;gy<H;gy+=gridStep){
      ctx.beginPath();ctx.moveTo(0,gy);ctx.lineTo(W,gy);ctx.stroke();
    }

    // 3. 3D Isometric Topographic Bowl Wireframe & Translucent Fill
    const gridN=18;
    const span=1.75;
    for(let j=-gridN;j<=gridN;j+=2){
      ctx.beginPath();
      for(let i=-gridN;i<=gridN;i++){
        const x=(i/gridN)*span;
        const y=(j/gridN)*span;
        const z=lossFn(x,y);
        const [px,py]=project(x,y,z);
        i===-gridN?ctx.moveTo(px,py):ctx.lineTo(px,py);
      }
      const edgeFade=1-Math.abs(j/gridN)*0.55;
      ctx.strokeStyle=`rgba(141,186,198,${(0.24*edgeFade).toFixed(3)})`;
      ctx.lineWidth=1;
      ctx.stroke();
    }
    for(let i=-gridN;i<=gridN;i+=2){
      ctx.beginPath();
      for(let j=-gridN;j<=gridN;j++){
        const x=(i/gridN)*span;
        const y=(j/gridN)*span;
        const z=lossFn(x,y);
        const [px,py]=project(x,y,z);
        j===-gridN?ctx.moveTo(px,py):ctx.lineTo(px,py);
      }
      const edgeFade=1-Math.abs(i/gridN)*0.55;
      ctx.strokeStyle=`rgba(141,186,198,${(0.20*edgeFade).toFixed(3)})`;
      ctx.lineWidth=1;
      ctx.stroke();
    }

    // 4. Concentric Topographic Contour Ellipses Along the Bowl
    const levels=[0.18,0.48,0.92,1.50,2.20];
    levels.forEach((lv,idx)=>{
      ctx.beginPath();
      const segs=72;
      for(let s=0;s<=segs;s++){
        const a=(s/segs)*Math.PI*2;
        const x=Math.sqrt(lv/0.55)*Math.cos(a);
        const y=Math.sqrt(lv/1.15)*Math.sin(a);
        const [px,py]=project(x,y,lv);
        s===0?ctx.moveTo(px,py):ctx.lineTo(px,py);
      }
      ctx.closePath();
      ctx.strokeStyle=idx===0?'rgba(50,154,84,0.42)':`rgba(8,127,134,${(0.26-idx*0.03).toFixed(3)})`;
      ctx.lineWidth=idx===0?1.6:1.15;
      ctx.stroke();
    });

    // 5. Minimum Beacon & Expanding Soft Ripples
    for(let r=0;r<2;r++){
      const cycle=((time*0.42+r*0.5)%1);
      const rad=6+cycle*34;
      const alpha=(1-cycle)*0.55;
      ctx.beginPath();
      ctx.ellipse(minX,minY,rad,rad*0.52,0,0,Math.PI*2);
      ctx.strokeStyle=`rgba(50,154,84,${alpha.toFixed(3)})`;
      ctx.lineWidth=1.6;
      ctx.stroke();
    }
    ctx.fillStyle='#329a54';
    ctx.beginPath();ctx.arc(minX,minY,5.5,0,Math.PI*2);ctx.fill();
    ctx.strokeStyle='#ffffff';ctx.lineWidth=2;ctx.stroke();

    // Minimalist Minimum Label
    ctx.fillStyle='#07636d';
    ctx.font='600 11px Inter,system-ui,sans-serif';
    ctx.textAlign='center';
    ctx.fillText('GLOBAL MINIMUM',minX,minY+22);

    // 6. Floating Ambient Light Motes
    motes.forEach(m=>{
      const mx=((m.u+time*0.012*m.drift)%1)*W;
      const my=m.v*H+Math.sin(time*1.2+m.phase)*8;
      const a=0.25+0.2*Math.sin(time*1.8+m.phase);
      ctx.fillStyle=`rgba(8,127,134,${a.toFixed(3)})`;
      ctx.beginPath();ctx.arc(mx,my,m.r,0,Math.PI*2);ctx.fill();
    });

    // 7. Gradient Descent Probes, Silky Trails & Live Downhill Tangent Vectors
    probes.forEach(p=>{
      const z=lossFn(p.x,p.y);
      const [sx,sy]=project(p.x,p.y,z);

      // Silky fading comet trail
      if(p.trail.length>1){
        for(let i=1;i<p.trail.length;i++){
          const t=i/p.trail.length;
          ctx.beginPath();
          ctx.moveTo(p.trail[i-1].x,p.trail[i-1].y);
          ctx.lineTo(p.trail[i].x,p.trail[i].y);
          ctx.strokeStyle=p.color;
          ctx.globalAlpha=t*0.55;
          ctx.lineWidth=1.2+t*2.4;
          ctx.lineCap='round';
          ctx.stroke();
        }
        ctx.globalAlpha=1;
      }

      // Live downhill tangent arrow (-gradient)
      const [gx,gy]=gradFn(p.x,p.y);
      const gMag=Math.hypot(gx,gy);
      if(gMag>0.08&&p.pause<=0){
        const nx=p.x-(gx/gMag)*0.26;
        const ny=p.y-(gy/gMag)*0.26;
        const nz=lossFn(nx,ny);
        const [tx,ty]=project(nx,ny,nz);
        ctx.strokeStyle=p.color;
        ctx.lineWidth=1.6;
        ctx.beginPath();ctx.moveTo(sx,sy);ctx.lineTo(tx,ty);ctx.stroke();

        const ang=Math.atan2(ty-sy,tx-sx);
        ctx.fillStyle=p.color;
        ctx.beginPath();
        ctx.moveTo(tx,ty);
        ctx.lineTo(tx-6*Math.cos(ang-0.45),ty-6*Math.sin(ang-0.45));
        ctx.lineTo(tx-6*Math.cos(ang+0.45),ty-6*Math.sin(ang+0.45));
        ctx.closePath();
        ctx.fill();
      }

      // Luminous outer halo + crisp white-rimmed orb
      const bob=Math.sin(time*3+p.phase)*1.5;
      ctx.fillStyle=p.glow;
      ctx.beginPath();ctx.arc(sx,sy+bob,13,0,Math.PI*2);ctx.fill();

      ctx.fillStyle=p.color;
      ctx.beginPath();ctx.arc(sx,sy+bob,5.8,0,Math.PI*2);ctx.fill();
      ctx.strokeStyle='#ffffff';
      ctx.lineWidth=2;
      ctx.stroke();
    });
  }

  // Subtle pointer parallax & click-to-spawn probe interaction
  box.addEventListener('pointermove',e=>{
    const r=box.getBoundingClientRect();
    targetPX=((e.clientX-r.left)/r.width-0.5)*2;
    targetPY=((e.clientY-r.top)/r.height-0.5)*2;
    if(reducedMotion)draw();
  });
  box.addEventListener('pointerleave',()=>{targetPX=0;targetPY=0;});
  box.addEventListener('pointerdown',e=>{
    const r=box.getBoundingClientRect();
    const clickX=e.clientX-r.left;
    const clickY=e.clientY-r.top;
    // Invert isometric projection approximately to drop a probe near the click
    const cx=W*0.60+pointerX*16;
    const cy=H*0.63+pointerY*10;
    const scale=Math.min(W,H)*0.36;
    const isoX=(clickX-cx)/(scale*0.84);
    const isoY=(clickY-cy)/(scale*0.44);
    const wx=Math.max(-1.6,Math.min(1.6,(isoX+isoY)*0.5));
    const wy=Math.max(-1.6,Math.min(1.6,(isoY-isoX)*0.5));
    // Recycle the probe closest to the minimum
    let target=probes[0];
    probes.forEach(p=>{if(Math.hypot(p.x,p.y)<Math.hypot(target.x,target.y))target=p;});
    respawnProbe(target,wx,wy);
    if(reducedMotion)draw();
  });

  const motionQuery=window.matchMedia('(prefers-reduced-motion: reduce)');
  let reducedMotion=motionQuery.matches;
  let inView=true;
  let running=false;
  let last=performance.now();
  function loop(now){
    if(!running)return;
    const dt=Math.min(0.05,(now-last)/1000);
    last=now;
    update(dt);
    draw();
    if(running)requestAnimationFrame(loop);
  }
  function startLoop(){
    if(running||reducedMotion||!inView||document.hidden)return;
    running=true;last=performance.now();requestAnimationFrame(loop);
  }
  function stopLoop(){running=false;}
  function applyMotionPreference(){
    reducedMotion=motionQuery.matches;
    if(reducedMotion){stopLoop();draw();}
    else startLoop();
  }
  if(motionQuery.addEventListener)motionQuery.addEventListener('change',applyMotionPreference);
  else if(motionQuery.addListener)motionQuery.addListener(applyMotionPreference);
  document.addEventListener('visibilitychange',()=>document.hidden?stopLoop():startLoop());
  if('IntersectionObserver'in window){
    const observer=new IntersectionObserver(entries=>{
      inView=entries[0].isIntersecting;
      if(inView)startLoop();else stopLoop();
    },{threshold:0.01});
    observer.observe(box);
  }
  box.addEventListener('keydown',e=>{
    if(e.key==='Enter'||e.key===' '){e.preventDefault();const p=probes[0];respawnProbe(p,0.9,-0.8);draw();}
  });
  resize();
  draw();
  if('ResizeObserver'in window)new ResizeObserver(()=>{resize();draw();}).observe(box);
  else window.addEventListener('resize',()=>{resize();draw();});
  startLoop();
})();


/* Gradient Descent Guide: isolated to the shortcode wrapper. */

(()=>{
  const article=document.querySelector('.gd-article');
  if(!article)return;
  const root=article.querySelector('#gdLab');
  if(!root)return;
  const $=id=>article.querySelector('#'+id);

  const data=[
    {hour:1,y:35},{hour:2,y:42},{hour:3,y:55},{hour:4,y:61},{hour:5,y:72}
  ];
  const xs=data.map(d=>(d.hour-3)/2);
  const ys=data.map(d=>d.y);
  const mean=a=>a.reduce((s,v)=>s+v,0)/a.length;
  const n=data.length;
  const xMean=mean(xs);
  const yMean=mean(ys);
  const optM=mean(xs.map((x,i)=>(x-xMean)*(ys[i]-yMean)))/mean(xs.map(x=>(x-xMean)**2));
  const optB=yMean-optM*xMean;
  const minLoss=mean(xs.map((x,i)=>(optB+optM*x-ys[i])**2))/2;

  let b=20,m=5,lr=.20,steps=0,timer=null,history=[{step:0,b,m,loss:lossAt(20,5)}];
  let dragging=false;
  const clamp=(v,a,z)=>Math.max(a,Math.min(z,v));
  function lossAt(bb,mm){
    return mean(xs.map((x,i)=>(bb+mm*x-ys[i])**2))/2;
  }
  function gradients(bb,mm){
    const errors=xs.map((x,i)=>bb+mm*x-ys[i]);
    return {db:mean(errors),dm:mean(errors.map((e,i)=>e*xs[i]))};
  }
  function fmt(v,d=2){return Number(v).toFixed(d).replace('-', '−');}

  function setupCanvas(id){
    const canvas=$(id),r=canvas.getBoundingClientRect();
    const dpr=Math.min(window.devicePixelRatio||1,2);
    const width=Math.max(1,r.width),height=Math.max(1,r.height);
    canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
    const ctx=canvas.getContext('2d');
    ctx.setTransform(dpr,0,0,dpr,0,0);
    return {ctx,width,height};
  }
  function arrow(ctx,x1,y1,x2,y2,color,width=2){
    const a=Math.atan2(y2-y1,x2-x1);
    ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();
    const len=8;
    ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(x2,y2);
    ctx.lineTo(x2-len*Math.cos(a-.48),y2-len*Math.sin(a-.48));
    ctx.lineTo(x2-len*Math.cos(a+.48),y2-len*Math.sin(a+.48));ctx.closePath();ctx.fill();
  }

  function valleyMargins(w){
    if(w<380)return {L:42,R:12,T:20,B:42};
    return {L:58,R:22,T:24,B:48};
  }
  function drawValley(){
    const {ctx:c,width:w,height:h}=setupCanvas('valley');
    c.clearRect(0,0,w,h);c.fillStyle='#fbfdfe';c.fillRect(0,0,w,h);
    const {L,R,T,B}=valleyMargins(w);
    const bMin=10,bMax=62,mMin=-2,mMax=32;
    const X=bb=>L+(bb-bMin)/(bMax-bMin)*(w-L-R);
    const Y=mm=>T+(mMax-mm)/(mMax-mMin)*(h-T-B);

    c.strokeStyle='#e5eef2';c.lineWidth=1;
    for(let v=20;v<=60;v+=10){c.beginPath();c.moveTo(X(v),T);c.lineTo(X(v),h-B);c.stroke();}
    for(let v=0;v<=30;v+=5){c.beginPath();c.moveTo(L,Y(v));c.lineTo(w-R,Y(v));c.stroke();}

    // Exact contours of this dataset's loss: L = Lmin + 0.5(db)^2 + 0.25(dm)^2.
    const levels=[2,5,10,20,40,80,160,320,600,900];
    levels.forEach((lev,i)=>{
      const delta=lev-minLoss;if(delta<=0)return;
      const rb=Math.sqrt(2*delta),rm=Math.sqrt(4*delta);
      c.beginPath();
      for(let k=0;k<=180;k++){
        const a=k/180*Math.PI*2;
        const px=X(optB+rb*Math.cos(a)),py=Y(optM+rm*Math.sin(a));
        if(k===0)c.moveTo(px,py);else c.lineTo(px,py);
      }
      c.strokeStyle=i<4?'rgba(8,127,134,.38)':'rgba(8,127,134,.20)';
      c.lineWidth=i<4?1.5:1;c.stroke();
    });

    // Exact minimum.
    c.fillStyle='#329a54';c.beginPath();c.arc(X(optB),Y(optM),5,0,Math.PI*2);c.fill();
    c.strokeStyle='#fff';c.lineWidth=2;c.stroke();
    c.fillStyle='#2a7b45';c.font='600 10px system-ui';c.textAlign='center';
    c.fillText('MINIMUM',X(optB),Y(optM)-12);

    // Actual path taken by batch gradient descent.
    if(history.length>1){
      c.strokeStyle='#e88a3d';c.lineWidth=2.5;c.beginPath();
      history.forEach((p,i)=>{if(i===0)c.moveTo(X(p.b),Y(p.m));else c.lineTo(X(p.b),Y(p.m));});
      c.stroke();
      history.slice(0,-1).forEach(p=>{c.fillStyle='#e88a3d';c.beginPath();c.arc(X(p.b),Y(p.m),3,0,Math.PI*2);c.fill();});
    }

    // Current point and negative-gradient direction (normalised for legibility).
    const gx=gradients(b,m),norm=Math.hypot(gx.db,gx.dm);
    const px=X(b),py=Y(m);
    if(norm>1e-8){
      const dx=(-gx.db/norm)*42,dy=(gx.dm/norm)*42;
      arrow(c,px,py,clamp(px+dx,L+5,w-R-5),clamp(py+dy,T+5,h-B-5),'#087f86',2.5);
    }
    c.fillStyle='#e88a3d';c.beginPath();c.arc(px,py,7,0,Math.PI*2);c.fill();
    c.strokeStyle='#fff';c.lineWidth=2.5;c.stroke();

    c.strokeStyle='#8da5b3';c.lineWidth=1;c.beginPath();c.moveTo(L,T);c.lineTo(L,h-B);c.lineTo(w-R,h-B);c.stroke();
    const compact=w<380;
    c.fillStyle='#36546a';c.font=compact?'10px system-ui':'11px system-ui';c.textAlign='center';
    for(let v=10;v<=60;v+=10)c.fillText(String(v),X(v),h-(compact?24:29));
    c.textAlign='right';for(let v=0;v<=30;v+=5)c.fillText(String(v),L-(compact?6:9),Y(v)+3);
    c.textAlign='center';c.fillText(compact?'Baseline b →':'Baseline b (score at 3 hours) →',(L+w-R)/2,h-8);
    c.save();c.translate(compact?11:13,(T+h-B)/2);c.rotate(-Math.PI/2);c.fillText(compact?'Slope m →':'Slope m (change per 2 hours) →',0,0);c.restore();
  }

  function drawFit(){
    const {ctx:c,width:w,height:h}=setupCanvas('fit');
    c.clearRect(0,0,w,h);c.fillStyle='#fbfdfe';c.fillRect(0,0,w,h);
    const L=48,R=20,T=22,B=46;
    const X=hour=>L+(hour-1)/4*(w-L-R);
    const Y=score=>T+(85-score)/85*(h-T-B);

    c.strokeStyle='#e5eef2';c.lineWidth=1;
    for(let score=0;score<=80;score+=20){
      c.beginPath();c.moveTo(L,Y(score));c.lineTo(w-R,Y(score));c.stroke();
      c.fillStyle='#718899';c.font='10px system-ui';c.textAlign='right';c.fillText(String(score),L-8,Y(score)+3);
    }
    c.strokeStyle='#8da5b3';c.beginPath();c.moveTo(L,T);c.lineTo(L,h-B);c.lineTo(w-R,h-B);c.stroke();
    for(let hour=1;hour<=5;hour++){
      c.fillStyle='#718899';c.font='10px system-ui';c.textAlign='center';c.fillText(String(hour),X(hour),h-25);
    }

    data.forEach(d=>{
      const pred=b+m*((d.hour-3)/2);
      c.strokeStyle='#e8b46c';c.lineWidth=1.5;c.setLineDash([4,3]);
      c.beginPath();c.moveTo(X(d.hour),Y(d.y));c.lineTo(X(d.hour),Y(pred));c.stroke();c.setLineDash([]);
    });
    c.strokeStyle='#e88a3d';c.lineWidth=3;c.beginPath();
    c.moveTo(X(1),Y(b-m));c.lineTo(X(5),Y(b+m));c.stroke();

    data.forEach(d=>{
      c.fillStyle='#087f86';c.beginPath();c.arc(X(d.hour),Y(d.y),5.5,0,Math.PI*2);c.fill();
      c.strokeStyle='#fff';c.lineWidth=1.5;c.stroke();
    });
    c.fillStyle='#36546a';c.font='11px system-ui';c.textAlign='left';c.fillText('Score',10,15);
    c.textAlign='right';c.fillText('Study hours →',w-10,h-8);
  }

  function renderHistory(){
    const body=$('historyBody');
    body.innerHTML=history.slice(-7).map(p=>`<tr><td>${p.step}</td><td>${fmt(p.b,3)}</td><td>${fmt(p.m,3)}</td><td>${fmt(p.loss,3)}</td></tr>`).join('');
  }
  function syncUI(){
    const g=gradients(b,m),loss=lossAt(b,m);
    $('lrRange').value=lr;
    $('lrOut').textContent=lrLabel(lr);
    $('stepPill').textContent=`Step ${steps}`;
    $('bReadout').textContent=fmt(b);
    $('mReadout').textContent=fmt(m);
    $('gradReadout').textContent=`${fmt(g.db)}, ${fmt(g.dm)}`;
    $('lossBadge').textContent=fmt(loss);
    $('paramReadout').textContent=`b = ${fmt(b)} · m = ${fmt(m)}`;
    drawValley();drawFit();renderHistory();
  }
  function lrLabel(v){
    if(v<.1)return `${v.toFixed(2)} · slow`;
    if(v<.8)return `${v.toFixed(2)} · steady`;
    if(v<1.5)return `${v.toFixed(2)} · fast`;
    if(v<2)return `${v.toFixed(2)} · oscillating`;
    return `${v.toFixed(2)} · unstable`;
  }
  function stopAuto(){
    if(timer){clearInterval(timer);timer=null;}
    $('runBtn').textContent='Auto-run';
  }
  function reset(bb=20,mm=5,message='Reset to b = 20 and m = 5. Both gradients are calculated from all five observations.'){
    stopAuto();b=bb;m=mm;steps=0;history=[{step:0,b,m,loss:lossAt(b,m)}];
    $('message').textContent=message;syncUI();
  }
  function takeStep(){
    const oldLoss=lossAt(b,m),g=gradients(b,m);
    // Simultaneous batch update: both gradients use the same old b and m.
    const nextB=b-lr*g.db,nextM=m-lr*g.dm;
    const nextLoss=lossAt(nextB,nextM);
    steps++;
    if(!Number.isFinite(nextLoss)||Math.abs(nextB)>1e5||Math.abs(nextM)>1e5){
      stopAuto();
      $('message').textContent='The parameters have diverged. The learning rate is too large for this loss surface. Lower it and reset.';
      return;
    }
    b=nextB;m=nextM;
    history.push({step:steps,b,m,loss:nextLoss});
    if(history.length>100)history.shift();

    const nextGrad=gradients(b,m);
    if(nextLoss>oldLoss+1e-8){
      stopAuto();
      $('message').textContent=`The loss increased from ${fmt(oldLoss)} to ${fmt(nextLoss)}. This step size is unstable here. Lower the learning rate and reset.`;
    }else if(Math.hypot(nextGrad.db,nextGrad.dm)<.01){
      stopAuto();
      $('message').textContent=`Converged after ${steps} updates. The gradient is now close to zero; the parameters are near the minimum-loss line.`;
    }else if(lr>1){
      $('message').textContent=`Step ${steps}: the update crossed the minimum in at least one parameter direction, but the loss fell from ${fmt(oldLoss)} to ${fmt(nextLoss)}. This is oscillation while still converging.`;
    }else{
      $('message').textContent=`Step ${steps}: loss fell from ${fmt(oldLoss)} to ${fmt(nextLoss)}. New gradients: db = ${fmt(nextGrad.db)}, dm = ${fmt(nextGrad.dm)}. The next update will use these new values.`;
    }
    syncUI();
  }

  $('lrRange').addEventListener('input',e=>{lr=parseFloat(e.target.value);syncUI();});
  $('stepBtn').addEventListener('click',()=>{stopAuto();takeStep();});
  $('runBtn').addEventListener('click',()=>{
    if(timer){stopAuto();return;}
    if(Math.hypot(gradients(b,m).db,gradients(b,m).dm)<.01)reset();
    $('runBtn').textContent='Pause';
    timer=setInterval(()=>{
      takeStep();
      if(steps>=250)stopAuto();
    },240);
  });
  $('resetBtn').addEventListener('click',()=>reset());

  const canvas=$('valley');
  function placeFromPointer(e){
    const r=canvas.getBoundingClientRect();
    const {L,R,T,B}=valleyMargins(r.width);
    const bMin=10,bMax=62,mMin=-2,mMax=32;
    const bb=bMin+clamp((e.clientX-r.left-L)/(r.width-L-R),0,1)*(bMax-bMin);
    const mm=mMax-clamp((e.clientY-r.top-T)/(r.height-T-B),0,1)*(mMax-mMin);
    reset(bb,mm,`New starting point: b = ${fmt(bb)} and m = ${fmt(mm)}. The line and loss are recalculated from the five observations.`);
  }
  canvas.addEventListener('pointerdown',e=>{stopAuto();dragging=true;canvas.setPointerCapture(e.pointerId);placeFromPointer(e);});
  canvas.addEventListener('pointermove',e=>{if(dragging)placeFromPointer(e);});
  canvas.addEventListener('pointerup',()=>dragging=false);
  canvas.addEventListener('pointercancel',()=>dragging=false);

  syncUI();
  if('ResizeObserver'in window)new ResizeObserver(()=>syncUI()).observe(root);
  else window.addEventListener('resize',syncUI);
})();