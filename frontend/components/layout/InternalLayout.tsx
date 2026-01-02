
import React, { useState } from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  BookOpen, 
  Users, 
  AreaChart, 
  Settings, 
  LogOut, 
  Bell, 
  Search,
  Heart,
  ShieldCheck,
  Sparkles,
  MapPin,
  CheckCircle2,
  Tag,
  FileText,
  ChevronLeft,
  ChevronRight,
  Mail,
  Activity,
  UserCheck
} from 'lucide-react';
import { UserRole } from '../../types';
import LanguageSelector from '../common/LanguageSelector';
import { removeAuthToken } from '../../services/api';

interface InternalLayoutProps {
  user: { name: string; role: UserRole };
  onLogout: () => void;
}

const AyrabLogo = ({ className = "h-6 w-6" }) => (
  <svg viewBox="0 0 100 100" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="50" cy="50" r="48" fill="#004685" />
    <rect x="25" y="32" width="35" height="7" rx="1" fill="white" />
    <rect x="40" y="44" width="35" height="7" rx="1" fill="white" />
    <rect x="25" y="56" width="35" height="7" rx="1" fill="white" />
    <rect x="40" y="68" width="35" height="7" rx="1" fill="white" />
  </svg>
);

const InternalLayout: React.FC<InternalLayoutProps> = ({ user, onLogout }) => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    removeAuthToken();
    onLogout();
    navigate('/login');
  };

  const menuItems = [
    { name: 'Overview', icon: LayoutDashboard, path: '/admin' },
    { name: 'Campaigns', icon: BookOpen, path: '/admin/campaigns' },
    { name: 'Categories', icon: Tag, path: '/admin/categories' },
    { name: 'Donors', icon: Users, path: '/admin/users' },
    { name: 'CRM', icon: UserCheck, path: '/admin/crm' },
    { name: 'Reports', icon: AreaChart, path: '/admin/reports' },
    { name: 'Blog', icon: FileText, path: '/admin/blog' },
    { name: 'System', icon: Activity, path: '/admin/system' },
    { name: 'Settings', icon: Settings, path: '/admin/settings' },
  ];

  const filteredMenu = menuItems;

  return (
    <div className="flex h-screen bg-white overflow-hidden font-sans text-black">
      {/* Sidebar - Ayrab Tech Branded */}
      <aside className={`${isCollapsed ? 'w-24' : 'w-72'} bg-white border-r border-black/10 transition-all duration-500 flex flex-col z-[100] relative`}>
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="absolute -right-3 top-20 z-10 bg-white border border-black/10 rounded-full p-1.5 shadow-md hover:bg-black/5 transition-colors"
        >
          {isCollapsed ? (
            <ChevronRight className="h-4 w-4 text-black/60" />
          ) : (
            <ChevronLeft className="h-4 w-4 text-black/60" />
          )}
        </button>
        
        <div className="p-8 pb-4 flex items-center justify-between">
          {!isCollapsed && (
            <Link to="/" className="flex items-center space-x-3">
              <AyrabLogo className="h-10 w-10" />
              <div className="flex flex-col leading-none">
                <span className="text-lg font-black text-black tracking-tight uppercase">Ayrab</span>
                <span className="text-[8px] font-black tracking-[0.2em] text-[#004685] uppercase">Tech Solution</span>
              </div>
            </Link>
          )}
          {isCollapsed && <AyrabLogo className="h-10 w-10 mx-auto" />}
        </div>

        <nav className="flex-grow px-6 space-y-2 mt-10">
          {filteredMenu.map((item) => {
            // Special handling for Overview/Dashboard - only match exactly
            const isActive = item.path === '/admin' 
              ? (location.pathname === '/admin' || location.pathname === '/admin/')
              : (location.pathname === item.path || location.pathname.startsWith(item.path + '/'));
            
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center space-x-4 px-4 py-3.5 rounded-2xl transition-all group ${
                  isActive
                    ? 'bg-[#004685] text-white font-bold' 
                    : 'text-black/60 hover:text-black hover:bg-black/5'
                }`}
              >
                <item.icon size={20} className={isActive ? 'text-white' : 'group-hover:text-[#004685] transition-colors'} />
                {!isCollapsed && <span className="text-sm tracking-tight">{item.name}</span>}
              </Link>
            );
          })}
        </nav>

        {!isCollapsed && (
          <div className="mx-6 mb-8 p-6 bg-[#004685]/10 rounded-3xl border border-[#004685]/20 text-center">
            <p className="text-[10px] font-black text-[#004685] uppercase tracking-widest mb-3">Innovation for Good</p>
            <p className="text-xs font-medium italic text-black/70 leading-relaxed">
              "Technology is best when it brings people together."
            </p>
          </div>
        )}

        <div className="p-6 border-t border-black/10 space-y-2">
          {!isCollapsed && (
            <LanguageSelector variant="sidebar" />
          )}
          <button 
            onClick={handleLogout} 
            className="flex items-center space-x-4 px-4 py-3 w-full rounded-2xl text-red-600 hover:bg-red-50 hover:text-red-700 transition-all border border-transparent hover:border-red-200"
          >
            <LogOut size={20} />
            {!isCollapsed && <span className="text-sm font-bold uppercase tracking-widest text-[10px]">Sign out</span>}
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-grow flex flex-col overflow-hidden">
        <header className="h-20 bg-white border-b border-black/10 flex items-center justify-between px-10 z-50">
          <div className="flex items-center space-x-6">
            <h2 className="text-sm font-bold text-black/50 uppercase tracking-widest hidden lg:block">
              {location.pathname.split('/').pop()?.toUpperCase() || 'DASHBOARD'}
            </h2>
          </div>

          <div className="flex items-center space-x-8">
            <div className="flex items-center gap-4">
              <button className="p-2.5 text-black/60 hover:text-black transition-colors bg-white border border-black/10 rounded-full">
                <Search size={18} />
              </button>
              <button className="relative p-2.5 text-black/60 hover:text-black transition-colors bg-white border border-black/10 rounded-full">
                <Bell size={18} />
                <span className="absolute top-1 right-1 h-2 w-2 bg-[#004685] rounded-full border-2 border-white"></span>
              </button>
            </div>
            
            <div className="h-6 w-[1px] bg-black/10"></div>
            
            <div className="flex items-center space-x-4">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-black text-black leading-tight">{user.name}</p>
                <p className="text-[10px] text-[#004685] font-bold uppercase tracking-widest">{user.role}</p>
              </div>
              <div className="h-10 w-10 bg-[#004685]/10 rounded-full flex items-center justify-center border-2 border-white shadow-sm overflow-hidden">
                 <img src={`https://i.pravatar.cc/100?u=${user.name}`} alt="" />
              </div>
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 px-4 py-2 bg-red-50 hover:bg-red-100 text-red-600 rounded-xl transition-all border border-red-200 hover:border-red-300"
                title="Logout"
              >
                <LogOut size={16} />
                <span className="text-sm font-semibold hidden md:inline">Logout</span>
              </button>
            </div>
          </div>
        </header>

        <main className="flex-grow overflow-y-auto p-10 custom-scrollbar">
          <div className="max-w-7xl mx-auto">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};
export default InternalLayout;
