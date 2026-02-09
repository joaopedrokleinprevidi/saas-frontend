"use client";

import { Bell, Search, User } from "lucide-react";
import { useSession } from "next-auth/react";
import { useOrganizacao } from "@/components/providers/theme-provider";

interface HeaderProps {
  title?: string;
}

export function Header({ title }: HeaderProps) {
  const { data: session } = useSession();
  const { organizacao } = useOrganizacao();

  return (
    <header className="sticky top-0 z-20 h-16 bg-zinc-950/80 backdrop-blur-xl border-b border-zinc-800 px-4 lg:px-8">
      <div className="h-full flex items-center justify-between gap-4">
        {/* Title */}
        <div className="flex-1 min-w-0 pl-12 lg:pl-0">
          <h1 className="text-lg font-semibold text-white truncate">
            {title || "Dashboard"}
          </h1>
        </div>

        {/* Search */}
        <div className="hidden md:flex items-center gap-2 px-4 py-2 rounded-lg bg-zinc-900 border border-zinc-800 focus-within:border-zinc-700 transition-colors">
          <Search className="h-4 w-4 text-zinc-500" />
          <input
            type="text"
            placeholder="Buscar..."
            className="bg-transparent text-sm text-white placeholder:text-zinc-500 focus:outline-none w-48"
          />
        </div>

        {/* Actions */}
        <div className="flex items-center gap-3">
          {/* Notifications */}
          <button className="relative p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors">
            <Bell className="h-5 w-5" />
            <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-[var(--cor-principal,#3B82F6)]" />
          </button>

          {/* User */}
          <div className="flex items-center gap-3 pl-3 border-l border-zinc-800">
            <div className="hidden sm:block text-right">
              <p className="text-sm font-medium text-white truncate max-w-32">
                {session?.user?.name || "Usuário"}
              </p>
              <p className="text-xs text-zinc-500 truncate max-w-32">
                {organizacao?.nome}
              </p>
            </div>
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-[var(--cor-principal,#3B82F6)] to-[var(--cor-secundaria,#10B981)] flex items-center justify-center">
              <User className="h-5 w-5 text-white" />
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
