/**
 * ConnectedWalletPortfolio
 *
 * Renders the full portfolio layout when a wallet is connected:
 *   1. Bubble canvas  (reuses BubbleUniverse — passed as a render-prop child)
 *   2. Collection Summary  (stats grid + donut chart)
 *   3. Portfolio Table  (reuses CollectionTable with portfolio columns)
 *
 * This component owns no data-fetching; it receives all data as props
 * from AppPage so the query cache and loading states stay centralised.
 */

import { RefreshCw, Wallet } from 'lucide-react';
import { NFTCollection, PortfolioCollection } from '@/lib/types';
import { WalletCollectionSummary } from './WalletCollectionSummary';
import { CollectionTable } from '@/components/CollectionTable';

interface Props {
  walletAddress: string | null;
  portfolioCollections: PortfolioCollection[];
  displayCollections: NFTCollection[];
  isLoading: boolean;
  onRefresh: () => void;
  onConnectWallet: () => void;
  canvasSlot: React.ReactNode;
}

export function ConnectedWalletPortfolio({
  walletAddress,
  portfolioCollections,
  displayCollections,
  isLoading,
  onRefresh,
  onConnectWallet,
  canvasSlot,
}: Props) {
  if (!walletAddress) {
    return (
      <section className="bg-[#041128] border-t border-white/[0.04] py-16 flex flex-col items-center gap-4">
        <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#16ff9d]/20 to-[#f645de]/20 border border-white/10 flex items-center justify-center">
          <Wallet className="w-7 h-7 text-[#16ff9d]/60" />
        </div>
        <div className="text-white/80 text-base font-bold">Connect your wallet</div>
        <div className="text-white/40 text-sm max-w-xs text-center">
          Connect a Solana wallet to view your personal BubbleVerse.
        </div>
        <button
          onClick={onConnectWallet}
          className="px-5 py-2.5 rounded-xl bg-[#16ff9d]/10 border border-[#16ff9d]/30 text-[#16ff9d] text-sm font-semibold hover:bg-[#16ff9d]/20 transition-all"
        >
          Connect Wallet
        </button>
      </section>
    );
  }

  return (
    <section className="bg-[#041128] border-t border-white/[0.04]">
      {/* Canvas slot (BubbleUniverse or loading/empty state) */}
      {canvasSlot}

      {/* Collection Summary */}
      <WalletCollectionSummary
        collections={portfolioCollections}
        walletAddress={walletAddress}
        isLoading={isLoading}
        onRefresh={onRefresh}
      />

      {/* Portfolio Table */}
      {displayCollections.length > 0 ? (
        <CollectionTable collections={displayCollections} isLoading={isLoading} freeFlow />
      ) : !isLoading ? (
        <div className="px-4 py-8 text-center">
          <div className="text-3xl mb-3">🎒</div>
          <div className="text-white/50 text-sm font-semibold mb-1">No Solana NFT collections found</div>
          <div className="text-white/25 text-xs mb-4">
            We couldn't detect any Solana NFT collections in this wallet.
          </div>
          <button
            onClick={onRefresh}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-white/50 text-xs hover:text-white/80 hover:bg-white/10 transition-all"
          >
            <RefreshCw className="w-3 h-3" />
            Try refreshing
          </button>
        </div>
      ) : null}
    </section>
  );
}
