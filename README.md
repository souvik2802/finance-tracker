# Personal Finance Tracker (Next.js + Tailwind + Firebase)

A full-stack web application to track income and expenses, categorize them, and visualize spending patterns. Includes a dashboard with charts, date/category filters, and monthly summaries.

## Tech
- Next.js 14 (App Router)
- Tailwind CSS
- Firebase (Auth + Firestore)
- Chart.js via react-chartjs-2

## Quick Start

1. **Create a Firebase project** in the Firebase console.
   - Enable Authentication -> Sign-in method -> Google (or add Email/Password).
   - Create a **Cloud Firestore** database in production or test mode.
   - Copy your web app credentials.

2. **Set environment variables**: create `.env.local` in the project root:

```
NEXT_PUBLIC_FIREBASE_API_KEY=your_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
```

3. **Install & run**:

```
npm install
npm run dev
```

Open http://localhost:3000

4. **Secure Firestore** (recommended): in Firebase console, add these rules (adapt as needed):

```
// firestore.rules
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /transactions/{docId} {
      allow read, write: if request.auth != null && request.auth.uid == resource.data.uid;
      allow create: if request.auth != null && request.resource.data.uid == request.auth.uid;
    }
  }
}
```

## Features
- Google sign-in (easy to swap for Email/Password)
- Add income/expense with category, date, note
- Date range filter + category filter
- Summary cards (income, expenses, balance)
- Pie chart by category, line chart monthly/net trend
- Clean, responsive Tailwind UI

## Notes
- All Firebase calls are client-side for simplicity. For advanced scenarios, consider server-side APIs or Edge functions.
- Extend categories as you like in `app/dashboard/page.tsx`.
- Add edit/delete as a next step (CRUD is easy to extend from this base).
