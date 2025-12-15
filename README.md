# Yellow Rental - Phuket Scooter Rental App

A professional scooter rental application for Phuket, Thailand, built with Next.js and Firebase.

## 🚀 IMPORTANT: i18n Migration Completed!

**The project now uses URL-based internationalization!**

👉 **Start here:** [START_HERE.md](START_HERE.md)

### Quick Links
- 📖 [Full Migration Documentation](I18N_MIGRATION.md)
- ⚡ [Quick Start Guide](QUICK_START.md)
- 🎨 [Visual Guide](VISUAL_GUIDE.md)
- 📝 [Changes Summary](CHANGES_SUMMARY.md)

### URL Structure (NEW)
- Russian: `/ru/*` (e.g., `/ru/cars`, `/ru/contacts`)
- English: `/en/*` (e.g., `/en/cars`, `/en/contacts`)

## Features

- 🛵 Premium scooter rental booking system
- 🌐 **Multi-language support (EN/RU) with URL-based routing**
- 📅 Date and time selection for rentals
- 📍 Multiple pickup locations across Phuket
- 🔐 Firebase authentication and database
- 📱 Fully responsive mobile-first design
- 🎨 Professional and modern UI/UX
- 🔍 **SEO-optimized with hreflang tags**

## Tech Stack

- **Frontend**: Next.js 15, React 19
- **Styling**: Tailwind CSS
- **Backend**: Firebase (Firestore, Auth, Storage)
- **UI Components**: Lucide React Icons
- **Date Picker**: React DatePicker
- **Animations**: Framer Motion

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn
- Firebase project

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd yellow-rental-app
```

2. Install dependencies:
```bash
npm install
```

3. Set up Firebase:
   - Create a new Firebase project at [Firebase Console](https://console.firebase.google.com/)
   - Enable Firestore, Authentication, and Storage
   - Create a `.env.local` file in the root directory with your Firebase config:

```env
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key_here
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=123456789
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID=your_measurement_id
```

4. Run the development server:
```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser.
   - Automatically redirects to `/ru` or `/en` based on browser language
   - Test both: `http://localhost:3000/ru` and `http://localhost:3000/en`

## Project Structure

```
src/
├── components/          # React components
│   ├── Header.jsx      # Main header with booking form
│   └── LanguageSwitcher.jsx  # Language switcher (EN/RU)
├── contexts/           # React contexts
│   └── LanguageContext.js    # i18n context (URL-based)
├── lib/                # Utility libraries
│   └── firebase.js     # Firebase configuration
├── locales/            # Translations
│   └── translations.js # EN/RU translations
├── pages/              # Next.js pages (auto i18n routing)
│   ├── index.js        # Home page
│   ├── _app.js         # App wrapper
│   ├── _document.js    # Document (dynamic lang attr)
│   └── api/            # API routes (no locale prefix)
├── styles/             # Global styles
│   └── globals.css     # Tailwind CSS and custom styles
└── utils/              # Utilities
    └── i18n.js         # i18n helper functions
middleware.js           # Next.js middleware for i18n
```

## Color Scheme

- **Primary**: Green tones (#22c55e, #16a34a)
- **Accent**: Lime green (#84cc16, #65a30d)
- **Yellow**: Brand accent (#eab308, #ca8a04)
- **Brand**: Signature color (#9dfe03) - used minimally
- **Neutral**: Gray scale (#fafafa, #1a1a1a)

## i18n Configuration

The project uses Next.js built-in internationalization:

```js
// next.config.mjs
i18n: {
  locales: ['en', 'ru'],
  defaultLocale: 'ru',
  localeDetection: true,
}
```

### How It Works
- All routes automatically support `/en/*` and `/ru/*`
- Language switcher changes URL and reloads page
- Language persists in URL (shareable links!)
- SEO-friendly with hreflang tags in sitemap
- No localStorage needed

### Testing
```bash
# Test Russian version
open http://localhost:3000/ru

# Test English version
open http://localhost:3000/en

# Test language detection
open http://localhost:3000
# → auto redirects to /ru or /en
```

## Features to Implement

- [x] Multi-language support (URL-based i18n)
- [ ] User authentication system
- [ ] Scooter availability checking
- [ ] Booking management
- [ ] Payment integration
- [ ] Admin dashboard
- [ ] Real-time availability updates
- [ ] Push notifications

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## License

This project is licensed under the MIT License.

## Support

For support, email info@yellowrental.com or create an issue in this repository.
