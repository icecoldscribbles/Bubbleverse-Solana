import { useEffect } from "react";
import AppPage from "./AppPage";
import { useStore } from "@/store/useStore";

/**
 * NFT-focused view. On initial mount we default the user into the NFT tab
 * (since this is the /nfts route), but we deliberately do NOT re-force it on
 * every render — that would clobber the in-page NFT/Tokens toggle and bounce
 * the user back to NFT every time they clicked "Tokens".
 */
export default function NftsPage() {
  const setAssetMode  = useStore((s) => s.setAssetMode);
  const setSizeMetric = useStore((s) => s.setSizeMetric);
  useEffect(() => {
    setAssetMode("nft");
    // HomePage repurposes `marketCapEstimate` for token sizing; restore the
    // NFT-appropriate default so bubble sizes reflect on-chain NFT volume.
    setSizeMetric("volume24h");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // mount-only
  return <AppPage />;
}
