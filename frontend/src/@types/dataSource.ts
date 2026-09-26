interface DataSource {
  label: string;
  url?: string;
  updatedAt: string;
}

interface DataSourceEntry {
  id: string;
  title: string;
  sources: DataSource[];
  notes?: string;
}

export type { DataSource, DataSourceEntry };
