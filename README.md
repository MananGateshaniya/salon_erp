# Salon & Spa ERP

A web-based salon and spa management system built with Node.js, Express, PostgreSQL, and a vanilla JavaScript frontend.

## Features

- Dashboard with business and appointment summaries
- Customer management and visit history
- Appointment scheduling, availability checks, check-in, and status updates
- Service and consumable management
- Staff management, attendance, performance, and commissions
- Inventory products, stock adjustments, vendors, and purchase orders
- Billing and invoice management
- Role-based access for administrators and staff
- Automatic cancellation processing for eligible appointments

## Technology Stack

- **Backend:** Node.js, Express
- **Database:** PostgreSQL
- **Authentication:** JWT with demo users
- **Frontend:** HTML, CSS, vanilla JavaScript, Bootstrap, and Bootstrap Icons
- **Scheduled processing:** Node.js appointment auto-cancellation service

## Prerequisites

Install the following before starting:

- Node.js 18 or later
- npm
- PostgreSQL 12 or later

## Setup

### 1. Install dependencies

From the project directory, run:

```bash
npm install
```

### 2. Create the PostgreSQL database

Create a database named `salon_erp` using `psql` or pgAdmin:

```sql
CREATE DATABASE salon_erp;
```

then run schema.sql in query tool of salon_erp database.

Make sure the PostgreSQL server is running and that the configured user can connect to this database.

### 3. Configure environment variables

Create or update the `.env` file in the project root:

```env
# Database Configuration
DB_HOST=127.0.0.1
DB_PORT=5432
DB_NAME=salon_erp
DB_USER=postgres
DB_PASSWORD=your_postgres_password

# Server Configuration
PORT=3000

## Run the Application

Start the production-style server:

```bash
npm start
```

For development with automatic restart after file changes:

```bash
npm run dev
```

Open the application at:

- http://localhost:3000/login
- http://localhost:3000/

The port can be changed with the `PORT` environment variable.

## Demo Login Accounts

| Role | Username | Password |
| --- | --- | --- |
| Administrator | `admin` | `admin123` |

## API Health Check

After starting the server, verify that the API is running:

```text
http://localhost:3000/api/health
```

A healthy server returns:

```json
{
  "status": "ok",
  "message": "Salon ERP API is running"
}
```

Most API routes require a JWT returned by `POST /api/auth/login`. The frontend stores this token and sends it automatically with API requests.

## Project Structure

```text
config/       PostgreSQL connection setup
public/       Frontend pages, styles, images, and JavaScript
routes/       Authentication and application API routes
services/     Background application services
server.js     Express server entry point
package.json  Project metadata and npm scripts
```
