import React, { useState, useRef } from 'react';
import { Upload, CheckCircle2, AlertCircle, FileText, Image as ImageIcon, Loader2 } from 'lucide-react';
import { api } from '../../lib/api.ts';

interface FileUploadProps {
  onUploadComplete: (fileInfo: { fileUrl: string; fileName: string; fileSize?: string }) => void;
  accept?: string;
  label?: string;
  helperText?: string;
  className?: string;
}

export const FileUpload: React.FC<FileUploadProps> = ({
  onUploadComplete,
  accept = 'image/*,.pdf,.doc,.docx',
  label = 'Upload Document / Image',
  helperText = 'PNG, JPG, PDF up to 25MB (saved permanently on server)',
  className = ''
}) => {
  const [isUploading, setIsUploading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<{ fileName: string; fileUrl: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (file: File) => {
    if (!file) return;
    setIsUploading(true);
    setError(null);
    try {
      const res = await api.uploadFile(file);
      if (res.success) {
        setUploadedFile({ fileName: res.fileName, fileUrl: res.fileUrl });
        onUploadComplete({ fileUrl: res.fileUrl, fileName: res.fileName, fileSize: res.fileSize });
      }
    } catch (err: any) {
      console.error('File upload failed', err);
      setError(err.message || 'File upload failed');
    } finally {
      setIsUploading(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileChange(e.dataTransfer.files[0]);
    }
  };

  return (
    <div className={`w-full ${className}`}>
      {label && <label className="block text-xs font-semibold text-slate-700 mb-1.5">{label}</label>}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`relative border-2 border-dashed rounded-xl p-4 text-center cursor-pointer transition-all ${
          isDragging
            ? 'border-emerald-500 bg-emerald-50/50'
            : uploadedFile
            ? 'border-emerald-300 bg-emerald-50/20'
            : 'border-slate-300 hover:border-emerald-400 bg-slate-50/50 hover:bg-slate-50'
        }`}
      >
        <input
          type="file"
          ref={fileInputRef}
          accept={accept}
          className="hidden"
          onChange={(e) => {
            if (e.target.files && e.target.files[0]) {
              handleFileChange(e.target.files[0]);
            }
          }}
        />

        {isUploading ? (
          <div className="py-3 flex flex-col items-center justify-center">
            <Loader2 className="w-7 h-7 text-emerald-600 animate-spin mb-2" />
            <p className="text-xs font-medium text-slate-600">Uploading and saving to server...</p>
          </div>
        ) : uploadedFile ? (
          <div className="py-2 flex items-center justify-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            <span className="text-xs font-semibold text-emerald-800 truncate max-w-xs">{uploadedFile.fileName}</span>
            <span className="text-[10px] text-emerald-600 bg-emerald-100 px-2 py-0.5 rounded-full font-medium">Uploaded</span>
          </div>
        ) : (
          <div className="py-2 flex flex-col items-center justify-center">
            <div className="w-10 h-10 rounded-full bg-emerald-100/60 text-emerald-700 flex items-center justify-center mb-2">
              <Upload className="w-5 h-5" />
            </div>
            <p className="text-xs font-semibold text-slate-800">
              <span className="text-emerald-700">Click to upload</span> or drag and drop
            </p>
            <p className="text-[11px] text-slate-500 mt-0.5">{helperText}</p>
          </div>
        )}
      </div>
      {error && (
        <p className="text-xs text-rose-600 mt-1 flex items-center gap-1">
          <AlertCircle className="w-3.5 h-3.5" />
          {error}
        </p>
      )}
    </div>
  );
};
