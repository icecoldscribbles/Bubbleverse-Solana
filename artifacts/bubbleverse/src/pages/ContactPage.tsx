import { Navbar } from "@/components/Navbar";
import { AppFooter } from "@/components/AppFooter";
import { MapPin, Phone, Facebook, Twitter, Youtube, Link as LinkIcon } from "lucide-react";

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

          <div className="grid gap-6">
            {/* Address */}
            <div className="bg-[#071d43] rounded-2xl border border-white/[0.07] p-6">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-[#16ff9d]/10 flex items-center justify-center shrink-0">
                  <MapPin className="w-5 h-5 text-[#16ff9d]" />
                </div>
                <div>
                  <div className="text-sm font-semibold text-white mb-1">Address</div>
                  <div className="text-sm text-white/50 leading-relaxed">
                    74 St Georges Terrace<br />
                    Perth WA 6000<br />
                    Australia
                  </div>
                </div>
              </div>
            </div>

            {/* Phone */}
            <div className="bg-[#071d43] rounded-2xl border border-white/[0.07] p-6">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-[#f645de]/10 flex items-center justify-center shrink-0">
                  <Phone className="w-5 h-5 text-[#f645de]" />
                </div>
                <div>
                  <div className="text-sm font-semibold text-white mb-1">Phone</div>
                  <a href="tel:+61892481455" className="text-sm text-white/50 hover:text-[#16ff9d] transition-colors">
                    (08) 9248 1455
                  </a>
                </div>
              </div>
            </div>

            {/* Social Links */}
            <div className="bg-[#071d43] rounded-2xl border border-white/[0.07] p-6">
              <div className="text-sm font-semibold text-white mb-4">Social Links</div>
              <div className="flex items-center gap-3">
                {[
                  { icon: <Facebook className="w-5 h-5" />, label: 'Facebook', color: '#4267B2' },
                  { icon: <Twitter className="w-5 h-5" />, label: 'X / Twitter', color: '#1DA1F2' },
                  { icon: <Youtube className="w-5 h-5" />, label: 'YouTube', color: '#FF0000' },
                  { icon: <LinkIcon className="w-5 h-5" />, label: 'Website', color: '#16ff9d' },
                ].map(({ icon, label, color }) => (
                  <button
                    key={label}
                    title={label}
                    className="w-10 h-10 rounded-xl bg-[#0a1c3e] border border-white/[0.08] flex items-center justify-center text-white/40 hover:text-white hover:border-white/20 transition-all hover:scale-105"
                    style={{ '--icon-color': color } as React.CSSProperties}
                  >
                    {icon}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <AppFooter />
      </main>
    </div>
  );
}
