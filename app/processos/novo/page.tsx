"use client";
import { useState } from "react";
import { createClient } from "@/utils/supabase/client";
import { useRouter } from "next/navigation";

const input = "w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white outline-none focus:border-amber-400/60";

export default function ProcessoNovo() {
  const [form, setForm] = useState({ numero_cnj: "", titulo: "", juiz: "", vara: "" });
  const [erro, setErro] = useState<string | null>(null);
  const [salvando, setSalvando] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  async function salvar() {
    if (!form.numero_cnj.trim() || !form.titulo.trim()) { setErro("Número CNJ e título obrigatórios."); return; }
    setSalvando(true);
    setErro(null);

    const { data: membro } = await supabase.from("membros").select("escritorio_id").maybeSingle();
    const { error } = await supabase.from("processos").insert({
      escritorio_id: membro?.escritorio_id,
      numero_cnj: form.numero_cnj.trim(),
      titulo: form.titulo.trim(),
      juiz: form.juiz.trim() || null,
      vara: form.vara.trim() || null,
    });

    setSalvando(false);
    if (error) { setErro(error.message); return; }
    router.push("/processos");
  }

  return (
    <div className="min-h-screen bg-slate-950 p-8">
      <div className="max-w-xl">
        <h1 className="mb-6 text-2xl font-semibold text-white">Novo processo</h1>
        <div className="space-y-4 rounded-xl border border-slate-800 bg-slate-900 p-6">
          <div>
            <label className="mb-1 block text-xs text-slate-400">Número CNJ *</label>
            <input value={form.numero_cnj} onChange={(e) => setForm({...form, numero_cnj: e.target.value})} placeholder="0000000-00.0000.0.00.0000" className={`${input} font-mono`} />
          </div>
          <div>
            <label className="mb-1 block text-xs text-slate-400">Título *</label>
            <input value={form.titulo} onChange={(e) => setForm({...form, titulo: e.target.value})} placeholder="Ação de cobrança" className={input} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1 block text-xs text-slate-400">Juiz</label>
              <input value={form.juiz} onChange={(e) => setForm({...form, juiz: e.target.value})} className={input} />
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-400">Vara</label>
              <input value={form.vara} onChange={(e) => setForm({...form, vara: e.target.value})} className={input} />
            </div>
          </div>
          {erro && <p className="text-xs text-red-400">{erro}</p>}
          <div className="flex gap-3 pt-2">
            <button onClick={salvar} disabled={salvando} className="rounded-lg bg-amber-400 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-amber-300 disabled:opacity-50">
              {salvando ? "Salvando…" : "Salvar"}
            </button>
            <button onClick={() => router.push("/processos")} className="rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-300 hover:text-white">
              Cancelar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
