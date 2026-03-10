import { Switch, Route, Redirect } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/use-auth";
import NotFound from "@/pages/not-found";
import Landing from "@/pages/landing";
import Login from "@/pages/login";
import Register from "@/pages/register";
import Dashboard from "@/pages/dashboard";
import InvitationEditor from "@/pages/invitation-editor";
import PublicInvitation from "@/pages/public-invitation";
import AdminDashboard from "@/pages/admin-dashboard";
import AdminUsers from "@/pages/admin-users";
import AdminInvitations from "@/pages/admin-invitations";
import AdminThemes from "@/pages/admin-themes";
import AdminThemeBuilder from "@/pages/admin-theme-builder";
import AdminSettings from "@/pages/admin-settings";
import ThemesListing from "@/pages/themes-listing";
import ThemeDetail from "@/pages/theme-detail";
import ThemePreview from "@/pages/theme-preview";
import DashboardBilling from "@/pages/dashboard-billing";
import DashboardPlanner from "@/pages/dashboard-planner";
import DashboardAnalytics from "@/pages/dashboard-analytics";
import AdminPayments from "@/pages/admin-payments";
import AdminMusic from "@/pages/admin-music";
import VendorsListing from "@/pages/vendors-listing";
import VendorDetail from "@/pages/vendor-detail";
import GuestCheckin from "@/pages/guest-checkin";

function ProtectedRoute({ component: Component, adminOnly = false }: { component: React.ComponentType; adminOnly?: boolean }) {
  const { user, isLoading } = useAuth();
  if (isLoading) return <div className="min-h-screen flex items-center justify-center"><div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" /></div>;
  if (!user) return <Redirect to="/login" />;
  if (adminOnly && user.role !== "admin") return <Redirect to="/dashboard" />;
  return <Component />;
}

function PublicOnlyRoute({ component: Component }: { component: React.ComponentType }) {
  const { user, isLoading } = useAuth();
  if (isLoading) return null;
  if (user) return <Redirect to={user.role === "admin" ? "/admin" : "/dashboard"} />;
  return <Component />;
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={Landing} />
      <Route path="/login"><PublicOnlyRoute component={Login} /></Route>
      <Route path="/register"><PublicOnlyRoute component={Register} /></Route>

      {/* Public invitation — both /invite/ (legacy) and /invitation/ (new) */}
      <Route path="/invite/:slug" component={PublicInvitation} />
      <Route path="/invitation/:slug" component={PublicInvitation} />

      {/* Public themes */}
      <Route path="/themes" component={ThemesListing} />
      <Route path="/themes/:slug/preview" component={ThemePreview} />
      <Route path="/themes/:slug" component={ThemeDetail} />

      {/* Public vendor marketplace */}
      <Route path="/vendors" component={VendorsListing} />
      <Route path="/vendors/:slug" component={VendorDetail} />

      {/* Public QR check-in */}
      <Route path="/checkin/:invitationId/:rsvpId" component={GuestCheckin} />
      <Route path="/checkin/:invitationId" component={GuestCheckin} />

      {/* Dashboard */}
      <Route path="/dashboard"><ProtectedRoute component={Dashboard} /></Route>
      <Route path="/dashboard/invitations"><ProtectedRoute component={Dashboard} /></Route>
      <Route path="/dashboard/invitations/new"><ProtectedRoute component={InvitationEditor} /></Route>
      <Route path="/dashboard/invitations/:id/edit"><ProtectedRoute component={InvitationEditor} /></Route>
      <Route path="/dashboard/billing"><ProtectedRoute component={DashboardBilling} /></Route>
      <Route path="/dashboard/planner"><ProtectedRoute component={DashboardPlanner} /></Route>
      <Route path="/dashboard/analytics"><ProtectedRoute component={DashboardAnalytics} /></Route>

      {/* Admin */}
      <Route path="/admin"><ProtectedRoute component={AdminDashboard} adminOnly /></Route>
      <Route path="/admin/users"><ProtectedRoute component={AdminUsers} adminOnly /></Route>
      <Route path="/admin/invitations"><ProtectedRoute component={AdminInvitations} adminOnly /></Route>
      <Route path="/admin/themes"><ProtectedRoute component={AdminThemes} adminOnly /></Route>
      <Route path="/admin/themes/new"><ProtectedRoute component={AdminThemeBuilder} adminOnly /></Route>
      <Route path="/admin/themes/:id"><ProtectedRoute component={AdminThemeBuilder} adminOnly /></Route>
      <Route path="/admin/settings"><ProtectedRoute component={AdminSettings} adminOnly /></Route>
      <Route path="/admin/payments"><ProtectedRoute component={AdminPayments} adminOnly /></Route>
      <Route path="/admin/music"><ProtectedRoute component={AdminMusic} adminOnly /></Route>

      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
