import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi, type Mock } from "vitest";
import { TranscriptionPanel } from "../TranscriptionPanel";
import { RecordingDetail } from "../RecordingDetail";
import type { TranscriptSegment, Recording } from "../../types";

const MOCK_SEGMENTS: TranscriptSegment[] = [
  { id: "seg-1", speaker: "Doctor", text: "How are you feeling today?", startTime: 0.0, endTime: 3.2 },
  { id: "seg-2", speaker: "Patient", text: "I have been having headaches.", startTime: 3.5, endTime: 7.8 },
  { id: "seg-3", speaker: "Doctor", text: "Let me check your blood pressure.", startTime: 8.0, endTime: 12.5 },
];

const MOCK_RECORDING: Recording = {
  id: "rec-1",
  title: "Test Recording",
  date: "2025-03-15T09:30:00Z",
  duration: 60,
  audioUrl: "/audio/rec-1.mp3",
};

vi.mock("../../hooks/useTranscription", () => ({
  useTranscription: vi.fn(() => ({
    segments: MOCK_SEGMENTS,
    loading: false,
    error: null,
  })),
}));

describe("TranscriptionPanel — active segment highlighting", () => {
  const onSeek = vi.fn();

  afterEach(() => {
    onSeek.mockClear();
  });

  it("highlights the segment whose time range contains currentTime", () => {
    render(
      <TranscriptionPanel recordingId="rec-1" currentTime={1.5} onSeek={onSeek} />
    );

    const seg1Row = screen.getByText("How are you feeling today?").closest("[role='button']")!;
    expect(seg1Row).toHaveClass("bg-white/10");

    const seg2Row = screen.getByText("I have been having headaches.").closest("[role='button']")!;
    expect(seg2Row).not.toHaveClass("bg-white/10");
  });

  it("highlights a different segment when currentTime changes", () => {
    const { rerender } = render(
      <TranscriptionPanel recordingId="rec-1" currentTime={1.5} onSeek={onSeek} />
    );

    const seg1Row = screen.getByText("How are you feeling today?").closest("[role='button']")!;
    expect(seg1Row).toHaveClass("bg-white/10");

    rerender(
      <TranscriptionPanel recordingId="rec-1" currentTime={5.0} onSeek={onSeek} />
    );

    expect(seg1Row).not.toHaveClass("bg-white/10");
    const seg2Row = screen.getByText("I have been having headaches.").closest("[role='button']")!;
    expect(seg2Row).toHaveClass("bg-white/10");
  });

  it("highlights no segment when currentTime falls between segments", () => {
    render(
      <TranscriptionPanel recordingId="rec-1" currentTime={3.3} onSeek={onSeek} />
    );

    const buttons = screen.getAllByRole("button");
    const segmentRows = buttons.filter((btn) =>
      btn.querySelector(".font-mono") && btn.querySelector("p")
    );

    segmentRows.forEach((row) => {
      expect(row).not.toHaveClass("bg-white/10");
    });
  });

  it("highlights the segment at exact startTime boundary", () => {
    render(
      <TranscriptionPanel recordingId="rec-1" currentTime={3.5} onSeek={onSeek} />
    );

    const seg2Row = screen.getByText("I have been having headaches.").closest("[role='button']")!;
    expect(seg2Row).toHaveClass("bg-white/10");
  });

  it("highlights the segment at exact endTime boundary", () => {
    render(
      <TranscriptionPanel recordingId="rec-1" currentTime={7.8} onSeek={onSeek} />
    );

    const seg2Row = screen.getByText("I have been having headaches.").closest("[role='button']")!;
    expect(seg2Row).toHaveClass("bg-white/10");
  });
});

describe("TranscriptionPanel — click to seek", () => {
  const onSeek = vi.fn();

  afterEach(() => {
    onSeek.mockClear();
  });

  it("calls onSeek with the segment startTime when a segment is clicked", async () => {
    const user = userEvent.setup();
    render(
      <TranscriptionPanel recordingId="rec-1" currentTime={0} onSeek={onSeek} />
    );

    await user.click(screen.getByText("I have been having headaches."));
    expect(onSeek).toHaveBeenCalledWith(3.5);
  });

  it("calls onSeek with the segment startTime for each clicked segment", async () => {
    const user = userEvent.setup();
    render(
      <TranscriptionPanel recordingId="rec-1" currentTime={0} onSeek={onSeek} />
    );

    await user.click(screen.getByText("Let me check your blood pressure."));
    expect(onSeek).toHaveBeenCalledWith(8.0);

    await user.click(screen.getByText("How are you feeling today?"));
    expect(onSeek).toHaveBeenCalledWith(0.0);
  });

  it("calls onSeek with group first segment time when speaker group area is clicked", async () => {
    const user = userEvent.setup();
    render(
      <TranscriptionPanel recordingId="rec-1" currentTime={0} onSeek={onSeek} />
    );

    const patientBadge = screen.getByText("Patient");
    const speakerGroup = patientBadge.closest("[role='button']") as HTMLElement;

    await user.click(speakerGroup);
    expect(onSeek).toHaveBeenCalledWith(3.5);
  });
});

describe("RecordingDetail — audio-transcript integration", () => {
  it("seeks audio when a transcript segment is clicked", async () => {
    const user = userEvent.setup();
    render(<RecordingDetail recording={MOCK_RECORDING} />);

    const audio = document.querySelector("audio")!;
    expect(audio.currentTime).toBe(0);

    await user.click(screen.getByText("I have been having headaches."));

    expect(audio.currentTime).toBe(3.5);
  });

  it("updates active segment when audio timeupdate fires", async () => {
    render(<RecordingDetail recording={MOCK_RECORDING} />);

    const audio = document.querySelector("audio")!;

    Object.defineProperty(audio, "currentTime", {
      writable: true,
      value: 5.0,
    });
    audio.dispatchEvent(new Event("timeupdate"));

    const seg2Row = await screen.findByText("I have been having headaches.");
    expect(seg2Row.closest("[role='button']")).toHaveClass("bg-white/10");
  });
});
