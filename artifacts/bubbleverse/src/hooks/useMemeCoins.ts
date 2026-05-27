import { useQuery, keepPreviousData } from "@tanstack/react-query";
import type { MemeCoinsResponse } from "@/lib/memecoin-types";

async function fetchMemeCoins(sortBy: string, limit: number): Promise<MemeCoinsResponse> {
  const res = await fetch(`/api/memecoins/trending?sortBy=${encodeURIComponent(sortBy)}&limit=${limit}`);
  if (!res.ok) throw new Error(`API ${res.status}`);
  return res.json() as Promise<MemeCoinsResponse>;
}

export function useMemeCoins(sortBy: string = "volume", limit: number = 100) {
  return useQuery({
    queryKey: ["memecoins", sortBy, limit],
    queryFn: () => fetchMemeCoins(sortBy, limit),
    refetchInterval: 60_000,
    staleTime: 55_000,
    placeholderData: keepPreviousData,
  });
}
