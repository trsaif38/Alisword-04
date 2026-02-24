import React, { useState } from 'react';
import { LogIn, Plus, Sword, User, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { auth } from '../lib/firebase';
import { signInWithPopup, GoogleAuthProvider, User as FirebaseUser } from 'firebase/auth';
import toast from 'react-hot-toast';

interface NavbarProps {
  user: FirebaseUser | null;
  isAdmin: boolean;
  onUploadClick: () => void;
  onProfileClick: () => void;
  onHomeClick: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ user, isAdmin, onUploadClick, onProfileClick, onHomeClick }) => {

  const handleLogin = async () => {
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
      toast.success('Signed in successfully!');
    } catch (error: any) {
      console.error("Firebase Auth Error:", error);
      const errorMessage = error.code === 'auth/configuration-not-found'
        ? 'Authentication is not enabled! Please go to: https://console.firebase.google.com/project/alisword-ed0ee/authentication and click "Get Started".'
        : error.code === 'auth/unauthorized-domain' 
        ? `🚨 DOMAIN NOT AUTHORIZED! 🚨\n\n1. Copy this: ${window.location.hostname}\n2. Go to Firebase Console > Authentication > Settings > Authorized domains\n3. Click "Add domain" and paste it there.`
        : `Error: ${error.message}`;
      toast.error(errorMessage, { 
        duration: 20000,
        style: {
          border: '2px solid #ef4444',
          padding: '16px',
          color: '#ef4444',
          background: '#18181b',
        }
      });
    }
  };

  return (
    <nav className="sticky top-0 z-40 w-full glass border-b border-white/5 px-6 py-4">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <div className="flex items-center gap-2 cursor-pointer group" onClick={onHomeClick}>
          <div className="h-10 w-10 bg-emerald-500 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-500/20 group-hover:scale-110 transition-transform">
            <Sword className="text-white h-6 w-6" />
          </div>
          <span className="text-2xl font-display font-bold tracking-tight text-white">
            Alisword
          </span>
        </div>

        <div className="flex items-center gap-4">
          {user ? (
            <>
              {isAdmin && (
                <button
                  onClick={onUploadClick}
                  className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-2 rounded-xl font-medium transition-all shadow-lg shadow-emerald-500/10"
                >
                  <Plus className="h-4 w-4" />
                  <span className="hidden sm:inline">Upload</span>
                </button>
              )}
              
              <div className="flex items-center gap-3 pl-4 border-l border-white/10">
                <div 
                  className="text-right hidden sm:block cursor-pointer hover:opacity-80 transition-opacity"
                  onClick={onProfileClick}
                >
                  <p className="text-sm font-medium text-white">{user.displayName}</p>
                  <p className="text-xs text-zinc-500">{isAdmin ? 'Administrator' : 'Viewer'}</p>
                </div>
                {user.photoURL ? (
                  <img 
                    src={user.photoURL} 
                    alt="" 
                    className="h-9 w-9 rounded-full border border-white/10 cursor-pointer hover:scale-110 transition-transform" 
                    onClick={onProfileClick}
                  />
                ) : (
                  <div 
                    className="h-9 w-9 rounded-full bg-zinc-800 flex items-center justify-center border border-white/10 cursor-pointer hover:scale-110 transition-transform"
                    onClick={onProfileClick}
                  >
                    <User className="h-5 w-5 text-zinc-400" />
                  </div>
                )}
              </div>
            </>
          ) : (
            <button
              onClick={handleLogin}
              className="flex items-center gap-2 bg-white text-black px-5 py-2.5 rounded-xl font-semibold hover:bg-zinc-200 transition-all"
            >
              <LogIn className="h-4 w-4" />
              Sign In
            </button>
          )}
        </div>
      </div>
    </nav>
  );
};
