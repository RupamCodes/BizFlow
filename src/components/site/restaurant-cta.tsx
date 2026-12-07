import * as React from 'react';
import { Button, type ButtonProps } from '@/components/ui/button';
import { cn } from '@/lib/cn';

export interface RestaurantCtaProps extends Omit<ButtonProps, 'variant'> {
  tone?: 'primary' | 'secondary';
}

export function RestaurantCta({
  tone = 'primary',
  size = 'lg',
  className,
  ...props
}: RestaurantCtaProps) {
  return (
    <Button
      variant={tone === 'primary' ? 'primary' : 'outline'}
      size={size}
      className={cn(
        'min-h-[var(--control-touch)] tracking-[0.01em]',
        tone === 'secondary' &&
          'border-[var(--border-strong)] bg-transparent hover:border-[var(--text-primary)]',
        className
      )}
      {...props}
    />
  );
}
