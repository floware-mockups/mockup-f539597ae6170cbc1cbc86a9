// @ts-nocheck
import { customTicker, customTimers } from "../customGuard.ts";
const __mk = customTicker("DettaglioSchedaControllo");
const { setTimeout, setInterval, clearTimeout, clearInterval } = customTimers("DettaglioSchedaControllo");
import { useState } from "react";
import { Button, Drawer, Field, Select, Badge, useTable } from "../floware";

const INDICATORI = ["Competenza dell'organo", "Motivazione", "Richiamo norme", "Copertura finanziaria", "CIG/CUP", "Tracciabilità dei flussi", "Pubblicazione in Amministrazione trasparente", "Rispetto della privacy", "Assenza di conflitto di interessi", "Coerenza con DUP/PEG/PIAO", "DNSH", "CUP", "Assenza di doppio finanziamento", "Titolare effettivo"];
const OPZIONI = ["Da verificare", "Sì", "No", "Non pertinente"];

function calcola(risposte, pnrr) {__mk();
  const attive = risposte.slice(0, pnrr ? 14 : 10);
  if (attive.includes("No")) return "Da integrare";
  if (attive.some(v => (__mk(), v !== "Sì" && v !== "Non pertinente"))) return "Da verificare";
  return "Conforme";
}

export default function DettaglioSchedaControllo({ pageId, rowIndex, close }) {__mk();
  const table = useTable(pageId);
  const campione = useTable("campione-atti");
  const [scheda, setScheda] = useState(false);
  if (!table) return null;
  const row = table.rows[rowIndex];
  if (!row) return null;
  const iAtto = table.column("Atto");
  const iScheda = table.column("Scheda di controllo");
  const iPnrr = table.column("Atto PNRR");
  const iEsito = table.column("Esito");
  if (iAtto < 0 || iScheda < 0 || iPnrr < 0 || iEsito < 0) return <Drawer title="Dettaglio atto" onClose={close}><p>Le colonne necessarie alla scheda non sono disponibili.</p><Button onClick={close}>Chiudi</Button></Drawer>;
  const atto = row[iAtto];
  const iNomeCampione = campione ? campione.column("Atto") : -1;
  const iTipoCampione = campione ? campione.column("Tipo") : -1;
  const automatico = Boolean(campione && iNomeCampione >= 0 && iTipoCampione >= 0 && campione.rows.some(r => (__mk(), r[iNomeCampione] === atto && r[iTipoCampione] === "Atto PNRR")));
  const scelta = ["Sì", "No"].includes(row[iPnrr]) ? row[iPnrr] : "Automatico";
  const pnrr = scelta === "Sì" || (scelta === "Automatico" && automatico);
  const salvate = (row[iScheda] || "").split("|");
  const risposte = INDICATORI.map((indicatore, i) => (__mk(), OPZIONI.includes(salvate[i]) ? salvate[i] : "Da verificare"));
  const esito = calcola(risposte, pnrr);
  const attivi = INDICATORI.slice(0, pnrr ? 14 : 10);
  const compilati = risposte.slice(0, attivi.length).filter(v => (__mk(), v !== "Da verificare")).length;
  const aggiorna = (indice, valore) => {__mk();
    const nuove = risposte.map((v, i) => (__mk(), i === indice ? valore : v));
    table.setCell(rowIndex, iScheda, nuove.join("|"));
    table.setCell(rowIndex, iEsito, calcola(nuove, pnrr));
  };
  const cambiaPnrr = valore => {__mk();
    const nuovoPnrr = valore === "Sì" || (valore === "Automatico" && automatico);
    table.setCell(rowIndex, iPnrr, valore);
    table.setCell(rowIndex, iEsito, calcola(risposte, nuovoPnrr));
  };
  return <Drawer title={(scheda ? "Scheda di controllo — " : "Dettaglio — ") + atto} onClose={close} footer={<Button onClick={close}>Chiudi</Button>}>
    <div className="grid gap-4 text-(--mk-text)">
      {!scheda ? <>
        {table.columns.map((colonna, i) => (__mk(), i === iScheda ? null : <Field key={colonna} label={colonna}>{row[i] || "Non indicato"}</Field>))}
        <div className="grid gap-2 border-t border-(--mk-divider) pt-3">
          <h3 className="font-semibold">Scheda di controllo</h3>
          <Badge tone={esito === "Da integrare" ? "danger" : "neutral"}>{esito}</Badge>
          <p className="text-sm">Indicatori compilati: {compilati}/{attivi.length}.</p>
          <Button onClick={() => (__mk(), setScheda(true))}>Apri scheda di controllo</Button>
        </div>
      </> : <>
        <Button variant="secondary" onClick={() => (__mk(), setScheda(false))}>Torna al dettaglio</Button>
        <Select label="Atto PNRR" value={scelta} options={["Automatico", "Sì", "No"]} onChange={cambiaPnrr} />
        <p className="text-sm text-(--mk-muted)">Il riconoscimento automatico usa il tipo dell’atto con lo stesso nome nel Campione atti. Controlli PNRR: {pnrr ? "attivi" : "non attivi"}.</p>
        <Field label="Esito calcolato"><Badge tone={esito === "Da integrare" ? "danger" : "neutral"}>{esito}</Badge></Field>
        <p className="text-sm">Un No determina Da integrare. In assenza di No, le risposte mancanti mantengono Da verificare; altrimenti l’esito è Conforme. Gli indicatori Non pertinente sono esclusi dal controllo.</p>
        {attivi.map((indicatore, i) => (__mk(), <Select key={indicatore} label={indicatore} value={risposte[i]} options={OPZIONI} onChange={valore => (__mk(), aggiorna(i, valore))} />))}
        <p className="text-sm text-(--mk-muted)">Ogni modifica aggiorna subito la scheda e la colonna Esito. Le risposte PNRR restano conservate se disattivi i controlli aggiuntivi, ma non concorrono all’esito. Dati dimostrativi conservati solo in memoria.</p>
      </>}
    </div>
  </Drawer>;
}
