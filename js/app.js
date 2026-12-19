
const $=s=>document.querySelector(s),sheet=$('#sheet'),cv=$('#cv'),K={};
/* Tema natalizio automatico dal 1 dicembre al 10 gennaio (forzabile con ?natale=1 / ?natale=0) */
const XMAS=(()=>{const q=new URLSearchParams(location.search).get('natale');if(q!==null)return q!='0';const d=new Date();return d.getMonth()==11||(d.getMonth()==0&&d.getDate()<=10)})();
/* Robot personalizzato: il logo ISISS Matese è "cucito" sulla maglia del torso (stessa pelle, stessa luce, segue le animazioni) */
function brandRobot(m,srgb,hot){try{
const V=THREE.Vector3;m.updateMatrixWorld(true);
const L=[];m.traverse(o=>{if(o.isMesh&&!o.isSkinnedMesh&&o.parent&&o.parent.name.indexOf('Torso')==0)L.push(o)});
if(!L.length)return;
const W=L.map(tm=>{const P=tm.geometry.attributes.position,v=new V,r=[];for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(tm.matrixWorld);r.push(v.clone())}return r}),bb=new THREE.Box3();
W.forEach(r=>r.forEach(p=>bb.expandByPoint(p)));
const c=bb.getCenter(new V),w=bb.max.x-bb.min.x,h=bb.max.y-bb.min.y,d=Math.min(w*.75,h*.85),cy=c.y+h*.05,R=d*.62;
const cv=document.createElement('canvas');cv.width=cv.height=384;const tx=new THREE.CanvasTexture(cv);tx.anisotropy=8;if(srgb)tx.encoding=THREE.sRGBEncoding;
const im=new Image();im.onload=()=>{cv.getContext('2d').drawImage(im,32,32,320,320);tx.needsUpdate=true};im.src=LOGO;
const mt=new THREE.MeshStandardMaterial({map:tx,transparent:true,alphaTest:.5,roughness:.55,metalness:0,polygonOffset:true,polygonOffsetFactor:-6,polygonOffsetUnits:-6});
L.forEach((tm,li)=>{const g0=tm.geometry,ix=g0.index,Wl=W[li],n=Wl.length,uv=new Float32Array(n*2);
for(let i=0;i<n;i++){uv[i*2]=(Wl[i].x-c.x)/(d*1.2)+.5;uv[i*2+1]=(Wl[i].y-cy)/(d*1.2)+.5}
const idx=[],a=new V,b=new V,e=new V;
for(let t=0;t<ix.count;t+=3){const A=ix.getX(t),B=ix.getX(t+1),C=ix.getX(t+2);
a.subVectors(Wl[B],Wl[A]);b.subVectors(Wl[C],Wl[A]);e.crossVectors(a,b).normalize();
if(e.z<.25)continue;
if([A,B,C].some(k=>Math.hypot(Wl[k].x-c.x,Wl[k].y-cy)<R))idx.push(A,B,C)}
if(!idx.length)return;
const g=new THREE.BufferGeometry();['position','normal'].forEach(k=>g.setAttribute(k,g0.attributes[k]));
g.setAttribute('uv',new THREE.BufferAttribute(uv,2));g.setIndex(idx);
const sm=new THREE.Mesh(g,mt);sm.position.copy(tm.position);sm.quaternion.copy(tm.quaternion);sm.scale.copy(tm.scale);
tm.parent.add(sm);sm.frustumCulled=false;
if(hot){sm.userData.id='contatti';hot.push(sm)}});

// cappello di Natale
if(XMAS){let hb;m.traverse(o=>{if(!hb&&o.isBone&&o.name.indexOf('Head')==0&&o.name.indexOf('_end')<0)hb=o});let hg;m.traverse(o=>{if(!hg&&!o.isBone&&o.name==='Head'&&o.children.length)hg=o});
if(hb&&hg){const B=new THREE.Box3().setFromObject(hg),w=B.max.x-B.min.x,c=B.getCenter(new V),red=new THREE.MeshStandardMaterial({color:0x8a0c16,roughness:.8}),wh=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.9});
const G=new THREE.Group(),r=w*.3,ch=w*.5,cone=new THREE.Mesh(new THREE.ConeGeometry(r,ch,24,1,false),red);cone.position.y=ch/2;cone.rotation.z=-.0;G.add(cone);
const br=new THREE.Mesh(new THREE.TorusGeometry(r,w*.05,12,32),wh);br.rotation.x=Math.PI/2;br.position.y=w*.02;G.add(br);
const tip=new THREE.Mesh(new THREE.SphereGeometry(w*.07,16,12),wh);tip.position.set(0,ch,0);G.add(tip);
// la punta si piega all’indietro
cone.geometry.translate(0,0,0);G.rotation.x=-.32;G.position.set(c.x,B.max.y-w*.06,c.z+w*.02);hb.attach(G)}}
}catch(e){console.warn('brandRobot',e)}}

function openS(id){sheet.className='open'+(id?' one':'');document.querySelectorAll('#sheet section').forEach(s=>s.classList.toggle('on',s.id===id));sheet.scrollTop=0;if(id=='p-blender')blender()}
function closeS(){sheet.className=''} window.openS=openS;
$('#q').oninput=e=>{const v=e.target.value.trim().toLowerCase(),o=$('#qr');o.innerHTML='';if(v.length<2)return;let n=0;document.querySelectorAll('#sheet section').forEach(s=>{if(s.id=='p-ricerca'||s.id=='crediti')return;const t=s.textContent,i=t.toLowerCase().indexOf(v);if(i<0)return;n++;const li=document.createElement('li'),b=document.createElement('a');b.href='#';b.textContent=s.querySelector('h1,h2').textContent;b.onclick=ev=>{ev.preventDefault();openS(s.id)};li.append(b,' — …'+t.slice(Math.max(0,i-30),i+60)+'…');o.append(li)});if(!n)o.textContent='Nessun risultato.'};

(function(){const c=$('#gc'),g=c.getContext('2d'),N=15,Z=20;let sn,d,nd,f,tm,sc=0,run=0,hi=0;try{hi=+localStorage.getItem('isissHi')||0}catch(e){}$('#gh').textContent=hi;
function nf(){do f={x:Math.random()*N|0,y:Math.random()*N|0};while(sn.some(p=>p.x==f.x&&p.y==f.y))}
function dr(){g.fillStyle='#10241a';g.fillRect(0,0,300,300);g.fillStyle='#ffd040';g.fillRect(f.x*Z+3,f.y*Z+3,Z-6,Z-6);sn.forEach((p,i)=>{g.fillStyle=i?'#6fcf6f':'#c8ffc8';g.fillRect(p.x*Z+1,p.y*Z+1,Z-2,Z-2)})}
function st(){clearInterval(tm);sn=[{x:7,y:7},{x:6,y:7},{x:5,y:7}];d=nd={x:1,y:0};sc=0;$('#gs').textContent=0;nf();run=1;dr();tm=setInterval(tick,130)}
function tick(){if(!sheet.classList.contains('open')){clearInterval(tm);run=0;return}d=nd;const h={x:sn[0].x+d.x,y:sn[0].y+d.y};if(h.x<0||h.y<0||h.x>=N||h.y>=N||sn.some(p=>p.x==h.x&&p.y==h.y)){clearInterval(tm);run=0;if(sc>hi){hi=sc;$('#gh').textContent=hi;try{localStorage.setItem('isissHi',hi)}catch(e){}}g.fillStyle='rgba(0,0,0,.6)';g.fillRect(0,0,300,300);g.fillStyle='#fff';g.font='bold 24px Georgia';g.textAlign='center';g.fillText('Game over · '+sc,150,155);return}sn.unshift(h);if(h.x==f.x&&h.y==f.y){sc++;$('#gs').textContent=sc;nf()}else sn.pop();dr()}
function sd(x,y){if(x!=-d.x||y!=-d.y)nd={x,y}}
addEventListener('keydown',e=>{if(!run||!sheet.classList.contains('open'))return;const m={arrowleft:[-1,0],arrowright:[1,0],arrowup:[0,-1],arrowdown:[0,1],a:[-1,0],d:[1,0],w:[0,-1],s:[0,1]}[e.key.toLowerCase()];if(m){sd(m[0],m[1]);e.preventDefault()}});
let t0;c.addEventListener('pointerdown',e=>{t0={x:e.clientX,y:e.clientY}});c.addEventListener('pointerup',e=>{if(!t0)return;const x=e.clientX-t0.x,y=e.clientY-t0.y;if(Math.hypot(x,y)<20){if(!run)st();return}Math.abs(x)>Math.abs(y)?sd(Math.sign(x),0):sd(0,Math.sign(y))});
$('#gb').onclick=st;sn=[{x:7,y:7}];f={x:3,y:3};d=nd={x:1,y:0};dr()})();
/* Assistente IA integrato: funziona offline, senza server. Se il sito gira dentro Claude usa il modello, altrimenti risponde con le schede del museo. */
function localIA(q){
const n=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim(),qn=n(q),cnt=qn.split(' ').length;
if(/^(ciao|salve|buongiorno|buonasera|hey|ehi)\b/.test(qn)&&cnt<4)return 'Ciao! Sono ISISSMATESE IA, l’assistente del museo. Chiedimi dei progetti informatici degli studenti, di Matty, di Arcade o di come contattarci.';
if(/chi sei|cosa sei|come ti chiami|cosa sai fare/.test(qn))return 'Sono ISISSMATESE IA, l’assistente del museo virtuale dell’ISISS Piedimonte Matese, realizzato dagli studenti. Rispondo sulle informazioni delle sale del museo.';
if(/\b(matty|robot)\b/.test(qn))return 'Matty è il robot guida del museo: lo trovi sul piedistallo nell’atrio. Premi «Tour guidato» e ti accompagna tra i quadri dell’atrio e delle sale.';
if(/\bgrazie\b/.test(qn))return 'Prego! Se hai altre domande sul museo o sulla scuola, scrivimi pure.';
if(/indirizz|corsi|\bstudiare|che si studia|iscri/.test(qn))return 'L’indirizzo è Informatica e Web Design, il settore tecnologico dell’ISISS: programmazione, robotica, automazione e reti. I progetti degli studenti sono nella Sala 1 (ISISS Search, Community, SSC Napoli Demo, ISISS Blender) e nella Sala 3 (Arcade e IA).'
const stop=new Set('il lo la le gli i un una uno di a da in con su per tra fra e o che cosa come dove quando quale quali sono si del della dei delle al alla nei nel sul ce chi hai avete voi mi ti vi posso puoi vorrei sapere dimmi parlami info informazioni scuola istituto isiss'.split(' '));
const ws=qn.split(' ').filter(w=>w.length>2&&!stop.has(w)).map(w=>w.length>5?w.slice(0,w.length-2):w);
const secs=[...document.querySelectorAll('#sheet section')].filter(s=>!/^(p-ia|crediti|p-ricerca|intro)$/.test(s.id)).map(s=>{
const h=(s.querySelector('h1,h2')||{}).textContent||'',c=s.cloneNode(true);c.querySelectorAll('h1,h2,h3,input,canvas,button,#qr').forEach(e=>e.remove());
c.querySelectorAll('br').forEach(e=>e.replaceWith(' · '));c.querySelectorAll('li').forEach(e=>e.append('; '));c.querySelectorAll('p,div').forEach(e=>e.append(' '));const b=c.textContent.replace(/(Apri il progetto|Versione completa|Apri)\s*↗/g,'').replace(/;\s*$/,'').replace(/\s+/g,' ').trim(),t=' '+n(h+' '+b),hn=' '+n(h);
let sc=0;ws.forEach(w=>{let k=0,i=-1;while((i=t.indexOf(' '+w,i+1))>=0&&k<3)k++;sc+=k;if(hn.indexOf(' '+w)>=0)sc+=3});return{h,b,sc}}).filter(x=>x.sc>0&&x.b).sort((a,b)=>b.sc-a.sc);
if(!secs.length)return 'Su questo non ho informazioni nel museo. Prova a chiedere dei progetti degli studenti, di Matty o di Arcade, oppure chiama la segreteria allo 0823 911060.';
const cut=t=>{if(t.length<=380)return t;const k=t.slice(0,380),i=Math.max(k.lastIndexOf('. '),k.lastIndexOf('; '));return (i>120?k.slice(0,i+1):k)+'…'};
const top=secs.filter(x=>x.sc>=secs[0].sc*.6).slice(0,2);
return top.map(x=>x.h+': '+cut(x.b)).join('\n')}
/* ====== CONTENUTI DEI QUADRI ======
   Per ogni quadro si possono inserire:
     img:     foto (data:image/jpeg;base64,... oppure percorso relativo "foto/industriale.jpg")
     gallery: [altre foto mostrate nella scheda]
     video:   file .mp4 oppure link YouTube
     loop:    [elenco di .mp4] riprodotti in sequenza e in ciclo (nel quadro e nella scheda)
     cap:     didascalia
   Se un quadro non ha foto resta il disegno predefinito. */
const MEDIA={
programmazione:{img:'',gallery:[],video:'',loop:[],cap:''},
webdesign:{img:'',gallery:[],video:'',loop:[],cap:''},
robotica:{img:'',gallery:[],video:'',loop:[],cap:''},


'p-ricerca':{img:'',gallery:[],video:'',loop:[],cap:''},
'p-community':{img:'',gallery:[],video:'',loop:[],cap:''},
'p-ssc':{img:'',gallery:[],video:'',loop:[],cap:''},
'p-blender':{img:'',gallery:[],video:'',loop:[],cap:''},

'p-nonseisola':{img:'',gallery:[],video:'',loop:[],cap:''},
'p-natale':{img:'assets/img/natale-nativity.jpg',gallery:[],video:'',loop:[],np:['video/nativity1.mp4','video/nativity2.mp4','video/nativity3.mp4'],yt:['uFv_0USUM6Y','OeJbNHmjVwA','SJ1JfGol3HU'],cap:'Christmas Rewind · Nativity 1, 2 e 3'},
'p-arcade':{img:'',gallery:[],video:'',loop:[],cap:''},
'p-ia':{img:'',gallery:[],video:'',loop:['https://ia.isissmatese.com/images/bg/video1.mp4','https://ia.isissmatese.com/images/bg/video2.mp4'],cap:'ITI4Future · l’assistente dell’ITI G. Caso'}};
function mediaImg(k,cb){const m=MEDIA[k];if(!m||!m.img)return;const im=new Image();im.onload=()=>cb(im);im.onerror=()=>console.warn('foto non caricata',k);im.src=m.img}
function cover(g,im,w,h){const iw=im.videoWidth||im.width,ih=im.videoHeight||im.height,r=Math.max(w/iw,h/ih),dw=iw*r,dh=ih*r;g.drawImage(im,(w-dw)/2,(h-dh)/2,dw,dh)}
function mediaVid(k,cb){const m=MEDIA[k];if(!m||!m.loop||!m.loop.length)return;const v=document.createElement('video');v.muted=true;v.playsInline=true;v.crossOrigin='anonymous';v.preload='auto';let i=0,ok=0;v.src=m.loop[0];
v.onended=()=>{i=(i+1)%m.loop.length;v.src=m.loop[i];v.play().catch(()=>{})};
v.onplaying=()=>{ok=1};v.onerror=()=>{if(!ok&&i<m.loop.length-1){i++;v.src=m.loop[i];v.play().catch(()=>{})}};
const sc=document.createElement('canvas');sc.width=sc.height=2;const sg=sc.getContext('2d');
const t=setInterval(()=>{if(v.readyState<2||document.hidden)return;try{sg.drawImage(v,0,0,2,2);sg.getImageData(0,0,1,1);cb(v)}catch(e){clearInterval(t);console.warn('video non usabile come texture:',k)}},40);
v.play().catch(()=>addEventListener('pointerdown',()=>v.play().catch(()=>{}),{once:true}))}
function mediaSheets(){Object.keys(MEDIA).forEach(k=>{const m=MEDIA[k],s=document.getElementById(k);if(!s||!(m.img||m.video||(m.gallery&&m.gallery.length)||(m.loop&&m.loop.length)))return;
const f=document.createElement('figure'),yt=(m.video||'').match(/(?:youtu\.be\/|v=|embed\/)([\w-]{11})/);
if(m.loop&&m.loop.length){const v=document.createElement('video');let j=0;v.src=m.loop[0];v.muted=true;v.autoplay=true;v.controls=true;v.playsInline=true;v.preload='metadata';v.onended=()=>{j=(j+1)%m.loop.length;v.src=m.loop[j];v.play().catch(()=>{})};f.append(v)}
if(m.img&&!m.np){const i=document.createElement('img');i.src=m.img;i.alt=m.cap||'';i.loading='lazy';f.append(i)}
(m.gallery||[]).forEach(u=>{const i=document.createElement('img');i.src=u;i.alt='';i.loading='lazy';f.append(i)});
if(yt){const v=document.createElement('iframe');v.src='https://www.youtube-nocookie.com/embed/'+yt[1];v.allow='fullscreen';v.loading='lazy';v.title=m.cap||'Video';f.append(v)}
else if(m.video){const v=document.createElement('video');v.src=m.video;v.controls=true;v.playsInline=true;v.preload='metadata';f.append(v)}
if(m.cap){const c=document.createElement('figcaption');c.textContent=m.cap;f.append(c)}
const h=s.querySelector('h2');h?h.after(f):s.prepend(f)})}

