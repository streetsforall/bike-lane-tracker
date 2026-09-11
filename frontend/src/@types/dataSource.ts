type ManuallyInput = 'Y' | 'N' | 'Partial';

type DataSourceEntry = {
  id: string;
  title: string;
  sources: string[];
  sourceUpdatedAt: string;
  lastProcessedDate: string;
  manuallyInput: ManuallyInput;
};

export type { DataSourceEntry, ManuallyInput };
