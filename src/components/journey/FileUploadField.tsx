'use client';

import * as React from 'react';
import { UploadCloud, File, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { journeyVi } from '@/locales/journey.vi';

interface FileUploadFieldProps {
  label?: string;
  onFileSelect?: (file: File | null) => void;
  error?: string;
}

export function FileUploadField({ label, onFileSelect, error }: FileUploadFieldProps) {
  const [selectedFile, setSelectedFile] = React.useState<File | null>(null);
  const [isDragging, setIsDragging] = React.useState(false);

  const handleFile = (file: File | undefined) => {
    if (!file) return;
    // Kiểm tra dung lượng (vd: 5MB)
    if (file.size > 5 * 1024 * 1024) {
      alert('File vượt quá dung lượng 5MB');
      return;
    }
    setSelectedFile(file);
    if (onFileSelect) onFileSelect(file);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    handleFile(e.dataTransfer.files[0]);
  };

  return (
    <div className="w-full space-y-2">
      {label && <label className="text-sm font-medium text-slate-900">{label}</label>}
      
      {!selectedFile ? (
        <div
          onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={cn(
            "relative flex flex-col items-center justify-center p-8 border-2 border-dashed rounded-xl transition-colors cursor-pointer",
            isDragging ? "border-primary bg-primary/5" : "border-slate-200 hover:border-primary/50 hover:bg-slate-50"
          )}
        >
          <input
            type="file"
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            accept=".pdf,.jpg,.png"
            onChange={(e) => handleFile(e.target.files?.[0])}
          />
          <div className="p-3 bg-primary/10 rounded-full mb-3 text-primary">
            <UploadCloud className="w-6 h-6" />
          </div>
          <p className="text-sm font-medium text-slate-900">
            {journeyVi.registration.uploadHint.split('(')[0]}
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            (.pdf, .jpg, .png - Max 5MB)
          </p>
        </div>
      ) : (
        <div className="flex items-center justify-between p-4 border rounded-xl bg-slate-50">
          <div className="flex items-center space-x-3 overflow-hidden">
            <div className="p-2 bg-white rounded-lg border shadow-sm text-primary">
              <File className="w-5 h-5" />
            </div>
            <div className="truncate">
              <p className="text-sm font-medium text-slate-900 truncate">{selectedFile.name}</p>
              <p className="text-xs text-muted-foreground">{(selectedFile.size / 1024 / 1024).toFixed(2)} MB</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setSelectedFile(null);
              if (onFileSelect) onFileSelect(null);
            }}
            className="p-2 text-slate-400 hover:text-red-500 rounded-full hover:bg-red-50 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
      {error && <p className="text-xs text-red-500 font-medium">{error}</p>}
    </div>
  );
}
