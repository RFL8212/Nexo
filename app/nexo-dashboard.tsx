"use client";

import { useEffect, useMemo, useState } from "react";

type ViewMode = "Hoje" | "Risco" | "Equipe";
type Status = "Critico" | "Alta" | "Media" | "Normal" | "Validado";
type StageName = "Entrada" | "Triagem" | "Execucao" | "Validacao";
type Command = "Nova solicitacao" | "Reatribuir" | "Marcar validado";

type WorkItem = {
  id: string;
  title: string;
  team: string;
  owner: string;
  status: Status;
  mode: ViewMode;
  queueMinutes: number;
  stage: StageName;
};

type Activity = {
  id: string;
  text: string;
  at: string;
};

type PersistedState = {
  items: WorkItem[];
  activity: Activity[];
  lastSync: string;
};

const views: ViewMode[] = ["Hoje", "Risco", "Equipe"];
const commands: Command[] = [
  "Nova solicitacao",
  "Reatribuir",
  "Marcar validado",
];

const storageKey = "sistema-nexo-operacao-v2";

const initialItems: WorkItem[] = [
  {
    id: "nexo-001",
    title: "Analise fiscal",
    team: "Tributario",
    owner: "Marina Alves",
    status: "Critico",
    mode: "Risco",
    queueMinutes: 34,
    stage: "Triagem",
  },
  {
    id: "nexo-002",
    title: "Contrato enterprise",
    team: "Comercial",
    owner: "Caio Nunes",
    status: "Alta",
    mode: "Hoje",
    queueMinutes: 65,
    stage: "Execucao",
  },
  {
    id: "nexo-003",
    title: "Onboarding filial Recife",
    team: "Sucesso",
    owner: "Lia Campos",
    status: "Media",
    mode: "Equipe",
    queueMinutes: 160,
    stage: "Execucao",
  },
  {
    id: "nexo-004",
    title: "Revisao de credito",
    team: "Financeiro",
    owner: "Rui Macedo",
    status: "Alta",
    mode: "Risco",
    queueMinutes: 53,
    stage: "Validacao",
  },
  {
    id: "nexo-005",
    title: "Liberacao de acesso",
    team: "Operacoes",
    owner: "Nina Costa",
    status: "Normal",
    mode: "Hoje",
    queueMinutes: 18,
    stage: "Entrada",
  },
];

const initialActivity: Activity[] = [
  { id: "act-001", text: "Base operacional carregada", at: "14:12" },
  { id: "act-002", text: "Fila de risco revisada", at: "14:08" },
  { id: "act-003", text: "Equipe comercial sincronizada", at: "13:55" },
];

const initialState: PersistedState = {
  items: initialItems,
  activity: initialActivity,
  lastSync: "14:12",
};

const stageStyles: Record<StageName, string> = {
  Entrada: "bg-sky-500",
  Triagem: "bg-amber-500",
  Execucao: "bg-emerald-500",
  Validacao: "bg-rose-500",
};

const statusTone: Record<Status, string> = {
  Critico: "bg-rose-100 text-rose-800 border-rose-200",
  Alta: "bg-amber-100 text-amber-900 border-amber-200",
  Media: "bg-sky-100 text-sky-800 border-sky-200",
  Normal: "bg-emerald-100 text-emerald-800 border-emerald-200",
  Validado: "bg-zinc-100 text-zinc-700 border-zinc-200",
};

