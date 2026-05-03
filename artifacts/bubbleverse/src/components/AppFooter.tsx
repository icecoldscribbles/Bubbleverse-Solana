import { Link } from 'wouter';

export function AppFooter() {
  return (
    <footer className="shrink-0 bg-[#041128] border-t border-white/[0.05] px-6 py-2.5 flex items-center justify-between gap-4 flex-wrap">
      <span className="text-[11px] text-white/25 font-medium">
        Bubbleverse 2024 &mdash; All rights reserved
      </span>
      <nav className="flex items-center gap-4 flex-wrap">
        {[
          { label: 'Contact Us',    href: '/contact'    },
          { label: 'What are NFTs?',href: '/paperworks' },
          { label: 'How to Embed',  href: '/paperworks' },
          { label: 'NFT Market',    href: '/app'        },
          { label: 'Paperworks',    href: '/paperworks' },
          { label: 'About',         href: '/about'      },
        ].map(({ label, href }) => (
          <Link
            key={label}
            href={href}
            className="text-[11px] text-white/35 hover:text-[#16ff9d] transition-colors"
          >
            {label}
          </Link>
        ))}
      </nav>
    </footer>
  );
}
