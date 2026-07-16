import { createClient } from "@/utils/supabase/server";
import Link from "next/link";

export default async function Home() {
  const supabase = await createClient();
  const { data: user } = await supabase.auth.getUser();

  if (!user.user) {
    return <div className="min-h-screen flex items-center justify-center bg-slate-950 p-6">
      <div className="max-w-sm w-full text-center">
        <h1 className="text-2xl font-bold text-white mb-6">NEXO</h1>
        <p className="text-slate-400 mb-8">Plataforma de gestão jurídica inteligente</p>
        <Link href="/auth/login" className="inline-block bg-amber-400 text-slate-950 px-6 py-2 rounded-lg font-semibold hover:bg-amber-300">
          Entrar
        </Link>
      </div>
    </div>;
  }

  const { data: membro } = await supabase
    .from("membros")
    .select("papel, escritorio_id")
    .eq("user_id", user.user.id)
    .maybeSingle();

  if (!membro) {
    return <div className="min-h-screen flex items-center justify-center bg-slate-950 p-6">
      <div className="max-w-sm w-full text-center">
        <h1 className="text-2xl font-bold text-white mb-2">Bem-vindo ao NEXO</h1>
        <p className="text-slate-400 mb-8">Criar seu primeiro escritório</p>
        <Link href="/onboarding" className="inline-block bg-amber-400 text-slate-950 px-6 py-2 rounded-lg font-semibold hover:bg-amber-300">
          Começar
        </Link>
      </div>
    </div>;
  }

  const { data: processos } = await supabase
    .from("processos")
    .select("id", { count: "exact" });

  return (
    <div className="min-h-screen bg-slate-950">
      <nav className="border-b border-slate-800 bg-slate-900 p-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div>
            <div className="text-lg font-bold text-white">NEXO</div>
            <div className="text-xs uppercase tracking-widest text-amber-400/70">{membro.papel}</div>
          </div>
          <form action="/auth/logout" method="post">
            <button className="text-slate-400 hover:text-white text-sm">Sair</button>
          </form>
        </div>
      </nav>
      <main className="max-w-7xl mx-auto p-8">
        <h2 className="text-2xl font-semibold text-white mb-6">Dashboard</h2>
        <div className="grid grid-cols-3 gap-4 max-w-3xl">
          <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
            <p className="text-xs uppercase tracking-wide text-slate-500">Processos</p>
            <p className="mt-2 text-3xl font-bold text-white">{processos?.length ?? 0}</p>
          </div>
        </div>
        <div className="mt-8">
          <Link href="/processos" className="inline-block text-amber-400 hover:text-amber-300">
            Ver processos →
          </Link>
        </div>
      </main>
    </div>
  );
}
