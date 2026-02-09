"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  Tags,
  Kanban,
  MessageSquare,
  Settings,
  ChevronLeft,
  ChevronRight,
  LogOut,
  Menu,
} from "lucide-react";
import { signOut } from "next-auth/react";
import { cn } from "@/lib/utils";
import { useOrganizacao } from "@/components/providers/theme-provider";

const menuItems = [
  {
    title: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    title: "CRM",
    items: [
      { title: "Leads", href: "/dashboard/crm/leads", icon: Users },
      { title: "Tags", href: "/dashboard/crm/tags", icon: Tags },
      { title: "Kanban", href: "/dashboard/crm/kanban", icon: Kanban },
    ],
  },
  {
    title: "Automações",
    items: [
      {
        title: "WhatsApp",
        href: "/dashboard/automacoes/whatsapp",
        icon: MessageSquare,
      },
    ],
  },
  {
    title: "Configurações",
    items: [
      {
        title: "Personalização",
        href: "/dashboard/personalizacao",
        icon: Settings,
      },
    ],
  },
];

export function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();
  const { organizacao, loading } = useOrganizacao();

  const renderMenuItem = (item: (typeof menuItems)[0], index: number) => {
    if ("items" in item) {
      return (
        <div key={index} className="space-y-1">
          {!collapsed && (
            <p className="px-3 py-2 text-xs font-semibold text-zinc-400 uppercase tracking-wider">
              {item.title}
            </p>
          )}
          {item.items!.map((subItem, subIndex) => {
            const Icon = subItem.icon;
            const isActive = pathname === subItem.href;
            return (
              <Link
                key={subIndex}
                href={subItem.href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200",
                  "hover:bg-zinc-800/50",
                  isActive &&
                    "bg-gradient-to-r from-[var(--cor-principal,#3B82F6)]/20 to-transparent text-[var(--cor-principal,#3B82F6)] border-l-2 border-[var(--cor-principal,#3B82F6)]",
                  !isActive && "text-zinc-400 hover:text-zinc-100",
                )}
              >
                <Icon
                  className={cn("h-5 w-5 shrink-0", collapsed && "mx-auto")}
                />
                {!collapsed && (
                  <span className="text-sm font-medium">{subItem.title}</span>
                )}
              </Link>
            );
          })}
        </div>
      );
    }

    const Icon = item.icon;
    const isActive = pathname === item.href;
    return (
      <Link
        key={index}
        href={item.href}
        onClick={() => setMobileOpen(false)}
        className={cn(
          "flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200",
          "hover:bg-zinc-800/50",
          isActive &&
            "bg-gradient-to-r from-[var(--cor-principal,#3B82F6)]/20 to-transparent text-[var(--cor-principal,#3B82F6)] border-l-2 border-[var(--cor-principal,#3B82F6)]",
          !isActive && "text-zinc-400 hover:text-zinc-100",
        )}
      >
        <Icon className={cn("h-5 w-5 shrink-0", collapsed && "mx-auto")} />
        {!collapsed && (
          <span className="text-sm font-medium">{item.title}</span>
        )}
      </Link>
    );
  };

  const sidebarContent = (
    <>
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-6 border-b border-zinc-800">
        {loading ? (
          <div className="w-10 h-10 rounded-xl bg-zinc-800 animate-pulse" />
        ) : organizacao?.logo ? (
          <img
            src={organizacao.logo}
            alt={organizacao.nome}
            className="w-10 h-10 rounded-xl object-cover"
          />
        ) : (
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[var(--cor-principal,#3B82F6)] to-[var(--cor-secundaria,#10B981)] flex items-center justify-center shadow-lg">
            <span className="text-white font-bold text-lg">
              {organizacao?.nome?.charAt(0) || "S"}
            </span>
          </div>
        )}
        {!collapsed && (
          <div className="overflow-hidden">
            <h2 className="text-sm font-semibold text-white truncate">
              {organizacao?.nome || "SaaS Platform"}
            </h2>
            <p className="text-xs text-zinc-500 truncate">
              {organizacao?.dominio || "app.saas.com"}
            </p>
          </div>
        )}
      </div>

      {/* Menu Items */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {menuItems.map(renderMenuItem)}
      </nav>

      {/* Footer */}
      <div className="p-3 border-t border-zinc-800">
        <button
          onClick={() => signOut({ callbackUrl: "/login" })}
          className={cn(
            "flex items-center gap-3 w-full px-3 py-2.5 rounded-lg transition-all duration-200",
            "text-zinc-400 hover:text-red-400 hover:bg-red-500/10",
          )}
        >
          <LogOut className={cn("h-5 w-5 shrink-0", collapsed && "mx-auto")} />
          {!collapsed && <span className="text-sm font-medium">Sair</span>}
        </button>
      </div>
    </>
  );

  return (
    <>
      {/* Mobile Menu Button */}
      <button
        onClick={() => setMobileOpen(true)}
        className="fixed top-4 left-4 z-40 p-2 rounded-lg bg-zinc-900 text-zinc-400 hover:text-white lg:hidden"
      >
        <Menu className="h-6 w-6" />
      </button>

      {/* Mobile Overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-40 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Mobile Sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-64 bg-zinc-950 flex flex-col transition-transform duration-300 lg:hidden",
          mobileOpen ? "translate-x-0" : "-translate-x-full",
        )}
      >
        {sidebarContent}
      </aside>

      {/* Desktop Sidebar */}
      <aside
        className={cn(
          "hidden lg:flex fixed inset-y-0 left-0 z-30 flex-col bg-zinc-950 border-r border-zinc-800 transition-all duration-300",
          collapsed ? "w-16" : "w-64",
        )}
      >
        {sidebarContent}

        {/* Collapse Button */}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="absolute -right-3 top-20 p-1.5 rounded-full bg-zinc-800 border border-zinc-700 text-zinc-400 hover:text-white hover:bg-zinc-700 transition-colors"
        >
          {collapsed ? (
            <ChevronRight className="h-4 w-4" />
          ) : (
            <ChevronLeft className="h-4 w-4" />
          )}
        </button>
      </aside>
    </>
  );
}
