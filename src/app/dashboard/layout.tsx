"use client";

import { useSession } from "next-auth/react";
import { redirect } from "next/navigation";
import { Sidebar, Header } from "@/components/dashboard";
import { cn } from "@/lib/utils";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { status } = useSession();

  if (status === "unauthenticated") {
    redirect("/login");
  }

  return (
    <div className="min-h-screen bg-zinc-900">
      <Sidebar />

      {/* Main Content */}
      <div
        className={cn(
          "transition-all duration-300",
          "lg:ml-64", // Sidebar width on desktop
        )}
      >
        <Header />
        <main className="p-4 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
