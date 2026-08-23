"use client";

import { ShuffleIcon } from "lucide-react";
import { useMemo, useState } from "react";

import { QuicksortCallStack } from "@/components/quicksort-call-stack";
import { QuicksortPseudocode } from "@/components/quicksort-pseudocode";
import { CardTable } from "@/components/visualiser/card-table";
import { Legend, type LegendItem } from "@/components/visualiser/legend";
import {
	PlaybackControls,
	primaryAction,
} from "@/components/visualiser/playback-controls";
import { useStepPlayer } from "@/hooks/use-step-player";
import { type Card, createDeck, scramble } from "@/lib/cards";
import { buildSteps, type Step, type StepKind } from "@/lib/quicksort";
import type { SlotMarker, TableView } from "@/lib/visualiser";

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

const LEGEND: LegendItem[] = [
	{ label: "Pivot", className: "bg-amber-500/20 ring-amber-500" },
	{ label: "Comparing", className: "bg-sky-500/20 ring-sky-500" },
	{
		label: "In final place",
		className: "bg-emerald-500/20 ring-emerald-500/60",
	},
];

export function QuicksortVisualiser() {
	const [deck, setDeck] = useState<Card[]>(createDeck);
	const player = useStepPlayer<Step>(STEP_DURATION);
	const step = player.step;

	const cardsById = useMemo(
		() =>
			Object.fromEntries(deck.map((card) => [card.id, card])) as Record<
				string,
				Card
			>,
		[deck],
	);
	const order = step?.order ?? deck.map((card) => card.id);

	const view: TableView = {
		order,
		settled: step?.settled ?? [],
		range: step?.range ?? null,
		anchor: step?.pivot ?? null,
		focus: step?.compare ?? null,
		swapping: step?.swapping ?? null,
	};

	const markers: SlotMarker[] = [
		{
			label: "i",
			index: step?.boundary ?? null,
			className: "text-violet-500 dark:text-violet-400",
		},
		{
			label: "j",
			index: step?.compare ?? null,
			className: "text-sky-600 dark:text-sky-400",
		},
		{
			label: "p",
			index: step?.pivot ?? null,
			className: "text-amber-600 dark:text-amber-400",
		},
	];

	const handlePrimary = () => {
		if (player.isIdle) {
			player.start(buildSteps(deck));
			return;
		}
		if (player.isPlaying) {
			player.pause();
			return;
		}
		player.resume();
	};

	const handleScramble = () => {
		player.clear();
		// Scramble whatever is on the table right now, not the pre-sort order.
		setDeck(scramble(order.map((id) => cardsById[id])));
	};

	const primary = primaryAction("Sort", player);

	return (
		<div className="flex flex-1 flex-col gap-6 lg:flex-row lg:gap-8">
			<div className="flex flex-1 flex-col gap-6">
				<QuicksortPseudocode
					activeLine={step?.line ?? null}
					frames={step?.stack ?? []}
				/>

				<CardTable
					view={view}
					cardsById={cardsById}
					markers={markers}
					hint={
						player.isIdle
							? null
							: "i = low-side boundary · j = card under test · p = pivot"
					}
				/>

				<p
					aria-live="polite"
					className="min-h-10 text-pretty text-sm leading-6 text-muted-foreground"
				>
					{step?.message ??
						"Nine cards of spades, out of order. Press Sort to watch quicksort put them right."}
				</p>

				<PlaybackControls
					primaryLabel={primary.label}
					PrimaryIcon={primary.Icon}
					onPrimary={handlePrimary}
					secondaryLabel="Scramble"
					SecondaryIcon={ShuffleIcon}
					onSecondary={handleScramble}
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
				<QuicksortCallStack frames={step?.stack ?? []} />
				<Legend items={LEGEND} />
			</div>
		</div>
	);
}
