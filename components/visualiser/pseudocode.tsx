import { cn } from "@/lib/utils";
import type { PseudoLine } from "@/lib/visualiser";

export function Pseudocode<Id extends string>({
	lines,
	activeLine,
	activeFn,
	suspended,
	footnote,
}: {
	lines: PseudoLine<Id>[];
	/** The line executing now. */
	activeLine: Id | null;
	/** The function that line belongs to; the others dim. Null dims nothing. */
	activeFn: string | null;
	/**
	 * Lines that a paused caller is parked on, and how many callers are parked
	 * there. Empty for an algorithm without a call stack.
	 */
	suspended: Map<Id, number>;
	footnote: string;
}) {
	// One column per function, in the order the lines declare them.
	const functions = [...new Set(lines.map((line) => line.fn))];

	return (
		<div className="flex flex-col gap-3 rounded-xl bg-card p-4 ring-1 ring-foreground/10">
			<div
				className={cn(
					"grid gap-x-6 gap-y-4",
					functions.length > 1 && "sm:grid-cols-2",
				)}
			>
				{functions.map((fn) => (
					<div
						key={fn}
						className={cn(
							"flex flex-col transition-opacity duration-300",
							// Dim the function that nothing is currently executing.
							activeFn !== null && activeFn !== fn && "opacity-40",
						)}
					>
						{lines
							.filter((line) => line.fn === fn)
							.map((line) => {
								const isActive = line.id === activeLine;
								const parked = suspended.get(line.id) ?? 0;

								return (
									<div
										key={line.id}
										aria-current={isActive ? "step" : undefined}
										className={cn(
											"flex items-center gap-1.5 rounded-md py-0.5 pr-2 font-mono text-xs leading-6 transition-colors duration-200",
											line.isSignature
												? "font-semibold text-foreground"
												: "text-muted-foreground",
											parked > 0 && "text-foreground/70",
											isActive &&
												"bg-primary/10 text-foreground ring-1 ring-primary/25",
										)}
									>
										<span
											aria-hidden="true"
											className={cn(
												"w-3 shrink-0 text-center text-[0.65rem]",
												isActive ? "text-primary" : "text-muted-foreground/60",
											)}
										>
											{isActive ? "▸" : parked > 0 ? "⋯" : ""}
										</span>
										<span
											className="min-w-0 flex-1 truncate"
											style={{ paddingLeft: `calc(${line.indent} * 0.9rem)` }}
										>
											{line.text}
										</span>
										{parked > 0 ? (
											<span className="shrink-0 rounded bg-muted px-1 text-[0.6rem] text-muted-foreground tabular-nums">
												{parked > 1 ? `${parked} waiting` : "waiting"}
											</span>
										) : null}
									</div>
								);
							})}
					</div>
				))}
			</div>

			<p className="border-t border-border pt-2 font-mono text-[0.65rem] text-muted-foreground">
				{footnote}
			</p>
		</div>
	);
}
