// @ts-nocheck
import { customTicker, customTimers } from "../customGuard.ts";
const __mk = customTicker("PianoControlli");
const { setTimeout, setInterval, clearTimeout, clearInterval } = customTimers("PianoControlli");
import { useState } from "react";
import { Card, Field, TextInput, Select, Button, useTable, usePrototype } from "../floware";

const SESSIONI = ["1° semestre 2026", "2° semestre 2026"];
const CAMPI = ["Data estrazione", "Chiusura verifiche", "Data verbale", "Trasmissione esiti"];

function dataGiorno(testo) {__mk();
  const parti = testo.includes("/") ? testo.split("/").reverse() : testo.split("-");
  if (parti.length !== 3) return "";
  return parti.join("-");
}

export default function PianoControlli({ pageId }) {__mk();
  const table = useTable(pageId);
  const { openDetail } = usePrototype();
  const [piani, setPiani] = useState([{ date: ["", "", "", ""], stato: "In corso" }, { date: ["", "", "", ""], stato: "Da avviare" }]);
  const [sessione, setSessione] = useState("Tutte");
  const [settore, setSettore] = useState("Tutti");
  const [tipo, setTipo] = useState("Tutti");
  if (!table) return null;
  const iSessione = table.column("Sessione");
  const iStato = table.column("Stato");
  const iUfficio = table.column("Ufficio");
  const iCrit = table.column("Criticità");
  const iScadenza = table.column("Scadenza chiarimenti");
  const iAtto = table.column("Atto");
  if ([iSessione, iStato, iUfficio, iCrit, iScadenza, iAtto].some(i => (__mk(), i < 0))) return <p>Servono le colonne Sessione, Stato, Ufficio, Criticità, Scadenza chiarimenti e Atto.</p>;
  const aggiorna = (indice, campo, valore) => (__mk(), setPiani(piani.map((p, i) => (__mk(), i !== indice ? p : campo === -1 ? { date: p.date, stato: valore } : { date: p.date.map((d, j) => (__mk(), j === campo ? valore : d)), stato: p.stato }))));
  const righe = table.rows.map((r, indice) => ((__mk(), { r, indice }))).filter(x => (__mk(), sessione === "Tutte" || x.r[iSessione] === sessione));
  const verificato = r => (__mk(), ["Criticità rilevata", "Verbale da chiudere", "Conforme", "Concluso"].includes(r[iStato]));
  const conforme = r => (__mk(), r[iStato] === "Conforme" || (r[iStato] === "Concluso" && r[iCrit].trim().toLowerCase() === "nessuna rilevata"));
  const haCriticita = r => (__mk(), !["", "—", "nessuna", "nessuna rilevata", "da verificare"].includes(r[iCrit].trim().toLowerCase()));
  const aperta = r => (__mk(), haCriticita(r) && !["Concluso", "Conforme"].includes(r[iStato]));
  const oggi = new Date();
  const giorno = String(oggi.getFullYear()) + "-" + String(oggi.getMonth() + 1).padStart(2, "0") + "-" + String(oggi.getDate()).padStart(2, "0");
  const nVerificati = righe.filter(x => (__mk(), verificato(x.r))).length;
  const nConformi = righe.filter(x => (__mk(), conforme(x.r))).length;
  const percentuale = (n, totale) => (__mk(), totale ? Math.round(n * 100 / totale) + "%" : "—");
  const scaduti = righe.filter(x => (__mk(), x.r[iStato] === "Chiarimenti richiesti" && dataGiorno(x.r[iScadenza]) && dataGiorno(x.r[iScadenza]) < giorno)).length;
  const critiche = righe.filter(x => (__mk(), aperta(x.r)));
  const settori = [...new Set(critiche.map(x => (__mk(), x.r[iUfficio] || "Non indicato")))];
  const tipi = [...new Set(critiche.map(x => (__mk(), x.r[iCrit].trim().toLowerCase())))];
  const selezionate = critiche.filter(x => (__mk(), (settore === "Tutti" || (x.r[iUfficio] || "Non indicato") === settore) && (tipo === "Tutti" || x.r[iCrit].trim().toLowerCase() === tipo)));
  const fuori = table.rows.filter(r => (__mk(), !SESSIONI.includes(r[iSessione]))).length;
  return <Card title="Piano dei controlli"><div className="grid gap-4 text-(--mk-text)">
    <div className="grid gap-4 md:grid-cols-2">{SESSIONI.map((nome, i) => (__mk(), <Card key={nome} title={nome}><div className="grid gap-2">{CAMPI.map((campo, j) => (__mk(), <TextInput key={campo} label={campo} type="date" value={piani[i].date[j]} onChange={v => (__mk(), aggiorna(i, j, v))} />))}<Select label="Stato della sessione" value={piani[i].stato} options={["Da avviare", "In corso", "Verifiche chiuse", "Verbale redatto", "Esiti trasmessi"]} onChange={v => (__mk(), aggiorna(i, -1, v))} /></div></Card>))}</div>
    <p className="text-sm text-(--mk-muted)">Date e stato del piano sono modificabili e non cambiano automaticamente gli esiti degli atti. Dati dimostrativi in memoria.</p>
    <Select label="Sessione per indicatori e riepiloghi" value={sessione} options={["Tutte", ...SESSIONI]} onChange={v => {__mk(); setSessione(v); setSettore("Tutti"); setTipo("Tutti"); }} />
    <div className="grid gap-3 sm:grid-cols-2"><Field label="Atti estratti">{righe.length}</Field><Field label="Atti verificati (% avanzamento)">{nVerificati} ({percentuale(nVerificati, righe.length)})</Field><Field label="Atti conformi (%)">{nConformi} ({percentuale(nConformi, nVerificati)})</Field><Field label="Criticità aperte">{critiche.length}</Field><Field label="Chiarimenti scaduti">{scaduti}</Field></div>
    <p className="text-sm text-(--mk-muted)">Indicatori aggiornati dalle righe di Quadro controlli, considerate atti estratti. Verificati: Criticità rilevata, Verbale da chiudere, Conforme o Concluso. Percentuale conformi sui verificati. Criticità aperte: rilievo specifico con stato diverso da Conforme o Concluso. Chiarimenti scaduti: stato Chiarimenti richiesti e scadenza precedente a oggi. Questi conteggi dinamici sono distinti dagli indicatori dimostrativi della pagina.</p>
    {fuori > 0 && <p>Atti senza una delle due sessioni previste: {fuori}; inclusi solo in Tutte.</p>}
    <h3 className="font-semibold">Criticità aperte per Settore e tipo ricorrente</h3>
    <div className="grid gap-3 sm:grid-cols-2"><Select label="Settore" value={settore} options={["Tutti", ...settori]} onChange={setSettore} /><Select label="Tipo di criticità" value={tipo} options={["Tutti", ...tipi]} onChange={setTipo} /></div>
    <p className="text-sm">Il tipo ricorrente raggruppa testi uguali ignorando maiuscole e spazi esterni. Due o più occorrenze suggeriscono una valutazione per direttive generali.</p>
    <div className="grid gap-3 sm:grid-cols-2"><div><h4 className="font-semibold">Settore</h4>{settori.map(s => (__mk(), <p key={s}>{s}: {selezionate.filter(x => (__mk(), (x.r[iUfficio] || "Non indicato") === s)).length}</p>))}</div><div><h4 className="font-semibold">Tipo ricorrente</h4>{tipi.map(t => {__mk(); const n = selezionate.filter(x => (__mk(), x.r[iCrit].trim().toLowerCase() === t)).length; return <p key={t}>{t}: {n}{n >= 2 ? " — Valutare direttiva generale" : ""}</p>; })}</div></div>
    <p>Atti con criticità selezionati: {selezionate.length}</p>
    <div className="flex flex-wrap gap-2">{selezionate.map(x => (__mk(), <Button key={x.indice} variant="link" onClick={() => (__mk(), openDetail(pageId, x.indice))}>Apri {x.r[iAtto]}</Button>))}</div>
  </div></Card>;
}
