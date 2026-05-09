import { Switch, Route, Redirect } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SolanaProvider } from "@/components/providers/SolanaProvider";
import { WalletSync } from "@/components/WalletSync";
import { WalletConnectModal } from "@/components/WalletConnectModal";
import AppPage from "@/pages/AppPage";
import TrendingPage from "@/pages/TrendingPage";
import WatchlistPage from "@/pages/WatchlistPage";
import PortfolioPage from "@/pages/PortfolioPage";
import AboutPage from "@/pages/AboutPage";
import ContactPage from "@/pages/ContactPage";
import PaperworksPage from "@/pages/PaperworksPage";
import NotFound from "@/pages/not-found";

const queryClient = new QueryClient();

function Router() {
  return (
    <Switch>
      <Route path="/">{() => <Redirect to="/app" />}</Route>
      <Route path="/app"        component={AppPage} />
      <Route path="/trending"   component={TrendingPage} />
      <Route path="/watchlist"  component={WatchlistPage} />
      <Route path="/portfolio"  component={PortfolioPage} />
      <Route path="/about"      component={AboutPage} />
      <Route path="/contact"    component={ContactPage} />
      <Route path="/paperworks" component={PaperworksPage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <SolanaProvider>
      <WalletSync />
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <Router />
          <Toaster />
          {/* Global wallet modal — triggered by ControlsBar / MenuPanel / any setWalletModalOpen(true) call */}
          <WalletConnectModal />
        </TooltipProvider>
      </QueryClientProvider>
    </SolanaProvider>
  );
}

export default App;
