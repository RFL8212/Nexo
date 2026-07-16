import { createClient } from "@/utils/supabase/server";
import Link from "next/link";

export default async function Processos() {
  const supabase = await createClient();
  const { data: processos } = await supabase
    .from("processos").select("id, numero_cnj, titulo, status").order("created_at", { ascending: false }).limit(100);

  return (
    <div className="min-h-screen bg-slate-950 p-8">
      <div className="max-w-4xl">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-2xl font-semibold text-white">Processos</h1>
          <Link href="/processos/novo" className="rounded-lg bg-amber-400 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-amber-300">
            Novo processo
          </Link>
        </div>
        {!processos || processos.length === 0 ? (
          <p className="text-slate-400">Nenhum processo cadastrado.</p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-800 text-xs uppercase tracking-wide text-slate-500">
                <th className="py-2 pr-4">CNJ</th>
                <th className="py-2 pr-4">Título</th>
                <th className="py-2">Status</th>
              </tr>
            </thead>
            <tbody>
              {processos.map((p: any) => (
                <tr key={p.id} className="border-b border-slate-900">
                  <td className="py-2 pr-4 font-mono text-slate-300"><Link href={`/processos/${p.id}`} className="hover:text-amber-300">{p.numero_cnj}</Link></td>
                  <td className="py-2 pr-4 text-white"><Link href={`/processos/${p.id}`} className="hover:text-amber-300">{p.titulo}</Link></td>
                  <td className="py-2 text-slate-400">{p.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
