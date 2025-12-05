<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Ohtani Vision - Harada Method Tool

A digital implementation of the Harada Method 64-chart used by Shohei Ohtani to achieve goals, featuring AI assistance for generating pillars and tasks.

**View in AI Studio:** https://ai.studio/apps/drive/18U0Mf0OgPCgCJKCAh4Qzj-StjYox9DIc

## Features

- 🎯 **Mandala Chart**: Visual 9x9 grid goal-setting framework
- ☁️ **Cloud Sync**: Firebase/Firestore integration - access your charts from any device
- 🔐 **Anonymous Auth**: No login required - just start using it
- 💾 **Offline Support**: localStorage fallback when offline
- 📱 **Responsive**: Works on mobile, tablet, and desktop
- 📄 **PDF Export**: Export your chart as a PDF
- ✅ **Daily Check Sheet**: Track your critical 10 tasks
- 🎨 **Three View Modes**: Grid, List, and Routine tracking
- 🔄 **Auto-save**: Changes automatically sync after 2 seconds

## Quick Start

**See [PROJECT_SUMMARY.md](./PROJECT_SUMMARY.md) for complete documentation.**

### Local Development

**Prerequisites:** Node.js 18+, Firebase project

1. **Set up Firebase** (10 minutes):
   - Create Firebase project at https://console.firebase.google.com
   - Enable Firestore and Anonymous Authentication
   - Copy Firebase config from Project Settings

2. **Configure environment**:
   
   Create `.env.local`:
   ```bash
   NEXT_PUBLIC_FIREBASE_API_KEY=your-key
   NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your-domain
   NEXT_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
   NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your-bucket
   NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your-sender-id
   NEXT_PUBLIC_FIREBASE_APP_ID=your-app-id
   ```

3. **Install and run**:
   ```bash
   npm install
   npm run dev
   ```
   
   Open http://localhost:3000

4. **Build for production**:
   ```bash
   npm run build
   npm run start
   ```

## Deploy to Google Cloud Run

See [PROJECT_SUMMARY.md](./PROJECT_SUMMARY.md) for complete deployment guide.

**Quick deploy:**

```bash
cd harada-method

gcloud run deploy harada-method \
  --source . \
  --region us-central1 \
  --allow-unauthenticated \
  --set-env-vars \
NEXT_PUBLIC_FIREBASE_API_KEY=your-key,\
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your-domain,\
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your-project-id,\
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your-bucket,\
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your-sender-id,\
NEXT_PUBLIC_FIREBASE_APP_ID=your-app-id
```

**Important:** Replace the values with your actual Firebase configuration.

## Project Structure

```
harada-method/
├── app/
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx             # Main application page
├── components/
│   ├── MandalaChart.tsx     # Main 9x9 grid component
│   ├── SubGrid.tsx          # Individual 3x3 subgrid
│   ├── RoutineList.tsx      # List view of all tasks
│   └── RoutineCheckSheet.tsx # Daily tracking sheet
├── services/
│   └── gemini.ts            # For reference (not used)
├── types.ts                 # TypeScript interfaces
└── deploy.sh                # Deployment script
```

## Data & Privacy

✅ **Privacy First:** Your data syncs securely with Firebase.

- Anonymous authentication (no email/password needed)
- Each browser gets a unique user ID
- Only you can access your data
- localStorage backup for offline use
- Firestore security rules protect your charts
- Firebase free tier covers personal use ($0/month)

## Documentation

- **[README.md](./README.md)** - Quick start and features (you are here)
- **[PROJECT_SUMMARY.md](./PROJECT_SUMMARY.md)** - Complete project documentation, technical details, and deployment guide

## Technology Stack

- **Framework:** Next.js 16 (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **Icons:** Lucide React
- **PDF Export:** jsPDF + html2canvas
- **Database:** Firebase Firestore
- **Authentication:** Firebase Anonymous Auth
- **Storage:** Firestore + localStorage (offline fallback)
- **Hosting:** Google Cloud Run

## Usage

1. **Set Your Main Goal:** Enter your primary objective in the center
2. **Define 8 Pillars:** Break down your goal into 8 key areas
3. **Create Tasks:** For each pillar, define 8 actionable tasks
4. **Select Critical 10:** Choose your most important daily tasks
5. **Track Progress:** Use the routine check sheet to mark completed tasks
6. **Export:** Save your chart as a PDF

**Tip:** Use the Shohei Ohtani example template for inspiration!

## License

MIT License - Feel free to use and modify!

## Credits

Based on the Harada Method goal-setting framework used by Shohei Ohtani.
