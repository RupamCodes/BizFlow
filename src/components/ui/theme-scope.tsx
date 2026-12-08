'use client';

import * as React from 'react';

export type ThemeName = 'dashboard' | 'restaurant';
export type ThemeMode = 'light' | 'dark';

interface ThemeScopeValue {
  theme: ThemeName;
  mode: ThemeMode;
  scopeClassName?: string;
  scopeStyle?: React.CSSProperties;
}

const ThemeScopeContext = React.createContext<ThemeScopeValue>({
  theme: 'dashboard',
  mode: 'light',
});

export function useThemeScope(): ThemeScopeValue {
  return React.useContext(ThemeScopeContext);
}

export interface ThemeScopeProps extends React.HTMLAttributes<HTMLDivElement> {
  theme: ThemeName;
  mode?: ThemeMode;
}

export function ThemeScope({
  theme,
  mode = 'light',
  className,
  style,
  children,
  ...props
}: ThemeScopeProps) {
  const value = React.useMemo(
    () => ({ theme, mode, scopeClassName: className, scopeStyle: style }),
    [theme, mode, className, style]
  );

  return (
    <ThemeScopeContext.Provider value={value}>
      <div
        data-theme={theme}
        data-mode={theme === 'dashboard' ? mode : undefined}
        className={className}
        style={style}
        {...props}
      >
        {children}
      </div>
    </ThemeScopeContext.Provider>
  );
}
