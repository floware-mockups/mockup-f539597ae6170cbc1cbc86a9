// @ts-nocheck
import { customTicker, customTimers } from "../customGuard.ts";
const __mk = customTicker("CalcoloCampione");
const { setTimeout, setInterval, clearTimeout, clearInterval } = customTimers("CalcoloCampione");
import { useState } from "react";
import { Card, Button, TextInput, useTable } from "../floware";

const TIPI = ["Determinazione di impegno", "Atto di liquidazione", "Contratto/scrittura privata", "Ordinanza", "Decreto", "Atto PNRR"];

function normalizza(tipo) {__mk();
  if (tipo === "Determinazione") return TIPI[0];
  if (tipo === "Contratto") return TIPI[2];
  return tipo;
}

function generatore(seme) {__mk();
  let stato = 2166136261;
  for (const carattere of seme) {__mk();stato = (stato * 31 + carattere.charCodeAt(0)) >>> 0;}
  return () => {__mk();
    stato = (1664525 * stato + 1013904223) >>> 0;
    return stato / 4294967296;
  };
}

export default function CalcoloCampione({ pageId }) {__mk();
  const table = useTable(pageId);
  const [totali, setTotali] = useState({});
  const [periodo, setPeriodo] = useState("1° semestre 2026");
  const [seme, setSeme] = useState("2026");
  const [verbale, setVerbale] = useState(null);
  if (!table) return null;
  const iTipo = table.column("Tipo");
  const iAtto = table.column("Atto");
  if (iTipo < 0 || iAtto < 0) return <p>Mancano le colonne Atto o Tipo.</p>;
  const gruppi = TIPI.map((tipo, indice) => {__mk();
    const disponibili = table.rows.filter(r => (__mk(), normalizza(r[iTipo]) === tipo)).map(r => ((__mk(), { atto: r[iAtto], impronta: r.join(" | ") }))).sort((a, b) => (__mk(), a.impronta < b.impronta ? -1 : a.impronta > b.impronta ? 1 : 0)).map((r, i) => ((__mk(), { atto: r.atto, impronta: r.impronta, numero: i + 1 })));
    const testo = totali[tipo] === undefined ? String(disponibili.length) : totali[tipo];
    const totale = Number(testo);
    const valido = testo.trim() !== "" && Number.isSafeInteger(totale) && totale >= 0;
    const percentuale = indice === 5 ? 100 : 5;
    const richiesti = valido ? Math.max(1, Math.ceil(totale * percentuale / 100)) : 0;
    return { tipo, disponibili, testo, totale, valido, percentuale, richiesti };
  });
  const sconosciuti = table.rows.filter(r => (__mk(), !TIPI.includes(normalizza(r[iTipo])))).length;
  const bloccato = !periodo.trim() || !seme.trim() || gruppi.some(g => (__mk(), !g.valido || g.richiesti > g.disponibili.length || g.totale < g.disponibili.length));
  const aggiorna = (tipo, testo) => {__mk();
    const nuovi = { ...totali };
    nuovi[tipo] = testo;
    setTotali(nuovi);
  };
  const estrai = () => {__mk();
    if (bloccato) return;
    const risultati = gruppi.map(g => {__mk();
      const casuale = generatore(seme.trim() + "|" + g.tipo);
      const estratti = g.disponibili.map(r => ((__mk(), { ...r, peso: casuale() }))).sort((a, b) => (__mk(), a.peso - b.peso || a.numero - b.numero)).slice(0, g.richiesti).sort((a, b) => (__mk(), a.numero - b.numero));
      return { ...g, estratti };
    });
    setVerbale({ data: new Date().toLocaleString("it-IT"), periodo: periodo.trim(), seme: seme.trim(), risultati, sconosciuti });
  };
  return <Card title="Calcolo del campione">
    <div className="grid gap-4 text-(--mk-text)">
      <p className="text-sm text-(--mk-muted)">Fonte: righe di questa pagina. Il periodo è una descrizione, non un filtro sulle date. Determinazione e Contratto sono ricondotti alle corrispondenti tipologie. Dati dimostrativi, solo in memoria.</p>
      <div className="grid gap-3 sm:grid-cols-2">
        <TextInput label="Periodo di controllo" value={periodo} onChange={setPeriodo} />
        <TextInput label="Seme di estrazione" value={seme} onChange={setSeme} />
      </div>
      <div className="overflow-x-auto"><table className="w-full text-sm text-left">
        <thead><tr><th className="p-2">Tipologia</th><th className="p-2">Atti adottati nel periodo</th><th className="p-2">Percentuale</th><th className="p-2">Atti da estrarre</th><th className="p-2">Disponibili</th></tr></thead>
        <tbody>{gruppi.map(g => (__mk(), <tr key={g.tipo} className="border-t border-(--mk-divider)">
          <th className="p-2">{g.tipo}</th><td className="p-2"><TextInput label={"Adottati: " + g.tipo} type="number" value={g.testo} onChange={testo => (__mk(), aggiorna(g.tipo, testo))} /></td><td className="p-2">{g.percentuale}%</td><td className="p-2">{g.valido ? g.richiesti : "Numero non valido"}</td><td className="p-2">{g.disponibili.length}</td>
        </tr>))}</tbody>
      </table></div>
      <p className="text-sm">Criterio: arrotondamento per eccesso, minimo 1 anche con totale zero. Servono interi non negativi, totali non inferiori agli atti disponibili e abbastanza atti per coprire il campione. Per PNRR occorre la disponibilità dell’intero totale dichiarato.</p>
      {sconosciuti > 0 && <p className="text-(--mk-danger)">Righe escluse per tipologia non riconosciuta: {sconosciuti}.</p>}
      {bloccato && <p className="text-(--mk-danger)">Completa periodo e seme e verifica totali e disponibilità prima di estrarre.</p>}
      <Button onClick={estrai} disabled={bloccato}>Estrai campione</Button>
      {verbale && <section className="grid gap-3 border-t border-(--mk-divider) pt-4">
        <h3 className="font-semibold">Verbale di estrazione</h3>
        <p>Data: {verbale.data} — Periodo: {verbale.periodo} — Seme: {verbale.seme}</p>
        <p className="text-sm">Campionamento senza reinserimento: 5% ordinari, 100% PNRR, arrotondamento per eccesso e minimo 1. Algoritmo v1: fonte ordinata per contenuto, seme distinto per tipologia, generatore LCG a 32 bit e ordinamento per punteggio. Stesso seme, stessi totali e stessa fonte producono lo stesso campione. Numeri locali riferiti alla fonte fotografata sotto; non sono numeri di protocollo.</p>
        {verbale.risultati.map(g => (__mk(), <div key={g.tipo} className="border-t border-(--mk-divider) pt-2">
          <h4 className="font-semibold">{g.tipo}</h4>
          <p>Totale dichiarato: {g.totale}; disponibili: {g.disponibili.length}; quota: {g.percentuale}%; estratti: {g.estratti.length}.</p>
          <ul>{g.estratti.map(r => (__mk(), <li key={r.numero}>N. {r.numero} — {r.atto}</li>))}</ul>
          <details><summary>Fonte al momento dell’estrazione</summary><ol>{g.disponibili.map(r => (__mk(), <li key={r.numero}>N. {r.numero}: {r.impronta}</li>))}</ol></details>
        </div>))}
        <p className="text-sm text-(--mk-muted)">Righe non riconosciute escluse: {verbale.sconosciuti}. Questo verbale conserva l’ultima estrazione, anche se i campi o la tabella vengono modificati. Una nuova estrazione lo sostituisce; ricaricando la pagina si perde.</p>
      </section>}
    </div>
  </Card>;
}
