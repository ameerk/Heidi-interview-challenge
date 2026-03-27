import type { Recording, TranscriptSegment } from "../src/types";

export const mockRecordings: Recording[] = [
  { id: "rec-1", title: "Annual Check-up — Sarah Johnson", date: "2025-03-15T09:30:00Z", duration: 847, audioUrl: "/audio/rec-1.mp3" },
  { id: "rec-2", title: "Follow-up Consultation — Mark Evans", date: "2025-03-14T14:00:00Z", duration: 432, audioUrl: "/audio/rec-2.mp3" },
];

export const mockTranscription: TranscriptSegment[] = [
  { id: "seg-1", speaker: "Doctor", text: "Good morning Sarah, how have you been feeling since your last visit?", startTime: 0.0, endTime: 3.2 },
  { id: "seg-2", speaker: "Patient", text: "Hi Doctor. Overall pretty good, but I've had some headaches lately.", startTime: 3.5, endTime: 7.8 },
  { id: "seg-3", speaker: "Doctor", text: "Let me check your blood pressure and do a quick eye exam.", startTime: 8.0, endTime: 12.5 },
  { id: "seg-4", speaker: "Patient", text: "Sounds good, thank you.", startTime: 13.0, endTime: 15.0 },
];
