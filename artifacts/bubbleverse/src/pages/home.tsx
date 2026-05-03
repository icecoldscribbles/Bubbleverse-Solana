/**
 * DEPRECATED — this page is no longer routed.
 * It was the original prototype page using the old `NFT` type (nft-data.ts).
 * The live app routes to LandingPage ("/") and AppPage ("/app") instead.
 */
import { useEffect } from "react";
import { useLocation } from "wouter";

export default function Home() {
  const [, setLocation] = useLocation();
  useEffect(() => { setLocation("/"); }, [setLocation]);
  return null;
}
