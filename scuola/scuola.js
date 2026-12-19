const f32=s=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u.buffer};
const geo=(p,i,u16)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(f32(p)),3));g.setIndex(new THREE.BufferAttribute(u16?new Uint16Array(f32(i)):new Uint32Array(f32(i)),1));return g};
const sc=new THREE.Group();
const mat=(c,o={})=>new THREE.MeshPhongMaterial(Object.assign({color:new THREE.Color().setRGB(c[0],c[1],c[2]),flatShading:true,shininess:5,specular:0x111111,toneMapped:false},o));
const solidGeos=[];
S.groups.forEach(g=>{const ge=geo(g.p,g.i);const m=new THREE.Mesh(ge,g.g?mat(g.c,{transparent:true,opacity:.35,depthWrite:false,side:THREE.DoubleSide}):mat(g.c,{side:THREE.DoubleSide,flatShading:true}));sc.add(m);if(g.s)solidGeos.push(ge)});
const TL=new THREE.TextureLoader(),T={};for(const k in S.tex){const x=TL.load(S.tex[k]);x.encoding=THREE.sRGBEncoding;T[k]=x}
S.tg.forEach(g=>{const ge=geo(g.p,g.i);ge.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(f32(g.u)),2));sc.add(new THREE.Mesh(ge,new THREE.MeshPhongMaterial({toneMapped:false,map:T[g.t],side:THREE.DoubleSide,shininess:5,specular:0x111111})))});
S.inst.forEach(it=>{const n=it.xf?new Float32Array(f32(it.xf)).length/16:0;const x=new Float32Array(f32(it.xf));it.parts.forEach(pt=>{const im=new THREE.InstancedMesh(geo(pt.p,pt.i,true),mat(pt.c,{flatShading:true,side:THREE.DoubleSide}),n);const M=new THREE.Matrix4();for(let k=0;k<n;k++){M.fromArray(x,k*16);im.setMatrixAt(k,M)}im.frustumCulled=false;sc.add(im)})});
// porte scorrevoli
const doors=S.doors.map(d=>{const m=new THREE.Mesh(geo(d.p,d.i,true),mat(d.c,{side:THREE.DoubleSide,flatShading:true}));sc.add(m);const ex=[d.max[0]-d.min[0],d.max[2]-d.min[2]];const ax=ex[0]>ex[1]?0:2;return{m,cx:(d.min[0]+d.max[0])/2,cz:(d.min[2]+d.max[2])/2,y:d.min[1],ax,w:Math.max(...ex),o:0}});
// griglia di collisione 2D
const CS=6,cells=new Map();
(()=>{const all=[];solidGeos.forEach(g=>{const p=g.attributes.position.array,ix=g.index.array;for(let t=0;t<ix.length;t+=3)all.push([p,ix[t]*3,ix[t+1]*3,ix[t+2]*3])});
const buck=new Map();for(const[a,i,j,k]of all){let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const q of[i,j,k]){x0=Math.min(x0,a[q]);x1=Math.max(x1,a[q]);z0=Math.min(z0,a[q+2]);z1=Math.max(z1,a[q+2])}
for(let cx=Math.floor(x0/CS);cx<=Math.floor(x1/CS);cx++)for(let cz=Math.floor(z0/CS);cz<=Math.floor(z1/CS);cz++){const key=cx+','+cz;if(!buck.has(key))buck.set(key,[]);buck.get(key).push(a[i],a[i+1],a[i+2],a[j],a[j+1],a[j+2],a[k],a[k+1],a[k+2])}}
for(const[k,v]of buck){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(v),3));const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({side:THREE.DoubleSide}));m.updateMatrixWorld();cells.set(k,m)}})();
const rc=new THREE.Raycaster(),V=new THREE.Vector3();
function near(x,z,r=1){const o=[];const cx=Math.floor(x/CS),cz=Math.floor(z/CS);for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++){const m=cells.get((cx+a)+','+(cz+b));if(m)o.push(m)}return o}
function cast(o,d,far,list){rc.set(o,d);rc.near=0;rc.far=far;const h=rc.intersectObjects(list,false);return h.length?h[0]:null}
const DOWN=new THREE.Vector3(0,-1,0);
function ground(x,z,y){const h=cast(V.set(x,y+.9,z),DOWN,3,near(x,z));return h?h.point.y:null}
const P={x:0,y:0,z:0,yaw:0,pitch:0},keys={},EYE=1.65,RAD=.35;
function blocked(x,z,y,dx,dz){const l=Math.hypot(dx,dz);if(!l)return false;const d=new THREE.Vector3(dx/l,0,dz/l),list=near(x,z);for(const h of[.5,1.3]){if(cast(new THREE.Vector3(x,y+h,z),d,RAD+l,list))return true}return false}
function move(dx,dz){let y=P.y;const tryM=(ax,az)=>{if(!ax&&!az)return;if(blocked(P.x,P.z,y,ax,az))return;const nx=P.x+ax,nz=P.z+az,g=ground(nx,nz,y);if(g===null||g>y+.55)return;P.x=nx;P.z=nz};tryM(dx,0);tryM(0,dz)}
function place(x,y,z,yaw){P.x=x;P.z=z;P.yaw=yaw;P.pitch=0;let g=null;for(const h of[.5,2,6])if((g=ground(x,z,y+h))!==null)break;P.y=g!==null?g:y}
// ingressi / teleport
const rooms=S.rooms.map(([n,l])=>({n,c:[l[0]+3.7,l[2],-l[1]]}));
const lab={Informatica:'Camera_Lab_Informatica',Elettronica:'Camera_Lab_Elettronica',Meccanica:'Camera_Lab_Meccanica','Costruzione':'Camera_Lab_Costruzione'};
const camv={};S.cams.forEach(([n,l,r])=>{const[a,b,c]=r;const v=new THREE.Vector3(0,0,-1).applyEuler(new THREE.Euler(a,b,c,'ZYX'));camv[n]={x:l[0],y:l[2],z:-l[1],yaw:Math.atan2(-v.x,-(-v.y))}});
function toDoor(r){const[cx,cy,cz]=r.c;let best=null,bd=1e9;for(const d of doors){if(Math.abs(d.y-cy)>1||Math.abs(d.cz-cz)>7)continue;const k=Math.abs(d.cx-cx);if(k<bd){bd=k;best=d}}
const ok=best&&bd<4.2,sg=cz<10.8?1:-1;place(ok?best.cx:cx,cy,(ok?best.cz:(sg>0?9.45:12.25))+sg*2.2,sg>0?0:Math.PI);close()}
function toCam(n,dy){const c=camv[n];place(c.x,c.y-2.2,c.z,c.yaw);close()}
function toXYZ(x,y,z,yaw){place(x,y,z,yaw);close()}
const label=n=>{const m=n.match(/Aula_(PT|P1)_([NS])_(\d+)/);return m?`${m[3]} ${m[2]==='N'?'Nord':'Sud'}`:n};

