import { FC, ReactNode, useMemo } from "react";
import { ConnectionProvider, WalletProvider } from "@solana/wallet-adapter-react";
import { WalletAdapterNetwork } from "@solana/wallet-adapter-base";
import { clusterApiUrl } from "@solana/web3.js";

// Phantom, Solflare, and Backpack all support the Wallet Standard spec and
// auto-register themselves with wallet-adapter-react.  Passing explicit
// legacy adapters for them causes duplicate entries and console warnings.
// We keep an empty explicit list and let the Standard Wallet auto-discovery
// handle everything — including mobile wallets via WalletConnect.

interface SolanaProviderProps {
  children: ReactNode;
}

export const SolanaProvider: FC<SolanaProviderProps> = ({ children }) => {
  const network = WalletAdapterNetwork.Mainnet;
  const endpoint = useMemo(
    () => (import.meta.env.VITE_SOLANA_RPC_URL as string | undefined) ?? clusterApiUrl(network),
    [network]
  );

  return (
    <ConnectionProvider endpoint={endpoint}>
      <WalletProvider wallets={[]} autoConnect onError={() => {}}>
        {children}
      </WalletProvider>
    </ConnectionProvider>
  );
};
