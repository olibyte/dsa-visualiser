import { measureBias } from "@/lib/shuffle-bias";
import { cn } from "@/lib/utils";

/** Ratios top out around 3.5, so a domain of 4 fits both facets on one scale. */
const DOMAIN_MAX = 4;
const TICKS = [0, 1, 2, 3, 4];

/** Fixed, so the page is the same for everyone and the numbers below match. */
const SEED = 20260823;
const DECK_SIZE = 9;

/**
 * The demo that turns an animation of a shuffle into an explanation of one.
 *
 * This is a server component on purpose: the measurement is deterministic, so
 * it runs once when the page is built rather than once in every visitor's
 * browser, and none of it ships as JavaScript.
 */
export function ShuffleBiasChart() {
	const { fisherYates, naive, trials } = measureBias(DECK_SIZE, SEED);
	const worst = naive.indexOf(Math.max(...naive));

	return (
		<section className="flex flex-col gap-6 rounded-xl bg-card p-4 ring-1 ring-foreground/10 sm:p-6">
			<header className="flex flex-col gap-2">
				<h2 className="text-lg font-semibold tracking-tight">
					Why the shrinking range matters
				</h2>
				<p className="max-w-2xl text-pretty text-sm leading-6 text-muted-foreground">
					Change one thing — draw <code className="font-mono">j</code> from the
					whole deck every pass instead of from{" "}
					<code className="font-mono">0…i</code> — and the loop still looks
					random, still terminates, still returns every card. It is also wrong,
					and you cannot see it in a single run. You can see it in{" "}
					{trials.toLocaleString("en-GB")}.
				</p>
			</header>

			<figure className="flex flex-col gap-4">
				<div className="grid gap-6 sm:grid-cols-2 sm:gap-8">
					<Facet
						title="Fisher-Yates"
						code="j ← random 0…i"
						ratios={fisherYates}
					/>
					<Facet
						title="Naive"
						code="j ← random 0…n−1"
						ratios={naive}
						label={worst}
					/>
				</div>

				<figcaption className="text-pretty text-xs leading-5 text-muted-foreground">
					Each bar is how often ♠2 — the card that starts at index 0 — finishes
					at that index, divided by how often a uniform shuffle would put it
					there. Level ground at 1 is correct. Both variants ran the same{" "}
					{trials.toLocaleString("en-GB")} trials from the same seed.
				</figcaption>
			</figure>

			<p className="max-w-2xl text-pretty text-sm leading-6 text-muted-foreground">
				Fisher-Yates is flat. The naive version leaves the first card exactly
				where it started{" "}
				<strong className="font-semibold text-foreground">
					{naive[worst].toFixed(1)}× too often
				</strong>{" "}
				and decays from there — cards drift towards the front of the deck,
				monotonically, in a way anyone can read off the chart without knowing
				the proof. The extra draws are not harmless: shuffling n cards with n
				choices each gives n<sup>n</sup> equally likely paths, and n<sup>n</sup>{" "}
				does not divide by n!, so the orderings cannot come out even.
			</p>

			<BiasTable fisherYates={fisherYates} naive={naive} />
		</section>
	);
}

