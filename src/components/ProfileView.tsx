import React from 'react';
import { motion } from 'motion/react';
import { Sword, Heart, Play, User as UserIcon, ArrowLeft, LogOut, Plus } from 'lucide-react';
import { Video, UserProfile } from '../types';
import { VideoCard } from './VideoCard';
import { auth } from '../lib/firebase';
import { signOut, User as FirebaseUser } from 'firebase/auth';
import toast from 'react-hot-toast';

interface ProfileViewProps {
  user: FirebaseUser | null;
  isAdmin: boolean;
  videos: Video[];
  onBack: () => void;
  onSelectVideo: (video: Video) => void;
  onUploadClick: () => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({ user, isAdmin, videos, onBack, onSelectVideo, onUploadClick }) => {
  const [activeTab, setActiveTab] = React.useState<'uploads' | 'liked'>('uploads');

  if (!user) return null;

  const uploadedVideos = videos.filter(v => v.uploaderId === user.uid);
  const likedVideos = videos.filter(v => v.likes.includes(user.uid));

  const handleLogout = async () => {
    try {
      await signOut(auth);
      toast.success('Signed out successfully');
      onBack(); // Go back to home after logout
    } catch (error) {
      console.error('Logout error:', error);
      toast.error('Failed to logout');
    }
  };

  const displayVideos = activeTab === 'uploads' ? uploadedVideos : likedVideos;

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="max-w-7xl mx-auto w-full"
    >
      <button 
        onClick={onBack}
        className="flex items-center gap-2 text-zinc-400 hover:text-white transition-colors mb-8 group"
      >
        <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
        Back to Feed
      </button>

      <div className="bg-zinc-900/50 border border-white/5 rounded-[2.5rem] p-8 mb-12">
        <div className="flex flex-col md:flex-row items-center gap-8">
          <div className="relative">
            {user.photoURL ? (
              <img src={user.photoURL} alt="" className="h-32 w-32 rounded-3xl border-2 border-emerald-500/20 shadow-2xl" />
            ) : (
              <div className="h-32 w-32 rounded-3xl bg-zinc-800 flex items-center justify-center border-2 border-emerald-500/20">
                <UserIcon className="h-12 w-12 text-zinc-600" />
              </div>
            )}
            <div className="absolute -bottom-2 -right-2 bg-emerald-500 p-2 rounded-xl shadow-lg">
              <Sword className="h-4 w-4 text-white" />
            </div>
          </div>
          
            <div className="text-center md:text-left">
              <h1 className="text-3xl font-display font-bold text-white mb-2">{user.displayName}</h1>
              <p className="text-zinc-500 mb-6">{user.email}</p>
              
              <div className="flex flex-col sm:flex-row items-center gap-6">
                <div className="flex items-center gap-6">
                  <div className="text-center md:text-left">
                    <p className="text-2xl font-bold text-white">{uploadedVideos.length}</p>
                    <p className="text-xs text-zinc-500 uppercase tracking-widest font-bold">Uploads</p>
                  </div>
                  <div className="w-px h-8 bg-white/10" />
                  <div className="text-center md:text-left">
                    <p className="text-2xl font-bold text-white">{likedVideos.length}</p>
                    <p className="text-xs text-zinc-500 uppercase tracking-widest font-bold">Liked</p>
                  </div>
                </div>

                <button
                  onClick={handleLogout}
                  className="flex items-center gap-2 bg-rose-500/10 hover:bg-rose-500/20 text-rose-500 px-4 py-2 rounded-xl text-sm font-bold transition-all border border-rose-500/20"
                >
                  <LogOut className="h-4 w-4" />
                  Logout
                </button>

                {isAdmin && (
                  <button
                    onClick={onUploadClick}
                    className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-2 rounded-xl text-sm font-bold transition-all shadow-lg shadow-emerald-500/20"
                  >
                    <Plus className="h-4 w-4" />
                    Upload Video
                  </button>
                )}
              </div>
            </div>
        </div>
      </div>

      <div className="flex items-center gap-4 mb-8 border-b border-white/5">
        <button
          onClick={() => setActiveTab('uploads')}
          className={`pb-4 px-2 text-sm font-bold uppercase tracking-widest transition-all relative ${
            activeTab === 'uploads' ? 'text-emerald-400' : 'text-zinc-500 hover:text-zinc-300'
          }`}
        >
          My Uploads
          {activeTab === 'uploads' && (
            <motion.div layoutId="tab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-400" />
          )}
        </button>
        <button
          onClick={() => setActiveTab('liked')}
          className={`pb-4 px-2 text-sm font-bold uppercase tracking-widest transition-all relative ${
            activeTab === 'liked' ? 'text-emerald-400' : 'text-zinc-500 hover:text-zinc-300'
          }`}
        >
          Liked Content
          {activeTab === 'liked' && (
            <motion.div layoutId="tab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-400" />
          )}
        </button>
      </div>

      {displayVideos.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {displayVideos.map((video) => (
            <VideoCard 
              key={video.id} 
              video={video} 
              onSelect={onSelectVideo} 
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-20 bg-zinc-900/30 rounded-3xl border border-dashed border-zinc-800">
          <p className="text-zinc-500 text-lg">No videos found here yet.</p>
        </div>
      )}
    </motion.div>
  );
};
