import Link from 'next/link';
import { Sparkle } from 'lucide-react';

interface LingoBridgeLogoProps {
  href?: string;
  size?: 'sm' | 'md';
  className?: string;
}

export function LingoBridgeLogo({
  href = '/',
  size = 'md',
  className = '',
}: LingoBridgeLogoProps) {
  const iconSizeClass = size === 'sm' ? 'h-4 w-4' : 'h-5 w-5';
  const textSizeClass = size === 'sm' ? 'text-base' : 'text-lg';

  return (
    <Link
      href={href}
      className={`inline-flex items-center gap-2 font-display ${textSizeClass} font-bold tracking-tight text-[#111111] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F45B35] focus-visible:ring-offset-2 rounded-full ${className}`}
    >
      <Sparkle
        className={`${iconSizeClass} text-[#111111]`}
        fill="none"
        stroke="currentColor"
        strokeWidth={1.75}
        aria-hidden="true"
      />
      <span>LingoBridge</span>
    </Link>
  );
}
