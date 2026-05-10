import { FC, ReactNode, useState, useEffect } from "react";
import { ConnectionProvider, WalletProvider } from "@solana/wallet-adapter-react";
import { WalletAdapterNetwork } from "@solana/wallet-adapter-base";
import { clusterApiUrl } from "@solana/web3.js";
import { useStore } from "@/store/useStore";

// Phantom, Solflare, Backpack, and other Wallet Standard wallets auto-register
// themselves via window.walletStandard — no explicit adapter import needed.
// wallets={[]} tells WalletProvider to rely entirely on auto-discovery.

// Public mainnet fallback — used until /api/config responds
const MAINNET_FALLBACK = clusterApiUrl(WalletAdapterNetwork.Mainnet);

interface SolanaProviderProps {
  children: ReactNode;
}

export const SolanaProvider: FC<SolanaProviderProps> = ({ children }) => {
  const setWalletError = useStore((s) => s.setWalletError);

  // Start with the Vite env var (if set), otherwise the public mainnet endpoint.
  // /api/config will upgrade this to the Helius RPC URL as soon as it responds.
  const [endpoint, setEndpoint] = useState<string>(
    () =>
      (import.meta.env.VITE_SOLANA_RPC_URL as string | undefined) ??
      MAINNET_FALLBACK,
  );

  useEffect(() => {
    fetch("/api/config")
      .then((r) => r.json())
      .then((cfg: { heliusKeyPresent?: boolean; heliusRpcPresent?: boolean; rpcUrl?: string | null }) => {
        if (cfg.rpcUrl) {
          setEndpoint(cfg.rpcUrl);
          if (import.meta.env.DEV) {
            const safe = cfg.rpcUrl.replace(/api-key=[^&]+/, "api-key=***");
            console.log("[SolanaProvider] Helius key detected:", cfg.heliusKeyPresent ?? false);
            console.log("[SolanaProvider] Helius RPC detected:", cfg.heliusRpcPresent ?? false);
            console.log("[SolanaProvider] Using RPC endpoint:", safe);
          }
        } else if (import.meta.env.DEV) {
          console.warn("[SolanaProvider] No Helius RPC URL configured — falling back to public mainnet RPC");
        }
      })
      .catch(() => {
        /* keep default endpoint — API server not reachable yet */
      });
  }, []);

  return (
    <ConnectionProvider endpoint={endpoint}>
      <WalletProvider
        wallets={[]}
        autoConnect
        onError={(error) => {
          // These are normal user-flow non-errors — don't surface them
          const silent = [
            "WalletNotReadyError",
            "WalletWindowClosedError",
            "WalletNotSelectedError",
            "WalletDisconnectedError",
          ];
          if (silent.some((name) => error.name === name)) return;
          // Surface anything else to the modal
          setWalletError(error.message || "Wallet connection failed.");
        }}
      >
        {children}
      </WalletProvider>
    </ConnectionProvider>
  );
};
