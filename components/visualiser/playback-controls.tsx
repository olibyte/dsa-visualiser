import {
	ChevronLeftIcon,
	ChevronRightIcon,
	PauseIcon,
	PlayIcon,
	RotateCcwIcon,
} from "lucide-react";
import type { ReactNode } from "react";

import { Button } from "@/components/ui/button";

const SPEEDS = [0.25, 0.5, 1, 2] as const;

type Icon = typeof PlayIcon;

/**
 * What the play button should say and show, given where the playhead is. The
 * verb for a run that has not started yet is the algorithm's to name.
 */
export function primaryAction(
	idleLabel: string,
	{
		isIdle,
		isPlaying,
		isFinished,
	}: { isIdle: boolean; isPlaying: boolean; isFinished: boolean },
): { label: string; Icon: Icon } {
	if (isIdle) return { label: idleLabel, Icon: PlayIcon };
	if (isPlaying) return { label: "Pause", Icon: PauseIcon };
	if (isFinished) return { label: "Replay", Icon: RotateCcwIcon };
	return { label: "Resume", Icon: PlayIcon };
}

export function PlaybackControls({
	primaryLabel,
	PrimaryIcon,
	onPrimary,
	secondaryLabel,
	SecondaryIcon,
	onSecondary,
	extra,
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
	PrimaryIcon: Icon;
	onPrimary: () => void;
	secondaryLabel: string;
	SecondaryIcon: Icon;
	onSecondary: () => void;
	/** Algorithm-specific control sitting beside the secondary button. */
	extra?: ReactNode;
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
			<Button size="lg" variant="outline" onClick={onSecondary}>
				<SecondaryIcon data-icon="inline-start" />
				{secondaryLabel}
			</Button>
			{extra}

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
