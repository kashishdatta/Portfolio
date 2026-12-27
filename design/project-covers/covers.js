/* Project cover art. Each function draws one 1600x1000 cover on a 2D canvas. */
const W = 1600, H = 1000, TAU = Math.PI * 2;
const C = { ink:'#140d24', plum:'#2a1746', grape:'#4a2780', violet:'#a45cf0', orchid:'#d9b3ff', pale:'#f3e8ff',
  coral:'#ff6b4f', amber:'#ffb454', teal:'#58d6c0', leaf:'#2f8f83' };
const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s);
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const lerp = (a,b,t) => a+(b-a)*t, clamp = (v,a=0,b=1) => Math.max(a,Math.min(b,v));
const smooth = (a,b,v) => { const t = clamp((v-a)/(b-a)); return t*t*(3-2*t); };
const lin = (g,x0,y0,x1,y1,...s) => { const l=g.createLinearGradient(x0,y0,x1,y1); s.forEach((c,i)=>l.addColorStop(i/(s.length-1),c)); return l; };
const rad = (g,x,y,r,...s) => { const l=g.createRadialGradient(x,y,0,x,y,r); s.forEach((c,i)=>l.addColorStop(i/(s.length-1),c)); return l; };
const fill = (g,c) => { g.fillStyle=c; g.fillRect(0,0,W,H); };
const rr = (g,x,y,w,h,r) => { g.beginPath(); g.roundRect(x,y,w,h,r); };
const disc = (g,x,y,r,c) => { g.beginPath(); g.arc(x,y,r,0,TAU); g.fillStyle=c; g.fill(); };
const P = (g,d,c) => { g.fillStyle=c; g.fill(new Path2D(d)); };
const S = (g,d,c,w) => { g.strokeStyle=c; g.lineWidth=w; g.lineCap='round'; g.lineJoin='round'; g.stroke(new Path2D(d)); };
const layer = () => { const c=document.createElement('canvas'); c.width=W; c.height=H; return c; };
function grain(g, amt=13) { const d=g.getImageData(0,0,W,H), r=rng(9); for(let i=0;i<d.data.length;i+=4){const n=(r()-.5)*amt; d.data[i]+=n; d.data[i+1]+=n; d.data[i+2]+=n;} g.putImageData(d,0,0); }

/* A flower pulled sideways, with its swing left behind as exposures. */
function physdreamer(g) {
  fill(g, lin(g,0,0,W,H,'#5b2f9c','#2c1650'));
  g.fillStyle='#21103d'; g.fillRect(0,820,W,180);
  const X=700, Y=690;
  const plant = (bend, a, solid) => {
    g.save(); g.globalAlpha=a;
    const tx=X+bend, ty=290+Math.abs(bend)*.2, cx=X-bend*.08, cy=430;
    S(g,`M${X} ${Y} Q${cx} ${cy} ${tx} ${ty}`, solid?'#4fb8a4':C.orchid, solid?17:9);
    const at=t=>[(1-t)**2*X+2*t*(1-t)*cx+t*t*tx,(1-t)**2*Y+2*t*(1-t)*cy+t*t*ty];
    if(solid) for(const [t,s,rot] of [[.3,-1,-.5],[.48,1,.1]]) { const [x,y]=at(t); g.save(); g.translate(x,y); g.rotate(rot); g.scale(s,1);
      P(g,'M0 0C40 -70 130 -85 190 -40C140 10 60 25 0 0Z',C.leaf); P(g,'M0 0C60 -30 120 -45 190 -40C140 10 60 25 0 0Z','#3fae9c'); g.restore(); }
    g.translate(tx,ty); g.rotate(Math.atan2(tx-cx,cy-ty));
    const cols = solid ? ['#c93a3c','#ec5145',C.coral,'#ff8d66',C.amber] : [C.orchid];
    cols.forEach((c,k)=>{ const R=[136,112,86,58,30][k], n=[13,11,9,7,5][k];
      g.beginPath(); for(let i=0;i<=360;i++){ const th=i/360*TAU+k*.4, q=R*(1+.13*Math.abs(Math.sin(th*n/2))-.06+.025*Math.sin(th*n*4)); g.lineTo(Math.cos(th)*q,Math.sin(th)*q*.86-22); } g.fillStyle=c; g.fill(); });
    g.restore();
  };
  [[-400,.13],[-150,.22],[100,.34]].forEach(([b,a])=>plant(b,a,false));
  plant(345,1,true);
  g.save(); g.globalAlpha=.35; g.beginPath(); g.ellipse(X+70,872,300,30,0,0,TAU); g.fillStyle='#0c0618'; g.fill(); g.restore();
  P(g,`M${X-140} 690H${X+140}L${X+104} 875Q${X+100} 890 ${X+84} 890H${X-84}Q${X-100} 890 ${X-104} 875Z`, lin(g,X-140,0,X+140,0,'#ffcb85','#e98948'));
  P(g,`M${X-137} 706H${X+137}L${X+132} 736H${X-132}Z`,'rgba(110,40,30,.32)');
  rr(g,X-160,660,320,52,12); g.fillStyle=lin(g,X-160,0,X+160,0,'#ffdca6','#f39c58'); g.fill();
  S(g,'M1205 330C1275 320 1330 322 1392 338',C.pale,12); S(g,'M1352 292L1396 339L1342 374',C.pale,12);
}

