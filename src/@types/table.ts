import type { ReactNode } from 'react';

export interface TableColumn {
  id: string;
  label: string;
}

export type TableRow = {
  [key: string]: {
    content: ReactNode;
    sortValue?: string | number;
  };
};
