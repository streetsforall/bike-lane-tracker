import type { ReactNode } from 'react';

interface TableColumn {
  id: string;
  label: string;
  className?: string;
  sortable?: boolean;
}

type TableRow = {
  [key: string]: {
    content: ReactNode;
    sortValue?: string | number | null;
  };
};

export type { TableColumn, TableRow };
