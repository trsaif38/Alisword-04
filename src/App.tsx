import { useState, useEffect } from 'react';
import { Sword, Loader2, Sparkles, TrendingUp, Clock } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Toaster, toast } from 'react-hot-toast';
import { Navbar } from './components/Navbar';
import { VideoCard } from './components/VideoCard';
import { UploadModal } from './components/UploadModal';
import { VideoPlayer } from './components/VideoPlayer';
import { ProfileView } from './components/ProfileView';
import { auth, db } from './lib/firebase';
import { collection, query, orderBy, onSnapshot } from 'firebase/firestore';
import { onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import { Video } from './types';

export default function App() {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [selectedVideo, setSelectedVideo] = useState<Video | null>(null);
  const [filter, setFilter] = useState<'all' | 'trending' | 'recent'>('all');
  const [view, setView] = useState<'home' | 'profile'>('home');

  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      const adminEmail = 'trsaif101@gmail.com';
      setIsAdmin(currentUser?.email === adminEmail);
    });

    const q = query(collection(db, 'videos'), orderBy('createdAt', 'desc'));
    const unsubscribeVideos = onSnapshot(q, 
      (snapshot) => {
        const videoData = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        })) as Video[];
        setVideos(videoData);
        setLoading(false);
      },
      (error) => {
        console.error("Firestore Error:", error);
        toast.error("Database access denied. Please check Firestore Rules.");
        setLoading(false);
      }
    );

    return () => {
      unsubscribeAuth();
      unsubscribeVideos();
    };
  }, []);

  const filteredVideos = videos.filter(v => {
    if (filter === 'trending') return v.likes.length > 0;
    return true;
  });

  return (
    <div className="min-h-screen flex flex-col bg-zinc-950">
      <Toaster position="bottom-right" toastOptions={{
        style: {
          background: '#18181b',
          color: '#fff',
          border: '1px solid rgba(255,255,255,0.1)',
          borderRadius: '1rem'
        }
      }} />
      
      <Navbar 
        user={user}
        isAdmin={isAdmin} 
        onUploadClick={() => setIsUploadOpen(true)} 
        onProfileClick={() => setView('profile')}
        onHomeClick={() => setView('home')}
      />

      <main className="flex-1 max-w-7xl mx-auto w-full px-6 py-8">
        <AnimatePresence mode="wait">
          {view === 'home' ? (
            <motion.div
              key="home"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              {/* Filters */}
              <div className="flex items-center gap-2 mb-8 overflow-x-auto pb-2 scrollbar-hide">
                {[
                  { id: 'all', label: 'All Videos', icon: Sparkles },
                  { id: 'trending', label: 'Trending', icon: TrendingUp },
                  { id: 'recent', label: 'Recently Added', icon: Clock },
                ].map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setFilter(item.id as any)}
                    className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium transition-all whitespace-nowrap ${
                      filter === item.id 
                        ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/20' 
                        : 'bg-zinc-900 text-zinc-400 hover:bg-zinc-800 border border-white/5'
                    }`}
                  >
                    <item.icon className="h-4 w-4" />
                    {item.label}
                  </button>
                ))}
              </div>

              {/* Video Grid */}
              {loading ? (
                <div className="flex flex-col items-center justify-center py-20 gap-4">
                  <Loader2 className="h-10 w-10 text-emerald-500 animate-spin" />
                  <p className="text-zinc-500 font-medium">Loading Alisword content...</p>
                </div>
              ) : filteredVideos.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  <AnimatePresence mode="popLayout">
                    {filteredVideos.map((video) => (
                      <VideoCard 
                        key={video.id} 
                        video={video} 
                        onSelect={setSelectedVideo} 
                      />
                    ))}
                  </AnimatePresence>
                </div>
              ) : (
                <div className="text-center py-20 bg-zinc-900/50 rounded-3xl border border-dashed border-zinc-800">
                  <p className="text-zinc-500 text-lg">No videos found matching your criteria.</p>
                </div>
              )}
            </motion.div>
          ) : (
            <ProfileView 
              key="profile"
              user={user}
              isAdmin={isAdmin}
              videos={videos}
              onBack={() => setView('home')}
              onSelectVideo={setSelectedVideo}
              onUploadClick={() => setIsUploadOpen(true)}
            />
          )}
        </AnimatePresence>
      </main>

      <footer className="border-t border-white/5 py-12 px-6 bg-zinc-950">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex items-center gap-2">
            <Sword className="text-emerald-500 h-6 w-6" />
            <span className="text-xl font-display font-bold text-white">Alisword</span>
          </div>
          <p className="text-zinc-500 text-sm">
            © 2024 Alisword. All rights reserved. Built for creators.
          </p>
          <div className="flex gap-6 text-sm text-zinc-400">
            <a href="#" className="hover:text-white transition-colors">Privacy</a>
            <a href="#" className="hover:text-white transition-colors">Terms</a>
            <a href="#" className="hover:text-white transition-colors">Contact</a>
          </div>
        </div>
      </footer>

      <UploadModal 
        isOpen={isUploadOpen} 
        onClose={() => setIsUploadOpen(false)} 
        onSuccess={() => {
          setIsUploadOpen(false);
          toast.success('Feed updated!');
        }} 
      />
      
      <VideoPlayer 
        video={selectedVideo} 
        onClose={() => setSelectedVideo(null)} 
      />
    </div>
  );
}
