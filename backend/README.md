# Getting Started

Start with the [API documentation](https://docs.google.com/document/d/1mS_de2V_lAcGuj2zvSaqXRer4KOaJOi2G_NOBv031sM/edit?usp=sharing).

This repository contains the Spring Boot backend for the Exiger Supplier Portal.

## Prerequisites

- Docker installed ([Docker Desktop](https://www.docker.com/products/docker-desktop/))

## Environment Configuration

1. Copy `backend/.env.example` to `backend/.env`.
2. Fill in the required values using the [API documentation](https://docs.google.com/document/d/1mS_de2V_lAcGuj2zvSaqXRer4KOaJOi2G_NOBv031sM/edit?usp=sharing) as the source of truth.

`backend/.env` is gitignored and should never be committed.

## Run the Application

Run the full app from the repository root:

```bash
docker compose up --build
```

Then open `http://localhost:3000`.

To stop the app:

```bash
docker compose down
```

## Run Tests

With the Docker stack running, execute tests in the backend container:

```bash
docker compose exec backend mvn test
```

Alternatively, run the tests without a container with:

```bash
cd backend
mvn test
```