/* Lettore Nativity: 3 video in loop, titolo prima di ognuno, avanti/indietro. Un solo <video> condiviso tra scheda e quadro 3D. */
const NP={i:0,v:null,card:0,ok:0,fail:0,t:0,key:''};
function npTitle(){return 'Nativity '+(NP.i+1)}
function npUI(){const l=document.getElementById('npl');if(l)l.textContent=npTitle()+' / '+MEDIA['p-natale'].np.length}
function npGo(n,play){const L=MEDIA['p-natale'].np,v=NP.v;if(!v)return;NP.i=((n%L.length)+L.length)%L.length;clearTimeout(NP.t);NP.card=1;v.pause();v.src=L[NP.i];v.load();npUI();
const o=document.querySelector('#npw .ytt');if(o){o.textContent=npTitle();o.classList.add('on')}
NP.t=setTimeout(()=>{NP.card=0;if(o)o.classList.remove('on');if(play!==false)v.play().catch(()=>{})},2600)}
function npInit(){if(NP.v)return;const L=MEDIA['p-natale'].np,v=NP.v=document.createElement('video');v.muted=true;v.playsInline=true;v.setAttribute('playsinline','');v.preload='auto';v.src=L[0];
v.onerror=()=>{if(!NP.ok){NP.fail=1;const s=document.getElementById('p-natale');s&&s.classList.add('nfail')}};
v.onloadeddata=()=>{NP.ok=1};v.onended=()=>npGo(NP.i+1);
v.ontimeupdate=()=>{const r=document.getElementById('nps');if(r&&v.duration&&!r.__d)r.value=v.currentTime/v.duration*1000};
NP.card=1;npUI();const o=document.querySelector('#npw .ytt');if(o){o.textContent=npTitle();o.classList.add('on')}
NP.t=setTimeout(()=>{NP.card=0;if(o)o.classList.remove('on');v.play().catch(()=>addEventListener('pointerdown',()=>v.play().catch(()=>{}),{once:true}))},2600)}
function mediaNP(){const m=MEDIA['p-natale'],s=document.getElementById('p-natale');if(!s||!m.np||!m.np.length)return;
const w=document.createElement('div');w.id='npw';w.innerHTML='<div class="ytt"></div>';
const c=document.createElement('div');c.id='npc';c.innerHTML='<button type="button" id="npp" aria-label="Video precedente">⏮</button><button type="button" id="npq" aria-label="Pausa o riproduci">⏯</button><button type="button" id="npn" aria-label="Video successivo">⏭</button><button type="button" id="npm" aria-label="Audio">🔇</button><span id="npl"></span><input id="nps" type="range" min="0" max="1000" value="0" aria-label="Posizione">';
const h=s.querySelector('h2');h?(h.after(w),w.after(c)):(s.prepend(c),s.prepend(w));npInit();w.prepend(NP.v);
const v=NP.v;$('#npp').onclick=()=>npGo(NP.i-1);$('#npn').onclick=()=>npGo(NP.i+1);$('#npq').onclick=()=>{if(NP.card)return;v.paused?v.play().catch(()=>{}):v.pause()};v.onclick=$('#npq').onclick;
$('#npm').onclick=()=>{v.muted=!v.muted;$('#npm').textContent=v.muted?'🔇':'🔊'};
const r=$('#nps');r.oninput=()=>{r.__d=1;if(v.duration)v.currentTime=r.value/1000*v.duration};r.onchange=()=>{r.__d=0}}
/* Playlist YouTube in loop con titolo «Nativity N» prima di ogni video */
let ytP=null,ytI=0,ytT=0;
function ytCard(n){const w=document.getElementById('ytw'),t=w&&w.querySelector('.ytt');if(!t)return;t.textContent='Nativity '+(n+1);t.classList.add('on');clearTimeout(ytT);ytT=setTimeout(()=>t.classList.remove('on'),2600)}
function ytInit(){const w=document.getElementById('ytw');if(!w)return;if(ytP){try{ytP.playVideo()}catch(e){}return}const ids=MEDIA['p-natale'].yt;
const mk=()=>{ytP=new YT.Player('ytp',{videoId:ids[0],playerVars:{autoplay:1,mute:1,playsinline:1,rel:0,modestbranding:1},events:{onReady:e=>{e.target.mute();e.target.playVideo();ytCard(0)},onStateChange:e=>{if(e.data===0){ytI=(ytI+1)%ids.length;ytCard(ytI);e.target.loadVideoById(ids[ytI])}}}})};
const plain=()=>{const f=document.createElement('iframe');f.src='https://www.youtube-nocookie.com/embed/'+ids[0]+'?playlist='+ids.slice(1).join(',')+'&loop=1&autoplay=1&mute=1&playsinline=1&rel=0';f.allow='autoplay; fullscreen';const o=document.getElementById('ytp');o&&o.replaceWith(f);ytP=f};
if(window.YT&&YT.Player)mk();else{window.onYouTubeIframeAPIReady=mk;const s=document.createElement('script');s.src='https://www.youtube.com/iframe_api';s.onerror=plain;document.head.append(s)}}
function mediaYT(){const m=MEDIA['p-natale'],s=document.getElementById('p-natale');if(!s||!m.yt||!m.yt.length)return;const w=document.createElement('div');w.id='ytw';w.innerHTML='<div id="ytp"></div><div class="ytt"></div>';const h=s.querySelector('h2');h?h.after(w):s.prepend(w)}
mediaYT();mediaNP();
const _openS=openS,_closeS=typeof closeS=='function'?closeS:null;
openS=function(id){_openS(id);if(id=='p-natale'){if(NP.fail)ytInit();else if(NP.v){NP.v.muted=false;const b=document.getElementById('npm');if(b)b.textContent='🔊';if(NP.v.paused&&!NP.card)NP.v.play().catch(()=>{})}}};
if(_closeS)closeS=function(){try{if(ytP&&ytP.pauseVideo)ytP.pauseVideo()}catch(e){}if(NP.v){NP.v.muted=true;const b=document.getElementById('npm');if(b)b.textContent='🔇'}_closeS.apply(this,arguments)};
mediaSheets();
const JV={x:0,y:0};(function(){const j=$('#js'),k=$('#jk');let id=null;const R=38;
function set(e){const r=j.getBoundingClientRect();let dx=e.clientX-r.left-r.width/2,dy=e.clientY-r.top-r.height/2;const m=Math.hypot(dx,dy);if(m>R){dx=dx/m*R;dy=dy/m*R}k.style.transform='translate('+dx+'px,'+dy+'px)';JV.x=dx/R;JV.y=dy/R}
j.onpointerdown=e=>{id=e.pointerId;j.setPointerCapture(id);set(e);e.preventDefault()};j.onpointermove=e=>{if(e.pointerId===id)set(e)};
j.onpointerup=j.onpointercancel=e=>{if(e.pointerId!==id)return;id=null;JV.x=JV.y=0;k.style.transform=''}})();
let ih=[],busy=0;
$('#if').onsubmit=async e=>{e.preventDefault();const q=$('#iq').value.trim();if(!q||busy)return;$('#iq').value='';const ic=$('#ic'),u=document.createElement('p'),a=document.createElement('p');u.textContent='Tu: '+q;a.textContent='IA: …';ic.append(u,a);ic.scrollTop=1e9;busy=1;
try{const sm=window.claude&&await claude.use('sample');if(!sm){a.textContent='IA: '+localIA(q);ih.push('Utente: '+q,'IA: '+a.textContent);return}
const kb=[...document.querySelectorAll('#sheet section')].filter(s=>!/^(p-ia|crediti)$/.test(s.id)).map(s=>s.textContent).join('\n');
const r=await sm('Sei ISISSMATESE IA, assistente del museo virtuale dell’ISISS Piedimonte Matese. Rispondi in italiano, in modo breve e cordiale (max 4 frasi). Per i fatti sulla scuola usa solo le informazioni qui sotto; se non le trovi dillo e suggerisci di chiamare lo 0823 911060.\n\nINFORMAZIONI:\n'+kb+'\n\nCONVERSAZIONE:\n'+ih.join('\n')+'\nUtente: '+q,{cache:false,onText:({text})=>{a.textContent='IA: '+text}});
a.textContent='IA: '+r.text;ih.push('Utente: '+q,'IA: '+r.text);ih=ih.slice(-8)}catch(x){a.textContent='IA: '+localIA(q)}finally{busy=0;ic.scrollTop=1e9}};
[['Che progetti ci sono?'],['Chi è Matty?'],['Cos’è ISISS Arcade?'],['Come vi contatto?']].forEach(([t])=>{const b=document.createElement('button');b.type='button';b.className='gb';b.style.cssText='margin:2px;padding:4px 10px;font-size:.85rem';b.textContent=t;b.onclick=()=>{$('#iq').value=t;$('#if').requestSubmit()};$('#is').append(b)});
let bv=0;
function blender(){if(bv||!THREE.GLTFLoader)return;bv=1;try{const c=$('#bc'),w=c.clientWidth,h=260,r=new THREE.WebGLRenderer({canvas:c,antialias:true});r.setSize(w,h,false);r.setPixelRatio(Math.min(devicePixelRatio,2));const s=new THREE.Scene(),cm=new THREE.PerspectiveCamera(40,w/h,.1,50);cm.position.set(0,.2,4.2);s.add(new THREE.HemisphereLight(0xffffff,0x555555,1.3));const dl=new THREE.DirectionalLight(0xffffff,1);dl.position.set(2,4,3);s.add(dl);let ry=0,dr=0,lx=0,mx,m;
c.onpointerdown=e=>{dr=1;lx=e.clientX;c.setPointerCapture(e.pointerId)};c.onpointermove=e=>{if(dr){ry+=(e.clientX-lx)*.01;lx=e.clientX}};c.onpointerup=c.onpointercancel=()=>dr=0;
ab(A.robot).then(b=>new THREE.GLTFLoader().parse(b,'',g=>{m=g.scene;const bb=new THREE.Box3().setFromObject(m),k=2.2/(bb.max.y-bb.min.y);m.scale.setScalar(k);m.position.y=-bb.min.y*k-1.1;brandRobot(m,0);s.add(m);mx=new THREE.AnimationMixer(m);const ba=$('#ba');g.animations.forEach(a=>{const b=document.createElement('button');b.textContent=a.name;b.onclick=()=>{mx.stopAllAction();mx.clipAction(a).reset().play()};ba.append(b)});const f=g.animations.find(a=>a.name=='Wave')||g.animations[0];if(f)mx.clipAction(f).play()}));
let l=performance.now();(function t(n){requestAnimationFrame(t);const d=Math.min((n-l)/1000,.05);l=n;if(!sheet.classList.contains('open'))return;if(!dr)ry+=d*.6;if(m)m.rotation.y=ry;if(mx)mx.update(d);r.render(s,cm)})(l)}catch(e){bv=0}}
$('#cl').onclick=closeS;
$('#tb').onclick=()=>sheet.classList.contains('open')?closeS():openS();
addEventListener('keydown',e=>{if(e.key==='Escape')closeS();if(/INPUT|TEXTAREA/.test(e.target.tagName)||sheet.classList.contains('open'))return;K[e.key.toLowerCase()]=1});
addEventListener('keyup',e=>{K[e.key.toLowerCase()]=0});
setTimeout(()=>{try{
const W=14,D=10,H=5,hot=[];
const R=new THREE.WebGLRenderer({canvas:cv,antialias:true});
R.setPixelRatio(Math.min(devicePixelRatio,2));R.shadowMap.enabled=true;R.outputEncoding=THREE.sRGBEncoding;R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=.7;R.shadowMap.type=THREE.PCFSoftShadowMap;
const S=new THREE.Scene();S.background=new THREE.Color(0x121722);S.fog=new THREE.FogExp2(0x121722,.012);
const C=new THREE.PerspectiveCamera(70,1,.1,60);
const RIG=new THREE.Group();S.add(RIG);RIG.add(C);R.xr.enabled=true;R.xr.setReferenceSpaceType('local-floor');R.xr.setFramebufferScaleFactor(.9);
function rs(){if(R.xr.isPresenting)return;R.setSize(cv.clientWidth,cv.clientHeight,false);C.aspect=cv.clientWidth/cv.clientHeight;C.updateProjectionMatrix()}
addEventListener('resize',rs);rs();
function tex(w,h,fn){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.anisotropy=4;t.encoding=THREE.sRGBEncoding;return t}
function label(a,b,w,h,bg,fg){return tex(w,h,g=>{g.fillStyle=bg;g.fillRect(0,0,w,h);g.strokeStyle=fg;g.lineWidth=3;g.strokeRect(6,6,w-12,h-12);g.fillStyle=fg;g.textAlign='center';g.font='bold '+h*.34+'px Georgia,serif';g.fillText(a,w/2,h*.52);g.font=h*.17+'px Georgia,serif';g.fillText(b,w/2,h*.8)})}
function art(k){const MK={i:'industriale',a:'agrario',h:'alberghiero'}[k],F=(g,w,h,im)=>{
const P={i:['#0b2a5b','#1e6fd9','Tecnologia'],a:['#173d1c','#7fb83a','Terra'],h:['#5b0f14','#e0a43a','Ospitalità']}[k];
const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,P[0]);gr.addColorStop(1,P[1]);g.fillStyle=gr;g.fillRect(0,0,w,h);
if(im)cover(g,im,w,h);else{let sd=11;const r=()=>(sd=(sd*16807)%2147483647)/2147483647,W=a=>'rgba(255,255,255,'+a+')',C=(x,y,q,f)=>{g.beginPath();g.arc(x,y,q,0,7);f?g.fill():g.stroke()},L=(a,b,c,d)=>{g.beginPath();g.moveTo(a,b);g.lineTo(c,d);g.stroke()};
g.lineWidth=3;g.strokeStyle=W(.6);g.fillStyle='#fff';
function gear(x,y,R,n,a0){g.beginPath();for(let i=0;i<n*2;i++){const a=a0+i*Math.PI/n,q=i%2?R*.8:R;g.lineTo(x+Math.cos(a-.12)*q,y+Math.sin(a-.12)*q);g.lineTo(x+Math.cos(a+.12)*q,y+Math.sin(a+.12)*q)}g.closePath();g.stroke();C(x,y,R*.35)}
if(k=='i'){g.lineWidth=2;g.strokeStyle=W(.32);for(let i=0;i<16;i++){let x=24+i*31,y=30;g.beginPath();g.moveTo(x,y);for(let j=0;j<6;j++){y+=36+r()*46;g.lineTo(x,y);x+=(r()-.5)*70;g.lineTo(x,y)}g.stroke();g.fillStyle=W(.5);C(x,y,5,1)}
g.lineWidth=4;g.strokeStyle=W(.75);g.fillStyle='rgba(8,30,70,.75)';g.fillRect(176,150,160,160);g.strokeRect(176,150,160,160);g.strokeRect(206,180,100,100);for(let i=0;i<6;i++){const o=190+i*26;L(o,150,o,126);L(o,310,o,334);L(176,o-10+4,152,o-10+4);L(336,o-10+4,360,o-10+4)}
g.font='bold 34px monospace';g.fillStyle=W(.85);g.textAlign='center';g.fillText('ISISS',256,240);g.lineWidth=3;g.strokeStyle=W(.55);gear(110,420,58,10,0);gear(210,490,36,8,.2);gear(400,400,72,12,.1);gear(330,520,30,8,0)}
if(k=='a'){const sg=g.createRadialGradient(370,150,10,370,150,220);sg.addColorStop(0,'rgba(255,240,160,.95)');sg.addColorStop(.25,'rgba(255,229,138,.55)');sg.addColorStop(1,'rgba(255,229,138,0)');g.fillStyle=sg;g.fillRect(0,0,w,h);g.fillStyle='#ffe58a';C(370,150,52,1);
[['#2f6b2c',250],['#3f8a30',300],['#58a63a',350]].forEach(([c,y],i)=>{g.fillStyle=c;g.beginPath();g.moveTo(0,y+40);for(let x=0;x<=w;x+=16)g.lineTo(x,y+Math.sin(x/90+i*2)*26);g.lineTo(w,h);g.lineTo(0,h);g.fill()});
g.strokeStyle='rgba(20,60,20,.55)';g.lineWidth=3;for(let i=-9;i<=9;i++)L(256+i*10,372,256+i*70,h);for(let j=0;j<5;j++){const y=390+j*j*8+j*14;L(0,y,w,y)}
g.strokeStyle='rgba(240,215,110,.9)';g.fillStyle='rgba(240,215,110,.9)';for(let i=0;i<9;i++){const x=20+i*58+r()*20,y=h-110-r()*20;g.lineWidth=3;g.beginPath();g.moveTo(x,h);g.quadraticCurveTo(x+8,y+50,x+(r()-.5)*14,y);g.stroke();for(let j=0;j<5;j++){g.beginPath();g.ellipse(x+(j%2?5:-5),y+j*11,4,8,j%2?.5:-.5,0,7);g.fill()}}}
if(k=='h'){g.fillStyle=W(.07);for(let i=0;i<28;i++)C(r()*w,r()*300,1.5+r()*2.5,1);g.strokeStyle=W(.35);g.lineWidth=2;for(let i=0;i<9;i++){const x=30+i*56;g.beginPath();g.moveTo(x,0);g.quadraticCurveTo(x+28,26+(i%2)*10,x+56,0);g.stroke()}g.fillStyle='rgba(255,225,140,.9)';for(let i=0;i<9;i++)C(30+i*56+28,28+(i%2)*10,5,1);
g.lineWidth=4;g.strokeStyle=W(.85);g.fillStyle=W(.12);g.beginPath();g.arc(256,360,120,Math.PI,0);g.closePath();g.fill();g.stroke();C(256,230,10,1);L(120,360,392,360);g.beginPath();g.ellipse(256,376,170,16,0,0,7);g.stroke();
g.strokeStyle=W(.45);g.lineWidth=3;for(let i=0;i<3;i++){g.beginPath();g.moveTo(206+i*50,205);g.bezierCurveTo(186+i*50,180,226+i*50,160,206+i*50,135);g.stroke()}
g.strokeStyle=W(.8);g.lineWidth=4;g.beginPath();g.moveTo(70,430);g.lineTo(70,520);g.stroke();for(let i=0;i<3;i++)L(58+i*12,430,58+i*12,458);g.beginPath();g.arc(70,458,12,0,Math.PI);g.stroke();g.beginPath();g.moveTo(442,430);g.quadraticCurveTo(470,470,442,500);g.lineTo(442,520);g.stroke();
g.beginPath();g.moveTo(190,430);g.quadraticCurveTo(190,480,256,480);g.quadraticCurveTo(322,480,322,430);g.closePath();g.stroke();L(256,480,256,525);L(226,525,286,525)}
}
g.fillStyle='rgba(0,0,0,.35)';g.fillRect(0,h-120,w,120);
g.fillStyle='#fff';g.textAlign='center';g.font='bold 60px Georgia,serif';g.fillText(P[2],w/2,h-50)};const t=tex(512,640,(g,w,h)=>F(g,w,h,null));mediaImg(MK,im=>{F(t.image.getContext('2d'),512,640,im);t.needsUpdate=true});return t}
function artI(k){const F=(g,w,h,im)=>{
const P={programmazione:['#06122e','#1b4fd8','Programmazione'],webdesign:['#2a0f4a','#d6409f','Web Design'],robotica:['#052a33','#13b5a5','Robotica e IA']}[k];
const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,P[0]);gr.addColorStop(1,P[1]);g.fillStyle=gr;g.fillRect(0,0,w,h);
if(im)cover(g,im,w,h);else{let sd=5;const r=()=>(sd=(sd*16807)%2147483647)/2147483647,W=a=>'rgba(255,255,255,'+a+')',C=(x,y,q,f)=>{g.beginPath();g.arc(x,y,q,0,7);f?g.fill():g.stroke()},L=(a,b,c,d)=>{g.beginPath();g.moveTo(a,b);g.lineTo(c,d);g.stroke()};g.lineWidth=3;
if(k=='programmazione'){const Q=['#7fd1ff','#ffd479','#b6f27a','#ff8fb1','#d0d6e6'];g.globalAlpha=.75;for(let i=0;i<12;i++){let x=34+(i%4)*24;const y=52+i*32;for(let j=0;j<3;j++){const l=24+r()*80|0;g.fillStyle=Q[r()*5|0];g.fillRect(x,y,l,12);x+=l+10}}g.globalAlpha=1;g.font='bold 170px monospace';g.fillStyle=W(.2);g.textAlign='center';g.fillText('</>',w/2,h*.64)}
if(k=='webdesign'){g.strokeStyle=W(.8);g.fillStyle=W(.1);g.beginPath();g.rect(56,110,400,300);g.fill();g.stroke();L(56,150,456,150);g.fillStyle=W(.8);[78,98,118].forEach(x=>C(x,130,6,1));g.strokeStyle=W(.5);g.strokeRect(80,176,150,100);g.strokeRect(250,176,182,44);for(let i=0;i<4;i++)L(250,244+i*22,432-i*30,244+i*22);g.strokeRect(80,296,352,84);
['#ffd479','#7fd1ff','#b6f27a','#ff8fb1'].forEach((c,i)=>{g.fillStyle=c;C(110+i*44,440,15,1)});g.fillStyle='#fff';g.beginPath();g.moveTo(380,300);g.lineTo(380,350);g.lineTo(393,338);g.lineTo(404,360);g.lineTo(413,355);g.lineTo(402,334);g.lineTo(420,332);g.closePath();g.fill()}
if(k=='robotica'){const Ls=[[3,90],[4,200],[4,310],[2,420]],N=[];Ls.forEach(([n,x],li)=>{N[li]=[];for(let i=0;i<n;i++)N[li].push([x+30,120+(i+.5)*(290/n)])});g.strokeStyle=W(.28);for(let l=0;l<3;l++)N[l].forEach(a=>N[l+1].forEach(b=>L(a[0],a[1],b[0],b[1])));g.fillStyle=W(.85);N.forEach(l=>l.forEach(([x,y])=>{C(x,y,13,1)}));g.strokeStyle=W(.7);g.beginPath();g.rect(206,420,100,70);g.stroke();C(236,455,9);C(276,455,9);L(256,420,256,404);C(256,398,6,1)}}
g.fillStyle='rgba(0,0,0,.38)';g.fillRect(0,h-120,w,120);g.fillStyle='#fff';g.textAlign='center';g.font='bold 48px Georgia,serif';g.fillText(P[2],w/2,h-45)};
const t=tex(512,640,(g,w,h)=>F(g,w,h,null));mediaImg(k,im=>{F(t.image.getContext('2d'),512,640,im);t.needsUpdate=true});return t}
function M(c){return new THREE.MeshStandardMaterial({color:c,roughness:.9})}
function box(w,h,d,m,x,y,z){const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);b.position.set(x,y,z);S.add(b);return b}
function pl(t,w,h,x,y,z,ry,id){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t}));m.position.set(x,y,z);m.rotation.y=ry;S.add(m);if(id){m.userData.id=id;hot.push(m)}return m}

