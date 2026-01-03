import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@components/ui/toaster";
import { TooltipProvider } from "@components/ui/tooltip";
import { useAuth } from "@hooks/use-auth";
import { Loader2 } from "lucide-react";

import AuthPage from "@pages/AuthPage";
import Lobby from "@pages/Lobby";
import Messages from "@pages/Messages";
import SuperArea from "@pages/SuperArea";
import Profile from "@pages/Profile";
import NotFound from "@pages/not-found";

function Router() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return <AuthPage />;
  }

  return (
    <Switch>
      <Route path="/" component={Lobby} />
      <Route path="/messages" component={Messages} />
      <Route path="/super-area" component={SuperArea} />
      <Route path="/profile" component={Profile} />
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
