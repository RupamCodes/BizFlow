import * as React from 'react';
import Link, { type LinkProps } from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/cn';

const textLinkVariants = cva(
  [
    'inline-flex items-center gap-1 font-medium',
    'transition-colors duration-[var(--duration-fast)] ease-[var(--ease-standard)]',
    'rounded-[var(--radius-sm)]',
  ].join(' '),
  {
    variants: {
      variant: {
        default:
          'text-[var(--accent-primary)] underline decoration-[var(--accent-border)] underline-offset-4 hover:text-[var(--accent-primary-hover)] hover:decoration-current',
        muted:
          'text-[var(--text-secondary)] hover:text-[var(--text-primary)] underline decoration-[var(--border-strong)] underline-offset-4',
        editorial:
          'text-[var(--text-primary)] border-b border-[var(--border-strong)] pb-0.5 hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]',
      },
      size: {
        sm: 'text-xs',
        md: 'text-sm',
        lg: 'text-base',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'md',
    },
  }
);

export interface TextLinkProps
  extends
    Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, 'href'>,
    LinkProps,
    VariantProps<typeof textLinkVariants> {
  external?: boolean;
}

export function TextLink({
  href,
  variant,
  size,
  external = false,
  className,
  children,
  ...props
}: TextLinkProps) {
  if (external) {
    return (
      <a
        href={typeof href === 'string' ? href : (href.pathname ?? '#')}
        target="_blank"
        rel="noopener noreferrer"
        className={cn(textLinkVariants({ variant, size }), className)}
        {...props}
      >
        <span>{children}</span>
        <ArrowUpRight aria-hidden="true" className="size-3.5 shrink-0" />
      </a>
    );
  }

  return (
    <Link
      href={href}
      className={cn(textLinkVariants({ variant, size }), className)}
      {...props}
    >
      {children}
    </Link>
  );
}
