import { Link } from 'wouter';

const COL_A = [
  { label: 'Contact Us',  href: '/contact'    },
  { label: 'How to Embed',href: '/paperworks' },
  { label: 'Paperworks',  href: '/paperworks' },
];

const COL_B = [
  { label: 'What are NFTs & Tokens?', href: '/paperworks' },
  { label: 'Third Party Market',      href: '/app'        },
  { label: 'About Bubbleverse',       href: '/about'      },
];

export function AppFooter() {
  return (
    <footer className="shrink-0 bg-[#041128] border-t border-white/[0.06]">
      <div className="max-w-[1440px] mx-auto px-3 sm:px-6 py-6 sm:py-8 grid grid-cols-2 sm:grid-cols-3 gap-6 sm:gap-10">
        <nav className="flex flex-col gap-2.5">
          {COL_A.map(({ label, href }) => (
            <Link key={label} href={href} className="text-[13px] text-white/70 hover:text-[#16ff9d] transition-colors">
              {label}
            </Link>
          ))}
        </nav>

        <nav className="flex flex-col gap-2.5">
          {COL_B.map(({ label, href }) => (
            <Link key={label} href={href} className="text-[13px] text-white/70 hover:text-[#16ff9d] transition-colors">
              {label}
            </Link>
          ))}
        </nav>

        <div className="col-span-2 sm:col-span-1 flex flex-col items-start sm:items-end gap-2 sm:text-right">
          <div className="flex items-center gap-1.5">
            <svg width="18" height="18" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg" aria-label="BubbleVerse">
              <circle cx="17" cy="18" r="13" fill="#16ff9d" opacity="0.85" />
              <circle cx="32" cy="32" r="14" fill="#f645de" opacity="0.85" />
            </svg>
            <span className="text-white font-black text-[14px] tracking-tight lowercase">bubbleverse</span>
          </div>
          <p className="text-[11px] text-white/35 leading-relaxed max-w-[260px]">
            See NFTs &amp; Tokens market insights as an easy metric to help with your market decision. Not Financial Advice.
            Available on website &amp; android app.
          </p>
          <span className="text-[10px] text-white/30">Bubbleverse | 2026 | All rights reserved.</span>
        </div>
      </div>
    </footer>
  );
}
