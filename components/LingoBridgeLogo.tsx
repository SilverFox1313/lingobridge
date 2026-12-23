import Link from 'next/link';
import Image from 'next/image';

interface LingoBridgeLogoProps {
  href?: string;
  size?: 'sm' | 'md';
  priority?: boolean;
  className?: string;
}

export function LingoBridgeLogo({
  href = '/',
  size = 'md',
  priority = false,
  className = '',
}: LingoBridgeLogoProps) {
  const heightClass =
    size === 'sm' ? 'h-[22px] sm:h-6' : 'h-6 sm:h-[26px] md:h-7';

  return (
    <Link
      href={href}
      aria-label="LingoBridge - Ir al inicio"
      className={`inline-flex shrink-0 items-center rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F45B35] focus-visible:ring-offset-2 ${className}`}
    >
      <Image
        src="/logo.png"
        alt="LingoBridge"
        width={1397}
        height={214}
        priority={priority}
        referrerPolicy="no-referrer"
        className={`w-auto object-contain ${heightClass}`}
      />
    </Link>
  );
}
