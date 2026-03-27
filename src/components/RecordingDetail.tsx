import { useRef, useState, useCallback, useMemo } from "react";
import type { Recording } from "../types";
import { formatDuration, formatDate } from "../utils/format";
import { createDummyAudioUrl } from "../utils/dummyAudio";
import { TranscriptionPanel } from "./TranscriptionPanel";

interface RecordingDetailProps {
  recording: Recording;
}

export function RecordingDetail({ recording }: RecordingDetailProps) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [currentTime, setCurrentTime] = useState(0);
  const audioSrc = useMemo(() => createDummyAudioUrl(recording.duration), [recording.duration]);

  const handleTimeUpdate = useCallback(() => {
    if (audioRef.current) {
      setCurrentTime(audioRef.current.currentTime);
    }
  }, []);

  const handleSeek = useCallback((time: number) => {
    if (audioRef.current) {
      audioRef.current.currentTime = time;
      setCurrentTime(time);
    }
  }, []);

  return (
    <div className="p-6 space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-gray-100">
          {recording.title}
        </h2>
        <div className="flex items-center gap-3 mt-2 text-sm text-gray-500">
          <span>{formatDate(recording.date)}</span>
          <span className="w-1 h-1 rounded-full bg-gray-700" />
          <span>{formatDuration(recording.duration)}</span>
        </div>
      </div>

      <div className="rounded-lg bg-gray-800/50 border border-gray-700/50 p-4">
        <p className="text-xs text-gray-500 uppercase tracking-wider mb-3 font-medium">
          Audio Player
        </p>
        <audio
          ref={audioRef}
          controls
          className="w-full"
          src={audioSrc}
          onTimeUpdate={handleTimeUpdate}
        >
          Your browser does not support the audio element.
        </audio>
        <p className="mt-2 text-xs text-gray-600 italic">
          Silent placeholder audio ({formatDuration(recording.duration)})
        </p>
      </div>

      <div>
        <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">
          Transcription
        </h3>
        <TranscriptionPanel recordingId={recording.id} currentTime={currentTime} onSeek={handleSeek} />
      </div>
    </div>
  );
}
