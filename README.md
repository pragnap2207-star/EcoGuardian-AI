# EcoGuardian AI — Intelligent Citizen Triage & GIS Command Center

> **Hackathon Challenge:** CleanAir & Clear Streets - Spotting and Fixing Local Pollution Hotspots  
> **Target Market:** Municipalities & Citizens of India (ULBs, Panchayats, Municipal Corporations)  
> **Team:** Nocturne AI  

---

## 🌍 Problem Statement

Urban environments across India face a massive, silent challenge in managing environmental health. Standard air quality index (AQI) apps rely on sparse, static, city-level monitoring stations. This approach completely overlooks hyper-local, episodic pollution events such as:
*   **Illegal open-air waste dumping** in vacant plots.
*   **Toxic garbage/plastic burning** in residential alleys.
*   **Industrial soot and smoke discharge** during overnight shifts.
*   **Uncontained construction and road dust** exacerbating PM2.5 levels.

Because citizens have had no direct, real-time feedback loops to report these hazards, municipalities are overwhelmed with manual, disorganized complaints. Triage takes days, localized events go unaddressed, and municipal officers lack the real-time GIS visualization and predictive forecasting tools needed to deploy cleanup crews proactively.

---

## 💡 The Solution: EcoGuardian AI

**EcoGuardian AI** bridges this critical gap. It is a dual-interface, hyper-local environmental reporting and analytics platform that transforms citizens into decentralized real-time sensors.

1.  **Citizen Portal (Mobile-First):** Citizens snap a photo of any pollution event. In under 3 seconds, the backend leverages Google’s advanced **Gemini AI** to perform multimodal visual triage—auto-verifying the photo, identifying the hazard category, estimating severity, and generating public-friendly safety explanations.
2.  **Municipal GIS Command Center:** Authorized officers use a highly polished, responsive administrative dashboard mapping active reports using **Google Maps Platform (GMP) Advanced Markers**. The dashboard aggregates reporting density into predictive hotspot forecasts and provides Gemini-generated tactical cleanup checklists, automating dispatch routing and field operations.

---

## ✨ Features

### 🤳 Citizen Web Portal
*   **Zero-Setup Reporting:** Snap and upload photos instantly without tedious mandatory registrations, maximizing participation.
*   **GPS Geo-Location Pinpointing:** Direct coordinates capture via the browser geolocator, synced perfectly with Google Maps API.
*   **Multilingual Support:** One-click localized toggle supporting English, Hindi (हिन्दी), Tamil (தமிழ்), Telugu (తెలుగు), Marathi (मराठी), and Bengali (বাংলা).
*   **Real-Time AI Visual Feedback:** Instantly informs citizens of what was spotted and estimated hazard levels to build civic trust and engagement.
*   **Anonymous Report Tracking:** Past submissions are preserved in secure, lightweight client-side `localStorage` with real-time status updates (*Submitted* ➔ *In Review* ➔ *Dispatched* ➔ *Resolved*).

### 🏛️ Municipal Command Dashboard
*   **Live GIS Command Center:** Full-screen Google Maps interface plotting active incidents with custom, color-coded visual markers corresponding to severity (Low, Medium, High).
*   **AI-Powered Triage Feed:** Officers see citizen photographs side-by-side with Gemini's detailed hazard analysis, environmental safety rationales, and recommended field equipment.
*   **Predictive Hotspot Warning Console:** Uses spatial clustering and temporal frequency analysis to predict which municipal wards are highly likely to develop critical pollution zones within the next 24 hours.
*   **Bento-Grid Analytics Panel:** Built-in Recharts charts displaying weekly report trends, distribution of pollution categories, and municipal turnaround times.
*   **Incident Lifecycle Toggles:** Easy status-management workflows allowing officers to mark reports as "Dispatched" and attach resolution images once cleared.

---

## 🛠️ Technology Stack

| Layer | Technology | Key Purpose |
| :--- | :--- | :--- |
| **Frontend UI** | React 19 (TypeScript), Vite | High-performance Single Page Application (SPA) skeleton |
| **Styling** | Tailwind CSS v4 | High-contrast, custom, fully responsive UI |
| **Animations** | Motion | Smooth micro-interactions, modal transitions, and slide-ins |
| **GIS / Mapping** | `@vis.gl/react-google-maps` | Interfacing with the Google Maps JavaScript API |
| **Charts** | Recharts | Interactive bento-grid analytics, trends, and gauges |
| **Icons** | Lucide React | Unified crisp visual icons |
| **Backend API** | Node.js, Express.js, `tsx` | Secure, server-side API endpoints and Vite proxy routing |
| **AI Engine** | `@google/genai` (Gemini SDK) | Secure, server-side multimodal image and text processing |
| **Database** | Firebase Firestore | Real-time, scalable NoSQL document persistence |
| **Admin Access** | Firebase Admin SDK | Secure database reads and updates on the Express backend |

---

## 🧩 Architecture

EcoGuardian AI implements a robust, full-stack, zero-trust architecture. API keys are completely isolated on the server, ensuring client-side browser traffic never exposes sensitive credentials.

```
                  +-----------------------------------+
                  |        Citizen React Client       |
                  |     (Local Storage / GPS Loc)     |
                  +-----------------+-----------------+
                                    |
                                    | (Submit Report: Image + GPS coordinates)
                                    v
                  +-----------------------------------+
                  |      Express API Proxy Server     |
                  |     (CORS Hardened / Rate Limit)  |
                  +--------+-----------------+--------+
                           |                 |
         (Secure API Call) |                 | (Write Metadata & AI Analysis)
                           v                 v
        +----------------------+         +----------------------+
        |   Gemini AI Engine   |         |  Firebase Firestore  |
        |  (gemini-3.5-flash)  |         | (Real-Time Db Async) |
        +-----------+----------+         +-----------+----------+
                    |                                |
                    | (Structured Response)          | (Real-time snapshots)
                    v                                v
                  +-----------------------------------+
                  |      Municipal GIS Dashboard      |
                  |     (Google Maps / Bento Charts)  |
                  +-----------------------------------+
```