function close(){}
const by=p=>rooms.filter(r=>r.n.includes(p)).map(r=>[label(r.n),()=>toDoor(r)]);
const entry=()=>{place(60,.5,40,0)};
const sections=()=>{const o=[];const sec=(t,items)=>o.push([t,items]);
sec('Luoghi principali',[['Ingresso (esterno)',entry],['Aula Meet',()=>toXYZ(133.9,.5,10.1,0)]]);
sec('Laboratori',Object.keys(lab).map(k=>['Lab. '+k,()=>toCam(lab[k])]));
sec('Palestra',[['Gradinata',()=>toCam('Camera_palestra_gradinata')],['Angolo NE',()=>toCam('Camera_palestra_NE')],['Angolo SO',()=>toCam('Camera_palestra_SO')]]);
sec('Piano terra – lato Nord',by('PT_N'));sec('Piano terra – lato Sud',by('PT_S'));sec('Primo piano – lato Nord',by('P1_N'));sec('Primo piano – lato Sud',by('P1_S'));
return o};
const where=()=>{const fl=P.y>3?'Primo piano':'Piano terra';let nm='',bd=1e9;for(const r of rooms){const d=Math.hypot(r.c[0]-P.x,r.c[2]-P.z)+12*Math.abs(r.c[1]-P.y);if(d<bd){bd=d;nm=r.n}}return fl+(bd<5?' · Aula '+label(nm):'')};
const doorsUpdate=(dt,q)=>{for(const d of doors){const nr=Math.abs(P.y-d.y)<1.5&&(Math.hypot(P.x-d.cx,P.z-d.cz)<2.4||(q&&Math.hypot(q.x-d.cx,q.z-d.cz)<2.4));d.o+=((nr?1:0)-d.o)*Math.min(1,dt*6);const o=d.o*(d.w*.92);d.m.position.set(d.ax===0?o:0,0,d.ax===2?o:0)}};

// ===== Immagini sulle LIM (IA, videogame, logo scuola) =====
const LIMIMG=['scuola/img/lim-ia.jpg','scuola/img/lim-videogame.jpg','scuola/img/lim-logo-scuola.jpg'];
const limMats=LIMIMG.map(u=>{const x=TL.load(u);x.encoding=THREE.sRGBEncoding;return new THREE.MeshBasicMaterial({toneMapped:false,map:x,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4})});
(()=>{const lim=S.inst.find(i=>i.n==='Aula_LIM'),x=new Float32Array(f32(lim.xf)),n=x.length/16;
const pg=new THREE.PlaneGeometry(2.1,1.1);pg.rotateY(Math.PI/2);
for(let k=0;k<n;k++){const m=new THREE.Mesh(pg,limMats[k%3]);m.position.set(x[k*16+12]+.08,x[k*16+13]+1.55,x[k*16+14]);sc.add(m)}})();
// ===== Lavagna bianca scrivibile: logo (ridotto) a sinistra del campo visivo, spazio libero per il prof =====
const BD={cx:2.7,cy:1.65,w:2.6,h:1.36,z:-.455,W:1024,H:536,X0:850,logo:null,ex:0,dirty:true};
const cvx2wx=x=>BD.cx+BD.w/2-x/BD.W*BD.w,cvy2wy=y=>BD.cy+BD.h/2-y/BD.H*BD.h;
const bcv=document.createElement('canvas');bcv.width=BD.W;bcv.height=BD.H;const bc=bcv.getContext('2d');
const bTex=new THREE.CanvasTexture(bcv);bTex.encoding=THREE.sRGBEncoding;bTex.anisotropy=4;
const INKF='bold 46px "Segoe Print","Bradley Hand","Marker Felt","Comic Sans MS",cursive,sans-serif';
const INK=[{t:'DATI',y:205,d:1.5},{a:1,y0:240,y1:282,d:.8},{t:'ALGORITMO',y:322,d:3},{a:1,y0:356,y1:398,d:.8},{t:'RISULTATO',y:436,d:3}];
INK.forEach(it=>{it.p=0;if(it.t){bc.font=INKF;it.w=bc.measureText(it.t).width}});
function drawBoard(){bc.fillStyle='#fff';bc.fillRect(0,0,BD.W,BD.H);if(BD.logo)bc.drawImage(BD.logo,6,100,640,335);
bc.save();bc.beginPath();bc.rect(Math.max(0,BD.ex),0,BD.W,BD.H);bc.clip();
bc.strokeStyle='#1746c8';bc.fillStyle='#1746c8';bc.lineWidth=6;bc.lineCap='round';bc.lineJoin='round';bc.font=INKF;bc.textAlign='left';bc.textBaseline='middle';
for(const it of INK){if(it.p<=0)continue;
if(it.t){const x0=BD.X0-it.w/2;bc.save();bc.beginPath();bc.rect(x0-6,it.y-50,it.w*it.p+12,100);bc.clip();bc.fillText(it.t,x0,it.y);bc.restore()}
else{const q=it.p,ye=it.y0+(it.y1-it.y0)*Math.min(1,q/.75);bc.beginPath();bc.moveTo(BD.X0,it.y0);bc.lineTo(BD.X0,ye);
if(q>.75){const r=(q-.75)/.25;bc.moveTo(BD.X0-16*r,ye-18*r);bc.lineTo(BD.X0,ye);bc.lineTo(BD.X0+16*r,ye-18*r)}bc.stroke()}}
bc.restore();bTex.needsUpdate=true;BD.dirty=false}
function boardTick(){if(BD.dirty)drawBoard()}
{const im=new Image();im.onload=()=>{BD.logo=im;BD.dirty=true};im.src=LIMIMG[2]}
drawBoard();
// ===== Schermi del laboratorio di Informatica =====
(()=>{const mk=(w,h,x,y,z,ry,mi)=>{const g=new THREE.PlaneGeometry(w,h);g.rotateY(ry);const m=new THREE.Mesh(g,limMats[mi]);m.position.set(x,y,z);sc.add(m)};
mk(1.8,.94,5.6,1.55,-.465,Math.PI,0);      // LIM nera -> intelligenza artificiale
{const g=new THREE.PlaneGeometry(BD.w,BD.h);g.rotateY(Math.PI);const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:bTex,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}));m.position.set(BD.cx,BD.cy,BD.z);sc.add(m)}   // lavagna bianca scrivibile (logo + scritte del prof)
mk(1.3,.68,.43,1.875,-2.2,Math.PI/2,1);    // pannello parete ovest -> videogame
})();
const FLOOR=(()=>{const g=ground(3,-1,.6);return g===null?0:g})();
// ===== PERSONE: personaggi con scheletro, IK delle braccia e piccole azioni =====
const PI=Math.PI,V3=THREE.Vector3,Q4=THREE.Quaternion,M4=THREE.Matrix4;
const clamp=(x,a,b)=>x<a?a:x>b?b:x,damp=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt));
const angd=(a,b)=>{let d=(b-a)%(2*PI);if(d>PI)d-=2*PI;if(d<-PI)d+=2*PI;return d};
const rnd=(a,b)=>a+Math.random()*(b-a),shd=(c,k)=>[c[0]*k,c[1]*k,c[2]*k];
const _p=new V3,_s=new V3,_q=new Q4,_eu=new THREE.Euler;
const XF=(x,y,z,ax,ay,az,sx,sy,sz)=>{_eu.set(ax||0,ay||0,az||0);_q.setFromEuler(_eu);return new M4().compose(_p.set(x||0,y||0,z||0),_q,_s.set(sx==null?1:sx,sy==null?1:sy,sz==null?1:sz))};
const GS=new THREE.SphereGeometry(1,14,10),GSm=new THREE.SphereGeometry(1,8,6);
const ell=(c,rx,ry,rz,x,y,z,ax,ay,az)=>[Math.max(rx,ry,rz)>.065?GS:GSm,XF(x,y,z,ax,ay,az,rx,ry,rz),c];
const cyl=(c,rt,rb,h,x,y,z,ax,ay,az)=>[new THREE.CylinderGeometry(rt,rb,h,(rt+rb)<.03?6:10,1),XF(x,y,z,ax,ay,az),c];
const box=(c,w,h,d,x,y,z,ax,ay,az)=>[new THREE.BoxGeometry(w,h,d),XF(x,y,z,ax,ay,az),c];
const tor=(c,R,t,arc,x,y,z,ax,ay,az,sx,sy,sz)=>[new THREE.TorusGeometry(R,t,5,14,arc),XF(x,y,z,ax,ay,az,sx,sy,sz),c];
function merge(parts){let nv=0,ni=0;const gs=parts.map(([g,m,c])=>{const h=g.clone();if(m)h.applyMatrix4(m);nv+=h.attributes.position.count;ni+=h.index.count;return[h,c]});
const Pp=new Float32Array(nv*3),Nn=new Float32Array(nv*3),Cc=new Float32Array(nv*3),I=new Uint32Array(ni);let vo=0,io=0;
for(const[h,c]of gs){const n=h.attributes.position.count;Pp.set(h.attributes.position.array,vo*3);Nn.set(h.attributes.normal.array,vo*3);
for(let i=0;i<n;i++){Cc[(vo+i)*3]=c[0];Cc[(vo+i)*3+1]=c[1];Cc[(vo+i)*3+2]=c[2]}
const ix=h.index.array;for(let i=0;i<ix.length;i++)I[io+i]=ix[i]+vo;vo+=n;io+=ix.length}
const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(Pp,3));g.setAttribute('normal',new THREE.BufferAttribute(Nn,3));g.setAttribute('color',new THREE.BufferAttribute(Cc,3));g.setIndex(new THREE.BufferAttribute(I,1));return g}
const PM=new THREE.MeshPhongMaterial({vertexColors:true,shininess:14,specular:0x222222,toneMapped:false});
const PMD=c=>new THREE.MeshPhongMaterial({color:new THREE.Color().setRGB(c[0],c[1],c[2]),shininess:30,specular:0x333333,toneMapped:false});
const part=(parent,parts,x,y,z)=>{const m=new THREE.Mesh(merge(parts),PM);if(x!==undefined)m.position.set(x,y,z);parent.add(m);return m};
const grp=(parent,x,y,z)=>{const g=new THREE.Group();g.position.set(x||0,y||0,z||0);parent.add(g);return g};
const L1=.41,L2=.40,AK=.07,LU=.29,LF=.26;

