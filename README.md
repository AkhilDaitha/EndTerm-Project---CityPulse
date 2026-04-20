# 🌃 CityPulse

**CityPulse** is a dynamic web application built for seamless event discovery and booking. It helps users find exciting events in their city, manage bookings with seat selection, save favorite events, and more—all powered by an intuitive and modern UI.

## ✨ Features

- **Interactive Event Discovery**: Browse events tailored to your city, with dynamic categorization and intelligent recommendations ("You might also like...").
- **Smart Booking System**: Manage ticket reservations, dynamic guest counts, and seat availability tracking directly from the event details.
- **Urgent Availability Badges**: See real-time tags highlighting low seat availability and quick-selling events.
- **Favorites & Wishlist**: Save interesting events to your personalized Favourites list for quick access later.
- **Theming & Accessibility**: Built-in support for multiple theme preferences (Light & Dark mode).
- **Recent Views**: Keep track of events you have recently viewed to never lose an opportunity.
- **Responsive Design**: Looks beautiful whether you are browsing on a desktop or a mobile device.

## 🚀 Tech Stack

- **Frontend**: React 19, React Router (v7)
- **Build Tool**: Vite
- **Backend & Database**: Firebase Firestore (v12)
- **State Management**: React Context API (`BookingContext`, `FavouritesContext`, `ThemeContext`, `ToastContext`)

## 📂 Project Structure

```text
CityPulse/
├── public/                 # Static assets
└── src/
    ├── components/         # Reusable UI components (Navbar, EventCard, Toast, etc.)
    ├── context/            # React Context providers for global state
    ├── data/               # Static datasets and mocks (if applicable)
    ├── pages/              # Primary route views (Home, Explore, Bookings, Favourites)
    ├── App.jsx             # Main application component & routing
    ├── App.css             # Main styling constraints
    └── main.jsx            # Entry point
```

## 🛠 Getting Started

### Prerequisites

You'll need [Node.js](https://nodejs.org/) installed on your machine.

### Installation

1. **Clone the repository (or navigate to the project root)**
   ```sh
   cd CityPulse
   ```

2. **Install dependencies**
   ```sh
   npm install
   ```

3. **Configure Firebase**
   - Create a Firebase project in the [Firebase Console](https://console.firebase.google.com/).
   - Enable **Firestore Database**.
   - Create a `.env.local` file in the root of your project and add your Firebase credentials:
     ```env
     VITE_FIREBASE_API_KEY=your_api_key
     VITE_FIREBASE_AUTH_DOMAIN=your_auth_domain
     VITE_FIREBASE_PROJECT_ID=your_project_id
     VITE_FIREBASE_STORAGE_BUCKET=your_storage_bucket
     VITE_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
     VITE_FIREBASE_APP_ID=your_app_id
     ```

4. **Run the development server**
   ```sh
   npm run dev
   ```

5. **Open in browser**
   Open [http://localhost:5173](http://localhost:5173) in your browser.

## 📜 Scripts

- `npm run dev`: Starts the development server.
- `npm run build`: Bundles the app into static files for production.
- `npm run lint`: Runs ESLint to catch syntax and style issues.
- `npm run preview`: Previews the built application locally.

## 🤝 Contribution

Contributions, issues, and feature requests are welcome! Feel free to modify and expand the database structure or tackle new UI improvements. 