/* A portrait resolving out of noise, sampled as dots. */
function gan(g) {
  const L=layer(), f=L.getContext('2d');
  fill(f, lin(f,0,0,W,0,'#3b1d6b','#5a2ca0'));
  const ox=250; f.translate(ox,0);
  P(f,'M560 420C530 170 720 60 880 90C1080 100 1160 270 1120 470C1100 600 1180 720 1150 860L1000 1000H640C560 850 600 650 560 420Z','#1a0d30');
  P(f,'M500 1000C520 860 640 820 740 790L960 790C1060 820 1190 860 1220 1000Z',C.coral);
  P(f,'M750 640H930V800C930 850 880 880 840 880C800 880 750 850 750 800Z','#d98a62');
  P(f,'M665 380C665 230 740 190 840 190C950 190 1012 250 1012 390C1012 560 940 700 838 700C735 700 665 550 665 380Z','#ffc79a');
  P(f,'M838 190C950 190 1012 250 1012 390C1012 560 940 700 838 700C905 640 935 520 925 400C920 300 890 230 838 190Z','#eda273');
  P(f,'M640 430C640 260 740 170 860 165C980 170 1040 270 1035 440C1010 350 960 290 900 262C820 330 720 340 640 430Z','#1a0d30');
  S(f,'M712 402Q748 380 784 398','#3a1838',12); S(f,'M886 398Q922 380 958 402','#3a1838',12);
  for(const x of [750,922]) { P(f,`M${x-36} 445Q${x} 412 ${x+36} 445Q${x} 468 ${x-36} 445Z`,C.pale); disc(f,x,441,16,'#2a1436'); }
  S(f,'M842 440C834 490 822 520 826 535Q840 550 860 540','#c9744f',9);
  P(f,'M780 598Q812 580 838 592Q866 580 898 598Q840 650 780 598Z','#d6453f');
  const d=f.getImageData(0,0,W,H).data, r=rng(4), s=17;
  fill(g,'#1c1033');
  for(let y=s/2;y<H;y+=s) for(let x=s/2;x<W;x+=s) {
    const i=((y|0)*W+(x|0))*4, n=1-smooth(330,1010,x+(r()-.5)*240), v=r();
    const noise=v<.3?[164,92,240]:v<.5?[255,107,79]:v<.66?[255,199,154]:v<.8?[88,214,192]:[60,30,105];
    const m=r()<n?1:n*.25, c=[0,1,2].map(k=>lerp(d[i+k],noise[k],m)|0);
    const rad_=lerp(s*.56,s*(.12+r()*.4),n), j=n*13;
    disc(g,x+(r()-.5)*j,y+(r()-.5)*j,rad_,`rgb(${c})`);
  }
}

