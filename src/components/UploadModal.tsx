import React, { useState } from 'react';
import { X, Loader2, Video as VideoIcon, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { db, auth } from '../lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import toast from 'react-hot-toast';
import confetti from 'canvas-confetti';

interface UploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const UploadModal: React.FC<UploadModalProps> = ({ isOpen, onClose, onSuccess }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [thumbnailUrl, setThumbnailUrl] = useState('');
  const [uploading, setUploading] = useState(false);

  const convertDriveLink = (url: string) => {
    const driveIdMatch = url.match(/\/d\/(.+?)\/(view|edit|usp=sharing)/) || url.match(/id=(.+?)(&|$)/);
    if (driveIdMatch && driveIdMatch[1]) {
      return `https://drive.google.com/uc?export=download&id=${driveIdMatch[1]}`;
    }
    return url;
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!videoUrl || !title) {
      toast.error('Title and Video Link are required');
      return;
    }

    const user = auth.currentUser;
    if (!user) {
      toast.error('Please login first');
      return;
    }

    setUploading(true);
    try {
      const directVideoUrl = convertDriveLink(videoUrl);
      // Use provided thumbnail or a high-quality placeholder if empty
      const finalThumbUrl = thumbnailUrl ? convertDriveLink(thumbnailUrl) : `https://picsum.photos/seed/${Date.now()}/1280/720`;

      // Save to Firestore
      await addDoc(collection(db, 'videos'), {
        title,
        description,
        videoUrl: directVideoUrl,
        thumbnailUrl: finalThumbUrl,
        createdAt: serverTimestamp(),
        likes: [],
        views: 0,
        uploaderId: user.uid,
        uploaderName: user.displayName || 'Anonymous',
        uploaderPhoto: user.photoURL || ''
      });

      confetti({
        particleCount: 150,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#10b981', '#ffffff', '#34d399']
      });

      toast.success('Video published successfully!');
      onSuccess();
      onClose();
      
      // Reset state
      setTitle('');
      setDescription('');
      setVideoUrl('');
      setThumbnailUrl('');
    } catch (error: any) {
      console.error("Publish error:", error);
      const errorMessage = error.message || 'Failed to publish. Check your connection.';
      toast.error(`Error: ${errorMessage}`);
    } finally {
      setUploading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/80 backdrop-blur-md"
          />
          
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="relative w-full max-w-2xl bg-zinc-900 border border-white/10 rounded-[2.5rem] p-8 shadow-2xl overflow-hidden"
          >
            <form onSubmit={handleUpload} className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-display font-bold text-white flex items-center gap-3">
                  <div className="h-10 w-10 bg-emerald-500/20 rounded-xl flex items-center justify-center">
                    <VideoIcon className="text-emerald-400 h-6 w-6" />
                  </div>
                  Publish Video
                </h2>
                <button type="button" onClick={onClose} className="p-2 hover:bg-white/5 rounded-full transition-colors text-zinc-500 hover:text-white">
                  <X className="h-6 w-6" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-zinc-500 uppercase tracking-widest mb-2">Title</label>
                    <input
                      type="text"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      className="w-full bg-zinc-800/50 border border-white/5 rounded-2xl px-5 py-3.5 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all text-white placeholder:text-zinc-600"
                      placeholder="Video Title"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-zinc-500 uppercase tracking-widest mb-2">Description</label>
                    <textarea
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      className="w-full bg-zinc-800/50 border border-white/5 rounded-2xl px-5 py-3.5 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all h-32 resize-none text-white placeholder:text-zinc-600"
                      placeholder="Description..."
                    />
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-zinc-500 uppercase tracking-widest mb-2">Google Drive Video Link</label>
                    <input
                      type="url"
                      value={videoUrl}
                      onChange={(e) => setVideoUrl(e.target.value)}
                      className="w-full bg-zinc-800/50 border border-white/5 rounded-2xl px-5 py-3.5 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all text-white placeholder:text-zinc-600"
                      placeholder="Paste Drive Share Link"
                      required
                    />
                    <div className="bg-emerald-500/5 border border-emerald-500/10 rounded-xl p-3 mt-2">
                      <p className="text-[10px] text-emerald-400 font-bold uppercase mb-1">How to get link:</p>
                      <p className="text-[10px] text-zinc-400">1. Upload to Drive → 2. Right Click → 3. Share → 4. Change to "Anyone with the link" → 5. Copy Link</p>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-zinc-500 uppercase tracking-widest mb-2">Thumbnail Link (Optional)</label>
                    <input
                      type="url"
                      value={thumbnailUrl}
                      onChange={(e) => setThumbnailUrl(e.target.value)}
                      className="w-full bg-zinc-800/50 border border-white/5 rounded-2xl px-5 py-3.5 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all text-white placeholder:text-zinc-600"
                      placeholder="Paste Image Link (or leave empty)"
                    />
                    <p className="text-[10px] text-zinc-500 mt-2">If empty, a default image will be used.</p>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={uploading}
                className="w-full bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold py-4 rounded-2xl transition-all flex items-center justify-center gap-3 shadow-xl shadow-emerald-500/20 text-lg"
              >
                {uploading ? (
                  <>
                    <Loader2 className="h-6 w-6 animate-spin" />
                    Publishing...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-6 w-6" />
                    Publish Video
                  </>
                )}
              </button>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
