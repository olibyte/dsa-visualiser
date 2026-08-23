import { cn } from "@/lib/utils";

export type PlayingCardProps = {
	/** Position in the row, 0-indexed from the left. */
	index: number;
	rank: number;
	/** The slot this step is built around — quicksort's pivot, the shuffle's cursor. */
	isAnchor: boolean;
	/** The slot under inspection — `j` in both algorithms. */
	isFocus: boolean;
	/** Mid-swap, so it rides above its neighbours while it slides. */
	isSwapping: boolean;
	/** Holding a card that will never move again. */
	isSettled: boolean;
	/** Outside the slice currently in play. */
	isDimmed: boolean;
};

export function PlayingCard({
	index,
	rank,
	isAnchor,
	isFocus,
	isSwapping,
	isSettled,
	isDimmed,
}: PlayingCardProps) {
	return (
		<li
			// The row is a fixed grid of slots: each card is the same width and steps
			// across by one slot plus one gap, so animating `index` slides the card.
			className="absolute top-0 left-0 w-(--slot-width) transition-[transform,opacity] duration-300 ease-out"
			aria-label={`${rank} of spades`}
			style={{
				transform: `translateX(calc(${index} * (100% + var(--card-gap))))`,
				opacity: isDimmed ? 0.45 : 1,
				// Cards in motion or under inspection ride above their neighbours.
				zIndex: isSwapping ? 30 : isFocus || isAnchor ? 20 : 10,
			}}
		>
			<div
				className={cn(
					"relative flex aspect-[5/7] flex-col justify-between rounded-lg bg-card p-1.5 ring-1 ring-foreground/15 transition-all duration-300 ease-out",
					isSettled &&
						"bg-emerald-500/10 ring-emerald-500/60 dark:bg-emerald-400/10",
					isAnchor &&
						"bg-amber-500/15 ring-2 ring-amber-500 dark:bg-amber-400/15",
					isFocus && "bg-sky-500/15 ring-2 ring-sky-500 dark:bg-sky-400/15",
					isSwapping && "shadow-lg shadow-sky-500/25",
					isSwapping && !isAnchor && "ring-2 ring-sky-500",
					(isFocus || isSwapping) && "-translate-y-3",
					isAnchor && !isFocus && "-translate-y-1.5",
				)}
			>
				<span
					className="flex flex-col items-center leading-none self-start"
					aria-hidden="true"
				>
					<span className="text-sm font-semibold tabular-nums">{rank}</span>
					<span className="text-[0.5rem]">♠</span>
				</span>
				<span
					className="absolute inset-0 flex items-center justify-center text-2xl"
					aria-hidden="true"
				>
					♠
				</span>
				<span
					className="flex flex-col items-center leading-none self-end rotate-180"
					aria-hidden="true"
				>
					<span className="text-sm font-semibold tabular-nums">{rank}</span>
					<span className="text-[0.5rem]">♠</span>
				</span>
			</div>
		</li>
	);
}
