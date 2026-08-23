import type { Metadata } from "next";

import { QuicksortVisualiser } from "@/components/quicksort-visualiser";

export const metadata: Metadata = {
	title: "Quicksort visualiser",
	description:
		"Watch quicksort sort a hand of spades, one comparison at a time, with the call stack alongside.",
};

export default function QuicksortPage() {
	return (
		<div className="flex flex-1 flex-col">
			<main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 px-4 py-10 sm:px-6 sm:py-14">
				<header className="flex flex-col gap-2">
					<h1 className="text-2xl font-semibold tracking-tight">Quicksort</h1>
					<p className="max-w-2xl text-pretty text-sm leading-6 text-muted-foreground">
						Quicksort picks a pivot, partitions the remaining cards into those
						below it and those above it, then calls itself on each side. The
						pivot lands in its final position on every partition, and the call
						stack on the right shows how deep the recursion has gone.
					</p>
				</header>

				<QuicksortVisualiser />
			</main>
		</div>
	);
}
