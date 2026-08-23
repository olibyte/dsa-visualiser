"use client";

import { MoonIcon, SunIcon } from "lucide-react";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";

export function ThemeToggle() {
	const { resolvedTheme, setTheme } = useTheme();

	// The resolved theme is only known once next-themes has read the OS
	// preference on the client, so hold a neutral icon until after hydration.
	const [mounted, setMounted] = useState(false);
	useEffect(() => {
		setMounted(true);
	}, []);

	const isDark = mounted && resolvedTheme === "dark";

	return (
		<Button
			variant="ghost"
			size="icon-sm"
			aria-label={
				mounted
					? `Switch to ${isDark ? "light" : "dark"} theme`
					: "Switch colour theme"
			}
			onClick={() => setTheme(isDark ? "light" : "dark")}
		>
			{isDark ? <SunIcon /> : <MoonIcon />}
		</Button>
	);
}