/* One neighbourhood: aerial view on the left, its generated map on the right. */
function sat(g) {
  const split=800;
  const city=(sat)=>{ const L=layer(), q=L.getContext('2d'), r=rng(21);
    fill(q,sat?'#38452f':'#efe6f7'); q.save(); q.translate(800,500); q.rotate(-.2); q.translate(-1100,-800);
    const bw=250,bh=180;
    for(let j=0;j<10;j++) for(let i=0;i<10;i++) { const x=i*bw,y=j*bh, park=(i===3&&j===4)||(i===5&&(j===3||j===4))||(i===7&&j===6);
      q.fillStyle=park?(sat?'#2f5a37':'#a9dfc4'):(sat?(r()<.5?'#5d6047':'#6a634d'):'#f8f3fc'); q.fillRect(x+16,y+16,bw-32,bh-32);
      if(park){ for(let k=0;k<46;k++){ const a=x+30+r()*(bw-60),b=y+30+r()*(bh-60),z=9+r()*13; if(sat){ disc(q,a+6,b+7,z,'rgba(8,16,12,.5)'); disc(q,a,b,z,['#3f7a45','#4c8a4a','#2f6a40'][k%3]); disc(q,a-z*.25,b-z*.3,z*.45,'rgba(190,220,120,.25)'); } } continue; }
      for(let b=0;b<2;b++) for(let a=0;a<4;a++) { const w=36+r()*12,h=46+r()*16, px=x+24+a*52,py=y+24+b*70,k=r(),t=r(),u=r();
        if(k<.1) { if(sat) disc(q,px+22,py+26,17,'#4c8a4a'); continue; }
        if(sat){ q.fillStyle='rgba(10,8,20,.55)'; q.fillRect(px+9,py+10,w,h); q.fillStyle=['#c9bfae','#a9543f','#8b8d96','#ddd3c2','#74635a'][t*5|0]; q.fillRect(px,py,w,h); q.fillStyle='rgba(255,255,255,.17)'; q.fillRect(px,py,w/2,h); if(u<.4){q.fillStyle='rgba(30,30,40,.5)';q.fillRect(px+w*.55,py+8,10,10);} }
        else { q.fillStyle='#ddcdec'; q.fillRect(px,py,w,h); } } }
    const line=(d,w,c)=>S(q,d,c,w);
    const river='M-100 1330C500 1130 700 1330 1150 1130S1800 1100 2500 850';
    line(river,112,sat?'#25485a':'#8fc9ee'); if(sat) line(river,64,'#2d596c');
    const ave='M1000 -200V2000', hwy='M-200 340C500 430 900 800 1300 850S1900 1080 2500 1500';
    line(ave,46,sat?'#77757a':'#ffffff');
    line(hwy,66,sat?'#4b4a52':'#e58a2e'); line(hwy,54,sat?'#6d6b73':C.amber); if(sat){ q.setLineDash([22,20]); line(hwy,3,'#e9e2c9'); q.setLineDash([]); }
    if(sat) for(let k=0;k<70;k++){ q.fillStyle=['#fff','#d8453b','#22252f','#88a4c4'][k%4]; const v=r()<.5; if(v){ q.fillRect(((r()*9|0)+1)*bw+(k%2?-10:3),r()*1700,7,14);} else q.fillRect(r()*2300,((r()*9|0)+1)*bh+(k%2?-10:3),14,7); }
    q.restore(); return L; };
  g.drawImage(city(true),0,0); g.fillStyle='rgba(50,20,90,.16)'; g.fillRect(0,0,split,H);
  g.save(); g.beginPath(); g.rect(split,0,W,H); g.clip(); g.drawImage(city(false),0,0); g.restore();
  g.fillStyle=C.violet; g.fillRect(split-6,0,12,H); disc(g,split,500,50,C.violet);
  S(g,'M785 480L765 500L785 520M815 480L835 500L815 520',C.pale,8);
}

