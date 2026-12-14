# FitMate

FitMate is a social networking application designed to help people who train at the gym find workout partners or personal trainers.

## System Purpose

The goal of the project is to create a social network that helps people who work out at the gym find a workout partner or a personal trainer.

Users will be able to create an account and a personal profile. In their profile, they will be able to specify their personal fitness goals, experience, gym, preferred workout time, and other useful information.

Users will be shown profiles of other users based on selected filters. While viewing a profile, a user will be able to express interest in another person or skip the profile. If two users express interest in each other, they will be able to communicate with each other through messages.

The platform will also allow users to search for personal trainers. Trainers will be able to create a special trainer profile where they can provide information about their qualifications, specialization, experience, and other relevant details. Users will be able to choose a suitable trainer and send them a message.

The system will consist of a client application and an API. It will be used by athletes, personal trainers, and administrators.

## Functional Requirements

### Unregistered User

An unregistered user will be able to:

1. View the platform's landing page.
2. Register in the system.

### Registered User (Athlete)

A registered user will be able to:

1. Log in to the system.
2. Log out of the system.
3. View their profile.
4. Edit their profile information.
5. View other users' profiles based on selected filters.
6. Express interest in another user.
7. Skip an unwanted user profile.
8. View mutual matches and their profiles.
9. Exchange messages with users they have matched with.
10. View a list of trainers based on selected filters.
11. View a selected trainer's profile.

### Trainer

A trainer will be able to:

1. Log in to the system.
2. Log out of the system.
3. View their profile.
4. Edit their profile.
5. View users who are interested in the trainer and their profiles.
6. Exchange messages with interested users.

### Administrator

An administrator will be able to:

1. Log in to the system.
2. Log out of the system.
3. View the list of athletes and trainers.
4. Manage athletes and trainers by editing their information or removing them.

## Technologies

- **Go 1.26** with `net/http` for the backend API.
- **PostgreSQL 17** with `pgx` for database access.
- **JWT** for authentication and role-based access control.
- **bcrypt** for password hashing.
- **Docker and Docker Compose** for running the API and database.
- **OpenAPI 3.0** for API documentation.
- **Postman** for API testing.

## Running the Project

Install **Git** and **Docker Desktop**. Start Docker Desktop before running the commands below. These examples use PowerShell on Windows.

1. **Download the project:**

   ```powershell
   git clone https://github.com/Tautris404/fitmate.git
   cd fitmate
   ```

   If you already have the project, open a terminal in the repository root, which contains `docker-compose.yml`.

2. **Create the environment file:**

   ```powershell
   Copy-Item .env.example .env
   ```

   Open `.env` and configure the database credentials, ports and token settings. `JWT_SECRET` must contain at least 32 bytes.

3. **Build and start the frontend, API and database:**

   ```powershell
   docker compose up --build -d
   ```

   Run this command from the repository root. Docker builds the React frontend and Go backend, then starts Nginx, the API and PostgreSQL in the background. The first build may take a few minutes.

   On the first database startup, the SQL files in `backend/database/migrations` create the schema and insert the initial data. Initialization runs only when the database volume is empty.

4. **Open the application:**

   Open `http://localhost:8081` (or the `UI_PORT` configured in `.env`). React routes work when opened directly or refreshed. Nginx forwards `/api/*` to the backend without the `/api` prefix and serves `/uploads/*` through the backend. No local Node.js or Go installation is required for Docker.

   **Access the API directly:**

   Open `http://localhost:<API_PORT>/gyms` in a browser or Postman, replacing `<API_PORT>` with the value configured in `.env`.

After changing frontend or backend code, run `docker compose up --build -d` again to rebuild it.

The 100 seed users each have two photos (`test-user-<id>-1.jpg` and `-2.jpg`), stored in `backend/database/seed-images` (Unsplash photos, credits in `CREDITS.md` there). On every start the backend copies any of them that are missing into the uploads volume; photos uploaded through the API are never overwritten.

To stop the project:

```powershell
docker compose down
```

The database and uploaded images remain stored in Docker volumes.

## React Frontend

