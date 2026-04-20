import { BrowserRouter, Routes, Route } from "react-router-dom";
import { BookingProvider } from "./context/BookingContext";
import { ThemeProvider } from "./context/ThemeContext";
import { FavouritesProvider } from "./context/FavouritesContext";
import { ToastProvider } from "./context/ToastContext";
import Navbar from "./components/Navbar";
import Toast from "./components/Toast";
import Home from "./pages/Home";
import Bookings from "./pages/Bookings";
import Explore from "./pages/Explore";
import Favourites from "./pages/Favourites";
import "./App.css";

function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <BookingProvider>
          <FavouritesProvider>
            <BrowserRouter>
              <div className="app">
                <Navbar />
                <main className="main-content">
                  <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/bookings" element={<Bookings />} />
                    <Route path="/explore" element={<Explore />} />
                    <Route path="/favourites" element={<Favourites />} />
                  </Routes>
                </main>
                <Toast />
              </div>
            </BrowserRouter>
          </FavouritesProvider>
        </BookingProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}

export default App;