function hairParts(h,c,sk){
const out=[];const cap=(rx,ry,rz,y,z,tilt,th)=>{const g=new THREE.SphereGeometry(1,16,10,0,2*PI,0,PI*th);out.push([g,XF(0,y,z,tilt,0,0,rx,ry,rz),c])};
const side=()=>{for(const s of[-1,1])out.push(ell(c,.013,.032,.026,s*.094,-.005,-.012))};
if(h==='short'||h==='gray'){cap(.107,.118,.113,.012,-.008,-.55,.5);side()}
else if(h==='quiff'){cap(.108,.118,.113,.012,-.008,-.6,.5);side();out.push(ell(c,.07,.042,.078,0,.108,.042,.4,0,0))}
else if(h==='swept'){cap(.108,.119,.114,.012,-.006,-.5,.5);side();out.push(ell(c,.1,.03,.055,.018,.09,.07,.35,0,-.25))}
else if(h==='long'){cap(.109,.12,.115,.012,-.006,-.5,.5);out.push(ell(c,.105,.14,.07,0,-.07,-.05))}
return out}

function makePerson(o){
const sk=o.scale||1,R=new THREE.Group(),skin=o.skin||[.86,.66,.52],skinD=shd(skin,.8),shirt=o.shirt,pants=o.pants,shoes=o.shoes;
const sleeve=o.sleeves||'long',H={R,sk,o,seated:!!o.seated,arms:[],legs:[]};
R.scale.setScalar(sk);
const hipsY=o.seated?(o.seatY||.49)/sk+.082:.90;
const hips=H.hips=grp(R,0,hipsY,0);
part(hips,[ell(pants,.158,.118,.116,0,-.03,0)]);
for(const s of[-1,1]){const th=grp(hips,s*.092,-.02,0);
part(th,[cyl(pants,.082,.063,L1,0,-L1/2,0),ell(pants,.084,.084,.084,0,0,0)]);
const kn=grp(th,0,-L1,0);part(kn,[cyl(pants,.063,.047,L2,0,-L2/2,0),ell(pants,.064,.064,.064,0,0,0)]);
const an=grp(kn,0,-L2,0);part(an,[ell(shoes,.05,.042,.12,0,-.03,.045),box(o.sole||(shoes[0]>.5?[.95,.95,.95]:[.16,.16,.17]),.1,.022,.27,0,-.059,.05),cyl(o.sock||skinD,.04,.044,.05,0,.0,0)]);
H.legs.push({th,kn,an,s})}
const sp=H.sp=grp(hips,0,.09,0);
const prof=[[.13,-.13],[.134,-.10],[.127,-.02],[.132,.06],[.147,.16],[.153,.26],[.152,.34],[.14,.40],[.105,.45],[.06,.475],[.05,.49]].map(a=>new THREE.Vector2(a[0],a[1]));
const tp=[[new THREE.LatheGeometry(prof,16),XF(0,0,0,0,0,0,1.28,1,.8),shirt],cyl(skin,.042,.047,.1,0,.52,0),
ell(skinD,.05,.03,.05,0,.49,0)];
const top=o.top||'shirt';
if(top==='shirt'){tp.push(tor(shd(shirt,1.12),.062,.016,2*PI,0,.485,.0,PI/2,0,0,1,1.1,1));
for(let i=0;i<4;i++)tp.push(ell([.95,.95,.92],.006,.006,.004,0,.04+i*.1,.1225))}
if(top==='tee'){tp.push(tor(shd(shirt,.8),.06,.012,2*PI,0,.485,0,PI/2,0,0,1,1.1,1))}
if(top==='hoodie'){tp.push(tor(shirt,.07,.03,2*PI,0,.47,-.03,PI/2-.35,0,0,1.15,1.2,1));tp.push(box(shd(shirt,.9),.18,.09,.03,0,.07,.108,-.25,0,0));
tp.push(box([.9,.9,.88],.007,.1,.006,-.028,.35,.123));tp.push(box([.9,.9,.88],.007,.1,.006,.028,.35,.123))}
if(o.tie){tp.push(box(o.tie,.04,.2,.012,0,.29,.123));tp.push(ell(o.tie,.026,.022,.016,0,.43,.12))}
if(o.badge){tp.push(box([.95,.95,.95],.052,.07,.007,.055,.22,.124));tp.push(box(o.badge,.052,.016,.0075,.055,.248,.124))}
part(sp,tp);
const hd=H.hd=grp(sp,0,.57,0);const hc=.105;
const hp=[ell(skin,.097,.115,.104,0,hc,0),ell(skin,.08,.07,.085,0,hc-.055,.012)];
for(const s of[-1,1]){hp.push(ell(skinD,.014,.027,.017,s*.097,hc-.005,-.004));hp.push(box(shd(o.hairc||[.1,.07,.05],1),.034,.006,.009,s*.037,hc+.047,.09,0,0,-s*.1))}
hp.push(ell(shd(skin,.93),.016,.019,.018,0,hc-.012,.1));
for(const a of hairParts(o.hair||'short',o.hairc||[.1,.07,.05],sk)){a[1]=new M4().makeTranslation(0,hc,0).multiply(a[1]);hp.push(a)}
if(o.glasses){const gc=o.glasses;for(const s of[-1,1]){hp.push(tor(gc,.027,.0032,2*PI,s*.037,hc+.018,.098));hp.push(box(gc,.003,.003,.1,s*.1,hc+.02,.048))}hp.push(box(gc,.02,.004,.004,0,hc+.024,.102))}
if(o.beard){const bc=o.beard;hp.push(ell(bc,.085,.05,.072,0,hc-.075,.022));hp.push(ell(bc,.03,.012,.01,0,hc-.026,.099))}
part(hd,hp);
const eyeG=GSm,eyeM=PMD([.07,.06,.06]);H.eyes=[];
for(const s of[-1,1]){const e=new THREE.Mesh(eyeG,eyeM);e.scale.set(.0125,.0165,.0075);e.position.set(s*.036,hc+.018,.0915);hd.add(e);H.eyes.push(e)}
const smile=new THREE.Mesh(new THREE.TorusGeometry(.022,.0034,4,10,PI),PMD([.55,.22,.22]));smile.rotation.z=PI;smile.scale.set(1,.55,1);smile.position.set(0,hc-.037,.0955);hd.add(smile);
const open=new THREE.Mesh(GSm,PMD([.3,.08,.08]));open.scale.set(.016,.01,.006);open.position.set(0,hc-.045,.0955);open.visible=false;hd.add(open);H.smile=smile;H.open=open;
for(const s of[-1,1]){const sh=grp(sp,s*.2,.405,0);
const upper=[ell(sleeve==='short'?shirt:shirt,.056,.056,.056,0,0,0)];
if(sleeve==='short'){upper.push(cyl(shirt,.052,.048,.16,0,-.08,0));upper.push(cyl(skin,.045,.04,.14,0,-.22,0))}else upper.push(cyl(shirt,.05,.043,LU,0,-LU/2,0));
part(sh,upper);
const el=grp(sh,0,-LU,0),fo=[];
if(sleeve==='long'){fo.push(ell(shirt,.043,.043,.043,0,0,0),cyl(shirt,.043,.036,LF,0,-LF/2,0))}
else if(sleeve==='rolled'){fo.push(ell(shirt,.044,.044,.044,0,0,0),cyl(shirt,.044,.041,.1,0,-.05,0),tor(shd(shirt,.9),.043,.011,2*PI,0,-.1,0,PI/2,0,0),cyl(skin,.036,.031,.16,0,-.18,0))}
else{fo.push(ell(skin,.04,.04,.04,0,0,0),cyl(skin,.04,.032,LF,0,-LF/2,0))}
part(el,fo);
const wr=grp(el,0,-LF,0),hn=[ell(skin,.02,.052,.036,0,-.05,0),ell(skin,.013,.03,.013,-s*.004,-.032,.037,.5,0,0),ell(skinD,.032,.02,.03,0,-.004,0)];
for(let i=0;i<4;i++){const z=-.025+i*.0165;hn.push(cyl(skin,.0085,.0075,.05,0,-.106,z-.002+0*i))}
part(wr,hn);
const mk=new THREE.Mesh(new THREE.CylinderGeometry(.0075,.0075,.13,6),PMD(o.marker||[.1,.2,.8]));mk.position.set(-s*.012,-.115,.012);mk.rotation.x=.12;mk.visible=false;wr.add(mk);
const er=new THREE.Mesh(new THREE.BoxGeometry(.045,.03,.1),PMD([.35,.35,.4]));er.position.set(-s*.02,-.075,.0);er.visible=false;wr.add(er);
H.arms.push({s,sh,el,wr,marker:mk,eraser:er,cur:new V3(),t:new V3(),pole:new V3(s*.3,-.3,-.8),palm:new V3(-s,0,0),lift:0,k:10,init:false})}
// cartellino
const cv=document.createElement('canvas');cv.width=512;cv.height=140;const c=cv.getContext('2d');
c.fillStyle='rgba(255,255,255,.94)';c.beginPath();c.roundRect?c.roundRect(6,6,500,128,28):c.rect(6,6,500,128);c.fill();c.lineWidth=5;c.strokeStyle='#2f6f8f';c.stroke();
c.fillStyle='#1d2a33';c.textAlign='center';c.font='bold 58px system-ui,Arial,sans-serif';c.fillText(o.name,256,72);
c.fillStyle='#2f6f8f';c.font='600 30px system-ui,Arial,sans-serif';c.fillText(o.sub||'Laboratorio di Informatica',256,114);
const tx=new THREE.CanvasTexture(cv);tx.encoding=THREE.sRGBEncoding;
H.tag=new THREE.Sprite(new THREE.SpriteMaterial({map:tx,fog:false,toneMapped:false}));H.tag.scale.set(1.3,.355,1);sc.add(H.tag);
return H}