/* The clip the detector runs on: a person and a dog. */
function detect(g) {
  fill(g, lin(g,0,0,0,H,'#ff8a5c','#ffc27a')); disc(g,1110,400,215,'#ffe0a3');
  P(g,'M0 610C260 480 470 560 720 570S1230 450 1600 580V1000H0Z','#c9558a');
  P(g,'M0 700C340 610 620 690 900 670S1380 610 1600 690V1000H0Z','#7a3594');
  g.fillStyle='#35195c'; g.fillRect(0,815,W,185);
  g.fillStyle='rgba(20,8,40,.45)'; for(const [x,w] of [[560,170],[1060,220]]){ g.beginPath(); g.ellipse(x,868,w,15,0,0,TAU); g.fill(); }
  // person
  S(g,'M548 545L478 700L428 838','#1e1036',58); S(g,'M428 846L466 852','#ffb454',34);
  S(g,'M572 545L630 690L640 838','#2c1850',60); S(g,'M642 846L686 850','#ffb454',34);
  S(g,'M530 345L468 440L492 528','#3e9c92',44); disc(g,494,538,21,'#8f4f3b');
  P(g,'M500 325Q505 278 560 276Q622 278 632 330L628 575H492Z',C.teal); P(g,'M585 278Q624 284 632 330L628 575H578Z','#43b8a6');
  P(g,'M540 230H588V292Q564 312 540 292Z','#8f4f3b'); disc(g,572,196,55,'#a9614a');
  P(g,'M510 212C492 130 560 112 600 126C642 134 640 168 626 180C592 170 572 180 562 206C552 236 530 250 510 212Z','#1e1036');
  S(g,'M600 345L672 440L748 462','#4fcab6',44); disc(g,758,464,21,'#a9614a');
  // dog
  const D='#fff0dc', E='#d9b8a4';
  S(g,'M968 690L940 765L962 846',E,32); S(g,'M1130 690L1170 765L1150 846',E,32);
  S(g,'M935 620Q868 590 868 515',D,25);
  P(g,'M915 640C915 585 980 582 1040 590C1100 596 1130 560 1180 540L1232 610C1215 700 1170 730 1110 722C1050 712 1010 720 975 732C930 732 915 690 915 640Z',D);
  S(g,'M945 690L908 770L925 846',D,36); S(g,'M1165 680L1185 770L1185 846',D,36);
  P(g,'M1150 585C1142 500 1180 462 1232 468C1270 472 1290 498 1300 520L1350 532Q1366 548 1350 566C1322 590 1280 590 1256 592L1226 640Z',D);
  P(g,'M1192 478C1150 478 1136 540 1152 590C1184 590 1204 540 1208 492Z','#a9614a'); disc(g,1254,512,9,'#1e1036'); disc(g,1352,538,13,'#1e1036');
  S(g,'M1160 578L1226 632',C.coral,17); S(g,'M758 464Q930 640 1172 588','#7a3594',6);
  // boxes
  const box=(x,y,w,h,c,t,ink)=>{ g.strokeStyle=c; g.lineWidth=9; g.strokeRect(x,y,w,h); g.font='600 40px Inter'; const tw=g.measureText(t).width; g.fillStyle=c; g.fillRect(x-4.5,y-62,tw+44,62); g.fillStyle=ink; g.fillText(t,x+18,y-17); };
  box(385,104,412,780,C.pale,'person',C.ink); box(838,438,552,446,C.ink,'dog',C.pale);
}

