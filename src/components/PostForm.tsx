import { useState, useRef } from 'react';
import { Camera, MapPin, Upload } from 'lucide-react';
import { motion } from 'motion/react';

interface PostFormProps {
  onSubmit: (data: { description: string; imageUrl: string; userName: string }) => void;
  selectedLocation: [number, number] | null;
  isSubmitting: boolean;
}

export default function PostForm({ onSubmit, selectedLocation, isSubmitting }: PostFormProps) {
  const [description, setDescription] = useState('');
  const [userName, setUserName] = useState('');
  const [image, setImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedLocation || !description || !image || !userName) return;
    
    onSubmit({
      description,
      imageUrl: image,
      userName
    });

    // Reset
    setDescription('');
    setImage(null);
    setUserName('');
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <label className="text-xs font-bold uppercase tracking-widest text-neutral-500">Reporter Name</label>
        <input
          type="text"
          value={userName}
          onChange={(e) => setUserName(e.target.value)}
          placeholder="Juan Dela Cruz"
          className="w-full px-4 py-3 bg-white border border-neutral-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
          required
        />
      </div>

      <div className="space-y-2">
        <label className="text-xs font-bold uppercase tracking-widest text-neutral-500">Trash Description</label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Describe the type and amount of trash..."
          className="w-full px-4 py-3 bg-white border border-neutral-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none transition-all min-h-[100px]"
          required
        />
      </div>

      <div className="space-y-2">
        <label className="text-xs font-bold uppercase tracking-widest text-neutral-500">Location</label>
        <div className={`flex items-center gap-3 p-4 rounded-lg border border-dashed transition-colors ${selectedLocation ? 'bg-emerald-50 border-emerald-300 text-emerald-700' : 'bg-neutral-50 border-neutral-300 text-neutral-400'}`}>
          <MapPin size={20} className={selectedLocation ? 'text-emerald-500' : 'text-neutral-300'} />
          <span className="text-sm font-medium">
            {selectedLocation 
              ? `${selectedLocation[0].toFixed(4)}, ${selectedLocation[1].toFixed(4)}`
              : 'Click on the map to select location'}
          </span>
        </div>
      </div>

      <div className="space-y-2">
        <label className="text-xs font-bold uppercase tracking-widest text-neutral-500">Evidence</label>
        <div 
          onClick={() => fileInputRef.current?.click()}
          className="relative aspect-video w-full flex flex-col items-center justify-center border-2 border-dashed border-neutral-200 rounded-xl cursor-pointer hover:bg-neutral-50 transition-colors overflow-hidden group"
        >
          {image ? (
            <>
              <img src={image} alt="Preview" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <Camera className="text-white" size={32} />
              </div>
            </>
          ) : (
            <>
              <Camera className="text-neutral-300 mb-2" size={32} />
              <span className="text-xs font-medium text-neutral-400">Click to upload image</span>
            </>
          )}
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleImageChange} 
            accept="image/*" 
            className="hidden" 
          />
        </div>
      </div>

      <motion.button
        whileHover={{ scale: 1.01 }}
        whileTap={{ scale: 0.98 }}
        disabled={!selectedLocation || !description || !image || !userName || isSubmitting}
        className="w-full py-4 bg-emerald-600 text-white rounded-xl font-bold uppercase tracking-widest shadow-lg shadow-emerald-200 disabled:opacity-50 disabled:shadow-none transition-all flex items-center justify-center gap-2"
      >
        {isSubmitting ? (
          <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
        ) : (
          <>
            <Upload size={18} />
            Post Update
          </>
        )}
      </motion.button>
    </form>
  );
}
