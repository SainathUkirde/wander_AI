# WanderAI – Smart AI Trip Planner

> **"Plan Your Journey. Let AI Create the Adventure."**
>
> **Practical No. 08 – Mini Project: Create and Present an AI-Enabled Full Stack Application.**

---

## Quick Start (Windows / VS Code)

1. Extract the ZIP and open the `WanderAI_Voice_Feedback_Updated` folder in VS Code.
2. Select **Terminal → New Terminal**.
3. Run `npm.cmd install` once to install dependencies.
4. Run `npm.cmd run dev` to start the server.
5. Open `http://localhost:3000` in Chrome. Keep the terminal open while using the site.

Voice input requires microphone permission and a browser that supports the Web Speech API (for example, Chrome or Edge). Spoken replies are controlled by the **Voice replies** button in the chatbot. Feedback is stored in the current browser only for demonstration purposes.

## 🌟 Executive Overview

**WanderAI** is an AI-enabled full-stack travel-tech web application that generates personalized, comprehensive, day-by-day travel itineraries, budget breakdowns, stay recommendations, packing checklists, and local cultural advice.

It is designed to demonstrate full-stack engineering principles, RESTful architecture, prompt engineering, asynchronous client-server communication, and browser persistence.

---

## 🚀 Key Features

1. **Full-Screen Travel Video Slideshow Hero Section**
   - Seamless crossfade between 7 hero background destinations:
     1. **Jammu & Kashmir** (India)
     2. **Paris** (France)
     3. **London** (United Kingdom)
     4. **Switzerland** (Europe)
     5. **Manali** (India)
     6. **Goa** (India)
     7. **Dubai** (United Arab Emirates)
   - Ladakh remains available in the trip planner and destination explorer, but its background video and road-photo fallback have been removed.
   - Features subtle 5–10% overlay so destination scenery remains crisp.
   - Dual-layer video player with automated playback, crossfade, and interactive thumbnail controls.
   - Built-in graceful fallback to high-resolution photography if local or streaming video is slow.

2. **AI Trip Planner Engine**
   - Input destination with quick-select chips.
   - Starting location, traveler party size (Solo, Couple, Family, Group).
   - Interactive duration slider (1 to 30 days).
   - Total budget allocation with multi-currency support (`INR ₹`, `USD $`, `EUR €`, `GBP £`).
   - 10 Travel Styles: Adventure, Luxury, Budget, Relaxation, Family, Romantic, Cultural, Nature, Photography, Backpacking.
   - Granular preferences: Accommodation type, dietary preference, transit mode, and special notes.

3. **Intelligent Itinerary Generation (Gemini 3.8 Flash)**
   - Day-by-day timeline with Morning, Afternoon, and Evening activities.
   - Curated restaurant/dish suggestions for lunch and dinner.
   - Daily transportation mode and estimated daily spend.
   - AI trip overview tagline and personalized summary ("Your Perfect Adventure").

4. **Visual Budget Breakdown**
   - Categorized allocation for Accommodation, Transportation, Food, Activities, Shopping, and Miscellaneous.
   - Visual progress bars with percentage distribution and per-traveler averages.
   - Clearly labeled as AI-generated planning estimates.

5. **Destination Highlights & Stays**
   - Top Attractions, Hidden Gems, Best Experiences, and Recommended Neighborhoods.
   - 3-tier Stay suggestions: Budget Friendly, Comfort Boutique, and Luxury Resort.

6. **Interactive Packing Checklist & Travel Tips**
   - Categorized checklist: Clothes, Documents, Tech, Medicines, Accessories, Weather Items.
   - State persisted in `localStorage` so checkmarks remain across reloads.
   - Typical climate and temperature range guidance, safety rules, local customs, and money/SIM advice.

7. **Floating AI Travel Assistant with Voice (WanderAI Concierge)**
   - Always-accessible floating chat drawer connected to `POST /api/chat`.
   - Context-aware chatbot powered by Gemini when an API key is configured.
   - Quick prompt chips for common queries.
   - Browser speech recognition lets visitors speak a travel question (supported browsers such as Chrome/Edge); speech synthesis can read new answers aloud.

