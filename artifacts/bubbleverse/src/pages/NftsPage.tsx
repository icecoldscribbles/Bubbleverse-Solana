import { useEffect } from "react";
import AppPage from "./AppPage";
import { useStore } from "@/store/useStore";

/** NFT-only view — forces assetMode='nft' on mount so the NFT section is fully isolated. */
export default function NftsPage() {
  const { assetMode, setAssetMode } = useStore();
  useEffect(() => {
    if (assetMode !== "nft") setAssetMode("nft");
  }, [assetMode, setAssetMode]);

  return <AppPage />;
}