// --- IK a due ossa per le braccia (tutto nello spazio della colonna) ---
const _d=new V3,_dir=new V3,_pe=new V3,_u=new V3,_f=new V3,_x=new V3,_y=new V3,_z=new V3,_wr=new V3,_el=new V3,_hd=new V3,_mb=new M4,_q1=new Q4,_q2=new Q4,_q3=new Q4,_ax=new V3(1,0,0),UPV=new V3(0,1,0);
function solveArm(a,T,pole,palm,lift){
const S=a.sh.position;_d.copy(T).sub(S);let D=_d.length();if(D<1e-5){_d.set(0,-1,0);D=1}
_dir.copy(_d).divideScalar(D);
const Dc=clamp(D,Math.abs(LU-LF)+.02,LU+LF-.004);
const ca=clamp((LU*LU+Dc*Dc-LF*LF)/(2*LU*Dc),-1,1),sa=Math.sqrt(1-ca*ca);
_pe.copy(pole).addScaledVector(_dir,-pole.dot(_dir));if(_pe.lengthSq()<1e-6)_pe.set(0,0,-1).addScaledVector(_dir,_dir.z);_pe.normalize();
_u.copy(_dir).multiplyScalar(ca).addScaledVector(_pe,sa);
_el.copy(S).addScaledVector(_u,LU);_wr.copy(S).addScaledVector(_dir,Dc);_f.copy(_wr).sub(_el).normalize();
const cb=clamp(_u.dot(_f),-1,1),beta=Math.acos(cb);
_z.copy(_f).addScaledVector(_u,-cb);if(_z.lengthSq()<1e-8)_z.copy(_pe);_z.normalize();
_y.copy(_u).negate();_x.crossVectors(_y,_z);
_mb.makeBasis(_x,_y,_z);a.sh.quaternion.setFromRotationMatrix(_mb);
a.el.rotation.x=-beta;
// orientamento della mano
_hd.copy(_f).addScaledVector(UPV,lift);_hd.normalize();_y.copy(_hd).negate();
_x.copy(palm).multiplyScalar(-a.s);_x.addScaledVector(_y,-_x.dot(_y));
if(_x.lengthSq()<1e-6)_x.set(1,0,0).addScaledVector(_y,-_y.x);_x.normalize();
_z.crossVectors(_x,_y);_mb.makeBasis(_x,_y,_z);_q1.setFromRotationMatrix(_mb);
_q2.copy(a.sh.quaternion).multiply(_q3.setFromAxisAngle(_ax,-beta));
a.wr.quaternion.copy(_q2.invert()).multiply(_q1)}

