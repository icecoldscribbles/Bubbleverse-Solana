import { useEffect } from "react";
import AppPage from "./AppPage";
import { useStore } from "@/store/useStore";

/**
 * NFT home view (the only market). Sizes bubbles by on-chain NFT volume.
 */
export default function NftsPage() {
  const setSizeMetric = useStore((s) => s.setSizeMetric);
  useEffect(() => {
    setSizeMetric("volume24h");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // mount-only
  return <AppPage />;
}
