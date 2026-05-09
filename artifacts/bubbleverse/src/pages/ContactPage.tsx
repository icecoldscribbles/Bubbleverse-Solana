import { Navbar } from "@/components/Navbar";
import { AppFooter } from "@/components/AppFooter";

export default function ContactPage() {
  return (
    <div className="min-h-[100dvh] flex flex-col bg-[#041128]">
      <Navbar />
      <main className="flex-1 mt-[57px] flex flex-col">
        <div className="flex-1 max-w-2xl mx-auto w-full px-6 py-12">
          {/* Gradient top accent */}
          <div className="h-[3px] w-full bg-gradient-to-r from-[#16ff9d] to-[#f645de] rounded-full mb-10" />

          <h1 className="text-3xl font-black text-white mb-2 tracking-tight">Contact Us</h1>
          <p className="text-white/50 text-sm mb-10 leading-relaxed max-w-md">
            Have questions about Bubbleverse, NFT data, or partnerships? Reach out — we'd love to hear from you.
          </p>

          {/* X (Twitter) social card */}
          <div className="bg-[#071d43] rounded-2xl border border-white/[0.07] p-8 flex justify-center">
            <a
              href="https://x.com/IceColdScribz"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Follow Bubbleverse on X"
              className="w-14 h-14 rounded-2xl bg-[#0a1c3e] border border-white/[0.08] flex items-center justify-center text-white/50 transition-all duration-200 hover:border-[#16ff9d]/50 hover:text-[#16ff9d] hover:shadow-[0_0_16px_rgba(22,255,157,0.2)] hover:scale-110"
            >
              {/* X logo SVG */}
              <svg viewBox="0 0 24 24" className="w-6 h-6" fill="currentColor" aria-hidden="true">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.744l7.737-8.835L1.254 2.25H8.08l4.253 5.622L18.244 2.25zm-1.161 17.52h1.833L7.084 4.126H5.117L17.083 19.77z" />
              </svg>
            </a>
          </div>
        </div>

        <AppFooter />
      </main>
    </div>
  );
}
