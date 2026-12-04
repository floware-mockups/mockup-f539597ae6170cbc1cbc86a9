// @ts-nocheck
import { customTicker, customTimers } from "../customGuard.ts";
const __mk = customTicker("TrasmissioneEsiti");
const { setTimeout, setInterval, clearTimeout, clearInterval } = customTimers("TrasmissioneEsiti");
import { useState } from "react";
import { Card, Button, Select, TextInput, TextArea, useTable } from "../floware";
const DEST = ["Responsabili di settore", "Revisore dei conti", "Nucleo di valutazione/OIV", "Consiglio comunale", "RPCT"];
function giorno(t) {__mk(); return t.includes("/") ? t.split("/").reverse().join("-") : t; }
export default function TrasmissioneEsiti({ pageId }) {__mk();
 const verbali = useTable(pageId);
 const c = useTable("campione-atti");
 const v = useTable("verifiche-e-direttive");
 const h = useTable("chiarimenti-rimedi");
 const [dal, setDal] = useState("2026-06-01");
 const [al, setAl] = useState("2026-06-30");
 const [testo, setTesto] = useState("");
 const [righe, setRighe] = useState([
 ["Verbale 01", DEST[0], "2026-06-15", "Inviato"],
 ["Verbale 02", DEST[1], "", "Da inviare"],
 ["Verbale 03", DEST[2], "", "Da inviare"],
 ["Verbale 04", DEST[3], "2026-06-18", "Inviato"],
 ["Verbale 04", DEST[4], "", "Da inviare"]]);
 if (!verbali) return null;
 const iv = verbali.column("Verbale");
 if (iv < 0) return <p>Manca la colonna Verbale.</p>;
 const nomi = [...new Set(verbali.rows.map(r => (__mk(), r[iv])))];
 const cambia = (i, j, valore) => (__mk(), setRighe(righe.map((r, k) => (__mk(), k === i ? r.map((x, n) => (__mk(), n === j ? valore : x)) : r))));
 const valido = Boolean(dal && al && dal <= al);
 const prepara = () => {__mk();
  if (!c || !v || !h) { setTesto("Una pagina sorgente non è disponibile."); return; }
  const ca = c.column("Atto"), ct = c.column("Tipo"), cd = c.column("Data estrazione"), ce = c.column("Esito acquisizione");
  const va = v.column("Atto"), ve = v.column("Esito"), vc = v.column("Criticità"), vr = v.column("Rimedio");
  const ha = h.column("Atto"), hr = h.column("Richiesta di chiarimenti"), hs = h.column("Stato"), hm = h.column("Rimedio adottato");
  if ([ca,ct,cd,ce,va,ve,vc,vr,ha,hr,hs,hm].some(i => (__mk(), i < 0))) { setTesto("Mancano colonne necessarie nelle pagine sorgente."); return; }
  const atti = c.rows.filter(r => {__mk(); const d = giorno(r[cd]); return d && d >= dal && d <= al; });
  const nomiAtti = new Set(atti.map(r => (__mk(), r[ca])));
  const controlli = v.rows.filter(r => (__mk(), nomiAtti.has(r[va])));
  const rimedi = h.rows.filter(r => (__mk(), nomiAtti.has(r[ha])));
  const tipi = [...new Set(atti.map(r => (__mk(), r[ct])))];
  const crit = new Map();
  for (const r of controlli) {__mk();
   const k = r[vc].trim().toLowerCase();
   if (!["", "—", "nessuna", "nessuna rilevata", "da verificare"].includes(k)) crit.set(k, (crit.get(k) || 0) + 1);
  }
  const ric = [...crit.keys()].filter(k => (__mk(), crit.get(k) >= 2));
  const parti = ["SCHEMA DI VERBALE — BOZZA", "Periodo: " + dal + " / " + al,
   "Selezione per Data estrazione del Campione atti. Verifiche e chiarimenti collegati per nome esatto dell’atto: dati attuali, non storico del periodo.",
   "ATTI ESTRATTI PER TIPOLOGIA — Totale: " + atti.length,
   ...tipi.map(t => (__mk(), t + ": " + atti.filter(r => (__mk(), r[ct] === t)).length)),
   "ATTI ED ESITI",
   ...atti.map(r => {__mk();
    const esiti = controlli.filter(x => (__mk(), x[va] === r[ca])).map(x => (__mk(), x[ve]));
    return r[ca] + " (" + r[ct] + ") — acquisizione: " + r[ce] + "; esiti: " + (esiti.join(", ") || "Non registrati");
   }),
   "CRITICITÀ RILEVATE",
   ...[...crit.keys()].map(k => (__mk(), k + ": " + crit.get(k))),
   "CRITICITÀ RICORRENTI — almeno due testi uguali, ignorando maiuscole e spazi esterni",
   ...(ric.length ? ric.map(k => (__mk(), k + ": " + crit.get(k))) : ["Nessuna ricorrenza rilevata."]),
   "DIRETTIVE E RIMEDI PROPOSTI — da valutare e approvare",
   ...controlli.filter(r => (__mk(), !["", "—", "Nessuno", "Da definire"].includes(r[vr]))).map(r => (__mk(), r[va] + ": " + r[vr] + " — " + r[ve])),
   "CHIARIMENTI E RIMEDI ADOTTATI",
   ...rimedi.map(r => (__mk(), r[ha] + ": " + r[hr] + " Stato: " + r[hs] + "; rimedio: " + r[hm])),
   "Bozza da verificare. Dati inventati, solo in memoria."
  ];
  setTesto(parti.join("\n\n"));
 };
 return <Card title="Trasmissione esiti"><div className="grid gap-4">
  <p className="text-sm text-(--mk-muted)">Registro separato, modificabile solo in memoria. Nessun invio reale.</p>
  <div className="overflow-x-auto"><table className="w-full text-left text-sm">
   <thead><tr>{["Verbale", "Destinatario", "Data invio", "Stato"].map(t => (__mk(), <th key={t} className="p-2">{t}</th>))}</tr></thead>
   <tbody>{righe.map((r,i) => (__mk(), <tr key={i} className="border-t border-(--mk-divider)">
    <td className="p-2"><Select label="Verbale" value={r[0]} options={[...new Set([r[0], ...nomi])]} onChange={x => (__mk(), cambia(i,0,x))} /></td>
    <td className="p-2"><Select label="Destinatario" value={r[1]} options={DEST} onChange={x => (__mk(), cambia(i,1,x))} /></td>
    <td className="p-2"><TextInput label="Data invio" type="date" value={r[2]} onChange={x => (__mk(), cambia(i,2,x))} /></td>
    <td className="p-2"><Select label="Stato" value={r[3]} options={["Da inviare", "Inviato"]} onChange={x => (__mk(), cambia(i,3,x))} /></td>
   </tr>))}</tbody>
  </table></div>
  <TextInput label="Periodo dal" type="date" value={dal} onChange={setDal} />
  <TextInput label="Periodo al" type="date" value={al} onChange={setAl} />
  <Button onClick={prepara} disabled={!valido}>Prepara schema di verbale</Button>
  {testo && <><p className="text-sm text-(--mk-muted)">Seleziona il testo e usa il comando Copia del dispositivo. Una nuova preparazione sostituisce la bozza.</p><TextArea label="Schema consultabile e copiabile" value={testo} onChange={setTesto} rows={18} /></>}
 </div></Card>;
}
