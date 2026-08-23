import { cn } from "@/lib/utils";

export type LegendItem = {
	label: string;
	/** Swatch colours, e.g. `bg-amber-500/20 ring-amber-500`. */
	className: string;
};

export function Legend({ items }: { items: LegendItem[] }) {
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