8. **Traveler Feedback & Star Ratings**
   - Dedicated Feedback navigation tab and footer link.
   - Visitors can select 1–5 stars, optionally add their name and review, and submit feedback.
   - Displays the real average from submitted ratings, total ratings, and the six most recent entries.
   - Uses browser `localStorage` for the college demo, so feedback is local to that browser and is not a shared online rating database.

9. **Offline Persistence & Trip Management**
   - "Save This Trip" saves full itinerary JSON to browser `localStorage`.
   - "My Trips" dashboard with search filter, duplicate/re-plan, and delete actions.
   - "Share Trip" copies formatted itinerary summary to clipboard.
   - "Download / Print" launches print layout formatted via `@media print`.

10. **Theme & Responsiveness**
   - Dark Mode (Deep Navy `#0B132B` & Sky Blue `#38BDF8`) and Light Mode toggle with `localStorage` persistence.
   - Fully responsive on Desktop, Tablet, and Mobile with hamburger navigation.

---

## 🛠️ Technology Stack

| Layer | Technology | Purpose |
|---|---|---|
| **Frontend** | HTML5, CSS3, Vanilla JavaScript (ES6+) | Single-Page Application, glassmorphic UI, video crossfade, DOM manipulation |
| **Backend** | Node.js, Express.js | REST API, request validation, proxying AI requests |
| **AI Engine** | Google Gemini API (`@google/genai`) | Model: `gemini-3.8-flash` for structured itinerary synthesis and concierge chat |
| **Storage** | Browser `localStorage` | Storing saved trips, checklist states, and theme preferences |
| **Styling** | Custom CSS3 + Tailwind CSS | Responsive layout, modern glassmorphism, print stylesheets |

---

## 📁 Project Directory Structure

```text
WanderAI/
│
├── package.json               # NPM dependencies, scripts, and metadata
├── server.ts                  # Development & production server (Vite + Express on port 3000)
├── server.js                  # Standalone Express server (direct 'node server.js' support)
├── .env.example               # Template for environment variables (GEMINI_API_KEY)
├── .gitignore                 # Git ignore configuration
├── README.md                  # Complete project documentation & presentation guide
├── metadata.json              # Applet metadata & server-side Gemini capability flag
├── tsconfig.json              # TypeScript compilation rules
├── vite.config.ts             # Vite bundler configuration
│
├── services/
│   ├── geminiService.ts       # Gemini API client, schema prompts, & smart fallback logic
│   └── geminiService.js       # Pure JavaScript service equivalent
│
├── routes/
│   ├── trip.ts                # REST routes: POST /api/generate-trip, GET /api/destinations
│   ├── trip.js                # Pure JavaScript trip router
│   ├── chat.ts                # REST route: POST /api/chat
│   └── chat.js                # Pure JavaScript chat router
│
└── public/
    ├── index.html             # Main HTML5 application entry point
    ├── style.css              # Complete CSS3 design system, themes, and animations
    ├── script.js              # Vanilla JS: Video engine, planner, API client, & chat
    │
    └── assets/
        ├── images/            # Destination photographic fallback assets
        └── videos/            # Optional MP4 videos for the seven non-Ladakh hero backgrounds
```

---

## ⚙️ Installation & Running Locally

### Step 1: Install Dependencies
Open a terminal in the project directory and run this on Windows PowerShell:
```powershell
npm.cmd install
```

The project package uses a compatible esbuild version for Vite 8. This ZIP intentionally omits `node_modules` and the stale lockfile; npm creates a fresh lockfile during installation.

### Step 2: Configure Environment Variables
Copy `.env.example` to `.env` (PowerShell):
```powershell
Copy-Item .env.example .env
```
Add your Gemini API key inside `.env`:
```env
GEMINI_API_KEY="AIzaSy..."
```
*(Note: If no API key is provided, WanderAI includes an intelligent dynamic fallback generator that synthesizes realistic, destination-tailored itineraries so the application never breaks during offline presentations).*

### Step 3: Run the Application
You can run WanderAI using either command:

**Development mode (Vite + Express):**
```powershell
npm.cmd run dev
```

**Or standalone Node.js server:**
```bash
node server.js
```
The server will start at: **`http://localhost:3000`**