// ambiente per riflessi
(function(){const c=document.createElement('canvas');c.width=512;c.height=256;const g=c.getContext('2d'),gr=g.createLinearGradient(0,0,0,256);gr.addColorStop(0,'#fff6e4');gr.addColorStop(.45,'#d9c8a6');gr.addColorStop(.55,'#8a7a62');gr.addColorStop(1,'#3a3128');g.fillStyle=gr;g.fillRect(0,0,512,256);g.fillStyle='#fffbe8';for(let i=0;i<6;i++)g.fillRect(i*85+10,70,50,50);const t=new THREE.CanvasTexture(c);t.mapping=THREE.EquirectangularReflectionMapping;t.encoding=THREE.sRGBEncoding;const pm=new THREE.PMREMGenerator(R);S.environment=pm.fromEquirectangular(t).texture;pm.dispose()})();
// luci del museo (la geometria viene dal modello GLB creato in Blender)
/* Illuminazione realistica: luce d'ambiente morbida con rimbalzo caldo dal pavimento, punti luce allineati alle plafoniere del modello
   (decadimento quadratico), faretti con penombra sui quadri e un faro con ombre morbide sul robot. */
const LOW=matchMedia('(pointer:coarse)').matches,WARM=0xffe2bd,YP=H-.28;
S.add(new THREE.HemisphereLight(0xfff1dc,0x6a5136,.46));
[-4,0,4].forEach(x=>{const l=new THREE.PointLight(WARM,.65,15,2);l.position.set(x,YP,0);S.add(l)});
[-7,7].forEach(z=>{const l=new THREE.PointLight(WARM,.6,14,2);l.position.set(8.5,YP,z);S.add(l)});
[-12,0,12].forEach(z=>[13,21].forEach(x=>{const l=new THREE.PointLight(WARM,1.0,16,2);l.position.set(x,YP,z);S.add(l)}));
function spot(x,y,z,tx,ty,tz,I,dist,ang,shadow){const l=new THREE.SpotLight(0xfff0d6,I,dist,ang,.75,2);l.position.set(x,y,z);l.target.position.set(tx,ty,tz);S.add(l,l.target);if(shadow){l.castShadow=true;l.shadow.mapSize.set(1024,1024);l.shadow.bias=-.0004;l.shadow.normalBias=.03;l.shadow.radius=4;l.shadow.camera.near=.5;l.shadow.camera.far=dist}return l}
[-3.6,0,3.6].forEach(x=>spot(x,H-.2,-D/2+2.4,x,2,-D/2,2.4,10,.5));
spot(0,H-.2,3.4,0,.9,-.5,2.6,9,.42,true);
if(!LOW){[12.8,17,21.2].forEach(x=>spot(x,H-.2,-14.4,x,2.1,-16.9,2.2,9,.5));spot(17,H-.2,-9.6,17,2.1,-7.1,2.2,9,.5);[14.9,19.1].forEach(x=>spot(x,H-.2,9.6,x,2.1,7.1,2.2,9,.5))}
/* Atmosfera tech: schermi con codice che scorre nel corridoio, pulviscolo luminoso, bagliore sotto il robot, pavimento a scacchi più scuro e freddo */
const SNIP=['const museo = new Museo("ISISS");','function cammina(x, z) {','  if (!okp(x, z)) return false;','  return true;','}','for (let i = 0; i < sale; i++) {','  luci[i].accendi();','}','<div class="quadro">Progetti</div>','SELECT * FROM progetti;','git commit -m "nuova sala"','import { Robot } from "matty";','while (visitatore) apprendi();','async function ia(domanda) {','  return await modello(domanda);','.sala { display: grid; }','if (snake.mangia(punto)) score++;','$ npm run build','print("Hello, ISISS!")','robot.saluta();'],SCR=[];
[[7.1,-9,1],[7.1,9,1],[9.9,-6,-1],[9.9,6,-1]].forEach(([wx,z,d],i)=>{const c2=document.createElement('canvas');c2.width=512;c2.height=288;const tx=new THREE.CanvasTexture(c2);tx.encoding=THREE.sRGBEncoding;
const m=new THREE.Mesh(new THREE.PlaneGeometry(2,1.125),new THREE.MeshBasicMaterial({map:tx}));m.position.set(wx+d*.065,2.3,z);m.rotation.y=d*Math.PI/2;S.add(m);
const fr=new THREE.Mesh(new THREE.BoxGeometry(.06,1.24,2.12),new THREE.MeshStandardMaterial({color:0x14100c,roughness:.5,metalness:.6}));fr.position.set(wx+d*.03,2.3,z);S.add(fr);
SCR.push({g:c2.getContext('2d'),tx,o:i*5})});
if(!LOW){const pg=new THREE.PointLight(0x4aa3ff,.7,4,2);pg.position.set(0,.25,.9);S.add(pg)}
let scrT=0;function drawScr(t){SCR.forEach(s=>{const g=s.g;g.fillStyle='#04121a';g.fillRect(0,0,512,288);g.font='15px monospace';g.textBaseline='top';const off=(t/45+s.o*40)%(SNIP.length*20),n=Math.ceil(288/20)+1;
for(let i=0;i<n;i++){const y=i*20-off%20,li=(Math.floor(off/20)+i)%SNIP.length,ln=SNIP[li];g.fillStyle='rgba(54,214,255,.35)';g.fillText(String(li+1).padStart(2,'0'),10,y);g.fillStyle=/^\s*(function|const|for|if|while|async|import|return)/.test(ln)?'#7fe7a6':/^[<.$]/.test(ln)?'#ffd479':'#bfe9ff';g.fillText(ln,40,y)}
g.fillStyle='rgba(54,214,255,.07)';for(let y=0;y<288;y+=4)g.fillRect(0,y,512,1);s.tx.needsUpdate=true})}
const PN=LOW?220:420,PP=new Float32Array(PN*3),PS=[],PB=[[-6.5,6.5,-4.5,4.5],[10.5,23.5,-16.5,-7.5],[10.5,23.5,7.5,16.5],[7.7,9.3,-16,16]];
for(let i=0;i<PN;i++){const b=PB[i%4];PP[i*3]=b[0]+Math.random()*(b[1]-b[0]);PP[i*3+1]=.3+Math.random()*4.3;PP[i*3+2]=b[2]+Math.random()*(b[3]-b[2]);PS.push(.03+Math.random()*.05)}
const pgm=new THREE.BufferGeometry();pgm.setAttribute('position',new THREE.BufferAttribute(PP,3));
const pts=new THREE.Points(pgm,new THREE.PointsMaterial({color:0xcfe8ff,size:.05,map:(()=>{const c=document.createElement('canvas');c.width=c.height=32;const g=c.getContext('2d'),r=g.createRadialGradient(16,16,0,16,16,16);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,32,32);return new THREE.CanvasTexture(c)})(),transparent:true,opacity:.6,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));pts.frustumCulled=false;S.add(pts);
function atmo(t,dt){for(let i=0;i<PN;i++){let y=PP[i*3+1]+PS[i]*dt;if(y>4.7)y=.3;PP[i*3+1]=y;PP[i*3]+=Math.sin(t/2600+i)*.0012}pgm.attributes.position.needsUpdate=true;if(room<2&&t-scrT>90){scrT=t;drawScr(t)}}
const kn=new THREE.Mesh(new THREE.SphereGeometry(.01),new THREE.MeshBasicMaterial({visible:false}));kn.userData.id='contatti';hot.push(kn);S.add(kn);
// albero di Natale
const T=new THREE.Group();T.position.set(-5.6,0,3.5);S.add(T);
function cone(r,h,y,c){const m=new THREE.Mesh(new THREE.ConeGeometry(r,h,16),M(c));m.position.y=y;T.add(m)}
cone(.9,1.3,.9,0x1f6b34);cone(.7,1.1,1.6,0x24803c);cone(.5,.9,2.2,0x2a9446);
const tr=new THREE.Mesh(new THREE.CylinderGeometry(.1,.1,.4),M(0x5a3a22));tr.position.y=.2;T.add(tr);
/* addobbi: puntale a stella, tinsel dorato, palline, lucine che brillano, gonna e regali */
const TT=[[.25,1.55,.9],[1.05,2.15,.7],[1.75,2.65,.5]],trad=y=>Math.max(0,...TT.map(([a,b,q])=>y>=a&&y<=b?q*(b-y)/(b-a):0)),TW=[],SG=new THREE.SphereGeometry(1,10,8);
const onT=(y,a,k,o)=>[Math.cos(a)*(trad(y)*k+o),y,Math.sin(a)*(trad(y)*k+o)];
const tm2=new THREE.MeshStandardMaterial({color:0xffd24a,metalness:.8,roughness:.3,emissive:0x6a4a00});
for(let i=0;i<170;i++){const u=i/169,y=.45+u*2.0,g=new THREE.Mesh(SG,tm2);g.scale.setScalar(.022);g.position.set(...onT(y,u*Math.PI*9,1.04,.02));T.add(g)}
const BC=[0xd32f2f,0xffc107,0x1e88e5,0xe0e0e0,0x8e24aa];
for(let i=0;i<32;i++){const y=.5+Math.random()*1.95,b=new THREE.Mesh(SG,new THREE.MeshStandardMaterial({color:BC[i%5],metalness:.65,roughness:.18,emissive:BC[i%5],emissiveIntensity:.15}));b.scale.setScalar(.05+Math.random()*.035);b.position.set(...onT(y,Math.random()*6.283,1.06,.03));T.add(b)}
const LC=[0xff4040,0xffd040,0x40c0ff,0x60ff80,0xff80e0];
for(let i=0;i<48;i++){const y=.4+Math.random()*2.1,c=new THREE.Color(LC[i%5]),l=new THREE.Mesh(SG,new THREE.MeshBasicMaterial({color:c.clone()}));l.scale.setScalar(.034);l.position.set(...onT(y,Math.random()*6.283,1.08,.03));T.add(l);TW.push({m:l,c:c,p:Math.random()*6.283,s:.002+Math.random()*.004})}
function twk(t){TW.forEach(o=>{const k=.25+.75*(.5+.5*Math.sin(t*o.s+o.p));o.m.material.color.copy(o.c).multiplyScalar(k*1.8);o.m.scale.setScalar(.026+.014*k)})}
const tg=new THREE.PointLight(0xffc27a,.7,4.5);tg.position.set(0,1.5,.2);T.add(tg);
const sh=new THREE.Shape();for(let i=0;i<10;i++){const a=Math.PI/2+i*Math.PI/5,q=i%2?.07:.17;i?sh.lineTo(Math.cos(a)*q,Math.sin(a)*q):sh.moveTo(Math.cos(a)*q,Math.sin(a)*q)}sh.closePath();
const sg=new THREE.ExtrudeGeometry(sh,{depth:.05,bevelEnabled:false});sg.translate(0,0,-.025);
const st=new THREE.Mesh(sg,new THREE.MeshStandardMaterial({color:0xffd24a,emissive:0xffb300,emissiveIntensity:.9,metalness:.5,roughness:.3}));st.position.y=2.82;T.add(st);
const sk=new THREE.Mesh(new THREE.CylinderGeometry(.95,1.02,.06,32),M(0xb71c1c));sk.position.y=.03;T.add(sk);
const rim=new THREE.Mesh(new THREE.TorusGeometry(1,.03,8,40),M(0xf5f5f5));rim.rotation.x=Math.PI/2;rim.position.y=.06;T.add(rim);
[[1.05,.35,.38,0xc62828,0xffd54f,.3],[.8,-.9,.3,0x1565c0,0xf5f5f5,.5],[1.4,-.4,.26,0x2e7d32,0xff8a80,.2],[-.15,1.2,.34,0x7b1fa2,0xffd54f,.8],[.6,1.1,.24,0xf9a825,0xc62828,.1]].forEach(([x,z,s,c1,c2,ry])=>{const g=new THREE.Group(),h=s*.85,bx=new THREE.Mesh(new THREE.BoxGeometry(s,h,s),M(c1));bx.position.y=h/2;g.add(bx);
const r1=new THREE.Mesh(new THREE.BoxGeometry(s*1.03,h*1.01,s*.16),M(c2)),r2=new THREE.Mesh(new THREE.BoxGeometry(s*.16,h*1.01,s*1.03),M(c2));r1.position.y=r2.position.y=h/2;g.add(r1,r2);
const bw=new THREE.Mesh(SG,M(c2));bw.scale.set(s*.14,s*.09,s*.14);bw.position.y=h+s*.04;g.add(bw);g.position.set(x,0,z);g.rotation.y=ry;T.add(g)});
// Sala 1: Progetti
const OX=40,PJ=[['p-ricerca','ISISS Search','Il motore di ricerca','#0b2a5b','#1e6fd9'],['p-community','ISISS Matese Community','Il social network','#5b0f14','#e0a43a'],['p-ssc','SSC Napoli Demo','Web design','#14233f','#4aa3df'],['p-blender','ISISS Blender','Grafica 3D','#2a1a4a','#c06b2c'],['p-nonseisola','Non Sei Sola','Contro la violenza sulle donne','#4a1038','#d9487a'],['p-natale','Christmas Rewind','La linea del tempo dei Natali','#173d1c','#c0392b']];
function cardBg(g,id,w,h){let sd=7;const r=()=>(sd=(sd*16807)%2147483647)/2147483647,W='rgba(255,255,255,',L=(a,b,c,d)=>{g.beginPath();g.moveTo(a,b);g.lineTo(c,d);g.stroke()},C=(x,y,q,f)=>{g.beginPath();g.arc(x,y,q,0,7);f?g.fill():g.stroke()};
g.lineWidth=3;g.strokeStyle=W+'.35)';g.fillStyle=W+'.35)';
if(id=='p-ricerca'){for(let i=0;i<5;i++){g.fillStyle=W+'.12)';g.fillRect(40,60+i*60,300+r()*200,16);g.fillRect(40,80+i*60,200+r()*160,8)}g.strokeStyle=W+'.5)';g.lineWidth=12;C(590,170,92);L(655,235,720,300);g.lineWidth=3;for(let i=0;i<12;i++){C(60+r()*640,40+r()*400,3+r()*4,1)}}
else if(id=='p-community'){const P=[];for(let i=0;i<16;i++)P.push([60+r()*650,40+r()*400]);P.forEach((a,i)=>P.forEach((b,j)=>{if(j>i&&Math.hypot(a[0]-b[0],a[1]-b[1])<230)L(a[0],a[1],b[0],b[1])}));P.forEach(([x,y])=>{g.fillStyle=W+'.45)';C(x,y,16,1);g.fillStyle=W+'.7)';C(x,y-5,6,1)})}
else if(id=='p-ssc'){g.strokeStyle=W+'.45)';g.strokeRect(70,50,628,380);L(70,100,698,100);[100,125,150].forEach(x=>C(x,75,7,1));g.strokeRect(100,125,200,120);g.strokeRect(330,125,340,50);for(let i=0;i<4;i++)L(330,205+i*28,330+260-i*30,205+i*28);g.font='bold 120px monospace';g.fillStyle=W+'.2)';g.fillText('</>',384,400)}
else if(id=='p-blender'){g.strokeStyle=W+'.4)';for(let i=-8;i<=8;i++){L(384+i*44,300,384+i*120,480);}for(let j=0;j<5;j++){const y=300+j*j*8+j*20;L(0,y,768,y)}const o=[[260,120],[470,120],[470,300],[260,300]],p=[[320,70],[530,70],[530,250],[320,250]];g.strokeStyle=W+'.6)';[o,p].forEach(q=>{g.beginPath();q.forEach((a,i)=>i?g.lineTo(a[0],a[1]):g.moveTo(a[0],a[1]));g.closePath();g.stroke()});o.forEach((a,i)=>L(a[0],a[1],p[i][0],p[i][1]))}
else if(id=='p-nonseisola'){g.strokeStyle=W+'.45)';for(let i=0;i<5;i++)C(384,230,60+i*55);g.lineWidth=26;g.strokeStyle=W+'.55)';g.beginPath();g.moveTo(384,250);g.bezierCurveTo(250,170,300,40,384,90);g.bezierCurveTo(470,40,520,170,384,250);g.stroke();g.beginPath();g.moveTo(384,250);g.lineTo(310,420);g.moveTo(384,250);g.lineTo(460,420);g.stroke()}
else if(id=='p-natale'){for(let i=0;i<70;i++){g.fillStyle=W+(.2+r()*.5)+')';C(r()*768,r()*480,1.5+r()*3,1)}g.strokeStyle=W+'.5)';L(40,420,730,420);[110,260,410,560,690].forEach((x,i)=>{g.fillStyle=i%2?'rgba(192,57,43,.8)':'rgba(255,255,255,.55)';C(x,420,13,1);g.fillStyle=W+'.18)';const s=60+i*8;g.beginPath();g.moveTo(x,420-s*1.9);g.lineTo(x-s*.6,420-s*.6);g.lineTo(x+s*.6,420-s*.6);g.fill();g.beginPath();g.moveTo(x,420-s*1.4);g.lineTo(x-s*.8,420-s*.1);g.lineTo(x+s*.8,420-s*.1);g.fill()})}
else if(id=='p-arcade'){g.strokeStyle=W+'.1)';g.lineWidth=1;for(let x=0;x<=768;x+=32)L(x,0,x,480);for(let y=0;y<=480;y+=32)L(0,y,768,y);g.fillStyle='rgba(111,207,111,.55)';const sn=[[3,12],[4,12],[5,12],[6,12],[6,11],[6,10],[7,10],[8,10],[9,10],[9,9],[9,8]];sn.forEach(([a,b])=>g.fillRect(a*32+2,b*32+2-96,28,28));g.fillStyle='rgba(200,255,200,.8)';g.fillRect(9*32+2,8*32+2-96,28,28);g.fillStyle='rgba(255,208,64,.85)';g.fillRect(16*32+6,3*32+6,20,20);g.fillRect(20*32+6,11*32+6,20,20);for(let i=0;i<20;i++){g.fillStyle=W+'.5)';g.fillRect(r()*740,r()*200,4,4)}}
else if(id=='p-ia'){const P=[[90,240],[260,110],[260,240],[260,370],[500,110],[500,240],[500,370],[680,240]];g.strokeStyle=W+'.25)';g.lineWidth=2;P.forEach((a,i)=>P.forEach((b,j)=>{if(b[0]>a[0]&&b[0]-a[0]<260)L(a[0],a[1],b[0],b[1])}));P.forEach(([x,y])=>{g.fillStyle=W+'.55)';C(x,y,14,1);g.strokeStyle=W+'.35)';C(x,y,24)});g.fillStyle=W+'.8)';[[620,70],[90,380],[700,400]].forEach(([x,y])=>{g.beginPath();g.moveTo(x,y-24);g.lineTo(x+7,y-7);g.lineTo(x+24,y);g.lineTo(x+7,y+7);g.lineTo(x,y+24);g.lineTo(x-7,y+7);g.lineTo(x-24,y);g.lineTo(x-7,y-7);g.fill()})}
g.fillStyle='rgba(0,0,0,.38)';g.fillRect(0,h*.22,w,h*.5)}
function card(t,u,c1,c2,id){const F=(g,w,h,im,uu)=>{const gr=g.createLinearGradient(0,0,w,h);gr.addColorStop(0,c1);gr.addColorStop(1,c2);g.fillStyle=gr;g.fillRect(0,0,w,h);if(im){cover(g,im,w,h);g.fillStyle='rgba(0,0,0,.38)';g.fillRect(0,h*.22,w,h*.5)}else cardBg(g,id,w,h);g.fillStyle='#fff';g.textAlign='center';g.font='bold 50px Georgia,serif';g.fillText(t,w/2,h*.42);g.font='28px Georgia,serif';g.fillText(uu||u,w/2,h*.56);g.fillStyle='rgba(0,0,0,.45)';g.fillRect(w/2-170,h*.76,340,56);g.fillStyle='#fff';g.font='bold 28px Georgia,serif';g.fillText((/Search|Blender|Sola|Arcade|IA$/.test(t)?'Tocca per usare':'Tocca per aprire ↗'),w/2,h*.76+38)};const tx=tex(768,480,(g,w,h)=>F(g,w,h,null));mediaImg(id,im=>{F(tx.image.getContext('2d'),768,480,im);tx.needsUpdate=true});mediaVid(id,v=>{cover(tx.image.getContext('2d'),v,768,480);tx.needsUpdate=true});const np=MEDIA[id]&&MEDIA[id].np;if(np&&np.length){npInit();tx.generateMipmaps=false;tx.minFilter=THREE.LinearFilter;const g=tx.image.getContext('2d'),W=768,H=480;let pi=null,last=-1,tn=0;const sc=document.createElement('canvas');sc.width=sc.height=2;const sg=sc.getContext('2d',{willReadFrequently:true});
const ck=()=>{if(tn)return 0;try{sg.drawImage(NP.v,0,0,2,2);sg.getImageData(0,0,1,1);return 1}catch(e){tn=1;return 0}};
const paint=()=>{if(pi)cover(g,pi,W,H);else{const gr=g.createLinearGradient(0,0,W,H);gr.addColorStop(0,c1);gr.addColorStop(1,c2);g.fillStyle=gr;g.fillRect(0,0,W,H);cardBg(g,id,W,H)}tx.needsUpdate=true};
mediaImg(id,im=>{pi=im;if(last<0)paint()});
const frame=()=>{const v=NP.v;if(!document.hidden&&v&&v.readyState>=2&&!NP.card&&v.currentTime!==last&&ck()){last=v.currentTime;cover(g,v,W,H);tx.needsUpdate=true}
v.requestVideoFrameCallback?v.requestVideoFrameCallback(frame):requestAnimationFrame(frame)};
requestAnimationFrame(frame)}return tx}
const RX=17;
const CD={};PJ.forEach(([id,t,u,c1,c2])=>CD[id]=[t,u,c1,c2]);
CD['p-arcade']=['ISISS Arcade','I videogiochi degli studenti · Snake','#10241a','#3f9f5f'];CD['p-ia']=['ISISSMATESE IA','L’assistente del museo','#2a1a4a','#8a6bd6'];
const ARTK={industriale:'i'};
/* ====== Texture procedurali e struttura architettonica ====== */
function blotch(g,w,h,n,rmin,rmax,amt,gray){for(let i=0;i<n;i++){const x=Math.random()*w,y=Math.random()*h,r=rmin+Math.random()*(rmax-rmin),a=amt*(.5+Math.random()),l=gray&&Math.random()<.5?0:255;for(const dx of[-w,0,w])for(const dy of[-h,0,h]){const X=x+dx,Y=y+dy;if(X+r<0||X-r>w||Y+r<0||Y-r>h)continue;const q=g.createRadialGradient(X,Y,0,X,Y,r);q.addColorStop(0,'rgba('+l+','+l+','+l+','+a+')');q.addColorStop(1,'rgba('+l+','+l+','+l+',0)');g.fillStyle=q;g.fillRect(X-r,Y-r,2*r,2*r)}}}
function grain(g,w,h,k){const im=g.getImageData(0,0,w,h),d=im.data;for(let i=0;i<d.length;i+=4){const n=(Math.random()-.5)*k;d[i]+=n;d[i+1]+=n;d[i+2]+=n}g.putImageData(im,0,0)}
function plaster(base,amt){const t=tex(512,512,(g,w,h)=>{g.fillStyle=base;g.fillRect(0,0,w,h);blotch(g,w,h,200,25,95,amt,true);grain(g,w,h,15)});t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t}
function marble(){const t=tex(512,512,(g,w,h)=>{g.fillStyle='#efede8';g.fillRect(0,0,w,h);blotch(g,w,h,90,30,110,.05,true);g.lineCap='round';g.lineJoin='round';
for(let i=0;i<16;i++){let x=Math.random()*w,y=Math.random()*h,a=Math.random()*6.283;const P=[[x,y]];for(let k=0;k<34;k++){a+=(Math.random()-.5)*.9;x+=Math.cos(a)*14;y+=Math.sin(a)*14;P.push([x,y])}
const lw=.6+Math.random()*1.6,al=.08+Math.random()*.16;for(const dx of[-w,0,w])for(const dy of[-h,0,h]){g.strokeStyle='rgba(90,95,105,'+al+')';g.lineWidth=lw;g.beginPath();P.forEach((p,j)=>j?g.lineTo(p[0]+dx,p[1]+dy):g.moveTo(p[0]+dx,p[1]+dy));g.stroke()}}
g.fillStyle='rgba(70,64,58,.4)';g.fillRect(0,0,w,2);g.fillRect(0,h/2,w,2);g.fillRect(0,0,2,h);g.fillRect(w/2,0,2,h);grain(g,w,h,7)});t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t}
const WT={Intonaco:()=>plaster('#fbf7ee',.05),Soffitto:()=>plaster('#f6f1e6',.035),Marmo:marble};
function boxUV(o,k){const g=o.geometry,P=g.attributes.position,N=g.attributes.normal;if(!P||!N)return;o.updateWorldMatrix(true,false);const m=o.matrixWorld,v=new THREE.Vector3(),uv=new Float32Array(P.count*2);
for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(m);const ax=Math.abs(N.getX(i)),ay=Math.abs(N.getY(i)),az=Math.abs(N.getZ(i));let a,b;if(ay>=ax&&ay>=az){a=v.x;b=v.z}else if(ax>=az){a=v.z;b=v.y}else{a=v.x;b=v.y}uv[i*2]=a*k;uv[i*2+1]=b*k}
g.setAttribute('uv',new THREE.BufferAttribute(uv,2))}
/* cornicioni al soffitto e lesene: tutto fuso in una sola mesh (1 draw call) */
const GB=[];function bx(w,h,d,x,y,z){const g=new THREE.BoxGeometry(w,h,d);g.translate(x,y,z);GB.push(g)}
function crown(ax,f,a0,a1,d){const L=a1-a0,c=(a0+a1)/2;[[.14,.09,4.955],[.08,.08,4.87]].forEach(([dp,hh,y])=>{ax=='x'?bx(L,hh,dp,c,y,f+d*dp/2):bx(dp,hh,L,f+d*dp/2,y,c)})}
function pilaster(x,f,d){[[.36,.2,.11,.1],[.26,4.5,.08,2.45],[.36,.16,.11,4.78]].forEach(([w,h,dp,y])=>bx(w,h,dp,x,y,f+d*dp/2))}
function buildStructure(){
crown('x',-4.9,-6.9,6.9,1);crown('x',4.9,-6.9,6.9,-1);crown('z',-6.9,-4.9,4.9,1);crown('z',6.9,-4.9,4.9,-1);
crown('z',7.1,-16.9,16.9,1);crown('z',9.9,-16.9,16.9,-1);crown('x',-16.9,7.1,9.9,1);crown('x',16.9,7.1,9.9,-1);
[[-16.9,-7.1],[-4.9,4.9],[7.1,16.9]].forEach(([z0,z1])=>{crown('x',z0,10.1,23.9,1);crown('x',z1,10.1,23.9,-1);crown('z',10.1,z0,z1,1);crown('z',23.9,z0,z1,-1)});
[-5.4,5.4].forEach(x=>{pilaster(x,-4.9,1);pilaster(x,4.9,-1)});
[14.9,19.1].forEach(x=>{pilaster(x,-16.9,1);pilaster(x,-7.1,-1)});
let np=0,ni=0;GB.forEach(g=>{np+=g.attributes.position.count;ni+=g.index.count});
const P=new Float32Array(np*3),Nn=new Float32Array(np*3),U=new Float32Array(np*2),I=new Uint16Array(ni);let po=0,io=0;
GB.forEach(g=>{const p=g.attributes.position,ix=g.index;P.set(p.array,po*3);Nn.set(g.attributes.normal.array,po*3);U.set(g.attributes.uv.array,po*2);for(let i=0;i<ix.count;i++)I[io+i]=ix.array[i]+po;po+=p.count;io+=ix.count});
const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.BufferAttribute(P,3));G.setAttribute('normal',new THREE.BufferAttribute(Nn,3));G.setAttribute('uv',new THREE.BufferAttribute(U,2));G.setIndex(new THREE.BufferAttribute(I,1));
const mt=new THREE.MeshStandardMaterial({color:0xf3ecdd,roughness:.82,metalness:0,map:plaster('#fbf7ee',.04)});mt.map.repeat.set(1,1);
const m=new THREE.Mesh(G,mt);m.receiveShadow=true;m.castShadow=true;S.add(m)}
/* Museo modellato in Blender (atrio, corridoio, sale 1-3) */
/* Le texture del museo sono dentro il .glb: il loader le legge via blob:, che alcuni visualizzatori (app, anteprime, iframe con CSP) bloccano -> museo non caricato, resta solo il buio.
   Qui le trasformo in data: URI prima del parse. Se fallisce lo stesso, secondo tentativo con texture da 1 px, cosi' le sale compaiono comunque. */
