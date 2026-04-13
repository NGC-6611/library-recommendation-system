# 📚 Lumina — Intelligent Library Book Recommendation System

> A content-based book recommendation engine built with React, Firebase, and a seed-weighted scoring algorithm. Deployed on Replit.

---

## Table of Contents

1. [What is a Recommender System?](#1-what-is-a-recommender-system)
2. [How Recommender Systems Work](#2-how-recommender-systems-work)
3. [Types of Recommendation Approaches](#3-types-of-recommendation-approaches)
4. [The Lumina Algorithm — Seed-Based Weighted Scoring](#4-the-lumina-algorithm--seed-based-weighted-scoring)
5. [The Knowledge Base — IF-THEN Rules & Decision Trees](#5-the-knowledge-base--if-then-rules--decision-trees)
6. [Dataset — Goodreads 100K (Kaggle)](#6-dataset--goodreads-100k-kaggle)
7. [System Architecture](#7-system-architecture)
8. [Project Structure](#8-project-structure)
9. [How We Built It — Week by Week](#9-how-we-built-it--week-by-week)
10. [How to Run Locally](#10-how-to-run-locally)
11. [How to Deploy](#11-how-to-deploy)
12. [Firebase Setup](#12-firebase-setup)
13. [Future Roadmap](#13-future-roadmap)
14. [References](#14-references)

---

## 1. What is a Recommender System?

A **recommender system** is a type of information filtering system that predicts and surfaces items that a specific user is likely to find relevant or useful. You encounter recommender systems every day:

- Netflix suggesting shows based on what you've watched
- Spotify generating a "Discover Weekly" playlist
- Amazon showing "Customers who bought this also bought..."
- A librarian suggesting your next book based on what you enjoyed

In each case, the system's job is the same: reduce the overwhelming number of choices down to a personalised shortlist. This is sometimes called solving the **discovery problem** — helping users find things they didn't know they were looking for.

For libraries and academic institutions, this is especially valuable. A student who enjoyed one Python programming book might not know where to go next. A recommender system can bridge that gap automatically.

---

## 2. How Recommender Systems Work

At a high level, every recommender system follows the same three-step process:

```
1. COLLECT  →  Gather data about the user (preferences, history, ratings)
2. ANALYSE  →  Find patterns or matches in that data
3. SUGGEST  →  Surface items that match those patterns
```

The intelligence of the system lives entirely in Step 2 — *how* it analyses the data to find what the user is likely to enjoy next.

Most recommender systems use one of three core strategies: **collaborative filtering**, **content-based filtering**, or a **hybrid** of both. Lumina uses content-based filtering, which is explained below.

---

## 3. Types of Recommendation Approaches

### 3.1 Collaborative Filtering

Collaborative filtering works by finding users who are similar to you and recommending what they liked.

> *"Users who read the same books as you also enjoyed these..."*

**How it works:**
- Builds a matrix of all users vs. all items
- Finds users with similar rating/reading histories (user-based), or finds items with similar audiences (item-based)
- Recommends items that similar users liked but the current user hasn't seen yet

**The problem:** Collaborative filtering requires a large user base to work well. A brand-new system with 10 users can't find meaningful "similar users." This is called the **cold start problem**. Lumina is a new system with no historical user data — so collaborative filtering was not a suitable approach.

---

### 3.2 Content-Based Filtering ✅ *(Used in Lumina)*

Content-based filtering works by analysing the *properties of items themselves* — not the behaviour of other users.

> *"You liked books about Machine Learning → here are more books tagged Machine Learning."*

**How it works:**
- Builds a profile of the user's preferences from items they've already interacted with (in Lumina: the 3 "seed" books they select during onboarding)
- Compares those preferences against the attributes of every item in the catalogue (genre, author, tags)
- Recommends items whose attributes best match the user's profile

**Why Lumina uses this approach:**
- Works immediately for new users — no need for a large user base
- Fully deterministic and explainable — you can trace *exactly* why a book was recommended
- Fits the academic scope of this project and the knowledge-based systems methodology

---

### 3.3 Hybrid Approach

Many production systems (Netflix, Spotify) combine both approaches: content-based filtering handles new users, and collaborative filtering kicks in once enough user data exists. This is planned for a future phase of Lumina.

---

## 4. The Lumina Algorithm — Seed-Based Weighted Scoring

The core of Lumina is a custom algorithm we designed called the **Seed-Based Weighted Scoring Algorithm**. Here is the full logic:

### Step 1 — Onboarding (Seed Selection)

When a new user opens Lumina, they are shown a curated selection of books and asked to pick **3 "seed" books** that interest them. These seeds establish:
- A set of **preferred genres** (e.g. Technology, Fiction)
- A set of **preferred authors** (e.g. Robert C. Martin, George Orwell)

```js
// After onboarding, the system holds:
const userProfile = {
  seedGenres: ["Technology", "Fiction"],
  seedAuthors: ["Robert C. Martin", "George Orwell"],
  myLibrary: []  // Empty at first
};
```

### Step 2 — Weighted Scoring

The algorithm iterates over every book in the dataset (300 books) and assigns it a score based on how well it matches the user's seed profile.

The weights were chosen deliberately:

| Match Type | Weight | Reasoning |
|---|---|---|
| **Genre match** | `+5` | Genre is a broad signal — many books share a genre but differ greatly in style or topic. It's a useful but weaker signal. |
| **Author match** | `+10` | If a user liked a specific author's writing style, another book by that same author is a very strong recommendation. Author is a more specific and reliable signal. |
| **Already in library** | `skip` | The book is excluded entirely — no point recommending something the user has already read. |

```js
function calculateScore(book, userProfile) {
  let score = 0;

  // Genre match → +5 points
  if (userProfile.seedGenres.includes(book.genre)) {
    score += 5;
  }

  // Author match → +10 points (stronger signal)
  if (userProfile.seedAuthors.includes(book.author)) {
    score += 10;
  }

  return score;
}
```

A book that matches both genre AND author receives a combined score of `15` — the maximum. This means "same author, same genre" books rank highest, which aligns with what a librarian would intuitively suggest.

### Step 3 — Deduplication

Before scoring, every book in the user's `myLibrary` (their personal saved collection, stored in Firebase Firestore) is filtered out. This ensures recommendations only ever contain books the user hasn't read yet.

### Step 4 — Sort and Display

Books are sorted by score in descending order. The top results are rendered as `BookCard` components in the recommendations feed.

### Full Algorithm

```js
const recommendations = useMemo(() => {
  return dataset
    .filter(book => !myLibrary.includes(book.id))      // Step 3: Deduplication
    .map(book => ({
      ...book,
      score: calculateScore(book, userProfile)          // Step 2: Scoring
    }))
    .sort((a, b) => b.score - a.score);                 // Step 4: Sort by score
}, [myLibrary, userProfile.seeds]);                     // Only recalculates when these change
```

> **Performance note:** The `useMemo` hook ensures the algorithm only re-runs when the user's library or seeds change — not on every re-render. This keeps the UI running at 60fps even while computing 300 scores.

---

## 5. The Knowledge Base — IF-THEN Rules & Decision Trees

Lumina is a **knowledge-based system**. Beyond the scoring algorithm, the recommendation logic is grounded in explicit IF-THEN rules that encode domain knowledge about what readers of one type of book are likely to enjoy next.

### IF-THEN Rules

These rules were manually defined based on reading progression logic and subject-matter relationships:

```
IF student reads AI / Machine Learning books
  THEN suggest → Deep Learning, NLP, Data Science books

IF student reads Historical Fiction
  THEN suggest → History non-fiction, Biographies

IF student reads a book by Author X
  THEN heavily prioritise → other books by Author X  (+10 weight)

IF student reads Technology genre
  THEN suggest → Programming, Software Engineering, Systems Design

IF student reads Academic (Science)
  THEN suggest → Mathematics, Physics, Research Methodology

IF book is already in student's library
  THEN exclude from all recommendations
```

### Decision Tree

The recommendation decision tree models the path the system takes from a user arriving at the app to receiving a personalised book list:

```
ROOT: Has user completed onboarding?
  │
  ├── NO  → Show Onboarding screen (3 seed book selections)
  │
  └── YES → Extract genres and authors from seed books
              │
              FOR EACH book in dataset (300 books):
              │
              ├── genre ∈ seedGenres?     → score += 5
              ├── author ∈ seedAuthors?   → score += 10
              └── id ∈ myLibrary?         → skip (exclude)
              │
              SORT by score DESC
              │
              └── RETURN top N results as recommendation feed
```

---

## 6. Dataset — Goodreads 100K (Kaggle)

### Source

The raw data was sourced from the **[Goodreads 100K Books dataset on Kaggle](https://www.kaggle.com/)**, which contains over 100,000 book entries scraped from Goodreads, including titles, authors, genres, average ratings, and page counts.

### Research

We studied how recommender systems work using **[GeeksforGeeks — Recommender Systems](https://www.geeksforgeeks.org/)** as our primary reference during Week 1.

### Cleaning Process

The raw dataset required significant manual cleaning before it could be used:

1. **Removed duplicates** — filtered entries with identical ISBN or title-author combinations
2. **Removed incomplete entries** — dropped rows with missing or malformed genre tags
3. **Standardised genres** — collapsed all genre variants into 4 primary categories:
   - `Fiction`
   - `Academic`
   - `History`
   - `Technology`
4. **Curated 300 books** — selected 75 representative books per genre for a balanced, manageable dataset
5. **Structured as JSON** — converted to a `data.js` file with a consistent schema:

```json
{
  "id": "b001",
  "title": "Clean Code",
  "author": "Robert C. Martin",
  "genre": "Technology",
  "rating": 4.4,
  "pages": 431,
  "coverUrl": "https://firebasestorage.googleapis.com/...",
  "tags": ["programming", "software", "best-practices"]
}
```

---

## 7. System Architecture

Lumina follows a decoupled architecture — the presentation layer is separated from the data and logic layers.

```
┌────────────────────────────────────────────────────────────┐
│                    LUMINA WEB APP                          │
│                                                            │
│   ┌──────────────┐     ┌──────────────────────────────┐   │
│   │  Onboarding  │────▶│   Recommendation Engine      │   │
│   │  (3 Seeds)   │     │   Seed-Based Weighted Score   │   │
│   └──────────────┘     └───────────────┬──────────────┘   │
│                                        │                   │
│   ┌──────────────┐     ┌───────────────▼──────────────┐   │
│   │  My Library  │◀────│   data.js  (300-book JSON)    │   │
│   │  (Firestore) │     └──────────────────────────────┘   │
│   └──────────────┘                                         │
└────────────────────────────────────────────────────────────┘
              │                         │
     Firebase Firestore        Firebase Storage (CDN)
     (User library data)       (Cover art images)
```

| Layer | Technology | Role |
|---|---|---|
| Frontend | React.js (Vite) | UI, state management via Context API |
| Styling | Tailwind CSS | Utility-first responsive design, Glassmorphism UI |
| Recommendation Logic | JavaScript | Content-based filtering, weighted scoring |
| User Data | Firebase Firestore | Real-time sync of each user's book library |
| Cover Art | Firebase Storage | CDN for serving 300 book cover images |
| Deployment | Replit / Vercel | Production hosting |

---

## 8. Project Structure

```
lumina/
├── public/
│   └── index.html
├── src/
│   ├── App.jsx            # Root state controller, routing, recommendation logic
│   ├── data.js            # 300-book JSON dataset (the library backbone)
│   ├── firebase.js        # Firebase configuration and initialisation
│   ├── components/
│   │   ├── Onboarding.jsx # Seed book selection screen (user taste profile)
│   │   └── BookCard.jsx   # Reusable book display card component
│   └── index.css          # Tailwind base imports
├── .env                   # Firebase credentials (DO NOT commit this)
├── .gitignore
├── package.json
├── vite.config.js
└── README.md
```

---

## 9. How We Built It — Week by Week

### Week 1 — Research & Data Collection

- Studied how recommender systems work via GeeksforGeeks
- Compared collaborative filtering vs. content-based filtering approaches
- Identified and downloaded the Goodreads 100K dataset from Kaggle
- Decided on content-based filtering as the right approach given the cold-start constraint

### Week 2 — Knowledge Base Construction

- Defined the four book genre categories: Fiction, Academic, History, Technology
- Wrote the IF-THEN recommendation rules by hand, based on subject-matter logic
- Designed the decision tree for the recommendation flow
- Manually cleaned the raw Kaggle dataset (removed duplicates, fixed missing genres, standardised formatting)
- Curated 300 final books (75 per genre) and structured them as `data.js`

### Week 3 — Implementation

- Initialised the React project with Vite
- Built the Seed-Based Weighted Scoring Algorithm in `App.jsx`
- Built the `Onboarding.jsx` component for seed selection
- Built the `BookCard.jsx` reusable component
- Set up Firebase Firestore for user library persistence
- Uploaded cover art images to Firebase Storage and integrated CDN URLs into `data.js`
- Implemented `useMemo` for performance optimisation

### Week 4 — Testing & UI

- Tested the recommendation engine with mock student profiles across all 4 genres
- Verified the deduplication logic (already-read books correctly excluded)
- Tested edge cases: user with all seeds in one genre, user with mixed genres
- Styled the interface with Tailwind CSS — Glassmorphism design with backdrop blur, transparent card effects, and responsive grid layout
- Deployed to Replit for final testing

### Week 5 — Presentation

- Demonstrated the live system at [library-recommendation-system--mugurekimani661.replit.app](https://library-recommendation-system--mugurekimani661.replit.app)
- Presented the recommendation algorithm walkthrough
- Completed this documentation

---

## 10. How to Run Locally

### Prerequisites

- Node.js v18 or higher
- npm v9 or higher
- A Firebase project (see [Firebase Setup](#12-firebase-setup))

### Steps

```bash
# 1. Clone the repository
git clone https://github.com/your-username/lumina-library.git
cd lumina-library

# 2. Install dependencies
npm install

# 3. Create a .env file with your Firebase credentials
cp .env.example .env
# Then fill in your Firebase config values (see Firebase Setup section)

# 4. Start the development server
npm run dev

# 5. Open in browser
# → http://localhost:5173
```

### Environment Variables

Create a `.env` file in the root directory with the following:

```env
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
```

> ⚠️ Never commit your `.env` file. It is listed in `.gitignore` by default.

---

## 11. How to Deploy

### Deploy to Replit

1. Go to [replit.com](https://replit.com) and create a new Repl
2. Select **Import from GitHub** and paste your repository URL
3. In the Replit Shell, run:
   ```bash
   npm install
   npm run build
   ```
4. Set your environment variables in **Replit Secrets** (the lock icon in the sidebar) — add each `VITE_FIREBASE_*` variable
5. Configure the run command to serve the built output:
   ```bash
   npx serve dist
   ```
6. Click **Run** — Replit will provide a public URL

### Deploy to Vercel (Alternative)

```bash
# 1. Install the Vercel CLI
npm install -g vercel

# 2. From your project directory, run:
vercel

# 3. Follow the prompts — Vercel will auto-detect Vite
# 4. Add your environment variables in the Vercel dashboard
#    → Project Settings → Environment Variables
```

### Build for Production (Manual)

```bash
npm run build
# Output is in the /dist folder
# Serve it with any static host (Netlify, GitHub Pages, Firebase Hosting, etc.)
```

---

## 12. Firebase Setup

### 1. Create a Firebase Project

1. Go to [console.firebase.google.com](https://console.firebase.google.com)
2. Click **Add Project** → give it a name → click through the setup wizard
3. Once inside the project, click **Web** (the `</>` icon) to register a web app
4. Copy the config object — you'll paste these values into your `.env` file

### 2. Set Up Firestore

1. In the Firebase Console, go to **Firestore Database**
2. Click **Create database**
3. Start in **test mode** for development (allows open read/write — switch to production rules before going live)
4. The data structure Lumina writes looks like this:

```
users/
  {userId}/
    myLibrary: ["b001", "b043", "b112"]   // Array of saved book IDs
    seeds: ["b007", "b022", "b089"]       // 3 onboarding seed book IDs
```

### 3. Set Up Firebase Storage

1. In the Firebase Console, go to **Storage**
2. Click **Get Started** and follow the prompts
3. Upload your book cover images to the storage bucket
4. In Storage Rules, set public read access:

```
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /covers/{imageId} {
      allow read;          // Public read for cover images
      allow write: if false; // No public writes
    }
  }
}
```

5. Copy the download URLs for each image and add them to the `coverUrl` field in `data.js`

---

## 13. Future Roadmap

| Phase | Feature | Description |
|---|---|---|
| **Phase 2** | Reading Progress Tracker | Track pages read per book. Persist progress to Firestore with per-book granularity. |
| **Phase 3** | Social Discovery | Show trending seed books from other readers. Community-driven discovery without exposing personal libraries. |
| **Phase 4** | ML Model (TensorFlow.js) | Replace the deterministic scoring algorithm with a neural network trained on reading patterns — enabling nuanced "vibe-based" recommendations beyond genre and author. |

---

## 14. References

- GeeksforGeeks — [Recommender Systems](https://www.geeksforgeeks.org/recommendation-system-in-machine-learning/) *(primary research reference)*
- Kaggle — [Goodreads 100K Books Dataset](https://www.kaggle.com/) *(raw dataset source)*
- React Documentation — [useMemo](https://react.dev/reference/react/useMemo)
- Firebase Documentation — [Firestore](https://firebase.google.com/docs/firestore) | [Storage](https://firebase.google.com/docs/storage)
- Vite — [Getting Started](https://vitejs.dev/guide/)
- Tailwind CSS — [Documentation](https://tailwindcss.com/docs)

---

*Built as part of an academic knowledge-based systems project. Deployed at [library-recommendation-system--mugurekimani661.replit.app](https://library-recommendation-system--mugurekimani661.replit.app)*


# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
