import { Button } from "@/components/ui/button";
import { Toaster } from "@/components/ui/sonner";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { LogIn, LogOut, Settings, ShieldCheck } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";

import { BottomNav, type Tab } from "./components/BottomNav";
import { Health } from "./pages/Health";
import { Home } from "./pages/Home";
import { Opportunities } from "./pages/Opportunities";
import { QA } from "./pages/QA";

import { UserRole } from "./backend.d";
import { useInternetIdentity } from "./hooks/useInternetIdentity";
import { useInitialize, useUserRole } from "./hooks/useQueries";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 30_000,
    },
  },
});

function AppInner() {
  const [activeTab, setActiveTab] = useState<Tab>("home");

  const { login, clear, loginStatus, identity, isInitializing } =
    useInternetIdentity();
  const isLoggedIn = loginStatus === "success" && !!identity;

  const { data: userRole } = useUserRole();
  const isAdmin =
    isLoggedIn &&
    (userRole === UserRole.admin || (userRole as string) === "peer_educator");

  const initMutation = useInitialize();
  const [didInit, setDidInit] = useState(false);

  useEffect(() => {
    if (didInit || initMutation.isPending) return;
    setDidInit(true);
    initMutation.mutate();
  }, [didInit, initMutation]);

  const handleLogin = async () => {
    try {
      await login();
    } catch {
      // silently ignore
    }
  };

  const handleLogout = () => {
    clear();
    queryClient.invalidateQueries();
  };

  if (isInitializing) {
    return (
      <div className="flex items-center justify-center h-screen bg-background">
        <div className="flex flex-col items-center gap-4">
          <div className="w-14 h-14 rounded-full bg-primary/20 flex items-center justify-center animate-pulse">
            <span className="text-2xl">🌍</span>
          </div>
          <p className="font-display font-bold text-foreground text-lg">
            YouthLink Africa
          </p>
          <p className="text-muted-foreground text-sm">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background max-w-lg mx-auto relative">
      {/* Top Header */}
      <header className="sticky top-0 z-20 bg-card/95 backdrop-blur-sm border-b border-border/40 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center">
            <span className="text-base">🌍</span>
          </div>
          <span className="font-display font-bold text-foreground text-base">
            YouthLink Africa
          </span>
        </div>
        <div className="flex items-center gap-2">
          {isAdmin && (
            <div className="flex items-center gap-1 bg-primary/10 rounded-full px-2 py-1">
              <ShieldCheck className="w-3.5 h-3.5 text-primary" />
              <span className="text-xs font-semibold text-primary">Admin</span>
            </div>
          )}
          {isLoggedIn ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleLogout}
              className="text-xs text-muted-foreground"
              data-ocid="auth.button"
            >
              <LogOut className="w-3.5 h-3.5 mr-1" />
              Sign out
            </Button>
          ) : (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleLogin}
              disabled={loginStatus === "logging-in"}
              className="text-xs"
              data-ocid="auth.button"
            >
              {loginStatus === "logging-in" ? (
                <Settings className="w-3.5 h-3.5 mr-1 animate-spin" />
              ) : (
                <LogIn className="w-3.5 h-3.5 mr-1" />
              )}
              Admin Login
            </Button>
          )}
        </div>
      </header>

      {/* Page Content */}
      <main className="overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
          >
            {activeTab === "home" && <Home onTabChange={setActiveTab} />}
            {activeTab === "opportunities" && (
              <Opportunities isAdmin={isAdmin} />
            )}
            {activeTab === "health" && <Health isAdmin={isAdmin} />}
            {activeTab === "qa" && <QA isAdmin={isAdmin} />}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Bottom Navigation */}
      <BottomNav activeTab={activeTab} onTabChange={setActiveTab} />

      <Toaster position="top-center" richColors />
    </div>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AppInner />
    </QueryClientProvider>
  );
}
