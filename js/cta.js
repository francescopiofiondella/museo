/* Invito all'azione + questionario.
   Pulsante "Iscriviti" -> questionario (piaciuto? interessa? da che scuola vieni?) -> salvataggio.
   Dati e indirizzo di salvataggio: js/config.js */
(function(){
  const C=(typeof CTA_CONFIG!=='undefined'&&CTA_CONFIG)||{};
  const q=s=>document.querySelector(s);
  const apri=id=>{if(window.openS)window.openS(id)};

  /* ---------- scheda contatti ---------- */
  const od=q('#cta-od');
  if(od){
    od.textContent='';
    if(C.openDay){
      const b=document.createElement('b');b.textContent='Open day: ';
      od.append(b,C.openDay);
      if(C.openDayLink){const a=document.createElement('a');a.href=C.openDayLink;a.target='_blank';a.rel='noopener';a.textContent=' Prenota il tuo posto ↗';od.append(a)}
    }else{
      od.append('Le date degli open day sono pubblicate sul ');
      const a=document.createElement('a');a.href=C.sito||'https://isissmatese.edu.it';a.target='_blank';a.rel='noopener';a.textContent='sito della scuola ↗';
      od.append(a,'.');
    }
  }
  const tel=q('#cta-tel');
  if(tel&&C.telefono){tel.href='tel:'+C.telefono.replace(/[^+\d]/g,'');tel.textContent='Chiama '+C.telefono}
  const isc=q('#cta-isc');
  if(isc&&C.iscrizioniUrl)isc.href=C.iscrizioniUrl;
  if(C.email){
    const p=q('#cta-btns');
    if(p){const a=document.createElement('a');a.className='go';a.href='mailto:'+C.email;a.textContent='Scrivici';p.append(' ',a)}
  }

  /* ---------- pulsanti che aprono il questionario ---------- */
  const b=q('#cta');if(b)b.onclick=()=>apri('questionario');
  const e=q('#cta-end-b');if(e)e.onclick=()=>apri('questionario');

  /* ---------- questionario ---------- */
  const pulisci=(v,m)=>String(v==null?'':v).replace(/[\u0000-\u001f\u007f]+/g,' ').trim().slice(0,m||120);
  /* Un blocco di testo per ogni studente (stesso formato di salva.php) */
  function blocco(r){
    const d=r.data?new Date(r.data):null;
    const ts=d&&!isNaN(d)?d.toLocaleString('it-IT'):'';
    return ['=== '+ts+' ===','Nome: '+r.nome,'Scuola di provenienza: '+r.scuola,'Ti è piaciuto il museo: '+r.piaciuto,'Interesse per Informatica e Web Design: '+r.interesse,'Contatto: '+(r.contatto||'—'),''].join('\n');
  }
  /* Salvataggio: nell'artefatto Claude usa il suo database, altrove l'indirizzo di config */
  async function invia(r){
    if(window.claude){
      let db=null;
      try{db=await window.claude.use('db')}catch(_){}
      if(db){await db.collection('risposte').add(r);return}
    }
    if(!C.formEndpoint)throw new Error('nessun salvataggio configurato');
    const ac=new AbortController(),tm=setTimeout(()=>ac.abort(),12000);
    try{
      const res=await fetch(C.formEndpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(r),signal:ac.signal});
      if(!res.ok)throw new Error('HTTP '+res.status);
    }finally{clearTimeout(tm)}
  }
  window.ISISS_QZ={blocco,invia,pulisci};

  const f=q('#qz');
  if(f){
    const msg=q('#qz-msg'),send=q('#qz-send');
    let busy=0;
    f.addEventListener('submit',async ev=>{
      ev.preventDefault();if(busy)return;
      const d=new FormData(f);
      if(d.get('sito'))return; // campo trappola per i robot
      const r={data:new Date().toISOString(),piaciuto:pulisci(d.get('piaciuto')),interesse:pulisci(d.get('interesse')),scuola:pulisci(d.get('scuola')),nome:pulisci(d.get('nome')),contatto:pulisci(d.get('contatto'))};
      const err=!r.piaciuto?['Dicci se ti è piaciuto il museo.','piaciuto']:!r.interesse?['Dicci se ti interessa l’indirizzo.','interesse']:!r.scuola?['Scrivi da quale scuola vieni.','scuola']:!r.nome?['Scrivi il tuo nome e cognome.','nome']:!d.get('privacy')?['Per inviare serve spuntare la casella sulla privacy.','privacy']:null;
      if(err){msg.textContent=err[0];const t=f.querySelector('[name="'+err[1]+'"]');if(t)t.focus();return}
      busy=1;send.disabled=true;msg.textContent='Invio in corso…';
      try{
        await invia(r);
        f.hidden=true;q('#qz-ok').hidden=false;msg.textContent='';
      }catch(x){
        msg.textContent='Non sono riuscito a salvare le risposte. Riprova tra poco'+(C.telefono?' o chiama lo '+C.telefono:'')+'.';
      }finally{busy=0;send.disabled=false}
    });
    const info=q('#qz-info');if(info)info.onclick=()=>apri('contatti');
    const again=q('#qz-again');if(again)again.onclick=()=>{f.reset();f.hidden=false;q('#qz-ok').hidden=true;msg.textContent=''};
  }

  /* ---------- solo nell'artefatto: elenco .txt per chi può modificare ---------- */
  if(window.claude){
    (async()=>{
      try{
        const u=await window.claude.use('user');
        if(!u||!(await u.canEdit()))return;
        const box=q('#qz-admin'),btn=q('#qz-dl');if(!box||!btn)return;
        box.hidden=false;
        btn.onclick=async()=>{
          try{
            const db=await window.claude.use('db'),dl=await window.claude.use('downloads');
            if(!db||!dl){btn.textContent='Download non disponibile qui';return}
            const s=await db.collection('risposte').orderBy('data').get();
            const txt=s.docs.map(x=>blocco(x.data())).join('\n')||'Nessuna risposta per ora.\n';
            await dl.save({filename:'risposte-museo.txt',data:txt});
          }catch(x){btn.textContent='Download non riuscito: riprova'}
        };
      }catch(_){}
    })();
  }
})();
