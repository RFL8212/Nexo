import { createClient } from "@/utils/supabase/server";

export default async function ProcessoDetalhe({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: processo } = await supabase.from("processos").select("*").eq("id", id).maybeSingle();
  const { data: documentos } = await supabase.from("documentos").select("*").eq("processo_id", id);
  const { data: comunicacoes } = await supabase.from("comunicacoes").select("*").eq("processo_id", id).order("created_at", { ascending: false });

  if (!processo) return <div className="min-h-screen bg-slate-950 flex items-center justify-center text-slate-400">Processo não encontrado</div>;

  return (
    <div className="min-h-screen bg-slate-950 p-8">
      <div className="max-w-4xl">
        <p className="font-mono text-xs tracking-wider text-amber-400/80">{processo.numero_cnj}</p>
        <h1 className="mb-1 text-2xl font-semibold text-white">{processo.titulo}</h1>
        <p className="mb-8 text-sm text-slate-400">{processo.juiz || "Juiz não informado"} · {processo.vara || ""}</p>

        <section className="mb-10">
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-400">Documentos</h2>
          {!documentos || documentos.length === 0 ? (
            <p className="text-sm text-slate-500">Nenhum documento</p>
          ) : (
            <ul className="divide-y divide-slate-900 rounded-xl border border-slate-800 bg-slate-900">
              {documentos.map((d: any) => (
                <li key={d.id} className="flex items-center justify-between px-4 py-3 text-sm">
                  <span className="text-white">{d.nome}</span>
                  <span className={`rounded-full px-3 py-1 text-xs ${d.is_visible_cliente ? "bg-emerald-500/15 text-emerald-300" : "bg-slate-800 text-slate-400"}`}>
                    {d.is_visible_cliente ? "Visível" : "Interno"}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section>
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-400">Comunicações</h2>
          {!comunicacoes || comunicacoes.length === 0 ? (
            <p className="text-sm text-slate-500">Nenhuma comunicação</p>
          ) : (
            <ol className="space-y-2">
              {comunicacoes.map((c: any) => (
                <li key={c.id} className="rounded-xl border border-slate-800 bg-slate-900 px-4 py-3 text-sm">
                  <p className="mb-1 text-xs text-slate-500">{new Date(c.created_at).toLocaleString("pt-BR")} · {c.canal}</p>
                  <p className="text-slate-200">{c.conteudo}</p>
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>
    </div>
  );
}
