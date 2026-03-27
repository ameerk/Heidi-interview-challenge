import { useState } from "react";
import type { Recording } from "./types";
import { useRecordings } from "./hooks/useRecordings";
import { RecordingList } from "./components/RecordingList";
import { RecordingDetail } from "./components/RecordingDetail";

function App() {
  const { recordings, loading, error } = useRecordings();
  const [selected, setSelected] = useState<Recording | null>(null);

  return (
    <div className="h-screen flex flex-col">
      <nav className="shrink-0 flex items-center gap-3 px-5 py-3 border-b border-gray-800 bg-gray-900/80">
        <svg
          className="w-5 h-5 text-indigo-400"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"
          />
        </svg>
        <h1 className="text-base font-semibold text-gray-100">
          Transcription Viewer
        </h1>
      </nav>

      <div className="flex flex-1 min-h-0">
        {/* Sidebar */}
        <aside className="w-80 shrink-0 border-r border-gray-800 bg-gray-900/50 flex flex-col">
          <div className="p-4 border-b border-gray-800">
            <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
              Recordings
            </h2>
          </div>

          <div className="flex-1 overflow-y-auto">
            {loading && (
              <div className="flex items-center justify-center py-12 text-sm text-gray-500">
                Loading recordings…
              </div>
            )}
            {error && (
              <div className="px-5 py-8 text-sm text-red-400 text-center">
                {error}
              </div>
            )}
            {!loading && !error && (
              <RecordingList
                recordings={recordings}
                selectedId={selected?.id ?? null}
                onSelect={setSelected}
              />
            )}
          </div>
        </aside>

        {/* Detail panel */}
        <main className="flex-1 overflow-y-auto">
          {selected ? (
            <RecordingDetail key={selected.id} recording={selected} />
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-gray-600">
              <svg
                className="w-14 h-14 mb-3 text-gray-800"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2z"
                />
              </svg>
              <p className="text-sm">Select a recording to view details</p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export default App;
