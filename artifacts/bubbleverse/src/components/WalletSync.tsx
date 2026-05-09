import { useEffect, useRef } from "react";
import { useWallet } from "@solana/wallet-adapter-react";
import { useStore } from "@/store/useStore";

export function WalletSync() {
  const { publicKey, connected } = useWallet();
  const { setWalletAddress, setAppMode, setPortfolioCollections } = useStore();

  // Track whether we've ever seen a live connection in this session.
  // This prevents the else-branch from resetting appMode on the very first
  // render (before autoConnect has had a chance to fire), which would
  // overwrite the persisted appMode value from the previous session.
  const wasConnected = useRef(false);

  useEffect(() => {
    if (connected && publicKey) {
      wasConnected.current = true;
      setWalletAddress(publicKey.toString());
    } else {
      setWalletAddress(null);
      if (wasConnected.current) {
        // Wallet was explicitly disconnected — clear portfolio and go to market
        setPortfolioCollections([]);
        setAppMode("market");
        wasConnected.current = false;
      }
      // If wasConnected is still false this is just the initial render
      // before autoConnect resolves — don't touch appMode.
    }
  }, [connected, publicKey, setWalletAddress, setAppMode, setPortfolioCollections]);

  return null;
}
