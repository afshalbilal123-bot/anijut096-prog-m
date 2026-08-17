import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, UserRole, CompanySettings } from '../types/index.ts';
import { api } from '../lib/api.ts';

const ACTIVE_USER_KEY = 'safir_crm_active_user_id';

interface AuthContextType {
  currentUser: User | null;
  users: User[];
  settings: CompanySettings | null;
  switchUser: (user: User) => void;
  switchRole: (role: UserRole) => void;
  hasPermission: (module: string, action?: 'view' | 'create' | 'edit' | 'delete') => boolean;
  isCustomerPortal: boolean;
  setCustomerPortal: (val: boolean) => void;
  refreshUsers: () => Promise<void>;
  refreshSettings: () => Promise<void>;
  updateUserProfile: (userId: string, data: Partial<User>) => Promise<User>;
  updateCurrentUser: (data: Partial<User>) => Promise<User>;
  updateUserAvatar: (userId: string, avatarUrl: string) => Promise<User>;
  isProfileModalOpen: boolean;
  setIsProfileModalOpen: (open: boolean) => void;
  profileModalTargetUser: User | null;
  openProfileModal: (user?: User) => void;
  closeProfileModal: () => void;
  logout: () => void;
  login: (userId: string) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [users, setUsers] = useState<User[]>([]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [settings, setSettings] = useState<CompanySettings | null>(null);
  const [isCustomerPortal, setIsCustomerPortal] = useState<boolean>(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [profileModalTargetUser, setProfileModalTargetUser] = useState<User | null>(null);

  const refreshUsers = async () => {
    try {
      const data = await api.getUsers();
      setUsers(data);

      const savedUserId = localStorage.getItem(ACTIVE_USER_KEY);
      if (savedUserId) {
        const found = data.find((u) => u.id === savedUserId);
        if (found) {
          setCurrentUser(found);
          return;
        }
      }

      if (!currentUser && data.length > 0) {
        setCurrentUser(data[0]); // Default to Super Admin
        localStorage.setItem(ACTIVE_USER_KEY, data[0].id);
      } else if (currentUser) {
        const found = data.find((u) => u.id === currentUser.id);
        if (found) setCurrentUser(found);
      }
    } catch (e) {
      console.error('Failed to load users', e);
    }
  };

  const refreshSettings = async () => {
    try {
      const data = await api.getSettings();
      setSettings(data);
    } catch (e) {
      console.error('Failed to load company settings', e);
    }
  };

  useEffect(() => {
    refreshUsers();
    refreshSettings();
  }, []);

  const switchUser = (user: User) => {
    setCurrentUser(user);
    localStorage.setItem(ACTIVE_USER_KEY, user.id);
    setIsCustomerPortal(false);
  };

  const login = (userId: string) => {
    const found = users.find((u) => u.id === userId);
    if (found) {
      switchUser(found);
    }
  };

  const logout = () => {
    // In our single-tenant CRM simulation, logging out defaults back to the first user or clears session
    localStorage.removeItem(ACTIVE_USER_KEY);
    if (users.length > 0) {
      setCurrentUser(users[0]);
      localStorage.setItem(ACTIVE_USER_KEY, users[0].id);
    }
  };

  const switchRole = (role: UserRole) => {
    const existing = users.find((u) => u.role === role);
    if (existing) {
      switchUser(existing);
    } else if (currentUser) {
      const updated = { ...currentUser, role };
      setCurrentUser(updated);
    }
    setIsCustomerPortal(false);
  };

  const updateUserProfile = async (userId: string, data: Partial<User>): Promise<User> => {
    const updated = await api.updateUser(userId, data);
    setUsers((prev) => prev.map((u) => (u.id === userId ? updated : u)));
    if (currentUser?.id === userId) {
      setCurrentUser(updated);
    }
    return updated;
  };

  const updateCurrentUser = async (data: Partial<User>): Promise<User> => {
    if (!currentUser) throw new Error('No user currently logged in');
    return updateUserProfile(currentUser.id, data);
  };

  const updateUserAvatar = async (userId: string, avatarUrl: string): Promise<User> => {
    const res = await api.updateUserAvatar(userId, avatarUrl);
    const updated = res.user;
    setUsers((prev) => prev.map((u) => (u.id === userId ? updated : u)));
    if (currentUser?.id === userId) {
      setCurrentUser(updated);
    }
    return updated;
  };

  const openProfileModal = (user?: User) => {
    setProfileModalTargetUser(user || currentUser);
    setIsProfileModalOpen(true);
  };

  const closeProfileModal = () => {
    setIsProfileModalOpen(false);
    setProfileModalTargetUser(null);
  };

  const hasPermission = (module: string, action: 'view' | 'create' | 'edit' | 'delete' = 'view'): boolean => {
    if (!currentUser) return false;
    if (currentUser.role === 'Super Admin' || currentUser.role === 'Admin') return true;

    // Role-based heuristics for Pakistani Travel CRM
    switch (currentUser.role) {
      case 'Manager':
        return true;
      case 'Travel Agent':
        // Agents have full access to Bookings, Customers, Packages, Flights, Umrah, Hajj, Hotels, Visas, Transport, Vouchers, Invoices
        // Restricted on Company Settings, Staff Salaries, deleting bank accounts
        if (['users', 'payroll', 'company-bank-accounts'].includes(module)) {
          return false;
        }
        return true;
      case 'Accounts':
        // Accounts has full access to Payments, Invoices, Receipts, Expenses, Payroll, Bank Accounts, Reports, Recovery
        if (['users'].includes(module)) return false;
        return true;
      case 'Staff':
        // Staff can view and create bookings and customers, but not delete or view sensitive financials
        if (['users', 'payroll', 'company-bank-accounts', 'expenses'].includes(module)) return false;
        if (action === 'delete') return false;
        return true;
      case 'Customer':
        return module === 'portal';
      default:
        return true;
    }
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        users,
        settings,
        switchUser,
        switchRole,
        hasPermission,
        isCustomerPortal,
        setCustomerPortal: setIsCustomerPortal,
        refreshUsers,
        refreshSettings,
        updateUserProfile,
        updateCurrentUser,
        updateUserAvatar,
        isProfileModalOpen,
        setIsProfileModalOpen,
        profileModalTargetUser,
        openProfileModal,
        closeProfileModal,
        logout,
        login
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
