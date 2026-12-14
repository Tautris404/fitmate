# FitMate

FitMate is a social networking application designed to help people who train at the gym find workout partners or personal trainers.

The application is available at [https://fitmate.norwayeast.cloudapp.azure.com/](https://fitmate.norwayeast.cloudapp.azure.com/).

## System Purpose

The goal of the project is to create a social network that helps people who work out at the gym find a workout partner or a personal trainer.

Users will be able to create an account and a personal profile. In their profile, they will be able to specify their experience, gyms they attend, preferred workout time, and other useful information.

Users will be shown profiles of other users based on selected filters. While viewing a profile, a user will be able to express interest in another person or skip the profile.

The platform will also allow users to search for personal trainers. Trainers will be able to create a special trainer profile where they can provide information about their qualifications, specialization, experience, and other relevant details. Users will be able to choose a suitable trainer.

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
4. Edit their profile and preferred filter information.
5. View other athletes' profiles based on selected filters.
6. Express interest in another athlete.
7. Skip an unwanted athlete profile.
8. View mutual matches with athletes and liked trainers.
9. View a list of trainers by gym.
10. View a selected trainer's profile.
11. Express interest in a trainer.
12. Write, edit and delete their own trainer reviews.

### Trainer

A trainer will be able to:

1. Log in to the system.
2. Log out of the system.
3. View their profile.
4. Edit their profile.
5. View users who are interested in the trainer.

### Administrator

An administrator will be able to:

1. Log in to the system.
2. Log out of the system.
3. View the list of athletes and trainers.
4. Manage athletes and trainers by creating accounts, editing their information and removing them.
5. Manage gyms by creating, editing and removing them.

## Technologies

- **Go 1.26** for the backend API.
- **React and TypeScript** for the frontend.
- **PostgreSQL 17** with `pgx` for database access.
- **JWT** for authentication and role-based access control.
- **bcrypt** for password hashing.
- **Docker and Docker Compose** for running the frontend, API and database.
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

   Run this command from the repository root. Docker builds the React frontend and Go backend and starts all three services in the background. The first build may take a few minutes. Local Node.js and Go installations are not required for this setup.

   On the first database startup, the SQL files in `backend/database/migrations` create the schema and insert the initial data. Initialization runs only when the database volume is empty.

4. **Open the application and API:**

   Open `http://localhost:<UI_PORT>` in a browser (`http://localhost:8081` by default).

   Access the API directly at `http://localhost:<API_PORT>/gyms` in a browser or Postman. Both ports are configured in `.env`.

To stop the project:

```powershell
docker compose down
```

The database and uploaded images remain stored in Docker volumes.

## API Documentation

The [OpenAPI specification](docs/api-spec.yaml) describes the implemented endpoints, request bodies, response codes and access restrictions, with request and response examples for each method.

## Running Postman Tests

Start the project using the instructions above, then open the Postman desktop application.

1. Import [fitmate-postman-tests.json](backend/tests/fitmate-postman-tests.json).
2. In Postman settings, set the [working directory](https://learning.postman.com/docs/getting-started/installation/settings/working-directory) to the repository root, which contains `docker-compose.yml`.
3. Open the `fitmate tests` collection and select **Run**. Use **1 iteration**, **0 ms delay** and keep all requests selected in their existing order.
4. Start the run and view the results.
