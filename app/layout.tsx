import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";

import { ThemeProvider } from "@/components/theme-provider";
import { ThemeToggle } from "@/components/theme-toggle";

import "./globals.css";

const geist = Geist({
	variable: "--font-geist",
	subsets: ["latin"],
});

const geistMono = Geist_Mono({
	variable: "--font-geist-mono",
	subsets: ["latin"],
});

export const metadata: Metadata = {
	title: {
		default: "Algorithm visualisers",
		template: "%s · Algorithm visualisers",
	},
	description:
		"Step-by-step visualisations of classic data structures and algorithms.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
	return (
		<html
			lang="en"
			className={`${geist.variable} ${geistMono.variable} h-full antialiased`}
			// next-themes sets the theme class before paint, which the server
			// render cannot know about.
			suppressHydrationWarning
		>
			<body className="min-h-full flex flex-col">
				<ThemeProvider
					attribute="class"
					defaultTheme="system"
					enableSystem
					disableTransitionOnChange
				>
					<div className="fixed right-4 top-4 z-50">
						<ThemeToggle />
					</div>
					{children}
				</ThemeProvider>
			</body>
		</html>
	);
}
