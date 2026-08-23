"use client";

import {
	ChevronLeftIcon,
	ChevronRightIcon,
	PauseIcon,
	PlayIcon,
	RotateCcwIcon,
	ShuffleIcon,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { QuicksortCallStack } from "@/components/quicksort-call-stack";
import { QuicksortCard } from "@/components/quicksort-card";
import { QuicksortPseudocode } from "@/components/quicksort-pseudocode";
import { Button } from "@/components/ui/button";
import {
	buildSteps,
	type Card,
	createDeck,
	type Step,
	type StepKind,
	shuffle,
} from "@/lib/quicksort";
import { cn } from "@/lib/utils";

/** How long each kind of step is held on screen, in ms at 1× speed. */
const STEP_DURATION: Record<StepKind, number> = {
	call: 450,
	base: 350,
	pivot: 550,
	compare: 380,
	swap: 480,
	// The verdict lands right after the question it answers, so it can be brief.
	keep: 300,
	place: 600,
	return: 300,
	done: 0,
};

const SPEEDS = [0.25, 0.5, 1, 2] as const;

export function QuicksortVisualiser() {
	const [deck, setDeck] = useState<Card[]>(createDeck);
	const [steps, setSteps] = useState<Step[] | null>(null);
	const [index, setIndex] = useState(0);
	const [isPlaying, setIsPlaying] = useState(false);
	const [speed, setSpeed] = useState<number>(1);

	const step = steps?.[index] ?? null;
	const isFinished = steps !== null && index >= steps.length - 1;

	const cardsById = useMemo(
		() =>
			Object.fromEntries(deck.map((card) => [card.id, card])) as Record<
				string,
				Card
			>,
		[deck],
	);
	const order = step?.order ?? deck.map((card) => card.id);

	// Advance the playhead. Each step decides how long it lingers.
	useEffect(() => {
		if (!isPlaying || steps === null) return;
		if (index >= steps.length - 1) {
			setIsPlaying(false);
			return;
		}
		const timer = setTimeout(
			() => setIndex((current) => current + 1),
			STEP_DURATION[steps[index].kind] / speed,
		);
		return () => clearTimeout(timer);
	}, [isPlaying, steps, index, speed]);

	const handlePrimary = () => {
		if (steps === null) {
			setSteps(buildSteps(deck));
			setIndex(0);
			setIsPlaying(true);
			return;
		}
		if (isPlaying) {
			setIsPlaying(false);
			return;
		}
		if (isFinished) setIndex(0);
		setIsPlaying(true);
	};

	const handleScramble = () => {
		setIsPlaying(false);
		setSteps(null);
		setIndex(0);
		// Shuffle whatever is on the table right now, not the pre-sort order.
		setDeck(shuffle(order.map((id) => cardsById[id])));
	};

	const handleStep = (delta: number) => {
		if (steps === null) return;
		setIsPlaying(false);
		setIndex((current) =>
			Math.min(steps.length - 1, Math.max(0, current + delta)),
		);
	};

	const handleReset = () => {
		setIsPlaying(false);
		setIndex(0);
	};

	const primaryLabel =
		steps === null
			? "Sort"
			: isPlaying
				? "Pause"
				: isFinished
					? "Replay"
					: "Resume";
	const PrimaryIcon = isPlaying
		? PauseIcon
		: isFinished
			? RotateCcwIcon
			: PlayIcon;

	return (
		<div className="flex flex-1 flex-col gap-6 lg:flex-row lg:gap-8">
			<div className="flex flex-1 flex-col gap-6">
				<QuicksortPseudocode
					activeLine={step?.line ?? null}
					frames={step?.stack ?? []}
				/>

				<CardTable
					order={order}
					cardsById={cardsById}
					step={step}
					isIdle={steps === null}
				/>

				<p
					aria-live="polite"
					className="min-h-10 text-pretty text-sm leading-6 text-muted-foreground"
				>
					{step?.message ??
						"Nine cards of spades, out of order. Press Sort to watch quicksort put them right."}
				</p>

				<Controls
					primaryLabel={primaryLabel}
					PrimaryIcon={PrimaryIcon}
					onPrimary={handlePrimary}
					onScramble={handleScramble}
					onStep={handleStep}
					onReset={handleReset}
					canStep={steps !== null}
					canStepBack={steps !== null && index > 0}
					canStepForward={steps !== null && !isFinished}
					isPlaying={isPlaying}
					speed={speed}
					onSpeed={setSpeed}
					index={index}
					total={steps?.length ?? 0}
				/>
			</div>

			<div className="flex w-full flex-col gap-4 lg:w-72 lg:shrink-0">
				<QuicksortCallStack frames={step?.stack ?? []} />
				<Legend />
			</div>
		</div>
	);
}

function CardTable({
	order,
	cardsById,
	step,
	isIdle,
}: {
	order: string[];
	cardsById: Record<string, Card>;
	step: Step | null;
	isIdle: boolean;
}) {
	const [lo, hi] = step?.range ?? [null, null];
	const hasRange = lo !== null && hi !== null;

	return (
		<div
			className="flex flex-col gap-2 rounded-xl bg-muted/40 p-4 ring-1 ring-foreground/10 sm:p-6"
			style={
				{
					"--card-gap": "0.5rem",
					"--slot-width": "calc((100% - 8 * var(--card-gap)) / 9)",
				} as React.CSSProperties
			}
		>
			<ul className="relative">
				{/* Sets the row height; the cards themselves are positioned on top of it. */}
				<li
					aria-hidden="true"
					className="invisible aspect-[5/7] w-(--slot-width)"
				/>
				{order.map((id, position) => {
					const card = cardsById[id];
					return (
						<QuicksortCard
							key={id}
							index={position}
							rank={card.rank}
							isPivot={step?.pivot === position}
							isComparing={step?.compare === position}
							isSwapping={step?.swapping?.includes(position) ?? false}
							isPlaced={step?.sorted[position] ?? false}
							isDimmed={hasRange && (position < lo || position > hi)}
						/>
					);
				})}
			</ul>

			{/* The slice the top stack frame is working on. */}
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
							{step?.boundary === position ? (
								<span className="text-violet-500 dark:text-violet-400">i</span>
							) : null}
							{step?.compare === position ? (
								<span className="text-sky-600 dark:text-sky-400">j</span>
							) : null}
							{step?.pivot === position ? (
								<span className="text-amber-600 dark:text-amber-400">p</span>
							) : null}
						</span>
					</li>
				))}
			</ol>

			{isIdle ? null : (
				<p className="pt-1 text-center font-mono text-[0.65rem] text-muted-foreground">
					i = low-side boundary · j = card under test · p = pivot
				</p>
			)}
		</div>
	);
}

