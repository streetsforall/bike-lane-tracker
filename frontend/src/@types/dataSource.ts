type DataSource = {
  label: string;
  url?: string;
  updatedAt: string;
};

type DataSourceEntry = {
  id: string;
  title: string;
  sources: DataSource[];
  notes?: string;
};

export type { DataSource, DataSourceEntry };
