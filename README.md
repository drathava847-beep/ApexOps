# ApexOps – Enterprise Workflow Automation Platform

A full-stack business workflow automation platform with a landing page frontend, REST API backend, and admin dashboard.

## 🏗 Architecture

```
ApexOps/
├── public/              # Frontend (served by Express)
│   └── index.html       # Landing page (Tailwind CSS, vanilla JS)
├── admin/               # Admin dashboard
│   └── index.html       # Lead & ticket management UI
├── src/
│   ├── server.js         # Express server entry point
│   ├── db/
│   │   └── database.js   # SQLite setup & schema
│   ├── routes/
│   │   ├── leads.js      # /api/leads – workflow audit form
│   │   ├── tickets.js    # /api/tickets – help desk tickets
│   │   └── health.js     # /api/health – server status
│   ├── middleware/
│   │   ├── auth.js       # HTTP Basic Auth for admin routes
│   │   └── validate.js   # Input validation middleware
│   └── utils/
│       └── mailer.js     # Email notifications (Nodemailer)
├── package.json
├── .env.example          # Environment config template
└── .gitignore
```

## 🚀 Quick Start

```bash
# 1. Clone the repo
git clone https://github.com/drathava847-beep/ApexOps.git
cd ApexOps

# 2. Install dependencies
npm install

# 3. Copy environment config
cp .env.example .env

# 4. Start the server
npm start

# 5. Open in browser
#    Frontend: http://localhost:3000
#    Admin:    http://localhost:3000/admin
```

## 📡 API Endpoints

### Public Endpoints

| Method | Endpoint         | Description                    |
|--------|-----------------|--------------------------------|
| POST   | `/api/leads`     | Submit a workflow audit request |
| POST   | `/api/tickets`   | Submit a help desk ticket       |
| GET    | `/api/health`    | Server health check             |

### Admin Endpoints (Basic Auth required)

| Method | Endpoint                     | Description              |
|--------|------------------------------|--------------------------|
| GET    | `/api/leads`                 | List all leads           |
| GET    | `/api/leads/:uuid`           | Get single lead          |
| PATCH  | `/api/leads/:uuid`           | Update lead status       |
| GET    | `/api/tickets`               | List all tickets         |
| GET    | `/api/tickets/:uuid`         | Get ticket + replies     |
| PATCH  | `/api/tickets/:uuid`         | Update ticket status     |
| POST   | `/api/tickets/:uuid/reply`   | Reply to a ticket        |

### Lead Status Values
`new` → `contacted` → `qualified` → `proposal` → `closed-won` / `closed-lost`

### Ticket Status Values
`open` → `in-progress` → `resolved` → `closed`

## 🔒 Security

- **Helmet** – Sets secure HTTP headers
- **Rate Limiting** – 60 req/min general, 5 req/min on form submissions
- **Input Validation** – All fields validated server-side
- **Basic Auth** – Admin routes protected with credentials from `.env`
- **CSP Headers** – Content Security Policy configured

## 🗄 Database

Uses **SQLite** (via `better-sqlite3`) – zero-config, file-based. The database file `apexops.db` is created automatically on first run.

## 📧 Email Notifications (Optional)

Configure SMTP in `.env` to receive email alerts for new leads and tickets. Without SMTP config, notifications are logged to console.

## 🛠 Tech Stack

| Layer     | Technology                        |
|-----------|-----------------------------------|
| Frontend  | HTML, Tailwind CSS, Vanilla JS    |
| Backend   | Node.js, Express.js               |
| Database  | SQLite (better-sqlite3)           |
| Security  | Helmet, express-rate-limit, CORS  |
| Email     | Nodemailer                        |

## 📝 License

MIT
