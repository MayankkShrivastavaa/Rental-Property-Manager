# PropertyMate — AI Property Rental Manager

**PropertyMate** is a full-stack **MERN + Google Gemini AI** property rental platform with dedicated portals for **Renters**, **Property Owners**, and **Admins**. Built to streamline property discovery, listing creation, rental request workflows, and platform analytics with AI-powered assistance.

---

## Key Highlights

- **Three Role-Based Portals**: Isolated dashboards, route guards, and workflows for Renters (`user`), Owners (`owner`), and Administrators (`admin`).
- **Google Gemini AI Integration**: Natural-language search filter extraction, automated property descriptions, and one-click listing summaries.
- **End-to-End Rental Workflow**: Browse with debounced search/filters and pagination, submit or withdraw pending rental requests, and approve/reject applicants (auto-marking properties as `rented` and rejecting competing pending requests).
- **Multi-Image Property Management**: Upload up to 5 images per listing, browse interactive thumbnail galleries, and edit or remove existing images.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, Vite, React Router DOM v7, Tailwind CSS v4, Axios, React Icons, React Toastify |
| **Backend** | Node.js, Express 5, Mongoose, JSON Web Tokens (JWT), bcrypt, Multer |
| **Database** | MongoDB Atlas / MongoDB |
| **AI Engine** | `@google/genai` (`gemini-3.5-flash-lite`) |

---

## Role-Based Features

### Renter (`user`)
- **Dashboard**: View available property counts, request statistics, latest listings, recent request statuses, and quick links to browse properties or track requests.
- **Smart Browse & Search**: Filter by keyword (title/location), category, and price range with pagination, or describe requirements in plain English (*"2BHK near Andheri under 20000"*) using AI.
- **Property Details**: View multi-image thumbnail galleries, owner contact details, generate a concise AI summary, and send rental requests with an optional message.
- **My Requests**: Track `pending`, `approved`, and `rejected` applications, and withdraw `pending` requests anytime.

### Property Owner (`owner`)
- **Owner Dashboard**: Track owned properties (`available`, `rented`) and incoming pending requests.
- **Property CRUD**: Create and edit listings with up to 5 images, manage listing status (`available`, `rented`, `inactive`), and remove existing photos.
- **AI Copywriter**: Auto-generate property descriptions from title, category, location, specs, and price.
- **Request Management**: Filter incoming requests (`All`, `Pending`, `Approved`, `Rejected`), view applicant contact details (email & phone), and approve or reject applications.

### Admin (`admin`)
- **Admin Dashboard & Analytics**: Platform-wide metrics and visual status breakdowns across users, categories, properties, and rental requests.
- **User Management**: Filter accounts by role (`user`, `owner`, `admin`) and remove non-admin users.
- **Category Management**: Create, update, activate/deactivate, and delete property categories.
- **Platform Oversight**: Inspect all properties across owners and monitor all rental requests.

---

## AI Endpoints (`server/src/controllers/aiController.js`)

| Feature | Endpoint | Access | Purpose |
| :--- | :--- | :--- | :--- |
| **Description Generator** | `POST /ai/generate-description` | Owner | Generates a 60–100 word rental listing description from property attributes |
| **Listing Summary** | `GET /ai/summary/:id` | Authenticated | Summarizes a property description into a short ≤20-word sentence |
| **Requirement Analysis** | `POST /ai/analyse-requirement` | User | Extracts structured filters (`location`, `minPrice`, `maxPrice`, `bedrooms`, `bathrooms`, `categoryHint`) from natural language |
| **Recommendations** | `GET /ai/recommend` | User | Suggests up to 5 available properties based on past rental request history |

---

## Project Structure

```text
AI-Property-Rental-Manager/
├── client/                         # React + Vite frontend
│   ├── public/                     # Custom PropertyMate SVG favicon
│   ├── src/
│   │   ├── components/             # Shared UI (Navbar, Logo)
│   │   ├── pages/
│   │   │   ├── admin/              # AdminDashboard, Analytics, Categories, Properties, Users
│   │   │   ├── auth/               # Login (password toggle & demo quick-fill), Signup
│   │   │   ├── owner/              # OwnerDashboard, MyProperties, PropertyForm, Requests
│   │   │   ├── shared/             # Profile
│   │   │   └── user/               # Dashboard, Properties, PropertyDetails, Recommended, MyRequests
│   │   ├── routes/                 # ProtectedRoute, UserRoute, OwnerRoute, AdminRoute
│   │   └── services/               # Axios instance, JWT interceptor & imageUrl helper
│   └── package.json
│
└── server/                         # Node.js + Express backend
    ├── src/
    │   ├── config/                 # MongoDB (db.js), Gemini (gemini.js), Multer (multer.js)
    │   ├── controllers/            # admin, ai, category, property, rentalReq, user
    │   ├── middlewares/            # JWT authentication & role authorization
    │   ├── models/                 # User, Category, Property, RentalRequest schemas
    │   ├── routes/                 # Express route definitions
    │   ├── uploads/                # Local image storage served at /uploads
    │   ├── utils/                  # Input & ObjectId validators
    │   ├── seed.js                 # Database seeder with sample data
    │   └── server.js               # App entry point
    └── package.json
```

---

## Getting Started

### Prerequisites
- **Node.js** (v18+ recommended)
- **MongoDB** connection string (local or MongoDB Atlas)
- **Google Gemini API Key**

### 1. Clone the Repository
```bash
git clone <your-repo-url>
cd AI-Property-Rental-Manager
```

### 2. Configure Environment Variables

Create `server/.env`:
```env
PORT=4000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET_KEY=your_jwt_secret_key
GEMINI_API_KEY=your_gemini_api_key
```

Create `client/.env`:
```env
VITE_BASE_URL=http://localhost:4000
```

### 3. Install Dependencies
```bash
# Install backend dependencies
cd server
npm install

# Install frontend dependencies
cd ../client
npm install
```

### 4. Seed Sample Data (Optional)
Populate MongoDB with sample users across all roles, categories, properties, and rental requests:
```bash
cd server
npm run seed
```
> To wipe existing collections and re-seed from scratch, run `node src/seed.js --fresh`.

### 5. Run the Application
```bash
# Terminal 1 — Start Backend (from server/)
npm run dev

# Terminal 2 — Start Frontend (from client/)
npm run dev
```

The client runs at `http://localhost:5173` and the API server runs at `http://localhost:4000`.

---

## Demo Accounts (From Seed Script)

The Login page includes a collapsible **"Try a Demo Account"** quick-fill panel for testing all three roles:

| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@rental.com` | `Siddharth@123` |
| **Owner** | `rajesh.owner@rental.com` | `Rajesh@123` |
| **Renter** | `aarav.user@rental.com` | `Aarav@123` |

---

## API Route Prefixes

| Prefix | Resource |
| :--- | :--- |
| `/users` | Signup, login, profile CRUD, admin user management |
| `/categories` | Category listing and admin CRUD |
| `/properties` | Property CRUD, owner listings, paginated search & filters |
| `/rental-requests` | Send, track, withdraw pending requests, owner approval & rejection |
| `/ai` | Gemini AI description, summary, requirement parsing, recommendations |
| `/admin` | Platform stats, all properties, all rental requests |
| `/uploads` | Static serving of uploaded property & profile images |
