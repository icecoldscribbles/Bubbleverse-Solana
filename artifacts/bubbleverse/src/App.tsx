import { Switch, Route, Redirect } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NftsPage from "@/pages/NftsPage";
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
      <Route path="/"           component={NftsPage} />
      {/* Legacy routes from the old multi-market build now collapse to the
          single NFT-only home. */}
      <Route path="/nfts">{() => <Redirect to="/" />}</Route>
      <Route path="/meme-coins">{() => <Redirect to="/" />}</Route>
      <Route path="/app">{() => <Redirect to="/" />}</Route>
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
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Router />
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