function Controls({
	primaryLabel,
	PrimaryIcon,
	onPrimary,
	onScramble,
	onStep,
	onReset,
	canStep,
	canStepBack,
	canStepForward,
	isPlaying,
	speed,
	onSpeed,
	index,
	total,
}: {
	primaryLabel: string;
	PrimaryIcon: typeof PlayIcon;
	onPrimary: () => void;
	onScramble: () => void;
	onStep: (delta: number) => void;
	onReset: () => void;
	canStep: boolean;
	canStepBack: boolean;
	canStepForward: boolean;
	isPlaying: boolean;
	speed: number;
	onSpeed: (value: number) => void;
	index: number;
	total: number;
}) {
	return (
		<div className="flex flex-wrap items-center gap-2">
			<Button size="lg" onClick={onPrimary}>
				<PrimaryIcon data-icon="inline-start" />
				{primaryLabel}
			</Button>
			<Button size="lg" variant="outline" onClick={onScramble}>
				<ShuffleIcon data-icon="inline-start" />
				Scramble
			</Button>

			<div className="flex items-center gap-1">
				<Button
					size="icon-lg"
					variant="ghost"
					aria-label="Previous step"
					disabled={!canStepBack}
					onClick={() => onStep(-1)}
				>
					<ChevronLeftIcon />
				</Button>
				<Button
					size="icon-lg"
					variant="ghost"
					aria-label="Next step"
					disabled={!canStepForward}
					onClick={() => onStep(1)}
				>
					<ChevronRightIcon />
				</Button>
				<Button
					size="icon-lg"
					variant="ghost"
					aria-label="Back to the first step"
					disabled={!canStep || (index === 0 && !isPlaying)}
					onClick={onReset}
				>
					<RotateCcwIcon />
				</Button>
			</div>

			<div className="ml-auto flex items-center gap-3">
				{total > 0 ? (
					<span className="font-mono text-xs text-muted-foreground tabular-nums">
						step {index + 1} / {total}
					</span>
				) : null}
				<div className="flex items-center gap-0.5 rounded-lg bg-muted p-0.5">
					{SPEEDS.map((value) => (
						<Button
							key={value}
							size="sm"
							variant={speed === value ? "default" : "ghost"}
							aria-pressed={speed === value}
							onClick={() => onSpeed(value)}
						>
							{value}×
						</Button>
					))}
				</div>
			</div>
		</div>
	);
}

function Legend() {
	const items = [
		{ label: "Pivot", className: "bg-amber-500/20 ring-amber-500" },
		{ label: "Comparing", className: "bg-sky-500/20 ring-sky-500" },
		{
			label: "In final place",
			className: "bg-emerald-500/20 ring-emerald-500/60",
		},
	];

	return (
		<ul className="flex flex-wrap gap-x-4 gap-y-2 rounded-xl bg-card p-4 text-xs text-muted-foreground ring-1 ring-foreground/10">
			{items.map((item) => (
				<li key={item.label} className="flex items-center gap-2">
					<span className={cn("size-3 rounded-sm ring-1", item.className)} />
					{item.label}
				</li>
			))}
		</ul>
	);
}