---

## 📹 How to Add Custom Destination Videos

The hero background slideshow uses 7 destinations (Kashmir, Paris, London, Switzerland, Manali, Goa, and Dubai). Ladakh is intentionally excluded from background video playback, but it remains a selectable trip-planning destination.

To add your own MP4 video files:
1. Place standard `.mp4` video clips into `public/assets/videos/`.
2. Use destination-specific file names for the destinations in the hero slideshow. Do not add a Ladakh road background unless you want to restore that video manually.
3. Optimal video specs: 720p or 1080p, 24/30 fps, under 20MB.
4. If a local file is missing, the player automatically falls back to curated high-resolution landscape photography so the background is always vibrant.

---

## 🎓 How to Explain This Project to Faculty (Viva & Presentation Guide)

When presenting this project for **Practical No. 08 – Mini Project: Create and Present an AI-Enabled Full Stack Application**, explain the project in 5 clear architectural pillars:

### 1. The Real-World Problem
Travel planning is fragmented across dozens of blogs, maps, and review sites. Travelers struggle to align budgets with realistic daily travel times. WanderAI acts as an end-to-end AI travel architect that creates tailored, synchronized itineraries in seconds.

### 2. Client-Server Architecture
Explain the data flow:
1. **Client (Browser):** The user fills the travel planner form on `index.html`.
2. **REST API Request:** Vanilla JavaScript (`public/script.js`) makes an asynchronous HTTP `POST` request with a JSON payload to `/api/generate-trip`.
3. **Backend Middleware:** Express.js (`server.ts` / `server.js`) receives and validates all fields (destination string sanitization, duration range 1–30, positive budget check).
4. **AI Generation:** The backend calls Google Gemini API (`gemini-3.8-flash`) using `@google/genai` TypeScript SDK with a strict JSON system prompt.
5. **Client Rendering:** The client parses the structured JSON and dynamically builds the Day-by-Day timeline, budget progress bars, packing checklist, and stay cards.
6. **Local Persistence:** The user can save trips or packing checklist progress directly to browser `localStorage`.

### 3. Key Viva Questions & Model Answers

- **Q: Why is the Gemini API key kept strictly on the server and not in client JavaScript?**
  *Answer:* Storing API keys in frontend code exposes them in the browser's Network tab and source code, allowing unauthorized users to steal credentials. By proxying all AI requests through our Node.js/Express backend (`/api/generate-trip`), the key is kept securely inside server environment variables (`process.env.GEMINI_API_KEY`).

- **Q: Which Gemini model was selected and why?**
  *Answer:* We use `gemini-3.8-flash`. It delivers sub-second response times, handles structured JSON output reliably, and has high token throughput for generating comprehensive multi-day itineraries.

- **Q: How does the application ensure reliable output format from the LLM?**
  *Answer:* In `services/geminiService.ts`, we set `responseMimeType: "application/json"` and provide a detailed JSON blueprint. We also validate the parsed response keys and include a dynamic fallback algorithm if network or quota limitations occur.

- **Q: How is data stored without an external SQL/NoSQL database?**
  *Answer:* For this mini-project, we leverage HTML5 `localStorage`. This allows instant offline retrieval of saved itineraries, checklist state persistence, and instant trip duplication without incurring database hosting overhead or latency.

---

## 📦 How to Create a ZIP for Submission

To create a clean submission ZIP file:
1. Delete the `node_modules` folder to keep the file size compact:
   ```bash
   rm -rf node_modules dist
   ```
2. Compress the project folder into `WanderAI_MiniProject_AryaJagtap.zip`.
3. The examiner can unpack the ZIP, run `npm install`, add their `.env`, and start with `npm start` or `node server.js`.

---

## ⚖️ License & Credits
- Built for Practical No. 08: Mini Project
- AI Engine: Google Gemini API
- Icons & Media: Public Domain & Curated CC Travel Photography


## Multiple Travel Style Selection

In the Trip Planner, click multiple cards under “Choose Your Travel Styles” to select combinations such as Adventure + Nature + Photography. Selected cards show a check mark. Keep at least one style selected. The selected styles are sent together to the itinerary generator.
