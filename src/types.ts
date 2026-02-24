export interface Video {
  id: string;
  title: string;
  description: string;
  videoUrl: string;
  thumbnailUrl: string;
  createdAt: any;
  likes: string[]; // Array of user IDs
  views: number;
  uploaderId: string;
  uploaderName?: string;
  uploaderPhoto?: string;
}

export interface UserProfile {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
}
