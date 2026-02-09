"use client";

import { useState, useRef } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Save, Loader2, Upload, Palette, Image, Building } from "lucide-react";
import { personalizacaoApi } from "@/lib/api";
import { useOrganizacao } from "@/components/providers/theme-provider";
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
];

export default function PersonalizacaoPage() {
  const queryClient = useQueryClient();
  const { organizacao, loading, refetch } = useOrganizacao();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState({
    nome: organizacao?.nome || "",
    corPrincipal: organizacao?.corPrincipal || "#3B82F6",
    corSecundaria: organizacao?.corSecundaria || "#10B981",
    logo: organizacao?.logo || "",
  });

  const [previewLogo, setPreviewLogo] = useState<string | null>(null);

  // Update form when organization data loads
  useState(() => {
    if (organizacao) {
      setFormData({
        nome: organizacao.nome,
        corPrincipal: organizacao.corPrincipal,
        corSecundaria: organizacao.corSecundaria,
        logo: organizacao.logo || "",
      });
    }
  });

  const { mutate: atualizar, isPending } = useMutation({
    mutationFn: () =>
      personalizacaoApi.atualizar({
        nome: formData.nome,
        corPrincipal: formData.corPrincipal,
        corSecundaria: formData.corSecundaria,
        logo: formData.logo || undefined,
      }),
    onSuccess: () => {
      refetch();
      queryClient.invalidateQueries({ queryKey: ["personalizacao"] });
    },
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        setPreviewLogo(base64);
        setFormData({ ...formData, logo: base64 });
      };
      reader.readAsDataURL(file);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 text-zinc-500 animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white">Personalização</h1>
        <p className="text-zinc-400 text-sm mt-1">
          Configure a identidade visual da sua organização
        </p>
      </div>

      {/* Preview */}
      <div className="p-6 rounded-xl bg-zinc-950 border border-zinc-800">
        <h3 className="text-sm font-medium text-zinc-400 mb-4">Preview</h3>
        <div className="flex items-center gap-4 p-4 rounded-lg bg-zinc-900">
          {previewLogo || formData.logo ? (
            <img
              src={previewLogo || formData.logo}
              alt={`Logo da ${formData.nome || "organização"}`}
              className="w-12 h-12 rounded-xl object-cover"
            />
          ) : (
            <div
              className="w-12 h-12 rounded-xl flex items-center justify-center shadow-lg"
              style={{
                background: `linear-gradient(135deg, ${formData.corPrincipal}, ${formData.corSecundaria})`,
              }}
            >
              <span className="text-white font-bold text-xl">
                {formData.nome?.charAt(0) || "S"}
              </span>
            </div>
          )}
          <div>
            <h4 className="font-semibold text-white">
              {formData.nome || "Sua Organização"}
            </h4>
            <p className="text-sm text-zinc-500">{organizacao?.dominio}</p>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <button
              className="px-4 py-2 rounded-lg text-sm font-medium text-white transition-colors"
              style={{ backgroundColor: formData.corPrincipal }}
            >
              Botão Primário
            </button>
            <button
              className="px-4 py-2 rounded-lg text-sm font-medium text-white transition-colors"
              style={{ backgroundColor: formData.corSecundaria }}
            >
              Secundário
            </button>
          </div>
        </div>
      </div>

      {/* Settings */}
      <div className="space-y-6">
        {/* Organization Name */}
        <div className="p-6 rounded-xl bg-zinc-950 border border-zinc-800 space-y-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-[var(--cor-principal,#3B82F6)]/10">
              <Building className="h-5 w-5 text-[var(--cor-principal,#3B82F6)]" />
            </div>
            <h3 className="text-lg font-semibold text-white">
              Nome da Organização
            </h3>
          </div>
          <Input
            value={formData.nome}
            onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
            placeholder="Nome da sua organização"
          />
        </div>

        {/* Logo */}
        <div className="p-6 rounded-xl bg-zinc-950 border border-zinc-800 space-y-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-emerald-500/10">
              <Image className="h-5 w-5 text-emerald-400" />
            </div>
            <h3 className="text-lg font-semibold text-white">Logo</h3>
          </div>

          <div className="flex items-center gap-4">
            <div className="relative">
              {previewLogo || formData.logo ? (
                <img
                  src={previewLogo || formData.logo}
                  alt={`Logo da ${formData.nome || "organização"}`}
                  className="w-20 h-20 rounded-xl object-cover border-2 border-zinc-700"
                />
              ) : (
                <div className="w-20 h-20 rounded-xl bg-zinc-800 flex items-center justify-center border-2 border-dashed border-zinc-700">
                  <Image className="h-8 w-8 text-zinc-600" />
                </div>
              )}
            </div>

            <div className="space-y-2">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />
              <Button
                variant="outline"
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload className="h-4 w-4" />
                Upload Logo
              </Button>
              <p className="text-xs text-zinc-500">
                PNG, JPG ou SVG. Máximo 2MB.
              </p>
            </div>
          </div>
        </div>

        {/* Colors */}
        <div className="p-6 rounded-xl bg-zinc-950 border border-zinc-800 space-y-6">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-purple-500/10">
              <Palette className="h-5 w-5 text-purple-400" />
            </div>
            <h3 className="text-lg font-semibold text-white">Cores da Marca</h3>
          </div>

          {/* Primary Color */}
          <div className="space-y-3">
            <label className="text-sm font-medium text-zinc-300">
              Cor Principal
            </label>
            <div className="flex items-center gap-4">
              <div
                className="w-12 h-12 rounded-lg border-2 border-zinc-700 cursor-pointer"
                style={{ backgroundColor: formData.corPrincipal }}
              />
              <Input
                type="text"
                value={formData.corPrincipal}
                onChange={(e) =>
                  setFormData({ ...formData, corPrincipal: e.target.value })
                }
                className="w-32"
                maxLength={7}
              />
              <div className="flex flex-wrap gap-1">
                {PRESET_COLORS.map((color) => (
                  <button
                    key={color}
                    onClick={() =>
                      setFormData({ ...formData, corPrincipal: color })
                    }
                    className={cn(
                      "w-6 h-6 rounded transition-transform hover:scale-110",
                      formData.corPrincipal === color &&
                        "ring-2 ring-white ring-offset-2 ring-offset-zinc-950",
                    )}
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Secondary Color */}
          <div className="space-y-3">
            <label className="text-sm font-medium text-zinc-300">
              Cor Secundária
            </label>
            <div className="flex items-center gap-4">
              <div
                className="w-12 h-12 rounded-lg border-2 border-zinc-700 cursor-pointer"
                style={{ backgroundColor: formData.corSecundaria }}
              />
              <Input
                type="text"
                value={formData.corSecundaria}
                onChange={(e) =>
                  setFormData({ ...formData, corSecundaria: e.target.value })
                }
                className="w-32"
                maxLength={7}
              />
              <div className="flex flex-wrap gap-1">
                {PRESET_COLORS.map((color) => (
                  <button
                    key={color}
                    onClick={() =>
                      setFormData({ ...formData, corSecundaria: color })
                    }
                    className={cn(
                      "w-6 h-6 rounded transition-transform hover:scale-110",
                      formData.corSecundaria === color &&
                        "ring-2 ring-white ring-offset-2 ring-offset-zinc-950",
                    )}
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Save */}
      <div className="flex items-center justify-end">
        <Button onClick={() => atualizar()} disabled={isPending}>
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
    </div>
  );
}
