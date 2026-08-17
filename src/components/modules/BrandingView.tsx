import React, { useState, useEffect } from 'react';
import {
  Palette,
  Image as ImageIcon,
  Building2,
  FileSpreadsheet,
  Globe,
  LayoutDashboard,
  Package,
  Plus,
  Trash2,
  Save,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  Lock,
  Sparkles,
  ExternalLink,
  Eye,
  RefreshCw,
  Copy,
  Check,
  ShieldCheck,
  CreditCard,
  Printer
} from 'lucide-react';
import { api } from '../../lib/api.ts';
import { useAuth } from '../../context/AuthContext.tsx';
import { useNotification } from '../../context/NotificationContext.tsx';
import { ImageUploadCard } from '../common/ImageUploadCard.tsx';
import { BrandingSettings, CompanySettings, PromotionalBanner, TourPackage } from '../../types/index.ts';

export const BrandingView: React.FC = () => {
  const { currentUser, settings, refreshSettings } = useAuth();
  const { showToast } = useNotification();
  const isSuperAdmin = currentUser?.role === 'Super Admin';

  const [activeSubTab, setActiveSubTab] = useState<'logos' | 'dashboard' | 'portal' | 'packages' | 'assets'>('logos');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [packages, setPackages] = useState<TourPackage[]>([]);
  const [selectedPackageId, setSelectedPackageId] = useState<string>('');

  // Branding Form State
  const [branding, setBranding] = useState<BrandingSettings>({
    mainLogo: '/images/brand/logo.svg',
    loginLogo: '/images/brand/logo.svg',
    invoiceLogo: '/images/brand/logo.svg',
    portalLogo: '/images/brand/logo.svg',
    favicon: '/images/brand/logo.svg',
    dashboardBanner: '/images/packages/umrah-luxury.svg',
    dashboardHero: '/images/packages/skardu-tour.svg',
    dashboardBannerTitle: 'Welcome to Safir Travel & Tours Operations Hub',
    dashboardBannerSubtitle: 'Premier Umrah, Hajj & International Air Ticketing CRM Platform for Pakistan',
    dashboardPromos: [
      {
        id: 'promo-1',
        title: 'Executive Umrah Season 1448',
        subtitle: '5-Star Clock Tower & Oberoi Madinah Packages Open',
        imageUrl: '/images/packages/umrah-luxury.svg',
        tag: 'Limited Slots',
        linkTab: 'umrah',
        buttonText: 'View Umrah Groups',
        badge: '5-Star Luxury',
        active: true
      },
      {
        id: 'promo-2',
        title: 'Baku & Central Asia Holiday Escapes',
        subtitle: 'Visa-on-arrival direct flights from Lahore & Islamabad',
        imageUrl: '/images/packages/baku-tour.svg',
        tag: 'Group Departure',
        linkTab: 'packages',
        buttonText: 'Explore Tours',
        badge: 'Holiday Package',
        active: true
      }
    ],
    portalBanner: '/images/packages/umrah-economy.svg',
    portalBannerTitle: 'Live Travel & Umrah Status Lookup',
    portalBannerSubtitle: 'Track your flight PNR, Saudi hotel confirmations, visa processing stages, and download your travel vouchers.',
    portalWelcomeImage: '/images/packages/hajj-package.svg',
    portalBackgroundImage: '',
    portalPromos: [
      {
        id: 'port-promo-1',
        title: 'Direct Saudi E-Visa & Umrah 2026',
        subtitle: 'Instant group confirmations with 24/7 Ground Assistance in Makkah & Madinah',
        imageUrl: '/images/packages/umrah-luxury.svg',
        tag: 'Featured Umrah',
        badge: 'Spiritual Journey',
        active: true
      },
      {
        id: 'port-promo-2',
        title: 'Northern Pakistan & International Tours',
        subtitle: 'Customized family packages for Skardu, Hunza, Dubai & Baku',
        imageUrl: '/images/packages/skardu-tour.svg',
        tag: 'Special Promo',
        badge: 'Explore Nature',
        active: true
      }
    ],
    primaryColor: '#0d9488',
    accentColor: '#059669',
    updatedAt: new Date().toISOString().split('T')[0],
    updatedBy: 'Super Admin'
  });

  const [copiedUrl, setCopiedUrl] = useState<string | null>(null);

  // Load Settings & Packages
  const loadData = async () => {
    setLoading(true);
    try {
      const [settingsData, pkgs] = await Promise.all([
        api.getSettings(),
        api.getPackages()
      ]);

      if (settingsData && settingsData.branding) {
        setBranding({
          ...settingsData.branding,
          dashboardPromos: settingsData.branding.dashboardPromos || [],
          portalPromos: settingsData.branding.portalPromos || []
        });
      } else if (settingsData) {
        setBranding((prev) => ({
          ...prev,
          mainLogo: settingsData.logoUrl || prev.mainLogo
        }));
      }

      setPackages(pkgs);
      if (pkgs.length > 0) {
        setSelectedPackageId(pkgs[0].id);
      }
    } catch (err: any) {
      console.error('Failed to load branding data', err);
      showToast('error', 'Error', 'Failed to load branding configurations');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSaveAll = async () => {
    if (!isSuperAdmin) {
      showToast('error', 'Permission Denied', 'Only Super Admin can modify branding settings.');
      return;
    }

    setSaving(true);
    try {
      const res = await api.updateBranding(branding);
      if (res.success) {
        await refreshSettings();
        showToast('success', 'Branding Saved Permanently', 'All company logos, dashboard banners, and portal graphics updated.');
      } else {
        throw new Error('Failed to update branding');
      }
    } catch (err: any) {
      console.error('Save failed', err);
      showToast('error', 'Save Error', err.message || 'Could not save branding.');
    } finally {
      setSaving(false);
    }
  };

  const handleResetToDefaults = async () => {
    if (!isSuperAdmin) return;
    if (!window.confirm('Reset all logos and visual banners to default official agency assets?')) return;

    const defaultState: BrandingSettings = {
      mainLogo: '/images/brand/logo.svg',
      loginLogo: '/images/brand/logo.svg',
      invoiceLogo: '/images/brand/logo.svg',
      portalLogo: '/images/brand/logo.svg',
      favicon: '/images/brand/logo.svg',
      dashboardBanner: '/images/packages/umrah-luxury.svg',
      dashboardHero: '/images/packages/skardu-tour.svg',
      dashboardBannerTitle: 'Welcome to Safir Travel & Tours Operations Hub',
      dashboardBannerSubtitle: 'Premier Umrah, Hajj & International Air Ticketing CRM Platform for Pakistan',
      dashboardPromos: [
        {
          id: 'promo-1',
          title: 'Executive Umrah Season 1448',
          subtitle: '5-Star Clock Tower & Oberoi Madinah Packages Open',
          imageUrl: '/images/packages/umrah-luxury.svg',
          tag: 'Limited Slots',
          linkTab: 'umrah',
          buttonText: 'View Umrah Groups',
          badge: '5-Star Luxury',
          active: true
        },
        {
          id: 'promo-2',
          title: 'Baku & Central Asia Holiday Escapes',
          subtitle: 'Visa-on-arrival direct flights from Lahore & Islamabad',
          imageUrl: '/images/packages/baku-tour.svg',
          tag: 'Group Departure',
          linkTab: 'packages',
          buttonText: 'Explore Tours',
          badge: 'Holiday Package',
          active: true
        }
      ],
      portalBanner: '/images/packages/umrah-economy.svg',
      portalBannerTitle: 'Live Travel & Umrah Status Lookup',
      portalBannerSubtitle: 'Track your flight PNR, Saudi hotel confirmations, visa processing stages, and download your travel vouchers.',
      portalWelcomeImage: '/images/packages/hajj-package.svg',
      portalBackgroundImage: '',
      portalPromos: [
        {
          id: 'port-promo-1',
          title: 'Direct Saudi E-Visa & Umrah 2026',
          subtitle: 'Instant group confirmations with 24/7 Ground Assistance in Makkah & Madinah',
          imageUrl: '/images/packages/umrah-luxury.svg',
          tag: 'Featured Umrah',
          badge: 'Spiritual Journey',
          active: true
        },
        {
          id: 'port-promo-2',
          title: 'Northern Pakistan & International Tours',
          subtitle: 'Customized family packages for Skardu, Hunza, Dubai & Baku',
          imageUrl: '/images/packages/skardu-tour.svg',
          tag: 'Special Promo',
          badge: 'Explore Nature',
          active: true
        }
      ],
      primaryColor: '#0d9488',
      accentColor: '#059669',
      updatedAt: new Date().toISOString().split('T')[0],
      updatedBy: currentUser?.name || 'Super Admin'
    };

    setBranding(defaultState);
    try {
      await api.updateBranding(defaultState);
      await refreshSettings();
      showToast('success', 'Reset Completed', 'All visual branding reset to defaults.');
    } catch (e: any) {
      showToast('error', 'Reset Failed', e.message);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedUrl(text);
    setTimeout(() => setCopiedUrl(null), 2500);
    showToast('info', 'Copied', 'Asset URL copied to clipboard');
  };

  // Promotional Cards Helpers
  const handleAddDashboardPromo = () => {
    const newPromo: PromotionalBanner = {
      id: `promo-${Date.now()}`,
      title: 'New Promotional Campaign',
      subtitle: 'Special limited-time offers for pilgrims and travelers',
      imageUrl: '/images/packages/umrah-luxury.svg',
      tag: 'New Offer',
      linkTab: 'packages',
      buttonText: 'View Details',
      badge: 'Promo',
      active: true
    };
    setBranding({
      ...branding,
      dashboardPromos: [...branding.dashboardPromos, newPromo]
    });
  };

  const handleUpdateDashboardPromo = (idx: number, field: keyof PromotionalBanner, val: any) => {
    const updated = [...branding.dashboardPromos];
    updated[idx] = { ...updated[idx], [field]: val };
    setBranding({ ...branding, dashboardPromos: updated });
  };

  const handleDeleteDashboardPromo = (idx: number) => {
    const updated = branding.dashboardPromos.filter((_, i) => i !== idx);
    setBranding({ ...branding, dashboardPromos: updated });
  };

  // Portal Promo Helpers
  const handleAddPortalPromo = () => {
    const newPromo: PromotionalBanner = {
      id: `port-promo-${Date.now()}`,
      title: 'New Pilgrim Offer',
      subtitle: 'Premium travel package with visa assistance and transport',
      imageUrl: '/images/packages/baku-tour.svg',
      tag: 'Featured',
      badge: 'Package',
      active: true
    };
    setBranding({
      ...branding,
      portalPromos: [...branding.portalPromos, newPromo]
    });
  };

  const handleUpdatePortalPromo = (idx: number, field: keyof PromotionalBanner, val: any) => {
    const updated = [...branding.portalPromos];
    updated[idx] = { ...updated[idx], [field]: val };
    setBranding({ ...branding, portalPromos: updated });
  };

  const handleDeletePortalPromo = (idx: number) => {
    const updated = branding.portalPromos.filter((_, i) => i !== idx);
    setBranding({ ...branding, portalPromos: updated });
  };

  // Package Cover Update Helper
  const selectedPkg = packages.find((p) => p.id === selectedPackageId);
  const handleUpdatePackageCover = async (newUrl: string) => {
    if (!selectedPackageId || !selectedPkg) return;
    try {
      await api.updatePackage(selectedPackageId, { coverImage: newUrl });
      setPackages((prev) =>
        prev.map((p) => (p.id === selectedPackageId ? { ...p, coverImage: newUrl } : p))
      );
      showToast('success', 'Package Cover Updated', `Cover image updated for ${selectedPkg.packageName}`);
    } catch (e: any) {
      showToast('error', 'Update Failed', e.message);
    }
  };

  const agencyPresets = [
    { label: 'Official Safir Teal', url: '/images/brand/logo.svg' },
    { label: 'Umrah Luxury Gold', url: '/images/packages/umrah-luxury.svg' },
    { label: 'Umrah Economy Kaaba', url: '/images/packages/umrah-economy.svg' },
    { label: 'Hajj Clock Tower', url: '/images/packages/hajj-package.svg' },
    { label: 'Baku Tours Skyline', url: '/images/packages/baku-tour.svg' },
    { label: 'Skardu Shangrila Lake', url: '/images/packages/skardu-tour.svg' }
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="w-10 h-10 border-4 border-teal-600 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
          <p className="text-xs font-semibold text-slate-500">Loading Branding Configuration...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-16">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <div className="p-2 rounded-xl bg-teal-50 text-teal-700">
              <Palette className="w-5 h-5" />
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight font-heading">
              Branding & Appearance Studio
            </h1>
            {isSuperAdmin ? (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-teal-100 text-teal-800 border border-teal-200">
                <ShieldCheck className="w-3.5 h-3.5" /> Super Admin
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-200">
                <Lock className="w-3.5 h-3.5" /> Read-Only ({currentUser?.role})
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500 max-w-2xl">
            Upload, replace, and preview company logos, dashboard banners, promotional campaigns, and Customer Portal graphics. All assets persist permanently in database and disk storage.
          </p>
        </div>

        {/* Global Save Controls */}
        <div className="flex items-center gap-2 shrink-0">
          {isSuperAdmin && (
            <button
              type="button"
              onClick={handleResetToDefaults}
              className="flex items-center gap-1.5 px-3 py-2 border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 rounded-xl font-medium text-xs transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Defaults</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleSaveAll}
            disabled={saving || !isSuperAdmin}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs text-white shadow-sm transition-all cursor-pointer ${
              !isSuperAdmin
                ? 'bg-slate-400 cursor-not-allowed'
                : 'bg-teal-600 hover:bg-teal-700 active:scale-95'
            }`}
          >
            {saving ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Saving Permanently...</span>
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                <span>Save All Changes</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Non-SuperAdmin Notice Banner */}
      {!isSuperAdmin && (
        <div className="p-4 bg-amber-50 border border-amber-200 text-amber-900 rounded-xl flex items-start gap-3 text-xs">
          <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <span className="font-bold block mb-0.5">Super Admin Restricted Section</span>
            You are logged in as <strong>{currentUser?.name} ({currentUser?.role})</strong>. You can inspect the active branding assets, but uploading, replacing, or deleting agency branding is strictly reserved for Super Admin.
          </div>
        </div>
      )}

      {/* Sub-Tabs Navigation */}
      <div className="flex items-center gap-1 border-b border-slate-200 pb-px overflow-x-auto">
        {[
          { id: 'logos', label: 'Company Logos', icon: Building2 },
          { id: 'dashboard', label: 'Dashboard Images & Promos', icon: LayoutDashboard },
          { id: 'portal', label: 'Customer Portal Visuals', icon: Globe },
          { id: 'packages', label: 'Package Covers & Tours', icon: Package },
          { id: 'assets', label: 'Media Library & Live Preview', icon: Eye }
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeSubTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveSubTab(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold rounded-t-xl transition-all border-t border-x cursor-pointer whitespace-nowrap ${
                isActive
                  ? 'bg-white text-teal-700 border-slate-200 border-b-transparent shadow-xs -mb-px'
                  : 'bg-transparent text-slate-500 border-transparent hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? 'text-teal-600' : 'text-slate-400'}`} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* ========================================================================= */}
      {/* 1. COMPANY & DOCUMENT LOGOS */}
      {/* ========================================================================= */}
      {activeSubTab === 'logos' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {/* 1.1 Main Logo */}
            <ImageUploadCard
              id="main-logo-card"
              title="Main Agency Logo"
              subtitle="Displayed in the primary sidebar, mobile menu, and top header."
              currentImageUrl={branding.mainLogo}
              defaultImageUrl="/images/brand/logo.svg"
              aspectRatio="square"
              canEdit={isSuperAdmin}
              onImageChange={(url) => setBranding({ ...branding, mainLogo: url })}
              recommendedSize="512x512px SVG / Transparent PNG"
              presetImages={agencyPresets.slice(0, 3)}
              helperNote="Applied immediately across the agency CRM navigation sidebar."
            />

            {/* 1.2 Login Page Logo */}
            <ImageUploadCard
              id="login-logo-card"
              title="Login & Auth Logo"
              subtitle="Shown on the login screen, role switcher, and authentication modals."
              currentImageUrl={branding.loginLogo || branding.mainLogo}
              defaultImageUrl="/images/brand/logo.svg"
              aspectRatio="square"
              canEdit={isSuperAdmin}
              onImageChange={(url) => setBranding({ ...branding, loginLogo: url })}
              recommendedSize="512x512px SVG or PNG"
              presetImages={agencyPresets.slice(0, 3)}
              helperNote="Greeting logo presented when users and staff log in."
            />

            {/* 1.3 Invoice & Receipt Letterhead Logo */}
            <ImageUploadCard
              id="invoice-logo-card"
              title="Invoice & Receipt Logo"
              subtitle="Rendered on official A4 Invoices, Receipts, Vouchers, and Salary Slips."
              currentImageUrl={branding.invoiceLogo || branding.mainLogo}
              defaultImageUrl="/images/brand/logo.svg"
              aspectRatio="square"
              canEdit={isSuperAdmin}
              onImageChange={(url) => setBranding({ ...branding, invoiceLogo: url })}
              recommendedSize="High-res 300 DPI Transparent PNG"
              presetImages={agencyPresets.slice(0, 3)}
              helperNote="Ensures high-resolution print rendering for government and pilgrim documents."
            />

            {/* 1.4 Customer Portal Logo */}
            <ImageUploadCard
              id="portal-logo-card"
              title="Customer Portal Logo"
              subtitle="Header logo visible to pilgrims and customers in the self-service portal."
              currentImageUrl={branding.portalLogo || branding.mainLogo}
              defaultImageUrl="/images/brand/logo.svg"
              aspectRatio="square"
              canEdit={isSuperAdmin}
              onImageChange={(url) => setBranding({ ...branding, portalLogo: url })}
              recommendedSize="512x512px SVG / PNG"
              presetImages={agencyPresets.slice(0, 3)}
              helperNote="Builds brand trust on customer booking tracking pages."
            />

            {/* 1.5 Favicon */}
            <ImageUploadCard
              id="favicon-card"
              title="Browser Favicon / App Icon"
              subtitle="Small icon appearing in the browser tab and bookmarks."
              currentImageUrl={branding.favicon || branding.mainLogo}
              defaultImageUrl="/images/brand/logo.svg"
              aspectRatio="avatar"
              canEdit={isSuperAdmin}
              onImageChange={(url) => setBranding({ ...branding, favicon: url })}
              recommendedSize="64x64px or 128x128px SVG/PNG"
              presetImages={agencyPresets.slice(0, 2)}
              helperNote="Displays in browser tab bar and mobile PWA home screen."
            />
          </div>

          {/* Live Document Letterhead Preview Box */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <div className="flex items-center gap-2">
                <FileSpreadsheet className="w-5 h-5 text-teal-600" />
                <h3 className="text-sm font-bold text-slate-900">
                  Live Letterhead & Document Preview
                </h3>
              </div>
              <span className="text-xs text-slate-500">A4 Header Simulation</span>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 max-w-3xl mx-auto">
              <div className="flex justify-between items-start border-b-2 border-teal-700 pb-4">
                <div className="flex items-start gap-3">
                  <img
                    src={branding.invoiceLogo || branding.mainLogo || '/images/brand/logo.svg'}
                    alt="Agency Logo"
                    className="w-12 h-12 rounded-lg object-contain bg-white border border-slate-200 p-1 shrink-0 shadow-xs"
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src = '/images/brand/logo.svg';
                    }}
                  />
                  <div>
                    <h2 className="text-base font-extrabold text-slate-900 leading-tight">
                      {settings?.companyName || 'Safir Travel & Tours (Pvt) Ltd'}
                    </h2>
                    <p className="text-[11px] font-semibold text-teal-700 uppercase tracking-wider mt-0.5">
                      {settings?.tagline || 'Premier Umrah, Hajj & International Travel Management'}
                    </p>
                    <p className="text-[10px] text-slate-500 mt-1">
                      {settings?.address || 'Suite # 402, 4th Floor, Al-Hafeez Heights, Gulberg III, Lahore'} • Tel: {settings?.phone || '+92 42 35789120'}
                    </p>
                  </div>
                </div>

                <div className="text-right text-[10px] text-slate-600 space-y-0.5">
                  <span className="inline-block px-2 py-0.5 rounded bg-teal-100 text-teal-900 font-bold font-mono">
                    DTS #{settings?.dtsLicenseNumber || 'DTS-LHR-4829/2020'}
                  </span>
                  <p className="font-mono">NTN: {settings?.ntnNumber || '7482910-8'}</p>
                  <p className="font-mono text-slate-400">IATA: {settings?.iataNumber || '27-3 4829 4'}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 2. DASHBOARD IMAGES & PROMOTIONS */}
      {/* ========================================================================= */}
      {activeSubTab === 'dashboard' && (
        <div className="space-y-6">
          {/* Main Dashboard Hero / Banner Visuals */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <ImageUploadCard
              id="dash-banner-card"
              title="Operational Dashboard Banner"
              subtitle="Prominent header card displayed on the main operational dashboard."
              currentImageUrl={branding.dashboardBanner}
              defaultImageUrl="/images/packages/umrah-luxury.svg"
              aspectRatio="wide"
              canEdit={isSuperAdmin}
              onImageChange={(url) => setBranding({ ...branding, dashboardBanner: url })}
              recommendedSize="1200x500px High-res Banner"
              presetImages={agencyPresets}
              helperNote="Provides immediate visual context and prestige to staff and operators."
            />

            <ImageUploadCard
              id="dash-hero-card"
              title="Dashboard Hero Background"
              subtitle="Background visual asset used for agency greetings and highlights."
              currentImageUrl={branding.dashboardHero || '/images/packages/skardu-tour.svg'}
              defaultImageUrl="/images/packages/skardu-tour.svg"
              aspectRatio="wide"
              canEdit={isSuperAdmin}
              onImageChange={(url) => setBranding({ ...branding, dashboardHero: url })}
              recommendedSize="1200x600px Landscape"
              presetImages={agencyPresets}
              helperNote="Displayed in analytics headers and seasonal campaign showcases."
            />
          </div>

          {/* Banner Title & Subtitle Customizer */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-slate-900 pb-2 border-b border-slate-100 flex items-center gap-2">
              <LayoutDashboard className="w-4 h-4 text-teal-600" />
              <span>Dashboard Welcome Headlines</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Dashboard Banner Title
                </label>
                <input
                  type="text"
                  disabled={!isSuperAdmin}
                  value={branding.dashboardBannerTitle || ''}
                  onChange={(e) => setBranding({ ...branding, dashboardBannerTitle: e.target.value })}
                  placeholder="Welcome to Safir Travel & Tours Operations Hub"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs font-bold text-slate-900 focus:ring-1 focus:ring-teal-500 disabled:bg-slate-50"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Dashboard Banner Subtitle
                </label>
                <input
                  type="text"
                  disabled={!isSuperAdmin}
                  value={branding.dashboardBannerSubtitle || ''}
                  onChange={(e) => setBranding({ ...branding, dashboardBannerSubtitle: e.target.value })}
                  placeholder="Premier Umrah, Hajj & International Air Ticketing CRM Platform for Pakistan"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs text-slate-700 focus:ring-1 focus:ring-teal-500 disabled:bg-slate-50"
                />
              </div>
            </div>
          </div>

          {/* Promotional Image Cards Manager */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-teal-600" />
                  <span>Dashboard Promotional Cards & Quick Links</span>
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Seasonal promotions, Umrah group notices, and quick-action cards shown on the operational dashboard.
                </p>
              </div>

              {isSuperAdmin && (
                <button
                  type="button"
                  onClick={handleAddDashboardPromo}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200 rounded-xl text-xs font-bold transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5 text-teal-600" />
                  <span>Add Promo Card</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {branding.dashboardPromos.map((promo, idx) => (
                <div
                  key={promo.id || idx}
                  className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3 relative group"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="px-2 py-0.5 bg-teal-100 text-teal-800 text-[10px] font-bold rounded-full">
                      Card #{idx + 1}
                    </span>
                    {isSuperAdmin && (
                      <button
                        type="button"
                        onClick={() => handleDeleteDashboardPromo(idx)}
                        className="text-rose-500 hover:text-rose-700 p-1 rounded transition-colors cursor-pointer"
                        title="Delete Card"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-2">
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-0.5">
                          Campaign Title
                        </label>
                        <input
                          type="text"
                          disabled={!isSuperAdmin}
                          value={promo.title}
                          onChange={(e) => handleUpdateDashboardPromo(idx, 'title', e.target.value)}
                          className="w-full px-2.5 py-1.5 border border-slate-300 rounded-md text-xs font-bold"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-0.5">
                          Subtitle / Note
                        </label>
                        <input
                          type="text"
                          disabled={!isSuperAdmin}
                          value={promo.subtitle || ''}
                          onChange={(e) => handleUpdateDashboardPromo(idx, 'subtitle', e.target.value)}
                          className="w-full px-2.5 py-1.5 border border-slate-300 rounded-md text-xs"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-600 mb-0.5">
                            Tag / Badge
                          </label>
                          <input
                            type="text"
                            disabled={!isSuperAdmin}
                            value={promo.badge || promo.tag || ''}
                            onChange={(e) => handleUpdateDashboardPromo(idx, 'badge', e.target.value)}
                            className="w-full px-2.5 py-1.5 border border-slate-300 rounded-md text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-600 mb-0.5">
                            Action Tab
                          </label>
                          <select
                            disabled={!isSuperAdmin}
                            value={promo.linkTab || 'umrah'}
                            onChange={(e) => handleUpdateDashboardPromo(idx, 'linkTab', e.target.value)}
                            className="w-full px-2 py-1.5 border border-slate-300 rounded-md text-xs bg-white"
                          >
                            <option value="umrah">Umrah Management</option>
                            <option value="hajj">Hajj Scheme</option>
                            <option value="flights">Flight Bookings</option>
                            <option value="packages">Tour Packages</option>
                            <option value="hotels">Hotel Bookings</option>
                            <option value="visas">Visa Processing</option>
                          </select>
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        Promo Card Image
                      </label>
                      <ImageUploadCard
                        title="Card Graphic"
                        currentImageUrl={promo.imageUrl}
                        defaultImageUrl="/images/packages/umrah-luxury.svg"
                        aspectRatio="video"
                        canEdit={isSuperAdmin}
                        onImageChange={(url) => handleUpdateDashboardPromo(idx, 'imageUrl', url)}
                        presetImages={agencyPresets}
                        recommendedSize="600x350px"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 3. CUSTOMER PORTAL VISUALS */}
      {/* ========================================================================= */}
      {activeSubTab === 'portal' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <ImageUploadCard
              id="portal-banner-card"
              title="Customer Portal Banner / Cover"
              subtitle="Top hero background viewed by pilgrims tracking their booking and PNR."
              currentImageUrl={branding.portalBanner}
              defaultImageUrl="/images/packages/umrah-economy.svg"
              aspectRatio="wide"
              canEdit={isSuperAdmin}
              onImageChange={(url) => setBranding({ ...branding, portalBanner: url })}
              recommendedSize="1400x500px High-res Banner"
              presetImages={agencyPresets}
              helperNote="Loaded automatically inside Customer Portal lookup screen."
            />

            <ImageUploadCard
              id="portal-welcome-card"
              title="Pilgrim Welcome & Guide Image"
              subtitle="Visual illustration accompanying pilgrim itinerary and hotel details."
              currentImageUrl={branding.portalWelcomeImage}
              defaultImageUrl="/images/packages/hajj-package.svg"
              aspectRatio="video"
              canEdit={isSuperAdmin}
              onImageChange={(url) => setBranding({ ...branding, portalWelcomeImage: url })}
              recommendedSize="800x600px"
              presetImages={agencyPresets}
              helperNote="Displayed in confirmation vouchers and itinerary downloads."
            />
          </div>

          {/* Portal Headline Settings */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-slate-900 pb-2 border-b border-slate-100 flex items-center gap-2">
              <Globe className="w-4 h-4 text-teal-600" />
              <span>Customer Portal Header Text</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Portal Header Title
                </label>
                <input
                  type="text"
                  disabled={!isSuperAdmin}
                  value={branding.portalBannerTitle || ''}
                  onChange={(e) => setBranding({ ...branding, portalBannerTitle: e.target.value })}
                  placeholder="Live Travel & Umrah Status Lookup"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs font-bold text-slate-900 focus:ring-1 focus:ring-teal-500 disabled:bg-slate-50"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Portal Header Subtitle
                </label>
                <input
                  type="text"
                  disabled={!isSuperAdmin}
                  value={branding.portalBannerSubtitle || ''}
                  onChange={(e) => setBranding({ ...branding, portalBannerSubtitle: e.target.value })}
                  placeholder="Track your flight PNR, Saudi hotel confirmations, visa processing stages, and download your travel vouchers."
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs text-slate-700 focus:ring-1 focus:ring-teal-500 disabled:bg-slate-50"
                />
              </div>
            </div>
          </div>

          {/* Portal Promotional Banners Manager */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-teal-600" />
                  <span>Portal Promotional Banners for Pilgrims</span>
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Visual campaign cards presented at the bottom of the Customer Portal for prospective pilgrims.
                </p>
              </div>

              {isSuperAdmin && (
                <button
                  type="button"
                  onClick={handleAddPortalPromo}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200 rounded-xl text-xs font-bold transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5 text-teal-600" />
                  <span>Add Portal Banner</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {branding.portalPromos.map((promo, idx) => (
                <div
                  key={promo.id || idx}
                  className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3 relative group"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 text-[10px] font-bold rounded-full">
                      Portal Tile #{idx + 1}
                    </span>
                    {isSuperAdmin && (
                      <button
                        type="button"
                        onClick={() => handleDeletePortalPromo(idx)}
                        className="text-rose-500 hover:text-rose-700 p-1 rounded transition-colors cursor-pointer"
                        title="Delete Promo"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-2">
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-0.5">
                          Tile Heading
                        </label>
                        <input
                          type="text"
                          disabled={!isSuperAdmin}
                          value={promo.title}
                          onChange={(e) => handleUpdatePortalPromo(idx, 'title', e.target.value)}
                          className="w-full px-2.5 py-1.5 border border-slate-300 rounded-md text-xs font-bold"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-0.5">
                          Tile Subtitle
                        </label>
                        <input
                          type="text"
                          disabled={!isSuperAdmin}
                          value={promo.subtitle || ''}
                          onChange={(e) => handleUpdatePortalPromo(idx, 'subtitle', e.target.value)}
                          className="w-full px-2.5 py-1.5 border border-slate-300 rounded-md text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-0.5">
                          Tag / Highlight
                        </label>
                        <input
                          type="text"
                          disabled={!isSuperAdmin}
                          value={promo.tag || ''}
                          onChange={(e) => handleUpdatePortalPromo(idx, 'tag', e.target.value)}
                          className="w-full px-2.5 py-1.5 border border-slate-300 rounded-md text-xs"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        Tile Image
                      </label>
                      <ImageUploadCard
                        title="Tile Graphic"
                        currentImageUrl={promo.imageUrl}
                        defaultImageUrl="/images/packages/umrah-luxury.svg"
                        aspectRatio="video"
                        canEdit={isSuperAdmin}
                        onImageChange={(url) => handleUpdatePortalPromo(idx, 'imageUrl', url)}
                        presetImages={agencyPresets}
                        recommendedSize="600x350px"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 4. PACKAGE COVERS & MEDIA ASSETS */}
      {/* ========================================================================= */}
      {activeSubTab === 'packages' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <Package className="w-4 h-4 text-teal-600" />
                  <span>Tour Package Image & Cover Studio</span>
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Select any tour or Umrah group package to upload high-definition cover images and gallery photos.
                </p>
              </div>

              {packages.length > 0 && (
                <div className="flex items-center gap-2">
                  <label className="text-xs font-semibold text-slate-600 whitespace-nowrap">
                    Select Package:
                  </label>
                  <select
                    value={selectedPackageId}
                    onChange={(e) => setSelectedPackageId(e.target.value)}
                    className="px-3 py-2 border border-slate-300 rounded-lg text-xs font-bold text-slate-900 bg-white"
                  >
                    {packages.map((pkg) => (
                      <option key={pkg.id} value={pkg.id}>
                        {pkg.packageName} ({pkg.category})
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            {selectedPkg ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                <div>
                  <ImageUploadCard
                    id="pkg-cover-card"
                    title={`${selectedPkg.packageName} - Cover Image`}
                    subtitle={`Category: ${selectedPkg.category} • Price: PKR ${selectedPkg.sellingPrice?.toLocaleString()}`}
                    currentImageUrl={selectedPkg.coverImage || '/images/packages/umrah-luxury.svg'}
                    defaultImageUrl="/images/packages/umrah-luxury.svg"
                    aspectRatio="wide"
                    canEdit={isSuperAdmin}
                    onImageChange={handleUpdatePackageCover}
                    presetImages={agencyPresets}
                    recommendedSize="1200x600px High-res JPG / PNG"
                    helperNote="This cover image appears on customer quotes, brochures, and package listings."
                  />
                </div>

                <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-3">
                  <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                    Package Snapshot Details
                  </h4>
                  <div className="text-xs text-slate-600 space-y-1.5">
                    <p>
                      <strong>Package Name:</strong> {selectedPkg.packageName}
                    </p>
                    <p>
                      <strong>Duration:</strong> {selectedPkg.durationDays} Days ({selectedPkg.category})
                    </p>
                    <p>
                      <strong>Makkah Hotel:</strong> {selectedPkg.hotelMakkah || 'N/A'}
                    </p>
                    <p>
                      <strong>Madinah Hotel:</strong> {selectedPkg.hotelMadinah || 'N/A'}
                    </p>
                    <p>
                      <strong>Seats Available:</strong> {selectedPkg.availableSeats} / {selectedPkg.totalSeats}
                    </p>
                  </div>

                  <div className="pt-2 border-t border-slate-200">
                    <span className="text-[11px] font-semibold text-slate-500 block mb-1.5">
                      Included Inclusions:
                    </span>
                    <div className="flex flex-wrap gap-1">
                      {selectedPkg.inclusions?.slice(0, 4).map((inc, i) => (
                        <span key={i} className="text-[10px] bg-white border border-slate-200 px-2 py-0.5 rounded text-slate-700">
                          ✓ {inc}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-8 text-center text-slate-400 text-xs">
                No tour packages found. Create a package in the Tour Packages module first.
              </div>
            )}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 5. MEDIA ASSET REGISTRY & SIMULATION PREVIEWS */}
      {/* ========================================================================= */}
      {activeSubTab === 'assets' && (
        <div className="space-y-6">
          {/* Active Assets Quick Table */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <ImageIcon className="w-4 h-4 text-teal-600" />
                  <span>Active Agency Visual Assets Registry</span>
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  List of all permanently bound branding assets and their current storage URLs.
                </p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
                  <tr>
                    <th className="py-2.5 px-3 font-bold">Slot Name</th>
                    <th className="py-2.5 px-3 font-bold">Thumbnail</th>
                    <th className="py-2.5 px-3 font-bold">Storage Path / URL</th>
                    <th className="py-2.5 px-3 font-bold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {[
                    { slot: 'Main Agency Logo', url: branding.mainLogo },
                    { slot: 'Login / Auth Logo', url: branding.loginLogo },
                    { slot: 'Invoice & Receipt Logo', url: branding.invoiceLogo },
                    { slot: 'Customer Portal Logo', url: branding.portalLogo },
                    { slot: 'Dashboard Main Banner', url: branding.dashboardBanner },
                    { slot: 'Dashboard Hero Background', url: branding.dashboardHero || '/images/packages/skardu-tour.svg' },
                    { slot: 'Customer Portal Cover', url: branding.portalBanner },
                    { slot: 'Pilgrim Welcome Guide', url: branding.portalWelcomeImage }
                  ].map((asset, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/60">
                      <td className="py-2.5 px-3 font-bold text-slate-800">{asset.slot}</td>
                      <td className="py-2.5 px-3">
                        <div className="w-10 h-10 rounded-lg bg-slate-900/5 border border-slate-200 flex items-center justify-center overflow-hidden">
                          <img
                            src={asset.url}
                            alt=""
                            className="w-full h-full object-contain p-1"
                            onError={(e) => {
                              (e.currentTarget as HTMLImageElement).src = '/images/brand/logo.svg';
                            }}
                          />
                        </div>
                      </td>
                      <td className="py-2.5 px-3 font-mono text-[11px] text-slate-600 truncate max-w-xs">
                        {asset.url}
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        <button
                          type="button"
                          onClick={() => copyToClipboard(asset.url)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-md font-medium text-[11px] transition-colors cursor-pointer"
                        >
                          {copiedUrl === asset.url ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-600" />
                              <span className="text-emerald-700">Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              <span>Copy Path</span>
                            </>
                          )}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
