import { ArrowRightIcon } from "lucide-react";
import Link from "next/link";

type Visualiser = {
	href: string;
	name: string;
	tagline: string;
	complexity: string;
};

/** Add an entry here when a new visualiser gets its own route. */
const VISUALISERS: Visualiser[] = [
	{
		href: "/quicksort",
		name: "Quicksort",
		tagline:
			"Pick a pivot, partition the rest around it, then recurse on each side — with the call stack alongside.",
		complexity: "O(n log n) average · O(n²) worst",
	},
	{
		href: "/fisher-yates",
		name: "Fisher-Yates shuffle",
		tagline:
			"Fill each slot from the back, drawing from the cards still in play — the shrinking range is what makes every ordering equally likely.",
		complexity: "O(n) time · O(1) extra space",
	},
];

export default function Home() {
	return (
		<div className="flex flex-1 flex-col">
			<main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-8 px-4 py-10 sm:px-6 sm:py-14">
				<header className="flex flex-col gap-2">
					<h1 className="text-2xl font-semibold tracking-tight">
						Algorithm visualisers
					</h1>
					<p className="max-w-2xl text-pretty text-sm leading-6 text-muted-foreground">
						Classic data structures and algorithms, played back one step at a
						time so you can watch the invariants hold.
					</p>
				</header>

				<ul className="flex flex-col gap-3">
					{VISUALISERS.map((visualiser) => (
						<li key={visualiser.href}>
							<Link
								href={visualiser.href}
								className="group flex items-start gap-4 rounded-lg border border-border bg-card p-4 transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
							>
								<span className="flex flex-1 flex-col gap-1">
									<span className="text-sm font-medium">{visualiser.name}</span>
									<span className="text-pretty text-sm leading-6 text-muted-foreground">
										{visualiser.tagline}
									</span>
									<span className="font-mono text-xs text-muted-foreground">
										{visualiser.complexity}
									</span>
								</span>
								<ArrowRightIcon
									aria-hidden
									className="mt-0.5 size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5"
								/>
							</Link>
						</li>
					))}
				</ul>
			</main>
		</div>
	);
}
