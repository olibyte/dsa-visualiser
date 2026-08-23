import { Pseudocode } from "@/components/visualiser/pseudocode";
import {
	PSEUDOCODE,
	type PseudoLineId,
	type StackFrame,
} from "@/lib/quicksort";

export function QuicksortPseudocode({
	activeLine,
	frames,
}: {
	activeLine: PseudoLineId | null;
	frames: StackFrame[];
}) {
	// Only the top frame runs. Every frame below it is parked on the line that
	// called downwards, waiting for its callee to return.
	const suspended = new Map<PseudoLineId, number>();
	for (const frame of frames.slice(0, -1)) {
		suspended.set(frame.line, (suspended.get(frame.line) ?? 0) + 1);
	}

	const top = frames[frames.length - 1];

	return (
		<Pseudocode
			lines={PSEUDOCODE}
			activeLine={activeLine}
			activeFn={top ? top.kind : null}
			suspended={suspended}
			footnote="▸ running now · ⋯ paused, waiting for a nested call to return"
		/>
	);
}
