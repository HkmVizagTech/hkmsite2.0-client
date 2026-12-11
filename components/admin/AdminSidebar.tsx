"use client";

import {
  LayoutDashboard,
  CalendarDays,
  Image,
  FileText,
  Users,
  Settings,
  LogOut,
  BarChart3,
  Bell,
  IndianRupee,
  ChevronRight,
  PenSquare, // <-- NEW
  Music2,
  MessageSquare,
  GalleryHorizontal,
  Megaphone,
  PartyPopper,
  FolderOpen,
  Trash2,
  HandHeart,
  BookOpen,
  UserCheck,
  ShoppingBag,
  Package,
  Settings2,
  Link2,
  type LucideIcon, GraduationCap
} from "lucide-react";
import NextImage from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarFooter,
  useSidebar,
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";

// Each item gets an iOS Settings-style coloured icon tile.
type NavItem = { title: string; url: string; icon: LucideIcon; color: string; exact?: boolean };

const mainItems: NavItem[] = [
  { title: "Dashboard", url: "/admin", icon: LayoutDashboard, color: "#007AFF" },
  { title: "Analytics", url: "/admin/analytics", icon: BarChart3, color: "#5856D6" },
  { title: "Donations", url: "/admin/donations", icon: IndianRupee, color: "#34C759" },
  { title: "Marketing", url: "/admin/marketing", icon: Link2, color: "#FF2D55" },
  { title: "Campaigners", url: "/admin/campaigners", icon: Megaphone, color: "#FF9500" },
];

const contentItems: NavItem[] = [
  { title: "Hero Banners", url: "/admin/banners", icon: GalleryHorizontal, color: "#FF9500" },
  { title: "Events", url: "/admin/events", icon: CalendarDays, color: "#FF3B30" },
  { title: "Important Dates", url: "/admin/important-dates", icon: CalendarDays, color: "#FF2D55" },
  { title: "Gallery", url: "/admin/gallery", icon: Image, color: "#32ADE6" },
  { title: "Media Library", url: "/admin/media", icon: FolderOpen, color: "#007AFF" },
  { title: "Festivals", url: "/admin/festivals", icon: PartyPopper, color: "#AF52DE" },
  { title: "Blogs", url: "/admin/blogs", icon: PenSquare, color: "#FF9F0A", exact: true },
  { title: "Pending Deletions", url: "/admin/blogs/deletion-requests", icon: Trash2, color: "#8E8E93" },
  { title: "Bhajans", url: "/admin/bhajans", icon: Music2, color: "#FF375F" },
  { title: "Content", url: "/admin/content", icon: FileText, color: "#5AC8FA" },
];

// Products is `exact` because /admin/shop is also the prefix of the Orders and
// Settings routes — without it all three rows would light up at once.
const shopItems: NavItem[] = [
  { title: "Products", url: "/admin/shop", icon: ShoppingBag, color: "#34C759", exact: true },
  { title: "Orders", url: "/admin/shop/orders", icon: Package, color: "#A2845E" },
  { title: "Shop Settings", url: "/admin/shop/settings", icon: Settings2, color: "#8E8E93" },
];

const systemItems: NavItem[] = [
  { title: "Messages", url: "/admin/messages", icon: MessageSquare, color: "#34C759" },
  { title: "Notifications", url: "/admin/notifications", icon: Bell, color: "#FF3B30" },
  { title: "Donors", url: "/admin/devotees", icon: Users, color: "#007AFF" },
  { title: "Volunteers", url: "/admin/volunteers", icon: HandHeart, color: "#FF2D55" },
  { title: "Volunteer Sign-ups", url: "/admin/volunteer-signups", icon: UserCheck, color: "#30B0C7" },
  { title: "Gita Course", url: "/admin/gita-course", icon: BookOpen, color: "#AF52DE" },
  { title: "Programs", url: "/admin/programs", icon: GraduationCap, color: "#5856D6" },
  { title: "Preachers", url: "/admin/preachers", icon: UserCheck, color: "#FF9F0A" },
  { title: "Settings", url: "/admin/settings", icon: Settings, color: "#8E8E93" },
];

// The marketing role's menu: its Marketing page (UTM links and analytics) and the website-content pages it may edit.
const marketingItems: NavItem[] = [
  { title: "Marketing", url: "/admin/marketing", icon: Link2, color: "#FF2D55" },
  { title: "Hero Banners", url: "/admin/banners", icon: GalleryHorizontal, color: "#FF9500" },
  { title: "Events", url: "/admin/events", icon: CalendarDays, color: "#FF3B30" },
  { title: "Important Dates", url: "/admin/important-dates", icon: CalendarDays, color: "#FF2D55" },
  { title: "Gallery", url: "/admin/gallery", icon: Image, color: "#32ADE6" },
  { title: "Media Library", url: "/admin/media", icon: FolderOpen, color: "#007AFF" },
  { title: "Blogs", url: "/admin/blogs", icon: PenSquare, color: "#FF9F0A" },
];

export const ROLE_LABEL: Record<string, string> = {
  admin: "Administrator",
  marketing: "Digital Marketing",
  blogs_admin: "Blog Manager",
  shop_admin: "Shop Manager",
  devotee: "Devotee",
  donations_admin: "Donations Admin",
  preacher: "Preacher",
};

export const initialsOf = (name?: string, email?: string) => {
  const src = (name || email || "?").trim();
  const parts = src.split(/[\s@._-]+/).filter(Boolean);
  return ((parts[0]?.[0] || "?") + (parts.length > 1 && name ? parts[1][0] : "")).toUpperCase();
};

/** Every menu item, for the page title in the header. */
export const ALL_NAV_ITEMS: NavItem[] = [...mainItems, ...contentItems, ...shopItems, ...systemItems];