### 🔒 Security & Database Posture (Zero-Trust)
*   **API Key Isolation:** Zero references to `GEMINI_API_KEY` or admin tokens on the client. The server proxies all intelligence and storage requests.
*   **Firestore Attribute-Based Security:** Regulated strictly via `/firestore.rules`.
    *   **Public:** Allowed to create reports and query their own submitted document IDs.
    *   **Officers:** Authenticated accounts can query listings, filter reports, update states (*dispatched*, *resolved*), and view predictive hotspots.
*   **Denial-of-Wallet Defense:** Static syntax checks (e.g., ID constraints, size limits) are performed inside rules *prior* to doing database lookups (`exists`/`get`), minimizing unnecessary read costs.

---

## 🤖 AI Workflow (Gemini Integration)

When a citizen submits a report, the Express server endpoint (`POST /api/reports/create`) manages the multi-stage visual triage flow:

1.  **Image Conversion:** The uploaded multipart image buffer is parsed and converted to a base64 `part`.
2.  **SDK Invocation:** The server instantiates the official `@google/genai` SDK and queries `gemini-3.5-flash` with the multimodal payload.
3.  **Strict Schema Enforcement:** To guarantee 100% JSON parsing safety, we supply a strict JSON `responseSchema` with enums, avoiding runtime crashes or hallucinations.
4.  **System Guidelines & Prompts:**
    *   **Role:** Expert Environmental Health & Municipal Triage Officer.
    *   **Instructions:** Analyze the photo, classify it under exact allowable categories (`garbage_burning`, `illegal_dumping`, `industrial_smoke`, `dust_hazard`), assign a severity, explain the localized hazard rationale, and recommend a list of field equipment.

---

## 💻 Local Installation & Setup

### Prerequisites
*   Node.js (v18.x or higher)
*   A Firebase project with Firestore enabled

### 1. Clone the Repository
```bash
git clone https://github.com/your-username/ecoguardian-ai.git
cd ecoguardian-ai
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Set Up Environment Variables
Create a `.env` file in the root directory based on `.env.example`:
```env
# Secure Backend Key (Server-side only, never committed)
GEMINI_API_KEY="your_google_gemini_api_key"

# Self-referential URL of the application
APP_URL="http://localhost:3000"

# Public Google Maps Key (Exposed on frontend)
GOOGLE_MAPS_PLATFORM_KEY="your_google_maps_javascript_api_key"
```

### 4. Set Up Firebase Service Account
To run the server locally, download your service account credential JSON from the Firebase Console (Project Settings ➔ Service Accounts). 
*   Place the file content or path in your environment setup, or let the applet authenticate via the implicit Google Cloud Application Default Credentials (ADC) if running inside GCP.

### 5. Run the Application in Development Mode
This starts the backend Express server using `tsx`, which boots and integrates the Vite dev server as middleware:
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) to view the application in your browser.

---

## 🚀 Production Build & Deployment

### 1. Bundle and Compile Fullstack Project
The project uses a unified compilation process. Run:
```bash
npm run build
```
This single command executes two steps:
1.  **Vite Client Build:** Compiles the React + Tailwind application into optimized, static production files inside the `/dist` folder.
2.  **Esbuild Server Build:** Compiles the TypeScript backend file `server.ts` into a single, bundled, ultra-efficient CommonJS server at `dist/server.cjs` with sourcemaps. This CJS bundler pattern bypasses Node's strict runtime ESM checks, enabling rapid cold starts in serverless runtimes.

### 2. Run the Production Build Locally
Verify that your compiled files start cleanly:
```bash
npm run start
```

### 3. Deploying to Google Cloud Run
EcoGuardian AI is fully serverless-ready. To deploy the container directly to Google Cloud Run:
```bash
gcloud builds submit --tag gcr.io/your-project-id/ecoguardian-ai
gcloud run deploy ecoguardian-ai \
  --image gcr.io/your-project-id/ecoguardian-ai \
  --platform managed \
  --port 3000 \
  --set-env-vars GEMINI_API_KEY="YOUR_KEY_HERE",GOOGLE_MAPS_PLATFORM_KEY="YOUR_KEY_HERE"
```

### 4. Deploying Firestore Rules
To secure your database, deploy the security rules file to your Firebase project:
```bash
firebase deploy --only firestore:rules
```

---

## 🔮 Future Scope

*   **Offline-First Reporting:** Integrate service workers and standard PWA storage to cache photo reports captured in underground structures or low-connectivity zones, syncing them automatically once internet returns.
*   **Google Routes API Optimization:** Generate optimal, multi-stop cleanup routes for municipal trucks, guiding crew dispatchers through the shortest routes covering active high-severity hotspots.
*   **Citizen Gamification & Leaderboards:** Award "Civic Guardian" badges to verified active reporters and display a public monthly "Cleanest Ward" scoreboard to incentivize community participation.
*   **Direct Swachhata Platform API Sync:** Integrate municipal resolution pipelines with the Indian Central Grievance / Swachh Bharat APIs, syncing incident tickets automatically with central government logs.

---

## ⚖️ License
This project is licensed under the MIT License - see the LICENSE file for details.
