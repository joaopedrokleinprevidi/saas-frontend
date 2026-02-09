"use client";

import { useState, useEffect, use, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Loader2,
  Save,
  User,
  Mail,
  Phone,
  MapPin,
  Trash2,
} from "lucide-react";
import { leadsApi, tagsApi } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export default function EditLeadPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const queryClient = useQueryClient();

  const [formData, setFormData] = useState({
    nome: "",
    email: "",
    whatsapp: "",
    endereco: "",
  });
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [error, setError] = useState("");
  const isInitialized = useRef(false);

  const { data: lead, isLoading: loadingLead } = useQuery({
    queryKey: ["lead", id],
    queryFn: () => leadsApi.buscar(id),
  });

  const { data: tags } = useQuery({
    queryKey: ["tags"],
    queryFn: () => tagsApi.listar(),
  });

  useEffect(() => {
    if (lead && !isInitialized.current) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setFormData({
        nome: lead.nome,
        email: lead.email || "",
        whatsapp: lead.whatsapp || "",
        endereco: lead.endereco || "",
      });
      setSelectedTags(lead.tags?.map((t) => t.tag.id) || []);
      isInitialized.current = true;
    }
  }, [lead]);

  const { mutate: atualizarLead, isPending } = useMutation({
    mutationFn: () => leadsApi.atualizar(id, formData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["leads"] });
      router.push("/dashboard/crm/leads");
    },
    onError: () => {
      setError("Erro ao atualizar lead. Tente novamente.");
    },
  });

  const { mutate: atualizarTags, isPending: isPendingTags } = useMutation({
    mutationFn: (tagIds: string[]) => leadsApi.atualizarTags(id, tagIds),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["lead", id] });
    },
  });

  const { mutate: deletarLead, isPending: isDeletingLead } = useMutation({
    mutationFn: () => leadsApi.deletar(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["leads"] });
      router.push("/dashboard/crm/leads");
    },
  });

  const toggleTag = (tagId: string) => {
    const newTags = selectedTags.includes(tagId)
      ? selectedTags.filter((id) => id !== tagId)
      : [...selectedTags, tagId];
    setSelectedTags(newTags);
    atualizarTags(newTags);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.nome.trim()) {
      setError("Nome é obrigatório");
      return;
    }
    setError("");
    atualizarLead();
  };

  if (loadingLead) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 text-zinc-500 animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/dashboard/crm/leads">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-white">Editar Lead</h1>
            <p className="text-zinc-400 text-sm mt-1">{lead?.nome}</p>
          </div>
        </div>
        <Button
          variant="destructive"
          size="sm"
          onClick={() => {
            if (confirm("Tem certeza que deseja deletar este lead?")) {
              deletarLead();
            }
          }}
          disabled={isDeletingLead}
        >
          {isDeletingLead ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <>
              <Trash2 className="h-4 w-4" />
              Deletar
            </>
          )}
        </Button>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="p-6 rounded-xl bg-zinc-950 border border-zinc-800 space-y-6">
          {error && (
            <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
              {error}
            </div>
          )}

          <div className="space-y-2">
            <label className="text-sm font-medium text-zinc-300">Nome *</label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
              <Input
                placeholder="Nome do lead"
                value={formData.nome}
                onChange={(e) =>
                  setFormData({ ...formData, nome: e.target.value })
                }
                className="pl-10"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-zinc-300">Email</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
              <Input
                type="email"
                placeholder="email@exemplo.com"
                value={formData.email}
                onChange={(e) =>
                  setFormData({ ...formData, email: e.target.value })
                }
                className="pl-10"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-zinc-300">
              WhatsApp
            </label>
            <div className="relative">
              <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
              <Input
                placeholder="(99) 99999-9999"
                value={formData.whatsapp}
                onChange={(e) =>
                  setFormData({ ...formData, whatsapp: e.target.value })
                }
                className="pl-10"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-zinc-300">
              Endereço
            </label>
            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
              <Input
                placeholder="Endereço completo"
                value={formData.endereco}
                onChange={(e) =>
                  setFormData({ ...formData, endereco: e.target.value })
                }
                className="pl-10"
              />
            </div>
          </div>
        </div>

        {/* Tags */}
        <div className="p-6 rounded-xl bg-zinc-950 border border-zinc-800 space-y-4">
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium text-zinc-300">Tags</label>
            {isPendingTags && (
              <Loader2 className="h-4 w-4 text-zinc-500 animate-spin" />
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            {tags?.map((tag) => (
              <button
                key={tag.id}
                type="button"
                onClick={() => toggleTag(tag.id)}
                className={cn(
                  "px-3 py-1.5 rounded-lg text-sm font-medium transition-all",
                  selectedTags.includes(tag.id)
                    ? "ring-2 ring-offset-2 ring-offset-zinc-950"
                    : "opacity-60 hover:opacity-100",
                )}
                style={{
                  backgroundColor: tag.cor + "20",
                  color: tag.cor,
                  ...(selectedTags.includes(tag.id)
                    ? { ringColor: tag.cor }
                    : {}),
                }}
              >
                {tag.nome}
              </button>
            ))}
            {(!tags || tags.length === 0) && (
              <p className="text-sm text-zinc-500">
                Nenhuma tag criada.{" "}
                <Link
                  href="/dashboard/crm/tags"
                  className="text-[var(--cor-principal,#3B82F6)] hover:underline"
                >
                  Criar tags
                </Link>
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center justify-end gap-4">
          <Link href="/dashboard/crm/leads">
            <Button variant="outline" type="button">
              Cancelar
            </Button>
          </Link>
          <Button type="submit" disabled={isPending}>
            {isPending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Salvando...
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                Salvar Alterações
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
