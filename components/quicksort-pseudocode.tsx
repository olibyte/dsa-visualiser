import {
	PSEUDOCODE,
	type PseudoLineId,
	type StackFrame,
} from "@/lib/quicksort";
import { cn } from "@/lib/utils";

const FUNCTIONS = ["quicksort", "partition"] as const;

export function QuicksortPseudocode({
	activeLine,
	frames,
}: {
	activeLine: PseudoLineId | null;
	frames: StackFrame[];
}) {
	// Only the top frame runs. Every frame below it is parked on the line that
	// called downwards, waiting for its callee to return.
	const suspended = new Map<PseudoLineId, number>();
	for (const frame of frames.slice(0, -1)) {
		suspended.set(frame.line, (suspended.get(frame.line) ?? 0) + 1);
	}

	const top = frames[frames.length - 1];
	const activeFn = top ? top.kind : null;

	return (
		<div className="flex flex-col gap-3 rounded-xl bg-card p-4 ring-1 ring-foreground/10">
			<div className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
				{FUNCTIONS.map((fn) => (
					<div
						key={fn}
						className={cn(
							"flex flex-col transition-opacity duration-300",
							// Dim the function that nothing is currently executing.
							activeFn !== null && activeFn !== fn && "opacity-40",
						)}
					>
						{PSEUDOCODE.filter((line) => line.fn === fn).map((line) => {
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
				▸ running now · ⋯ paused, waiting for a nested call to return
			</p>
		</div>
	);
}
