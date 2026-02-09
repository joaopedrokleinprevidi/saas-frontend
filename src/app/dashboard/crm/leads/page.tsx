"use client";

import { useState, Suspense } from "react";
import { useQuery } from "@tanstack/react-query";
import { useQueryState } from "nuqs";
import Link from "next/link";
import {
  Plus,
  Search,
  Filter,
  Phone,
  Mail,
  MapPin,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Edit,
} from "lucide-react";
import { leadsApi, tagsApi } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export default function LeadsPage() {
  return (
    <Suspense fallback={<LeadsPageSkeleton />}>
      <LeadsPageContent />
    </Suspense>
  );
}

function LeadsPageSkeleton() {
  return (
    <div className="flex items-center justify-center h-64">
      <Loader2 className="h-8 w-8 text-zinc-500 animate-spin" />
    </div>
  );
}

function LeadsPageContent() {
  const [page, setPage] = useQueryState("page", { defaultValue: "1" });
  const [search, setSearch] = useState("");
  const [selectedTags, setSelectedTags] = useQueryState("tags", {
    defaultValue: "",
  });
  const [showFilters, setShowFilters] = useState(false);

  const currentPage = parseInt(page) || 1;
  const tagIds = selectedTags ? selectedTags.split(",").filter(Boolean) : [];

  const { data: leadsData, isLoading: loadingLeads } = useQuery({
    queryKey: ["leads", currentPage, tagIds.join(",")],
    queryFn: () =>
      leadsApi.listar({
        page: currentPage,
        limit: 10,
        tagIds: tagIds.length > 0 ? tagIds.join(",") : undefined,
      }),
  });

  const { data: tags } = useQuery({
    queryKey: ["tags"],
    queryFn: () => tagsApi.listar(),
  });

  const filteredLeads =
    leadsData?.leads?.filter(
      (lead) =>
        !search || lead.nome.toLowerCase().includes(search.toLowerCase()),
    ) || [];

  const toggleTag = (tagId: string) => {
    const current = tagIds;
    if (current.includes(tagId)) {
      setSelectedTags(current.filter((id) => id !== tagId).join(","));
    } else {
      setSelectedTags([...current, tagId].join(","));
    }
    setPage("1");
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Leads</h1>
          <p className="text-zinc-400 text-sm mt-1">
            {leadsData?.total || 0} leads cadastrados
          </p>
        </div>
        <Link href="/dashboard/crm/leads/novo">
          <Button>
            <Plus className="h-4 w-4" />
            Novo Lead
          </Button>
        </Link>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-4 p-4 rounded-xl bg-zinc-950 border border-zinc-800">
        <div className="flex flex-col sm:flex-row gap-4">
          {/* Search */}
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
            <Input
              placeholder="Buscar leads..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10"
            />
          </div>
          <Button
            variant="outline"
            onClick={() => setShowFilters(!showFilters)}
            className={cn(
              showFilters && "border-[var(--cor-principal,#3B82F6)]",
            )}
          >
            <Filter className="h-4 w-4" />
            Filtros
            {tagIds.length > 0 && (
              <span className="ml-2 px-2 py-0.5 text-xs bg-[var(--cor-principal,#3B82F6)] text-white rounded-full">
                {tagIds.length}
              </span>
            )}
          </Button>
        </div>

        {/* Tag Filters */}
        {showFilters && (
          <div className="pt-4 border-t border-zinc-800">
            <p className="text-sm font-medium text-zinc-400 mb-3">
              Filtrar por tags:
            </p>
            <div className="flex flex-wrap gap-2">
              {tags?.map((tag) => (
                <button
                  key={tag.id}
                  onClick={() => toggleTag(tag.id)}
                  className={cn(
                    "px-3 py-1.5 rounded-lg text-sm font-medium transition-all",
                    tagIds.includes(tag.id)
                      ? "ring-2 ring-offset-2 ring-offset-zinc-950"
                      : "opacity-60 hover:opacity-100",
                  )}
                  style={{
                    backgroundColor: tag.cor + "20",
                    color: tag.cor,
                    ...(tagIds.includes(tag.id) ? { ringColor: tag.cor } : {}),
                  }}
                >
                  {tag.nome}
                </button>
              ))}
              {tagIds.length > 0 && (
                <button
                  onClick={() => setSelectedTags("")}
                  className="px-3 py-1.5 rounded-lg text-sm font-medium text-zinc-400 hover:text-white transition-colors"
                >
                  Limpar filtros
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Leads List */}
      <div className="rounded-xl bg-zinc-950 border border-zinc-800 overflow-hidden">
        {loadingLeads ? (
          <div className="flex items-center justify-center h-64">
            <Loader2 className="h-8 w-8 text-zinc-500 animate-spin" />
          </div>
        ) : filteredLeads.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-center">
            <p className="text-zinc-400">Nenhum lead encontrado</p>
            <Link href="/dashboard/crm/leads/novo" className="mt-4">
              <Button variant="outline">
                <Plus className="h-4 w-4" />
                Criar primeiro lead
              </Button>
            </Link>
          </div>
        ) : (
          <>
            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-zinc-800">
                    <th className="text-left text-xs font-medium text-zinc-500 uppercase tracking-wider px-6 py-4">
                      Lead
                    </th>
                    <th className="text-left text-xs font-medium text-zinc-500 uppercase tracking-wider px-6 py-4 hidden md:table-cell">
                      Contato
                    </th>
                    <th className="text-left text-xs font-medium text-zinc-500 uppercase tracking-wider px-6 py-4 hidden lg:table-cell">
                      Tags
                    </th>
                    <th className="text-left text-xs font-medium text-zinc-500 uppercase tracking-wider px-6 py-4 hidden sm:table-cell">
                      Data
                    </th>
                    <th className="px-6 py-4"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800">
                  {filteredLeads.map((lead) => (
                    <tr
                      key={lead.id}
                      className="hover:bg-zinc-900/50 transition-colors"
                    >
                      <td className="px-6 py-4">
                        <div>
                          <p className="font-medium text-white">{lead.nome}</p>
                          {lead.endereco && (
                            <p className="text-sm text-zinc-500 flex items-center gap-1 mt-1">
                              <MapPin className="h-3 w-3" />
                              {lead.endereco}
                            </p>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 hidden md:table-cell">
                        <div className="space-y-1">
                          {lead.email && (
                            <p className="text-sm text-zinc-400 flex items-center gap-2">
                              <Mail className="h-3.5 w-3.5" />
                              {lead.email}
                            </p>
                          )}
                          {lead.whatsapp && (
                            <p className="text-sm text-zinc-400 flex items-center gap-2">
                              <Phone className="h-3.5 w-3.5" />
                              {lead.whatsapp}
                            </p>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 hidden lg:table-cell">
                        <div className="flex flex-wrap gap-1">
                          {lead.tags?.slice(0, 3).map(({ tag }) => (
                            <span
                              key={tag.id}
                              className="px-2 py-0.5 rounded text-xs font-medium"
                              style={{
                                backgroundColor: tag.cor + "20",
                                color: tag.cor,
                              }}
                            >
                              {tag.nome}
                            </span>
                          ))}
                          {lead.tags && lead.tags.length > 3 && (
                            <span className="px-2 py-0.5 rounded text-xs font-medium bg-zinc-800 text-zinc-400">
                              +{lead.tags.length - 3}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 hidden sm:table-cell">
                        <p className="text-sm text-zinc-500">
                          {new Date(lead.criadoEm).toLocaleDateString("pt-BR")}
                        </p>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <Link href={`/dashboard/crm/leads/${lead.id}`}>
                            <Button variant="ghost" size="sm">
                              <Edit className="h-4 w-4" />
                            </Button>
                          </Link>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {leadsData && leadsData.totalPages > 1 && (
              <div className="flex items-center justify-between px-6 py-4 border-t border-zinc-800">
                <p className="text-sm text-zinc-500">
                  Página {currentPage} de {leadsData.totalPages}
                </p>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={currentPage <= 1}
                    onClick={() => setPage(String(currentPage - 1))}
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={currentPage >= leadsData.totalPages}
                    onClick={() => setPage(String(currentPage + 1))}
                  >
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
