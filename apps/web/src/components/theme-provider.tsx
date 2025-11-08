import { ThemeProvider as NextThemesProvider } from "next-themes";
import type * as React from "react";

interface ThemeProviderProps {
	children: React.ReactNode;
	attribute?: string;
	defaultTheme?: string;
	enableSystem?: boolean;
	storageKey?: string;
}

export function ThemeProvider({
	children,
	...props
}: ThemeProviderProps) {
	return <NextThemesProvider {...props}>{children}</NextThemesProvider>;
}
