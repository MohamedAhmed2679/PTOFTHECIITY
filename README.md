# PT of the City - Full-Stack Web Application

> **Internal Staff Portal** for Hiring, Staffing, Billing, Insurance & Analytics

A secure, production-ready web application that replaces the Dynamics ERP approach with a standalone modern web stack, covering recruiting (ATS-lite), HR (ESS/MSS), scheduling & timesheets, billing/AP automation with invoice OCR & side-by-side viewer, insurance & payer contracts, inventory & demand planning, finance (pay/bill & close), compliance & credentialing, and admin.

## 🎯 Features

### Core Modules
- **Recruiting (ATS-lite)**: Job requisitions, candidate pipeline, interview scheduling, offer management
- **HR (ESS/MSS)**: Employee self-service, manager self-service, PTO requests, training
- **Scheduling & Timesheets**: Roster management, shift scheduling, timesheet approvals
- **Billing & AP**: Invoice OCR with Azure Form Recognizer, side-by-side PDF viewer, validation, AP transfer
- **Insurance**: Payer registry, contracts, fee schedules, prior authorizations, claims management
- **Inventory**: Stock tracking, reservations, demand forecasting
- **Finance**: Pay/bill rates, margin analysis, period close
- **Compliance**: License & credential tracking, expiry alerts, audit logs
- **Admin**: User management, security dashboards, PDPL compliance tracking

### Security & Compliance
- **Microsoft Entra ID SSO** (OIDC with Authorization Code + PKCE)
- **Conditional Access** policies (MFA, device compliance, block legacy auth)
- **Microsoft Purview DLP** for M365 and Power BI
- **PDPL Compliance** (Egypt Law No. 151/2020 + Executive Regulations 2025)
- **Audit Logs** for sensitive operations
- **RBAC/ABAC** with clinic-level scope

### Analytics
- **Power BI Org-embed** with Row-Level Security (RLS)
- Executive dashboard with KPIs
- Real-time metrics and reporting

## 🏗️ Architecture

### Tech Stack

**Frontend**
- Next.js 14 (React 18, TypeScript)
- TailwindCSS + Fluent UI components
- PDF.js for PDF rendering
- SWR for data fetching
- Zustand for state management

**Backend**
- NestJS (Node.js, TypeScript)
- REST + GraphQL APIs
- BullMQ job queue
- Prisma ORM

**Database**
- PostgreSQL 16 (primary transactional)
- Redis (caching, job queue)

**Storage & Services**
- Azure Blob Storage (invoice PDFs)
- Azure Form Recognizer (OCR)
- Microsoft Graph API (Outlook, SharePoint)

**Authentication**
- Microsoft Entra ID (Azure AD) OIDC
- JWT for session tokens

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- PostgreSQL 16
- Redis 7
- Azure account (for Form Recognizer, Storage)
- Microsoft 365 tenant (for Entra ID, Graph API)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd pt-city-webapp
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

4. **Start PostgreSQL and Redis**
   ```bash
   docker-compose up postgres redis -d
   ```

5. **Run database migrations**
   ```bash
   cd backend
   npx prisma migrate dev
   npx prisma generate
   ```

6. **Start development servers**
   ```bash
   # From root directory
   npm run dev
   ```

   This starts:
   - Backend API: http://localhost:3001
   - Frontend: http://localhost:3000
   - API Docs: http://localhost:3001/api/docs

### Using Docker Compose

```bash
docker-compose up
```

This starts all services (PostgreSQL, Redis, Backend, Frontend).

## 📁 Project Structure

