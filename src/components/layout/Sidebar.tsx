import React from 'react';
import {
  LayoutDashboard,
  Users,
  CalendarCheck,
  Plane,
  Moon,
  Building,
  CreditCard,
  Receipt,
  FileSpreadsheet,
  FileCheck,
  Briefcase,
  DollarSign,
  TrendingUp,
  RotateCcw,
  CheckSquare,
  Settings,
  ShieldAlert,
  Globe,
  Package,
  Car,
  ChevronLeft,
  ChevronRight,
  LogOut,
  Landmark,
  Compass,
  FileText,
  Palette,
  Camera
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.tsx';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  collapsed: boolean;
  setCollapsed: (collapsed: boolean) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  collapsed,
  setCollapsed
}) => {
  const { currentUser, settings, hasPermission, setCustomerPortal, openProfileModal } = useAuth();

  const navigationGroups = [
    {
      title: 'Main Operations',
      items: [
        { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, permission: 'dashboard' },
        { id: 'customers', label: 'Customers CRM', icon: Users, permission: 'customers' },
        { id: 'bookings', label: 'Unified Bookings', icon: CalendarCheck, permission: 'bookings' },
      ]
    },
    {
      title: 'Travel Services',
      items: [
        { id: 'flights', label: 'Flight Booking', icon: Plane, permission: 'flights' },
        { id: 'umrah', label: 'Umrah Management', icon: Moon, permission: 'umrah' },
        { id: 'hajj', label: 'Hajj Management', icon: Compass, permission: 'hajj' },
        { id: 'hotels', label: 'Hotel Bookings', icon: Building, permission: 'hotels' },
        { id: 'visas', label: 'Visa Processing', icon: FileCheck, permission: 'visas' },
        { id: 'transport', label: 'Transport / Fleet', icon: Car, permission: 'transport' },
        { id: 'packages', label: 'Tour Packages', icon: Package, permission: 'packages' },
      ]
    },
    {
      title: 'Finance & Accounts',
      items: [
        { id: 'accounts', label: 'Payments & Banks', icon: Landmark, permission: 'accounts' },
        { id: 'recovery', label: 'Payment Recovery', icon: RotateCcw, permission: 'recovery' },
        { id: 'expenses', label: 'Expenses', icon: DollarSign, permission: 'expenses' },
        { id: 'invoices', label: 'Invoices', icon: FileSpreadsheet, permission: 'invoices' },
        { id: 'receipts', label: 'Receipts', icon: Receipt, permission: 'receipts' },
        { id: 'vouchers', label: 'Vouchers Hub', icon: FileText, permission: 'vouchers' },
        { id: 'payroll', label: 'Salary / Payroll', icon: Briefcase, permission: 'payroll' },
      ]
    },
    {
      title: 'Management & Portal',
      items: [
        { id: 'reports', label: 'Reports & Analytics', icon: TrendingUp, permission: 'reports' },
        { id: 'tasks', label: 'Staff Tasks', icon: CheckSquare, permission: 'tasks' },
        { id: 'portal', label: 'Customer Portal', icon: Globe, permission: 'portal' },
        { id: 'branding', label: 'Branding & Appearance', icon: Palette, permission: 'branding' },
        { id: 'settings', label: 'Agency Settings', icon: Settings, permission: 'settings' },
        { id: 'users', label: 'Users & Roles', icon: ShieldAlert, permission: 'users' },
      ]
    }
  ];

  return (
    <aside
      id="sidebar"
      className={`no-print bg-[#0f172a] text-slate-300 border-r border-slate-800 transition-all duration-300 flex flex-col shrink-0 z-30 ${
        collapsed ? 'w-20' : 'w-64'
      }`}
    >
      {/* Brand Header */}
      <div className="h-16 px-4 flex items-center justify-between border-b border-slate-800 bg-[#0f172a]">
        {!collapsed ? (
          <div className="flex items-center gap-3 overflow-hidden">
            <img
              src={settings?.branding?.mainLogo || settings?.logoUrl || '/images/brand/logo.svg'}
              alt={settings?.companyName || 'TraveLink'}
              className="w-8 h-8 rounded object-contain shadow-sm shrink-0 bg-slate-900 border border-slate-700 p-0.5"
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).src = '/images/brand/logo.svg';
              }}
            />
            <div className="min-w-0">
              <span className="font-bold text-base text-white tracking-tight truncate block">
                {settings?.companyName ? settings.companyName : 'TraveLink'}
              </span>
              <span className="text-teal-400 text-[10px] font-normal uppercase tracking-wider block truncate">
                CRM v2.0
              </span>
            </div>
          </div>
        ) : (
          <img
            src={settings?.branding?.mainLogo || settings?.logoUrl || '/images/brand/logo.svg'}
            alt="Logo"
            className="mx-auto w-8 h-8 rounded object-contain shadow-sm bg-slate-900 border border-slate-700 p-0.5"
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).src = '/images/brand/logo.svg';
            }}
          />
        )}

        <button
          onClick={() => setCollapsed(!collapsed)}
          className="text-slate-400 hover:text-white p-1.5 rounded-md hover:bg-slate-800 transition-colors"
          title={collapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>

      {/* Navigation List */}
      <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-4">
        {navigationGroups.map((group, gIdx) => {
          const visibleItems = group.items.filter((item) => hasPermission(item.permission));
          if (visibleItems.length === 0) return null;

          return (
            <div key={gIdx} className="space-y-1">
              {!collapsed && (
                <div className="text-xs font-semibold text-slate-500 uppercase px-3 pb-1.5 pt-2">
                  {group.title}
                </div>
              )}
              {visibleItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      if (item.id === 'portal') {
                        setCustomerPortal(true);
                      } else {
                        setCustomerPortal(false);
                      }
                      setActiveTab(item.id);
                    }}
                    title={collapsed ? item.label : undefined}
                    className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-slate-800 text-teal-400 shadow-sm'
                        : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                    } ${collapsed ? 'justify-center' : ''}`}
                  >
                    <Icon
                      className={`w-4 h-4 shrink-0 transition-colors ${
                        isActive ? 'text-teal-400' : 'text-slate-400 group-hover:text-slate-200'
                      }`}
                    />
                    {!collapsed && <span className="truncate">{item.label}</span>}
                  </button>
                );
              })}
            </div>
          );
        })}
      </nav>

      {/* User Info & Quick Profile Modal Trigger Footer */}
      <div className="p-3 bg-slate-900 border-t border-slate-800">
        <button
          type="button"
          onClick={() => openProfileModal()}
          title="Manage My Profile & Avatar"
          className={`w-full flex items-center ${
            collapsed ? 'justify-center p-1' : 'gap-3 p-2'
          } rounded-xl hover:bg-slate-800/80 transition-colors text-left group cursor-pointer`}
        >
          <div className="relative shrink-0">
            <div className="w-9 h-9 rounded-full bg-slate-800 border-2 border-teal-500 overflow-hidden flex items-center justify-center">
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
            <div className="absolute inset-0 rounded-full bg-slate-950/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white">
              <Camera className="w-3.5 h-3.5 text-teal-300" />
            </div>
          </div>
          {!collapsed && (
            <div className="min-w-0 flex-1 overflow-hidden">
              <div className="text-xs font-bold text-white truncate flex items-center justify-between">
                <span className="truncate">{currentUser?.name || 'Staff User'}</span>
              </div>
              <div className="text-[10px] text-teal-400 font-semibold uppercase tracking-wider truncate">
                {currentUser?.role || 'Agent'}
              </div>
            </div>
          )}
        </button>
      </div>
    </aside>
  );
};
