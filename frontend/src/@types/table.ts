import type { ReactNode } from 'react';

interface TableColumn {
  id: string;
  label: string;
  className?: string;
}

type TableRow = {
  [key: string]: {
    content: ReactNode;
    sortValue?: string | number;
  };
};

export type { TableColumn, TableRow };
