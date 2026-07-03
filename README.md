# Spring Microservices Ola Clone

A full-stack ride booking demo built with Spring Boot microservices and a React frontend. The backend is split into user, driver, and booking services, with MySQL persistence, JWT-based authentication, and Kafka events for ride assignment flow.

## Project Structure

```text
.
├── user-service/       # User registration, login, and profile lookup
├── driver-service/     # Driver registration, availability, and location APIs
├── booking-service/    # Ride request, confirmation, and completion APIs
├── frontend/           # React + Vite + Tailwind client
├── .env.example        # Backend environment variable template
└── pom.xml             # Parent Maven project
```

## Tech Stack

- Java 17
- Spring Boot 3.5.3
- Spring Web, Spring Security, Spring Data JPA
- MySQL
- Kafka / Spring Kafka
- JWT with `jjwt`
- React 18
- Vite
- Tailwind CSS
- MapLibre GL

## Services

| Service | Port | Description |
| --- | ---: | --- |
| User Service | `8081` | Registers users and handles login |
| Driver Service | `8082` | Manages driver profiles, availability, and location |
| Booking Service | `8083` | Handles ride booking lifecycle |
| Frontend | `5173` | Rider and driver web UI |

## Environment Setup

Create a local `.env` from the sample file:

```bash
cp .env.example .env
```

Set values for your local MySQL databases and JWT secret:

```env
USER_DB_URL=jdbc:mysql://localhost:3306/ola_user
USER_DB_USERNAME=root
USER_DB_PASSWORD=your-password

DRIVER_DB_URL=jdbc:mysql://localhost:3307/ola_driver
DRIVER_DB_USERNAME=root
DRIVER_DB_PASSWORD=your-password

BOOKING_DB_URL=jdbc:mysql://localhost:3308/ola_booking
BOOKING_DB_USERNAME=root
BOOKING_DB_PASSWORD=your-password

JWT_SECRET=replace-with-a-long-random-secret
JWT_EXPIRATION=3600000
```

The real `.env` file is ignored by Git. Do not commit local passwords or secrets.

## Database Setup

Create the databases used by the services:

```sql
CREATE DATABASE ola_user;
CREATE DATABASE ola_driver;
CREATE DATABASE ola_booking;
```

The services use `spring.jpa.hibernate.ddl-auto=update`, so tables are created or updated automatically when each service starts.

## Kafka

Kafka is used by the booking and driver services for ride assignment events. Run Kafka locally on:

```text
localhost:9092
```

If Kafka is not running, the services that publish or consume ride events may fail during event operations.

## Run Backend Services

Load the environment variables first. On macOS/Linux:

```bash
set -a
source .env
set +a
```

Run each service in a separate terminal:

```bash
cd user-service
mvn spring-boot:run
```

```bash
cd driver-service
mvn spring-boot:run
```

```bash
cd booking-service
mvn spring-boot:run
```

Health checks:

```bash
curl http://localhost:8081/health
curl http://localhost:8082/health
curl http://localhost:8083/health
```

## Run Frontend

Create the frontend env file:

```bash
cd frontend
cp .env.example .env
```

Install dependencies and start Vite:

```bash
npm install
npm run dev
```

Open:

```text
http://localhost:5173
```

Useful routes:

- Rider auth: `http://localhost:5173/rider/auth`
- Driver auth: `http://localhost:5173/driver/auth`

## API Overview

### User Service

Base URL:

```text
http://localhost:8081
```

Endpoints:

- `POST /users/register`
- `POST /users/login`
- `GET /users/{email}`
- `GET /health`

### Driver Service

Base URL:

```text
http://localhost:8082
```

Endpoints:

- `POST /api/drivers/register`
- `PUT /api/drivers/availability/{userId}`
- `PUT /api/drivers/location/{userId}`
- `GET /api/drivers/available`
- `GET /health`

### Booking Service

Base URL:

```text
http://localhost:8083
```

Endpoints:

- `POST /api/bookings/request`
- `PUT /api/bookings/confirm/{bookingId}/{driverId}`
- `PUT /api/bookings/complete/{bookingId}`
- `GET /health`

## Build

Backend services:

```bash
mvn clean package
```

Frontend:

```bash
cd frontend
npm run build
```

## Git Ignore Notes

The repository ignores generated and local-only files, including:

- Maven `target/`
- Node `node_modules/`
- Vite `dist/`
- local `.env` files
- IDE/editor folders
- logs and OS files

Only `.env.example` files are committed so deployments and local environments can be configured safely.

## Deployment Notes

For deployment, configure the same environment variables from `.env.example` in your hosting platform or container runtime. Make sure MySQL and Kafka are reachable from the services before starting the backend applications.
