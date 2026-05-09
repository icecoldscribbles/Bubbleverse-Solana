import { FC, ReactNode, useMemo } from "react";
import { ConnectionProvider, WalletProvider } from "@solana/wallet-adapter-react";
import { WalletAdapterNetwork } from "@solana/wallet-adapter-base";
import { clusterApiUrl } from "@solana/web3.js";
import { useStore } from "@/store/useStore";

// Phantom, Solflare, Backpack, and other Wallet Standard wallets auto-register
// themselves via window.walletStandard — no explicit adapter import needed.
// wallets={[]} tells WalletProvider to rely entirely on auto-discovery.

interface SolanaProviderProps {
  children: ReactNode;
}

export const SolanaProvider: FC<SolanaProviderProps> = ({ children }) => {
  const setWalletError = useStore((s) => s.setWalletError);

  const network  = WalletAdapterNetwork.Mainnet;
  const endpoint = useMemo(
    () => (import.meta.env.VITE_SOLANA_RPC_URL as string | undefined) ?? clusterApiUrl(network),
    [network]
  );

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
