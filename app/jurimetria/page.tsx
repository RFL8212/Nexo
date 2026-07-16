"use client";
import { useEffect, useState } from "react";
import { createClient } from "@/utils/supabase/client";

const input = "w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white outline-none focus:border-amber-400/60";

export default function Jurimetria() {
  const [analises, setAnalises] = useState<any[]>([]);
  const [form, setForm] = useState({ juiz: "", tema: "", total_casos: "", taxa: "", tempo: "", fonte: "" });
  const [erro, setErro] = useState<string | null>(null);
  const supabase = createClient();

  useEffect(() => {
    supabase.from("analises_juiz").select("*").order("gerado_em", { ascending: false }).then(({ data }) => {
      setAnalises(data ?? []);
    });
  }, []);

  async function salvar() {
    if (!form.juiz.trim() || !form.tema.trim()) { setErro("Juiz e tema obrigatórios."); return; }
    setErro(null);
    const { data: membro } = await supabase.from("membros").select("escritorio_id").maybeSingle();
    const { error } = await supabase.from("analises_juiz").insert({
      escritorio_id: membro?.escritorio_id,
      juiz: form.juiz.trim(), tema: form.tema.trim(), total_casos: Number(form.total_casos) || 0,
      taxa_procedencia: form.taxa ? Number(form.taxa) : null,
      tempo_medio_meses: form.tempo ? Number(form.tempo) : null, fonte: form.fonte.trim() || null,
    });
    if (error) { setErro(error.message); return; }
    setForm({ juiz: "", tema: "", total_casos: "", taxa: "", tempo: "", fonte: "" });
    setAnalises([...analises]);
  }

  return (
    <div className="min-h-screen bg-slate-950 p-8">
      <div className="max-w-4xl">
        <h1 className="mb-1 text-2xl font-semibold text-white">Jurimetria</h1>
        <p className="mb-6 text-sm text-slate-400">Análises por magistrado</p>

        <div className="mb-8 grid grid-cols-3 gap-4 rounded-xl border border-slate-800 bg-slate-900 p-6">
          <input value={form.juiz} onChange={(e) => setForm({...form, juiz: e.target.value})} placeholder="Juiz" className={input} />
          <input value={form.tema} onChange={(e) => setForm({...form, tema: e.target.value})} placeholder="Tema" className={input} />
          <input type="number" value={form.total_casos} onChange={(e) => setForm({...form, total_casos: e.target.value})} placeholder="Casos" className={input} />
          <input type="number" step="0.01" value={form.taxa} onChange={(e) => setForm({...form, taxa: e.target.value})} placeholder="Taxa (%)" className={input} />
          <input type="number" step="0.1" value={form.tempo} onChange={(e) => setForm({...form, tempo: e.target.value})} placeholder="Tempo (meses)" className={input} />
          <input value={form.fonte} onChange={(e) => setForm({...form, fonte: e.target.value})} placeholder="Fonte" className={input} />
          <div className="col-span-3 flex items-end gap-3">
            {erro && <p className="text-xs text-red-400">{erro}</p>}
            <button onClick={salvar} className="rounded-lg bg-amber-400 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-amber-300">Registrar</button>
          </div>
        </div>

        {analises.length === 0 ? (
          <p className="text-sm text-slate-500">Nenhuma análise</p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-800 text-xs uppercase tracking-wide text-slate-500">
                <th className="py-2 pr-4">Juiz</th>
                <th className="py-2 pr-4">Tema</th>
                <th className="py-2 pr-4">Casos</th>
                <th className="py-2 pr-4">Procedência</th>
                <th className="py-2">Tempo médio</th>
              </tr>
            </thead>
            <tbody>
              {analises.map((a) => (
                <tr key={a.id} className="border-b border-slate-900">
                  <td className="py-2 pr-4 text-white">{a.juiz}</td>
                  <td className="py-2 pr-4 text-slate-300">{a.tema}</td>
                  <td className="py-2 pr-4 text-slate-300">{a.total_casos}</td>
                  <td className="py-2 pr-4 text-slate-300">{a.taxa_procedencia != null ? `${a.taxa_procedencia}%` : "—"}</td>
                  <td className="py-2 text-slate-300">{a.tempo_medio_meses != null ? `${a.tempo_medio_meses} meses` : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
