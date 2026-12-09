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
import { Separator } from "@/components/ui/separator";

type NavItem = { title: string; url: string; icon: LucideIcon; exact?: boolean };

const mainItems: NavItem[] = [
  { title: "Dashboard", url: "/admin", icon: LayoutDashboard },
  { title: "Analytics", url: "/admin/analytics", icon: BarChart3 },
  { title: "Donations", url: "/admin/donations", icon: IndianRupee },
  { title: "Campaigners", url: "/admin/campaigners", icon: Megaphone },
];

const contentItems: NavItem[] = [
  { title: "Hero Banners", url: "/admin/banners", icon: GalleryHorizontal },
  { title: "Events", url: "/admin/events", icon: CalendarDays },
  { title: "Important Dates", url: "/admin/important-dates", icon: CalendarDays },
  { title: "Gallery", url: "/admin/gallery", icon: Image },
  { title: "Media Library", url: "/admin/media", icon: FolderOpen },
  { title: "Festivals", url: "/admin/festivals", icon: PartyPopper },
  { title: "Blogs", url: "/admin/blogs", icon: PenSquare }, // <-- NEW
  { title: "Pending Deletions", url: "/admin/blogs/deletion-requests", icon: Trash2 },
  { title: "Bhajans", url: "/admin/bhajans", icon: Music2 },
  { title: "Content", url: "/admin/content", icon: FileText },
];

// The marketing role's menu: the UTM Builder and the website-content pages it may edit.
const marketingItems: NavItem[] = [
  { title: "UTM Links", url: "/admin/marketing", icon: Link2 },
  { title: "Hero Banners", url: "/admin/banners", icon: GalleryHorizontal },
  { title: "Events", url: "/admin/events", icon: CalendarDays },
  { title: "Important Dates", url: "/admin/important-dates", icon: CalendarDays },
  { title: "Gallery", url: "/admin/gallery", icon: Image },
  { title: "Media Library", url: "/admin/media", icon: FolderOpen },
  { title: "Blogs", url: "/admin/blogs", icon: PenSquare },
];

// Products is `exact` because /admin/shop is also the prefix of the Orders and
// Settings routes — without it all three rows would light up at once.
const shopItems: NavItem[] = [
  { title: "Products", url: "/admin/shop", icon: ShoppingBag, exact: true },
  { title: "Orders", url: "/admin/shop/orders", icon: Package },
  { title: "Shop Settings", url: "/admin/shop/settings", icon: Settings2 },
];

const systemItems: NavItem[] = [
  { title: "Messages", url: "/admin/messages", icon: MessageSquare },
  { title: "Notifications", url: "/admin/notifications", icon: Bell },
  { title: "Devotees", url: "/admin/devotees", icon: Users },
  { title: "Preacher Dashboard", url: "/admin/preacher", icon: BookOpen },
  { title: "Volunteers", url: "/admin/volunteers", icon: HandHeart },
  { title: "Volunteer Sign-ups", url: "/admin/volunteer-signups", icon: UserCheck },
  { title: "Gita Course", url: "/admin/gita-course", icon: BookOpen },
  { title: "Programs", url: "/admin/programs", icon: GraduationCap },
  { title: "Preachers", url: "/admin/preachers", icon: UserCheck },
  { title: "Settings", url: "/admin/settings", icon: Settings },
];

const AdminSidebar = () => {
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  const { user, logout } = useAuth();
  const pathname = usePathname();

  const isActive = (url: string, exact?: boolean) =>
    url === "/admin" || exact ? pathname === url : pathname.startsWith(url);

  const renderGroup = (label: string, items: NavItem[]) => (
    <SidebarGroup>
      <SidebarGroupLabel className="text-[10px] uppercase tracking-[0.15em] text-muted-foreground/60 font-semibold mb-1">
        {label}
      </SidebarGroupLabel>
      <SidebarGroupContent>
        <SidebarMenu>
          {items.map((item) => {
            const active = isActive(item.url, item.exact);
            return (
              <SidebarMenuItem key={item.title}>
                <SidebarMenuButton asChild>
                  <Link
                    href={item.url}
                    className={`group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-all duration-200 hover:bg-primary/8 ${
                      active
                        ? "bg-primary/12 text-primary font-semibold shadow-sm"
                        : "text-foreground/80"
                    }`}
                  >
                    <item.icon className="h-4 w-4 shrink-0" />
                    {!collapsed && <span className="flex-1">{item.title}</span>}
                    {!collapsed && active && <ChevronRight className="h-3 w-3 opacity-70" />}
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
    <Sidebar collapsible="icon" className="border-r bg-card">
      <SidebarContent className="px-2 pt-4 pb-2">
        {!collapsed && (
          <div className="px-3 mb-4 flex items-center gap-2">
            <div className="w-9 h-9 rounded-md bg-primary/10 flex items-center justify-center">
              <NextImage
                src="/assets/logo.png"
                alt="HKM"
                width={28}
                height={28}
                className="rounded"
                onError={(e: any) => {
                  e.target.style.display = "none";
                }}
              />
            </div>
            <div className="leading-tight">
              <div className="text-sm font-bold">HKM Vizag</div>
              <div className="text-[10px] text-muted-foreground">Admin Panel</div>
            </div>
          </div>
        )}
        {user?.role === "blogs_admin" ? (
          renderGroup("Blogs", [{ title: "Blogs", url: "/admin/blogs", icon: PenSquare }])
        ) : user?.role === "devotee" ? (
          renderGroup("Programs", [{ title: "Programs", url: "/admin/programs", icon: GraduationCap }])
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
            <Separator className="my-2" />
            {renderGroup("Content", contentItems)}
            <Separator className="my-2" />
            {renderGroup("Shop", shopItems)}
            <Separator className="my-2" />
            {renderGroup("System", systemItems)}
          </>
        )}
      </SidebarContent>

      <SidebarFooter className="border-t p-2">
        {!collapsed && user && (
          <div className="px-2 py-2 mb-1">
            <div className="text-xs font-semibold truncate">{user.email}</div>
            <div className="text-[10px] text-muted-foreground">Admin</div>
          </div>
        )}
        <Button
          variant="ghost"
          size="sm"
          className="w-full justify-start text-xs"
          onClick={logout}
        >
          <LogOut className="h-3.5 w-3.5 mr-2" />
          {!collapsed && "Sign Out"}
        </Button>
      </SidebarFooter>
    </Sidebar>
  );
};

export default AdminSidebar;
