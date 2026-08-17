import React, { useState, useRef } from 'react';
import {
  Upload,
  RefreshCw,
  Trash2,
  Image as ImageIcon,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Eye,
  Sparkles,
  Lock,
  Download
} from 'lucide-react';
import { api } from '../../lib/api.ts';

interface ImageUploadCardProps {
  id?: string;
  title: string;
  subtitle?: string;
  currentImageUrl: string;
  defaultImageUrl?: string;
  aspectRatio?: 'square' | 'video' | 'banner' | 'avatar' | 'wide';
  canEdit?: boolean;
  onImageChange: (newUrl: string) => void;
  recommendedSize?: string;
  presetImages?: { label: string; url: string }[];
  helperNote?: string;
}

export const ImageUploadCard: React.FC<ImageUploadCardProps> = ({
  id,
  title,
  subtitle,
  currentImageUrl,
  defaultImageUrl,
  aspectRatio = 'square',
  canEdit = true,
  onImageChange,
  recommendedSize = 'Recommended: 800x600px PNG/SVG',
  presetImages = [],
  helperNote
}) => {
  const [isUploading, setIsUploading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [previewModalOpen, setPreviewModalOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = async (file: File) => {
    if (!canEdit) return;
    if (!file) return;

    // Validate type
    if (!file.type.startsWith('image/') && !file.name.endsWith('.svg')) {
      setErrorMessage('Please upload a valid image (PNG, JPG, SVG, WEBP)');
      return;
    }

    // Size limit 20MB
    if (file.size > 20 * 1024 * 1024) {
      setErrorMessage('Image size exceeds 20MB limit');
      return;
    }

    setIsUploading(true);
    setUploadProgress(20);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      setUploadProgress(60);
      const res = await api.uploadFile(file);
      setUploadProgress(100);

      if (res.success && res.fileUrl) {
        onImageChange(res.fileUrl);
        setSuccessMessage(`Uploaded successfully (${res.fileSize || 'Saved'})`);
        setTimeout(() => setSuccessMessage(null), 4000);
      } else {
        throw new Error('Server did not return a valid file URL');
      }
    } catch (err: any) {
      console.error('Failed to upload image:', err);
      setErrorMessage(err.message || 'Upload failed. Please retry.');
    } finally {
      setIsUploading(false);
      setUploadProgress(null);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (!canEdit) return;
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileUpload(e.dataTransfer.files[0]);
    }
  };

  const handleResetOrDelete = () => {
    if (!canEdit) return;
    const targetUrl = defaultImageUrl || '';
    onImageChange(targetUrl);
    setSuccessMessage(defaultImageUrl ? 'Reset to default asset' : 'Image cleared');
    setTimeout(() => setSuccessMessage(null), 3000);
  };

  // Determine aspect ratio class
  const getAspectClass = () => {
    switch (aspectRatio) {
      case 'banner':
        return 'aspect-[21/9] min-h-[140px]';
      case 'wide':
        return 'aspect-[16/7] min-h-[160px]';
      case 'video':
        return 'aspect-video min-h-[140px]';
      case 'avatar':
        return 'aspect-square w-24 h-24 sm:w-28 sm:h-28 rounded-full';
      case 'square':
      default:
        return 'aspect-square min-h-[140px] max-h-[220px]';
    }
  };

  const hasImage = Boolean(currentImageUrl && currentImageUrl.trim() !== '');

  return (
    <div
      id={id}
      className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 shadow-sm transition-all hover:border-slate-300 flex flex-col justify-between"
    >
      <div>
        {/* Card Header */}
        <div className="flex items-start justify-between gap-3 mb-3">
          <div>
            <h4 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
              <span>{title}</span>
              {!canEdit && (
                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-semibold bg-slate-100 text-slate-500 border border-slate-200">
                  <Lock className="w-2.5 h-2.5" /> Read-Only
                </span>
              )}
            </h4>
            {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
          </div>

          {canEdit && hasImage && (
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => setPreviewModalOpen(true)}
                title="View Full Preview"
                className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
              >
                <Eye className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleResetOrDelete}
                title={defaultImageUrl ? 'Reset to Default Asset' : 'Delete Image'}
                className="p-1.5 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        {/* Image Preview / Upload Box */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            if (canEdit) setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={`relative border-2 ${
            aspectRatio === 'avatar' ? 'rounded-full mx-auto' : 'rounded-xl'
          } overflow-hidden transition-all flex items-center justify-center bg-slate-900/5 ${
            isDragging
              ? 'border-teal-500 bg-teal-50/50 ring-2 ring-teal-500/20'
              : hasImage
              ? 'border-slate-200 hover:border-slate-300'
              : 'border-dashed border-slate-300 hover:border-teal-400 bg-slate-50'
          } ${getAspectClass()}`}
        >
          {/* Hidden File Input */}
          <input
            type="file"
            ref={fileInputRef}
            accept="image/*,.svg"
            className="hidden"
            disabled={!canEdit || isUploading}
            onChange={(e) => {
              if (e.target.files && e.target.files[0]) {
                handleFileUpload(e.target.files[0]);
              }
            }}
          />

          {/* Loading Indicator Overlay */}
          {isUploading && (
            <div className="absolute inset-0 bg-slate-900/70 backdrop-blur-xs flex flex-col items-center justify-center p-3 text-white z-20">
              <Loader2 className="w-7 h-7 text-teal-400 animate-spin mb-2" />
              <p className="text-xs font-bold">Uploading to Server...</p>
              <div className="w-32 bg-slate-700 rounded-full h-1.5 mt-2 overflow-hidden">
                <div
                  className="bg-teal-400 h-full transition-all duration-300"
                  style={{ width: `${uploadProgress || 50}%` }}
                />
              </div>
            </div>
          )}

          {/* Image Display or Empty State */}
          {hasImage ? (
            <div className="relative w-full h-full group flex items-center justify-center bg-slate-900/5">
              <img
                src={currentImageUrl}
                alt={title}
                className={`w-full h-full ${
                  aspectRatio === 'avatar' ? 'object-cover' : 'object-contain p-2'
                } transition-transform duration-200 group-hover:scale-[1.02]`}
                onError={(e) => {
                  if (defaultImageUrl && (e.currentTarget as HTMLImageElement).src !== defaultImageUrl) {
                    (e.currentTarget as HTMLImageElement).src = defaultImageUrl;
                  }
                }}
              />

              {/* Hover Quick Overlay */}
              {canEdit && !isUploading && (
                <div className="absolute inset-0 bg-slate-900/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 p-2 z-10 backdrop-blur-[2px]">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="px-3 py-1.5 bg-white hover:bg-slate-100 text-slate-900 rounded-lg text-xs font-bold shadow-md flex items-center gap-1.5 transition-transform hover:scale-105 cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5 text-teal-600" />
                    <span>Replace</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewModalOpen(true)}
                    className="p-1.5 bg-slate-800 hover:bg-slate-700 text-white rounded-lg text-xs shadow-md transition-transform hover:scale-105 cursor-pointer"
                  >
                    <Eye className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div
              onClick={() => {
                if (canEdit && !isUploading) fileInputRef.current?.click();
              }}
              className={`w-full h-full flex flex-col items-center justify-center p-4 text-center ${
                canEdit ? 'cursor-pointer' : 'cursor-default'
              }`}
            >
              <div className="w-10 h-10 rounded-full bg-slate-200/60 text-slate-500 flex items-center justify-center mb-2">
                <ImageIcon className="w-5 h-5" />
              </div>
              <p className="text-xs font-bold text-slate-800">
                {canEdit ? 'Click or Drop Image' : 'No image uploaded'}
              </p>
              <p className="text-[10px] text-slate-400 mt-0.5">{recommendedSize}</p>
            </div>
          )}
        </div>

        {/* Quick Action Bar Under Image */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <span className="text-[10px] text-slate-400 font-mono truncate max-w-[200px]">
            {hasImage ? currentImageUrl.split('/').pop() : recommendedSize}
          </span>

          {canEdit && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploading}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200 transition-colors cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5 text-teal-600" />
                <span>{hasImage ? 'Replace Image' : 'Upload Image'}</span>
              </button>
            </div>
          )}
        </div>

        {/* Preset Image Options */}
        {canEdit && presetImages && presetImages.length > 0 && (
          <div className="mt-3 pt-2.5 border-t border-slate-100">
            <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider block mb-1.5">
              Available Presets:
            </span>
            <div className="flex flex-wrap gap-1.5">
              {presetImages.map((preset, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => onImageChange(preset.url)}
                  className={`text-[11px] px-2 py-1 rounded-md border text-left font-medium transition-colors cursor-pointer flex items-center gap-1 ${
                    currentImageUrl === preset.url
                      ? 'bg-teal-600 text-white border-teal-600 shadow-xs'
                      : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                  }`}
                >
                  <Sparkles className="w-3 h-3 opacity-70" />
                  <span>{preset.label}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Helper Note */}
        {helperNote && (
          <p className="text-[11px] text-slate-500 mt-2 bg-slate-50 p-2 rounded-lg border border-slate-200/60 leading-relaxed">
            {helperNote}
          </p>
        )}

        {/* Feedback Messages */}
        {errorMessage && (
          <div className="mt-2.5 p-2 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-lg flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span className="truncate">{errorMessage}</span>
          </div>
        )}

        {successMessage && (
          <div className="mt-2.5 p-2 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-lg flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span className="truncate">{successMessage}</span>
          </div>
        )}
      </div>

      {/* Full Preview Modal */}
      {previewModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-2xl w-full shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <div>
                <h3 className="text-base font-bold text-slate-900">{title}</h3>
                <p className="text-xs text-slate-500">Live preview of permanent asset</p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-lg font-bold p-1 cursor-pointer"
              >
                ✕
              </button>
            </div>
            <div className="bg-slate-900/5 rounded-xl p-4 flex items-center justify-center max-h-[60vh] overflow-hidden border border-slate-200">
              <img
                src={currentImageUrl}
                alt={title}
                className="max-h-[50vh] max-w-full object-contain rounded-lg shadow-sm"
              />
            </div>
            <div className="mt-4 flex items-center justify-between text-xs text-slate-500">
              <span className="font-mono truncate max-w-md">{currentImageUrl}</span>
              <button
                type="button"
                onClick={() => setPreviewModalOpen(false)}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg font-bold text-xs cursor-pointer"
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
