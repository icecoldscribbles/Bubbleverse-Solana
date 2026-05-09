import { useEffect, useRef } from "react";
import { useWallet } from "@solana/wallet-adapter-react";
import { useStore } from "@/store/useStore";

export function WalletSync() {
  const { publicKey, connected } = useWallet();
  const { setWalletAddress, setAppMode, setPortfolioCollections } = useStore();

  const wasConnected = useRef(false);

  useEffect(() => {
    if (connected && publicKey) {
      wasConnected.current = true;
      setWalletAddress(publicKey.toString());
      // Auto-switch to portfolio view whenever a wallet becomes connected.
      // This fires on both manual connect (via WalletMultiButton) and autoConnect
      // on page reload.  The user can switch back to market mode at any time.
      setAppMode("portfolio");
    } else {
      setWalletAddress(null);
      if (wasConnected.current) {
        // Wallet was explicitly disconnected — clear portfolio and go to market
        setPortfolioCollections([]);
        setAppMode("market");
        wasConnected.current = false;
      }
    }
  }, [connected, publicKey, setWalletAddress, setAppMode, setPortfolioCollections]);

  return null;
}