/* The Sun's limb, with the X-ray flux trace a flare produces. */
function solar(g) {
  fill(g,'#120a22'); const r=rng(77); for(let i=0;i<170;i++) disc(g,r()*W,r()*H,.8+r()*1.8,`rgba(243,232,255,${.2+r()*.6})`);
  const cx=230,cy=1130,R=760;
  disc(g,cx,cy,R*1.75,rad(g,cx,cy,R*1.75,'#ff7a3c','#ff7a3c','rgba(230,70,70,.5)','rgba(150,50,160,.16)','rgba(80,30,120,0)'));
  const at=-.86, bx=cx+Math.cos(at)*R, by=cy+Math.sin(at)*R;
  g.save(); g.translate(bx,by); g.rotate(at+Math.PI/2);
  const f=rng(3); for(let i=0;i<20;i++){ const a=-34-f()*66,b=34+f()*66,h=120+f()*250,k=(f()-.35)*110; g.globalAlpha=.45+f()*.5; S(g,`M${a} 40C${a*1.5+k} ${-h} ${b*1.5+k} ${-h} ${b} 40`,['#fff1c4',C.amber,'#ff8b45',C.coral][i%4],3+f()*6); }
  g.restore();
  disc(g,cx,cy,R,rad(g,cx,cy,R,'#ffd98a','#ffc060','#ff9a42','#f2552f'));
  g.save(); g.beginPath(); g.arc(cx,cy,R,0,TAU); g.clip();
  for(let i=0;i<1500;i++){ const a=-Math.PI/2+(r()-.5)*2.6,q=R*Math.sqrt(r()),x=cx+Math.cos(a)*q,y=cy+Math.sin(a)*q; g.save(); g.translate(x,y); g.rotate(a+1.57+(r()-.5)); g.beginPath(); g.ellipse(0,0,10+r()*30,3+r()*7,0,0,TAU); g.fillStyle=r()<.5?'rgba(255,240,180,.16)':'rgba(214,60,30,.15)'; g.fill(); g.restore(); }
  disc(g,bx-60,by+75,120,rad(g,bx-60,by+75,120,'rgba(255,250,220,.95)','rgba(255,235,170,.4)','rgba(255,220,140,0)')); g.restore();
  // light curve: quick rise, slow decay
  const base=420, y=x=>{ let v=0; for(const [p,h,d] of [[1120,285,95],[1350,115,55],[1490,50,30]]) v+= x<p ? h*Math.exp(-(((x-p)/14)**2)) : h*Math.exp(-(x-p)/d); return base-v+(Math.sin(x*.7)+Math.sin(x*1.9))*2.5; };
  g.beginPath(); for(let x=930;x<=1600;x+=2) g.lineTo(x,y(x)); g.lineTo(1600,560); g.lineTo(930,560); g.fillStyle=lin(g,0,140,0,560,'rgba(164,92,240,.5)','rgba(164,92,240,0)'); g.fill();
  g.beginPath(); for(let x=930;x<=1610;x+=2) g.lineTo(x,y(x)); g.strokeStyle=lin(g,930,0,1090,0,'rgba(217,179,255,0)',C.orchid); g.lineWidth=7; g.lineJoin='round'; g.stroke();
}

/* A highway with stations spaced along it, each covering a stretch of road. */
function evcs(g) {
  fill(g,'#1f4f55'); const r=rng(12);
  const cols=['#245c5f','#2a6a68','#1c484f','#347a70','#2f7169'];
  g.save(); g.translate(800,500); g.rotate(-.28); g.translate(-1200,-900);
  for(let y=0;y<1800;y+=0){ const h=110+r()*120; for(let x=0;x<2400;x+=0){ const w=140+r()*230; g.fillStyle=cols[r()*5|0]; g.fillRect(x,y,w-7,h-7);
      if(r()<.4){ g.strokeStyle='rgba(255,255,255,.06)'; g.lineWidth=4; for(let k=14;k<w-14;k+=16){ g.beginPath(); g.moveTo(x+k,y+8); g.lineTo(x+k,y+h-15); g.stroke(); } } x+=w; } y+=h; }
  g.restore();
  const road='M-60 860C220 900 330 720 480 590S760 420 930 540S1240 740 1380 520S1500 180 1680 130';
  const el=document.createElementNS('http://www.w3.org/2000/svg','path'); el.setAttribute('d',road); const len=el.getTotalLength();
  const st=[.12,.375,.63,.88].map(t=>el.getPointAtLength(len*t));
  st.forEach(p=>{ disc(g,p.x,p.y,212,'rgba(164,92,240,.34)'); g.beginPath(); g.arc(p.x,p.y,212,0,TAU); g.setLineDash([4,18]); g.strokeStyle=C.orchid; g.lineWidth=6; g.lineCap='round'; g.stroke(); g.setLineDash([]); });
  for(let k=0;k<330;k++){ const x=r()*W,y=r()*H; let ok=true; for(let t=0;t<=1;t+=.02){const p=el.getPointAtLength(len*t); if(Math.hypot(p.x-x,p.y-y)<82) {ok=false;break;}} if(!ok||Math.sin(x*.011)+Math.cos(y*.013)<.35) continue; const z=11+r()*13; disc(g,x+7,y+9,z,'rgba(8,20,28,.4)'); disc(g,x,y,z,'#174046'); disc(g,x-z*.25,y-z*.3,z*.6,'#3c8d7c'); }
  S(g,road,'rgba(8,10,25,.4)',100); S(g,road,'#efe2f7',88); S(g,road,'#2b1c44',76); g.setLineDash([26,26]); S(g,road,C.amber,5); g.setLineDash([]);
  [[.03,C.coral,1],[.2,C.pale,-1],[.27,C.teal,1],[.47,C.coral,-1],[.54,C.pale,1],[.72,C.amber,1],[.78,C.teal,-1],[.97,C.pale,1]].forEach(([t,c,s])=>{ const p=el.getPointAtLength(len*t),q=el.getPointAtLength(len*t+2); g.save(); g.translate(p.x,p.y); g.rotate(Math.atan2(q.y-p.y,q.x-p.x)); g.translate(0,19*s); rr(g,-25,-11,50,22,8); g.fillStyle=c; g.fill(); g.fillStyle='rgba(20,13,36,.65)'; rr(g,-13,-8,26,16,4); g.fill(); g.restore(); });
  st.forEach(p=>{ g.save(); g.translate(p.x,p.y); g.beginPath(); g.ellipse(0,0,34,13,0,0,TAU); g.fillStyle='rgba(8,5,20,.55)'; g.fill();
    P(g,'M0 0C-24 -46 -68 -74 -68 -124A68 68 0 1 1 68 -124C68 -74 24 -46 0 0Z',C.amber); disc(g,0,-124,50,C.ink); P(g,'M10 -162L-26 -116H-3L-10 -86L26 -132H3Z',C.amber); g.restore(); });
}

