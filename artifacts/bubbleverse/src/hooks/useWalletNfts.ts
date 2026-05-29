import { useQuery } from "@tanstack/react-query";
import type { NFTCollection } from "@/lib/types";
import { isValidSolanaAddress } from "@/lib/solana";

export type WalletSource = "helius" | "no-key" | "error" | "invalid";

export interface WalletNftsResponse {
  collections: NFTCollection[];
  source: WalletSource | string;
  total: number;
  error?: string;
}

async function fetchWalletNfts(wallet: string): Promise<WalletNftsResponse> {
  const res = await fetch(`/api/wallet-nfts?wallet=${encodeURIComponent(wallet)}`);
  // The route returns structured JSON even for handled errors (no-key/invalid).
  const data = (await res.json()) as WalletNftsResponse;
  if (!res.ok && !data.source) {
    throw new Error(data.error || `API ${res.status}`);
  }
  return data;
}

/**
 * Fetch the NFTs owned by a Solana wallet. The query is only enabled when
 * `wallet` is a syntactically valid Solana address.
 */
export function useWalletNfts(wallet: string) {
  const enabled = isValidSolanaAddress(wallet);
  return useQuery({
    queryKey: ["wallet-nfts", wallet],
    queryFn: () => fetchWalletNfts(wallet),
    enabled,
    staleTime: 60_000,
    retry: 1,
  });
}
