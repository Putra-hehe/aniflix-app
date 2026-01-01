import React, { useState } from 'react';
import { AuthProvider } from './context/AuthContext';
import { HeaderNav } from './components/HeaderNav';
import { Footer } from './components/Footer';
import { HomePage } from './pages/HomePage';
import { SeriesPage } from './pages/SeriesPage';
import { MoviesPage } from './pages/MoviesPage';
import { MyListPage } from './pages/MyListPage';
import { UploadPage } from './pages/UploadPage';
import { SearchPage } from './pages/SearchPage';
import { UpdatePage } from './pages/UpdatePage';
import { Toaster } from './components/ui/sonner';

export default function App() {
  const [currentPage, setCurrentPage] = useState('home');

  const renderPage = () => {
    switch (currentPage) {
      case 'home':
        return <HomePage />;
      case 'series':
        return <SeriesPage />;
      case 'movies':
        return <MoviesPage />;
      case 'mylist':
        return <MyListPage />;
      case 'upload':
        return <UploadPage />;
      case 'update':
        return <UpdatePage />;
      case 'search':
        return <SearchPage />;
      default:
        return <HomePage />;
    }
  };

  return (
    <AuthProvider>
      <div className="dark min-h-screen bg-black">
        <HeaderNav currentPage={currentPage} onNavigate={setCurrentPage} />
        
        <main>
          {renderPage()}
        </main>

        <Footer />

        <Toaster position="top-right" theme="dark" />
      </div>
    </AuthProvider>
  );
}