/* A wall of made-up posters with the spotlight on one. */
function movies(g) {
  const wall=()=>{ const L=layer(), q=L.getContext('2d'), r=rng(5); fill(q,'#2b1750'); const pw=236,ph=354,gap=36;
    const pal=[['#ff6b4f','#ffd9a0','#5a1a3e'],['#58d6c0','#f3e8ff','#12404a'],['#ffb454','#c93a5a','#3a1540'],['#8f55e6','#ffcf7d','#24104a'],['#f3e0c8','#e5533d','#2a1746'],['#3f6fd8','#ffe1a8','#141a48'],['#d94f8a','#ffd0b8','#40103c']];
    let n=0; for(let j=0;j<3;j++) for(let i=0;i<7;i++){ const x=-154+i*(pw+gap), y=-65+j*(ph+gap)-(i%2)*0, [a,b,c]=pal[(i*3+j*2)%7], hero=i===3&&j===1, k=hero?9:n++%8;
      q.fillStyle='rgba(8,3,20,.5)'; q.fillRect(x+9,y+12,pw,ph); q.save(); q.beginPath(); q.rect(x,y,pw,ph); q.clip(); q.translate(x,y); q.fillStyle=a; q.fillRect(0,0,pw,ph);
      if(k===0){ disc(q,118,130,72,b); P(q,'M0 230L70 160L130 235L180 185L236 240V354H0Z',c); }
      if(k===1){ for(let z=6;z>0;z--) disc(q,118,170,z*24,z%2?b:c); }
      if(k===2){ q.fillStyle=c; for(let z=0;z<6;z++) q.fillRect(z*42-4,120+((z*67)%110),36,300); disc(q,176,66,32,b); }
      if(k===3){ P(q,'M118 40L200 280H36Z',b); P(q,'M118 40L200 280H118Z',c); }
      if(k===4){ P(q,'M20 180Q118 60 216 180Q118 300 20 180Z',b); disc(q,118,180,50,c); disc(q,136,162,13,b); }
      if(k===5){ q.fillStyle=c; q.fillRect(0,220,236,134); P(q,'M88 354L112 150H124L148 354Z',b); disc(q,118,120,36,b); }
      if(k===6){ for(let z=0;z<7;z++) S(q,`M-20 ${70+z*38}Q60 ${30+z*38} 118 ${70+z*38}T256 ${70+z*38}`,z%2?b:c,17); }
      if(k===7){ P(q,'M60 354V210Q60 80 118 80T176 210V354Z',c); disc(q,118,150,28,b); }
      if(k===9){ q.fillStyle=lin(q,0,0,0,354,'#ff7a4f','#ffc36b'); q.fillRect(0,0,236,354); disc(q,118,150,78,'#fff0c9'); P(q,'M0 235Q80 195 236 245V354H0Z','#7a2a63'); P(q,'M0 275Q120 235 236 285V354H0Z','#2a1746'); P(q,'M112 262L116 205Q110 180 122 178Q134 180 128 205L136 262Z','#2a1746'); S(q,'M127 210L150 188','#2a1746',6); }
      q.fillStyle=k===9?b:k===1||k===6?a:b; q.globalAlpha=.92; if(k===1||k===6){ q.fillRect(0,308,236,46); q.fillStyle=b; } q.fillRect(38,318,160,9); q.fillRect(74,334,88,5); q.restore(); }
    return L; };
  const w=wall(); g.drawImage(w,0,0); g.fillStyle='rgba(20,9,44,.74)'; fill(g,'rgba(20,9,44,.74)');
  const hx=780, hy=502;
  g.save(); g.filter='blur(5px)'; P(g,`M1290 -60L${hx-265} ${hy-70}L${hx+262} ${hy+110}L1390 -20Z`,lin(g,1330,0,hx,hy,'rgba(255,238,200,.62)','rgba(255,232,190,.10)')); g.restore();
  const L=layer(), q=L.getContext('2d'); q.save(); q.filter='blur(7px)'; q.beginPath(); q.ellipse(hx,hy,285,262,0,0,TAU); q.fill(); q.restore(); q.globalCompositeOperation='source-in'; q.drawImage(w,0,0); q.globalCompositeOperation='source-atop'; fill(q,'rgba(255,226,170,.13)'); g.drawImage(L,0,0);
  g.save(); g.shadowColor='rgba(8,3,20,.8)'; g.shadowBlur=50; g.shadowOffsetY=22; const z=1.18,pw=236*z,ph=354*z; g.drawImage(w,662,325,236,354,hx-pw/2,hy-ph/2,pw,ph); g.restore();
}

