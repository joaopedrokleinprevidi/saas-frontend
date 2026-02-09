"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Edit, Trash2, Loader2, X, Check, Palette } from "lucide-react";
import { tagsApi, Tag } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const PRESET_COLORS = [
  "#EF4444",
  "#F97316",
  "#F59E0B",
  "#EAB308",
  "#84CC16",
  "#22C55E",
  "#10B981",
  "#14B8A6",
  "#06B6D4",
  "#0EA5E9",
  "#3B82F6",
  "#6366F1",
  "#8B5CF6",
  "#A855F7",
  "#D946EF",
  "#EC4899",
  "#F43F5E",
  "#6B7280",
];

export default function TagsPage() {
  const queryClient = useQueryClient();
  const [isCreating, setIsCreating] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [newTag, setNewTag] = useState({ nome: "", cor: "#3B82F6" });
  const [editTag, setEditTag] = useState({ nome: "", cor: "" });

  const { data: tags, isLoading } = useQuery({
    queryKey: ["tags"],
    queryFn: () => tagsApi.listar(),
  });

  const { mutate: criarTag, isPending: isCreatingTag } = useMutation({
    mutationFn: () => tagsApi.criar(newTag),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tags"] });
      setNewTag({ nome: "", cor: "#3B82F6" });
      setIsCreating(false);
    },
  });

  const { mutate: atualizarTag, isPending: isUpdatingTag } = useMutation({
    mutationFn: (id: string) => tagsApi.atualizar(id, editTag),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tags"] });
      setEditingId(null);
    },
  });

  const { mutate: deletarTag } = useMutation({
    mutationFn: (id: string) => tagsApi.deletar(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tags"] });
    },
  });

  const startEditing = (tag: Tag) => {
    setEditingId(tag.id);
    setEditTag({ nome: tag.nome, cor: tag.cor });
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Tags</h1>
          <p className="text-zinc-400 text-sm mt-1">
            Gerencie as tags para categorizar seus leads
          </p>
        </div>
        {!isCreating && (
          <Button onClick={() => setIsCreating(true)}>
            <Plus className="h-4 w-4" />
            Nova Tag
          </Button>
        )}
      </div>

      {/* Create Form */}
      {isCreating && (
        <div className="p-6 rounded-xl bg-zinc-950 border border-zinc-800 space-y-4">
          <h3 className="text-lg font-semibold text-white">Nova Tag</h3>
          <div className="flex flex-col sm:flex-row gap-4">
            <Input
              placeholder="Nome da tag"
              value={newTag.nome}
              onChange={(e) => setNewTag({ ...newTag, nome: e.target.value })}
              className="flex-1"
            />
            <div className="flex items-center gap-2">
              <div
                className="w-10 h-10 rounded-lg border border-zinc-700 cursor-pointer"
                style={{ backgroundColor: newTag.cor }}
              />
              <div className="flex flex-wrap gap-1">
                {PRESET_COLORS.slice(0, 9).map((color) => (
                  <button
                    key={color}
                    onClick={() => setNewTag({ ...newTag, cor: color })}
                    className={cn(
                      "w-6 h-6 rounded-md transition-transform hover:scale-110",
                      newTag.cor === color &&
                        "ring-2 ring-white ring-offset-2 ring-offset-zinc-950",
                    )}
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
            </div>
          </div>
          <div className="flex items-center justify-end gap-2">
            <Button variant="ghost" onClick={() => setIsCreating(false)}>
              Cancelar
            </Button>
            <Button
              onClick={() => criarTag()}
              disabled={!newTag.nome.trim() || isCreatingTag}
            >
              {isCreatingTag ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Check className="h-4 w-4" />
              )}
              Criar Tag
            </Button>
          </div>
        </div>
      )}

      {/* Tags List */}
      <div className="rounded-xl bg-zinc-950 border border-zinc-800 overflow-hidden">
        {isLoading ? (
          <div className="flex items-center justify-center h-48">
            <Loader2 className="h-8 w-8 text-zinc-500 animate-spin" />
          </div>
        ) : !tags || tags.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-48 text-center">
            <Palette className="h-12 w-12 text-zinc-700 mb-4" />
            <p className="text-zinc-400">Nenhuma tag criada</p>
            <Button
              variant="outline"
              className="mt-4"
              onClick={() => setIsCreating(true)}
            >
              <Plus className="h-4 w-4" />
              Criar primeira tag
            </Button>
          </div>
        ) : (
          <div className="divide-y divide-zinc-800">
            {tags.map((tag) => (
              <div
                key={tag.id}
                className="flex items-center justify-between p-4 hover:bg-zinc-900/50 transition-colors"
              >
                {editingId === tag.id ? (
                  <div className="flex-1 flex flex-col sm:flex-row gap-4">
                    <Input
                      value={editTag.nome}
                      onChange={(e) =>
                        setEditTag({ ...editTag, nome: e.target.value })
                      }
                      className="flex-1"
                    />
                    <div className="flex items-center gap-2">
                      <div
                        className="w-8 h-8 rounded-lg border border-zinc-700"
                        style={{ backgroundColor: editTag.cor }}
                      />
                      <div className="flex flex-wrap gap-1">
                        {PRESET_COLORS.slice(0, 9).map((color) => (
                          <button
                            key={color}
                            onClick={() =>
                              setEditTag({ ...editTag, cor: color })
                            }
                            className={cn(
                              "w-5 h-5 rounded transition-transform hover:scale-110",
                              editTag.cor === color &&
                                "ring-2 ring-white ring-offset-1 ring-offset-zinc-950",
                            )}
                            style={{ backgroundColor: color }}
                          />
                        ))}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setEditingId(null)}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        onClick={() => atualizarTag(tag.id)}
                        disabled={isUpdatingTag}
                      >
                        {isUpdatingTag ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Check className="h-4 w-4" />
                        )}
                      </Button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="flex items-center gap-3">
                      <div
                        className="w-4 h-4 rounded"
                        style={{ backgroundColor: tag.cor }}
                      />
                      <span
                        className="px-3 py-1 rounded-lg text-sm font-medium"
                        style={{
                          backgroundColor: tag.cor + "20",
                          color: tag.cor,
                        }}
                      >
                        {tag.nome}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => startEditing(tag)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-red-400 hover:text-red-300 hover:bg-red-500/10"
                        onClick={() => {
                          if (confirm(`Deletar tag "${tag.nome}"?`)) {
                            deletarTag(tag.id);
                          }
                        }}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