function glbInline(b,strip){const dv=new DataView(b),n=dv.getUint32(12,true),j=JSON.parse(new TextDecoder().decode(new Uint8Array(b,20,n))),bl=dv.getUint32(20+n,true),bin=new Uint8Array(b,28+n,bl),PX='iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
(j.images||[]).forEach(im=>{if(im.bufferView==null)return;const v=j.bufferViews[im.bufferView];let u;if(strip)u='data:image/png;base64,'+PX;else{const s=bin.subarray(v.byteOffset||0,(v.byteOffset||0)+v.byteLength);let t='';for(let i=0;i<s.length;i+=8192)t+=String.fromCharCode.apply(null,s.subarray(i,i+8192));u='data:'+(im.mimeType||'image/png')+';base64,'+btoa(t)}delete im.bufferView;im.uri=u});
let js=new TextEncoder().encode(JSON.stringify(j));const jl=Math.ceil(js.length/4)*4,o=new Uint8Array(28+jl+bl),dw=new DataView(o.buffer);o.set([0x67,0x6c,0x54,0x46]);dw.setUint32(4,2,true);dw.setUint32(8,o.length,true);dw.setUint32(12,jl,true);o.set([0x4a,0x53,0x4f,0x4e],16);o.fill(32,20,20+jl);o.set(js,20);dw.setUint32(20+jl,bl,true);o.set([0x42,0x49,0x4e,0],24+jl);o.set(bin,28+jl);return o.buffer}
if(THREE.GLTFLoader){const PG=x=>new Promise((ok,no)=>new THREE.GLTFLoader().parse(x,'',ok,no));ab(A3).then(b=>PG(glbInline(b)).catch(e=>{console.warn('museo: texture non caricabili, riprovo senza',e);return PG(glbInline(b,1))})).then(g=>{const MU=g.scene;
MU.traverse(o=>{if(!o.isMesh)return;const p=(o.name||'').split('__'),old=o.material;
if(p[0]=='PIC'){const t=artI(p[1]);t.flipY=false;o.material=new THREE.MeshBasicMaterial({map:t});o.userData.id=p[1];hot.push(o);return}
if(p[0]=='CARD'){const c=CD[p[1]],t=card(c[0],c[1],c[2],c[3],p[1]);t.flipY=false;o.material=new THREE.MeshBasicMaterial({map:t});o.userData.id=p[1];hot.push(o);return}
if(p[0]=='HOT'){o.userData.id=p[1];hot.push(o)}
if(/^(lab_|quadro|ph)/.test(old.name||'')){o.material=new THREE.MeshBasicMaterial({map:old.map});return}
const nm=o.name||'';o.receiveShadow=true;if(!/soffitto|plafoniera|muro|parquet|pavimento|intarsio|battiscopa/.test(nm))o.castShadow=true;
const mn=old.name||'';if(WT[mn]){if(!old.userData.w){old.userData.w=1;const T=WT[mn]();old.map=T;if(mn!=='Marmo'){old.bumpMap=T;old.bumpScale=.35}old.needsUpdate=true}boxUV(o,.5)}
if(old.map)old.map.anisotropy=Math.min(8,R.capabilities.getMaxAnisotropy());if(/corridoio/.test(nm)&&!old.userData.t){old.userData.t=1;old.color.multiplyScalar(.78)}if(old.name==='Intarsio')old.color.setRGB(.5,.6,.85);old.envMapIntensity=/parquet|intarsio|pavimento/i.test(nm)||/Parquet|Intarsio/.test(old.name||'')?.7:.35;});
S.add(MU);try{buildStructure()}catch(e){console.warn('struttura',e)}ldDone()}).catch(e=>{console.warn('museo',e);ldDone()})}else ldDone();
// controlli
let yaw=0,pitch=0,px=0,pz=3.6,room=0;const ptr=new Map(),ray=new THREE.Raycaster();
const walk=[[-6.55,6.55,-4.55,4.55],[7.45,9.55,-16.55,16.55],[10.45,23.55,-16.55,-7.45],[10.45,23.55,-4.55,4.55],[10.45,23.55,7.45,16.55],[6.4,7.6,-3.35,-2.65],[6.4,7.6,-.35,.35],[6.4,7.6,2.65,3.35],[9.4,10.6,-12.35,-11.65],[9.4,10.6,-.35,.35],[9.4,10.6,11.65,12.35]];
const okp=(x,z)=>walk.some(r=>x>=r[0]&&x<=r[1]&&z>=r[2]&&z<=r[3]);
const RN=['Sala 0 · Atrio','Corridoio','Sala 1 · Progetti','Sala 2 · La Scuola','Sala 3 · Community'];
const rname=(x,z)=>x<7?0:x<10?1:z<-6?2:z<6?3:4;
cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);ptr.set(e.pointerId,{x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY,t:performance.now(),move:false})});
cv.addEventListener('pointermove',e=>{const p=ptr.get(e.pointerId);if(!p)return;const ox=e.clientX-p.x,oy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;if(!p.move){yaw-=ox*.005;pitch=Math.max(-1.1,Math.min(1.1,pitch-oy*.005))}});
function up(e){const p=ptr.get(e.pointerId);ptr.delete(e.pointerId);if(e.type==='pointerup'&&p&&Math.hypot(e.clientX-p.sx,e.clientY-p.sy)<8&&performance.now()-p.t<400)pick(e.clientX,e.clientY)}
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
function pick(x,y){const r=cv.getBoundingClientRect();ray.setFromCamera(new THREE.Vector2((x-r.left)/r.width*2-1,-((y-r.top)/r.height)*2+1),C);ray.far=14;const h=ray.intersectObjects(hot)[0];if(h){const i=h.object.userData.id;if(SCHON)return;if(i=='scuola'||i=='sala2'){schIn();return}openS(i)}}
const hint=$('#hint');hint.textContent=matchMedia('(pointer:coarse)').matches?'Joystick per camminare, trascina per guardare. Tocca i quadri e le porte, oppure avvia il tour guidato.':'WASD o frecce per camminare, trascina per guardare, clicca sui quadri e sulle porte. Segui il corridoio oltre le porte per visitare le sale.';
setTimeout(()=>hint.style.opacity=0,9000);
let mx=null,RB=null;
if(THREE.GLTFLoader)ab(A.robot).then(b=>new THREE.GLTFLoader().parse(b,'',g=>{const m=g.scene,bb=new THREE.Box3().setFromObject(m),k=1.25/(bb.max.y-bb.min.y);m.scale.setScalar(k);m.position.set(0,1-bb.min.y*k,-.5);m.traverse(o=>{if(o.isMesh){o.castShadow=true;o.frustumCulled=false;o.userData.id='contatti';hot.push(o)}});brandRobot(m,1,hot);S.add(m);S.remove(kn);hot.splice(hot.indexOf(kn),1);mx=new THREE.AnimationMixer(m);const c=THREE.AnimationClip.findByName(g.animations,'Wave'),ca=c?mx.clipAction(c):null;if(ca)ca.play();RB={m,A:g.animations,y0:m.position.y,cur:ca};m.position.y+=1.8})).catch(()=>{});
/* Tour guidato: il robot scende dal piedistallo e accompagna il visitatore con un fumetto */
const rbAnim=n=>{if(!RB||!mx)return;const c=THREE.AnimationClip.findByName(RB.A,n);if(!c)return;const a=mx.clipAction(c);if(RB.cur===a)return;a.reset().fadeIn(.25).play();if(RB.cur)RB.cur.fadeOut(.25);RB.cur=a};
const ad=(a,b)=>((a-b+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI,bub=$('#bub'),bt=$('#bt'),fd=$('#fd');
const PED=[0,-.5],TR=Math.atan2(3.2,-2.3);
const NQ=(x,zc,t,an)=>({c:[x,zc+.8],y:0,r:[x+.45,zc-1.6],an:an,t:t}),SQ=(x,zc,t,an)=>({c:[x,zc-.8],y:Math.PI,r:[x-.45,zc+1.6],an:an,t:t}),WK=(x,z,y)=>({c:[x,z],y:y,r:[x-Math.sin(y)*1.1,z-Math.cos(y)*1.1],walk:1}),P2=Math.PI/2;
const TS=[
/* ---- Atrio ---- */
{c:[0,2.8],y:0,r:PED,an:'Wave',t:'Ciao! Sono Matty, il robot guida dell’ISISS Matese. Vieni con me: ti porto a vedere l’atrio e poi le sale del museo, e ti racconto di cosa parla ogni quadro!'},
{c:[-3.6,1.7],y:0,r:[-3.2,-1.2],an:'ThumbsUp',t:'Questo quadro è la Programmazione: codice e algoritmi, dal primo «Hello, world» fino ai videogiochi.'},
{c:[0,2.8],y:0,r:[.8,-.7],an:'Yes',t:'Qui c’è il Web Design: siti e interfacce con HTML, CSS e JavaScript, tra grafica e usabilità.'},
{c:[3.6,1.7],y:0,r:[4,-1.2],an:'ThumbsUp',t:'E questo è Robotica e IA: automazione, reti e intelligenza artificiale. Il futuro è digitale!'},
{c:[3.2,-3],y:-P2,r:[5.2,-2.6],an:'Wave',t:'Ora le sale! Dalle porte sulla parete di destra si entra in un corridoio che le collega tutte. Seguimi: cominciamo dalla Sala 1, quella dei progetti degli studenti.',bl:'Seguimi ▶'},
WK(5.6,-3,-P2),WK(8.5,-3,-P2),WK(8.5,-12,0),WK(8.5,-12,-P2),WK(12.5,-12,-P2),
/* ---- Sala 1: Progetti ---- */
{c:[RX-1,-12],y:-P2,r:[RX+1.6,-12.9],an:'Wave',t:'Benvenuto nella Sala 1: i progetti degli studenti dell’informatico. Sono sei quadri, tre da un lato e tre dall’altro. Tocca un quadro per aprire la scheda: li vediamo uno per uno!'},
NQ(RX-4.2,-12,'ISISS Search è il motore di ricerca dell’istituto. Qui nel museo puoi provarlo davvero: tocca il quadro e cerca una parola, come «informatica», «robotica» o «Snake», e ti mostra le schede che ne parlano.','ThumbsUp'),
NQ(RX,-12,'ISISS Matese Community è il social network dell’istituto, un progetto degli studenti. Tocca il quadro per aprirlo sul sito.','Yes'),
NQ(RX+4.2,-12,'SSC Napoli Demo è un progetto di web design: una dimostrazione di sito web, a tema SSC Napoli, realizzata dagli studenti. Tocca il quadro per aprirla.','ThumbsUp'),
SQ(RX+4.2,-12,'Christmas Rewind è la linea del tempo dei Natali della scuola. Il quadro proietta tre video in loop, Nativity 1, 2 e 3: toccalo per guardarli con l’audio e i comandi.','Dance'),
SQ(RX,-12,'Non Sei Sola è il progetto contro la violenza sulle donne. Ricorda che non è solo fisica: anche controllo, isolamento, svalutazione e dipendenza economica sono segnali da non ignorare. Se sei in pericolo chiama il 112; il 1522 è il numero antiviolenza e antistalking, gratuito e attivo 24 ore su 24.','Idle'),
SQ(RX-4.2,-12,'ISISS Blender è il progetto di grafica 3D. Il modello d’esempio dentro la scheda è il robot del museo: cioè io! Trascinalo per ruotarlo e scegli un’animazione.','Wave'),
WK(12.5,-12,P2),WK(8.5,-12,P2),WK(8.5,-3,Math.PI),
/* ---- Corridoio: Sala 2 ---- */
{c:[8.5,-1.6],y:-P2,r:[9.1,-.3],an:'Yes',t:'Questa è la Sala 2: in fondo c’è il varco per entrare nella scuola in 3D, e lì ti faccio da guida io! Quando finiamo il giro puoi andarci. Andiamo avanti!'},
WK(8.5,12,Math.PI),WK(8.5,12,-P2),WK(12.5,12,-P2),
/* ---- Sala 3: Community ---- */
{c:[RX-1,12],y:-P2,r:[RX+1.6,11.1],an:'Wave',t:'Benvenuto nella Sala 3, la community. Ci sono due quadri e un angolo relax con divano e TV.'},
NQ(RX-2.1,12,'ISISS Arcade raccoglie i videogiochi degli studenti. Nel museo trovi Snake: muoviti con le frecce o con lo swipe, mangia i punti ed evita bordi e coda. Tocca il quadro e prova a battere il record!','ThumbsUp'),
NQ(RX+2.1,12,'ISISSMATESE IA è l’intelligenza artificiale degli studenti, il mio collega. Qui trovi un assistente di prova che risponde su museo e scuola: chiedigli dei progetti, di Matty o di Arcade.','Yes'),
WK(12.5,12,P2),WK(8.5,12,P2),WK(8.5,3,0),WK(8.5,3,P2),WK(4.5,3,P2),
{c:[-2.4,1.2],y:TR,r:[-4.5,2.5],an:'Dance',t:'Il giro è finito! Se ti sono piaciuti i progetti degli studenti puoi diventare uno di loro: tocca il pulsante per iscrizioni e open day. Buone feste dall’ISISS: l’albero lo abbiamo messo nell’atrio! Grazie della visita!',bl:'Iscrizioni e open day ▶',last:1}];
let tour=null,tmr=0,wt=0;
function tShow(s){let i=0;clearInterval(tmr);bt.textContent='';bub.classList.add('on');$('#bn').textContent=s.bl||(s.last?'Fine':'Avanti ▶');$('#bx').textContent=s.xl||'Esci';$('#bx').style.display=s.nox?'none':'';tmr=setInterval(()=>{bt.textContent=s.t.slice(0,++i);if(i>=s.t.length)clearInterval(tmr)},18)}
function tGo(i){const T=tour;T.i=i;const s=T.s=TS[i];T.t=0;bub.classList.remove('on');clearInterval(tmr);T.ph='move';rbAnim(s.r===PED&&i==0?'Idle':'Walking')}
function startTour(){if(tour||!RB)return;clearTimeout(wt);RB.drop=null;if(rname(px,pz)){px=0;pz=3.6;yaw=0;pitch=0;RB.m.position.set(0,RB.y0,-.5)}closeS();tour={};document.body.classList.add('tour');tGo(0)}
function endTour(){fd.style.opacity=0;bub.classList.remove('on');clearInterval(tmr);clearTimeout(wt);if(!tour)return;tour=null;document.body.classList.remove('tour');if(RB){RB.m.position.set(0,RB.y0,-.5);RB.m.rotation.y=0;rbAnim('Wave')}}
function tNext(){if(!tour){startTour();return}if(tour.s.last){endTour();openS('questionario')}else tGo(tour.i+1)}
/* Sala 2 = varco verso la scuola: targa nell’atrio, insegna e portale nella sala */
{const mkp=(w,h,x,y,z,t,id)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t,toneMapped:false}));m.position.set(x,y,z);m.rotation.y=-Math.PI/2;S.add(m);if(id){m.userData.id=id;hot.push(m)}return m};
mkp(1.56,.42,6.86,2.85,0,label('Sala 2','La Scuola in 3D · con Matty',512,128,'#2a211a','#f4e6c8'),'scuola');
mkp(7,.9,23.86,3.9,0,label('Sala 2 · La Scuola in 3D','Entra dal varco: Matty ti fa da guida',1536,192,'#14233f','#f4e6c8'),'scuola');
mkp(1.8,2.8,23.87,1.4,0,tex(512,800,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#0b2a5b');gr.addColorStop(1,'#2fa3e6');g.fillStyle=gr;g.fillRect(0,0,w,h);g.strokeStyle='#f4e6c8';g.lineWidth=14;g.strokeRect(7,7,w-14,h-14);g.fillStyle='#f4e6c8';g.textAlign='center';g.font='bold 72px Georgia,serif';g.fillText('ENTRA',w/2,340);g.font='38px Georgia,serif';g.fillText('nella scuola in 3D',w/2,405);g.font='30px Georgia,serif';g.fillText('con Matty come guida',w/2,455);g.fillText('▶',w/2,540)}),'scuola');
mkp(5,2.3,17,2.3,-4.86,tex(1280,590,(g,w,h)=>{g.fillStyle='#14233f';g.fillRect(0,0,w,h);g.strokeStyle='#f4e6c8';g.lineWidth=8;g.strokeRect(12,12,w-24,h-24);g.fillStyle='#f4e6c8';g.textAlign='center';g.font='bold 100px Georgia,serif';g.fillText('La scuola in 3D',w/2,250);g.font='46px Georgia,serif';g.fillText('Aula meeting · Laboratori · Palestra',w/2,350);g.font='38px Georgia,serif';g.fillText('Matty ti accompagna nel tour, oppure giri libero',w/2,430)}),'scuola').rotation.y=0}
/* ====== SALA 2 · LA SCUOLA IN 3D ======
   Il modello della scuola (file scuola/scuola.js + scuola/modello.json) viene scaricato e costruito solo alla prima visita,
   a distanza dal museo (SOFF), con luci proprie. Matty ti accoglie e propone tour o giro libero. */
const SOFF=1000,SKY=0xbfd9ea,SFOG=new THREE.Fog(SKY,60,260),sld=$('#sld'),smenu=$('#smenu');
const SH=new THREE.HemisphereLight(0xffffff,0x8a8f95,.65),SD=new THREE.DirectionalLight(0xfff2dd,.55),MKL=new THREE.PointLight(0xfff2e0,3,10,2);
SD.position.set(SOFF-40,80,30);SD.target.position.set(SOFF,0,0);SH.visible=SD.visible=MKL.visible=false;S.add(SH,SD,SD.target,MKL);
let SCH=null,schReady=0,SCT=null,bubMode='mus',MLIGHTS=null,schN=0,SCHON=0;const MFOG=S.fog,MBG=S.background;
const SST=[
{x:133.9,z:10.1,yaw:0,m:[134.6,7.7],an:'Wave',t:'Si parte dall’Aula Meet, la sala dei meeting della scuola: qui ci si ritrova per riunioni, incontri e presentazioni. Seguimi, adesso ti porto nei laboratori!'},
{x:117.05,z:-7.87,yaw:2.42,m:[115.98,-5.61],an:'ThumbsUp',t:'Ecco il primo laboratorio: Meccanica. È l’indirizzo Meccanica e Meccatronica, dove si lavora su macchine e impianti. Guarda i poster alle pareti: in laboratorio la sicurezza viene prima di tutto!'},
{x:108.35,z:-7.87,yaw:2.47,m:[106.31,-6.42],an:'Yes',t:'Questo è il laboratorio di Costruzioni, Ambiente e Territorio: si impara a leggere e a fare disegni tecnici e progetti, anche al computer con i programmi CAD.'},
{x:17.4,z:-9.73,yaw:2.47,m:[15.29,-8.86],an:'ThumbsUp',t:'Passiamo all’Elettronica ed Elettrotecnica: circuiti, schede elettroniche e strumenti di misura come l’oscilloscopio. Qui l’elettricità diventa un esperimento!'},
{x:4,z:-9,yaw:Math.PI,m:[4,-7],an:'Wave',t:'E ora il mio laboratorio preferito: Informatica! Qui nascono i progetti che hai visto nel museo, tra siti web, videogiochi e intelligenza artificiale. Fermiamoci un po’ a guardare!'},
{x:3.4,z:-4.5,yaw:Math.PI,m:[3.9,-2.5],an:'Yes',t:'Davanti a noi c’è la LIM: sulla lavagna nera scorrono le immagini sull’intelligenza artificiale, su quella bianca c’è il logo della scuola. Il Prof. Venere sta spiegando, il Prof. Pacelli lo ascolta seduto.'},
{x:5.6,z:-4.5,yaw:0,m:[3.6,-4.5],an:'ThumbsUp',t:'Ai banchi in fondo lavorano Francesco ed Enrico, sempre davanti ai loro schermi. Qui si programma davvero, non solo sui libri!'},
{x:3,z:-2.2,yaw:Math.PI/2,m:[1,-2.2],an:'Dance',t:'Sulla parete a ovest c’è il pannello dei videogame: qui si impara a creare giochi, come quelli dell’ISISS Arcade che hai visto in Sala 3!'},
{x:24.5,z:52.5,yaw:.49,m:[23.98,50.05],an:'Wave',t:'Ora un po’ di movimento: questa è la palestra, vista dalla gradinata. Si fa educazione fisica, sport di squadra e attività motoria.'},
{x:31,z:33,yaw:2.14,m:[28.6,33.7],an:'ThumbsUp',t:'Dall’altro angolo si capisce quanto è grande: tanto spazio per allenarsi e giocare tutti insieme.'},
{x:16,z:45,yaw:Math.PI,m:[15.3,47.4],an:'Dance',t:'Siamo al centro della palestra: ultima tappa del giro! Che ne dici, torniamo al museo? Ti riaccompagno io nell’atrio.',bl:'Torniamo al museo ▶',last:1}];
/* ====== Percorsi di Matty nel tour della scuola ======
   Matty cammina davvero tra le tappe quando esiste un percorso: A* su una griglia di 25 cm calcolata dal modello
   (pareti e arredi come ostacoli, distanza di sicurezza dai muri). Dove le stanze non sono collegate da superfici
   camminabili (laboratori, aula meeting e palestra sono volumi chiusi) resta la dissolvenza di prima. */
function makeNav(D){
const H=D.H,P=[0,4,1.2,0];
const RG=D.regions.map(r=>{const g=new Uint8Array(r.nx*r.nz);let p=0;for(const v of r.rle){const n=v>>2;g.fill(v&3,p,p+n);p+=n}return Object.assign({g},r)});
const at=(r,ix,iz)=>ix<0||iz<0||ix>=r.nx||iz>=r.nz?0:r.g[iz*r.nx+ix];
const inR=(r,x,z,m)=>x>=r.x0-m&&z>=r.z0-m&&x<=r.x0+r.nx*H+m&&z<=r.z0+r.nz*H+m;
function snap(r,x,z,maxD){const cx=Math.floor((x-r.x0)/H),cz=Math.floor((z-r.z0)/H),R=Math.ceil(maxD/H);let b=null,bd=1e9;
 for(let a=-R;a<=R;a++)for(let c=-R;c<=R;c++){const ix=cx+a,iz=cz+c;if(!at(r,ix,iz))continue;const d=Math.hypot(r.x0+(ix+.5)*H-x,r.z0+(iz+.5)*H-z)+(3-at(r,ix,iz))*.05;if(d<bd&&d<=maxD){bd=d;b=[ix,iz]}}return b}
function los(r,ax,az,bx,bz,mc){const L=Math.hypot(bx-ax,bz-az),n=Math.max(1,Math.ceil(L/(H/2)));
 for(let k=0;k<=n;k++){const x=ax+(bx-ax)*k/n,z=az+(bz-az)*k/n,c=at(r,Math.floor((x-r.x0)/H),Math.floor((z-r.z0)/H));
  const e=Math.min(k*L/n,L-k*L/n);if(c<(e<.6?1:mc))return false}return true}
function astar(r,s,t){const N=r.nx*r.nz,g=new Float32Array(N).fill(1e9),from=new Int32Array(N).fill(-1),done=new Uint8Array(N),hp=[];
 const push=(f,i)=>{hp.push([f,i]);let k=hp.length-1;while(k>0){const q=(k-1)>>1;if(hp[q][0]<=hp[k][0])break;[hp[q],hp[k]]=[hp[k],hp[q]];k=q}};
 const pop=()=>{const top=hp[0],l=hp.pop();if(hp.length){hp[0]=l;let k=0;for(;;){let a=2*k+1,b=a+1,m=k;if(a<hp.length&&hp[a][0]<hp[m][0])m=a;if(b<hp.length&&hp[b][0]<hp[m][0])m=b;if(m===k)break;[hp[m],hp[k]]=[hp[k],hp[m]];k=m}}return top};
 const hf=(ix,iz)=>{const dx=Math.abs(ix-t[0]),dz=Math.abs(iz-t[1]);return(Math.max(dx,dz)+.414*Math.min(dx,dz))};
 const si=s[1]*r.nx+s[0],ti=t[1]*r.nx+t[0];g[si]=0;push(hf(s[0],s[1]),si);
 while(hp.length){const[,i]=pop();if(done[i])continue;done[i]=1;if(i===ti)break;const ix=i%r.nx,iz=(i/r.nx)|0;
  for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++){if(!dx&&!dz)continue;const jx=ix+dx,jz=iz+dz,c=at(r,jx,jz);if(!c)continue;
   if(dx&&dz&&(!at(r,ix+dx,iz)||!at(r,ix,iz+dz)))continue;
   const j=jz*r.nx+jx,ng=g[i]+(dx&&dz?1.414:1)*(1+P[c]);if(ng<g[j]){g[j]=ng;from[j]=i;push(ng+hf(jx,jz),j)}}}
 if(from[ti]<0&&si!==ti)return null;const out=[];for(let i=ti;i>=0;i=from[i]){out.push([r.x0+((i%r.nx)+.5)*H,r.z0+(((i/r.nx)|0)+.5)*H]);if(i===si)break}return out.reverse()}
function pull(r,p,mc){const o=[p[0]];let i=0;while(i<p.length-1){let j=p.length-1;while(j>i+1&&!los(r,p[i][0],p[i][1],p[j][0],p[j][1],mc))j--;o.push(p[j]);i=j}return o}
function path(x0,z0,x1,z1){const r=RG.find(q=>inR(q,x0,z0,.4)&&inR(q,x1,z1,.4));if(!r)return null;
 const s=snap(r,x0,z0,1.2),t=snap(r,x1,z1,1.2);if(!s||!t)return null;const a=astar(r,s,t);if(!a)return null;
 let q=pull(r,a,2);q=pull(r,q,1);
 const pts=[];const add=(x,z)=>{const l=pts[pts.length-1];if(!l||Math.hypot(l[0]-x,l[1]-z)>.03)pts.push([x,z])};
 add(x0,z0);q.forEach(([x,z])=>add(x,z));add(x1,z1);
 const cum=[0];for(let i=1;i<pts.length;i++)cum.push(cum[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));
 return{pts,cum,len:cum[cum.length-1]}}
function at_(pa,s){if(pa.pts.length<2)return{x:pa.pts[0][0],z:pa.pts[0][1],h:NaN};s=Math.max(0,Math.min(pa.len,s));let i=1;while(i<pa.cum.length-1&&pa.cum[i]<s)i++;
 const a=pa.pts[i-1],b=pa.pts[i],d=pa.cum[i]-pa.cum[i-1]||1,u=(s-pa.cum[i-1])/d;return{x:a[0]+(b[0]-a[0])*u,z:a[1]+(b[1]-a[1])*u,h:Math.atan2(b[0]-a[0],b[1]-a[1])}}
return{path,at:at_,regions:RG}}
const NAV=makeNav({"H":0.25,"regions":[{"id":"meet","x0":121.8,"z0":0.3,"nx":99,"nz":86,"rle":[1204,101,168,22,5,28,6,168,5,54,116,6,19,5,28,6,168,5,51,6,5,112,6,19,5,28,6,168,5,55,6,85,24,5,6,19,5,28,6,5,160,5,6,139,6,5,16,5,6,23,5,28,10,160,5,147,6,25,18,9,24,9,6,5,156,5,155,6,5,20,9,40,17,8,9,132,5,155,6,100,5,132,5,155,6,236,5,155,5,236,5,155,5,236,5,155,5,236,5,155,6,5,168,65,6,159,6,17,80,5,72,6,235,6,64,5,14,5,72,45,6,191,6,64,6,15,5,116,5,6,187,6,5,56,5,6,15,5,120,6,83,6,21,6,75,6,9,56,9,6,11,5,120,6,79,6,5,20,5,6,71,5,72,5,11,5,120,6,75,6,5,28,5,71,5,72,5,11,5,120,6,75,5,32,5,6,63,6,5,72,5,6,7,5,120,6,75,5,36,6,63,5,32,17,32,6,7,5,120,6,31,26,23,5,36,6,19,26,23,5,32,6,11,6,32,6,7,5,120,6,27,6,5,16,5,6,19,5,36,6,15,6,5,16,5,6,19,6,5,28,6,11,6,28,5,6,7,5,120,6,23,6,5,24,5,6,15,6,32,5,6,11,6,5,24,5,6,19,6,5,20,5,6,11,6,5,20,5,6,11,5,116,5,6,23,6,32,5,6,11,6,5,24,5,6,15,5,32,5,6,19,10,5,4,5,10,19,10,5,4,5,10,15,5,72,50,27,5,36,6,15,6,9,12,5,6,19,5,36,6,27,14,35,14,23,5,72,6,71,5,36,6,23,22,23,5,36,6,103,5,72,6,71,5,36,6,63,5,36,6,103,5,72,6,71,6,36,6,63,5,32,5,6,103,5,72,6,71,6,5,28,5,6,63,6,5,28,5,107,5,72,6,75,6,5,20,5,6,71,6,5,20,5,6,107,5,72,6,79,6,21,6,79,6,17,10,111,5,72,6,319,5,72,6,319,5,68,5,6,63,18,131,22,95,5,56,5,14,59,6,9,8,9,6,119,6,5,12,5,6,91,5,60,5,63,6,5,24,5,6,111,6,5,20,5,6,87,5,60,5,6,59,6,32,5,107,6,5,28,5,6,83,5,64,6,59,5,32,5,6,103,6,36,6,83,5,64,6,59,5,36,6,103,6,36,6,83,5,60,5,6,59,5,36,6,103,6,36,6,83,5,60,5,63,5,32,5,6,103,6,36,6,83,5,56,5,6,63,6,32,5,107,6,5,28,5,6,83,5,40,17,6,67,6,5,24,5,6,111,6,5,20,5,6,87,5,40,6,87,6,9,8,9,6,119,6,9,4,9,6,91,5,40,6,95,18,135,14,99,5,40,6,351,5,40,6,351,5,40,6,111,6,21,6,79,6,17,10,111,5,40,6,107,6,5,20,5,6,71,6,5,20,5,6,47,30,35,5,40,6,103,6,5,28,5,6,63,6,5,28,5,43,6,5,20,5,6,31,5,40,6,103,6,36,6,63,5,32,5,6,39,5,28,6,31,5,40,6,103,5,36,14,55,5,36,6,39,5,28,6,31,5,40,6,103,5,44,5,6,11,22,23,5,36,6,39,5,28,6,31,5,40,6,103,5,48,5,6,9,12,5,6,19,5,36,6,39,5,28,6,31,5,40,6,7,42,59,6,5,48,5,24,5,6,15,5,32,5,6,39,5,28,6,31,5,40,6,9,12,9,12,5,6,59,5,80,5,6,11,6,5,24,5,6,7,6,13,18,9,24,9,6,15,6,13,40,5,44,5,6,55,6,9,76,6,15,6,5,16,5,6,7,6,5,20,9,40,21,8,5,40,5,48,5,6,59,18,64,6,19,26,11,6,100,5,96,6,59,18,5,60,6,51,6,200,6,55,6,5,72,5,6,51,5,196,5,6,55,6,76,5,55,5,144,5,48,17,6,43,6,72,5,6,55,5,212,5,6,23,6,13,6,60,17,10,51,6,5,212,6,19,6,5,12,5,60,5,16,5,6,51,6,17,80,5,112,6,15,6,5,104,5,6,63,6,196,6,15,5,112,6,63,6,196,6,15,5,112,6,63,6,5,192,6,15,5,112,6,59,6,9,192,6,15,5,112,6,59,5,200,6,15,6,5,104,5,6,59,5,200,6,19,6,5,12,5,60,9,12,5,6,59,6,5,196,5,6,23,22,60,5,22,63,5,32,17,84,69,6,43,6,60,5,83,5,32,6,11,6,80,5,6,111,6,60,5,83,6,5,28,6,11,6,80,6,115,6,5,52,5,6,87,6,5,20,5,6,11,6,5,20,5,18,5,32,123,18,5,24,5,14,95,10,5,4,5,10,19,10,5,4,5,10,19,5,32,135,5,32,6,111,14,35,14,27,5,32,137,32,197,1208]},{"id":"mecc","x0":108.8,"z0":-9.3,"nx":38,"nz":36,"rle":[700,21,132,6,15,5,16,5,112,6,15,5,128,5,6,15,6,13,48,25,16,45,6,15,5,48,5,15,6,20,5,19,6,5,16,5,15,5,48,5,15,6,20,5,19,6,20,5,11,6,5,48,5,15,6,20,5,19,6,20,5,11,5,52,5,15,6,5,16,5,19,6,20,5,7,6,5,52,5,19,6,17,6,19,6,5,12,5,6,7,6,56,5,63,22,11,6,56,5,87,6,9,52,5,83,6,5,60,5,83,6,64,5,83,6,64,5,83,6,5,60,5,87,10,5,52,5,91,6,56,5,91,6,56,5,91,6,5,52,5,95,5,52,5,95,6,5,48,5,99,14,5,28,9,6,111,5,28,6,119,5,28,6,119,5,28,6,119,5,28,6,47,6,37,6,31,5,28,6,47,5,36,5,31,5,472]},{"id":"costr","x0":100.3,"z0":-9.3,"nx":36,"nz":36,"rle":[696,13,132,6,7,5,132,6,7,5,128,5,6,7,5,44,9,16,5,6,20,9,16,5,18,5,24,5,20,5,16,5,6,20,9,16,5,6,5,4,9,44,9,16,5,6,5,16,6,5,16,9,48,9,14,17,6,7,6,9,4,5,10,17,6,5,48,6,51,14,31,6,5,40,5,6,95,5,8,5,24,5,6,99,6,13,24,119,5,24,119,5,24,119,5,24,7,18,19,22,19,18,31,5,24,6,5,8,5,6,11,6,5,12,5,6,11,6,5,8,5,6,27,5,24,5,16,5,11,6,20,6,11,6,16,33,24,5,16,5,11,6,20,6,11,6,72,5,16,5,11,6,5,12,5,6,11,6,5,68,6,5,8,5,6,15,6,5,4,5,6,19,6,5,64,7,18,23,14,27,5,64,79,5,64,79,5,64,79,5,64,79,5,64,79,5,64,27,6,21,6,27,5,64,26,5,20,5,6,23,6,5,112,5,27,38,5,444]},{"id":"elet","x0":6.8,"z0":-11.3,"nx":48,"nz":44,"rle":[976,161,32,10,5,8,5,6,5,8,5,10,5,8,5,6,15,6,5,12,5,6,5,12,9,12,5,10,32,6,5,16,5,16,9,16,10,11,6,20,6,20,5,16,5,6,104,5,10,5,180,6,5,184,6,5,184,6,5,184,6,5,184,6,5,180,5,10,5,104,10,13,14,5,4,5,10,5,4,5,14,11,10,5,4,5,14,13,14,13,10,32,6,5,12,5,6,5,12,9,12,5,6,15,6,5,12,5,6,5,12,5,6,5,12,5,6,32,6,20,6,40,10,11,6,20,6,5,16,5,20,6,104,5,10,5,180,6,5,184,6,5,184,6,5,184,6,5,180,5,6,5,108,73,6,7,6,77,32,6,5,12,5,6,5,8,5,10,5,8,5,6,19,6,5,8,5,6,5,8,5,10,5,8,5,10,32,6,20,6,16,9,16,5,19,5,16,5,16,5,6,16,5,6,32,5,20,5,20,5,16,5,6,7,6,9,16,5,16,9,20,5,104,5,6,5,184,6,5,184,6,5,184,6,5,184,6,5,180,5,10,5,104,78,11,78,36,5,6,147,6,40,6,147,6,40,6,147,6,40,6,147,6,40,6,147,6,40,6,147,6,592]},{"id":"info","x0":0.3,"z0":-11.3,"nx":30,"nz":44,"rle":[412,5,6,116,5,476,5,96,5,8,9,6,5,24,5,80,5,6,112,5,6,112,9,592,9,112,9,112,9,112,9,596,5,96,5,8,9,6,5,12,5,92,9,112,9,116,5,592,9,72,90,5,28,91,5,28,91,5,28,6,71,14,7,5,28,5,6,63,6,5,4,5,6,5,32,5,59,6,5,12,9,376]},{"id":"pal","x0":0.3,"z0":31.8,"nx":128,"nz":102,"rle":[1548,10,5,8,5,130,156,5,174,28,7,6,16,6,123,6,156,5,171,6,28,7,6,5,12,6,123,6,156,5,171,6,28,7,6,5,8,5,6,123,6,156,5,171,6,28,7,6,16,6,123,6,156,5,171,6,28,7,6,5,12,6,123,6,156,5,171,6,28,11,6,5,4,5,6,123,6,156,5,171,6,28,7,6,5,12,6,123,6,156,5,171,6,28,7,6,16,6,123,6,156,5,171,6,28,7,6,5,8,5,6,123,6,156,5,167,10,28,11,18,127,6,156,5,163,6,5,32,151,6,156,5,163,6,36,151,6,5,148,5,6,163,6,36,155,158,167,6,36,475,6,36,475,6,36,475,6,36,475,6,36,475,6,36,475,6,36,475,6,36,475,6,36,475,6,36,475,6,36,475,6,5,32,479,6,5,28,483,6,28,483,6,28,483,6,28,483,6,28,483,6,28,483,6,28,483,6,28,483,6,28,483,6,28,483,6,28,483,6,28,483,6,28,483,6,28,25,6,427,6,29,52,5,427,5,80,5,427,5,80,5,427,6,5,68,9,6,431,6,5,64,5,443,6,64,13,6,419,6,9,6,64,5,8,5,6,411,6,5,8,5,80,6,411,6,80,5,8,5,6,411,6,5,8,5,64,13,6,419,6,9,6,64,5,443,6,64,5,6,435,10,68,5,6,95,18,319,6,5,76,5,91,6,5,8,5,6,315,5,80,5,91,5,16,6,315,5,56,25,6,91,5,16,6,315,6,29,28,119,5,12,5,6,343,6,28,119,6,13,6,347,6,28,483,6,28,483,6,28,483,6,28,483,6,28,479,10,28,475,6,5,32,475,6,36,475,6,36,475,6,36,475,6,36,475,6,36,475,6,36,475,6,36,475,6,36,475,6,36,475,6,36,475,6,36,475,6,36,475,6,36,475,6,5,32,479,6,5,28,483,6,28,483,6,28,483,6,28,7,6,29,6,107,66,65,66,147,6,28,7,5,28,5,103,6,5,52,9,64,9,52,5,6,143,6,28,7,5,28,5,103,6,60,5,128,5,143,6,28,7,5,28,5,103,6,60,5,128,5,143,6,28,7,6,29,6,103,6,60,5,128,5,143,6,28,143,6,5,56,5,68,5,56,5,111,38,28,147,6,57,6,5,60,5,6,57,6,43,34,7,6,33,60,211,6,5,52,10,103,6,5,24,5,6,5,92,215,5,52,6,71,6,25,6,7,6,32,6,96,215,5,52,6,71,5,24,5,10,32,6,96,215,6,5,12,5,12,5,12,5,6,71,5,28,10,32,6,96,219,54,75,5,28,10,5,24,5,6,96,342,5,28,14,25,10,2132]}]});
function schRoute(s){if(!SCH||!RB)return null;const P=SCH.P,m=RB.m,
pp=NAV.path(P.x,P.z,s.x,s.z),pm=NAV.path(m.position.x-SOFF,m.position.z,s.m[0],s.m[1]);
if(!pp||!pm)return null;const L=Math.max(pp.len,pm.len);if(L<.4)return null;
const v=Math.max(2.6,Math.min(5,L/12));return{pp,pm,L,v,p:0,run:v>3.8}}
function schWalk(dt){const T=SCT,w=T.w,P=SCH.P,m=RB.m,s=T.s;
const k=Math.max(.3,Math.min(1,Math.min(w.p,w.L-w.p)/1.2));w.p=Math.min(w.L,w.p+w.v*k*dt);
const u=w.p/w.L,sp=w.pp.len*u,sm=w.pm.len*u,a=NAV.at(w.pp,sp),b=NAV.at(w.pm,sm);
P.x=a.x;P.z=a.z;m.position.x=SOFF+b.x;m.position.z=b.z;m.position.y=RB.y0-1+P.y;
const ha=NAV.at(w.pp,Math.min(w.pp.len,sp+.9)).h+Math.PI,hm=NAV.at(w.pm,Math.min(w.pm.len,sm+.6)).h,rem=w.pp.len-sp,bl=Math.max(0,Math.min(1,(2.6-rem)/2));
if(!isNaN(ha)){const yt=ha+ad(s.yaw,ha)*bl*bl*(3-2*bl);yaw+=ad(yt,yaw)*Math.min(1,dt*4)}else yaw+=ad(s.yaw,yaw)*Math.min(1,dt*4);
pitch+=(.05-pitch)*Math.min(1,dt*4);
if(!isNaN(hm))m.rotation.y+=ad(hm,m.rotation.y)*Math.min(1,dt*10);
if(w.p>=w.L-1e-6){P.x=s.x;P.z=s.z;m.position.x=SOFF+s.m[0];m.position.z=s.m[1];T.w=null;T.ph='talk';T.t=0;rbAnim(s.an);if(RB.cur)RB.cur.timeScale=1;tShow(s)}}
let SCHSRC=null,schP=null;function schFetch(){return schP||(schP=Promise.all([fetch('scuola/scuola.js').then(r=>{if(!r.ok)throw new Error('scuola.js');return r.text()}),fetch('scuola/modello.json').then(r=>{if(!r.ok)throw new Error('modello.json');return r.json()})]).then(([c,d])=>{SCHSRC={c:c,d:d}}).catch(e=>{schP=null;throw e}))} function schLoad(){if(SCH)return;SCH=new Function('THREE','OFF','S',SCHSRC.c)(THREE,SOFF,SCHSRC.d);SCH.group.position.set(SOFF,0,0);SCH.group.visible=false;S.add(SCH.group)}
function schIn(){if(SCHON)return;SCHON=1;schReady=0;if(tour)endTour();closeS();ptr.clear();sld.textContent='Sto aprendo la scuola…';sld.classList.add('on');bub.classList.remove('on');
setTimeout(function go(){if(!SCHON)return;if(!SCHSRC){schFetch().then(()=>setTimeout(go,0),()=>{SCHON=0;sld.textContent='Non riesco ad aprire la scuola: riprova tra poco.';setTimeout(()=>sld.classList.remove('on'),2500)});return}try{
schLoad();
if(!MLIGHTS){MLIGHTS=[];S.traverse(o=>{if(o.isLight&&o!==SH&&o!==SD&&o!==MKL)MLIGHTS.push(o)})}
MLIGHTS.forEach(l=>l.visible=false);SH.visible=SD.visible=MKL.visible=true;
S.background=new THREE.Color(SKY);S.fog=SFOG;C.far=600;C.updateProjectionMatrix();
SCH.group.visible=true;document.body.classList.add('sch');$('#tg').textContent='▶ Tour con Matty';
SCH.entry();yaw=0;pitch=0;SCT=null;bubMode='mus';$('#rm').textContent='Scuola · Ingresso';
schReady=1;schWelcome();
setTimeout(()=>sld.classList.remove('on'),700)
}catch(e){console.error('scuola',e);sld.textContent='La scuola non è disponibile su questo dispositivo.';schReady=0;setTimeout(()=>{schOut();sld.classList.remove('on')},1800)}},150)}
function schOut(){if(!SCHON)return;SCHON=0;schReady=0;SCT=null;bubMode='mus';bub.classList.remove('on');clearInterval(tmr);
document.body.classList.remove('sch','tour');$('#tg').textContent='▶ Tour guidato';smenu.style.display='none';sld.classList.remove('on');fd.style.opacity=0;
S.background=MBG;S.fog=MFOG;C.far=60;C.updateProjectionMatrix();
if(MLIGHTS)MLIGHTS.forEach(l=>l.visible=true);SH.visible=SD.visible=MKL.visible=false;
if(SCH)SCH.group.visible=false;
px=20.6;pz=0;yaw=Math.PI/2;pitch=0;room=-1;
if(RB){RB.drop=null;RB.m.position.set(0,RB.y0,-.5);RB.m.rotation.y=0;rbAnim('Wave')}}
function schPutMatty(mx_,mz_){if(!RB)return;const g=SCH.ground(mx_,mz_,.5),P=SCH.P;RB.m.position.set(SOFF+mx_,RB.y0-1+(g===null?0:g),mz_);RB.m.rotation.y=Math.atan2(P.x-mx_,P.z-mz_)}
function schNearSpot(){const P=SCH.P;for(const d of[2.2,1.8,1.4]){for(const a of[0,.5,-.5,1,-1,1.6,-1.6]){const an=yaw+a,dx=-Math.sin(an)*d,dz=-Math.cos(an)*d;if(SCH.blocked(P.x,P.z,P.y,dx,dz))continue;const g=SCH.ground(P.x+dx,P.z+dz,P.y);if(g===null||Math.abs(g-P.y)>.4)continue;return[P.x+dx,P.z+dz]}}return null}
function schCall(){const sp=schNearSpot();if(sp&&RB){schPutMatty(sp[0],sp[1]);rbAnim('Wave')}}
function schWelcome(){if(!RB){hint.textContent='Gira liberamente: ☰ Luoghi ti porta in aula, nei laboratori e in palestra.';hint.style.opacity=1;setTimeout(()=>hint.style.opacity=0,9000);return}
RB.drop=null;if(R.xr.isPresenting){hint.textContent='Gira liberamente nella scuola (il tour parlato è disponibile dalla versione web).';hint.style.opacity=1;setTimeout(()=>hint.style.opacity=0,9000)}const sp=schNearSpot();if(sp)schPutMatty(sp[0],sp[1]);rbAnim('Wave');
SCT={pend:1};bubMode='sch';
setTimeout(()=>{if(SCHON&&SCT&&SCT.pend&&!R.xr.isPresenting)tShow({t:'Ciao, sono Matty! Eccoci davanti alla scuola, in 3D. Vuoi che ti accompagni in un tour tra l’aula meeting, i laboratori e la palestra, oppure preferisci girare libero da solo?',bl:'Facciamo il tour ▶',xl:'Giro da solo'})},900)}
function schTour(){if(!SCH||!RB)return;smenu.style.display='none';closeS();SCT={on:1,i:0};bubMode='sch';document.body.classList.add('tour');schGo(0)}
function schGo(i){const T=SCT;T.i=i;const s=T.s=SST[i];T.t=0;bub.classList.remove('on');clearInterval(tmr);bubMode='sch';
const w=schRoute(s);if(w){T.ph='walk';T.w=w;rbAnim(w.run?'Running':'Walking');if(RB.cur)RB.cur.timeScale=Math.max(1,w.v/2.6);return}
T.ph='fade';fd.style.opacity=1;rbAnim('Idle');
setTimeout(()=>{if(SCT!==T)return;SCH.place(s.x,.5,s.z,s.yaw);yaw=s.yaw;pitch=.05;schPutMatty(s.m[0],s.m[1]);rbAnim(s.an);fd.style.opacity=0;
setTimeout(()=>{if(SCT!==T)return;T.ph='talk';T.t=0;tShow(s)},600)},500)}
function schNext(){if(!SCT)return;if(!SCT.on){schTour();return}if(SCT.ph!=='talk')return;if(SCT.s.last)schLeave();else schGo(SCT.i+1)}
function schExit(){const was=SCT;SCT=null;bubMode='mus';bub.classList.remove('on');clearInterval(tmr);fd.style.opacity=0;document.body.classList.remove('tour');
if(RB)rbAnim('Idle');if(was&&SCHON){hint.textContent='Sei libero di girare! ☰ Luoghi per andare dove vuoi, ▶ Tour con Matty per ripartire.';hint.style.opacity=1;setTimeout(()=>hint.style.opacity=0,9000)}}
function schLeave(){bub.classList.remove('on');clearInterval(tmr);fd.style.opacity=1;const T=SCT;
setTimeout(()=>{if(SCT!==T)return;schOut();fd.style.opacity=0;bubMode='info';tShow({t:'Eccoci di nuovo nel museo! Quando vuoi puoi rivedere la scuola: basta rientrare dal varco in fondo alla Sala 2.',bl:'Ok',nox:1})},550)}
function schMenu(){const Lm=$('#sml');Lm.innerHTML='';const secs=[['Con Matty',[['Tour con Matty ▶',()=>schTour()],['Vieni qui, Matty!',schCall]]]].concat(SCH.sections());
secs.forEach(([t,items])=>{const h=document.createElement('h2');h.textContent=t;Lm.append(h);const g=document.createElement('div');g.className='g';items.forEach(([n,f])=>{const b=document.createElement('button');b.type='button';b.textContent=n;b.onclick=()=>{smenu.style.display='none';if(SCT)schExit();f();yaw=SCH.P.yaw;pitch=0};g.append(b)});Lm.append(g)})}
$('#sm').onclick=()=>{if(!schReady)return;schMenu();smenu.style.display='block'};$('#smx').onclick=()=>{smenu.style.display='none'};
$('#sx').onclick=()=>{fd.style.opacity=1;setTimeout(()=>{schOut();fd.style.opacity=0},450)};
function schTick(dt){const P=SCH.P;if(RB){const m=RB.m;
MKL.position.set(m.position.x+(SOFF+P.x-m.position.x)*.35,m.position.y+1.5,m.position.z+(P.z-m.position.z)*.35);
if(SCT){if(SCT.pend||(SCT.on&&SCT.ph!=='walk'))m.rotation.y+=ad(Math.atan2(SOFF+P.x-m.position.x,P.z-m.position.z),m.rotation.y)*Math.min(1,dt*5);
if(SCT.on&&SCT.ph==='walk')schWalk(dt);
if(SCT.on&&SCT.ph==='talk'){SCT.t+=dt;if(SCT.t<1.2)yaw+=ad(SCT.s.yaw,yaw)*Math.min(1,dt*6);if(SCT.t>Math.max(16,SCT.s.t.length*.075+7))schNext()}}}}
function schFrame(dt,f,s,sn,cs){if(!schReady)return;const P=SCH.P;
const inp=Math.abs(JV.x)+Math.abs(JV.y)>.25||K.w||K.a||K.s||K.d||K.arrowup||K.arrowdown;
if(SCT&&inp&&(SCT.pend||(SCT.on&&(SCT.ph==='talk'||SCT.ph==='walk'))))schExit();
if(smenu.style.display==='block'){f=0;s=0}
const sp=(K.shift?4.5:3)*dt,l=Math.hypot(f,s);
if(l>.01&&!(SCT&&SCT.on)){const k=Math.min(1,l)/l;SCH.move((-sn*f+cs*s)*k*sp,(-cs*f-sn*s)*k*sp)}
const g=SCH.ground(P.x,P.z,P.y);if(g!==null)P.y+=(g-P.y)*Math.min(1,dt*10);
SCH.doorsUpdate(dt,RB?{x:RB.m.position.x-SOFF,z:RB.m.position.z}:null);
schTick(dt);
if(++schN%30===0)$('#rm').textContent='Scuola · '+SCH.where()}
$('#tg').onclick=()=>SCHON?schTour():startTour();
$('#bn').onclick=()=>bubMode==='sch'?schNext():bubMode==='info'?(bub.classList.remove('on'),bubMode='mus'):tNext();
$('#bx').onclick=()=>bubMode==='sch'?schExit():endTour();

