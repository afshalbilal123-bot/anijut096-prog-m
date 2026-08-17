import React, { useState, useEffect } from 'react';
import {
  Search,
  Bell,
  Plus,
  Globe,
  ChevronDown,
  UserCheck,
  CreditCard,
  CalendarCheck,
  ShieldCheck,
  Building2,
  PhoneCall,
  User as UserIcon,
  Camera,
  LogOut,
  Settings as SettingsIcon,
  Shield
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.tsx';
import { GlobalSearchModal } from './GlobalSearchModal.tsx';
import { NotificationDrawer } from './NotificationDrawer.tsx';
import { api } from '../../lib/api.ts';
import { UserRole } from '../../types/index.ts';

interface HeaderProps {
  onOpenNewBooking?: () => void;
  onOpenNewPayment?: () => void;
  onSelectSearchResult?: (type: string, id: string, tab: string) => void;
  activeTab: string;
}

export const Header: React.FC<HeaderProps> = ({
  onOpenNewBooking,
  onOpenNewPayment,
  onSelectSearchResult,
  activeTab
}) => {
  const {
    currentUser,
    users,
    switchUser,
    switchRole,
    settings,
    isCustomerPortal,
    setCustomerPortal,
    openProfileModal,
    logout
  } = useAuth();
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    const fetchUnread = async () => {
      try {
        const notifs = await api.getNotifications();
        setUnreadCount(notifs.filter((n) => !n.isRead).length);
      } catch (e) {
        // ignore
      }
    };
    fetchUnread();
    const interval = setInterval(fetchUnread, 30000);
    return () => clearInterval(interval);
  }, []);

  const roles: UserRole[] = ['Super Admin', 'Admin', 'Manager', 'Travel Agent', 'Accounts', 'Staff'];

  return (
    <>
      <header
        id="app-header"
        className="no-print h-16 bg-white border-b border-slate-200 px-6 sm:px-8 flex items-center justify-between z-20 shrink-0 sticky top-0"
      >
        {/* Left: Global Search Bar Trigger */}
        <div className="flex-1 max-w-xl">
          <div className="relative">
            <button
              onClick={() => setIsSearchOpen(true)}
              className="w-full flex items-center justify-between pl-10 pr-3 py-2 border border-slate-300 rounded-md bg-slate-50 hover:bg-slate-100 text-slate-400 text-sm transition-colors text-left"
            >
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                <Search className="h-4 w-4" />
              </span>
              <span className="truncate">Search Bookings, PNR, CNIC, Passport or Customer Name...</span>
              <kbd className="hidden sm:inline-block px-1.5 py-0.5 text-[10px] font-semibold text-slate-400 bg-white border border-slate-200 rounded">
                Ctrl+K
              </kbd>
            </button>
          </div>
        </div>

        {/* Right Actions & User Controls */}
        <div className="flex items-center gap-3 sm:gap-4 ml-4">
          {/* Customer Portal Toggle */}
          <button
            onClick={() => setCustomerPortal(!isCustomerPortal)}
            className={`hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold border transition-all cursor-pointer ${
              isCustomerPortal
                ? 'bg-teal-700 text-white border-teal-700 shadow-sm'
                : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
            }`}
            title="Switch to Public Customer Lookup Portal"
          >
            <Globe className="w-3.5 h-3.5" />
            <span>{isCustomerPortal ? 'Exit Portal' : 'Customer Portal'}</span>
          </button>

          {/* Quick Add Buttons */}
          {onOpenNewBooking && (
            <button
              onClick={onOpenNewBooking}
              className="flex items-center gap-2 bg-teal-600 text-white px-4 py-2 rounded-md font-medium text-sm hover:bg-teal-700 shadow-sm transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">New Booking</span>
            </button>
          )}

          {/* Notifications Bell */}
          <button
            onClick={() => setIsNotificationsOpen(true)}
            className="p-2 text-slate-400 hover:text-slate-600 relative rounded-md transition-colors"
            title="Notifications"
          >
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border border-white"></span>
            )}
          </button>

          <div className="h-8 w-[1px] bg-slate-200"></div>

          {/* Role / User Switcher Dropdown */}
          <div className="relative">
            <button
              onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
              className="flex items-center gap-2.5 p-1 sm:px-2.5 sm:py-1.5 rounded-md hover:bg-slate-50 transition-colors text-left cursor-pointer"
            >
              <div className="w-8 h-8 rounded-full bg-slate-700 border-2 border-teal-500 overflow-hidden shrink-0 flex items-center justify-center">
                {currentUser?.avatar ? (
                  <img
                    src={currentUser.avatar}
                    alt={currentUser.name}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src = '/images/avatars/default-avatar.svg';
                    }}
                  />
                ) : (
                  <span className="text-xs font-bold text-white">
                    {currentUser?.name?.slice(0, 2).toUpperCase() || 'AK'}
                  </span>
                )}
              </div>
              <div className="hidden lg:block">
                <p className="text-sm font-medium text-slate-800 leading-tight truncate max-w-[120px]">
                  {currentUser?.name}
                </p>
                <p className="text-[10px] text-teal-600 font-bold uppercase tracking-wider leading-none">
                  {currentUser?.role}
                </p>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            </button>

            {/* Dropdown Menu */}
            {isUserMenuOpen && (
              <div className="absolute right-0 mt-2 w-72 rounded-2xl bg-white shadow-2xl border border-slate-200 py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                {/* Current User Card */}
                <div className="px-4 py-3 border-b border-slate-100 bg-gradient-to-br from-slate-50 to-teal-50/40 flex items-center gap-3">
                  <div className="relative">
                    <div className="w-11 h-11 rounded-full bg-slate-800 border-2 border-teal-500 overflow-hidden shrink-0 flex items-center justify-center shadow-xs">
                      {currentUser?.avatar ? (
                        <img
                          src={currentUser.avatar}
                          alt={currentUser.name}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            (e.currentTarget as HTMLImageElement).src = '/images/avatars/default-avatar.svg';
                          }}
                        />
                      ) : (
                        <span className="text-sm font-bold text-white">
                          {currentUser?.name?.slice(0, 2).toUpperCase() || 'AK'}
                        </span>
                      )}
                    </div>
                    <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 rounded-full border-2 border-white"></span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-slate-900 truncate">{currentUser?.name}</p>
                    <p className="text-[11px] text-slate-500 truncate">{currentUser?.email}</p>
                    <span className="inline-block mt-0.5 px-2 py-0.5 rounded-full bg-teal-100 text-teal-800 font-bold text-[9px] uppercase tracking-wider">
                      {currentUser?.role}
                    </span>
                  </div>
                </div>

                {/* Direct Action: Manage Profile & Avatar */}
                <div className="p-2 border-b border-slate-100">
                  <button
                    onClick={() => {
                      setIsUserMenuOpen(false);
                      openProfileModal();
                    }}
                    className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-teal-50 hover:bg-teal-100 text-teal-900 text-xs font-bold transition-all cursor-pointer group"
                  >
                    <div className="flex items-center gap-2">
                      <Camera className="w-4 h-4 text-teal-600 group-hover:scale-110 transition-transform" />
                      <span>Manage Profile & Avatar</span>
                    </div>
                    <span className="text-[10px] bg-teal-200/60 text-teal-800 px-1.5 py-0.5 rounded font-mono">
                      Edit
                    </span>
                  </button>
                </div>

                {/* Role Switcher */}
                <div className="px-3 py-2">
                  <p className="text-[10px] font-bold uppercase text-slate-400 tracking-wider mb-1.5 px-1 flex items-center justify-between">
                    <span>Test CRM as Role:</span>
                    <Shield className="w-3 h-3 text-slate-400" />
                  </p>
                  <div className="grid grid-cols-2 gap-1">
                    {roles.map((r) => (
                      <button
                        key={r}
                        onClick={() => {
                          switchRole(r);
                          setIsUserMenuOpen(false);
                        }}
                        className={`text-left px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                          currentUser?.role === r
                            ? 'bg-teal-600 text-white font-bold shadow-xs'
                            : 'text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        {r}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Switch Active User Account */}
                {users.length > 1 && (
                  <div className="px-3 py-2 border-t border-slate-100">
                    <p className="text-[10px] font-bold uppercase text-slate-400 tracking-wider mb-1.5 px-1">
                      Switch User Account:
                    </p>
                    <div className="space-y-1 max-h-36 overflow-y-auto pr-1">
                      {users.map((u) => (
                        <button
                          key={u.id}
                          onClick={() => {
                            switchUser(u);
                            setIsUserMenuOpen(false);
                          }}
                          className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-xs transition-colors cursor-pointer ${
                            currentUser?.id === u.id
                              ? 'bg-teal-50/80 font-bold text-teal-900 border border-teal-200/60'
                              : 'text-slate-600 hover:bg-slate-50'
                          }`}
                        >
                          <img
                            src={u.avatar || '/images/avatars/default-avatar.svg'}
                            className="w-6 h-6 rounded-full object-cover border border-slate-200"
                            alt=""
                            onError={(e) => {
                              (e.currentTarget as HTMLImageElement).src = '/images/avatars/default-avatar.svg';
                            }}
                          />
                          <div className="truncate text-left flex-1 min-w-0">
                            <span className="block truncate font-medium">{u.name}</span>
                            <span className="text-[9px] text-slate-400 block -mt-0.5">{u.role}</span>
                          </div>
                          {currentUser?.id === u.id && (
                            <span className="w-1.5 h-1.5 rounded-full bg-teal-600"></span>
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Logout / Session Reset */}
                <div className="px-2 pt-1 border-t border-slate-100">
                  <button
                    onClick={() => {
                      setIsUserMenuOpen(false);
                      logout();
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 text-rose-600 hover:bg-rose-50 rounded-xl text-xs font-semibold transition-colors cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Log Out / Reset Session</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Global Search Dialog */}
      <GlobalSearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        onSelectResult={(type, id, tab) => {
          if (onSelectSearchResult) {
            onSelectSearchResult(type, id, tab);
          }
        }}
      />

      {/* Notification Drawer */}
      <NotificationDrawer
        isOpen={isNotificationsOpen}
        onClose={() => setIsNotificationsOpen(false)}
      />
    </>
  );
};
