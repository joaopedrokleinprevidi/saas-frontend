"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import {
  Plus,
  Loader2,
  MessageSquare,
  Wifi,
  WifiOff,
  Settings,
  QrCode,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// Types for WhatsApp instances
interface InstanciaWhatsapp {
  id: string;
  nome: string;
  instanceKey: string;
  status:
    | "DESCONECTADA"
    | "CONECTADA"
    | "AQUECIMENTO_INICIAL"
    | "ATIVA"
    | "SUSPENSA"
    | "BANIDA";
  qrCode?: string;
  limiteDisparosDiarios: number;
  dataConexao?: string;
  criadoEm: string;
}

// Mock API - replace with actual api calls
const whatsappApi = {
  listarInstancias: async (): Promise<InstanciaWhatsapp[]> => {
    // This would be: return api.get("automacoes/whatsapp/instancias").json()
    return [];
  },
  criarInstancia: async (nome: string) => {
    // This would be: return api.post("automacoes/whatsapp/instancias", { json: { nome } }).json()
    return { id: "new", nome, status: "DESCONECTADA" };
  },
  deletarInstancia: async (id: string) => {
    // This would be: return api.delete(`automacoes/whatsapp/instancias/${id}`)
  },
};

const statusConfig = {
  DESCONECTADA: {
    label: "Desconectada",
    color: "text-zinc-400",
    bg: "bg-zinc-800",
  },
  CONECTADA: {
    label: "Conectada",
    color: "text-yellow-400",
    bg: "bg-yellow-500/10",
  },
  AQUECIMENTO_INICIAL: {
    label: "Aquecimento",
    color: "text-orange-400",
    bg: "bg-orange-500/10",
  },
  ATIVA: { label: "Ativa", color: "text-emerald-400", bg: "bg-emerald-500/10" },
  SUSPENSA: {
    label: "Suspensa",
    color: "text-yellow-400",
    bg: "bg-yellow-500/10",
  },
  BANIDA: { label: "Banida", color: "text-red-400", bg: "bg-red-500/10" },
};

