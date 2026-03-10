import { Link, useLocation } from "wouter";
import { useAuth, useLogout } from "@/hooks/use-auth";
import { useState, useEffect } from "react";
import {
  Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupContent,
  SidebarGroupLabel, SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem,
  SidebarProvider, SidebarTrigger, useSidebar,
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  LayoutDashboard, Heart, Plus, Settings, LogOut, ChevronDown, Shield,
  Users, Palette, BarChart3, CreditCard, Music, LayoutTemplate, Library,
  Tag, Sun, Moon, UserCheck, Globe,
} from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

const userNavItems = [
  { title: "Dashboard", url: "/dashboard", icon: LayoutDashboard },
  { title: "Undangan Saya", url: "/dashboard/invitations", icon: Heart },
  { title: "Tamu", url: "/dashboard/guests", icon: Users },
  { title: "Media Library", url: "/dashboard/media", icon: Library },
  { title: "Template Saya", url: "/dashboard/templates", icon: LayoutTemplate },
  { title: "Domain", url: "/dashboard/domain", icon: Globe },
  { title: "Berlangganan", url: "/dashboard/billing", icon: CreditCard },
];

const adminNavItems = [
  { title: "Overview", url: "/admin", icon: BarChart3 },
  { title: "Pengguna", url: "/admin/users", icon: Users },
  { title: "Semua Undangan", url: "/admin/invitations", icon: Heart },
  { title: "Theme Builder", url: "/admin/themes", icon: Palette },
  { title: "Pembayaran", url: "/admin/payments", icon: CreditCard },
  { title: "Kupon", url: "/admin/coupons", icon: Tag },
  { title: "Referral", url: "/admin/referrals", icon: Users },
  { title: "Domain", url: "/admin/domains", icon: Globe },
  { title: "Musik", url: "/admin/music", icon: Music },
  { title: "CMS Landing", url: "/admin/cms", icon: LayoutDashboard },
  { title: "Pengaturan", url: "/admin/settings", icon: Settings },
];

function AppSidebar({ isAdmin }: { isAdmin: boolean }) {
  const [location] = useLocation();
  const { user } = useAuth();
  const logout = useLogout();
  const navItems = isAdmin ? adminNavItems : userNavItems;

  return (
    <Sidebar>
      <SidebarHeader className="p-4 border-b border-sidebar-border">
        <Link href={isAdmin ? "/admin" : "/dashboard"}>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-md bg-primary flex items-center justify-center">
              <Heart className="w-4 h-4 text-primary-foreground" />
            </div>
            <div>
              <p className="font-semibold text-sm text-sidebar-foreground">WedSaas</p>
              <p className="text-xs text-muted-foreground">{isAdmin ? "Admin Panel" : "Dashboard"}</p>
            </div>
          </div>
        </Link>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>{isAdmin ? "Manajemen" : "Menu"}</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild data-active={location === item.url || (item.url !== "/" && item.url !== "/dashboard" && item.url !== "/admin" && location.startsWith(item.url))}>
                    <Link href={item.url}>
                      <item.icon className="w-4 h-4" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {!isAdmin && (
          <SidebarGroup>
            <SidebarGroupContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton asChild>
                    <Link href="/dashboard/invitations/new">
                      <Plus className="w-4 h-4" />
                      <span>Buat Undangan Baru</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        )}
      </SidebarContent>

      <SidebarFooter className="p-3 border-t border-sidebar-border">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="flex items-center gap-2 w-full p-2 rounded-md hover-elevate text-left">
              <Avatar className="h-7 w-7">
                <AvatarFallback className="text-xs bg-primary text-primary-foreground">
                  {user?.fullName?.[0] || user?.username?.[0]?.toUpperCase() || "U"}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate text-sidebar-foreground">{user?.fullName || user?.username}</p>
                <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
              </div>
              <ChevronDown className="w-3 h-3 text-muted-foreground flex-shrink-0" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            {user?.role === "admin" && (
              <>
                <DropdownMenuItem asChild>
                  <Link href="/admin">
                    <Shield className="w-4 h-4 mr-2" />
                    Admin Panel
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
              </>
            )}
            {user?.role !== "admin" && (
              <>
                <DropdownMenuItem asChild>
                  <Link href="/dashboard">
                    <LayoutDashboard className="w-4 h-4 mr-2" />
                    Dashboard
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
              </>
            )}
            <DropdownMenuItem onClick={() => logout.mutate()} className="text-destructive">
              <LogOut className="w-4 h-4 mr-2" />
              Keluar
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarFooter>
    </Sidebar>
  );
}

export function DashboardLayout({ children, isAdmin = false }: { children: React.ReactNode; isAdmin?: boolean }) {
  const style = {
    "--sidebar-width": "15rem",
    "--sidebar-width-icon": "3.5rem",
  };

  const [isDark, setIsDark] = useState(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("darkMode") === "true";
    }
    return false;
  });

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
    localStorage.setItem("darkMode", String(isDark));
  }, [isDark]);

  return (
    <SidebarProvider style={style as React.CSSProperties}>
      <div className="flex h-screen w-full bg-background">
        <AppSidebar isAdmin={isAdmin} />
        <div className="flex flex-col flex-1 min-w-0">
          <header className="flex items-center gap-2 px-4 h-12 border-b border-border flex-shrink-0 bg-background">
            <SidebarTrigger data-testid="button-sidebar-toggle" />
            <div className="flex-1" />
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => setIsDark(d => !d)}
                    data-testid="button-dark-mode-toggle"
                  >
                    {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                  </Button>
                </TooltipTrigger>
                <TooltipContent>{isDark ? "Mode Terang" : "Mode Gelap"}</TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </header>
          <main className="flex-1 overflow-auto">
            {children}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
