"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Loader2, GripVertical, Trash2 } from "lucide-react";
import { kanbanApi, tagsApi, QuadroKanban, Lead } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Link from "next/link";

export default function KanbanPage() {
  const queryClient = useQueryClient();
  const [isCreating, setIsCreating] = useState(false);
  const [newQuadro, setNewQuadro] = useState({ tagId: "", titulo: "" });
  const [draggedCard, setDraggedCard] = useState<string | null>(null);

  const { data: quadros, isLoading: loadingQuadros } = useQuery({
    queryKey: ["kanban-quadros"],
    queryFn: () => kanbanApi.listarQuadros(),
  });

  const { data: tags } = useQuery({
    queryKey: ["tags"],
    queryFn: () => tagsApi.listar(),
  });

  const { mutate: criarQuadro, isPending: isCreatingQuadro } = useMutation({
    mutationFn: () => kanbanApi.criarQuadro(newQuadro),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["kanban-quadros"] });
      setNewQuadro({ tagId: "", titulo: "" });
      setIsCreating(false);
    },
  });

  const { mutate: deletarQuadro } = useMutation({
    mutationFn: (id: string) => kanbanApi.deletarQuadro(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["kanban-quadros"] });
    },
  });

  // Get tags not already used in quadros
  const availableTags =
    tags?.filter((tag) => !quadros?.some((q) => q.tag.id === tag.id)) || [];

  const handleSelectTag = (tagId: string) => {
    const tag = tags?.find((t) => t.id === tagId);
    setNewQuadro({ tagId, titulo: tag?.nome || "" });
  };

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Kanban</h1>
          <p className="text-zinc-400 text-sm mt-1">
            Visualize e organize seus leads por etapa
          </p>
        </div>
        {!isCreating && availableTags.length > 0 && (
          <Button onClick={() => setIsCreating(true)}>
            <Plus className="h-4 w-4" />
            Novo Quadro
          </Button>
        )}
      </div>

      {/* Create Form */}
      {isCreating && (
        <div className="mb-6 p-4 rounded-xl bg-zinc-950 border border-zinc-800">
          <div className="flex flex-col sm:flex-row gap-4">
            <select
              value={newQuadro.tagId}
              onChange={(e) => handleSelectTag(e.target.value)}
              className="flex-1 px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-white text-sm focus:outline-none focus:ring-2 focus:ring-[var(--cor-principal,#3B82F6)]"
            >
              <option value="">Selecione uma tag...</option>
              {availableTags.map((tag) => (
                <option key={tag.id} value={tag.id}>
                  {tag.nome}
                </option>
              ))}
            </select>
            <Input
              placeholder="Título do quadro"
              value={newQuadro.titulo}
              onChange={(e) =>
                setNewQuadro({ ...newQuadro, titulo: e.target.value })
              }
              className="flex-1"
            />
            <div className="flex items-center gap-2">
              <Button variant="ghost" onClick={() => setIsCreating(false)}>
                Cancelar
              </Button>
              <Button
                onClick={() => criarQuadro()}
                disabled={
                  !newQuadro.tagId ||
                  !newQuadro.titulo.trim() ||
                  isCreatingQuadro
                }
              >
                {isCreatingQuadro ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  "Criar"
                )}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Kanban Board */}
      {loadingQuadros ? (
        <div className="flex-1 flex items-center justify-center">
          <Loader2 className="h-8 w-8 text-zinc-500 animate-spin" />
        </div>
      ) : !quadros || quadros.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center text-center">
          <p className="text-zinc-400 mb-4">
            Crie quadros vinculados às suas tags para organizar leads
          </p>
          {availableTags.length > 0 ? (
            <Button onClick={() => setIsCreating(true)}>
              <Plus className="h-4 w-4" />
              Criar primeiro quadro
            </Button>
          ) : (
            <div className="space-y-2">
              <p className="text-zinc-500 text-sm">
                Você precisa criar tags primeiro
              </p>
              <Link href="/dashboard/crm/tags">
                <Button variant="outline">Ir para Tags</Button>
              </Link>
            </div>
          )}
        </div>
      ) : (
        <div className="flex-1 overflow-x-auto pb-4">
          <div
            className="flex gap-4 min-h-full"
            style={{ minWidth: quadros.length * 320 }}
          >
            {quadros
              .sort((a, b) => a.order - b.order)
              .map((quadro) => (
                <KanbanColumn
                  key={quadro.id}
                  quadro={quadro}
                  onDelete={() => {
                    if (confirm(`Deletar quadro "${quadro.titulo}"?`)) {
                      deletarQuadro(quadro.id);
                    }
                  }}
                />
              ))}

            {/* Add Column Placeholder */}
            {availableTags.length > 0 && (
              <div
                onClick={() => setIsCreating(true)}
                className="shrink-0 w-72 h-32 rounded-xl border-2 border-dashed border-zinc-800 flex items-center justify-center cursor-pointer hover:border-zinc-700 transition-colors"
              >
                <div className="flex items-center gap-2 text-zinc-500">
                  <Plus className="h-5 w-5" />
                  <span className="font-medium">Novo Quadro</span>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function KanbanColumn({
  quadro,
  onDelete,
}: {
  quadro: QuadroKanban;
  onDelete: () => void;
}) {
  return (
    <div className="shrink-0 w-72 flex flex-col rounded-xl bg-zinc-950 border border-zinc-800">
      {/* Column Header */}
      <div className="p-4 border-b border-zinc-800">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <GripVertical className="h-4 w-4 text-zinc-600 cursor-grab" />
            <div
              className="w-3 h-3 rounded"
              style={{ backgroundColor: quadro.tag.cor }}
            />
            <h3 className="font-semibold text-white">{quadro.titulo}</h3>
          </div>
          <div className="flex items-center gap-1">
            <span className="text-xs text-zinc-500 bg-zinc-800 px-2 py-1 rounded">
              {quadro.leads?.length || 0}
            </span>
            <button
              onClick={onDelete}
              className="p-1 text-zinc-500 hover:text-red-400 rounded transition-colors"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Cards */}
      <div className="flex-1 p-2 space-y-2 overflow-y-auto max-h-[calc(100vh-16rem)]">
        {quadro.leads && quadro.leads.length > 0 ? (
          quadro.leads.map((lead) => <KanbanCard key={lead.id} lead={lead} />)
        ) : (
          <div className="p-4 text-center text-sm text-zinc-600">
            Nenhum lead com esta tag
          </div>
        )}
      </div>
    </div>
  );
}

function KanbanCard({ lead }: { lead: Lead }) {
  return (
    <Link href={`/dashboard/crm/leads/${lead.id}`}>
      <div className="p-3 rounded-lg bg-zinc-900 border border-zinc-800 hover:border-zinc-700 cursor-pointer transition-all group">
        <p className="font-medium text-white text-sm group-hover:text-[var(--cor-principal,#3B82F6)] transition-colors">
          {lead.nome}
        </p>
        {lead.whatsapp && (
          <p className="text-xs text-zinc-500 mt-1">{lead.whatsapp}</p>
        )}
        {lead.tags && lead.tags.length > 1 && (
          <div className="flex flex-wrap gap-1 mt-2">
            {lead.tags.slice(0, 2).map(({ tag }) => (
              <span
                key={tag.id}
                className="px-1.5 py-0.5 rounded text-xs"
                style={{ backgroundColor: tag.cor + "15", color: tag.cor }}
              >
                {tag.nome}
              </span>
            ))}
            {lead.tags.length > 2 && (
              <span className="px-1.5 py-0.5 rounded text-xs bg-zinc-800 text-zinc-500">
                +{lead.tags.length - 2}
              </span>
            )}
          </div>
        )}
      </div>
    </Link>
  );
}
