"use client";
import { useState } from "react";
import { createClient } from "@/utils/supabase/client";
import { useRouter } from "next/navigation";

export default function Onboarding() {
  const [nome, setNome] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const [salvando, setSalvando] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  async function criar() {
    if (!nome.trim()) return;
    setSalvando(true);
    setErro(null);
    const { data: user } = await supabase.auth.getUser();
    const { data: esc, error: e1 } = await supabase
      .from("escritorios").insert({ nome: nome.trim() }).select("id").single();
    if (e1 || !esc) { setErro(e1?.message ?? "Falha."); setSalvando(false); return; }
    const { error: e2 } = await supabase.from("membros").insert({
      user_id: user.user!.id, escritorio_id: esc.id, papel: "admin",
    });
    setSalvando(false);
    if (e2) { setErro(e2.message); return; }
    router.push("/");
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-950 p-6">
      <div className="w-full max-w-md rounded-xl border border-slate-800 bg-slate-900 p-8">
        <h1 className="mb-1 text-xl font-bold text-white">Bem-vindo ao NEXO</h1>
        <p className="mb-6 text-sm text-slate-400">Crie seu escritório</p>
        <input value={nome} onChange={(e) => setNome(e.target.value)} onKeyDown={(e) => e.key === "Enter" && criar()} placeholder="Nome do escritório" className="mb-4 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white outline-none focus:border-amber-400/60" />
        {erro && <p className="mb-3 text-xs text-red-400">{erro}</p>}
        <button onClick={criar} disabled={salvando || !nome.trim()} className="w-full rounded-lg bg-amber-400 px-3 py-2 text-sm font-semibold text-slate-950 transition hover:bg-amber-300 disabled:opacity-50">
          {salvando ? "Criando…" : "Criar escritório"}
        </button>
      </div>
    </div>
  );
}
