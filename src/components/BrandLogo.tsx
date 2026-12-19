import { cn } from '@/lib/utils';

interface BrandLogoProps {
  /** Visual size preset for the logo mark and wordmark */
  size?: 'sm' | 'md' | 'lg';
  /** Whether to render the "Munawar" wordmark next to the code symbol */
  showText?: boolean;
  /** Additional classes for the root wrapper */
  className?: string;
}

const sizeClasses = {
  sm: {
    icon: 'w-6 h-6',
    text: 'text-lg',
    gap: 'gap-2',
  },
  md: {
    icon: 'w-7 h-7',
    text: 'text-xl',
    gap: 'gap-2.5',
  },
  lg: {
    icon: 'w-8 h-8',
    text: 'text-2xl',
    gap: 'gap-3',
  },
} as const;

/**
 * Reusable portfolio brand mark combining the Emerald Green `</>` code symbol
 * and the "Munawar" wordmark.
 */
const BrandLogo = ({ size = 'md', showText = true, className }: BrandLogoProps) => {
  const styles = sizeClasses[size];

  return (
    <span className={cn('inline-flex items-center select-none', styles.gap, className)}>
      <svg
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={cn(styles.icon, 'shrink-0 drop-shadow-[0_0_8px_rgba(16,185,129,0.28)]')}
        aria-hidden="true"
      >
        <path
          d="M11 9.5L4.5 16L11 22.5"
          stroke="#10B981"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M18.5 7.5L13.5 24.5"
          stroke="#00E5A0"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        <path
          d="M21 9.5L27.5 16L21 22.5"
          stroke="#10B981"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      {showText && (
        <span
          className={cn(
            styles.text,
            'font-bold tracking-tight text-primary transition-colors duration-200 group-hover:text-primary-bright',
          )}
        >
          Munawar
        </span>
      )}
    </span>
  );
};

export default BrandLogo;
