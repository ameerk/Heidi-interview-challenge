import { useEffect, useRef } from "react";
import type { TranscriptSegment } from "../types";
import { formatTimestamp } from "../utils/format";
import { useTranscription } from "../hooks/useTranscription";

const SPEAKER_STYLES: Record<string, { bg: string; text: string; badge: string }> = {};
const PALETTE = [
  { bg: "bg-indigo-500/10", text: "text-indigo-300", badge: "bg-indigo-500/20 text-indigo-300" },
  { bg: "bg-emerald-500/10", text: "text-emerald-300", badge: "bg-emerald-500/20 text-emerald-300" },
  { bg: "bg-amber-500/10", text: "text-amber-300", badge: "bg-amber-500/20 text-amber-300" },
  { bg: "bg-rose-500/10", text: "text-rose-300", badge: "bg-rose-500/20 text-rose-300" },
  { bg: "bg-cyan-500/10", text: "text-cyan-300", badge: "bg-cyan-500/20 text-cyan-300" },
];

function getSpeakerStyle(speaker: string) {
  if (!SPEAKER_STYLES[speaker]) {
    const idx = Object.keys(SPEAKER_STYLES).length % PALETTE.length;
    SPEAKER_STYLES[speaker] = PALETTE[idx];
  }
  return SPEAKER_STYLES[speaker];
}

interface SegmentRowProps {
  segment: TranscriptSegment;
  isActive: boolean;
  onSeek: (time: number) => void;
}

function SegmentRow({ segment, isActive, onSeek }: SegmentRowProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isActive && ref.current) {
      ref.current.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }, [isActive]);

  return (
    <div
      ref={ref}
      role="button"
      tabIndex={0}
      onClick={(e) => { e.stopPropagation(); onSeek(segment.startTime); }}
      onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.stopPropagation(); onSeek(segment.startTime); } }}
      className={`flex gap-3 rounded-md px-3 py-2 -mx-1 transition-colors cursor-pointer select-none ${
        isActive
          ? "bg-white/10 ring-1 ring-indigo-500/40"
          : "hover:bg-white/8"
      }`}
    >
      <span className="shrink-0 text-[11px] font-mono text-gray-600 pt-0.5 w-10 text-right">
        {formatTimestamp(segment.startTime)}
      </span>
      <p className={`text-sm leading-relaxed transition-colors ${isActive ? "text-gray-100" : "text-gray-300"}`}>
        {segment.text}
      </p>
    </div>
  );
}

interface SpeakerGroupProps {
  speaker: string;
  segments: TranscriptSegment[];
  activeSegmentId: string | null;
  onSeek: (time: number) => void;
}

function SpeakerGroup({ speaker, segments, activeSegmentId, onSeek }: SpeakerGroupProps) {
  const style = getSpeakerStyle(speaker);

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onSeek(segments[0].startTime)}
      onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") onSeek(segments[0].startTime); }}
      className={`rounded-lg ${style.bg} p-4 cursor-pointer transition-colors hover:bg-white/5`}
    >
      <div className="flex items-center gap-2 mb-2">
        <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${style.badge}`}>
          {speaker}
        </span>
        <span className="text-xs text-gray-600 font-mono">
          {formatTimestamp(segments[0].startTime)}
        </span>
      </div>
      <div className="space-y-1">
        {segments.map((seg) => (
          <SegmentRow
            key={seg.id}
            segment={seg}
            isActive={seg.id === activeSegmentId}
            onSeek={onSeek}
          />
        ))}
      </div>
    </div>
  );
}

function groupBySpeaker(segments: TranscriptSegment[]) {
  const groups: { speaker: string; segments: TranscriptSegment[] }[] = [];

  for (const seg of segments) {
    const last = groups[groups.length - 1];
    if (last && last.speaker === seg.speaker) {
      last.segments.push(seg);
    } else {
      groups.push({ speaker: seg.speaker, segments: [seg] });
    }
  }

  return groups;
}

function findActiveSegmentId(
  segments: TranscriptSegment[],
  currentTime: number
): string | null {
  for (const seg of segments) {
    if (currentTime >= seg.startTime && currentTime <= seg.endTime) {
      return seg.id;
    }
  }
  return null;
}

interface TranscriptionPanelProps {
  recordingId: string;
  currentTime: number;
  onSeek: (time: number) => void;
}

export function TranscriptionPanel({ recordingId, currentTime, onSeek }: TranscriptionPanelProps) {
  const { segments, loading, error } = useTranscription(recordingId);

  const activeSegmentId = findActiveSegmentId(segments, currentTime);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12 text-sm text-gray-500">
        Loading transcription…
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-lg bg-red-500/10 border border-red-500/20 p-4 text-sm text-red-400">
        Failed to load transcription: {error}
      </div>
    );
  }

  if (segments.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-gray-600">
        <p className="text-sm">No transcription available</p>
      </div>
    );
  }

  const groups = groupBySpeaker(segments);

  return (
    <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-1">
      {groups.map((group, i) => (
        <SpeakerGroup
          key={i}
          speaker={group.speaker}
          segments={group.segments}
          activeSegmentId={activeSegmentId}
          onSeek={onSeek}
        />
      ))}
    </div>
  );
}
