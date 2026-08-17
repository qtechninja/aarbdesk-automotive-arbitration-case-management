# MVP Plan: AARbDesk — Automotive Arbitration Case Management

## Description
Multi-tenant B2B SaaS demo showing arbitration case intake, workflow tracking, deadline management, and reporting for automotive wholesale organizations.

## Tech Stack
- **frontend**: React + Vite + Tailwind CSS
- **backend**: Node.js + Express
- **database**: SQLite (better-sqlite3)
- **testing**: Playwright

## Features
1. Email intake simulation — paste raw email text to auto-parse and create a structured arbitration case with VIN, buyer/seller, auction, and claim details extracted
2. Case workflow engine — status pipeline (New → Under Review → Pending Decision → Resolved/Denied) with deadline tracking and overdue alerts
3. Case detail view — threaded notes/communications log, file attachment list, full audit trail of status changes with timestamps
4. Multi-tenant org isolation — switch between two demo orgs (Auction House A, Dealer Group B) showing completely separated case data and user roles
5. Dashboard + reporting — open case count, overdue cases, avg resolution time, cases by status breakdown with filterable searchable case history table

## Pages
- Dashboard
- Cases
- Case Detail
- New Case (Email Intake)
- Settings / Org

## API Endpoints
- GET /api/cases — list cases for tenant, supports ?status=&search=&page=
- POST /api/cases — create case manually
- POST /api/cases/parse-email — extract case fields from raw email text
- GET /api/cases/:id — case detail with notes and attachments
- PATCH /api/cases/:id/status — advance workflow status
- POST /api/cases/:id/notes — add communication note
- GET /api/dashboard — metrics summary for tenant
- GET /api/orgs/:id/users — list users and roles for org

## Data Models
### Organization
Fields: id, name, slug, plan, createdAt

### User
Fields: id, orgId, name, email, role, createdAt

### Case
Fields: id, orgId, caseNumber, vin, year, make, model, auctionName, buyerName, sellerName, claimType, status, deadline, assignedTo, createdAt, updatedAt

### Note
Fields: id, caseId, authorId, body, isInternal, createdAt

### Attachment
Fields: id, caseId, filename, mimeType, sizeBytes, url, createdAt

### AuditLog
Fields: id, caseId, userId, action, fromStatus, toStatus, createdAt
