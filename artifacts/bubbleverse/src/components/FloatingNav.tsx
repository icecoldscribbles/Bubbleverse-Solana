import { useState, useEffect, useRef } from "react";
import { Search, Wallet } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export function FloatingNav() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ease-out py-4 px-6 md:px-12 flex items-center justify-between ${
        scrolled ? "bg-background/40 backdrop-blur-xl border-b border-white/5" : "bg-transparent"
      }`}
    >
      <div className="flex items-center gap-8">
        <h1 className="text-xl font-bold tracking-tighter text-white">
          BUBBLEVERSE
        </h1>
        <div className="hidden md:flex relative group">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
          </div>
          <Input
            className="w-[300px] bg-white/5 border-white/10 text-white placeholder:text-muted-foreground pl-10 focus-visible:ring-1 focus-visible:ring-primary focus-visible:border-white/20 transition-all rounded-full h-10"
            placeholder="Search collections, creators, items..."
            data-testid="input-search"
          />
        </div>
      </div>

      <div className="flex items-center gap-4">
        <Button
          variant="outline"
          className="rounded-full bg-white/5 border-white/10 hover:bg-white/10 hover:text-white transition-all hidden md:flex"
          data-testid="button-explore"
        >
          Explore
        </Button>
        <Button
          className="rounded-full bg-primary hover:bg-primary/90 text-primary-foreground font-medium px-6 shadow-[0_0_20px_rgba(168,85,247,0.4)] transition-all hover:shadow-[0_0_30px_rgba(168,85,247,0.6)]"
          data-testid="button-connect-wallet"
        >
          <Wallet className="h-4 w-4 mr-2" />
          Connect
        </Button>
      </div>
    </nav>
  );
}