const PEOPLE=[],VIS=new V3,_inv=new M4,_h1=new V3,_h2=new V3,_h3=new V3;
let GT=0;
function mkAI(H){ // helper di scena per ogni persona
H.W=(x,y,z,v)=>(v||new V3()).set(x,y,z).applyMatrix4(H.R.matrixWorld);
H.hand=(i,x,y,z,k,px,py,pz,lift)=>{const a=H.arms[i];H.W(x,y,z,a.t);a.k=k||9;const s=a.s;a.palm.set(px===undefined?-s:px,py||0,pz||0);a.lift=lift||0;a.pole.set(s*.35,-.6,-.45);return a};
H.handW=(i,x,y,z,k,px,py,pz,lift)=>{const a=H.arms[i];a.t.set(x,y,z);a.k=k||9;const s=a.s;a.palm.set(px===undefined?-s:px,py||0,pz||0);a.lift=lift||0;a.pole.set(s*.35,-.6,-.45);return a};
H.rest=i=>{const s=H.arms[i].s,w=Math.min(1,H.sp/.8),a=H.hand(i,s*.25,.9*(H.seated?.8:1),.04+Math.sin(H.ph+(s>0?PI:0))*.11*w+Math.sin(H.t*1.3+i)*.005,7);if(H.seated)H.W(s*.2,.7,.3,a.t);return a};
H.glance=(per,dur,range)=>{const R=H.R.position,d=Math.hypot(P.x-R.x,P.z-R.z);if(d>range||d<.5)return null;return((H.t+H.off)%per)<dur?VIS:null};
H.reset=()=>{H.arms.forEach(a=>{a.marker.visible=false;a.eraser.visible=false})}}
function motion(H,dt){const R=H.R,g=H.goal;let sp=0;
if(!H.seated){const dx=g.x-R.position.x,dz=g.z-R.position.z,d=Math.hypot(dx,dz);
if(d>.015){sp=Math.min(H.vmax,.12+d*2.4);const st=Math.min(d,sp*dt);R.position.x+=dx/d*st;R.position.z+=dz/d*st;sp=st/dt}
H.dist=d;var tyaw=(g.auto&&d>.45)?Math.atan2(dx,dz):g.yaw}else{H.dist=0;tyaw=g.yaw}
H.sp=damp(H.sp,sp,10,dt);
const dy=angd(R.rotation.y,tyaw);R.rotation.y+=dy*(1-Math.exp(-(H.seated?2.5:5)*dt));H.dyaw=dy;if(R.rotation.y>PI)R.rotation.y-=2*PI;else if(R.rotation.y<-PI)R.rotation.y+=2*PI;
H.ph+=H.sp*dt*PI*2/1.3;if(!H.seated&&H.sp<.05&&Math.abs(dy)>.25)H.ph+=dt*5}
function bodyPose(H,dt){const t=H.t,w=Math.min(1,H.sp/.8),ph=H.ph;
const hy=H.seated?(H.o.seatY||.49)/H.sk+.082:.90;
H.hips.position.y=hy-(H.seated?0:Math.abs(Math.sin(ph))*.02*w);
H.hips.position.x=H.seated?0:Math.sin(t*.55)*.012*(1-w);H.hips.rotation.z=H.seated?0:Math.sin(t*.55)*.022*(1-w);
for(const L of H.legs){const s=L.s;
if(H.seated){const al=Math.asin(clamp((hy-.02-(L2+AK))/L1,-.9,.9));L.th.rotation.x=-(PI/2-al);L.th.rotation.z=s*.06;L.kn.rotation.x=PI/2-al;L.an.rotation.x=0;L.th.rotation.y=-s*.04}
else{const q=ph+(s>0?0:PI),sw=Math.sin(q);L.th.rotation.x=-sw*.5*w;L.th.rotation.z=s*.03;L.kn.rotation.x=.03+Math.max(0,Math.cos(q))*.95*w;L.an.rotation.x=clamp(sw*.3*w+Math.max(0,-Math.cos(q))*.15*w,-.5,.5)}}
H.cl=damp(H.cl,H.lean,5,dt);H.ct=damp(H.ct,H.twist,5,dt);
H.sp_.rotation.set(H.cl+Math.sin(t*1.45)*.007+Math.sin(ph*2)*.012*w,H.ct+Math.sin(ph)*.09*w,Math.sin(ph)*.02*w+H.side);
// sguardo
let yw=0,pt=H.defPitch;
if(H.look){H.R.updateMatrixWorld(true);H.hd.getWorldPosition(_h1);_h2.copy(H.look);H.R.worldToLocal(_h1);H.R.worldToLocal(_h2);_h2.sub(_h1);
yw=Math.atan2(_h2.x,_h2.z)-H.sp_.rotation.y;pt=Math.atan2(-_h2.y,Math.hypot(_h2.x,_h2.z))-H.sp_.rotation.x}
yw=clamp(yw,-1.15,1.15);pt=clamp(pt,-.45,.6);
H.hy=damp(H.hy,yw,H.look?7:4,dt);H.hp=damp(H.hp,pt,7,dt);
H.hd.rotation.set(H.hp+(H.talk?Math.sin(t*5.3)*.03:0)+Math.sin(t*.8)*.012,H.hy+Math.sin(t*.6)*.015,Math.sin(t*.5)*.015)}
function facePose(H,dt){H.bt-=dt;if(H.bt<=0){H.bl=.13;H.bt=rnd(2.4,5.5)}
const cl=H.bl>0;if(cl)H.bl-=dt;for(const e of H.eyes)e.scale.y=cl?.002:.0165;
if(H.talk){const m=Math.abs(Math.sin(H.t*9.3))*(.55+.45*Math.sin(H.t*2.3));H.open.visible=true;H.smile.visible=false;H.open.scale.y=.004+.011*m;H.open.scale.x=.012+.007*m}
else{H.open.visible=false;H.smile.visible=true;H.smile.scale.y=.45+(H.mood||0)*.35}}
function armsPose(H,dt){H.R.updateMatrixWorld(true);_inv.copy(H.sp_.matrixWorld).invert();
for(const a of H.arms){if(!a.init){a.cur.copy(a.t);a.init=true}
const k=1-Math.exp(-a.k*dt);a.cur.x+=(a.t.x-a.cur.x)*k;a.cur.y+=(a.t.y-a.cur.y)*k;a.cur.z+=(a.t.z-a.cur.z)*k;
_h1.copy(a.cur).applyMatrix4(_inv);_h2.copy(a.pole).transformDirection(H.R.matrixWorld).transformDirection(_inv);_h3.copy(a.palm).transformDirection(H.R.matrixWorld).transformDirection(_inv);
solveArm(a,_h1,_h2,_h3,a.lift)}}
function updateTag(H){const R=H.R.position;H.tag.position.set(R.x,R.y+((H.seated?(H.o.seatY||.49)/H.sk+.082:.90)+.09+.57+.105+.36)*H.sk,R.z)}
function peopleUpdate(dt){if(dt>.05)dt=.05;if(!PEOPLE.length)return;
if(Math.hypot(P.x-4.5,P.z+4.5)>45||Math.abs(P.y-FLOOR)>3.5)return;
GT+=dt;VIS.set(P.x,P.y+EYE,P.z);
for(const H of PEOPLE){H.t+=dt;H.look=null;H.talk=false;H.lean=H.baseLean;H.twist=0;H.side=0;H.vmax=1.0;H.goal.auto=true;
H.script(H,dt);motion(H,dt);bodyPose(H,dt);facePose(H,dt);armsPose(H,dt);if(H.post)H.post(H);updateTag(H)}}
function spawn(o,x,z,yaw,script){const H=makePerson(o);H.sp_=H.sp;H.sp=0;H.R.position.set(x,FLOOR,z);H.R.rotation.y=yaw;sc.add(H.R);
Object.assign(H,{t:rnd(0,20),off:rnd(0,9),ph:0,cl:0,ct:0,lean:0,baseLean:o.lean||0,twist:0,side:0,hy:0,hp:0,defPitch:.05,bt:rnd(1,4),bl:0,look:null,talk:false,vmax:1,dist:0,dyaw:0,goal:{x,z,yaw,auto:true},script});
mkAI(H);PEOPLE.push(H);H.R.updateMatrixWorld(true);H.rest(0);H.rest(1);return H}

