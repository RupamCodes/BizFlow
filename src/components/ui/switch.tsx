'use client';

import * as React from 'react';
import * as SwitchPrimitive from '@radix-ui/react-switch';
import { cn } from '@/lib/cn';

export const Switch = React.forwardRef<
  React.ComponentRef<typeof SwitchPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof SwitchPrimitive.Root>
>(({ className, ...props }, ref) => (
  <SwitchPrimitive.Root
    ref={ref}
    className={cn(
      'peer inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full border border-[var(--border-strong)] bg-[var(--bg-muted)] p-0.5',
      'transition-[background-color,border-color] duration-[var(--duration-fast)] ease-[var(--ease-standard)]',
      'data-[state=checked]:border-[var(--accent-primary)] data-[state=checked]:bg-[var(--accent-primary)]',
      'disabled:cursor-not-allowed disabled:opacity-50',
      className
    )}
    {...props}
  >
    <SwitchPrimitive.Thumb
      className={cn(
        'pointer-events-none block size-3.5 rounded-full bg-[var(--bg-surface)] shadow-[var(--shadow-xs)]',
        'transition-transform duration-[var(--duration-fast)] ease-[var(--ease-standard)]',
        'translate-x-0 data-[state=checked]:translate-x-4'
      )}
    />
  </SwitchPrimitive.Root>
));

Switch.displayName = 'Switch';