/* The wall unit beside the extinguisher, alarm lit. */
function pyrax(g) {
  fill(g,'#4b1231'); const lx=650,ly=215;
  disc(g,lx,ly,1150,rad(g,lx,ly,1150,'#ff6a4c','#d43345','#7d1b3d','rgba(75,18,49,0)'));
  g.save(); g.globalAlpha=.17; for(const a of [.32,2.82,-.32,-2.82]) { g.beginPath(); g.moveTo(lx,ly); g.arc(lx,ly,1500,a-.14,a+.14); g.fillStyle='#ffd9b0'; g.fill(); } g.restore();
  g.fillStyle='rgba(35,8,35,.55)'; g.fillRect(0,900,W,100);
  // beacon
  rr(g,lx-105,ly+55,210,46,12); g.fillStyle='#2a1238'; g.fill(); P(g,`M${lx-82} ${ly+58}V${ly-10}Q${lx-82} ${ly-88} ${lx} ${ly-88}T${lx+82} ${ly-10}V${ly+58}Z`,lin(g,lx-82,0,lx+82,0,'#ffd2a8','#ff6b4f','#e23a3a')); disc(g,lx,ly,34,'#fff4dc');
  S(g,`M${lx} 316V400`,'#2a1238',16);
  // unit
  g.save(); g.shadowColor='rgba(30,4,28,.6)'; g.shadowBlur=50; g.shadowOffsetX=20; g.shadowOffsetY=30; rr(g,430,390,440,430,44); g.fillStyle=lin(g,430,390,870,820,'#fff3e4','#e6c6c4'); g.fill(); g.restore();
  rr(g,456,416,388,378,28); g.strokeStyle='rgba(90,30,60,.16)'; g.lineWidth=4; g.stroke();
  disc(g,650,590,126,'#3a1840'); disc(g,650,598,102,'#a81f32'); disc(g,650,582,102,rad(g,625,545,135,'#ff8c6e','#f04a43','#d8303c'));
  P(g,'M650 515C662 553 702 566 702 610A52 52 0 0 1 598 610C598 588 612 578 618 562C626 574 632 578 636 580C640 556 636 536 650 515Z','#fff3e4');
  for(let i=0;i<3;i++) disc(g,602+i*48,754,12,C.coral);
  for(let i=0;i<5;i++) for(let j=0;j<2;j++) disc(g,770+(i%3)*18,446+j*18+(i>2?36:0),5,'rgba(70,24,60,.55)');
  // extinguisher
  g.save(); g.shadowColor='rgba(30,4,28,.55)'; g.shadowBlur=40; g.shadowOffsetX=20; g.shadowOffsetY=24; rr(g,1045,430,230,480,[96,96,26,26]); g.fillStyle=lin(g,1045,0,1275,0,'#ff7059','#e63a3f','#a61c38'); g.fill(); g.restore();
  g.fillStyle='#2a1238'; g.fillRect(1122,366,76,72); rr(g,1100,344,130,30,8); g.fill(); S(g,'M1118 338L1262 296','#2a1238',24); S(g,'M1118 352L1254 356','#2a1238',18);
  S(g,'M1116 392C1000 392 985 500 1002 700','#2a1238',22); P(g,'M986 690H1020L1036 800H974Z','#2a1238'); disc(g,1160,402,20,'#fff3e4'); S(g,'M1160 402L1170 392',C.coral,5);
  rr(g,1082,570,156,190,12); g.fillStyle='#fff3e4'; g.fill(); P(g,'M1160 594C1168 622 1196 632 1196 664A36 36 0 0 1 1124 664C1124 646 1136 640 1140 628C1146 636 1148 638 1152 640C1154 622 1150 610 1160 594Z','#e63a3f'); rr(g,1108,722,104,9,4); g.fillStyle='#b98a92'; g.fill();
  P(g,'M1068 520Q1070 456 1104 446V880H1068Z','rgba(255,255,255,.2)');
}

