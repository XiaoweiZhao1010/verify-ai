export interface GroundingSource {
  uri: string;
  title: string;
}

export interface VerificationResponse {
  text: string;
  sources: GroundingSource[];
}

export enum VerificationStatus {
  IDLE = 'IDLE',
  VERIFYING = 'VERIFYING',
  COMPLETED = 'COMPLETED',
  ERROR = 'ERROR',
}

export interface HistoryItem {
  id: string;
  query: string;
  timestamp: number;
  response: VerificationResponse;
}
