"use client";

import {
  ReactNode,
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";
import { useSession } from "next-auth/react";
import { personalizacaoApi, Personalizacao } from "@/lib/api";

interface ThemeContextType {
  organizacao: Personalizacao | null;
  loading: boolean;
  refetch: () => void;
}

const ThemeContext = createContext<ThemeContextType>({
  organizacao: null,
  loading: true,
  refetch: () => {},
});

export const useOrganizacao = () => useContext(ThemeContext);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const { status } = useSession();
  const [organizacao, setOrganizacao] = useState<Personalizacao | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchOrganizacao = async () => {
    if (status !== "authenticated") {
      setLoading(false);
      return;
    }

    try {
      const data = await personalizacaoApi.buscar();
      setOrganizacao(data);
    } catch (error) {
      console.error("Erro ao buscar personalização:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (status === "authenticated") {
      fetchOrganizacao();
    } else if (status === "unauthenticated") {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  // Injetar CSS variables
  useEffect(() => {
    if (organizacao) {
      document.documentElement.style.setProperty(
        "--cor-principal",
        organizacao.corPrincipal,
      );
      document.documentElement.style.setProperty(
        "--cor-secundaria",
        organizacao.corSecundaria,
      );
    }
  }, [organizacao]);

  return (
    <ThemeContext.Provider
      value={{ organizacao, loading, refetch: fetchOrganizacao }}
    >
      {children}
    </ThemeContext.Provider>
  );
}
