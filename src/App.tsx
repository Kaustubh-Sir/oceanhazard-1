import React, { useState, useEffect } from 'react';
import { AuthProvider } from './components/AuthProvider';
import { LoginPage } from './components/LoginPage';
import { Dashboard } from './components/Dashboard';
import { ReportForm } from './components/ReportForm';
import { MapView } from './components/MapView';
import { SocialAnalytics } from './components/SocialAnalytics';
import { AdminPanel } from './components/AdminPanel';
import { UserProfile } from './components/UserProfile';
import { Navbar } from './components/Navbar';
import { MobileMenu } from './components/MobileMenu';
import { useAuth } from './hooks/useAuth';
import { Toaster } from './components/ui/sonner';
import { Menu, X } from 'lucide-react';

type ActiveView = 'dashboard' | 'map' | 'report' | 'social' | 'admin' | 'profile';

function AppContent() {
  const { user, loading } = useAuth();
  const [activeView, setActiveView] = useState<ActiveView>('dashboard');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [language, setLanguage] = useState('en');

  const userRole = user?.user_metadata?.role || 'citizen';

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-cyan-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading Ocean Guard...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <LoginPage />;
  }

  const renderActiveView = () => {
    switch (activeView) {
      case 'dashboard':
        return <Dashboard />;
      case 'map':
        return <MapView />;
      case 'report':
        return <ReportForm onSuccess={() => setActiveView('map')} />;
      case 'social':
        return <SocialAnalytics />;
      case 'admin':
        return <AdminPanel />;
      case 'profile':
        return <UserProfile />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-cyan-50">
      {/* Mobile Header */}
      <div className="lg:hidden bg-white shadow-sm border-b px-4 py-3 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-cyan-600 rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-sm">OG</span>
          </div>
          <h1 className="text-lg font-semibold text-gray-900">Ocean Guard</h1>
        </div>
        <button
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="p-2 rounded-lg hover:bg-gray-100"
        >
          {isMobileMenuOpen ? (
            <X className="w-6 h-6 text-gray-600" />
          ) : (
            <Menu className="w-6 h-6 text-gray-600" />
          )}
        </button>
      </div>

      <div className="flex h-screen lg:h-auto">
        {/* Desktop Sidebar */}
        <div className="hidden lg:block">
          <Navbar 
            activeView={activeView}
            setActiveView={setActiveView}
            userRole={userRole}
            language={language}
            setLanguage={setLanguage}
          />
        </div>

        {/* Mobile Menu Overlay */}
        {isMobileMenuOpen && (
          <div className="lg:hidden fixed inset-0 z-50 bg-black bg-opacity-50">
            <div className="bg-white w-80 h-full">
              <MobileMenu
                activeView={activeView}
                setActiveView={setActiveView}
                userRole={userRole}
                language={language}
                setLanguage={setLanguage}
                onClose={() => setIsMobileMenuOpen(false)}
              />
            </div>
          </div>
        )}

        {/* Main Content */}
        <div className="flex-1 lg:ml-0 overflow-hidden">
          <div className="h-full overflow-auto">
            {renderActiveView()}
          </div>
        </div>
      </div>

      <Toaster position="top-right" />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}