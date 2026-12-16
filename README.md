# SkillBridge – Smart Freelance & Local Services Platform

SkillBridge is a full-stack commercial-grade MERN SaaS web application that connects clients with freelance digital talent and verified local service providers.

**Academic Final-Year / Semester Software Development Project**
- **Musheer Ahmed** – Roll Number: `527748`
- **Jind Wado** – Roll Number: `767166`

---

## 1. Project Objectives

- Enable **Clients** to discover professionals, filter services and freelancers by category, skill, city, and budget, submit project requests, communicate via real-time chat and WebRTC voice/video calls, track project progress, confirm completions, and leave verified reviews.
- Enable **Freelancers & Local Service Providers** to build public profiles, manage portfolios, publish tiered service packages (Basic / Standard / Premium), accept or decline project requests, submit deliverables, and respond to client feedback.
- Provide **Administrators** with a dedicated governance dashboard featuring real-time database analytics, user/freelancer/client moderation, category and service management, project oversight, and flagged report resolution.

---

## 2. Technology Stack

### Frontend
- **React.js 19** + **Vite** (JavaScript)
- **Tailwind CSS v4** & custom CSS design system
- **React Router DOM v7**
- **Axios** (with JWT Authorization & credentialed cookie interceptors)
- **Lucide React** icons
- **Recharts** (live database-aggregated charts)
- **Socket.IO Client** + **WebRTC (`RTCPeerConnection`)** for real-time chat, notifications, and voice/video calling

### Backend
- **Node.js** + **Express.js v5** (MVC architecture)
- **MongoDB** + **Mongoose ODM** (with `mongodb-memory-server` automatic fallback when a local `mongod` service is not running)
- **JWT (`jsonwebtoken`)** + HTTP-only cookies + **bcryptjs** password hashing
- **Socket.IO** (real-time messaging, presence, typing indicators, notifications, and WebRTC call signaling)
- **Multer** (validated image/document file uploads)

---

## 3. Core Features

- **Public Marketplace**: Home page, About Us, Explore Services, Find Freelancers, Service Details (tiered pricing + report listing), Freelancer Details (portfolio + custom proposals), Contact Us (persisted to MongoDB), Login, Register, and Forgot Password.
- **Role-Based Portals**:
  - **Client Dashboard**: Overview with live Recharts analytics, Profile + avatar upload, Project Requests, Active Projects (deliverables & timeline), Completed Projects (delivery confirmation & star review modal), Real-Time Messages + Voice/Video Calls, Notifications, My Reviews, and Settings.
  - **Freelancer Dashboard**: Overview with live earnings analytics, Public Profile, My Services (create/edit/pause/delete), Portfolio Management, Incoming Requests (accept/decline), Active Projects (deliverable submission & completion), Completed Projects, Real-Time Messages + Voice/Video Calls, Notifications, Reviews & Replies, and Settings.
  - **Admin Dashboard**: Overview, User Management (block/activate), Freelancer Directory, Client Directory, Service Moderation, Category Management (CRUD), Project Oversight, Reports & Flagged Content Moderation, Live Analytics & Insights, and Platform Settings. Admin self-registration is blocked at the API level.
- **Real-Time Messaging & Call System**:
  - Participant-authorized conversations with unread counters, typing indicators, and instant message delivery.
  - Built-in **WebRTC Audio & Video Call System** over Socket.IO signaling (`call_user`, `answer_call`, `reject_call`, `end_call`, `ice_candidate`), featuring mute/unmute, camera toggle, live call duration timer, and global incoming-call modal across dashboards.

---

## 4. Database Models (`backend/models/`)

1. `User` — Accounts (`client`, `freelancer`, `admin`), hashed passwords, status (`active`/`blocked`), avatar, location.
2. `FreelancerProfile` — Headline, hourly rate, skills, category ref, experience level, portfolio items, rating, earnings.
3. `Category` — Service categories with slug, description, icon, and active state.
4. `Service` — Tiered pricing (`basic`, `standard`, `premium`), tags, images, location, ratings, orders completed.
5. `Project` — Workflow states (`pending`, `accepted`, `rejected`, `in_progress`, `completed`, `cancelled`), deliverables, timeline log, client confirmation flag.
6. `Conversation` — Participant pairs, optional project ref, last message snippet, per-user unread counts.
7. `Message` — Conversation ref, sender/recipient refs, message body, read status.
8. `Notification` — Persistent MongoDB alerts (`request_created`, `request_accepted`, `request_rejected`, `project_status`, `new_message`, `project_completed`, `new_review`).
9. `Review` — Project/client/freelancer/service refs, 1–5 star rating, comment, freelancer reply.
10. `Report` — User/service moderation reports with status (`pending`, `resolved`, `dismissed`) and admin notes.
11. `ContactMessage` — Inquiries submitted through the public Contact Us page.

