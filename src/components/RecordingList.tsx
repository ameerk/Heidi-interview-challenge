import type { Recording } from "../types";
import { formatDuration, formatDate } from "../utils/format";

interface RecordingListProps {
  recordings: Recording[];
  selectedId: string | null;
  onSelect: (recording: Recording) => void;
}

export function RecordingList({
  recordings,
  selectedId,
  onSelect,
}: RecordingListProps) {
  return (
    <ul className="divide-y divide-gray-800">
      {recordings.map((rec) => {
        const isSelected = rec.id === selectedId;
        return (
          <li key={rec.id}>
            <button
              onClick={() => onSelect(rec)}
              className={`w-full text-left px-5 py-4 transition-colors cursor-pointer ${
                isSelected
                  ? "bg-indigo-500/10 border-l-2 border-l-indigo-500"
                  : "border-l-2 border-l-transparent hover:bg-gray-800/40"
              }`}
            >
              <p
                className={`text-sm font-medium ${isSelected ? "text-indigo-300" : "text-gray-200"}`}
              >
                {rec.title}
              </p>
              <div className="flex items-center gap-3 mt-1 text-xs text-gray-500">
                <span>{formatDate(rec.date)}</span>
                <span className="w-1 h-1 rounded-full bg-gray-700" />
                <span>{formatDuration(rec.duration)}</span>
              </div>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
