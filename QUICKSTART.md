# Quick Start Guide

Get PT of the City Web Application running locally in 10 minutes!

## Prerequisites

- **Node.js 18+**: `node --version`
- **Docker Desktop**: For PostgreSQL and Redis
- **Git**: `git --version`

## Step 1: Clone & Install (2 min)

```bash
# Clone repository
git clone <repository-url>
cd pt-city-webapp

# Install dependencies
npm install
```

## Step 2: Set Up Environment Variables (3 min)

```bash
# Copy example environment file
cp .env.example .env

# Edit .env - Minimum required for local development:
# DATABASE_URL=postgresql://ptcity:ptcity_dev_password@localhost:5432/ptcity?schema=public
# REDIS_URL=redis://localhost:6379
# JWT_SECRET=your-local-dev-secret-at-least-32-characters-long
# FRONTEND_URL=http://localhost:3000
# BACKEND_URL=http://localhost:3001

# For testing without Azure services (optional):
# FEATURE_OCR_ENABLED=false
# FEATURE_OUTLOOK_INGESTION=false
# FEATURE_SHAREPOINT_INGESTION=false
```

## Step 3: Start Database & Redis (1 min)

```bash
# Start PostgreSQL and Redis with Docker Compose
docker-compose up postgres redis -d

# Verify services are running
docker-compose ps
```

## Step 4: Set Up Database (2 min)

```bash
cd backend

# Generate Prisma client
npx prisma generate

# Run migrations to create tables
npx prisma migrate dev --name init

# Seed database with sample data
npm run db:seed

cd ..
```

## Step 5: Start Application (1 min)

```bash
# Start both frontend and backend
npm run dev
```

This starts:
- **Backend API**: http://localhost:3001
- **Frontend**: http://localhost:3000
- **API Docs**: http://localhost:3001/api/docs (Swagger)
- **Prisma Studio**: Run `cd backend && npx prisma studio` in another terminal

## Step 6: Explore the Application (1 min)

### Without Entra ID (Development Mode)

Since Entra ID requires Azure setup, for local testing you can:

1. **Mock Authentication**: 
   - The app will run but require login
   - For development, you can bypass auth by:
     - Adding a development auth bypass (see below)
     - Or set up a test Entra ID tenant (free)

2. **Test API Directly**:
   ```bash
   # Get invoices
   curl http://localhost:3001/api/invoices
   
   # Get clinics (from seed data)
   curl http://localhost:3001/api/recruiting/requisitions
   ```

### Optional: Set Up Test Entra ID (5 min)

Follow: [docs/ENTRA_ID_SETUP.md](docs/ENTRA_ID_SETUP.md)

Free Microsoft 365 developer tenant: https://developer.microsoft.com/microsoft-365/dev-program

## What You Can Test Locally

✅ **Database & API**
- All endpoints (see API docs)
- Database CRUD operations
- Job queue (BullMQ)

✅ **Frontend**
- All pages render
- Navigation
- UI components

⚠️ **Requires Azure Setup**
- Invoice OCR (Azure Form Recognizer)
- PDF storage (Azure Blob Storage)
- Email ingestion (Microsoft Graph)
- Power BI embed (Power BI Premium)

## Development Workflow

### Making Changes

1. **Backend Changes**:
   - Edit files in `backend/src/`
   - Server auto-reloads (via `nest start --watch`)

2. **Frontend Changes**:
   - Edit files in `frontend/src/`
   - Hot reload enabled (Next.js Fast Refresh)

3. **Database Schema Changes**:
   ```bash
   cd backend
   # Edit prisma/schema.prisma
   npx prisma migrate dev --name your_change_description
   npx prisma generate
   ```

### Testing

```bash
# Backend tests
cd backend
npm test

# Frontend lint
cd frontend
npm run lint

# Build check
npm run build --workspaces
```

## Common Commands

```bash
# View logs
docker-compose logs postgres redis

# Restart services
docker-compose restart postgres redis

# Stop all services
docker-compose down

# Clean up (delete data)
docker-compose down -v

# Open Prisma Studio (database GUI)
cd backend && npx prisma studio

# Format code
cd backend && npm run format
cd frontend && npm run lint --fix
```

## Troubleshooting

### Port already in use

```bash
# Check what's using port 3000 or 3001
lsof -i :3000
lsof -i :3001

# Kill process
kill -9 <PID>
```

### Database connection error

```bash
# Check PostgreSQL is running
docker-compose ps postgres

# Check connection string in .env
echo $DATABASE_URL

# Restart PostgreSQL
docker-compose restart postgres
```

### Prisma migrations fail

```bash
# Reset database (WARNING: deletes all data)
cd backend
npx prisma migrate reset

# Re-run migrations
npx prisma migrate dev

# Re-seed
npm run db:seed
```

### Node modules issues

```bash
# Clean install
rm -rf node_modules backend/node_modules frontend/node_modules
npm install
```

## Next Steps

### For Full Functionality

1. **Set Up Azure Services** (30 min)
   - Follow: [docs/AZURE_SERVICES_SETUP.md](docs/AZURE_SERVICES_SETUP.md)
   - Create: Storage, Form Recognizer, Key Vault

2. **Configure Entra ID** (20 min)
   - Follow: [docs/ENTRA_ID_SETUP.md](docs/ENTRA_ID_SETUP.md)
   - Enable SSO and Conditional Access

3. **Set Up Power BI** (30 min)
   - Follow: [docs/POWER_BI_SETUP.md](docs/POWER_BI_SETUP.md)
   - Create workspace and reports with RLS

4. **Configure Purview DLP** (40 min)
   - Follow: [docs/PURVIEW_DLP_SETUP.md](docs/PURVIEW_DLP_SETUP.md)
   - Protect HR and Finance data

5. **PDPL Compliance** (Review)
   - Follow: [docs/PDPL_COMPLIANCE.md](docs/PDPL_COMPLIANCE.md)
   - Register with Data Protection Center (Egypt)

### Development Resources

- **Main README**: [README.md](README.md)
- **API Docs**: http://localhost:3001/api/docs
- **Database Schema**: [backend/prisma/schema.prisma](backend/prisma/schema.prisma)
- **Prisma Studio**: `cd backend && npx prisma studio`

## Production Deployment

See: [.github/workflows/ci-cd.yml](.github/workflows/ci-cd.yml)

Deployment options:
- Azure App Service (Web Apps)
- Azure Kubernetes Service (AKS)
- Docker containers
- Self-hosted VMs

## Support

- **Issues**: Create an issue in the repository
- **Documentation**: See `docs/` directory
- **API Questions**: Check Swagger docs at `/api/docs`

---

**Happy Coding! 🚀**
