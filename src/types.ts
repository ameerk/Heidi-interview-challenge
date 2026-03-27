export interface Recording {
  id: string;
  title: string;
  date: string;
  duration: number;
  audioUrl: string;
}

export interface TranscriptSegment {
  id: string;
  speaker: string;
  text: string;
  startTime: number;
  endTime: number;
}