export default function WhatsAppPage() {
  const queryClient = useQueryClient();
  const [isCreating, setIsCreating] = useState(false);
  const [newNome, setNewNome] = useState("");

  const { data: instancias, isLoading } = useQuery({
    queryKey: ["whatsapp-instancias"],
    queryFn: () => whatsappApi.listarInstancias(),
  });

  const { mutate: criarInstancia, isPending: isCreatingInstancia } =
    useMutation({
      mutationFn: () => whatsappApi.criarInstancia(newNome),
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["whatsapp-instancias"] });
        setNewNome("");
        setIsCreating(false);
      },
    });

  const { mutate: deletarInstancia } = useMutation({
    mutationFn: (id: string) => whatsappApi.deletarInstancia(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["whatsapp-instancias"] });
    },
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">WhatsApp</h1>
          <p className="text-zinc-400 text-sm mt-1">
            Gerencie suas instâncias de WhatsApp para disparos automatizados
          </p>
        </div>
        {!isCreating && (
          <Button onClick={() => setIsCreating(true)}>
            <Plus className="h-4 w-4" />
            Nova Instância
          </Button>
        )}
      </div>

      {/* Create Form */}
      {isCreating && (
        <div className="p-6 rounded-xl bg-zinc-950 border border-zinc-800">
          <h3 className="text-lg font-semibold text-white mb-4">
            Nova Instância
          </h3>
          <div className="flex flex-col sm:flex-row gap-4">
            <input
              type="text"
              placeholder="Nome da instância (ex: WhatsApp Vendas)"
              value={newNome}
              onChange={(e) => setNewNome(e.target.value)}
              className="flex-1 px-4 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-white placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-[var(--cor-principal,#3B82F6)]"
            />
            <div className="flex items-center gap-2">
              <Button variant="ghost" onClick={() => setIsCreating(false)}>
                Cancelar
              </Button>
              <Button
                onClick={() => criarInstancia()}
                disabled={!newNome.trim() || isCreatingInstancia}
              >
                {isCreatingInstancia ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  "Criar"
                )}
              </Button>
            </div>
          </div>
          <p className="mt-4 text-sm text-zinc-500">
            Após criar a instância, escaneie o QR Code com seu WhatsApp para
            conectar.
          </p>
        </div>
      )}

      {/* Instances Grid */}
      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <Loader2 className="h-8 w-8 text-zinc-500 animate-spin" />
        </div>
      ) : !instancias || instancias.length === 0 ? (
        <div className="rounded-xl bg-zinc-950 border border-zinc-800 p-12 text-center">
          <MessageSquare className="h-16 w-16 text-zinc-700 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-white mb-2">
            Nenhuma instância configurada
          </h3>
          <p className="text-zinc-400 mb-6 max-w-md mx-auto">
            Crie uma instância de WhatsApp para começar a enviar mensagens
            automatizadas para seus leads.
          </p>
          <Button onClick={() => setIsCreating(true)}>
            <Plus className="h-4 w-4" />
            Criar primeira instância
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {instancias.map((instancia) => {
            const status =
              statusConfig[instancia.status] || statusConfig.DESCONECTADA;
            return (
              <div
                key={instancia.id}
                className="p-6 rounded-xl bg-zinc-950 border border-zinc-800 hover:border-zinc-700 transition-colors"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="p-3 rounded-xl bg-gradient-to-br from-emerald-500/20 to-emerald-500/5">
                      <MessageSquare className="h-6 w-6 text-emerald-400" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-white">
                        {instancia.nome}
                      </h3>
                      <p className="text-xs text-zinc-500">
                        {instancia.instanceKey}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      if (confirm(`Deletar instância "${instancia.nome}"?`)) {
                        deletarInstancia(instancia.id);
                      }
                    }}
                    className="p-2 text-zinc-500 hover:text-red-400 rounded-lg hover:bg-red-500/10 transition-colors"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                {/* Status */}
                <div className="flex items-center gap-2 mb-4">
                  <span
                    className={cn(
                      "px-2 py-1 rounded-lg text-xs font-medium",
                      status.bg,
                      status.color,
                    )}
                  >
                    {status.label}
                  </span>
                  {instancia.status === "ATIVA" && (
                    <Wifi className="h-4 w-4 text-emerald-400" />
                  )}
                  {instancia.status === "DESCONECTADA" && (
                    <WifiOff className="h-4 w-4 text-zinc-500" />
                  )}
                </div>

                {/* QR Code for disconnected */}
                {instancia.status === "DESCONECTADA" && (
                  <div className="mb-4 p-4 rounded-lg bg-zinc-900 border border-zinc-800">
                    {instancia.qrCode ? (
                      <img
                        src={instancia.qrCode}
                        alt="QR Code"
                        className="w-full h-auto"
                      />
                    ) : (
                      <div className="flex flex-col items-center justify-center h-32 text-center">
                        <QrCode className="h-10 w-10 text-zinc-600 mb-2" />
                        <p className="text-xs text-zinc-500">
                          Gerando QR Code...
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {/* Stats */}
                <div className="flex items-center justify-between text-sm text-zinc-500">
                  <span>Limite diário: {instancia.limiteDisparosDiarios}</span>
                  <Link
                    href={`/dashboard/automacoes/whatsapp/${instancia.id}`}
                    className="flex items-center gap-1 text-[var(--cor-principal,#3B82F6)] hover:underline"
                  >
                    <Settings className="h-4 w-4" />
                    Configurar
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Info */}
      <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20">
        <p className="text-sm text-amber-400">
          <strong>Importante:</strong> O WhatsApp pode banir números que enviam
          muitas mensagens. Recomendamos usar chips secundários e respeitar os
          limites de disparo configurados.
        </p>
      </div>
    </div>
  );
}
