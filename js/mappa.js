/* Mappa del museo: pianta con la tua posizione, sale già timbrate e salto rapido toccando una sala.
   Legge le variabili di app.js (px, pz, yaw, walk) senza modificarlo. */
(function(){
  const q=s=>document.querySelector(s);
  const el=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e};
  const A={px:()=>px,pz:()=>pz,yaw:()=>yaw,walk:()=>walk,SCHON:()=>SCHON,tour:()=>tour};
  const G=n=>{try{return A[n]()}catch(e){return undefined}};   /* legge le variabili globali di app.js */
  const X0=-7.2,X1=24.2,Z0=-17.2,Z1=17.2,W=X1-X0,H=Z1-Z0;
  /* sale: nome, id del timbro del passaporto, punto d'arrivo e punto verso cui guardare */
  const SALE=[
    {n:'Sala 1 · Progetti',id:'s1',lab:[17,-12],go:[11.5,-12],look:[20,-12],ok:(x,z)=>x>=10&&z<-6},
    {n:'Sala 2 · La Scuola',id:'s2',lab:[17,0],go:[11.5,0],look:[22,0],ok:(x,z)=>x>=10&&z>=-6&&z<6},
    {n:'Sala 3 · Community',id:'s3',lab:[17,12],go:[11.5,12],look:[20,12],ok:(x,z)=>x>=10&&z>=6},
    {n:'Atrio',id:'atrio',lab:[0,2.6],go:[0,3.6],look:[0,-.5],ok:(x,z)=>x<7}
  ];
  const visti=()=>{try{return JSON.parse(localStorage.getItem('isissPassaporto')||'{}').t||{}}catch(e){return {}}};

  const btn=el('button','','🗺️ Mappa');btn.id='mp';btn.type='button';document.body.append(btn);

  let pan=null,cv=null,raf=0,prec=null;
  const esc=e=>{if(e.key==='Escape')chiudi()};
  function chiudi(){if(!pan)return;cancelAnimationFrame(raf);pan.remove();pan=cv=null;document.removeEventListener('keydown',esc);if(prec&&prec.focus)prec.focus()}

  function disegna(){
    if(!cv)return;
    const g=cv.getContext('2d'),dpr=cv.width/cv.clientWidth,w=cv.clientWidth,h=cv.clientHeight,k=w/W;
    g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,w,h);
    const sx=x=>(x-X0)*k,sz=z=>(z-Z0)*k;
    const walk=G('walk')||[],px=G('px'),pz=G('pz'),yaw=G('yaw')||0,scuola=G('SCHON');
    const css=getComputedStyle(document.documentElement),fg=css.getPropertyValue('--fg').trim()||'#211b15',link=css.getPropertyValue('--link').trim()||'#9c2a1f';
    const dark=matchMedia('(prefers-color-scheme:dark)').matches&&document.documentElement.dataset.theme!=='light'||document.documentElement.dataset.theme==='dark';
    /* pavimento */
    g.fillStyle=dark?'#4a3f32':'#e4d3b0';g.strokeStyle=dark?'#c8b48c':'#7a6240';g.lineWidth=2;
    walk.forEach(r=>{g.fillRect(sx(r[0]),sz(r[2]),(r[1]-r[0])*k,(r[3]-r[2])*k)});
    /* stanza corrente */
    if(!scuola&&typeof px==='number'){const c=SALE.find(s=>s.ok(px,pz));if(c){const r=c.id==='atrio'?walk[0]:c.id==='s1'?walk[2]:c.id==='s2'?walk[3]:walk[4];if(r){g.fillStyle=dark?'rgba(255,157,138,.22)':'rgba(156,42,31,.16)';g.fillRect(sx(r[0]),sz(r[2]),(r[1]-r[0])*k,(r[3]-r[2])*k)}}}
    walk.slice(0,5).forEach(r=>g.strokeRect(sx(r[0]),sz(r[2]),(r[1]-r[0])*k,(r[3]-r[2])*k));
    /* etichette */
    const V=visti();g.textAlign='center';g.textBaseline='middle';
    SALE.forEach(s=>{g.fillStyle=fg;g.font='bold '+Math.round(k*.95)+'px Georgia,serif';g.fillText(s.n.split(' · ')[0]+(V[s.id]?' ✓':''),sx(s.lab[0]),sz(s.lab[1]));
      const p=s.n.split(' · ')[1];if(p){g.font=Math.round(k*.75)+'px Georgia,serif';g.globalAlpha=.75;g.fillText(p,sx(s.lab[0]),sz(s.lab[1])+k*1.2);g.globalAlpha=1}});
    g.save();g.translate(sx(8.5),sz(0));g.rotate(-Math.PI/2);g.font=Math.round(k*.7)+'px Georgia,serif';g.globalAlpha=.7;g.fillStyle=fg;g.fillText('Corridoio',0,0);g.restore();g.globalAlpha=1;
    g.font=Math.round(k*1.6)+'px serif';g.fillText('🤖',sx(0),sz(-.5));          /* Matty sul piedistallo */
    g.font=Math.round(k*.75)+'px Georgia,serif';g.fillStyle=link;g.fillText('Scuola 3D ▸',sx(22.3),sz(-2.2));
    /* tu sei qui */
    if(scuola){g.fillStyle=link;g.font='bold '+Math.round(k*.9)+'px Georgia,serif';g.fillText('Sei nella scuola in 3D',w/2,h-k*1.2)}
    else if(typeof px==='number'){
      const t=performance.now()/600,pr=(.9+.35*Math.sin(t))*k;
      g.fillStyle=link;g.globalAlpha=.25;g.beginPath();g.arc(sx(px),sz(pz),pr,0,7);g.fill();g.globalAlpha=1;
      g.save();g.translate(sx(px),sz(pz));g.rotate(-yaw);g.fillStyle=link;g.strokeStyle='#fff';g.lineWidth=2;
      g.beginPath();g.moveTo(0,-k*.8);g.lineTo(k*.55,k*.6);g.lineTo(0,k*.25);g.lineTo(-k*.55,k*.6);g.closePath();g.fill();g.stroke();g.restore();
    }
    raf=requestAnimationFrame(disegna);
  }

  function vai(s){
    if(G('SCHON'))return;
    try{if(G('tour')&&typeof endTour==='function')endTour()}catch(e){void e}
    try{
      px=s.go[0];pz=s.go[1];yaw=Math.atan2(-(s.look[0]-s.go[0]),-(s.look[1]-s.go[1]));pitch=0;
    }catch(e){console.warn('mappa: spostamento non riuscito',e);return}
    chiudi();
  }

  function apri(){
    if(pan)chiudi();
    prec=document.activeElement;
    pan=el('div','ppo');pan.addEventListener('click',e=>{if(e.target===pan)chiudi()});
    const c=el('div','ppc mpc');c.setAttribute('role','dialog');c.setAttribute('aria-modal','true');c.setAttribute('aria-label','Mappa del museo');
    c.append(el('h2','','Mappa del museo'));
    c.append(el('p','',G('SCHON')?'Ora sei dentro la scuola in 3D.':'Il punto con la freccia sei tu. Tocca una sala per andarci subito.'));
    cv=el('canvas','mpv');cv.setAttribute('aria-label','Pianta del museo');
    const wpx=Math.min(340,innerWidth-64),dpr=Math.min(devicePixelRatio||1,2);
    cv.style.width=wpx+'px';cv.style.height=Math.round(wpx*H/W)+'px';cv.width=wpx*dpr;cv.height=Math.round(wpx*H/W)*dpr;
    cv.addEventListener('click',e=>{
      const r=cv.getBoundingClientRect(),x=X0+(e.clientX-r.left)/r.width*W,z=Z0+(e.clientY-r.top)/r.height*H;
      const s=SALE.find(s=>s.ok(x,z)&&(s.id==='atrio'?x<7:x>=10));if(s)vai(s)
    });
    c.append(cv);
    const row=el('p','ppr');const x=el('button','gb','Chiudi');x.type='button';x.onclick=chiudi;row.append(x);c.append(row);
    pan.append(c);document.body.append(pan);document.addEventListener('keydown',esc);x.focus();disegna();
  }
  btn.onclick=apri;
})();