The frontend uses React, TypeScript, React Router and CSS Modules. It follows the same broad organization as the Eneba UI: page code stays together, reusable parts live in `components`, API requests in `services`, and sessions in `state`.

```text
frontend/
  Dockerfile                # Node build, then Nginx serving static files
  nginx.conf                # React routes, API and uploads proxy
  src/
    components/
      account/              # Account type, credentials and initial photos
      layout/               # Header, footer and MainLayout
      profile/              # Shared profile fields, photo UI and selectors
      reviews/              # Review list, editor and reviews dialog
      ui/                   # Buttons/styles, dropdown, calendar, modal, pagination
    hooks/                  # Shared popup, photo preview and photo editing logic
    pages/
      admin/
        users/              # User management pages, dialogs and hooks
        gyms/               # Gym management pages, dialogs and hooks
      auth/
        login/              # Login page and its logic
        register/           # Registration page and its logic
      home/
      partners/
      matches/              # Mutual matches page and loading hook
      profile/
      trainers/
    services/               # HTTP calls and response handling
    state/                  # Session persistence and token refresh
    styles/                 # Global colors, sizes, fonts and transitions
    types/                  # API request and response types
    utils/                  # Form data, validation, dates and multipart bodies
    App.tsx                 # Routes
    main.tsx                # React entry point
```

`ProfileFormFields` composes the shared profile, preferences, specialization, gym and workout-time sections. Registration and administrator account creation share `components/account` and `utils/registrationForm.ts`. Profile updates use `utils/profileForm.ts`; multipart requests share `utils/requestBodies.ts`. Photo editing is shared through `hooks/useEditPhotos.ts`. Page-specific hooks remain alongside their pages. The project avoids unused locals and parameters through TypeScript checks.

Registration sends `multipart/form-data`: `data` contains JSON and `images` contains 1–6 files. Specializations are loaded from `GET /specializations`. `GET /gyms` uses the session token when available and returns the user's gyms first, then the rest; trainer browsing selects the first returned gym without an additional profile request. Profile editing and administrator forms use the same fields and selectors.

Registration logs in through `POST /auth/login` after account creation. `state/session.ts` persists tokens and email under `fitmate.session` in localStorage. Passwords and form data are not persisted. Protected API calls refresh expired access tokens and store rotated refresh tokens.

For local development with hot reload, install Node.js 22.12+ (or a supported newer release), start the Docker services, then run:

```powershell
cd frontend
npm ci
npm run dev
```

Use the Vite address printed in the terminal. Vite proxies `/api` and `/uploads` to `http://127.0.0.1:8080`; set `API_PROXY_TARGET` in `frontend/.env` if the backend port differs. The Docker UI uses port 8081 by default, so it can run alongside Vite. Docker uses same-origin requests through Nginx and does not need `VITE_API_BASE_URL`.

To check the frontend build:

```powershell
cd frontend
npm run build
```

API requests can be checked with the Postman collection described below. Keep `backend/tests/fixtures/profile.png`: the collection uses it for image uploads.

Athletes and trainers can open `/matches` from the header. Authenticated `GET /matches` returns only `match` and `trainer` chats where the current user is a participant, with the other participant's public summary and photos, newest first. The response includes the chat type and partner role; trainer age is null. Messages are excluded.

## API Documentation

Database seed data and API enum values use English: genders are `male`, `female`, `other`; partner gender preference also accepts `all`; role names are `athlete`, `trainer`, `administrator`; swipe actions are `like` and `dislike`. Numeric role IDs remain 1, 2 and 3.

The [OpenAPI specification](docs/fitmate-api.yaml) describes the implemented endpoints, request bodies, responses and access restrictions.

## Running Postman Tests

Start the project using the instructions above, then open the Postman desktop application.

1. Import [fitmate-postman-tests.json](backend/tests/fitmate-postman-tests.json).
2. In Postman settings, set the [working directory](https://learning.postman.com/docs/getting-started/installation/settings/working-directory) to the repository root, which contains `docker-compose.yml`.
3. Open the `fitmate tests` collection and select **Run**. Use **1 iteration**, **0 ms delay** and keep all requests selected in their existing order.
4. Start the run and view the results.
