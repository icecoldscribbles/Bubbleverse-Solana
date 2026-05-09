import { useEffect } from "react";
import { useWallet } from "@solana/wallet-adapter-react";
import { useStore } from "@/store/useStore";

export function WalletSync() {
  const { publicKey, connected } = useWallet();
  const { setWalletAddress, setAppMode, setPortfolioCollections } = useStore();

  useEffect(() => {
    if (connected && publicKey) {
      setWalletAddress(publicKey.toString());
    } else {
      setWalletAddress(null);
      setPortfolioCollections([]);
      setAppMode("market");
    }
  }, [connected, publicKey, setWalletAddress, setAppMode, setPortfolioCollections]);

  return null;
}
