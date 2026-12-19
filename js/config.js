/* ============================================================
   CONFIGURAZIONE "ISCRIVITI / OPEN DAY"
   Modifica solo questo file per aggiornare date e contatti:
   non serve toccare il resto del codice.
   ============================================================ */
const CTA_CONFIG={
  /* Testo libero con data e orario dell'open day. Se lo lasci vuoto,
     il museo mostra "Le date sono sul sito della scuola".
     Esempio: 'sabato 17 gennaio 2027, dalle 15:00 alle 18:00' */
  openDay:'',
  /* Facoltativo: link per prenotare un posto all'open day (modulo online, ecc.) */
  openDayLink:'',
  telefono:'0823 911060',
  /* Facoltativo: se lo compili compare il pulsante "Scrivici" */
  email:'',
  /* Portale ufficiale delle iscrizioni online (Ministero dell'Istruzione e del Merito) */
  iscrizioniUrl:'https://www.istruzione.it/iscrizionionline/',
  /* Sito della scuola, dove sono pubblicate le date degli open day */
  sito:'https://isissmatese.edu.it',
  /* Dove vengono inviate le risposte del questionario.
     'salva.php' le aggiunge al file dati/risposte.txt sul server della scuola
     (serve un hosting con PHP: vedi LEGGIMI.txt). Se usi un altro servizio
     (es. Formspree), metti qui il suo indirizzo: riceve un POST in JSON. */
  formEndpoint:'https://formspree.io/f/xkjbvaav'
};
