import { Navbar } from "@/components/Navbar";
import { AppFooter } from "@/components/AppFooter";
import { FileText, ChevronDown } from "lucide-react";
import { useState } from "react";

const SECTIONS = [
  {
    title: "What are NFTs?",
    body: `Non-Fungible Tokens (NFTs) are unique digital assets verified using blockchain technology. Unlike cryptocurrencies such as Bitcoin or Ethereum, each NFT has a distinct value and cannot be exchanged on a one-to-one basis with another NFT. They can represent digital art, collectibles, music, videos, virtual real estate, and more.

NFTs are bought and sold on digital marketplaces using cryptocurrency, most commonly Ethereum. Ownership is recorded on the blockchain, providing a transparent and immutable proof of provenance.`
  },
  {
    title: "How to Embed Bubbleverse",
    body: `You can embed the Bubbleverse live bubble chart on your own website using an iframe. Simply copy the embed code below and paste it into your HTML:

<iframe src="https://bubbleverse.replit.app/app" width="100%" height="600" frameborder="0" allow="accelerometer" loading="lazy"></iframe>

The iframe is fully responsive and will resize to fit its container. You can customise the height to suit your layout.`
  },
  {
    title: "NFT Market Overview",
    body: `The NFT market is a dynamic ecosystem where digital assets are traded on decentralised marketplaces. Key metrics to understand include:

• Floor Price — the lowest price at which an NFT from a collection is listed for sale.
• Trading Volume — the total value of NFTs traded within a collection over a given time period.
• Market Cap — an estimate of the total value of a collection, calculated as floor price × total supply.
• Holders — the number of unique wallet addresses that own at least one NFT from a collection.
• Listed Count — the number of NFTs currently listed for sale on the open market.`
  },
  {
    title: "Terms & Conditions",
    body: `By using Bubbleverse, you agree to our terms of service. Bubbleverse provides NFT market data for informational purposes only and does not constitute financial advice. All data is sourced from public blockchain records and third-party APIs.

We make no warranty regarding the accuracy, completeness or timeliness of the data displayed. Users should conduct their own research before making any financial decisions. Past performance is not indicative of future results.`
  },
  {
    title: "Privacy Policy",
    body: `Bubbleverse respects your privacy. We do not collect personally identifiable information unless you voluntarily provide it. Wallet addresses used to connect to the platform are stored locally in your browser and are never transmitted to our servers.

We use anonymous analytics to understand how users interact with the platform. This data is aggregated and never shared with third parties. You may opt out of analytics at any time via the Settings panel.`
  },
];

function Accordion({ title, body }: { title: string; body: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="bg-[#071d43] rounded-2xl border border-white/[0.07] overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-6 py-5 text-left group"
      >
        <div className="flex items-center gap-3">
          <FileText className="w-4 h-4 text-[#16ff9d] shrink-0" />
          <span className="text-sm font-semibold text-white group-hover:text-[#16ff9d] transition-colors">{title}</span>
        </div>
        <ChevronDown className={`w-4 h-4 text-white/40 shrink-0 transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="px-6 pb-5 border-t border-white/[0.06]">
          <p className="text-sm text-white/55 leading-relaxed whitespace-pre-line pt-4">{body}</p>
        </div>
      )}
    </div>
  );
}

export default function PaperworksPage() {
  return (
    <div className="min-h-[100dvh] flex flex-col bg-[#041128]">
      <Navbar />
      <main className="flex-1 mt-[57px] flex flex-col">
        <div className="flex-1 max-w-2xl mx-auto w-full px-6 py-12">
          <div className="h-[3px] w-full bg-gradient-to-r from-[#16ff9d] to-[#f645de] rounded-full mb-10" />

          <h1 className="text-3xl font-black text-white mb-2 tracking-tight">Paperworks</h1>
          <p className="text-white/50 text-sm mb-10 leading-relaxed">
            Everything you need to know about NFTs, Bubbleverse, and our policies.
          </p>

          <div className="flex flex-col gap-3">
            {SECTIONS.map((s) => <Accordion key={s.title} title={s.title} body={s.body} />)}
          </div>
        </div>

        <AppFooter />
      </main>
    </div>
  );
}
