import { useQuery, keepPreviousData } from "@tanstack/react-query";
import type { TokenTrendingResponse } from "@/lib/token-types";

async function fetchTokens(limit: number): Promise<TokenTrendingResponse> {
  const res = await fetch(`/api/tokens/trending?limit=${limit}`);
  if (!res.ok) throw new Error(`API ${res.status}`);
  return res.json() as Promise<TokenTrendingResponse>;
}

export function useTokenData(limit = 50) {
  return useQuery({
    queryKey: ["tokens", "trending", limit],
    queryFn: () => fetchTokens(limit),
    refetchInterval: 60_000,
    staleTime: 55_000,
    placeholderData: keepPreviousData,
  });
}
