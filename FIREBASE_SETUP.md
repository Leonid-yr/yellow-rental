# Firebase Setup Guide for Yellow Rental

## Step 1: Create Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Create a project" or "Add project"
3. Enter project name: `yellow-rental-app`
4. Choose whether to enable Google Analytics (recommended)
5. Click "Create project"

## Step 2: Enable Services

### Firestore Database
1. In the left sidebar, click "Firestore Database"
2. Click "Create database"
3. Choose "Start in test mode" for development
4. Select a location (choose the closest to your users)
5. Click "Done"

### Authentication
1. In the left sidebar, click "Authentication"
2. Click "Get started"
3. Click "Sign-in method" tab
4. Enable "Email/Password" provider
5. Click "Save"

### Storage
1. In the left sidebar, click "Storage"
2. Click "Get started"
3. Choose "Start in test mode" for development
4. Select a location (same as Firestore)
5. Click "Done"

## Step 3: Get Configuration

1. In the left sidebar, click the gear icon ⚙️ next to "Project Overview"
2. Click "Project settings"
3. Scroll down to "Your apps" section
4. Click the web icon (</>)
5. Register app with name: `yellow-rental-web`
6. Copy the configuration object

## Step 4: Environment Variables

Create a `.env.local` file in your project root with:

```env
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key_here
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=123456789
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID=your_measurement_id
```

Replace the values with your actual Firebase configuration.

## Step 5: Security Rules

### Firestore Rules
Go to Firestore Database > Rules and update with:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users can read/write their own data
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    
    // Anyone can read scooters and locations
    match /scooters/{scooterId} {
      allow read: if true;
      allow write: if request.auth != null && request.auth.token.admin == true;
    }
    
    match /locations/{locationId} {
      allow read: if true;
      allow write: if request.auth != null && request.auth.token.admin == true;
    }
    
    // Bookings require authentication
    match /bookings/{bookingId} {
      allow read, write: if request.auth != null;
    }
  }
}
```

### Storage Rules
Go to Storage > Rules and update with:

```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /{allPaths=**} {
      allow read: if true;
      allow write: if request.auth != null;
    }
  }
}
```

## Step 6: Test Configuration

1. Restart your development server
2. Check browser console for any Firebase errors
3. Verify that the app loads without errors

## Step 7: Production Deployment

Before deploying to production:

1. Update Firestore rules to be more restrictive
2. Update Storage rules to be more restrictive
3. Set up proper authentication methods
4. Configure custom domains if needed
5. Set up monitoring and alerts

**⚠️ IMPORTANT: Environment Variables in Production**

Make sure to set all environment variables in your production environment (Vercel, Netlify, etc.):

```env
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key_here
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project.appspot.com  # ⚠️ CRITICAL - Must be set!
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=123456789
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID=your_measurement_id
```

**How to get `storageBucket` value:**
1. Go to Firebase Console
2. Click "Storage" in the left sidebar
3. Look for the bucket URL (e.g., `your-project.appspot.com`)
4. Or go to Project Settings > Your apps > Config and copy the `storageBucket` value

**Common error:** `Firebase Storage: No default bucket found`
**Solution:** Make sure `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET` is set in your production environment variables.

## Troubleshooting

### Common Issues:
- **Module not found**: Make sure all dependencies are installed
- **Firebase not initialized**: Check environment variables
- **Permission denied**: Check Firestore and Storage rules
- **Authentication errors**: Verify Authentication is enabled

### Support:
- [Firebase Documentation](https://firebase.google.com/docs)
- [Firebase Community](https://firebase.google.com/community)
- [Stack Overflow](https://stackoverflow.com/questions/tagged/firebase)



