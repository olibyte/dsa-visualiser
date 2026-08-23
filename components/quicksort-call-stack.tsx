import type { StackFrame } from "@/lib/quicksort";
import { cn } from "@/lib/utils";

export function QuicksortCallStack({ frames }: { frames: StackFrame[] }) {
	// The frame that is currently executing sits at the top of the panel.
	const topDown = [...frames].reverse();

	return (
		<section
			aria-label="Call stack"
			className="flex min-h-0 flex-1 flex-col gap-3 rounded-xl bg-card p-4 ring-1 ring-foreground/10"
		>
			<header className="flex items-baseline justify-between">
				<h2 className="text-sm font-semibold">Call stack</h2>
				<span className="font-mono text-xs text-muted-foreground tabular-nums">
					depth {frames.length}
				</span>
			</header>

			<ol className="flex min-h-0 flex-1 flex-col gap-1.5 overflow-y-auto">
				{topDown.map((frame, i) => (
					<li
						key={frame.id}
						className={cn(
							"flex items-baseline justify-between gap-2 rounded-lg px-2.5 py-2 font-mono text-xs ring-1 transition-colors",
							i === 0
								? "bg-primary/10 text-foreground ring-primary/30"
								: "bg-muted/50 text-muted-foreground ring-transparent",
						)}
						// Older frames recede so the active one reads first.
						style={{ opacity: i === 0 ? 1 : Math.max(0.45, 1 - i * 0.12) }}
					>
						<span className="truncate">{frame.label}</span>
						{frame.detail ? (
							<span className="shrink-0 text-[0.65rem] text-muted-foreground">
								{frame.detail}
							</span>
						) : null}
					</li>
				))}

				{topDown.length === 0 ? (
					<li className="rounded-lg border border-dashed border-border px-2.5 py-3 text-center font-mono text-xs text-muted-foreground">
						empty
					</li>
				) : null}
			</ol>
		</section>
	);
}
