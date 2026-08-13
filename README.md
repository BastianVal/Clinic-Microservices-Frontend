# Clinic Frontend

Web application for managing the basic operations of a clinic. It is the React client for the **Clinic Microservices** project and consumes all backend services through the API Gateway.

## Features

- Login with JWT authentication.
- Role-based protected views.
- Daily and weekly schedules for coordinators and doctors.
- Appointment creation, editing, and cancellation.
- Management of doctors, coordinators, patients, rooms, and specialties.
- Coordinator schedule filtering by doctor.

## Roles

- `ROLE_COORDINATOR`: manages staff, patients, catalogs, and appointments.
- `ROLE_DOCTOR`: views their schedule and the patient information they are allowed to access.
- `ROLE_ADMIN`: can access the main coordinator dashboard when this role is returned by the backend.

The backend performs the final authorization checks. Protected frontend routes only control navigation within the application.

## Tech Stack

- React 19 and Vite
- Material UI
- React Router
- TanStack Query
- Axios
- React Big Calendar and date-fns
- pnpm

## Requirements

- Node.js 20.19 or later
- pnpm 11
- The Clinic Microservices backend running locally

By default, the backend API Gateway runs at `http://localhost:8080`. The Vite development server normally runs at `http://localhost:5173`.

## Installation

Clone or download this repository and install its dependencies:

```bash
pnpm install
```

Create your local configuration file from the provided example.

On PowerShell:

```powershell
Copy-Item .env.example .env
```

On macOS or Linux:

```bash
cp .env.example .env
```

The default configuration is:

```env
VITE_API_URL=http://localhost:8080
```

Change this URL if the API Gateway runs on a different host or port. Local `.env` files must not be committed to the repository.

## Running Locally

First, start the backend by following the instructions in its repository. Then run the frontend:

```bash
pnpm dev
```

Open the address displayed by Vite, normally `http://localhost:5173`.

A coordinator or doctor account must exist in the backend before you can log in. The initial coordinator is configured when Clinic Microservices starts; this frontend does not include default credentials.

## Available Commands

```bash
pnpm dev       # Start the development server
pnpm lint      # Run static code analysis
pnpm build     # Create a production build in dist/
pnpm preview   # Preview the production build
```

## Project Structure

```text
src/
├── components/   # Modals, navigation, and route protection
├── context/      # Authentication state
├── pages/        # Main pages and dashboards
├── services/     # HTTP client and API configuration
└── styles/       # Calendar-specific styles
```

## Authentication

After login, the JWT and basic user information are stored in `localStorage`. An Axios interceptor adds the `Authorization: Bearer <token>` header to API requests.

The backend is responsible for validating the token and user permissions.

## Build and Deployment

Generate the static production files with:

```bash
pnpm build
```

The output is written to `dist/`. Because the application uses `BrowserRouter`, the hosting server must redirect unknown routes to `index.html`. `VITE_API_URL` must also be configured before creating the build, and the frontend origin must be allowed by the API Gateway.