```
pt-city-webapp/
├── backend/                 # NestJS backend
│   ├── src/
│   │   ├── auth/           # Entra ID OIDC authentication
│   │   ├── users/          # User management
│   │   ├── recruiting/     # ATS-lite module
│   │   ├── scheduling/     # Scheduling & timesheets
│   │   ├── invoices/       # Billing & AP with OCR
│   │   ├── insurance/      # Payer & claims management
│   │   ├── inventory/      # Stock & demand planning
│   │   ├── finance/        # Pay/bill rates & analytics
│   │   ├── compliance/     # Credentials & licenses
│   │   ├── admin/          # Admin & security dashboards
│   │   └── audit/          # Audit logging
│   ├── prisma/
│   │   └── schema.prisma   # Database schema
│   └── Dockerfile
├── frontend/               # Next.js frontend
│   ├── src/
│   │   ├── app/            # Pages (App Router)
│   │   ├── components/     # Reusable components
│   │   └── hooks/          # Custom hooks
│   └── Dockerfile
├── docs/                   # Documentation
├── docker-compose.yml
├── .github/
│   └── workflows/
│       └── ci-cd.yml       # GitHub Actions CI/CD
└── README.md
```

## 🔐 Security Setup

### 1. Microsoft Entra ID (Azure AD) Configuration

1. **Register Application**
   - Go to Azure Portal > Entra ID > App registrations
   - Create new registration
   - Set Redirect URI: `http://localhost:3000/api/auth/callback` (dev)
   - Note down: Tenant ID, Client ID

2. **Create Client Secret**
   - Certificates & secrets > New client secret
   - Copy the secret value

3. **Configure API Permissions**
   - Add permissions: `User.Read`, `Mail.Read`, `Files.Read`
   - Grant admin consent

4. **Set up Conditional Access**
   - See `docs/ENTRA_ID_SETUP.md`

### 2. Azure Form Recognizer

1. Create Form Recognizer resource in Azure Portal
2. Copy endpoint and key
3. Add to `.env`:
   ```
   AZURE_FORM_RECOGNIZER_ENDPOINT=https://...
   AZURE_FORM_RECOGNIZER_KEY=...
   ```

### 3. Microsoft Purview DLP

See `docs/PURVIEW_DLP_SETUP.md` for configuring DLP policies.

### 4. PDPL Compliance

See `docs/PDPL_COMPLIANCE.md` for Egypt data protection requirements.

## 📊 Database Schema

The application uses a comprehensive PostgreSQL schema with the following key tables:

### Core Tables
- **users**: User accounts (Entra ID synced)
- **audit_events**: Audit trail for sensitive operations
- **dpo_registry**: PDPL Data Protection Officer registry

### Recruiting
- **candidates**: Candidate profiles
- **job_requisitions**: Open positions
- **applications**: Candidate applications
- **interviews**: Interview scheduling
- **offers**: Job offers

### HR & Scheduling
- **workers**: Employee profiles
- **credentials**: Licenses & certifications
- **schedules**: Shift schedules
- **timesheets**: Timesheet submissions
- **timesheet_lines**: Detailed time entries

### Finance & RCM
- **pay_rates**: Employee compensation
- **bill_rates**: Service pricing
- **payers**: Insurance payers
- **payer_contracts**: Payer agreements
- **fee_schedules**: Service fees
- **prior_authorizations**: Prior auths
- **claims**: Insurance claims
- **denials**: Claim denials
- **remittances**: Payment postings

### AP & Invoices
- **invoices**: Vendor/payer invoices
- **invoice_exceptions**: Validation errors
- **ocr_jobs**: OCR processing jobs
- **ocr_fields**: Extracted invoice fields with bounding boxes

### Operations
- **clinics**: Clinic locations
- **inventory_items**: Inventory items
- **stock_levels**: Stock by clinic

## 🔌 API Endpoints

### Authentication
- `GET /api/auth/login` - Initiate Entra ID login
- `GET /api/auth/callback` - OIDC callback
- `GET /api/auth/me` - Get current user
- `POST /api/auth/logout` - Sign out

### Recruiting
- `POST /api/recruiting/requisitions` - Create job requisition
- `GET /api/recruiting/requisitions` - List requisitions
- `POST /api/recruiting/candidates` - Add candidate
- `POST /api/recruiting/applications` - Create application
- `POST /api/recruiting/interviews` - Schedule interview
- `POST /api/recruiting/offers` - Create offer