// ---- sceneggiature ----
const STEP=(H,steps,dt)=>{if(H.si===undefined){H.si=0;H.su=0;if(steps[0].in)steps[0].in(H)}
const s=steps[H.si];H.su+=dt;const done=s.fn(H,H.su,dt);
if((s.d!=null&&H.su>=s.d)||done===true||(s.max&&H.su>=s.max)){if(s.out)s.out(H);H.si=(H.si+1)%steps.length;H.su=0;if(steps[H.si].in)steps[H.si].in(H)}};
const classPt=(u,v)=>v.set(4+3*Math.sin(u*.45),1.25,-6);
const _sw=new V3,_pt=new V3;
const arrived=H=>H.dist<.06&&Math.abs(H.dyaw)<.12;
const penPos=(it,p)=>{if(it.t){const x0=BD.X0-it.w/2,n=it.t.length;return[x0+it.w*p,it.y+Math.sin(p*n*PI*1.5)*9+Math.sin(p*n*7)*3]}return[BD.X0,it.y0+(it.y1-it.y0)*Math.min(1,p/.75)]};
const markerOff=new V3(0,.058,.17);
const penWrist=(H,cx,cy,out)=>out.set(cvx2wx(cx),cvy2wy(cy)-markerOff.y,BD.z-.014-markerOff.z);
// --- Prof. Venere: spiega, scrive alla lavagna, indica, cancella ---
const HOME={x:3.9,z:-1.5};
const venere=[
{d:12,fn:(h,u)=>{h.goal.x=HOME.x+Math.sin(u*.3)*.3;h.goal.z=HOME.z;h.goal.yaw=PI;
const walking=h.dist>.3;h.talk=!walking;h.look=h.glance(13,2.6,7)||(walking?classPt(u,_sw):classPt(u,_sw));
const g=Math.floor(u/2.6)%3,s=Math.sin(u*3.1)*.03;
if(walking){h.rest(0);h.rest(1)}
else if(g===0){h.hand(0,-.22,1.18+s,.42,6,0,1,0,.1);h.hand(1,.22,1.15-s,.4,6,0,1,0,.1)}
else if(g===1){h.hand(0,-.12,1.4,.58,6,.2,-1,0,.2);h.rest(1)}
else{h.hand(1,.2,1.32+s,.42,6,0,0,1,.3);h.rest(0)}
h.lean=.04}},
{max:9,in:h=>{h.wi=0},fn:(h,u)=>{h.goal.x=cvx2wx(BD.X0-INK[0].w/2)+.2;h.goal.z=-1.05;h.goal.yaw=0;h.look=_sw.set(2,1.55,BD.z);h.rest(0);h.rest(1);
if(arrived(h)){h.arms[0].marker.visible=true;return true}}},
{fn:(h,u,dt)=>{const it=INK[h.wi];h.look=_sw.set(cvx2wx(BD.X0),1.55,BD.z);
if(it.hold>0){it.hold-=dt;}else{it.p=Math.min(1,it.p+dt/it.d);if(it.p>=1){it.hold=.35;h.wi++;if(h.wi>=INK.length){h.wi=0;return true}}}
BD.dirty=true;const[cx,cy]=penPos(it,it.p);penWrist(h,cx,cy,_pt);
h.goal.x=clamp(_pt.x+.2,1.7,3.4);h.goal.z=-1.05;h.goal.yaw=0;h.lean=.05;
h.handW(0,_pt.x,_pt.y,_pt.z,16,0,0,0,.2);h.arms[0].palm.set(1,.3,0);h.hand(1,.2,1.0,.18,6);h.talk=false;
if(h.wi===0&&it.hold>0&&it.p>=1&&INK[4].hold>0&&it===INK[4]){}}},
{d:5.5,fn:(h,u)=>{h.goal.x=cvx2wx(BD.X0)+.05;h.goal.z=-1.85;h.goal.yaw=0;h.look=_sw.set(cvx2wx(BD.X0),1.5,BD.z);h.talk=u>.8;
const i=[0,2,4][Math.floor(u/1.3)%3],it=INK[i],tx=cvx2wx(BD.X0),ty=cvy2wy(it.y);
h.sp_.localToWorld(_pt.set(-.2,.405,0));_sw.set(tx,ty,BD.z).sub(_pt);const L=Math.max(.01,_sw.length());_sw.multiplyScalar(.5/L).add(_pt);
if(u>.6)h.handW(0,_sw.x,_sw.y,_sw.z,7,1,0,0,.1);else h.rest(0);h.rest(1)}},
{d:5,fn:(h,u)=>{h.goal.x=cvx2wx(BD.X0)+.2;h.goal.z=-1.8;h.goal.yaw=PI;h.talk=u>.8;h.look=h.glance(8,2.5,7)||classPt(u+5,_sw);
const s=Math.sin(u*3)*.03;h.hand(0,-.2,1.12+s,.42,6,0,1,0,.1);h.hand(1,.22,1.2-s,.36,6,0,1,0,.1)}},
{max:7,fn:(h,u)=>{h.goal.x=cvx2wx(BD.X0+110)+.2;h.goal.z=-1.05;h.goal.yaw=0;h.look=_sw.set(cvx2wx(BD.X0),1.5,BD.z);h.rest(0);h.rest(1);
if(arrived(h)){h.arms[0].marker.visible=false;h.arms[0].eraser.visible=true;return true}}},
{d:5.2,fn:(h,u)=>{const e=clamp(u/5,0,1),exc=650+e*390;BD.ex=exc;BD.dirty=true;
h.goal.x=clamp(cvx2wx(exc)+.2,1.7,3.4);h.goal.z=-1.05;h.goal.yaw=0;h.look=_sw.set(cvx2wx(exc),1.5,BD.z);
h.handW(0,cvx2wx(exc+14),1.5+Math.sin(u*10)*.2,BD.z-.15,14,0,0,1,.7);h.hand(1,.2,1.0,.18,6);h.lean=.06},
out:h=>{INK.forEach(i=>{i.p=0;i.hold=0});BD.ex=0;BD.dirty=true;h.arms[0].eraser.visible=false}}];
// --- Prof. Pacelli: scrive al PC, guarda la classe, beve il caffè ---
const KB={x:5.7,z:-1.5,y:.82},MOUSE={x:6.1,z:-1.5},MUG={x:6.55,y:.8,z:-1.48};
const tmug=new THREE.Mesh(merge([cyl([.93,.93,.95],.037,.033,.09,0,0,0),cyl([.22,.12,.07],.031,.031,.004,0,.044,0),tor([.93,.93,.95],.026,.006,PI*1.4,.046,0,0,0,0,-PI*.7)]),PM);
tmug.position.set(MUG.x,MUG.y,MUG.z);sc.add(tmug);let mugW=0,mugT=0;
function typeHand(h,i,x,z,y,u,still){const ph=i*1.9+h.seed,tp=Math.sin(u*(9+i*1.3)+ph);
const jx=still?0:Math.sin(u*5.1+ph)*.02,jz=still?0:Math.sin(u*7.3+ph*2)*.012,dy=still?0:Math.max(0,tp)*.012;
h.handW(i,x+jx,y+dy,z+jz-h.fz*.07,14,0,-1,0,.35)}
const hx=(h,i)=>(i===1?1:-1)*h.dirx*.1;
const pacelli=[
{d:9.5,fn:(h,u)=>{h.goal.yaw=PI;h.look=_sw.set(5.85,1.1,-1.9);h.lean=.22;
typeHand(h,1,KB.x+hx(h,1),KB.z,KB.y,u);
if(u>6.5&&u<9.2)h.handW(0,MOUSE.x+Math.sin(u*2.2)*.02,KB.y,MOUSE.z-h.fz*.07+Math.cos(u*1.7)*.015,12,0,-1,0,.35);else typeHand(h,0,KB.x+hx(h,0),KB.z,KB.y,u)}},
{d:4,fn:(h,u)=>{h.goal.yaw=PI+Math.sin(u*.8)*.25;h.look=h.glance(9,3,8)||classPt(u,_sw);h.talk=u>.6&&u<3.2;h.lean=.1;
typeHand(h,1,KB.x+hx(h,1),KB.z,KB.y,u,true);typeHand(h,0,KB.x+hx(h,0),KB.z,KB.y,u,true);
if(u>1.5&&u<3){const s=Math.sin(u*4)*.03;h.hand(0,-.22,1.0+s,.35,7,0,1,0,.1)}}},
{d:7.5,fn:(h,u)=>{h.goal.yaw=PI;h.lean=.15;typeHand(h,1,KB.x+hx(h,1),KB.z,KB.y,u,true);
const gx=MUG.x-h.dirx*.045,gy=MUG.y+.012,gz=MUG.z-h.fz*.059;let mw=0,tl=0;h.W(-.04,1.2,.17,_h3);const mx=_h3.x,my=_h3.y,mz=_h3.z;
if(u<1.2){h.look=_sw.set(MUG.x,1,MUG.z);const q=u/1.2;h.handW(0,gx,gy+.1*(1-q),gz,10,1,0,0,0)}
else if(u<1.6){h.look=_sw.set(MUG.x,1,MUG.z);h.handW(0,gx,gy,gz,12,1,0,0,0);mw=clamp((u-1.35)/.25,0,1)}
else if(u<3){const q=(u-1.6)/1.4;mw=1;h.handW(0,gx+(mx-gx)*q,gy+(my-gy)*q,gz+(mz-gz)*q,8,1,0,0,.5*q);h.look=h.glance(9,2,7)||_sw.set(5.85,1.1,-1.9);tl=q*.35}
else if(u<4){mw=1;h.handW(0,mx,my,mz,9,1,0,0,.5);tl=.35+Math.sin((u-3)*3)*.3+.15;h.look=_sw.set(mx,1.25,mz)}
else if(u<5.3){const q=(u-4)/1.3;mw=1;h.handW(0,mx+(gx-mx)*q,my+(gy-my)*q,mz+(gz-mz)*q,8,1,0,0,.5*(1-q));tl=.35*(1-q);h.look=_sw.set(5.85,1.1,-1.9);mw=u>5?clamp((5.3-u)/.3,0,1):1}
else{typeHand(h,0,KB.x+hx(h,0),KB.z,KB.y,u,true);h.look=_sw.set(5.85,1.1,-1.9)}
mugW=damp(mugW,mw,30,1/60);mugT=tl;h.lean=.15-(u>3&&u<4?.1:0)},
out:h=>{mugW=0}},
{d:4.5,fn:(h,u)=>{h.goal.yaw=PI;h.look=_sw.set(5.85,1.15,-1.9);h.lean=.12;typeHand(h,1,KB.x+hx(h,1),KB.z,KB.y,u,true);
h.hand(0,-.05,1.2,.22,6,0,0,-1,.6);h.lean=.1;h.mood=.3}}];
// --- Studenti: scrivono, usano il mouse, chiacchierano e si stiracchiano ---
function student(idx,kx,partner){const kz=-7.72,mz=kz;
return(h,dt)=>{const g=GT%44,u=h.t,mine=idx===0;h.goal.yaw=0;h.lean=.2;
const chat=mine?(g>4&&g<9.5):(g>4.3&&g<10),talking=mine?(g>4.4&&g<7):(g>7.2&&g<9.6);
const stretch=!mine&&g>26&&g<30.5,mouse=mine?(g>15&&g<20):(g>33&&g<38);
h.look=_sw.set(kx,1.08,-7.5);
if(chat){const p=partner();h.look=_h3.set(p.R.position.x,1.2,p.R.position.z);h.twist=mine?.3:-.3;h.talk=talking;h.mood=.5;h.lean=.12}
const gl=h.glance(17,2,5);if(gl&&!chat&&!stretch)h.look=gl;
if(stretch){const q=Math.sin(clamp((g-26)/4.5,0,1)*PI);h.lean=.2-q*.45;h.look=_sw.set(kx,1.9,-8.3);h.talk=q>.5&&q<.95&&g>27.5;
h.hand(0,-.18,1.0+q*.62,-.05,5,0,0,-1,0);h.hand(1,.18,1.0+q*.62,-.05,5,0,0,-1,0)}
else{typeHand(h,0,kx+hx(h,0),kz,.82,u,chat);
if(mouse)h.handW(1,kx+.33+Math.sin(u*1.7)*.025,.82,mz-.07+Math.cos(u*2.3)*.02,12,0,-1,0,.35);else typeHand(h,1,kx+hx(h,1),kz,.82,u,chat)}}}

