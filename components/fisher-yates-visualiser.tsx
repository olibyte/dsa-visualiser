"use client";

import { DicesIcon } from "lucide-react";
import { useMemo, useState } from "react";

import { FisherYatesDrawLog } from "@/components/fisher-yates-draw-log";
import { CardTable } from "@/components/visualiser/card-table";
import { Legend, type LegendItem } from "@/components/visualiser/legend";
import {
	PlaybackControls,
	primaryAction,
} from "@/components/visualiser/playback-controls";
import { Pseudocode } from "@/components/visualiser/pseudocode";
import { useStepPlayer } from "@/hooks/use-step-player";
import { type Card, sortedDeck } from "@/lib/cards";
import {
	buildSteps,
	PSEUDOCODE,
	randomSeed,
	type Step,
	type StepKind,
} from "@/lib/fisher-yates";
import type { SlotMarker, TableView } from "@/lib/visualiser";

/** How long each kind of step is held on screen, in ms at 1× speed. */
const STEP_DURATION: Record<StepKind, number> = {
	cursor: 420,
	roll: 560,
	swap: 480,
	// The case everyone reads as a bug, so it gets time to be read.
	self: 700,
	done: 0,
};

/**
 * The resting seed. Fixed rather than drawn, so the server and client render
 * the same page; "New deal" is what introduces entropy, from a click handler.
 * This one happens to draw j = i on its third iteration, which puts the
 * swap-with-itself case in front of anyone who presses play once.
 */
const DEFAULT_SEED = 4242;

const LEGEND: LegendItem[] = [
	{
		label: "Slot being filled (i)",
		className: "bg-amber-500/20 ring-amber-500",
	},
	{ label: "Drawn (j)", className: "bg-sky-500/20 ring-sky-500" },
	{ label: "Settled", className: "bg-emerald-500/20 ring-emerald-500/60" },
];

export function FisherYatesVisualiser() {
	// The deck is a constant: you shuffle an ordered deck, and every run starts
	// from the same place so the seed is the only thing that varies.
	const deck = useMemo<Card[]>(sortedDeck, []);
	const cardsById = useMemo(
		() =>
			Object.fromEntries(deck.map((card) => [card.id, card])) as Record<
				string,
				Card
			>,
		[deck],
	);

	const [seedText, setSeedText] = useState(String(DEFAULT_SEED));
	const player = useStepPlayer<Step>(STEP_DURATION);
	const step = player.step;

	const parsed = Number.parseInt(seedText, 10);
	const seed = Number.isFinite(parsed) ? parsed : DEFAULT_SEED;

	const order = step?.order ?? deck.map((card) => card.id);

	const view: TableView = {
		order,
		settled: step?.settled ?? [],
		range: step?.range ?? null,
		anchor: step?.cursor ?? null,
		focus: step?.draw ?? null,
		swapping: step?.swapping ?? null,
	};

	const markers: SlotMarker[] = [
		{
			label: "i",
			index: step?.cursor ?? null,
			className: "text-amber-600 dark:text-amber-400",
		},
		{
			label: "j",
			index: step?.draw ?? null,
			className: "text-sky-600 dark:text-sky-400",
		},
	];

	const handlePrimary = () => {
		if (player.isIdle) {
			player.start(buildSteps(deck, seed));
			return;
		}
		if (player.isPlaying) {
			player.pause();
			return;
		}
		player.resume();
	};

	// A recorded run belongs to the seed that produced it, so changing the seed
	// throws it away and puts the deck back in order.
	const handleNewDeal = () => {
		setSeedText(String(randomSeed()));
		player.clear();
	};

	const handleSeedText = (value: string) => {
		setSeedText(value);
		player.clear();
	};

	const primary = primaryAction("Shuffle", player);

	return (
		<div className="flex flex-1 flex-col gap-6 lg:flex-row lg:gap-8">
			<div className="flex flex-1 flex-col gap-6">
				<Pseudocode
					lines={PSEUDOCODE}
					activeLine={step?.line ?? null}
					// One function, so there is nothing to dim.
					activeFn={null}
					suspended={new Map()}
					footnote="▸ running now · the range 0…i shrinks by one every pass"
				/>

				<CardTable
					view={view}
					cardsById={cardsById}
					markers={markers}
					hint={
						player.isIdle
							? null
							: "i = slot being filled · j = the slot chance drew · the bar is the range j came from"
					}
				/>

				<p
					aria-live="polite"
					className="min-h-10 text-pretty text-sm leading-6 text-muted-foreground"
				>
					{step?.message ??
						"Nine cards of spades, in order. Press Shuffle to deal them into one of the 362,880 arrangements — each exactly as likely as any other, and the seed decides which."}
				</p>

				<PlaybackControls
					primaryLabel={primary.label}
					PrimaryIcon={primary.Icon}
					onPrimary={handlePrimary}
					secondaryLabel="New deal"
					SecondaryIcon={DicesIcon}
					onSecondary={handleNewDeal}
					extra={
						<label className="flex items-center gap-1.5 font-mono text-xs text-muted-foreground">
							seed
							<input
								type="text"
								inputMode="numeric"
								value={seedText}
								onChange={(event) => handleSeedText(event.target.value)}
								aria-label="Shuffle seed"
								className="h-9 w-20 rounded-lg border border-border bg-background px-2.5 font-mono text-sm text-foreground tabular-nums outline-none transition-all focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:border-input dark:bg-input/30"
							/>
						</label>
					}
					onStep={player.stepBy}
					onReset={player.reset}
					canStep={!player.isIdle}
					canStepBack={!player.isIdle && player.index > 0}
					canStepForward={!player.isIdle && !player.isFinished}
					isPlaying={player.isPlaying}
					speed={player.speed}
					onSpeed={player.setSpeed}
					index={player.index}
					total={player.total}
				/>
			</div>

			<div className="flex w-full flex-col gap-4 lg:w-72 lg:shrink-0">
				<FisherYatesDrawLog log={step?.log ?? []} total={deck.length - 1} />
				<Legend items={LEGEND} />
			</div>
		</div>
	);
}
