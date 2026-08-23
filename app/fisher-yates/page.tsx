import type { Metadata } from "next";

import { FisherYatesVisualiser } from "@/components/fisher-yates-visualiser";
import { ShuffleBiasChart } from "@/components/shuffle-bias-chart";

export const metadata: Metadata = {
	title: "Fisher-Yates shuffle",
	description:
		"Watch Fisher-Yates deal nine spades into a uniformly random order, one draw at a time, with the range each draw came from.",
};

export default function FisherYatesPage() {
	return (
		<div className="flex flex-1 flex-col">
			<main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 px-4 py-10 sm:px-6 sm:py-14">
				<header className="flex flex-col gap-2">
					<h1 className="text-2xl font-semibold tracking-tight">
						Fisher-Yates shuffle
					</h1>
					<p className="max-w-2xl text-pretty text-sm leading-6 text-muted-foreground">
						Fisher-Yates walks a cursor from the back of the deck to the front
						and fills each slot with a card drawn from everything still in play
						— including the slot itself. The draw range shrinks by one every
						pass, which is exactly what makes every ordering equally likely.
						Draw from the whole deck each time instead and the result is
						measurably skewed.
					</p>
				</header>

				<FisherYatesVisualiser />

				<ShuffleBiasChart />
			</main>
		</div>
	);
}
