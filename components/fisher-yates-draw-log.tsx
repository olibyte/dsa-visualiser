import type { Draw } from "@/lib/fisher-yates";
import { cn } from "@/lib/utils";

/**
 * Quicksort's call stack answered "where am I in the recursion". A shuffle has
 * no recursion; the equivalent question is "what did chance actually choose",
 * and the answer is the entire content of the algorithm. With a fixed seed the
 * log reproduces exactly, which is what makes the seed worth showing.
 */
export function FisherYatesDrawLog({
	log,
	total,
}: {
	log: Draw[];
	/** How many draws a full run makes, so the header can count towards it. */
	total: number;
}) {
	return (
		<section
			aria-label="Draw log"
			className="flex min-h-0 flex-1 flex-col gap-3 rounded-xl bg-card p-4 ring-1 ring-foreground/10"
		>
			<header className="flex items-baseline justify-between">
				<h2 className="text-sm font-semibold">Draw log</h2>
				<span className="font-mono text-xs text-muted-foreground tabular-nums">
					{log.length} / {total}
				</span>
			</header>

			<ol className="flex min-h-0 flex-1 flex-col gap-1.5 overflow-y-auto">
				{log.map((draw, position) => (
					<li
						key={draw.id}
						className={cn(
							"flex items-baseline justify-between gap-2 rounded-lg px-2.5 py-2 font-mono text-xs ring-1 transition-colors",
							// The newest draw is the one the table is showing.
							position === log.length - 1
								? "bg-primary/10 text-foreground ring-primary/30"
								: "bg-muted/50 text-muted-foreground ring-transparent",
						)}
					>
						<span className="shrink-0 tabular-nums">
							i = {draw.i} · j = {draw.j}
						</span>
						<span className="truncate text-[0.65rem] text-muted-foreground">
							{draw.i === draw.j
								? "stays put"
								: `${draw.drawn} ↔ ${draw.displaced}`}
						</span>
					</li>
				))}

				{log.length === 0 ? (
					<li className="rounded-lg border border-dashed border-border px-2.5 py-3 text-center font-mono text-xs text-muted-foreground">
						no draws yet
					</li>
				) : null}
			</ol>
		</section>
	);
}
