import React from 'react';
import { X, Heart, Share2, User, Calendar, Play, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Video } from '../types';
import { format } from 'date-fns';

interface VideoPlayerProps {
  video: Video | null;
  onClose: () => void;
}

export const VideoPlayer: React.FC<VideoPlayerProps> = ({ video, onClose }) => {
  if (!video) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-0 sm:p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-black/95 sm:backdrop-blur-xl"
        />
        
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 40 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 40 }}
          className="relative w-full max-w-6xl bg-zinc-950 sm:rounded-3xl overflow-hidden shadow-2xl border border-white/5 flex flex-col lg:flex-row h-full sm:h-auto max-h-[90vh]"
        >
          {/* Video Section */}
          <div className="flex-1 bg-black flex items-center justify-center relative group">
            <video
              src={video.videoUrl}
              controls
              autoPlay
              className="w-full h-full max-h-[70vh] object-contain"
            />
            <button 
              onClick={onClose}
              className="absolute top-4 right-4 p-2 bg-black/40 hover:bg-black/60 rounded-full text-white transition-all z-10"
            >
              <X className="h-6 w-6" />
            </button>
          </div>

          {/* Info Section */}
          <div className="w-full lg:w-96 bg-zinc-900 p-6 overflow-y-auto border-l border-white/5">
            <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold uppercase tracking-widest mb-4">
              <Play className="h-3 w-3 fill-current" />
              Now Playing
            </div>
            
            <h2 className="text-2xl font-display font-bold text-white mb-2 leading-tight">
              {video.title}
            </h2>
            
            <div className="flex flex-wrap gap-4 mb-6 text-sm text-zinc-400">
              <div className="flex items-center gap-1.5">
                {video.uploaderPhoto ? (
                  <img src={video.uploaderPhoto} alt="" className="h-5 w-5 rounded-full" />
                ) : (
                  <User className="h-4 w-4" />
                )}
                <span>{video.uploaderName || 'Admin'}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Calendar className="h-4 w-4" />
                <span>{video.createdAt?.toDate ? format(video.createdAt.toDate(), 'MMM d, yyyy') : 'Recently'}</span>
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-white/5 border border-white/10 mb-8 shadow-inner">
              <h4 className="text-xs font-bold text-emerald-400 uppercase tracking-widest mb-3 flex items-center gap-2">
                <Sparkles className="h-3 w-3" />
                Description
              </h4>
              <p className="text-zinc-300 text-sm leading-relaxed whitespace-pre-wrap">
                {video.description || 'No description provided for this premium content.'}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 mt-auto">
              <button className="flex items-center justify-center gap-2 bg-white/10 hover:bg-white/20 text-white py-3 rounded-xl transition-all font-medium">
                <Heart className="h-5 w-5" />
                {video.likes.length} Likes
              </button>
              <button className="flex items-center justify-center gap-2 bg-white/10 hover:bg-white/20 text-white py-3 rounded-xl transition-all font-medium">
                <Share2 className="h-5 w-5" />
                Share
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
