import React, { useState } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  User,
  Layers,
  PlusCircle,
  Image,
  Inbox,
  PlayCircle,
  CheckCircle2,
  MessageSquare,
  Bell,
  Star,
  Settings,
  LogOut,
  Briefcase,
  Menu,
  X
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';

const FreelancerLayout = () => {
  const { user, logout } = useAuth();
  const { unreadNotificationsCount } = useSocket();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navigation = [
    { name: 'Dashboard Overview', path: '/freelancer', icon: LayoutDashboard },
    { name: 'My Profile', path: '/freelancer/profile', icon: User },
    { name: 'My Services', path: '/freelancer/services', icon: Layers },
    { name: 'Add New Service', path: '/freelancer/services/add', icon: PlusCircle },
    { name: 'Portfolio Management', path: '/freelancer/portfolio', icon: Image },
    { name: 'Incoming Requests', path: '/freelancer/requests', icon: Inbox },
    { name: 'Active Projects', path: '/freelancer/projects/active', icon: PlayCircle },
    { name: 'Completed Projects', path: '/freelancer/projects/completed', icon: CheckCircle2 },
    { name: 'Messages', path: '/freelancer/messages', icon: MessageSquare },
    { name: 'Notifications', path: '/freelancer/notifications', icon: Bell, badge: unreadNotificationsCount },
    { name: 'Reviews & Ratings', path: '/freelancer/reviews', icon: Star },
    { name: 'Settings', path: '/freelancer/settings', icon: Settings }
  ];

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const isActive = (path) => {
    if (path === '/freelancer') return location.pathname === '/freelancer';
    return location.pathname === path || (path !== '/freelancer' && location.pathname.startsWith(path) && path !== '/freelancer/services' ? location.pathname === path : location.pathname.startsWith(path));
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col md:flex-row">
      {/* Mobile Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/50 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed md:sticky top-0 left-0 z-50 h-screen w-64 bg-[#142B4A] text-slate-200 flex flex-col justify-between transition-transform duration-300 md:translate-x-0 border-r border-slate-700/60 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div>
          {/* Logo */}
          <div className="h-16 flex items-center justify-between px-6 border-b border-slate-700/60">
            <Link to="/" className="flex items-center space-x-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-teal-500 to-blue-600 flex items-center justify-center">
                <Briefcase className="w-4 h-4 text-white" />
              </div>
              <span className="text-lg font-bold text-white tracking-tight">
                Skill<span className="text-teal-400">Bridge</span>
              </span>
            </Link>
            <button
              onClick={() => setSidebarOpen(false)}
              className="md:hidden text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* User profile card */}
          <div className="p-4 mx-3 my-3 bg-slate-800/60 rounded-xl border border-slate-700/40 flex items-center space-x-3">
            {user?.avatar ? (
              <img
                src={user.avatar}
                alt={user.name}
                className="w-10 h-10 rounded-full object-cover border border-slate-600"
              />
            ) : (
              <div className="w-10 h-10 rounded-full bg-teal-600 text-white font-bold text-sm flex items-center justify-center uppercase">
                {user?.name?.charAt(0) || 'F'}
              </div>
            )}
            <div className="min-w-0 flex-1">
              <h4 className="text-xs font-bold text-white truncate">{user?.name}</h4>
              <span className="inline-block px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider bg-teal-500/20 text-teal-300 rounded mt-0.5">
                Freelancer Hub
              </span>
            </div>
          </div>

          {/* Navigation */}
          <nav className="px-3 space-y-1 overflow-y-auto max-h-[calc(100vh-250px)]">
            {navigation.map((item) => {
              const active = location.pathname === item.path;
              const Icon = item.icon;
              return (
                <Link
                  key={item.name}
                  to={item.path}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                    active
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'text-slate-300 hover:bg-slate-800/70 hover:text-white'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <Icon className={`w-4 h-4 ${active ? 'text-white' : 'text-slate-400'}`} />
                    <span>{item.name}</span>
                  </div>
                  {item.badge > 0 && (
                    <span className="px-1.5 py-0.5 text-[10px] font-bold bg-red-500 text-white rounded-full">
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Bottom sign out */}
        <div className="p-3 border-t border-slate-700/60">
          <button
            onClick={handleLogout}
            className="w-full flex items-center space-x-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-colors"
          >
            <LogOut className="w-4 h-4 text-red-400" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Container */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-8 flex items-center justify-between sticky top-0 z-30 shadow-xs">
          <div className="flex items-center space-x-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="md:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="text-base sm:text-lg font-bold text-slate-900">
              Freelancer Workspace
            </h1>
          </div>

          <div className="flex items-center space-x-3">
            <Link
              to="/freelancer/services/add"
              className="hidden sm:inline-flex items-center space-x-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg shadow-xs"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Create Service</span>
            </Link>
            <Link
              to="/freelancer/notifications"
              className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg relative"
            >
              <Bell className="w-5 h-5" />
              {unreadNotificationsCount > 0 && (
                <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
              )}
            </Link>
            <Link
              to="/"
              className="text-xs font-semibold text-slate-600 hover:text-blue-600 px-3 py-1.5 rounded-lg border border-slate-200"
            >
              Public Site
            </Link>
          </div>
        </header>

        <main className="p-4 sm:p-6 lg:p-8 flex-1">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default FreelancerLayout;
