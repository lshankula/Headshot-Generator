import { useState, useRef } from 'react';
import { Upload, X } from 'lucide-react';

export function ImageUpload({ onImageSelect, currentImage }: { onImageSelect: (data: string, mime: string) => void, currentImage: string | null }) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      alert('Please upload an image file.');
      return;
    }
    
    const reader = new FileReader();
    reader.onload = (e) => {
      if (e.target?.result) {
        onImageSelect(e.target.result as string, file.type);
      }
    };
    reader.readAsDataURL(file);
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  return (
    <div 
      className={`relative border-2 border-dashed rounded-3xl overflow-hidden transition-all duration-300 ${isDragging ? 'border-blue-500 bg-blue-500/10 scale-[1.02]' : 'border-zinc-800 hover:border-zinc-700 bg-zinc-900/50'} ${currentImage ? 'h-auto' : 'h-72'}`}
      onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={onDrop}
    >
      {currentImage ? (
        <div className="relative group">
          <img src={currentImage} alt="Source" className="w-full h-auto object-cover max-h-[60vh]" />
          <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center backdrop-blur-sm">
            <button 
              onClick={() => onImageSelect('', '')}
              className="bg-red-500 text-white p-4 rounded-full hover:bg-red-600 transition-transform hover:scale-110 shadow-xl"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>
      ) : (
        <div 
          className="absolute inset-0 flex flex-col items-center justify-center cursor-pointer"
          onClick={() => fileInputRef.current?.click()}
        >
          <div className="w-20 h-20 bg-zinc-800 rounded-full flex items-center justify-center mb-6 shadow-inner">
            <Upload className="w-8 h-8 text-zinc-400" />
          </div>
          <p className="text-zinc-200 font-medium text-lg">Click or drag photo here</p>
          <p className="text-zinc-500 text-sm mt-2 max-w-xs text-center">Clear, well-lit face photos looking directly at the camera work best</p>
        </div>
      )}
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])} 
        accept="image/*" 
        className="hidden" 
      />
    </div>
  );
}
