<?php
/* Riceve le risposte del questionario del museo e le aggiunge, una per studente,
   al file dati/risposte.txt. Richiede un hosting con PHP (7.4 o successivo). */
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

function fine($codice, $ok, $msg = '') {
    http_response_code($codice);
    echo json_encode(array('ok' => $ok, 'msg' => $msg));
    exit;
}
function pulisci($v, $max = 120) {
    if (!is_string($v)) return '';
    $v = preg_replace('/[\x00-\x1F\x7F]+/u', ' ', $v);
    $v = trim($v === null ? '' : $v);
    return function_exists('mb_substr') ? mb_substr($v, 0, $max, 'UTF-8') : substr($v, 0, $max);
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') fine(405, false, 'Metodo non consentito');

$grezzo = file_get_contents('php://input', false, null, 0, 4097);
if ($grezzo === false || strlen($grezzo) > 4096) fine(413, false, 'Richiesta troppo grande');
$in = json_decode($grezzo, true);
if (!is_array($in)) fine(400, false, 'Dati non validi');

/* campo trappola per i robot: si finge che sia andato tutto bene */
if (!empty($in['sito'])) fine(200, true);

$nome     = pulisci(isset($in['nome']) ? $in['nome'] : '');
$scuola   = pulisci(isset($in['scuola']) ? $in['scuola'] : '');
$piaciuto = pulisci(isset($in['piaciuto']) ? $in['piaciuto'] : '');
$interesse = pulisci(isset($in['interesse']) ? $in['interesse'] : '');
$contatto = pulisci(isset($in['contatto']) ? $in['contatto'] : '');

if ($nome === '' || $scuola === '') fine(422, false, 'Nome e scuola sono obbligatori');
if (!in_array($piaciuto, array('Tanto', 'Abbastanza', 'Poco'), true)) fine(422, false, 'Risposta non valida');
if (!in_array($interesse, array('Sì', 'Forse', 'No'), true)) fine(422, false, 'Risposta non valida');

$cartella = __DIR__ . '/dati';
if (!is_dir($cartella)) {
    if (!@mkdir($cartella, 0750, true)) fine(500, false, 'Impossibile creare la cartella dati');
}
/* la cartella non deve essere scaricabile dal web (Apache) */
if (!file_exists($cartella . '/.htaccess')) {
    @file_put_contents($cartella . '/.htaccess', "Require all denied\n<IfModule !mod_authz_core.c>\nDeny from all\n</IfModule>\n");
}

$blocco = '=== ' . date('d/m/Y H:i:s') . " ===\n"
    . 'Nome: ' . $nome . "\n"
    . 'Scuola di provenienza: ' . $scuola . "\n"
    . 'Ti è piaciuto il museo: ' . $piaciuto . "\n"
    . 'Interesse per Informatica e Web Design: ' . $interesse . "\n"
    . 'Contatto: ' . ($contatto !== '' ? $contatto : '—') . "\n\n";

if (file_put_contents($cartella . '/risposte.txt', $blocco, FILE_APPEND | LOCK_EX) === false) {
    fine(500, false, 'Impossibile salvare');
}
fine(200, true);
