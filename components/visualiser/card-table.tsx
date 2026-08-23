import { PlayingCard } from "@/components/visualiser/playing-card";
import type { Card } from "@/lib/cards";
import { cn } from "@/lib/utils";
import type { SlotMarker, TableView } from "@/lib/visualiser";

/**
 * The row of cards, the bar under it showing the slice in play, and the index
 * strip with whatever pointers the algorithm wants named.
 */
export function CardTable({
	view,
	cardsById,
	markers,
	hint,
}: {
	view: TableView;
	cardsById: Record<string, Card>;
	markers: SlotMarker[];
	/** Legend for the pointer row; omitted while the table is idle. */
	hint: string | null;
}) {
	const { order, settled, range } = view;
	const [lo, hi] = range ?? [null, null];
	const hasRange = lo !== null && hi !== null;
	const slots = order.length;

	return (
		<div
			className="flex flex-col gap-2 rounded-xl bg-muted/40 p-4 ring-1 ring-foreground/10 sm:p-6"
			style={
				{
					"--card-gap": "0.5rem",
					"--slot-width": `calc((100% - ${slots - 1} * var(--card-gap)) / ${slots})`,
				} as React.CSSProperties
			}
		>
			<ul className="relative">
				{/* Sets the row height; the cards themselves are positioned on top of it. */}
				<li
					aria-hidden="true"
					className="invisible aspect-[5/7] w-(--slot-width)"
				/>
				{order.map((id, position) => (
					<PlayingCard
						key={id}
						index={position}
						rank={cardsById[id].rank}
						isAnchor={view.anchor === position}
						isFocus={view.focus === position}
						isSwapping={view.swapping?.includes(position) ?? false}
						isSettled={settled[position] ?? false}
						isDimmed={hasRange && (position < lo || position > hi)}
					/>
				))}
			</ul>

			{/* The slice the algorithm is working on. */}
			<div className="relative h-1.5">
				{hasRange ? (
					<div
						className="absolute h-1.5 rounded-full bg-primary/25 transition-all duration-300 ease-out"
						style={{
							left: `calc(${lo} * (var(--slot-width) + var(--card-gap)))`,
							width: `calc(${hi - lo + 1} * var(--slot-width) + ${hi - lo} * var(--card-gap))`,
						}}
					/>
				) : null}
			</div>

			<ol className="flex gap-(--card-gap)">
				{order.map((_, position) => (
					<li
						// Slots are fixed positions on the table, so the index is the identity.
						// biome-ignore lint/suspicious/noArrayIndexKey: positions are stable
						key={position}
						className="flex min-w-0 flex-1 flex-col items-center gap-0.5"
					>
						<span
							className={cn(
								"font-mono text-[0.65rem] tabular-nums transition-colors",
								hasRange && position >= lo && position <= hi
									? "text-foreground"
									: "text-muted-foreground/50",
							)}
						>
							{position}
						</span>
						<span className="flex h-3 gap-1 font-mono text-[0.6rem] leading-3">
							{markers
								.filter((marker) => marker.index === position)
								.map((marker) => (
									<span key={marker.label} className={marker.className}>
										{marker.label}
									</span>
								))}
						</span>
					</li>
				))}
			</ol>

			{hint === null ? null : (
				<p className="pt-1 text-center font-mono text-[0.65rem] text-muted-foreground">
					{hint}
				</p>
			)}
		</div>
	);
}
