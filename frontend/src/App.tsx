import { Switch, Route, Router as WouterRouter, useLocation } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Layout } from "@/components/layout";
import Dashboard from "@/pages/dashboard";
import RepairsList from "@/pages/repairs-list";
import RepairNew from "@/pages/repair-new";
import RepairDetail from "@/pages/repair-detail";
import IncomeSummary from "@/pages/income-summary";
import TrackPage from "@/pages/track";
import LoginPage from "@/pages/login";
import SettingsPage from "@/pages/settings";
import { useState, useEffect } from "react";

const queryClient = new QueryClient();

function AppRouter() {
  const [location] = useLocation();
  const [authState, setAuthState] = useState<"loading" | "logged-in" | "logged-out">("loading");

  const isPublicTrack = location === "/track";

  // Check auth on mount (skip for public pages)
  useEffect(() => {
    if (isPublicTrack) {
      setAuthState("logged-in"); // Don't gate public page
      return;
    }
    fetch("/api/auth/me", { credentials: "include" })
      .then((r) => {
        setAuthState(r.ok ? "logged-in" : "logged-out");
      })
      .catch(() => setAuthState("logged-out"));
  }, [isPublicTrack]);

  // Public track page — no auth needed
  if (isPublicTrack) {
    return (
      <Switch>
        <Route path="/track" component={TrackPage} />
      </Switch>
    );
  }

  // Still checking auth
  if (authState === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <span className="w-8 h-8 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  // Not logged in — show login page
  if (authState === "logged-out") {
    return <LoginPage onLogin={() => setAuthState("logged-in")} />;
  }

  // Logged in — show management app
  return (
    <Layout onLogout={() => setAuthState("logged-out")}>
      <Switch>
        <Route path="/" component={Dashboard} />
        <Route path="/repairs" component={RepairsList} />
        <Route path="/repairs/new" component={RepairNew} />
        <Route path="/repairs/:id" component={RepairDetail} />
        <Route path="/income" component={IncomeSummary} />
        <Route path="/settings" component={SettingsPage} />
        <Route>
          <div className="flex flex-col items-center justify-center min-h-[50vh]">
            <h1 className="text-2xl font-bold">404 - ไม่พบหน้า</h1>
            <p className="text-muted-foreground">ไม่พบหน้าที่คุณกำลังค้นหา</p>
          </div>
        </Route>
      </Switch>
    </Layout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <AppRouter />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
