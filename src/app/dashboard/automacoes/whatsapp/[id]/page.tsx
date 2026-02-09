"use client";

import { use } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Save, Clock, Calendar, Send, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function ConfigWhatsAppPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();

  // Mock data - would come from API
  const config = {
    limiteDisparosDiarios: 50,
    intervaloMinimoMin: 3,
    intervaloMaximoMin: 10,
    horarioInicioDisparo: "08:00",
    horarioFimDisparo: "18:00",
    diasSemanaDisparo: [1, 2, 3, 4, 5],
  };

  const diasSemana = [
    { value: 0, label: "Dom" },
    { value: 1, label: "Seg" },
    { value: 2, label: "Ter" },
    { value: 3, label: "Qua" },
    { value: 4, label: "Qui" },
    { value: 5, label: "Sex" },
    { value: 6, label: "Sáb" },
  ];

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link href="/dashboard/automacoes/whatsapp">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-white">
            Configurações de Disparo
          </h1>
          <p className="text-zinc-400 text-sm mt-1">
            Configure os parâmetros de envio de mensagens
          </p>
        </div>
      </div>

      {/* Settings */}
      <div className="space-y-6">
        {/* Limits */}
        <div className="p-6 rounded-xl bg-zinc-950 border border-zinc-800 space-y-6">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-[var(--cor-principal,#3B82F6)]/10">
              <Send className="h-5 w-5 text-[var(--cor-principal,#3B82F6)]" />
            </div>
            <h3 className="text-lg font-semibold text-white">
              Limites de Envio
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-zinc-300">
                Limite diário de disparos
              </label>
              <Input
                type="number"
                defaultValue={config.limiteDisparosDiarios}
                min={1}
                max={200}
              />
              <p className="text-xs text-zinc-500">
                Máximo de mensagens enviadas por dia
              </p>
            </div>
          </div>
        </div>

        {/* Intervals */}
        <div className="p-6 rounded-xl bg-zinc-950 border border-zinc-800 space-y-6">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-orange-500/10">
              <Zap className="h-5 w-5 text-orange-400" />
            </div>
            <h3 className="text-lg font-semibold text-white">Intervalos</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-zinc-300">
                Intervalo mínimo (minutos)
              </label>
              <Input
                type="number"
                defaultValue={config.intervaloMinimoMin}
                min={1}
                max={60}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-zinc-300">
                Intervalo máximo (minutos)
              </label>
              <Input
                type="number"
                defaultValue={config.intervaloMaximoMin}
                min={1}
                max={60}
              />
            </div>
          </div>
          <p className="text-xs text-zinc-500">
            O sistema aguardará um tempo aleatório entre o mínimo e máximo
            configurados entre cada envio.
          </p>
        </div>

        {/* Schedule */}
        <div className="p-6 rounded-xl bg-zinc-950 border border-zinc-800 space-y-6">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-emerald-500/10">
              <Clock className="h-5 w-5 text-emerald-400" />
            </div>
            <h3 className="text-lg font-semibold text-white">Horários</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-zinc-300">
                Horário de início
              </label>
              <Input type="time" defaultValue={config.horarioInicioDisparo} />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-zinc-300">
                Horário de término
              </label>
              <Input type="time" defaultValue={config.horarioFimDisparo} />
            </div>
          </div>
        </div>

        {/* Days */}
        <div className="p-6 rounded-xl bg-zinc-950 border border-zinc-800 space-y-6">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-purple-500/10">
              <Calendar className="h-5 w-5 text-purple-400" />
            </div>
            <h3 className="text-lg font-semibold text-white">Dias da Semana</h3>
          </div>

          <div className="flex flex-wrap gap-2">
            {diasSemana.map((dia) => (
              <button
                key={dia.value}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  config.diasSemanaDisparo.includes(dia.value)
                    ? "bg-[var(--cor-principal,#3B82F6)] text-white"
                    : "bg-zinc-800 text-zinc-400 hover:bg-zinc-700"
                }`}
              >
                {dia.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center justify-end gap-4">
        <Link href="/dashboard/automacoes/whatsapp">
          <Button variant="outline">Cancelar</Button>
        </Link>
        <Button>
          <Save className="h-4 w-4" />
          Salvar Configurações
        </Button>
      </div>
    </div>
  );
}
