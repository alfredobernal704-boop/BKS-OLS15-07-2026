export type EventKind =
  | "earthquake"
  | "wildfire"
  | "storm"
  | "volcano"
  | "flood"
  | "cyclone"
  | "satellite"
  | "news"
  | "weather";

export type Severity = "critical" | "high" | "medium" | "low" | "info";

export interface LiveEvent {
  id: string;
  kind: EventKind;
  title: string;
  summary?: string;
  severity: Severity;
  lng: number;
  lat: number;
  place?: string;
  country?: string;
  continent?: string;
  source: string;
  verified: boolean;
  time: string; // ISO
  extra?: Record<string, unknown>;
}

export type Module =
  | "events"
  | "weather"
  | "satellites"
  | "news"
  | "sos"
  | "local";
