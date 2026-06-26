# Flowtrium Frontend

Flowtrium Frontend — A modern workforce and project management platform built to streamline team collaboration, task tracking, approvals, and project execution with a clean and scalable UI.

## Tech Stack

- **Framework**: Next.js (App Router)
- **Language**: TypeScript
- **Styling**: Vanilla CSS / Tailwind CSS (if configured)
- **State/Query Management**: React Query / hook-form / Zod
- **Icons**: Lucide React

## Getting Started

### Prerequisites

- Node.js (v18+)
- Backend running locally or hosted

### Installation

1. Install dependencies:
   ```bash
   npm install
   ```

2. Run the development server:
   ```bash
   npm run dev
   ```

3. Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Project Structure

- `src/app/` - Next.js routing and page layouts
- `src/modules/` - Feature modules (e.g., organization-settings, users-permissions) containing specific components, pages, hooks, schemas, and types.
- `public/` - Static assets and icons