/* A sheet of ordinary cards, one out of line. */
function fraud(g) {
  fill(g,lin(g,0,0,W,H,'#6f3ccb','#3f1f80')); const cw=250,ch=158;
  const card=(x,y,rot,bad,s=1)=>{ g.save(); g.translate(x,y); g.rotate(rot); g.scale(s,s); g.save(); g.shadowColor=bad?'rgba(12,3,32,.75)':'rgba(20,6,50,.45)'; g.shadowBlur=bad?60:16; g.shadowOffsetX=bad?26:7; g.shadowOffsetY=bad?40:10; rr(g,-cw/2,-ch/2,cw,ch,17); g.fillStyle=bad?lin(g,-cw/2,-ch/2,cw/2,ch/2,'#ff8a5f','#f2453f'):lin(g,-cw/2,-ch/2,cw/2,ch/2,'#9a66ee','#7740d0'); g.fill(); g.restore();
    rr(g,-cw/2+22,-30,40,30,6); g.fillStyle=bad?'#ffe0a6':'#c9a4fa'; g.fill(); S(g,`M${-cw/2+22} -15H${-cw/2+62}M${-cw/2+42} -30V0`,bad?'#d9813f':'#8f5be0',2);
    g.fillStyle=bad?'#fff0e2':'#c9a4fa'; for(let a=0;a<4;a++) for(let b=0;b<4;b++) { g.beginPath(); g.arc(-cw/2+26+a*51+b*10,27,3.3,0,TAU); g.fill(); } rr(g,-cw/2+22,48,90,8,4); g.fill();
    g.globalAlpha=.85; rr(g,cw/2-58,-62,36,12,6); g.fillStyle=bad?'#ffd08a':'#b88af5'; g.fill(); g.restore(); };
  g.save(); g.translate(800,500); g.rotate(-.2); const dx=cw+26,dy=ch+26;
  for(let j=-4;j<=4;j++) for(let i=-4;i<=4;i++){ const x=i*dx,y=j*dy; if(i===0&&j===0){ rr(g,-cw/2,-ch/2,cw,ch,17); g.fillStyle='#2c1360'; g.fill(); } else card(x,y,0,false); }
  g.restore(); card(872,452,.27,true,1.75);
}
const COVERS={ PhysDreamer:physdreamer, ImageCreation:gan, SatToMap:sat, ObjectDetection:detect, SolarXray:solar, EVCharging:evcs, MovieSpot:movies, Pyrax:pyrax, FraudDetection:fraud };
window.renderCover=async n=>{ await document.fonts.load('600 40px Inter'); const c=layer(),g=c.getContext('2d'); COVERS[n](g); g.setTransform(1,0,0,1,0,0); grain(g); 
  const o=document.createElement('canvas'); o.width=1200; o.height=750; const q=o.getContext('2d'); q.imageSmoothingQuality='high'; q.drawImage(c,0,0,1200,750); return o.toDataURL('image/webp',.88); };
window.coverNames=Object.keys(COVERS);
