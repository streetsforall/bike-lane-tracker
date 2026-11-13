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

// Source names written by the ETL (etl/src/bike_networks/constants.py Source enum)
type SourceName = 'Bike Network' | 'Slow Streets' | 'Baserow';

// Shape of data/pipelineMetadata.json; timestamps are UTC ISO strings
interface PipelineMetadata {
  processedAt: string;
  sourceUpdatedAt: Record<string, Partial<Record<SourceName, string>>>;
}

export type { DataSource, DataSourceEntry, SourceName, PipelineMetadata };
