import React, { useState, useEffect, useRef } from 'react';
import {
  Settings,
  Building,
  Phone,
  Mail,
  FileText,
  Globe,
  DollarSign,
  Save,
  ShieldCheck,
  Check,
  Palette,
  ArrowRight,
  Sparkles,
  Lock,
  User as UserIcon,
  Camera,
  Upload,
  RefreshCw,
  Trash2,
  AlertCircle,
  CheckCircle2,
  Briefcase,
  Loader2
} from 'lucide-react';
import { api } from '../../lib/api.ts';
import { useNotification } from '../../context/NotificationContext.tsx';
import { useAuth } from '../../context/AuthContext.tsx';

interface SettingsViewProps {
  onNavigateTab?: (tab: string) => void;
}

const PRESET_AVATARS = [
  { label: 'Executive 1', url: '/images/avatars/avatar-1.svg' },
  { label: 'Executive 2', url: '/images/avatars/avatar-2.svg' },
  { label: 'Finance Lead', url: '/images/avatars/avatar-3.svg' },
  { label: 'Umrah Consultant', url: '/images/avatars/avatar-4.svg' },
  { label: 'Support Agent', url: '/images/avatars/avatar-5.svg' }
];

export const SettingsView: React.FC<SettingsViewProps> = ({ onNavigateTab }) => {
  const { showToast } = useNotification();
  const { currentUser, refreshSettings, updateUserProfile } = useAuth();
  const isSuperAdmin = currentUser?.role === 'Super Admin';

  const [activeSubTab, setActiveSubTab] = useState<'agency' | 'profile'>('agency');

  // Agency Settings State
  const [settings, setSettings] = useState({
    companyName: 'Safir Travel & Tours (Pvt) Ltd',
    tagline: 'Premier Umrah, Hajj & International Travel Management',
    dtsLicenseNumber: 'DTS-LHR-4829/2020',
    iataNumber: '27-3 4829 4',
    ntnNumber: '7482910-8',
    address: 'Suite # 402, 4th Floor, Al-Hafeez Heights, Ghalib Market, Gulberg III',
    city: 'Lahore',
    country: 'Pakistan',
    phone: '+92 42 35789120',
    mobile: '+92 300 8456789',
    whatsapp: '923008456789',
    email: 'info@safirtravels.com.pk',
    website: 'www.safirtravels.com.pk',
    logoUrl: '/images/brand/logo.svg',
    currency: 'PKR',
    termsAndConditions: '1. All tickets and vouchers are non-transferable.\n2. Umrah & Hajj packages are subject to Ministry of Hajj & Umrah (KSA) rules.\n3. Cancellations within 7 days of departure incur airline/hotel penalties.\n4. Original passport validity must be at least 6 months from travel date.',
    easypaisaNumber: '0300-8456789',
    easypaisaTitle: 'Safir Travel and Tours Pvt Ltd',
    jazzcashNumber: '0301-8456789',
    jazzcashTitle: 'Safir Travel and Tours Pvt Ltd',
    branding: undefined as any
  });

  // User Profile State
  const [userName, setUserName] = useState('');
  const [userEmail, setUserEmail] = useState('');
  const [userPhone, setUserPhone] = useState('');
  const [userDepartment, setUserDepartment] = useState('');
  const [userBranch, setUserBranch] = useState('');
  const [userDesignation, setUserDesignation] = useState('');
  const [userBio, setUserBio] = useState('');
  const [savedAvatarUrl, setSavedAvatarUrl] = useState('');
  const [previewAvatarUrl, setPreviewAvatarUrl] = useState<string | null>(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const [avatarUploadError, setAvatarUploadError] = useState<string | null>(null);

  const avatarInputRef = useRef<HTMLInputElement>(null);

  // Sync profile state with currentUser
  useEffect(() => {
    if (currentUser) {
      setUserName(currentUser.name || '');
      setUserEmail(currentUser.email || '');
      setUserPhone(currentUser.phone || '');
      setUserDepartment(currentUser.department || 'Operations');
      setUserBranch(currentUser.branch || 'Lahore Head Office');
      setUserDesignation(currentUser.designation || (currentUser.role === 'Super Admin' ? 'Managing Director' : currentUser.role));
      setUserBio(currentUser.bio || '');
      setSavedAvatarUrl(currentUser.avatar || '/images/avatars/avatar-1.svg');
      setPreviewAvatarUrl(null);
      setAvatarUploadError(null);
    }
  }, [currentUser]);

  useEffect(() => {
    const fetchSettings = async () => {
      setLoading(true);
      try {
        const data = await api.getSettings();
        if (data) {
          setSettings((prev) => ({
            ...prev,
            ...data
          }));
        }
      } catch (err) {
        console.error('Failed to load settings', err);
      } finally {
        setLoading(false);
      }
    };
    fetchSettings();
  }, []);

  const handleSaveAgencySettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSuperAdmin) {
      showToast('error', 'Permission Denied', 'Only Super Admin can update agency credentials.');
      return;
    }

    setSaving(true);
    try {
      await api.updateSettings(settings);
      await refreshSettings();
      showToast('success', 'Settings Saved', 'Agency credentials and configuration updated successfully.');
    } catch (err: any) {
      showToast('error', 'Save Error', err.message || 'Failed to update settings');
    } finally {
      setSaving(false);
    }
  };

  // Avatar Upload Handlers
  const handleAvatarFileSelected = async (file: File) => {
    if (!file.type.startsWith('image/') && !file.name.endsWith('.svg')) {
      setAvatarUploadError('Please select a valid image format (JPG, PNG, WebP, SVG)');
      return;
    }

    if (file.size > 20 * 1024 * 1024) {
      setAvatarUploadError('Image size exceeds 20MB limit');
      return;
    }

    setIsUploadingAvatar(true);
    setAvatarUploadError(null);

    try {
      const res = await api.uploadFile(file);
      if (res.success && res.fileUrl) {
        setPreviewAvatarUrl(res.fileUrl);
        showToast('info', 'Avatar Uploaded to Server', 'Preview ready. Click "Save Profile & Avatar" to apply changes.');
      } else {
        throw new Error('Server upload failed');
      }
    } catch (err: any) {
      console.error('Avatar upload failed', err);
      setAvatarUploadError(err.message || 'Upload failed');
      showToast('error', 'Upload Error', err.message || 'Failed to upload profile image');
    } finally {
      setIsUploadingAvatar(false);
    }
  };

  const handleRemoveAvatar = () => {
    setPreviewAvatarUrl('');
    showToast('info', 'Avatar Cleared in Preview', 'Click "Save Profile & Avatar" to commit the removal.');
  };

  const handleSelectPresetAvatar = (url: string) => {
    setPreviewAvatarUrl(url);
    showToast('info', 'Preset Selected', 'Click "Save Profile & Avatar" to apply this avatar.');
  };

  const handleDiscardAvatarPreview = () => {
    setPreviewAvatarUrl(null);
    setAvatarUploadError(null);
  };

  const handleSaveUserProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;

    setSavingProfile(true);
    try {
      const finalAvatar = previewAvatarUrl !== null ? previewAvatarUrl : savedAvatarUrl;
      const updated = await updateUserProfile(currentUser.id, {
        name: userName,
        email: userEmail,
        phone: userPhone,
        department: userDepartment,
        branch: userBranch,
        designation: userDesignation,
        bio: userBio,
        avatar: finalAvatar
      });

      setSavedAvatarUrl(updated.avatar || '');
      setPreviewAvatarUrl(null);

      showToast('success', 'Profile & Avatar Saved', 'Your user profile and permanent avatar have been updated.');
    } catch (err: any) {
      console.error('Failed to save profile', err);
      showToast('error', 'Save Error', err.message || 'Failed to update user profile');
    } finally {
      setSavingProfile(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[300px]">
        <div className="w-8 h-8 border-4 border-teal-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  const currentDisplayAvatar = previewAvatarUrl !== null ? previewAvatarUrl : savedAvatarUrl;
  const hasCustomAvatar = Boolean(currentDisplayAvatar && currentDisplayAvatar.trim() !== '');
  const hasUnsavedPreview = previewAvatarUrl !== null && previewAvatarUrl !== savedAvatarUrl;

  return (
    <div className="space-y-6 max-w-4xl pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <Settings className="w-6 h-6 text-teal-600" />
            <span>Settings & Account Management</span>
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Manage company registration, DTS accreditations, user profiles, and persistent avatar pictures.
          </p>
        </div>

        {onNavigateTab && (
          <button
            type="button"
            onClick={() => onNavigateTab('branding')}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200 rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer"
          >
            <Palette className="w-4 h-4 text-teal-600" />
            <span>Open Branding Studio</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Tabs Navigation */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
        <button
          type="button"
          onClick={() => setActiveSubTab('agency')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeSubTab === 'agency'
              ? 'bg-teal-600 text-white shadow-xs'
              : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <Building className="w-3.5 h-3.5" />
          <span>Agency Profile & Accreditations</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSubTab('profile')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeSubTab === 'profile'
              ? 'bg-teal-600 text-white shadow-xs'
              : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <UserIcon className="w-3.5 h-3.5" />
          <span>My Profile & Avatar</span>
          {hasUnsavedPreview && (
            <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse"></span>
          )}
        </button>
      </div>

      {activeSubTab === 'agency' ? (
        <>
          {/* Quick Visual Branding Spotlight Banner */}
          <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-teal-950 text-white rounded-2xl p-5 sm:p-6 shadow-sm border border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-xl bg-white/10 p-2 border border-white/20 backdrop-blur-xs flex items-center justify-center shrink-0">
                <img
                  src={settings.branding?.mainLogo || settings.logoUrl || '/images/brand/logo.svg'}
                  alt="Logo"
                  className="w-full h-full object-contain"
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).src = '/images/brand/logo.svg';
                  }}
                />
              </div>
              <div>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-teal-500/30 text-teal-300 border border-teal-500/40 mb-1">
                  <Sparkles className="w-3 h-3" /> Live Agency Branding
                </span>
                <h3 className="text-sm sm:text-base font-bold text-white leading-tight">
                  {settings.companyName}
                </h3>
                <p className="text-xs text-slate-300 mt-0.5">
                  Logos, Customer Portal banners, invoices, and visual themes are managed in the Branding Hub.
                </p>
              </div>
            </div>

            {onNavigateTab && isSuperAdmin && (
              <button
                type="button"
                onClick={() => onNavigateTab('branding')}
                className="px-4 py-2 bg-teal-500 hover:bg-teal-400 text-slate-900 font-bold text-xs rounded-xl transition-all shadow-md shrink-0 cursor-pointer flex items-center gap-1.5"
              >
                <Palette className="w-4 h-4" />
                <span>Customize Appearance</span>
              </button>
            )}
          </div>

          <form onSubmit={handleSaveAgencySettings} className="space-y-6">
            {/* Agency Identity & Licenses */}
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 space-y-4">
              <h3 className="font-bold text-slate-900 text-sm border-b border-slate-100 pb-3 flex items-center gap-2">
                <Building className="w-4 h-4 text-teal-600" />
                <span>Agency Registrations & Legal Identifiers</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Company Registered Name
                  </label>
                  <input
                    type="text"
                    disabled={!isSuperAdmin}
                    value={settings.companyName}
                    onChange={(e) => setSettings({ ...settings, companyName: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-md text-xs focus:ring-1 focus:ring-teal-500 font-bold disabled:bg-slate-50"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Agency Tagline / Slogan
                  </label>
                  <input
                    type="text"
                    disabled={!isSuperAdmin}
                    value={settings.tagline}
                    onChange={(e) => setSettings({ ...settings, tagline: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-md text-xs focus:ring-1 focus:ring-teal-500 disabled:bg-slate-50"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    DTS License Number (Dept. of Tourist Services)
                  </label>
                  <input
                    type="text"
                    disabled={!isSuperAdmin}
                    value={settings.dtsLicenseNumber}
                    onChange={(e) => setSettings({ ...settings, dtsLicenseNumber: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-md text-xs focus:ring-1 focus:ring-teal-500 font-mono disabled:bg-slate-50"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    IATA Numeric Code
                  </label>
                  <input
                    type="text"
                    disabled={!isSuperAdmin}
                    value={settings.iataNumber}
                    onChange={(e) => setSettings({ ...settings, iataNumber: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-md text-xs focus:ring-1 focus:ring-teal-500 font-mono disabled:bg-slate-50"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    FBR NTN / STRN Number
                  </label>
                  <input
                    type="text"
                    disabled={!isSuperAdmin}
                    value={settings.ntnNumber}
                    onChange={(e) => setSettings({ ...settings, ntnNumber: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-md text-xs focus:ring-1 focus:ring-teal-500 font-mono disabled:bg-slate-50"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Base Currency
                  </label>
                  <input
                    type="text"
                    disabled
                    value="PKR (Pakistani Rupee)"
                    className="w-full px-3 py-2 border border-slate-300 rounded-md text-xs bg-slate-50 text-slate-500 font-bold"
                  />
                </div>
              </div>
            </div>

            {/* Official Contact & Head Office Address */}
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 space-y-4">
              <h3 className="font-bold text-slate-900 text-sm border-b border-slate-100 pb-3 flex items-center gap-2">
                <Globe className="w-4 h-4 text-teal-600" />
                <span>Head Office & Public Contacts</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Official Landline / UAN
                  </label>
                  <input
                    type="text"
                    disabled={!isSuperAdmin}
                    value={settings.phone}
                    onChange={(e) => setSettings({ ...settings, phone: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-md text-xs focus:ring-1 focus:ring-teal-500 disabled:bg-slate-50"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Mobile / Support Line
                  </label>
                  <input
                    type="text"
                    disabled={!isSuperAdmin}
                    value={settings.mobile}
                    onChange={(e) => setSettings({ ...settings, mobile: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-md text-xs focus:ring-1 focus:ring-teal-500 disabled:bg-slate-50"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Official WhatsApp Support Number
                  </label>
                  <input
                    type="text"
                    disabled={!isSuperAdmin}
                    value={settings.whatsapp}
                    onChange={(e) => setSettings({ ...settings, whatsapp: e.target.value })}
                    placeholder="923008456789"
                    className="w-full px-3 py-2 border border-slate-300 rounded-md text-xs focus:ring-1 focus:ring-teal-500 font-mono disabled:bg-slate-50"
                  />
                  <p className="text-[10px] text-slate-400 mt-1">
                    Used by the floating WhatsApp widget and client messaging (digits only with country code, e.g. 923008456789).
                  </p>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Official Email
                  </label>
                  <input
                    type="email"
                    disabled={!isSuperAdmin}
                    value={settings.email}
                    onChange={(e) => setSettings({ ...settings, email: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-md text-xs focus:ring-1 focus:ring-teal-500 disabled:bg-slate-50"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Head Office Street Address
                  </label>
                  <input
                    type="text"
                    disabled={!isSuperAdmin}
                    value={settings.address}
                    onChange={(e) => setSettings({ ...settings, address: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-md text-xs focus:ring-1 focus:ring-teal-500 disabled:bg-slate-50"
                  />
                </div>
              </div>
            </div>

            {/* Digital Wallets & Terms */}
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 space-y-4">
              <h3 className="font-bold text-slate-900 text-sm border-b border-slate-100 pb-3 flex items-center gap-2">
                <DollarSign className="w-4 h-4 text-teal-600" />
                <span>Digital Wallets & Official Terms</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Easypaisa Account
                  </label>
                  <input
                    type="text"
                    disabled={!isSuperAdmin}
                    value={settings.easypaisaNumber}
                    onChange={(e) => setSettings({ ...settings, easypaisaNumber: e.target.value })}
                    placeholder="0300-XXXXXXX"
                    className="w-full px-3 py-2 border border-slate-300 rounded-md text-xs focus:ring-1 focus:ring-teal-500 font-mono disabled:bg-slate-50"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    JazzCash Account
                  </label>
                  <input
                    type="text"
                    disabled={!isSuperAdmin}
                    value={settings.jazzcashNumber}
                    onChange={(e) => setSettings({ ...settings, jazzcashNumber: e.target.value })}
                    placeholder="0301-XXXXXXX"
                    className="w-full px-3 py-2 border border-slate-300 rounded-md text-xs focus:ring-1 focus:ring-teal-500 font-mono disabled:bg-slate-50"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Invoice & Voucher Terms & Conditions
                </label>
                <textarea
                  rows={3}
                  disabled={!isSuperAdmin}
                  value={settings.termsAndConditions}
                  onChange={(e) => setSettings({ ...settings, termsAndConditions: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-md text-xs focus:ring-1 focus:ring-teal-500 disabled:bg-slate-50"
                />
              </div>
            </div>

            {/* Save Button */}
            {isSuperAdmin ? (
              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center gap-2 bg-teal-600 hover:bg-teal-700 text-white px-6 py-2.5 rounded-xl font-bold text-xs shadow-sm transition-all cursor-pointer active:scale-95"
                >
                  <Save className="w-4 h-4" />
                  <span>{saving ? 'Saving Changes...' : 'Save Agency Settings'}</span>
                </button>
              </div>
            ) : (
              <div className="p-3 bg-slate-100 rounded-xl text-slate-500 text-xs flex items-center gap-2">
                <Lock className="w-4 h-4" />
                <span>Only Super Admin can update agency profile and registration credentials.</span>
              </div>
            )}
          </form>
        </>
      ) : (
        /* MY PROFILE & AVATAR MANAGEMENT TAB */
        <form onSubmit={handleSaveUserProfile} className="space-y-6">
          {/* SECTION: PROFILE IMAGE / AVATAR */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                  <Camera className="w-4 h-4 text-teal-600" />
                  <span>Admin Profile Image & Avatar</span>
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Upload a professional photograph or choose an avatar. Saved permanently on server.
                </p>
              </div>

              {hasUnsavedPreview && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800 border border-amber-300 animate-pulse">
                  <Sparkles className="w-3 h-3 text-amber-600" />
                  Preview (Unsaved)
                </span>
              )}
            </div>

            {/* Avatar Display and Controls */}
            <div className="flex flex-col sm:flex-row items-center gap-6 bg-slate-50 p-5 rounded-2xl border border-slate-200/80">
              {/* Avatar circle */}
              <div className="relative group shrink-0">
                <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-white shadow-lg bg-slate-800 flex items-center justify-center ring-2 ring-teal-500/40 relative">
                  {currentDisplayAvatar ? (
                    <img
                      src={currentDisplayAvatar}
                      alt={userName}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).src = '/images/avatars/avatar-1.svg';
                      }}
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-teal-700 to-slate-900 text-white font-bold text-2xl">
                      {userName ? userName.slice(0, 2).toUpperCase() : 'AK'}
                    </div>
                  )}

                  {isUploadingAvatar && (
                    <div className="absolute inset-0 bg-slate-950/80 flex flex-col items-center justify-center text-white">
                      <Loader2 className="w-6 h-6 text-teal-400 animate-spin mb-1" />
                      <span className="text-[10px] font-bold">Uploading...</span>
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => avatarInputRef.current?.click()}
                  title="Upload New Profile Image"
                  className="absolute bottom-1 right-1 w-9 h-9 rounded-full bg-teal-600 hover:bg-teal-500 text-white flex items-center justify-center shadow-md border-2 border-white transition-transform active:scale-95 cursor-pointer"
                >
                  <Camera className="w-4 h-4" />
                </button>
              </div>

              {/* Action buttons */}
              <div className="flex-1 space-y-3 w-full">
                <input
                  type="file"
                  ref={avatarInputRef}
                  accept="image/*,.svg"
                  className="hidden"
                  onChange={(e) => {
                    if (e.target.files && e.target.files[0]) {
                      handleAvatarFileSelected(e.target.files[0]);
                    }
                  }}
                />

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => avatarInputRef.current?.click()}
                    disabled={isUploadingAvatar}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>{hasCustomAvatar ? 'Replace Image' : 'Upload Image'}</span>
                  </button>

                  {hasCustomAvatar && (
                    <button
                      type="button"
                      onClick={handleRemoveAvatar}
                      className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-semibold transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Remove Image</span>
                    </button>
                  )}

                  {hasUnsavedPreview && (
                    <button
                      type="button"
                      onClick={handleDiscardAvatarPreview}
                      className="px-3.5 py-2 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-medium transition-colors cursor-pointer"
                    >
                      Discard Preview
                    </button>
                  )}
                </div>

                {avatarUploadError && (
                  <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{avatarUploadError}</span>
                  </div>
                )}

                {/* Preset Avatars */}
                <div className="pt-2 border-t border-slate-200/80">
                  <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">
                    Quick Preset Avatars:
                  </p>
                  <div className="flex flex-wrap items-center gap-2">
                    {PRESET_AVATARS.map((preset, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => handleSelectPresetAvatar(preset.url)}
                        title={`Select ${preset.label}`}
                        className={`w-9 h-9 rounded-full overflow-hidden border-2 transition-transform hover:scale-110 cursor-pointer ${
                          currentDisplayAvatar === preset.url
                            ? 'border-teal-500 ring-2 ring-teal-500/30'
                            : 'border-slate-300 hover:border-teal-400'
                        }`}
                      >
                        <img src={preset.url} alt={preset.label} className="w-full h-full object-cover" />
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* SECTION: PERSONAL & PROFESSIONAL DETAILS */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
            <h3 className="font-bold text-slate-900 text-sm border-b border-slate-100 pb-3 flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-teal-600" />
              <span>Personal Information & Contact Details</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Full Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  required
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-teal-500 font-bold"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Email Address <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="email"
                    value={userEmail}
                    onChange={(e) => setUserEmail(e.target.value)}
                    required
                    className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-teal-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Mobile / WhatsApp #</label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    value={userPhone}
                    onChange={(e) => setUserPhone(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-teal-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Designation</label>
                <input
                  type="text"
                  value={userDesignation}
                  onChange={(e) => setUserDesignation(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-teal-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Department</label>
                <input
                  type="text"
                  value={userDepartment}
                  onChange={(e) => setUserDepartment(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-teal-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Branch</label>
                <input
                  type="text"
                  value={userBranch}
                  onChange={(e) => setUserBranch(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-teal-500"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">Professional Bio / Notes</label>
                <textarea
                  rows={2}
                  value={userBio}
                  onChange={(e) => setUserBio(e.target.value)}
                  placeholder="Profile summary or key responsibilities..."
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-teal-500 resize-none"
                />
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={savingProfile || isUploadingAvatar}
              className="flex items-center gap-2 bg-teal-600 hover:bg-teal-700 text-white px-6 py-2.5 rounded-xl font-bold text-xs shadow-md transition-all cursor-pointer active:scale-95 disabled:opacity-50"
            >
              {savingProfile ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Saving Profile...</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>Save Profile & Avatar</span>
                </>
              )}
            </button>
          </div>
        </form>
      )}
    </div>
  );
};