const AdminSidebar = () => {
  const { state, isMobile, setOpenMobile } = useSidebar();
  const collapsed = state === "collapsed" && !isMobile;
  const { user, logout } = useAuth();
  const pathname = usePathname();

  const isActive = (url: string, exact?: boolean) =>
    url === "/admin" || exact ? pathname === url : pathname.startsWith(url);

  const renderGroup = (label: string, items: NavItem[]) => (
    <SidebarGroup className="px-0 py-1">
      {!collapsed && (
        <SidebarGroupLabel className="h-7 px-3 text-[11px] font-semibold uppercase tracking-[0.06em] text-[#8E8E93]">
          {label}
        </SidebarGroupLabel>
      )}
      <SidebarGroupContent>
        <SidebarMenu className="gap-0.5">
          {items.map((item) => {
            const active = isActive(item.url, item.exact);
            return (
              <SidebarMenuItem key={item.title}>
                <SidebarMenuButton asChild tooltip={item.title}>
                  <Link
                    href={item.url}
                    onClick={() => isMobile && setOpenMobile(false)}
                    className={`flex h-auto items-center gap-3 rounded-[10px] px-2 py-1.5 text-[14px] transition-colors group-data-[collapsible=icon]:!p-0 group-data-[collapsible=icon]:justify-center ${
                      active
                        ? collapsed
                          ? "!bg-transparent hover:!bg-transparent font-semibold"
                          : "!bg-[#007AFF] !text-white font-semibold"
                        : "text-[#1C1C1E] hover:!bg-black/[0.05]"
                    }`}
                  >
                    <span
                      className="flex h-[26px] w-[26px] shrink-0 items-center justify-center rounded-[7px] shadow-[inset_0_0_0_0.5px_rgba(0,0,0,0.08)]"
                      style={{
                        background: active && !collapsed ? "rgba(255,255,255,0.22)" : item.color,
                        // Collapsed sidebar: keep the coloured tile and ring it, instead of a blue pill with a pale square inside.
                        boxShadow: active && collapsed ? "inset 0 0 0 1.5px #fff, 0 0 0 2px #007AFF" : undefined,
                      }}
                    >
                      <item.icon className="h-[15px] w-[15px] text-white" strokeWidth={2.2} />
                    </span>
                    {!collapsed && <span className="flex-1 truncate">{item.title}</span>}
                    {!collapsed && !active && <ChevronRight className="h-3.5 w-3.5 text-[#C7C7CC]" />}
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            );
          })}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );

  return (
    <Sidebar collapsible="icon" className="border-r border-black/[0.06]">
      <SidebarContent className="gap-1 bg-[#F7F7FA]/95 px-2 pb-2 pt-4 backdrop-blur-xl">
        {!collapsed && (
          <div className="mb-3 flex items-center gap-2.5 px-2">
            <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-[11px] bg-white shadow-[0_1px_3px_rgba(0,0,0,0.12)]">
              <NextImage
                src="/assets/logo.png"
                alt="HKM"
                width={30}
                height={30}
                className="rounded"
                onError={(e: any) => {
                  e.target.style.display = "none";
                }}
              />
            </div>
            <div className="leading-tight">
              <div className="text-[15px] font-semibold tracking-tight text-[#1C1C1E]">HKM Vizag</div>
              <div className="text-[11px] text-[#8E8E93]">Admin Panel</div>
            </div>
          </div>
        )}
        {user?.role === "blogs_admin" ? (
          renderGroup("Blogs", [{ title: "Blogs", url: "/admin/blogs", icon: PenSquare, color: "#FF9F0A" }])
        ) : user?.role === "devotee" ? (
          renderGroup("Programs", [{ title: "Programs", url: "/admin/programs", icon: GraduationCap, color: "#5856D6" }])
        ) : user?.role === "marketing" ? (
          renderGroup("Marketing", marketingItems)
        ) : user?.role === "shop_admin" ? (
          // Same reasoning as blogs_admin above: the layout bounces this role
          // out of every other /admin route, so showing the full menu would be
          // a list of links that only lead to the "no access" screen.
          renderGroup("Shop", shopItems)
        ) : (
          <>
            {renderGroup("Overview", mainItems)}
            {renderGroup("Content", contentItems)}
            {renderGroup("Shop", shopItems)}
            {renderGroup("System", systemItems)}
          </>
        )}
      </SidebarContent>

      <SidebarFooter className="border-t border-black/[0.06] bg-[#F7F7FA]/95 p-2">
        {!collapsed && user && (
          <div className="mb-1 flex items-center gap-2.5 rounded-[12px] bg-white px-2.5 py-2 shadow-[0_1px_2px_rgba(0,0,0,0.06)]">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-b from-[#8E8E93] to-[#636366] text-[13px] font-semibold text-white">
              {initialsOf(user.name, user.email)}
            </div>
            <div className="min-w-0">
              <div className="truncate text-[13px] font-semibold text-[#1C1C1E]">{user.name || user.email}</div>
              <div className="truncate text-[11px] text-[#8E8E93]">{ROLE_LABEL[user.role] || user.role}</div>
            </div>
          </div>
        )}
        <Button
          variant="ghost"
          size="sm"
          className="w-full justify-start rounded-[10px] text-[13px] font-medium text-[#FF3B30] hover:bg-[#FF3B30]/10 hover:text-[#FF3B30]"
          onClick={logout}
        >
          <LogOut className="mr-2 h-4 w-4" />
          {!collapsed && "Sign Out"}
        </Button>
      </SidebarFooter>
    </Sidebar>
  );
};

export default AdminSidebar;
