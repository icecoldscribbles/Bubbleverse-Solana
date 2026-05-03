import { Navbar } from "@/components/Navbar";
import { AppFooter } from "@/components/AppFooter";
import { CollectionAvatar } from "@/components/CollectionAvatar";

const TEAM = [
  { name: "Alex Rivera",    role: "CEO",               image: null, initials: "AR" },
  { name: "Science Dev",    role: "Science Dev",       image: null, initials: "SD" },
  { name: "Taylor Brooks",  role: "Marketing Growth",  image: null, initials: "TB" },
  { name: "Jordan Kim",     role: "UI/UX Design",      image: null, initials: "JK" },
];

export default function AboutPage() {
  return (
    <div className="min-h-[100dvh] flex flex-col bg-[#041128]">
      <Navbar />
      <main className="flex-1 mt-[57px] flex flex-col">
        <div className="flex-1 max-w-2xl mx-auto w-full px-6 py-12">
          <div className="h-[3px] w-full bg-gradient-to-r from-[#16ff9d] to-[#f645de] rounded-full mb-10" />

          <h1 className="text-3xl font-black text-white mb-2 tracking-tight">About Bubbleverse</h1>
          <p className="text-white/55 text-sm leading-relaxed mb-10 max-w-lg">
            Bubbleverse is a real-time NFT market visualisation platform that turns on-chain data into
            an intuitive, physics-driven bubble universe. We make NFT market dynamics immediately visible —
            no spreadsheets, no guesswork.
          </p>

          <div className="bg-[#071d43] rounded-2xl border border-white/[0.07] p-6 mb-8">
            <p className="text-sm text-white/55 leading-relaxed mb-4">
              We track hundreds of Ethereum collections in real time, surfacing floor prices, trading volumes,
              holder counts, and market sentiment. Each bubble's size represents its trading volume; its colour
              reflects 24-hour price momentum.
            </p>
            <p className="text-sm text-white/55 leading-relaxed">
              Our mission is to give collectors, traders, and enthusiasts a living, breathing window into the
              NFT ecosystem — beautiful enough to put on a second monitor, powerful enough to inform real decisions.
            </p>
          </div>

          {/* Team */}
          <div>
            <h2 className="text-base font-black text-white mb-5 uppercase tracking-widest text-[11px] text-white/40">
              The Team
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {TEAM.map(({ name, role }) => (
                <div key={name} className="bg-[#071d43] rounded-2xl border border-white/[0.07] p-4 flex flex-col items-center gap-3">
                  <CollectionAvatar src={null} name={name} size="lg" className="shrink-0" />
                  <div className="text-center">
                    <div className="text-xs font-bold text-white leading-tight">{name}</div>
                    <div className="text-[10px] text-[#16ff9d] mt-0.5">{role}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <AppFooter />
      </main>
    </div>
  );
}
