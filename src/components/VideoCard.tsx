import React, { useState } from 'react';
import { Heart, Share2, Play, User } from 'lucide-react';
import { motion } from 'motion/react';
import { Video } from '../types';
import { cn } from '../lib/utils';
import { db, auth } from '../lib/firebase';
import { doc, updateDoc, arrayUnion, arrayRemove } from 'firebase/firestore';
import toast from 'react-hot-toast';

interface VideoCardProps {
  video: Video;
  onSelect: (video: Video) => void;
}

export const VideoCard: React.FC<VideoCardProps> = ({ video, onSelect }) => {
  const user = auth.currentUser;
  const isLiked = user ? video.likes.includes(user.uid) : false;
  const [likesCount, setLikesCount] = useState(video.likes.length);
  const [localLiked, setLocalLiked] = useState(isLiked);

  const handleLike = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!user) {
      toast.error('Please sign in to like videos');
      return;
    }

    try {
      const videoRef = doc(db, 'videos', video.id);
      if (localLiked) {
        await updateDoc(videoRef, {
          likes: arrayRemove(user.uid)
        });
        setLikesCount(prev => prev - 1);
        setLocalLiked(false);
      } else {
        await updateDoc(videoRef, {
          likes: arrayUnion(user.uid)
        });
        setLikesCount(prev => prev + 1);
        setLocalLiked(true);
      }
    } catch (error) {
      console.error('Error liking video:', error);
      toast.error('Failed to update like');
    }
  };

  const handleShare = (e: React.MouseEvent) => {
    e.stopPropagation();
    const url = `${window.location.origin}?v=${video.id}`;
    navigator.clipboard.writeText(url);
    toast.success('Link copied to clipboard!');
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
      className="group relative flex flex-col overflow-hidden rounded-2xl bg-zinc-900 border border-zinc-800 transition-all hover:border-zinc-700 cursor-pointer"
      onClick={() => onSelect(video)}
    >
      <div className="relative aspect-video overflow-hidden">
        <img
          src={video.thumbnailUrl || `https://picsum.photos/seed/${video.id}/640/360`}
          alt={video.title}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-black/40 opacity-0 transition-opacity group-hover:opacity-100 flex items-center justify-center">
          <div className="flex flex-col items-center gap-3 transform translate-y-4 group-hover:translate-y-0 transition-transform duration-300">
            <div className="h-14 w-14 rounded-full bg-emerald-500 flex items-center justify-center shadow-xl shadow-emerald-500/40">
              <Play className="h-7 w-7 text-white fill-white" />
            </div>
            <span className="text-white font-bold text-sm uppercase tracking-widest">Watch Now</span>
          </div>
        </div>
      </div>

      <div className="p-4">
        <h3 className="font-semibold text-lg line-clamp-1 group-hover:text-emerald-400 transition-colors">
          {video.title}
        </h3>
        <p className="text-zinc-400 text-sm line-clamp-2 mt-1 mb-4">
          {video.description}
        </p>

        <div className="flex items-center justify-between mt-auto pt-4 border-t border-zinc-800">
          <div className="flex items-center gap-2 text-zinc-500 text-xs">
            {video.uploaderPhoto ? (
              <img src={video.uploaderPhoto} alt="" className="h-4 w-4 rounded-full" />
            ) : (
              <User className="h-3 w-3" />
            )}
            <span className="truncate max-w-[100px]">{video.uploaderName || 'Alisword Admin'}</span>
          </div>
          
          <div className="flex items-center gap-4">
            <button
              onClick={handleLike}
              className={cn(
                "flex items-center gap-1.5 text-sm transition-colors",
                localLiked ? "text-rose-500" : "text-zinc-400 hover:text-rose-500"
              )}
            >
              <Heart className={cn("h-4 w-4", localLiked && "fill-current")} />
              <span>{likesCount}</span>
            </button>
            <button
              onClick={handleShare}
              className="text-zinc-400 hover:text-emerald-400 transition-colors"
            >
              <Share2 className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