function nowLabel() {
  return new Date().toLocaleTimeString("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function createId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.round(Math.random() * 1000)}`;
}

function formatMinutes(minutes: number) {
  if (minutes < 60) {
    return `${minutes} min`;
  }

  const hours = Math.floor(minutes / 60);
  const remainder = minutes % 60;
  return `${hours}h ${remainder.toString().padStart(2, "0")}m`;
}

function averageQueue(items: WorkItem[]) {
  const openItems = items.filter((item) => item.status !== "Validado");
  if (openItems.length === 0) {
    return "0 min";
  }

  const total = openItems.reduce((sum, item) => sum + item.queueMinutes, 0);
  return formatMinutes(Math.round(total / openItems.length));
}

function countByStage(items: WorkItem[], stage: StageName) {
  return items.filter(
    (item) => item.stage === stage && item.status !== "Validado",
  ).length;
}

function loadPersistedState() {
  if (typeof window === "undefined") {
    return initialState;
  }

  const stored = window.localStorage.getItem(storageKey);
  if (!stored) {
    return initialState;
  }

  try {
    return JSON.parse(stored) as PersistedState;
  } catch {
    window.localStorage.removeItem(storageKey);
    return initialState;
  }
}

export default function NexoDashboard() {
  const [view, setView] = useState<ViewMode>("Hoje");
  const [persisted, setPersisted] =
    useState<PersistedState>(loadPersistedState);
  const [command, setCommand] = useState<Command>(commands[0]);
  const [selectedItemId, setSelectedItemId] = useState(initialItems[0].id);
  const [newTitle, setNewTitle] = useState("");
  const [newTeam, setNewTeam] = useState("Operacoes");
  const [newOwner, setNewOwner] = useState("Responsavel Nexo");
  const [assignOwner, setAssignOwner] = useState("Responsavel Nexo");

  const { activity, items, lastSync } = persisted;

  useEffect(() => {
    window.localStorage.setItem(storageKey, JSON.stringify(persisted));
  }, [persisted]);

  const selectedItem = useMemo(
    () => items.find((item) => item.id === selectedItemId) ?? items[0],
    [items, selectedItemId],
  );

  const filteredItems = useMemo(() => {
    const openItems = items.filter((item) => item.status !== "Validado");
    if (view === "Risco") {
      return openItems.filter(
        (item) => item.status === "Critico" || item.status === "Alta",
      );
    }

    if (view === "Equipe") {
      return openItems.filter((item) => item.mode === "Equipe");
    }

    return openItems;
  }, [items, view]);

  const stages = useMemo(
    () =>
      (["Entrada", "Triagem", "Execucao", "Validacao"] as StageName[]).map(
        (stage) => ({
          name: stage,
          count: countByStage(filteredItems, stage),
          tone: stageStyles[stage],
        }),
      ),
    [filteredItems],
  );

  const openCount = items.filter((item) => item.status !== "Validado").length;
  const riskCount = items.filter(
    (item) => item.status === "Critico" || item.status === "Alta",
  ).length;
  const validatedCount = items.filter((item) => item.status === "Validado").length;
  const peopleCount = new Set(items.map((item) => item.owner)).size;

  const metrics = [
    {
      label: "Processos ativos",
      value: String(openCount),
      detail: `${validatedCount} validados hoje`,
    },
    {
      label: "Tempo medio",
      value: averageQueue(items),
      detail: "meta 3h",
    },
    {
      label: "SLA em risco",
      value: String(riskCount),
      detail: `${items.length} itens totais`,
    },
    {
      label: "Pessoas alocadas",
      value: String(peopleCount),
      detail: "donos definidos",
    },
  ];

  const signals = [
    { label: "Picos de entrada", value: "16:00", tone: "bg-sky-500" },
    { label: "Bloqueios externos", value: String(riskCount), tone: "bg-rose-500" },
    {
      label: "Capacidade livre",
      value: openCount > 8 ? "12%" : "28%",
      tone: "bg-emerald-500",
    },
  ];

  function syncNow() {
    const at = nowLabel();
    setPersisted((current) => ({
      ...current,
      activity: [
        { id: createId("act"), text: "Painel sincronizado", at },
        ...current.activity.slice(0, 7),
      ],
      lastSync: at,
    }));
  }

  function createRequest() {
    const title = newTitle.trim();
    if (!title) {
      return;
    }

    const created: WorkItem = {
      id: createId("nexo"),
      title,
      team: newTeam.trim() || "Operacoes",
      owner: newOwner.trim() || "Responsavel Nexo",
      status: "Media",
      mode: "Hoje",
      queueMinutes: 0,
      stage: "Entrada",
    };

    setPersisted((current) => ({
      ...current,
      activity: [
        {
          id: createId("act"),
          text: `Nova solicitacao criada: ${created.title}`,
          at: nowLabel(),
        },
        ...current.activity.slice(0, 7),
      ],
      items: [created, ...current.items],
    }));
    setSelectedItemId(created.id);
    setNewTitle("");
  }

  function reassignSelected() {
    if (!selectedItem || !assignOwner.trim()) {
      return;
    }

    const owner = assignOwner.trim();
    setPersisted((current) => ({
      ...current,
      activity: [
        {
          id: createId("act"),
          text: `${selectedItem.title} reatribuido para ${owner}`,
          at: nowLabel(),
        },
        ...current.activity.slice(0, 7),
      ],
      items: current.items.map((item) =>
        item.id === selectedItem.id ? { ...item, owner, mode: "Equipe" } : item,
      ),
    }));
  }

  function validateSelected() {
    if (!selectedItem) {
      return;
    }

    setPersisted((current) => ({
      ...current,
      activity: [
        {
          id: createId("act"),
          text: `${selectedItem.title} marcado como validado`,
          at: nowLabel(),
        },
        ...current.activity.slice(0, 7),
      ],
      items: current.items.map((item) =>
        item.id === selectedItem.id
          ? { ...item, status: "Validado", stage: "Validacao" }
          : item,
      ),
    }));
  }

  function resetDemo() {
    setPersisted(initialState);
    setSelectedItemId(initialItems[0].id);
    window.localStorage.removeItem(storageKey);
  }

  return (
    <main className="min-h-screen bg-[#f4f6f1] text-[#151713]">
      <div className="mx-auto flex min-h-screen w-full max-w-7xl flex-col px-4 py-4 sm:px-6 lg:px-8">
        <header className="flex flex-col gap-4 border-b border-[#d5dacd] pb-4 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-sm font-medium text-[#5b6256]">
              Operacao integrada
            </p>
            <h1 className="text-3xl font-semibold sm:text-4xl">
              Sistema Nexo
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="grid h-10 grid-cols-3 rounded-lg border border-[#cdd4c5] bg-white p-1 text-sm font-medium shadow-sm">
              {views.map((item) => (
                <button
                  aria-pressed={view === item}
                  className={`rounded-md px-3 ${
                    view === item
                      ? "bg-[#151713] text-white"
                      : "text-[#51584c] hover:bg-[#eef2e8]"
                  }`}
                  key={item}
                  onClick={() => setView(item)}
                  type="button"
                >
                  {item}
                </button>
              ))}
            </div>
            <button
              className="h-10 rounded-lg bg-[#151713] px-4 text-sm font-semibold text-white shadow-sm"
              onClick={syncNow}
              type="button"
            >
              Sincronizar
            </button>
          </div>
        </header>

        <section className="grid gap-3 py-5 sm:grid-cols-2 xl:grid-cols-4">
          {metrics.map((item) => (
            <article
              className="min-h-32 rounded-lg border border-[#d9ded2] bg-white p-4 shadow-sm"
              key={item.label}
            >
              <p className="text-sm text-[#656d60]">{item.label}</p>
              <p className="mt-3 text-3xl font-semibold">{item.value}</p>
              <p className="mt-2 text-sm text-[#6d755f]">{item.detail}</p>
            </article>
          ))}
        </section>

        <section className="grid flex-1 gap-4 lg:grid-cols-[1.25fr_0.75fr]">
          <div className="space-y-4">
            <section className="rounded-lg border border-[#d9ded2] bg-white shadow-sm">
              <div className="flex flex-col gap-2 border-b border-[#e2e6dc] p-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-xl font-semibold">
                    Esteira operacional
                  </h2>
                  <p className="text-sm text-[#656d60]">
                    Atualizado {lastSync}; {filteredItems.length} itens no
                    recorte atual.
                  </p>
                </div>
                <span className="h-9 rounded-full bg-[#d8ff8f] px-3 py-2 text-sm font-semibold text-[#151713]">
                  Ao vivo
                </span>
              </div>

              <div className="grid md:grid-cols-4">
                {stages.map((stage) => (
                  <div
                    className="min-h-36 border-b border-[#e2e6dc] p-4 md:border-b-0 md:border-r last:md:border-r-0"
                    key={stage.name}
                  >
                    <div className={`mb-4 h-1.5 rounded-full ${stage.tone}`} />
                    <p className="text-sm font-medium text-[#596154]">
                      {stage.name}
                    </p>
                    <p className="mt-2 text-3xl font-semibold">
                      {stage.count}
                    </p>
                    <p className="mt-5 text-sm text-[#697161]">
                      itens em movimento
                    </p>
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-lg border border-[#d9ded2] bg-white shadow-sm">
              <div className="border-b border-[#e2e6dc] p-4">
                <h2 className="text-xl font-semibold">Fila de decisoes</h2>
                <p className="text-sm text-[#656d60]">
                  Selecione um processo para acionar comandos laterais.
                </p>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[760px] text-left text-sm">
                  <thead className="bg-[#f8faf5] text-[#596154]">
                    <tr>
                      <th className="px-4 py-3 font-medium">Selecionar</th>
                      <th className="px-4 py-3 font-medium">Item</th>
                      <th className="px-4 py-3 font-medium">Equipe</th>
                      <th className="px-4 py-3 font-medium">Dono</th>
                      <th className="px-4 py-3 font-medium">Status</th>
                      <th className="px-4 py-3 font-medium">Fila</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredItems.map((item) => (
                      <tr
                        className={`border-t border-[#edf0e8] ${
                          item.id === selectedItemId ? "bg-[#f1f5eb]" : ""
                        }`}
                        key={item.id}
                      >
                        <td className="px-4 py-3">
                          <button
                            className="h-8 rounded-lg border border-[#cdd4c5] px-3 text-xs font-semibold text-[#151713]"
                            onClick={() => setSelectedItemId(item.id)}
                            type="button"
                          >
                            Usar
                          </button>
                        </td>
                        <td className="px-4 py-3 font-semibold">{item.title}</td>
                        <td className="px-4 py-3 text-[#596154]">{item.team}</td>
                        <td className="px-4 py-3 text-[#596154]">{item.owner}</td>
                        <td className="px-4 py-3">
                          <span
                            className={`rounded-full border px-2.5 py-1 text-xs font-semibold ${
                              statusTone[item.status]
                            }`}
                          >
                            {item.status}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-[#596154]">
                          {formatMinutes(item.queueMinutes)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>

          <aside className="space-y-4">
            <section className="rounded-lg border border-[#111612] bg-[#111612] text-white shadow-sm">
              <div className="border-b border-white/10 p-4">
                <h2 className="text-xl font-semibold">Comando rapido</h2>
                <p className="text-sm text-[#c6d0bf]">
                  Processo selecionado: {selectedItem?.title ?? "nenhum"}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-2 p-4 sm:grid-cols-3 lg:grid-cols-1">
                {commands.map((item) => (
                  <button
                    className={`h-11 rounded-lg border px-3 text-left text-sm font-semibold ${
                      command === item
                        ? "border-[#d8ff8f] bg-[#d8ff8f] text-[#111612]"
                        : "border-white/15 bg-white/5 text-white hover:bg-white/10"
                    }`}
                    key={item}
                    onClick={() => setCommand(item)}
                    type="button"
                  >
                    {item}
                  </button>
                ))}
              </div>

              <div className="space-y-3 border-t border-white/10 p-4">
                {command === "Nova solicitacao" && (
                  <>
                    <label className="block text-sm font-medium" htmlFor="new-title">
                      Titulo
                    </label>
                    <input
                      className="h-10 w-full rounded-lg border border-white/15 bg-white px-3 text-sm text-[#111612]"
                      id="new-title"
                      onChange={(event) => setNewTitle(event.target.value)}
                      placeholder="Ex.: Revisar proposta"
                      value={newTitle}
                    />
                    <div className="grid gap-3 sm:grid-cols-2">
                      <label className="block text-sm font-medium" htmlFor="new-team">
                        Equipe
                        <input
                          className="mt-2 h-10 w-full rounded-lg border border-white/15 bg-white px-3 text-sm text-[#111612]"
                          id="new-team"
                          onChange={(event) => setNewTeam(event.target.value)}
                          value={newTeam}
                        />
                      </label>
                      <label className="block text-sm font-medium" htmlFor="new-owner">
                        Dono
                        <input
                          className="mt-2 h-10 w-full rounded-lg border border-white/15 bg-white px-3 text-sm text-[#111612]"
                          id="new-owner"
                          onChange={(event) => setNewOwner(event.target.value)}
                          value={newOwner}
                        />
                      </label>
                    </div>
                    <button
                      className="h-10 w-full rounded-lg bg-[#d8ff8f] px-4 text-sm font-semibold text-[#111612]"
                      onClick={createRequest}
                      type="button"
                    >
                      Criar solicitacao
                    </button>
                  </>
                )}

                {command === "Reatribuir" && (
                  <>
                    <label
                      className="block text-sm font-medium"
                      htmlFor="assign-owner"
                    >
                      Novo responsavel
                    </label>
                    <input
                      className="h-10 w-full rounded-lg border border-white/15 bg-white px-3 text-sm text-[#111612]"
                      id="assign-owner"
                      onChange={(event) => setAssignOwner(event.target.value)}
                      value={assignOwner}
                    />
                    <button
                      className="h-10 w-full rounded-lg bg-[#d8ff8f] px-4 text-sm font-semibold text-[#111612]"
                      onClick={reassignSelected}
                      type="button"
                    >
                      Reatribuir processo
                    </button>
                  </>
                )}

                {command === "Marcar validado" && (
                  <>
                    <p className="rounded-lg border border-white/15 bg-white/5 p-3 text-sm text-[#dce5d5]">
                      O item sai da fila ativa e permanece contabilizado como
                      validado no painel.
                    </p>
                    <button
                      className="h-10 w-full rounded-lg bg-[#d8ff8f] px-4 text-sm font-semibold text-[#111612]"
                      onClick={validateSelected}
                      type="button"
                    >
                      Validar processo
                    </button>
                  </>
                )}
              </div>
            </section>

            <section className="rounded-lg border border-[#d9ded2] bg-white shadow-sm">
              <div className="border-b border-[#e2e6dc] p-4">
                <h2 className="text-xl font-semibold">Sinais do dia</h2>
                <p className="text-sm text-[#656d60]">
                  Leituras que mudam o plano da operacao.
                </p>
              </div>
              <div>
                {signals.map((signal) => (
                  <div
                    className="flex items-center justify-between border-b border-[#edf0e8] p-4 last:border-b-0"
                    key={signal.label}
                  >
                    <div className="flex items-center gap-3">
                      <span
                        aria-hidden="true"
                        className={`h-3 w-3 rounded-full ${signal.tone}`}
                      />
                      <span className="text-sm font-medium">{signal.label}</span>
                    </div>
                    <span className="text-lg font-semibold">{signal.value}</span>
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-lg border border-[#d9ded2] bg-white shadow-sm">
              <div className="flex items-center justify-between gap-3 border-b border-[#e2e6dc] p-4">
                <div>
                  <h2 className="text-xl font-semibold">Historico</h2>
                  <p className="text-sm text-[#656d60]">
                    Registro local das ultimas acoes.
                  </p>
                </div>
                <button
                  className="h-9 rounded-lg border border-[#cdd4c5] px-3 text-xs font-semibold"
                  onClick={resetDemo}
                  type="button"
                >
                  Reiniciar
                </button>
              </div>
              <div className="max-h-64 overflow-auto">
                {activity.map((item) => (
                  <div
                    className="border-b border-[#edf0e8] p-4 last:border-b-0"
                    key={item.id}
                  >
                    <p className="text-sm font-medium">{item.text}</p>
                    <p className="mt-1 text-xs text-[#656d60]">{item.at}</p>
                  </div>
                ))}
              </div>
            </section>
          </aside>
        </section>
      </div>
    </main>
  );
}
