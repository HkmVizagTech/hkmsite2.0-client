"use client";

import { ReactNode, useEffect } from "react";
import Image from "next/image";
import ISKLogo from "@/assets/ISKCONGambheeramLogo.jpeg";
import { usePathname, useRouter } from "next/navigation";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import AdminSidebar, { ALL_NAV_ITEMS, ROLE_LABEL, initialsOf } from "@/components/admin/AdminSidebar";
import { useAuth } from "@/contexts/AuthContext";
import { AdminLoaderProvider, useAdminLoader } from "@/contexts/AdminLoaderContext";

const InnerAdmin = ({ children }: { children: ReactNode }) => {
  const { isAuthenticated, user } = useAuth();
  const router = useRouter();
  const pathname = usePathname() || "";
  const { isLoading, message } = useAdminLoader();

  // Admin theme (globals.css, "body.admin-ui"). Set on <body> so dialogs,
  // menus and toasts, which render outside this tree, get it too.
  useEffect(() => {
    document.body.classList.add("admin-ui");
    return () => document.body.classList.remove("admin-ui");
  }, []);

  // Header title: the menu item this page belongs to (longest matching link).
  const pageTitle =
    [...ALL_NAV_ITEMS, { title: "Marketing", url: "/admin/marketing" }, { title: "Register Staff", url: "/admin/register" }, { title: "Change Password", url: "/admin/change-password" }]
      .filter((i) => (i.url === "/admin" ? pathname === "/admin" : pathname === i.url || pathname.startsWith(`${i.url}/`)))
      .sort((a, b) => b.url.length - a.url.length)[0]?.title || "Admin";

  useEffect(() => {
    if (!isAuthenticated) {
      router.push("/admin/login");
    }
  }, [isAuthenticated, router]);

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-muted/30">
        <div className="text-center">
          <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-muted-foreground">Redirecting to login...</p>
        </div>
      </div>
    );
  }

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-[#F5F6F8]">
        <AdminSidebar />
        <div className="flex-1 flex flex-col min-w-0">
          <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center gap-3 border-b border-[#E4E7EC] bg-white px-4">
            <SidebarTrigger className="rounded-md text-[#667085] hover:bg-[#F2F4F7] hover:text-[#101828]" />
            <h1 className="flex-1 truncate text-[16px] font-semibold tracking-tight text-[#101828]">{pageTitle}</h1>
            {user && (
              <div className="flex items-center gap-2.5">
                <div className="hidden text-right leading-tight sm:block">
                  <div className="text-[13px] font-semibold text-[#101828]">{user.name || user.email}</div>
                  <div className="text-[11px] text-[#667085]">{ROLE_LABEL[user.role] || user.role}</div>
                </div>
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#E0E7FF] text-[12px] font-semibold text-[#3730A3]">
                  {initialsOf(user.name, user.email)}
                </div>
              </div>
            )}
          </header>
          <main className="mx-auto w-full max-w-[1400px] flex-1 overflow-auto p-4 sm:p-6">
            {children}
          </main>
        </div>
      </div>
      {isLoading && (
        <div className="fixed inset-0 z-[900] flex items-center justify-center bg-[#101828]/40">
          <div className="flex flex-col items-center gap-3 rounded-2xl border border-[#E4E7EC] bg-white p-6 shadow-xl">
            <div className="w-16 h-16 rounded-full overflow-hidden flex items-center justify-center animate-spin">
              <Image src={typeof ISKLogo === 'string' ? ISKLogo : ISKLogo.src} alt="loading" width={64} height={64} className="w-full h-full object-cover" />
            </div>
            <p className="text-foreground font-medium">{message || "Processing..."}</p>
          </div>
        </div>
      )}
    </SidebarProvider>
  );
};

const AdminLayout = ({ children }: { children: ReactNode }) => {
  return (
    <AdminLoaderProvider>
      <InnerAdmin>{children}</InnerAdmin>
    </AdminLoaderProvider>
  );
};

export default AdminLayout;
