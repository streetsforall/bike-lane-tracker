# Project Notes

## Repository Layout

- `frontend/`: React + TypeScript + Vite application code (previously at repo root)
- `etl/`: ETL notebooks, docs, and data-processing assets

This repository uses npm workspaces with package-local commands.

## Frontend Node Version

- Frontend Node version is pinned via `frontend/.nvmrc`.
- Run `nvm use` inside `frontend/` before any npm command.
- Engine requirements are enforced via `frontend/package.json` (`engines`) and `frontend/.npmrc` (`engine-strict=true`).

Run frontend commands from `frontend/`:

- `cd frontend && nvm use && npm run dev`
- `cd frontend && nvm use && npm run build`
- `cd frontend && nvm use && npm run lint`
- `cd frontend && nvm use && npm run preview`

Run ETL notebook command from `etl/`:

- `cd etl && npm run notebook`

- Bikeway segment data is currently being grouped by a multi-key of (`street_name`, `completion_year`, and `status`).
