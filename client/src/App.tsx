import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Home from "@/pages/home";
import Players from "@/pages/players";
import Groups from "@/pages/groups";
import Schedule from "@/pages/schedule";
import Attendance from "@/pages/attendance";
import Payments from "@/pages/payments";
import Profile from "@/pages/profile";
import PlayerProfile from "@/pages/player-profile";
import Navigation from "@/components/layout/navigation";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/players" component={Players} />
      <Route path="/groups" component={Groups} />
      <Route path="/schedule" component={Schedule} />
      <Route path="/attendance" component={Attendance} />
      <Route path="/payments" component={Payments} />
      <Route path="/profile" component={Profile} />
      <Route path="/players/:id" component={PlayerProfile} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <div className="min-h-screen bg-background">
          <Navigation />
          <main className="lg:ml-64">
            <Router />
          </main>
        </div>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