### Invoices (AP OCR)
- `POST /api/invoices` - Upload invoice (with file)
- `GET /api/invoices` - List invoices
- `GET /api/invoices/:id` - Get invoice details
- `GET /api/invoices/:id/pdf` - Stream PDF
- `GET /api/invoices/:id/ocr-fields` - Get OCR fields with bounding boxes
- `POST /api/invoices/:id/validate` - Run validations
- `POST /api/invoices/:id/transfer` - Transfer to AP ledger

### Compliance
- `GET /api/compliance/licenses/expiring?days=30` - Get expiring licenses
- `POST /api/compliance/credentials` - Add credential
- `GET /api/compliance/credentials` - List credentials

### Admin
- `GET /api/admin/ca-status` - Conditional Access status
- `GET /api/admin/dlp-status` - DLP policy status
- `GET /api/admin/pdpl-compliance` - PDPL compliance dashboard

See `/api/docs` (Swagger) for full API documentation.

## 🎨 Frontend Pages

- `/` - Home dashboard with KPIs and Power BI
- `/recruiting` - ATS-lite recruiting pipeline
- `/hr` - Employee self-service (ESS)
- `/schedule` - Roster and timesheets
- `/billing` - Invoice list
- `/billing/invoices/:id` - Side-by-side PDF viewer
- `/insurance` - Payer & claims management
- `/inventory` - Stock levels & demand planning
- `/finance` - Pay/bill rates & margins
- `/compliance` - License tracking & expiry alerts
- `/admin` - Security, compliance, user management

## 📈 Invoice OCR & Viewer

### How It Works

1. **Ingestion**
   - **Outlook**: Emails with PDF attachments sent to AP mailbox
   - **SharePoint**: Files dropped in designated folder
   - **Manual**: Upload via web UI

2. **OCR Processing**
   - PDF uploaded to Azure Blob Storage
   - Job queued in Redis (BullMQ)
   - Azure Form Recognizer extracts fields
   - Bounding box coordinates saved for highlighting

3. **Validation**
   - Vendor exists in system
   - PO 3-way match (if applicable)
   - Totals within tolerance
   - No duplicates within 365 days

4. **Side-by-Side Viewer**
   - Left: PDF rendered with PDF.js
   - Right: Extracted fields with confidence scores
   - Click field → jump to page and highlight bounding box

5. **Transfer**
   - Validated invoices transferred to AP ledger
   - Exported to finance system (CSV/JSON/SFTP)

### Acceptance Criteria
- **≥70%** touchless transfer rate
- **<24h** average exception age
- **100%** PDF attachment retention

## 🧪 Testing

### Backend Tests
```bash
cd backend
npm test
npm run test:cov
```

### Frontend Tests
```bash
cd frontend
npm test
```

### E2E Tests
```bash
npm run test:e2e
```

## 🚢 Deployment

### Environments
- **dev**: Local development
- **test**: Staging environment
- **prod**: Production

### CI/CD Pipeline (GitHub Actions)

1. **PR Checks**
   - Lint
   - Type check
   - Unit tests
   - Build verification

2. **Deploy to Test** (on merge to `develop`)
   - Build Docker images
   - Push to container registry
   - Deploy to test environment

3. **Deploy to Production** (on merge to `main`)
   - Build Docker images
   - Push to container registry
   - Deploy to production (requires approval)

### Infrastructure as Code

See `docs/INFRASTRUCTURE.md` for Bicep/Terraform templates.

## 📝 Configuration Guides

- **[Entra ID & Conditional Access Setup](docs/ENTRA_ID_SETUP.md)**
- **[Power BI Org-Embed & RLS](docs/POWER_BI_SETUP.md)**
- **[Purview DLP Configuration](docs/PURVIEW_DLP_SETUP.md)**
- **[PDPL Compliance Requirements](docs/PDPL_COMPLIANCE.md)**
- **[Azure Services Setup](docs/AZURE_SERVICES_SETUP.md)**

## 🤝 Contributing

1. Create a feature branch from `develop`
2. Make changes following existing code style
3. Add tests for new functionality
4. Submit PR with clear description

## 📄 License

Internal use only - PT of the City

## 🆘 Support

For issues or questions, contact the development team or create an issue in the repository.

---

**Built with ❤️ for PT of the City**