function tourTick(dt){
if(RB&&RB.drop){const d=RB.drop;d.v-=9*dt;d.y+=d.v*dt;if(d.y<=0){d.y=0;d.v*=-.38;if(Math.abs(d.v)<.5){RB.drop=null;RB.m.position.y=RB.y0;rbAnim('Wave');tShow({t:'Ciao, sono Matty! Benvenuto nel museo dell’ISISS.'+(XMAS?' Buone feste! 🎄':'')+' Vuoi che ti accompagni in un giro?',bl:'Facciamo il tour ▶',xl:'Esploro da solo'});wt=setTimeout(()=>{if(!tour)bub.classList.remove('on')},16000);return}}RB.m.position.y=RB.y0+d.y}
if(!tour)return;const s=tour.s,m=RB.m,ped=s.r===PED,ty=ped?RB.y0:RB.y0-1;
if(tour.ph=='move'){
let dx=s.c[0]-px,dz=s.c[1]-pz,d=Math.hypot(dx,dz),st=2.6*dt;
if(d>st){px+=dx/d*st;pz+=dz/d*st}else{px=s.c[0];pz=s.c[1]}
const k=Math.min(1,dt*4);yaw+=ad(s.y,yaw)*k;pitch+=(.05-pitch)*k;
const rx=s.r[0]-m.position.x,rz=s.r[1]-m.position.z,rd=Math.hypot(rx,rz),rs=2.6*dt;
if(rd>rs){m.position.x+=rx/rd*rs;m.position.z+=rz/rd*rs;m.rotation.y+=ad(Math.atan2(rx,rz),m.rotation.y)*Math.min(1,dt*10)}else{m.position.x=s.r[0];m.position.z=s.r[1]}
m.position.y+=(ty-m.position.y)*Math.min(1,dt*6);
if(d<.02&&rd<.02&&(s.walk||Math.abs(ad(s.y,yaw))<.05)){if(s.walk){tNext();return}tour.ph='talk';tour.t=0;rbAnim(s.an);tShow(s)}}
else if(tour.ph=='talk'){tour.t+=dt;m.rotation.y+=ad(Math.atan2(px-m.position.x,pz-m.position.z),m.rotation.y)*Math.min(1,dt*5);m.position.y+=(ty-m.position.y)*Math.min(1,dt*6);if(tour.t>Math.max(16,s.t.length*.075+7))tNext()}}

