# Yellow Rental - Phuket Scooter Rental App

A professional scooter rental application for Phuket, Thailand, built with Next.js and Firebase.

## Features

- 🛵 Premium scooter rental booking system
- 📅 Date and time selection for rentals
- 📍 Multiple pickup locations across Phuket
- 🔐 Firebase authentication and database
- 📱 Fully responsive mobile-first design
- 🎨 Professional and modern UI/UX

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

## Project Structure

```
src/
├── components/          # React components
│   └── Header.jsx      # Main header with booking form
├── lib/                # Utility libraries
│   └── firebase.js     # Firebase configuration
├── pages/              # Next.js pages
│   └── index.js        # Home page
└── styles/             # Global styles
    └── globals.css     # Tailwind CSS and custom styles
```

## Color Scheme

- **Primary**: Green tones (#22c55e, #16a34a)
- **Accent**: Lime green (#84cc16, #65a30d)
- **Yellow**: Brand accent (#eab308, #ca8a04)
- **Brand**: Signature color (#9dfe03) - used minimally
- **Neutral**: Gray scale (#fafafa, #1a1a1a)

## Features to Implement

- [ ] User authentication system
- [ ] Scooter availability checking
- [ ] Booking management
- [ ] Payment integration
- [ ] Admin dashboard
- [ ] Real-time availability updates
- [ ] Multi-language support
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
