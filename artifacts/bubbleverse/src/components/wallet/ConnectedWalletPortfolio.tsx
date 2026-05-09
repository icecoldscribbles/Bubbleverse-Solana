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
 *
 * The empty state for "no NFTs found" belongs ONLY inside the canvas slot
 * (via BubbleUniverse or the PortfolioEmpty overlay in AppPage).
 * This component always renders WalletCollectionSummary and CollectionTable
 * below the fold — CollectionTable handles its own empty-row state.
 */

import { Wallet } from 'lucide-react';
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
  return (
    <section className="bg-[#041128] border-t border-white/[0.04]">
      {/* Canvas slot: contains BubbleUniverse OR loading spinner OR PortfolioEmpty overlay.
          The empty-state message ("No Solana NFT collections found") lives ONLY here,
          inside the canvas, never below it as a page replacement. */}
      {canvasSlot}

      {/* Collection Summary — only when wallet is connected */}
      {walletAddress ? (
        <WalletCollectionSummary
          collections={portfolioCollections}
          walletAddress={walletAddress}
          isLoading={isLoading}
          onRefresh={onRefresh}
        />
      ) : (
        <div className="px-6 py-10 flex flex-col items-center gap-4 border-b border-white/[0.06]">
          <div className="w-14 h-14 rounded-full bg-gradient-to-br from-[#16ff9d]/20 to-[#f645de]/20 border border-white/10 flex items-center justify-center">
            <Wallet className="w-6 h-6 text-[#16ff9d]/60" />
          </div>
          <div className="text-white/60 text-sm font-semibold">Connect your wallet</div>
          <button
            onClick={onConnectWallet}
            className="px-5 py-2.5 rounded-xl bg-[#16ff9d]/10 border border-[#16ff9d]/30 text-[#16ff9d] text-sm font-semibold hover:bg-[#16ff9d]/20 transition-all"
          >
            Connect Wallet
          </button>
        </div>
      )}

      {/* Portfolio Table — always rendered; CollectionTable shows its own empty-state row */}
      <CollectionTable collections={displayCollections} isLoading={isLoading} freeFlow />
    </section>
  );
}
