import api from "./client";

// Auth
export const authApi = {
  login: (email: string, senha: string) =>
    api.post("auth/login", { json: { email, senha } }).json<{
      accessToken: string;
      refreshToken: string;
      usuario: {
        id: string;
        nome: string;
        email: string;
      };
    }>(),

  registrar: (nome: string, email: string, senha: string) =>
    api.post("auth/registrar", { json: { nome, email, senha } }).json<{
      accessToken: string;
      refreshToken: string;
      usuario: {
        id: string;
        nome: string;
        email: string;
      };
    }>(),

  me: () =>
    api.get("auth/me").json<{
      id: string;
      nome: string;
      email: string;
      organizacao: {
        id: string;
        nome: string;
        corPrincipal: string;
        corSecundaria: string;
        logo: string | null;
      };
      role: string;
    }>(),

  logout: () => api.post("auth/logout"),
};

// Leads
export const leadsApi = {
  listar: (params?: {
    page?: number;
    limit?: number;
    dataInicio?: string;
    dataFim?: string;
    tagIds?: string;
  }) => {
    const searchParams = new URLSearchParams();
    if (params?.page) searchParams.set("page", String(params.page));
    if (params?.limit) searchParams.set("limit", String(params.limit));
    if (params?.dataInicio) searchParams.set("dataInicio", params.dataInicio);
    if (params?.dataFim) searchParams.set("dataFim", params.dataFim);
    if (params?.tagIds) searchParams.set("tagIds", params.tagIds);

    return api.get(`crm/leads?${searchParams}`).json<{
      leads: Lead[];
      total: number;
      page: number;
      limit: number;
      totalPages: number;
    }>();
  },

  buscar: (id: string) => api.get(`crm/leads/${id}`).json<Lead>(),

  criar: (data: CriarLeadDto) =>
    api.post("crm/leads", { json: data }).json<Lead>(),

  atualizar: (id: string, data: AtualizarLeadDto) =>
    api.put(`crm/leads/${id}`, { json: data }).json<Lead>(),

  deletar: (id: string) => api.delete(`crm/leads/${id}`),

  atualizarTags: (id: string, tagIds: string[]) =>
    api.patch(`crm/leads/${id}/tags`, { json: { tagIds } }).json<Lead>(),
};

// Tags
export const tagsApi = {
  listar: () => api.get("crm/tags").json<Tag[]>(),

  criar: (data: { nome: string; cor?: string }) =>
    api.post("crm/tags", { json: data }).json<Tag>(),

  atualizar: (id: string, data: { nome?: string; cor?: string }) =>
    api.put(`crm/tags/${id}`, { json: data }).json<Tag>(),

  deletar: (id: string) => api.delete(`crm/tags/${id}`),
};

// Kanban
export const kanbanApi = {
  listarQuadros: () => api.get("crm/kanban/quadros").json<QuadroKanban[]>(),

  criarQuadro: (data: { tagId: string; titulo: string; order?: number }) =>
    api.post("crm/kanban/quadros", { json: data }).json<QuadroKanban>(),

  atualizarQuadro: (id: string, data: { titulo?: string }) =>
    api.put(`crm/kanban/quadros/${id}`, { json: data }).json<QuadroKanban>(),

  deletarQuadro: (id: string) => api.delete(`crm/kanban/quadros/${id}`),

  reordenarQuadros: (quadrosOrdenados: { id: string; order: number }[]) =>
    api.patch("crm/kanban/quadros/reordenar", { json: { quadrosOrdenados } }),
};

// Personalizacao
export const personalizacaoApi = {
  buscar: () => api.get("personalizacao").json<Personalizacao>(),

  atualizar: (data: AtualizarPersonalizacaoDto) =>
    api.put("personalizacao", { json: data }).json<Personalizacao>(),
};

// Types
export interface Lead {
  id: string;
  nome: string;
  email: string | null;
  endereco: string | null;
  whatsapp: string | null;
  criadoEm: string;
  atualizadoEm: string;
  tags: { tag: Tag }[];
}

export interface Tag {
  id: string;
  nome: string;
  cor: string;
}

export interface QuadroKanban {
  id: string;
  titulo: string;
  order: number;
  tag: Tag;
  leads: Lead[];
}

export interface Personalizacao {
  id: string;
  nome: string;
  dominio: string;
  logo: string | null;
  corPrincipal: string;
  corSecundaria: string;
}

export interface CriarLeadDto {
  nome: string;
  email?: string;
  endereco?: string;
  whatsapp?: string;
}

export interface AtualizarLeadDto {
  nome?: string;
  email?: string;
  endereco?: string;
  whatsapp?: string;
}

export interface AtualizarPersonalizacaoDto {
  nome?: string;
  logo?: string;
  corPrincipal?: string;
  corSecundaria?: string;
}
