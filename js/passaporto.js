/* Passaporto del visitatore.
   Ogni sala visitata dà un timbro; con tutti i timbri compare l'invito all'open day.
   Non tocca app.js: capisce dove sei guardando il titolo in alto (#rm), che il museo aggiorna da solo.
   Salva i timbri solo sul telefono del visitatore (localStorage), nessun dato va online. */
(function(){
  const SALE=[
    {id:'atrio',nome:'Atrio',sala:'Sala 0',ico:'🏛️',col:'#b3372a'},
    {id:'s1',nome:'Progetti',sala:'Sala 1',ico:'💻',col:'#1f6fb2'},
    {id:'s2',nome:'La Scuola',sala:'Sala 2',ico:'🚪',col:'#8a5a14'},
    {id:'s3',nome:'Community',sala:'Sala 3',ico:'🎮',col:'#2e8b57'},
    {id:'sc',nome:'Scuola in 3D',sala:'Dentro',ico:'🏫',col:'#7b3fa0'}
  ];
  const KEY='isissPassaporto',N=SALE.length;
  const C=(typeof CTA_CONFIG!=='undefined'&&CTA_CONFIG)||{};
  const q=s=>document.querySelector(s);
  const rm=q('#rm');if(!rm)return;

  let st={t:{},fin:0};
  try{const v=JSON.parse(localStorage.getItem(KEY)||'null');if(v&&v.t)st=v}catch(e){}
  const salva=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}};
  const n=()=>SALE.filter(s=>st.t[s.id]).length;
  const el=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e};

  /* ---------- pulsante ---------- */
  const btn=el('button','','');btn.id='pp';btn.type='button';
  document.body.append(btn);
  const aggBtn=()=>{btn.textContent='🛂 '+n()+'/'+N;btn.setAttribute('aria-label','Passaporto del visitatore: '+n()+' timbri su '+N)};

  /* ---------- timbro ---------- */
  const rot=id=>{let h=0;for(const c of id)h=(h*31+c.charCodeAt(0))%97;return (h%25)-12};
  function timbro(s,piccolo){
    const d=el('div','pst'+(piccolo?' sm':''));
    d.style.setProperty('--c',s.col);d.style.setProperty('--r',rot(s.id)+'deg');
    d.append(el('span','pi',s.ico),el('b','',s.sala),el('small','',s.nome));
    return d;
  }

  /* ---------- avviso "nuovo timbro" ---------- */
  function avviso(s,fine){
    const o=el('div','ppt');o.setAttribute('role','status');
    if(fine){o.append(el('b','','Passaporto completo! 🎉'),el('span','','Hai visto tutto il museo'))}
    else{o.append(timbro(s),el('span','','Nuovo timbro · '+n()+'/'+N))}
    document.body.append(o);setTimeout(()=>o.remove(),fine?2600:2300);
  }

  /* ---------- scheda passaporto ---------- */
  let pan=null,prec=null;
  function chiudi(){if(!pan)return;pan.remove();pan=null;document.removeEventListener('keydown',esc);if(prec&&prec.focus)prec.focus()}
  const esc=e=>{if(e.key==='Escape')chiudi()};
  function apriScheda(){
    if(pan)chiudi();
    prec=document.activeElement;
    pan=el('div','ppo');pan.addEventListener('click',e=>{if(e.target===pan)chiudi()});
    const c=el('div','ppc');c.setAttribute('role','dialog');c.setAttribute('aria-modal','true');c.setAttribute('aria-label','Passaporto del visitatore');
    c.append(el('h2','','Passaporto del visitatore'));
    const compl=n()===N;
    c.append(el('p','',compl?'Hai raccolto tutti i timbri!':'Visita le sale del museo e raccogli i timbri: ne mancano '+(N-n())+'.'));
    const g=el('div','ppg');
    SALE.forEach(s=>{
      if(st.t[s.id])g.append(timbro(s));
      else{const v=el('div','pst vuoto');v.append(el('span','pi','?'),el('b','',s.sala),el('small','',s.nome));g.append(v)}
    });
    c.append(g);
    if(compl){
      const f=el('div','ppf');
      f.append(el('p','','Ti è piaciuto? Questi progetti li fanno gli studenti di Informatica e Web Design: vieni a trovarci!'));
      const od=el('p','');
      if(C.openDay){od.append(el('b','','Open day: '),C.openDay)}else{od.textContent='Le date dell’open day sono sul sito della scuola.'}
      f.append(od);
      const b1=el('button','go','Iscriviti all’open day');b1.type='button';b1.onclick=()=>{chiudi();if(window.openS)window.openS('questionario')};
      const b2=el('button','gb','Date e contatti');b2.type='button';b2.onclick=()=>{chiudi();if(window.openS)window.openS('contatti')};
      f.append(b1,' ',b2);c.append(f);
    }
    const row=el('p','ppr');
    const x=el('button','gb','Chiudi');x.type='button';x.onclick=chiudi;
    const z=el('button','ppz','Azzera timbri');z.type='button';z.onclick=()=>{if(confirm('Vuoi azzerare tutti i timbri?')){st={t:{},fin:0};salva();aggBtn();chiudi()}};
    row.append(x,' ',z);c.append(row);
    pan.append(c);document.body.append(pan);document.addEventListener('keydown',esc);x.focus();
  }
  btn.onclick=apriScheda;

  /* ---------- assegna timbri ---------- */
  function dai(id){
    if(st.t[id])return;
    const s=SALE.find(x=>x.id===id);if(!s)return;
    st.t[id]=1;aggBtn();
    if(n()===N&&!st.fin){st.fin=1;salva();avviso(s);setTimeout(()=>avviso(null,1),2400);setTimeout(apriScheda,5200)}
    else{salva();avviso(s)}
  }
  function daTesto(t){
    t=(t||'').trim();
    if(/^Scuola/.test(t))return 'sc';
    if(/Atrio/.test(t))return 'atrio';
    if(/Sala 1/.test(t))return 's1';
    if(/Sala 2/.test(t))return 's2';
    if(/Sala 3/.test(t))return 's3';
    return null;
  }
  new MutationObserver(()=>{const id=daTesto(rm.textContent);if(id&&!q('#ld'))dai(id)}).observe(rm,{childList:true,characterData:true,subtree:true});

  /* l'atrio si timbra quando finisce il caricamento */
  aggBtn();
  const t0=setInterval(()=>{if(!q('#ld')){clearInterval(t0);setTimeout(()=>dai(daTesto(rm.textContent)||'atrio'),1500)}},400);

  window.passaportoReset=()=>{st={t:{},fin:0};salva();aggBtn()};
})();
