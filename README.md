# Project Notes

## Repository Layout

- `frontend/`: React + TypeScript + Vite application code (previously at repo root)
- `etl/`: ETL notebooks, docs, and data-processing assets

This repository uses npm workspaces with package-local commands.

Run frontend commands from `frontend/`:

- `cd frontend && npm run dev`
- `cd frontend && npm run build`
- `cd frontend && npm run lint`
- `cd frontend && npm run preview`

Run ETL notebook command from `etl/`:

- `cd etl && npm run notebook`

- Bikeway segment data is currently being grouped by a multi-key of (`street_name`, `completion_year`, and `status`).
