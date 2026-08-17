import React, { useState, useEffect, useRef } from 'react';
import {
  User as UserIcon,
  Mail,
  Phone,
  Building,
  Shield,
  Upload,
  RefreshCw,
  Trash2,
  Check,
  AlertCircle,
  Sparkles,
  Camera,
  CheckCircle2,
  X,
  Lock,
  Briefcase,
  Calendar,
  Save,
  Loader2
} from 'lucide-react';
import { User, UserRole } from '../../types/index.ts';
import { useAuth } from '../../context/AuthContext.tsx';
import { useNotification } from '../../context/NotificationContext.tsx';
import { api } from '../../lib/api.ts';
import { formatPakPhone } from '../../lib/formatters.ts';

interface UserProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  targetUser?: User | null;
}

const PRESET_AVATARS = [
  { label: 'Executive 1', url: '/images/avatars/avatar-1.svg' },
  { label: 'Executive 2', url: '/images/avatars/avatar-2.svg' },
  { label: 'Finance Lead', url: '/images/avatars/avatar-3.svg' },
  { label: 'Umrah Consultant', url: '/images/avatars/avatar-4.svg' },
  { label: 'Support Agent', url: '/images/avatars/avatar-5.svg' }
];

export const UserProfileModal: React.FC<UserProfileModalProps> = ({
  isOpen,
  onClose,
  targetUser
}) => {
  const { currentUser, updateUserProfile } = useAuth();
  const { showToast } = useNotification();

  const activeUser = targetUser || currentUser;
  const isSuperAdmin = currentUser?.role === 'Super Admin';
  const isSelf = Boolean(activeUser && currentUser && activeUser.id === currentUser.id);
  const canEdit = isSelf || isSuperAdmin;

  // Form State
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [department, setDepartment] = useState('');
  const [branch, setBranch] = useState('');
  const [designation, setDesignation] = useState('');
  const [bio, setBio] = useState('');

  // Profile Image Management State
  const [savedAvatarUrl, setSavedAvatarUrl] = useState('');
  const [previewAvatarUrl, setPreviewAvatarUrl] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Sync state with active user
  useEffect(() => {
    if (activeUser) {
      setName(activeUser.name || '');
      setEmail(activeUser.email || '');
      setPhone(activeUser.phone || '');
      setDepartment(activeUser.department || 'Operations');
      setBranch(activeUser.branch || 'Lahore Head Office');
      setDesignation(activeUser.designation || (activeUser.role === 'Super Admin' ? 'Managing Director' : activeUser.role));
      setBio(activeUser.bio || '');
      setSavedAvatarUrl(activeUser.avatar || '/images/avatars/avatar-1.svg');
      setPreviewAvatarUrl(null);
      setUploadError(null);
    }
  }, [activeUser, isOpen]);

  if (!isOpen || !activeUser) return null;

  const currentDisplayAvatar = previewAvatarUrl !== null ? previewAvatarUrl : savedAvatarUrl;
  const hasCustomAvatar = Boolean(currentDisplayAvatar && currentDisplayAvatar.trim() !== '');
  const hasUnsavedPreview = previewAvatarUrl !== null && previewAvatarUrl !== savedAvatarUrl;

  // Handle Real File Upload to backend /api/upload
  const handleFileSelected = async (file: File) => {
    if (!canEdit) {
      showToast('error', 'Permission Denied', 'You do not have permission to edit this profile image.');
      return;
    }

    if (!file.type.startsWith('image/') && !file.name.endsWith('.svg')) {
      setUploadError('Please select a valid image format (JPG, PNG, WebP, SVG)');
      return;
    }

    if (file.size > 20 * 1024 * 1024) {
      setUploadError('Image size exceeds 20MB limit');
      return;
    }

    setIsUploading(true);
    setUploadError(null);

    try {
      const res = await api.uploadFile(file);
      if (res.success && res.fileUrl) {
        // Set as preview URL so user can review before permanently committing,
        // or directly update
        setPreviewAvatarUrl(res.fileUrl);
        showToast('info', 'Image Uploaded to Server', 'Preview loaded. Click "Save Profile & Avatar" to apply changes.');
      } else {
        throw new Error('Server upload failed');
      }
    } catch (err: any) {
      console.error('Failed to upload profile picture:', err);
      setUploadError(err.message || 'Failed to upload image. Please try again.');
      showToast('error', 'Upload Failed', err.message || 'Image upload error');
    } finally {
      setIsUploading(false);
    }
  };

  const handleRemoveAvatar = () => {
    if (!canEdit) return;
    setPreviewAvatarUrl('');
    showToast('info', 'Image Removed in Preview', 'Click "Save Profile & Avatar" to commit the removal.');
  };

  const handleSelectPreset = (url: string) => {
    if (!canEdit) return;
    setPreviewAvatarUrl(url);
    showToast('info', 'Preset Selected', 'Click "Save Profile & Avatar" to apply this avatar.');
  };

  const handleDiscardPreview = () => {
    setPreviewAvatarUrl(null);
    setUploadError(null);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEdit) return;

    setIsSaving(true);
    try {
      const finalAvatar = previewAvatarUrl !== null ? previewAvatarUrl : savedAvatarUrl;
      const updatedUser = await updateUserProfile(activeUser.id, {
        name,
        email,
        phone,
        department,
        branch,
        designation,
        bio,
        avatar: finalAvatar
      });

      setSavedAvatarUrl(updatedUser.avatar || '');
      setPreviewAvatarUrl(null);

      showToast(
        'success',
        'Profile Saved Successfully',
        `Permanent profile image and details updated for ${name}`
      );
      onClose();
    } catch (err: any) {
      console.error('Failed to save profile', err);
      showToast('error', 'Save Error', err.message || 'Failed to update profile');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-200"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-2xl overflow-hidden flex flex-col max-h-[92vh] animate-in zoom-in-95 duration-150">
        {/* Modal Header */}
        <div className="px-6 py-4 bg-gradient-to-r from-slate-900 via-slate-850 to-teal-950 text-white flex items-center justify-between border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-teal-600/30 border border-teal-500/40 text-teal-300 flex items-center justify-center">
              <UserIcon className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold tracking-tight text-white">
                  {isSelf ? 'My User Profile & Avatar' : `Manage Profile: ${activeUser.name}`}
                </h3>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-teal-500/20 text-teal-300 border border-teal-500/30 uppercase tracking-wider">
                  {activeUser.role}
                </span>
              </div>
              <p className="text-xs text-slate-400">
                {isSelf
                  ? 'Update your administrator account, contact information, and persistent avatar image.'
                  : `Super Admin control over ${activeUser.name}'s CRM profile and image permissions.`}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
            title="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <form onSubmit={handleSaveProfile} className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* SECTION 1: PROFILE IMAGE & AVATAR MANAGEMENT */}
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <Camera className="w-4 h-4 text-teal-600" />
                  <span>Profile Image / Avatar</span>
                </h4>
                <p className="text-xs text-slate-500 mt-0.5">
                  Saved permanently on the server and displayed across header, sidebar, and user tables.
                </p>
              </div>

              {hasUnsavedPreview && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800 border border-amber-300 animate-pulse">
                  <Sparkles className="w-3 h-3 text-amber-600" />
                  Unsaved Preview
                </span>
              )}
            </div>

            {/* Avatar Display & Actions Grid */}
            <div className="flex flex-col sm:flex-row items-center gap-6">
              {/* Avatar Preview Box */}
              <div className="relative group shrink-0">
                <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-full overflow-hidden border-4 border-white shadow-lg bg-slate-800 flex items-center justify-center ring-2 ring-teal-500/40 relative">
                  {currentDisplayAvatar ? (
                    <img
                      src={currentDisplayAvatar}
                      alt={name}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).src = '/images/avatars/avatar-1.svg';
                      }}
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-teal-700 to-slate-900 text-white font-bold text-2xl">
                      {name ? name.slice(0, 2).toUpperCase() : 'AK'}
                    </div>
                  )}

                  {/* Uploading Overlay */}
                  {isUploading && (
                    <div className="absolute inset-0 bg-slate-950/80 flex flex-col items-center justify-center text-white">
                      <Loader2 className="w-6 h-6 text-teal-400 animate-spin mb-1" />
                      <span className="text-[10px] font-bold">Uploading...</span>
                    </div>
                  )}
                </div>

                {/* Quick Camera Trigger */}
                {canEdit && !isUploading && (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    title="Upload New Profile Image"
                    className="absolute bottom-1 right-1 w-9 h-9 rounded-full bg-teal-600 hover:bg-teal-500 text-white flex items-center justify-center shadow-md border-2 border-white transition-transform active:scale-95 cursor-pointer"
                  >
                    <Camera className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Action Buttons & Status */}
              <div className="flex-1 space-y-3 w-full">
                {/* Hidden File Input */}
                <input
                  type="file"
                  ref={fileInputRef}
                  accept="image/*,.svg"
                  className="hidden"
                  onChange={(e) => {
                    if (e.target.files && e.target.files[0]) {
                      handleFileSelected(e.target.files[0]);
                    }
                  }}
                />

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={!canEdit || isUploading}
                    className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 disabled:opacity-50 text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>{hasCustomAvatar ? 'Replace Image' : 'Upload Image'}</span>
                  </button>

                  {hasCustomAvatar && canEdit && (
                    <button
                      type="button"
                      onClick={handleRemoveAvatar}
                      className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-semibold transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Remove Image</span>
                    </button>
                  )}

                  {hasUnsavedPreview && (
                    <button
                      type="button"
                      onClick={handleDiscardPreview}
                      className="px-3 py-2 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-medium transition-colors cursor-pointer"
                    >
                      Discard Preview
                    </button>
                  )}
                </div>

                {uploadError && (
                  <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{uploadError}</span>
                  </div>
                )}

                {/* Preset Avatars Bar */}
                {canEdit && (
                  <div className="pt-2 border-t border-slate-200/80">
                    <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">
                      Or Choose a Quick Preset Avatar:
                    </p>
                    <div className="flex flex-wrap items-center gap-2">
                      {PRESET_AVATARS.map((preset, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => handleSelectPreset(preset.url)}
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
                )}
              </div>
            </div>
          </div>

          {/* SECTION 2: USER PROFILE DETAILS */}
          <div className="space-y-4">
            <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-2">
              <Briefcase className="w-4 h-4 text-teal-600" />
              <span>Personal & Professional Information</span>
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Full Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  disabled={!canEdit}
                  required
                  placeholder="e.g. Tariq Mahmood"
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:ring-2 focus:ring-teal-500 focus:border-teal-500 disabled:bg-slate-100"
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
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={!canEdit}
                    required
                    placeholder="admin@safirtravels.com.pk"
                    className="w-full pl-9 pr-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:ring-2 focus:ring-teal-500 focus:border-teal-500 disabled:bg-slate-100"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Mobile / WhatsApp #</label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    disabled={!canEdit}
                    placeholder="0300-8456789"
                    className="w-full pl-9 pr-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:ring-2 focus:ring-teal-500 focus:border-teal-500 disabled:bg-slate-100"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Official Designation</label>
                <input
                  type="text"
                  value={designation}
                  onChange={(e) => setDesignation(e.target.value)}
                  disabled={!canEdit}
                  placeholder="e.g. Managing Director / Senior Travel Consultant"
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:ring-2 focus:ring-teal-500 focus:border-teal-500 disabled:bg-slate-100"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Department</label>
                <input
                  type="text"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  disabled={!canEdit}
                  placeholder="e.g. Management / Ticketing / Accounts"
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:ring-2 focus:ring-teal-500 focus:border-teal-500 disabled:bg-slate-100"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Branch Location</label>
                <div className="relative">
                  <Building className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    value={branch}
                    onChange={(e) => setBranch(e.target.value)}
                    disabled={!canEdit}
                    placeholder="e.g. Lahore Head Office"
                    className="w-full pl-9 pr-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:ring-2 focus:ring-teal-500 focus:border-teal-500 disabled:bg-slate-100"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Professional Bio / Notes</label>
              <textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                disabled={!canEdit}
                rows={2}
                placeholder="Brief professional profile or responsibilities..."
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:ring-2 focus:ring-teal-500 focus:border-teal-500 disabled:bg-slate-100 resize-none"
              />
            </div>
          </div>

          {/* SECTION 3: SYSTEM METADATA & PERMISSIONS SUMMARY */}
          <div className="bg-slate-900 rounded-2xl p-4 text-white text-xs space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-teal-400 uppercase tracking-wider flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5" />
                <span>Assigned Role & System Access</span>
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-teal-500/20 text-teal-300 font-bold text-[10px] border border-teal-500/30">
                {activeUser.role}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] pt-1">
              <div className="bg-slate-800/80 p-2.5 rounded-xl border border-slate-700">
                <span className="text-slate-400 block text-[9px] uppercase">User ID</span>
                <span className="font-mono text-teal-200 font-bold">{activeUser.id}</span>
              </div>
              <div className="bg-slate-800/80 p-2.5 rounded-xl border border-slate-700">
                <span className="text-slate-400 block text-[9px] uppercase">Status</span>
                <span className="text-green-400 font-bold flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" /> Active
                </span>
              </div>
              <div className="bg-slate-800/80 p-2.5 rounded-xl border border-slate-700">
                <span className="text-slate-400 block text-[9px] uppercase">Member Since</span>
                <span className="text-slate-200 font-medium">{activeUser.createdAt || '2025-01-01'}</span>
              </div>
              <div className="bg-slate-800/80 p-2.5 rounded-xl border border-slate-700">
                <span className="text-slate-400 block text-[9px] uppercase">Last Session</span>
                <span className="text-slate-200 font-medium">{activeUser.lastLogin || 'Just now'}</span>
              </div>
            </div>
          </div>
        </form>

        {/* Modal Footer */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 font-semibold text-xs transition-colors cursor-pointer"
          >
            Cancel
          </button>

          {canEdit && (
            <button
              type="button"
              onClick={handleSaveProfile}
              disabled={isSaving || isUploading}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 disabled:opacity-50 text-white font-bold text-xs shadow-md transition-all active:scale-95 cursor-pointer"
            >
              {isSaving ? (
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
          )}
        </div>
      </div>
    </div>
  );
};
