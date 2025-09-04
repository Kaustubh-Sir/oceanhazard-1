import React from 'react';
import { useAuth } from '../hooks/useAuth';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Avatar, AvatarFallback } from './ui/avatar';
import { 
  LayoutDashboard, 
  Map, 
  Plus, 
  BarChart3, 
  Settings, 
  User, 
  LogOut,
  Waves,
  Shield,
  TrendingUp,
  Globe,
  X
} from 'lucide-react';

interface MobileMenuProps {
  activeView: string;
  setActiveView: (view: any) => void;
  userRole: string;
  language: string;
  setLanguage: (lang: string) => void;
  onClose: () => void;
}

export function MobileMenu({ activeView, setActiveView, userRole, language, setLanguage, onClose }: MobileMenuProps) {
  const { user, signOut } = useAuth();

  const navItems = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: LayoutDashboard,
      roles: ['citizen', 'official', 'analyst']
    },
    {
      id: 'map',
      label: 'Interactive Map',
      icon: Map,
      roles: ['citizen', 'official', 'analyst']
    },
    {
      id: 'report',
      label: 'Report Hazard',
      icon: Plus,
      roles: ['citizen', 'official', 'analyst']
    },
    {
      id: 'social',
      label: 'Social Analytics',
      icon: TrendingUp,
      roles: ['official', 'analyst']
    },
    {
      id: 'admin',
      label: 'Admin Panel',
      icon: Shield,
      roles: ['official', 'analyst']
    }
  ];

  const languages = [
    { code: 'en', label: 'English' },
    { code: 'hi', label: 'हिंदी' },
    { code: 'te', label: 'తెలుగు' },
    { code: 'ta', label: 'தமிழ்' },
    { code: 'ml', label: 'മലയാളം' },
    { code: 'kn', label: 'ಕನ್ನಡ' }
  ];

  const handleNavClick = (viewId: string) => {
    setActiveView(viewId);
    onClose();
  };

  const handleSignOut = async () => {
    await signOut();
    onClose();
  };

  const getRoleIcon = () => {
    switch (userRole) {
      case 'official':
        return <Shield className="w-4 h-4" />;
      case 'analyst':
        return <BarChart3 className="w-4 h-4" />;
      default:
        return <User className="w-4 h-4" />;
    }
  };

  const filteredNavItems = navItems.filter(item => item.roles.includes(userRole));

  return (
    <div className="h-full flex flex-col bg-white">
      {/* Header */}
      <div className="p-6 border-b border-gray-200 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-cyan-600 rounded-lg flex items-center justify-center">
            <Waves className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-gray-900">Ocean Guard</h1>
            <p className="text-xs text-gray-500">Hazard Monitoring</p>
          </div>
        </div>
        <Button variant="ghost" size="sm" onClick={onClose}>
          <X className="w-5 h-5" />
        </Button>
      </div>

      {/* User Profile */}
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center space-x-3">
          <Avatar className="h-10 w-10">
            <AvatarFallback className="bg-gray-100">
              {user?.user_metadata?.name?.charAt(0)?.toUpperCase() || 'U'}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <p className="font-medium text-gray-900">
              {user?.user_metadata?.name || 'User'}
            </p>
            <div className="flex items-center space-x-1 mt-1">
              <Badge variant="secondary" className="text-xs capitalize">
                {getRoleIcon()}
                <span className="ml-1">{userRole}</span>
              </Badge>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-2">
        {filteredNavItems.map((item) => {
          const IconComponent = item.icon;
          const isActive = activeView === item.id;
          
          return (
            <button
              key={item.id}
              onClick={() => handleNavClick(item.id)}
              className={`w-full flex items-center space-x-3 px-3 py-3 rounded-lg text-left transition-colors ${
                isActive
                  ? 'bg-blue-50 text-blue-700 border border-blue-200'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
              }`}
            >
              <IconComponent className={`w-5 h-5 ${isActive ? 'text-blue-600' : 'text-gray-400'}`} />
              <span className="font-medium">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Language Selector */}
      <div className="p-4 border-t border-gray-200">
        <div className="space-y-3">
          <div className="flex items-center space-x-2 text-sm text-gray-600">
            <Globe className="w-4 h-4" />
            <span>Language</span>
          </div>
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {languages.map((lang) => (
              <option key={lang.code} value={lang.code}>
                {lang.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Footer Actions */}
      <div className="p-4 border-t border-gray-200 space-y-2">
        <Button
          variant="ghost"
          className="w-full justify-start"
          onClick={() => handleNavClick('profile')}
        >
          <User className="w-4 h-4 mr-2" />
          Profile Settings
        </Button>
        <Button
          variant="ghost"
          className="w-full justify-start text-red-600 hover:text-red-700 hover:bg-red-50"
          onClick={handleSignOut}
        >
          <LogOut className="w-4 h-4 mr-2" />
          Sign Out
        </Button>
      </div>
    </div>
  );
}