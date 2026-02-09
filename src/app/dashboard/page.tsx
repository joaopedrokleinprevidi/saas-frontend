"use client";

import { useSession } from "next-auth/react";
import {
  Users,
  TrendingUp,
  MessageSquare,
  Target,
  ArrowUp,
  ArrowDown,
} from "lucide-react";

export default function DashboardPage() {
  const { data: session } = useSession();

  const stats = [
    {
      title: "Total de Leads",
      value: "1,234",
      change: "+12%",
      trend: "up",
      icon: Users,
    },
    {
      title: "Leads este mês",
      value: "156",
      change: "+8%",
      trend: "up",
      icon: TrendingUp,
    },
    {
      title: "Mensagens enviadas",
      value: "3,782",
      change: "+23%",
      trend: "up",
      icon: MessageSquare,
    },
    {
      title: "Taxa de conversão",
      value: "4.2%",
      change: "-2%",
      trend: "down",
      icon: Target,
    },
  ];

  return (
    <div className="space-y-8">
      {/* Welcome */}
      <div className="space-y-2">
        <h1 className="text-2xl font-bold text-white">
          Bem-vindo de volta, {session?.user?.name?.split(" ")[0] || "Usuário"}!
        </h1>
        <p className="text-zinc-400">Aqui está o resumo da sua organização.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div
              key={index}
              className="p-6 rounded-2xl bg-zinc-950 border border-zinc-800 hover:border-zinc-700 transition-all duration-300"
            >
              <div className="flex items-start justify-between">
                <div className="p-3 rounded-xl bg-gradient-to-br from-[var(--cor-principal,#3B82F6)]/20 to-[var(--cor-secundaria,#10B981)]/20">
                  <Icon className="h-6 w-6 text-[var(--cor-principal,#3B82F6)]" />
                </div>
                <div
                  className={`flex items-center gap-1 text-sm font-medium ${
                    stat.trend === "up" ? "text-emerald-400" : "text-red-400"
                  }`}
                >
                  {stat.trend === "up" ? (
                    <ArrowUp className="h-4 w-4" />
                  ) : (
                    <ArrowDown className="h-4 w-4" />
                  )}
                  {stat.change}
                </div>
              </div>
              <div className="mt-4">
                <p className="text-3xl font-bold text-white">{stat.value}</p>
                <p className="text-sm text-zinc-500 mt-1">{stat.title}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Activity */}
        <div className="p-6 rounded-2xl bg-zinc-950 border border-zinc-800">
          <h2 className="text-lg font-semibold text-white mb-4">
            Atividade Recente
          </h2>
          <div className="space-y-4">
            {[1, 2, 3, 4].map((_, i) => (
              <div
                key={i}
                className="flex items-center gap-4 p-3 rounded-lg bg-zinc-900/50"
              >
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[var(--cor-principal,#3B82F6)] to-[var(--cor-secundaria,#10B981)] flex items-center justify-center">
                  <Users className="h-5 w-5 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-white truncate">
                    Novo lead capturado
                  </p>
                  <p className="text-xs text-zinc-500">
                    Há {i + 1} hora{i > 0 ? "s" : ""}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Links */}
        <div className="p-6 rounded-2xl bg-zinc-950 border border-zinc-800">
          <h2 className="text-lg font-semibold text-white mb-4">
            Ações Rápidas
          </h2>
          <div className="grid grid-cols-2 gap-4">
            {[
              {
                title: "Novo Lead",
                href: "/dashboard/crm/leads/novo",
                icon: Users,
              },
              { title: "Nova Tag", href: "/dashboard/crm/tags", icon: Target },
              {
                title: "Ver Kanban",
                href: "/dashboard/crm/kanban",
                icon: TrendingUp,
              },
              {
                title: "WhatsApp",
                href: "/dashboard/automacoes/whatsapp",
                icon: MessageSquare,
              },
            ].map((action, i) => {
              const Icon = action.icon;
              return (
                <a
                  key={i}
                  href={action.href}
                  className="flex items-center gap-3 p-4 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 hover:border-zinc-700 transition-all duration-200"
                >
                  <Icon className="h-5 w-5 text-[var(--cor-principal,#3B82F6)]" />
                  <span className="text-sm font-medium text-white">
                    {action.title}
                  </span>
                </a>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
