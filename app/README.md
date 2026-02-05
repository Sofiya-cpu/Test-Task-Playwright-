# Launchpad - Feature Release Tracker

A feature release tracking application for the QA Engineer test task.

## Quick Start

### Prerequisites

- Docker and Docker Compose
- Node.js 18+ (for running tests locally)

### Running the Application

```bash
# Copy environment file
cp .env.example .env

# Start all services
docker-compose up -d

# Wait for services to be ready (about 30 seconds)
docker-compose ps

# Check logs if needed
docker-compose logs -f backend
```

### Access Points

| Service | URL |
|---------|-----|
| Frontend | http://localhost:3000 |
| API | http://localhost:3001 |
| API Docs (Swagger) | http://localhost:3001/api/docs |

### Test Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@launchpad.test | admin123 |
| Developer | dev@launchpad.test | dev123 |
| Viewer | viewer@launchpad.test | viewer123 |

## API Endpoints

See full documentation at http://localhost:3001/api/docs

### Authentication
- `POST /auth/login` - Login
- `POST /auth/register` - Register
- `POST /auth/refresh` - Refresh token

### Features
- `GET /features` - List features (paginated)
- `POST /features` - Create feature
- `GET /features/:id` - Get feature
- `PATCH /features/:id` - Update feature
- `DELETE /features/:id` - Delete feature (soft)

### Releases
- `GET /releases` - List releases
- `POST /releases` - Create release
- `GET /releases/:id` - Get release
- `PATCH /releases/:id` - Update release
- `POST /releases/:id/deploy` - Trigger deployment

### Notifications
- `GET /notifications` - Get user notifications
- `PATCH /notifications/:id/read` - Mark as read
- `PATCH /notifications/read-all` - Mark all as read

### Health
- `GET /health` - Health check

## Running Tests

```bash
# Install Playwright
npm install -D @playwright/test
npx playwright install

# Run tests
npx playwright test

# Run specific test file
npx playwright test tests/broken/deployment.spec.ts
```

## Stopping the Application

```bash
docker-compose down

# To also remove data volumes
docker-compose down -v
```

## Troubleshooting

### Services not starting
```bash
# Check service health
docker-compose ps

# View logs
docker-compose logs backend
docker-compose logs frontend
```

### Database issues
```bash
# Reset database
docker-compose down -v
docker-compose up -d
```

### Port conflicts
If ports 3000, 3001, 5432, or 6379 are in use, edit `docker-compose.yml` to use different ports.
