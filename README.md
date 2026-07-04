# 🧭 Traveloop

**Traveloop** is a personalized travel planning application that turns multi-city trip coordination into something effortless — and a little cinematic. Plan smarter, pack better, and document every stop along the way.

<!-- Optional: add a hero screenshot or GIF here -->
<!-- ![Traveloop Preview](./preview.png) -->

---

## 🔗 Links

| | |
| :--- | :--- |
| **Live Demo** | [your-deployed-url-here](#) |
| **Repository** | [github.com/console-log-life/Traveloop](https://github.com/console-log-life/Traveloop) |

---

## ✨ Features

- **🗺️ AI Itinerary Builder** — Generate detailed, multi-city travel plans in seconds, tailored to your destinations and travel style.
- **💰 Budget Tracking** — Keep travel expenses in check with real-time tracking across your entire trip.
- **🎒 Packing Intelligence** — Smart packing lists that adapt to your destination, trip length, and forecasted weather.
- **📓 Travel Journal** — A beautiful, distraction-free space to document your journey as it happens.

---

## 🛠️ Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend** | React, Vite, Tailwind CSS, Framer Motion |
| **Backend / Auth / Storage** | Supabase |
| **UI Components** | Shadcn UI (built on Radix) |
| **Icons** | Lucide React |

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- A [Supabase](https://supabase.com) project (for Auth, Database, and Storage)

### 1. Clone the repository
```bash
git clone https://github.com/console-log-life/Traveloop.git
cd Traveloop
```

### 2. Install dependencies
```bash
npm install
```

### 3. Configure environment variables
Create a `.env` file in the project root:
```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 4. Run the development server
```bash
npm run dev
```

The app will be available at `http://localhost:5173` (Vite's default port).

### 5. Build for production
```bash
npm run build
```

---

## 📁 Project Structure

```
traveloop/
├── src/
│   ├── components/     # Reusable UI components (Shadcn/Radix-based)
│   ├── pages/           # Route-level views
│   ├── lib/              # Supabase client, utilities, helpers
│   └── styles/          # Tailwind config and global styles
├── public/               # Static assets
└── .env                  # Supabase credentials (not committed)
```

---

## 🗺️ Roadmap

- [ ] Collaborative trip planning (multi-user itineraries)
- [ ] Offline mode for packing lists and itineraries
- [ ] Currency conversion in budget tracking
- [ ] Shareable public trip journals

---

## 📄 License

<!-- Add your license here, e.g. MIT -->
