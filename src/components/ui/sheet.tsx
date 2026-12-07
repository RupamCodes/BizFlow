'use client';

import * as React from 'react';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import { cn } from '@/lib/cn';
import { useThemeScope } from './theme-scope';

export const Sheet = DialogPrimitive.Root;
export const SheetTrigger = DialogPrimitive.Trigger;
export const SheetClose = DialogPrimitive.Close;

export interface SheetContentProps extends React.ComponentPropsWithoutRef<
  typeof DialogPrimitive.Content
> {
  side?: 'left' | 'right';
}

export const SheetContent = React.forwardRef<
  React.ComponentRef<typeof DialogPrimitive.Content>,
  SheetContentProps
>(({ className, children, side = 'right', ...props }, ref) => {
  const { theme, mode, scopeClassName } = useThemeScope();

  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay
        data-theme={theme}
        data-mode={theme === 'dashboard' ? mode : undefined}
        data-overlay="true"
        className="fixed inset-0 z-50 bg-[var(--backdrop-scrim)] backdrop-blur-[1px]"
      />
      <DialogPrimitive.Content
        ref={ref}
        data-theme={theme}
        data-mode={theme === 'dashboard' ? mode : undefined}
        className={cn(
          'fixed inset-y-0 z-50 flex w-full max-w-md flex-col bg-[var(--bg-elevated)] p-6 text-[var(--text-primary)] shadow-[var(--shadow-overlay)] focus:outline-none',
          side === 'right'
            ? 'right-0 border-l border-[var(--border-subtle)]'
            : 'left-0 max-w-xs border-r border-[var(--border-subtle)]',
          scopeClassName,
          className
        )}
        {...props}
      >
        {children}
        <DialogPrimitive.Close
          aria-label="Close panel"
          className="absolute top-4 right-4 inline-flex size-8 cursor-pointer items-center justify-center rounded-[var(--radius-sm)] text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
        >
          <X aria-hidden="true" className="size-4" />
        </DialogPrimitive.Close>
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  );
});
SheetContent.displayName = 'SheetContent';

export function SheetHeader({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('space-y-1.5 pr-8', className)} {...props} />;
}

export const SheetTitle = React.forwardRef<
  React.ComponentRef<typeof DialogPrimitive.Title>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Title>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Title
    ref={ref}
    className={cn(
      'text-base font-semibold tracking-tight text-[var(--text-primary)]',
      className
    )}
    {...props}
  />
));
SheetTitle.displayName = 'SheetTitle';

export const SheetDescription = React.forwardRef<
  React.ComponentRef<typeof DialogPrimitive.Description>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Description>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Description
    ref={ref}
    className={cn('text-sm leading-relaxed text-[var(--text-secondary)]', className)}
    {...props}
  />
));
SheetDescription.displayName = 'SheetDescription';

export function SheetFooter({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'mt-auto flex flex-col-reverse gap-2 pt-6 sm:flex-row sm:justify-end',
        className
      )}
      {...props}
    />
  );
}
