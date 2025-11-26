export interface PopupInfo {
  longitude: number;
  latitude: number;
  name: string;
  status: Status;
  miles: number;
  start: string;
  end: string;
}

export const Status = {
  complete: 'Completed',
  construction: 'Under Construction',
  planning: 'In Planning',
  stalled: 'Stalled',
} as const;
export type Status = keyof typeof Status;
