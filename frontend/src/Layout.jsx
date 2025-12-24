import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { motion, AnimatePresence } from 'framer-motion';
import { base44 } from '@/api/base44Client';
import {
  Home,
  Camera,
  Gamepad2,
  Lock,
  Heart,
  PenTool,
  Sparkles,
  MessageCircle,
  Calendar,
  Map,
  Menu,
  X,
  LogOut,
  User
} from 'lucide-react';
import CoinHeartDisplay from '@/components/ui/CoinHeartDisplay';
import BackendStatus from '@/components/ui/BackendStatus';
import AchievementToast from '@/components/ui/AchievementToast';

const navItems = [
  { name: 'Home', page: 'Home', icon: Home },
  { name: 'Memories', page: 'MemoryCapsule', icon: Camera },
  { name: 'Studio', page: 'MediaStudio', icon: Sparkles },
  { name: 'Arcade', page: 'Arcade', icon: Gamepad2 },
  { name: 'Trails', page: 'TreasureTrails', icon: Map },
  { name: 'Vault', page: 'TimeVault', icon: Lock },
  { name: 'Create', page: 'CreateTogether', icon: PenTool },
  { name: 'Dreams', page: 'Dreams', icon: Heart },
  { name: 'Unsaid', page: 'SafeSpace', icon: MessageCircle },
  { name: 'Year Review', page: 'YearReview', icon: Calendar },
];

export default function Layout({ children, currentPageName }) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const currentUser = await base44.auth.me();
      setUser(currentUser);
      
      const profiles = await base44.entities.UserProfile.filter({ created_by: currentUser.email });
      if (profiles.length > 0) {
        setProfile(profiles[0]);
      }
    } catch (e) {
      console.log('User not logged in');
    }
  };

  const handleLogout = () => {
    base44.auth.logout();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50/50 via-white to-purple-50/30">
      <BackendStatus />
      <AchievementToast />
      <style>{`
        :root {
          --color-primary: #e8b4b8;
          --color-secondary: #d4a574;
          --color-background: #fdf8f5;
          --color-text: #3d3d3d;
        }
        
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-10px); }
        }
        
        .nav-item-active {
          background: linear-gradient(135deg, #fce4e4 0%, #f8e8f8 100%);
        }
      `}</style>

      {/* Mobile Header */}
      <header className="lg:hidden fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-lg border-b border-rose-100">
        <div className="flex items-center justify-between px-4 py-3">
          <Link to={createPageUrl('Home')} className="flex items-center gap-2">
            <Heart className="w-6 h-6 text-rose-400 fill-rose-400" />
            <span className="font-medium text-stone-700">Our Space</span>
          </Link>
          
          <div className="flex items-center gap-3">
            {profile && <CoinHeartDisplay coins={profile.coins} hearts={profile.hearts} compact />}
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="p-2 rounded-lg hover:bg-rose-50 transition-colors"
            >
              {isMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ opacity: 0, x: '100%' }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: '100%' }}
            transition={{ type: 'spring', damping: 25 }}
            className="lg:hidden fixed inset-0 z-40 bg-white pt-16"
          >
            <nav className="p-4 space-y-2">
              {navItems.map((item) => (
                <Link
                  key={item.page}
                  to={createPageUrl(item.page)}
                  onClick={() => setIsMenuOpen(false)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                    currentPageName === item.page
                      ? 'nav-item-active text-rose-600'
                      : 'hover:bg-rose-50 text-stone-600'
                  }`}
                >
                  <item.icon className="w-5 h-5" />
                  <span className="font-medium">{item.name}</span>
                </Link>
              ))}
              
              <div className="pt-4 border-t border-rose-100 mt-4">
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-3 px-4 py-3 rounded-xl text-stone-500 hover:bg-rose-50 w-full"
                >
                  <LogOut className="w-5 h-5" />
                  <span>Logout</span>
                </button>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex flex-col fixed left-0 top-0 bottom-0 w-64 bg-white/60 backdrop-blur-xl border-r border-rose-100 z-30">
        <div className="p-6">
          <Link to={createPageUrl('Home')} className="flex items-center gap-3">
            <motion.div
              animate={{ scale: [1, 1.1, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              <Heart className="w-8 h-8 text-rose-400 fill-rose-400" />
            </motion.div>
            <span className="text-xl font-light text-stone-700">Our Space</span>
          </Link>
        </div>

        {profile && (
          <div className="px-6 pb-4">
            <CoinHeartDisplay coins={profile.coins} hearts={profile.hearts} />
          </div>
        )}

        <nav className="flex-1 px-4 py-2 space-y-1 overflow-y-auto">
          {navItems.map((item) => (
            <Link
              key={item.page}
              to={createPageUrl(item.page)}
              className={`flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all duration-200 ${
                currentPageName === item.page
                  ? 'nav-item-active text-rose-600 shadow-sm'
                  : 'hover:bg-rose-50/80 text-stone-600'
              }`}
            >
              <item.icon className="w-5 h-5" />
              <span className="font-medium text-sm">{item.name}</span>
            </Link>
          ))}
        </nav>

        <div className="p-4 border-t border-rose-100">
          <div className="flex items-center gap-3 px-3 py-2">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-rose-200 to-purple-200 flex items-center justify-center">
              <User className="w-5 h-5 text-rose-600" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-stone-700 truncate">
                {profile?.display_name || user?.full_name || 'You'}
              </p>
            </div>
            <button
              onClick={handleLogout}
              className="p-2 rounded-lg hover:bg-rose-50 text-stone-400 hover:text-rose-500 transition-colors"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="lg:ml-64 pt-16 lg:pt-0 min-h-screen">
        <div className="p-4 lg:p-8 max-w-6xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
}