// ===== Studenti Francesco ed Enrico (seduti ai banchi) =====
const GM=['scuola/img/schermo-studente-1.jpg','scuola/img/schermo-studente-2.jpg'].map(u=>{const x=TL.load(u);x.encoding=THREE.sRGBEncoding;return new THREE.MeshBasicMaterial({toneMapped:false,map:x,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4})});
const VEN=spawn({name:'Prof. Venere',shirt:[.2,.34,.58],pants:[.1,.12,.18],shoes:[.05,.05,.05],hair:'short',hairc:[.1,.07,.05],sleeves:'rolled',top:'shirt',tie:[.55,.15,.2],badge:[.2,.45,.75],glasses:[.1,.1,.12],marker:[.1,.25,.85]},HOME.x,HOME.z,PI,(h,dt)=>STEP(h,venere,dt));
const PAC=spawn({name:'Prof. Pacelli',shirt:[.55,.2,.22],pants:[.2,.2,.22],shoes:[.05,.05,.05],hair:'gray',hairc:[.55,.53,.5],sleeves:'long',top:'shirt',seated:true,lean:.2,skin:[.84,.63,.5]},5.8,-.95,PI,(h,dt)=>STEP(h,pacelli,dt));
const GMX=[[5.5,-7.51,0,'Francesco',{shirt:[.09,.09,.11],pants:[.1,.15,.3],shoes:[.92,.92,.92],hair:'quiff',hairc:[.12,.07,.04],top:'hoodie',sleeves:'long'}],
[6.33,-7.51,1,'Enrico',{shirt:[.12,.45,.25],pants:[.16,.16,.18],shoes:[.05,.05,.05],hair:'swept',hairc:[.58,.4,.16],top:'tee',sleeves:'short',skin:[.9,.7,.56]}]];
const ST=[];
GMX.forEach(([mx,mz,gi,nm,col],i)=>{
const pg=new THREE.PlaneGeometry(.5,.29);pg.rotateY(Math.PI);const m=new THREE.Mesh(pg,GM[gi]);m.position.set(mx,1.035,mz-.008);sc.add(m);
const H=spawn(Object.assign({name:nm,sub:'Studente',seated:true,scale:.93,lean:.2},col),mx,mz-.82,0,(h,dt)=>stu[i](h,dt));ST.push(H)});
const stu=[student(0,5.5,()=>ST[1]),student(1,6.33,()=>ST[0])];
PEOPLE.forEach((h,i)=>{h.seed=i*1.7;h.fz=Math.cos(h.R.rotation.y)>0?1:-1;h.dirx=h.fz});

PAC.post=h=>{h.R.updateMatrixWorld(true);const a=h.arms[0];a.wr.localToWorld(_pt.set(-a.s*.045,-.06,0));const w=mugW;tmug.position.set(MUG.x+(_pt.x-MUG.x)*w,MUG.y+(_pt.y-MUG.y)*w,MUG.z+(_pt.z-MUG.z)*w);tmug.rotation.x=h.fz*mugT*w};

return {group:sc,P,EYE,move,ground,place,blocked,toDoor,toCam,toXYZ,entry,sections,where,doorsUpdate:(dt,q)=>{doorsUpdate(dt,q);peopleUpdate(dt);boardTick()}};