
'use client';

import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { initializeApp, getApps, type FirebaseApp } from 'firebase/app';
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile,
  GoogleAuthProvider,
  FacebookAuthProvider,
  TwitterAuthProvider,
  signInWithPopup,
  type User as FirebaseUser
} from 'firebase/auth';

// --- Firebase Configuration ---
const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

// Initialize Firebase
let firebaseApp: FirebaseApp;
if (!getApps().length) {
  firebaseApp = initializeApp(firebaseConfig);
} else {
  firebaseApp = getApps()[0];
}
const auth = getAuth(firebaseApp);

// --- Types and Context ---
interface User {
  name: string | null;
  email: string | null;
  uid: string;
}

interface AuthCredentials {
    name?: string;
    email: string;
    password?: string;
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  signup: (credentials: AuthCredentials) => Promise<{ success: boolean; messageKey: string }>;
  login: (credentials: Omit<AuthCredentials, 'name'>) => Promise<{ success: boolean; messageKey: string }>;
  logout: () => void;
  updateUser: (userData: Partial<User>) => Promise<{ success: boolean; messageKey: string }>;
  signInWithGoogle: () => Promise<{ success: boolean; messageKey: string }>;
  signInWithFacebook: () => Promise<{ success: boolean; messageKey: string }>;
  signInWithTwitter: () => Promise<{ success: boolean; messageKey: string }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// --- Helper Functions ---
const formatAuthError = (errorCode: string): string => {
    switch (errorCode) {
        case 'auth/email-already-in-use':
            return 'auth.emailExists';
        case 'auth/user-not-found':
        case 'auth/invalid-credential':
            return 'auth.userNotFound';
        case 'auth/wrong-password':
            return 'auth.incorrectPassword';
        case 'auth/weak-password':
            return 'auth.weakPassword';
        case 'auth/popup-closed-by-user':
        case 'auth/cancelled-popup-request':
            return 'auth.popupClosed';
        default:
            console.error("Firebase Auth Error:", errorCode);
            return 'auth.genericError';
    }
};

const mapFirebaseUser = (firebaseUser: FirebaseUser): User => {
    return {
        uid: firebaseUser.uid,
        email: firebaseUser.email,
        name: firebaseUser.displayName,
    };
};

// --- AuthProvider Component ---
export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser) {
        setUser(mapFirebaseUser(firebaseUser));
      } else {
        setUser(null);
      }
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const signup = async ({ name, email, password }: AuthCredentials): Promise<{ success: boolean; messageKey: string }> => {
    if (!password || !name) return { success: false, messageKey: 'auth.missingFields' };
    setIsLoading(true);
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(userCredential.user, { displayName: name });
      const updatedUser = { ...mapFirebaseUser(userCredential.user), name }; // Ensure name is set immediately
      setUser(updatedUser);
      router.push('/profile');
      return { success: true, messageKey: 'auth.signupSuccess' };
    } catch (error: any) {
      return { success: false, messageKey: formatAuthError(error.code) };
    } finally {
      setIsLoading(false);
    }
  };

  const login = async ({ email, password }: Omit<AuthCredentials, 'name'>): Promise<{ success: boolean; messageKey: string }> => {
     if (!password) return { success: false, messageKey: 'auth.missingFields' };
     setIsLoading(true);
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      setUser(mapFirebaseUser(userCredential.user));
      router.push('/profile');
      return { success: true, messageKey: 'auth.loginSuccess' };
    } catch (error: any) {
      return { success: false, messageKey: formatAuthError(error.code) };
    } finally {
      setIsLoading(false);
    }
  };

  const signInWithProvider = async (provider: GoogleAuthProvider | FacebookAuthProvider | TwitterAuthProvider): Promise<{ success: boolean; messageKey: string }> => {
    setIsLoading(true);
    try {
      const result = await signInWithPopup(auth, provider);
      setUser(mapFirebaseUser(result.user));
      router.push('/profile');
      return { success: true, messageKey: 'auth.loginSuccess' };
    } catch (error: any) {
      return { success: false, messageKey: formatAuthError(error.code) };
    } finally {
        setIsLoading(false);
    }
  };

  const signInWithGoogle = () => signInWithProvider(new GoogleAuthProvider());
  const signInWithFacebook = () => signInWithProvider(new FacebookAuthProvider());
  const signInWithTwitter = () => signInWithProvider(new TwitterAuthProvider());

  const logout = async () => {
    setIsLoading(true);
    try {
      await signOut(auth);
      router.push('/auth');
    } catch (error) {
      console.error('Error signing out:', error);
    } finally {
        setUser(null);
        setIsLoading(false);
    }
  };

  const updateUser = async (userData: Partial<User>): Promise<{ success: boolean; messageKey: string }> => {
    const currentUser = auth.currentUser;
    if (currentUser) {
      try {
        await updateProfile(currentUser, { displayName: userData.name });
        // Manually update local state to reflect change immediately
        setUser(prevUser => prevUser ? { ...prevUser, name: userData.name || prevUser.name } : null);
        return { success: true, messageKey: 'profileUpdatedDesc' };
      } catch (error: any) {
        return { success: false, messageKey: formatAuthError(error.code) };
      }
    }
    return { success: false, messageKey: 'auth.notAuthenticated' };
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, signup, login, logout, updateUser, signInWithGoogle, signInWithFacebook, signInWithTwitter }}>
      {children}
    </AuthContext.Provider>
  );
};

// --- useAuth Hook ---
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