function Facet({
	title,
	code,
	ratios,
	label,
}: {
	title: string;
	/** The one line of the loop this facet changes. */
	code: string;
	ratios: number[];
	/** Index to label permanently, for the value the story is about. */
	label?: number;
}) {
	return (
		<div className="flex flex-col gap-3">
			<div className="flex flex-col gap-0.5">
				<h3 className="text-sm font-semibold">{title}</h3>
				<code className="font-mono text-xs text-muted-foreground">{code}</code>
			</div>

			{/* Headroom for the tooltip that sits above the tallest bar. */}
			<div className="flex gap-1.5 pt-6">
				<div className="relative h-40 w-4 shrink-0">
					{TICKS.map((tick) => (
						<span
							key={tick}
							aria-hidden="true"
							className="absolute right-0 translate-y-1/2 font-mono text-[0.6rem] text-muted-foreground/70 tabular-nums"
							style={{ bottom: `${(tick / DOMAIN_MAX) * 100}%` }}
						>
							{tick}
						</span>
					))}
				</div>

				<div className="min-w-0 flex-1">
					<div className="relative h-40">
						{TICKS.map((tick) => (
							<span
								key={tick}
								aria-hidden="true"
								className={cn(
									"absolute inset-x-0 h-px",
									// The uniform rate is the reference the eye measures
									// against, so it reads a step above the rest of the grid.
									tick === 1 ? "bg-foreground/25" : "bg-foreground/8",
								)}
								style={{ bottom: `${(tick / DOMAIN_MAX) * 100}%` }}
							/>
						))}

						<ol
							aria-label={`${title}: rate against uniform, by final index`}
							className="absolute inset-0 flex items-end gap-0.5"
						>
							{ratios.map((ratio, index) => {
								const height = `${(ratio / DOMAIN_MAX) * 100}%`;
								const isLabelled = index === label;

								return (
									<li
										// Buckets are fixed positions, so the index is the identity.
										// biome-ignore lint/suspicious/noArrayIndexKey: positions are stable
										key={index}
										className="group relative flex h-full flex-1 items-end justify-center"
									>
										{/* Capped so the band's leftover stays as air. */}
										<div
											role="img"
											aria-label={`Index ${index}: ${ratio.toFixed(2)} times the uniform rate`}
											className="w-full max-w-6 rounded-t-[4px] bg-sky-600"
											style={{ height }}
										/>
										<span
											aria-hidden="true"
											className={cn(
												"pointer-events-none absolute left-1/2 z-10 -translate-x-1/2 whitespace-nowrap font-mono text-[0.6rem] tabular-nums",
												isLabelled
													? "font-semibold text-foreground"
													: "rounded-md bg-popover px-1.5 py-0.5 text-popover-foreground opacity-0 shadow-sm ring-1 ring-foreground/10 transition-opacity group-hover:opacity-100",
											)}
											style={{ bottom: `calc(${height} + 0.3rem)` }}
										>
											{isLabelled
												? `${ratio.toFixed(2)}×`
												: `${index} · ${ratio.toFixed(2)}×`}
										</span>
									</li>
								);
							})}
						</ol>
					</div>

					<ol className="mt-1.5 flex gap-0.5" aria-hidden="true">
						{ratios.map((_, index) => (
							<li
								// biome-ignore lint/suspicious/noArrayIndexKey: positions are stable
								key={index}
								className="min-w-0 flex-1 text-center font-mono text-[0.6rem] text-muted-foreground tabular-nums"
							>
								{index}
							</li>
						))}
					</ol>
					<p className="mt-1 text-center font-mono text-[0.6rem] text-muted-foreground/70">
						final index of ♠2
					</p>
				</div>
			</div>
		</div>
	);
}

function BiasTable({
	fisherYates,
	naive,
}: {
	fisherYates: number[];
	naive: number[];
}) {
	const rows = [
		{ label: "Fisher-Yates", ratios: fisherYates },
		{ label: "Naive", ratios: naive },
	];

	return (
		<details className="rounded-lg border border-border">
			<summary className="cursor-pointer px-3 py-2 text-xs text-muted-foreground">
				Show the numbers
			</summary>
			<div className="overflow-x-auto border-t border-border">
				<table className="w-full border-collapse text-left text-xs">
					<caption className="sr-only">
						Observed frequency divided by the uniform rate, by the final index
						of ♠2.
					</caption>
					<thead>
						<tr className="text-muted-foreground">
							<th scope="col" className="px-3 py-2 font-medium">
								final index
							</th>
							{fisherYates.map((_, index) => (
								<th
									// biome-ignore lint/suspicious/noArrayIndexKey: positions are stable
									key={index}
									scope="col"
									className="px-2 py-2 text-right font-mono font-medium tabular-nums"
								>
									{index}
								</th>
							))}
						</tr>
					</thead>
					<tbody>
						{rows.map((row) => (
							<tr key={row.label} className="border-t border-border">
								<th
									scope="row"
									className="px-3 py-2 text-left font-medium whitespace-nowrap"
								>
									{row.label}
								</th>
								{row.ratios.map((ratio, index) => (
									<td
										// biome-ignore lint/suspicious/noArrayIndexKey: positions are stable
										key={index}
										className="px-2 py-2 text-right font-mono text-muted-foreground tabular-nums"
									>
										{ratio.toFixed(2)}
									</td>
								))}
							</tr>
						))}
					</tbody>
				</table>
			</div>
		</details>
	);
}