---

## 5. Installation & Setup

### Prerequisites
- **Node.js** v18+ and **npm**
- **MongoDB** running locally on `mongodb://127.0.0.1:27017/skillbridge` (optional: if local MongoDB is unavailable, the backend automatically starts an embedded `mongodb-memory-server` instance for zero-setup demos).

### 1) Configure Environment Variables
Copy `backend/.env.example` to `backend/.env` and customize values:
```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/skillbridge
JWT_SECRET=replace_with_a_strong_random_secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

### 2) Backend Setup
```bash
cd backend
npm install
npm run seed    # Optional: populates sample categories, users, services, projects, reviews, and reports
npm run dev     # Starts Express + Socket.IO API on http://localhost:5000
```
> Note: On first boot against an empty database, `server.js` also checks if categories exist and runs the initial seed automatically.

### 3) Frontend Setup
```bash
cd frontend
npm install
npm run dev     # Starts Vite dev server on http://localhost:5173 (proxies /api, /uploads, /socket.io to :5000)
```

---

## 6. Demo Account Credentials

Seeded development accounts (also available as 1-click evaluation buttons on `/login` in development):

| Role | Email | Password |
| :--- | :--- | :--- |
| **Administrator** | `admin@skillbridge.com` | `Admin@123456` |
| **Freelancer (MERN Dev)** | `alex.dev@skillbridge.com` | `Freelancer@123456` |
| **Freelancer (UI/UX)** | `sarah.design@skillbridge.com` | `Freelancer@123456` |
| **Freelancer (Plumber)** | `mike.plumber@skillbridge.com` | `Freelancer@123456` |
| **Client** | `john.client@skillbridge.com` | `Client@123456` |
| **Client** | `emily.client@skillbridge.com` | `Client@123456` |

---

## 7. REST API Overview

- **Auth (`/api/auth`)**: `POST /register`, `POST /login`, `POST /logout`, `GET /me`, `PUT /update-profile`, `PUT /update-password`, `POST /forgot-password`
- **Users (`/api/users`)**: `POST /avatar`, `POST /upload`, `GET /:id`
- **Freelancers (`/api/freelancers`)**: `GET /`, `GET /:id`, `PUT /profile`, `POST /portfolio`, `DELETE /portfolio/:itemId`
- **Categories (`/api/categories`)**: `GET /`, `GET /:idOrSlug`, `POST /` (Admin), `PUT /:id` (Admin), `DELETE /:id` (Admin)
- **Services (`/api/services`)**: `GET /`, `GET /my-services`, `GET /:id`, `POST /`, `PUT /:id`, `DELETE /:id`
- **Projects (`/api/projects`)**: `POST /`, `GET /client`, `GET /freelancer`, `GET /:id`, `PUT /:id/accept`, `PUT /:id/reject`, `PUT /:id/progress`, `PUT /:id/complete`, `PUT /:id/confirm-completion`, `PUT /:id/cancel`
- **Messages (`/api/messages`)**: `GET /conversations`, `GET /:conversationId`, `POST /`, `POST /start`
- **Notifications (`/api/notifications`)**: `GET /`, `PUT /:id/read`, `PUT /read-all`, `DELETE /:id`
- **Reviews (`/api/reviews`)**: `GET /my-reviews`, `GET /freelancer/:freelancerId`, `POST /`, `PUT /:id/reply`
- **Reports (`/api/reports`)**: `POST /`, `GET /` (Admin), `PUT /:id` (Admin)
- **Admin (`/api/admin`)**: `GET /stats`, `GET /users`, `PUT /users/:id/status`, `GET /services`, `PUT /services/:id/status`, `GET /projects`
- **Contact (`/api/contact`)**: `POST /`, `GET /` (Admin)
- **Health (`/api/health`)**: `GET /`

---

## 8. Verification & Testing

1. Run `npm run lint` and `npm run build` in `frontend/` to ensure zero syntax/bundling errors.
2. Start `backend` (`npm run dev`) and `frontend` (`npm run dev`).
3. Verify:
   - Registration (`client` and `freelancer`) and rejection of `admin` self-registration (`403`).
   - Search, category/price/location filtering, and pagination on `/services` and `/freelancers`.
   - End-to-end project lifecycle: Client submits request -> Freelancer accepts -> Freelancer submits deliverable & marks complete -> Client confirms completion & submits star review.
   - Real-time chat and WebRTC voice/video call initiation between Client and Freelancer in two browser sessions.
   - Admin analytics charts, user blocking/activation, category creation, and report resolution.