const wi=setInterval(()=>{const e=document.getElementById('ld');if(RB&&(!e||e.classList.contains('off'))){clearInterval(wi);if(!tour&&!SCHON&&!sheet.classList.contains('open')){RB.drop={y:1.8,v:0};RB.m.position.y=RB.y0+1.8;rbAnim('Jump')}}},200);
/* ====== VR (WebXR) ====== */
const vd=new THREE.Vector3(),vp=new THREE.Vector3(),vq=new THREE.Quaternion(),vdir=new THREE.Vector3();let snapT=0;
function vrYaw(){C.getWorldDirection(vd);return Math.atan2(-vd.x,-vd.z)}
function vrIn(dt){const o={f:0,s:0},ss=R.xr.getSession();if(!ss)return o;snapT-=dt;
ss.inputSources.forEach(src=>{const g=src.gamepad;if(!g||!g.axes)return;const a=g.axes,x=a.length>2?a[2]:a[0],y=a.length>3?a[3]:a[1]||0;
if(src.handedness=='left'){if(Math.abs(x)>.15)o.s+=x;if(Math.abs(y)>.15)o.f-=y}
else if(Math.abs(x)>.7&&snapT<=0){yaw-=Math.sign(x)*Math.PI/6;snapT=.3}});
if(tour&&(o.f||o.s))endTour();return o}
const vc=document.createElement('canvas');vc.width=1024;vc.height=768;
const VP=new THREE.Mesh(new THREE.PlaneGeometry(2.4,1.8),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(vc),toneMapped:false}));VP.material.map.encoding=THREE.sRGBEncoding;VP.visible=false;S.add(VP);
function wr(g,tx,x,y,w,lh){let l='';tx.split(/\s+/).forEach(q=>{const t=l?l+' '+q:q;if(g.measureText(t).width>w&&l){g.fillText(l,x,y);y+=lh;l=q}else l=t});if(l){g.fillText(l,x,y);y+=lh}return y}
function vrShow(id){const e=document.getElementById(id);if(!e)return;const g=vc.getContext('2d');
g.fillStyle='#14233f';g.fillRect(0,0,1024,768);g.strokeStyle='#f4e6c8';g.lineWidth=6;g.strokeRect(12,12,1000,744);g.fillStyle='#f4e6c8';g.textAlign='left';
g.font='bold 46px Georgia,serif';let y=wr(g,(e.querySelector('h1,h2')||{}).textContent||'',50,92,920,56)+10;
g.font='32px Georgia,serif';
const L=[...e.querySelectorAll('p,li')].filter(n=>!n.closest('figure,#ic,#ba,#qr')).map(n=>(n.tagName=='LI'?'• ':'')+n.textContent.trim()).filter(Boolean);
for(const t of L){if(y>660){g.fillText('…',50,y);break}y=wr(g,t,50,y,920,42)+8}
g.font='italic 26px Georgia,serif';g.fillStyle='#c9b88f';g.fillText('Grilletto: chiudi · giochi e link sono nella versione web',50,735);
VP.material.map.needsUpdate=true;C.getWorldPosition(vp);C.getWorldDirection(vdir);vdir.y=0;vdir.normalize();
VP.position.copy(vp).addScaledVector(vdir,1.9);VP.position.y=Math.max(1.2,vp.y-.05);VP.lookAt(vp.x,VP.position.y,vp.z);VP.visible=true}
function vrPick(c){if(VP.visible){VP.visible=false;return}
c.getWorldPosition(vp);c.getWorldQuaternion(vq);vdir.set(0,0,-1).applyQuaternion(vq);ray.set(vp,vdir);ray.far=14;
const h=ray.intersectObjects(hot)[0];if(!h)return;const i=h.object.userData.id;
if(SCHON)return;if(i=='scuola'||i=='sala2'){schIn();return}
if(i=='p-natale'&&NP.v){if(NP.v.muted||NP.v.paused){NP.v.muted=false;NP.v.play().catch(()=>{})}else npGo(NP.i+1);return}
vrShow(i)}
[0,1].forEach(i=>{const c=R.xr.getController(i);RIG.add(c);
c.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(),new THREE.Vector3(0,0,-3)]),new THREE.LineBasicMaterial({color:0xffe8a0})));
c.addEventListener('selectstart',()=>vrPick(c))});
(function(){const vb=document.createElement('button'),gb=document.createElement('div');vb.type='button';vb.textContent='🥽 Entra in VR';vb.hidden=true;
gb.style.cssText='display:flex;gap:8px';gb.append($('#tb'),vb);$('#hud').append(gb);
if(navigator.xr&&navigator.xr.isSessionSupported)navigator.xr.isSessionSupported('immersive-vr').then(ok=>{vb.hidden=!ok}).catch(()=>{});
vb.onclick=async()=>{const ss=R.xr.getSession();if(ss){ss.end();return}
try{const se=await navigator.xr.requestSession('immersive-vr',{optionalFeatures:['local-floor','bounded-floor']});await R.xr.setSession(se);closeS();endTour();VP.visible=false;vb.textContent='Esci dalla VR';
se.addEventListener('end',()=>{vb.textContent='🥽 Entra in VR';VP.visible=false;setTimeout(rs,50)})}catch(e){console.warn('VR non avviata',e);vb.textContent='VR non disponibile'}}})();
let last=performance.now();
R.setAnimationLoop(function loopSafe(t){try{loop(t)}catch(e){console.error('loop',e)}});function loop(t){const dt=Math.min((t-last)/1000,.05);last=t;const opx=px,opz=pz;
let f=(K.w||K.arrowup?1:0)-(K.s||K.arrowdown?1:0),s=(K.d?1:0)-(K.a?1:0);
yaw+=((K.arrowleft?1:0)-(K.arrowright?1:0))*1.8*dt;
ptr.forEach(p=>{if(p.move){const ax=p.x-p.sx,ay=p.y-p.sy,m=Math.hypot(ax,ay);if(m>10){const k=Math.min(m,70)/70;s+=ax/m*k;f-=ay/m*k}}});s+=JV.x;f-=JV.y;
if(R.xr.isPresenting){const q=vrIn(dt);f+=q.f;s+=q.s}if(sheet.classList.contains('open')){f=0;s=0}const v=3*dt,hy=R.xr.isPresenting?vrYaw():yaw,sn=Math.sin(hy),cs=Math.cos(hy);
if(tour&&(Math.abs(JV.x)+Math.abs(JV.y)>.25||K.w||K.a||K.s||K.d||K.arrowup||K.arrowdown))endTour();if(SCHON)schFrame(dt,f,s,sn,cs);else{px+=(-sn*f+cs*s)*v;pz+=(-cs*f-sn*s)*v;tourTick(dt)}
if(!SCHON&&!okp(px,pz)){if(okp(px,opz))pz=opz;else if(okp(opx,pz))px=opx;else{px=opx;pz=opz}}
if(!SCHON){const qx=px,qz=pz+.5,d=Math.hypot(qx,qz);if(d<1.1&&d>.001){px=qx/d*1.1;pz=qz/d*1.1-.5}}
if(!SCHON){const rn=rname(px,pz);if(rn!==room){room=rn;$('#rm').textContent='Museo ISISS · '+RN[rn]}if(!tour&&px>22.4&&Math.abs(pz)<1.5)schIn()}
{const SP=SCHON&&SCH?SCH.P:null,bx=SP?SOFF+SP.x:px,bz=SP?SP.z:pz,by=SP?SP.y:0,ey=SP?SCH.EYE:1.6;if(R.xr.isPresenting){RIG.position.set(bx,by,bz);RIG.rotation.y=yaw}else{RIG.position.set(0,0,0);RIG.rotation.y=0;C.position.set(bx,by+ey,bz);C.rotation.set(pitch,yaw,0,'YXZ')}}
if(mx)mx.update(dt);if(!SCHON)atmo(t,dt);st.rotation.y+=dt*2;twk(t);kn.rotation.y+=dt*.8;kn.position.set(0,1.75+Math.sin(t/700)*.06,-.5);
R.render(S,C)}
}catch(e){ldDone();openS();$('#hint').textContent='La vista 3D non è disponibile su questo dispositivo: ecco la versione testuale.'}
},150)
