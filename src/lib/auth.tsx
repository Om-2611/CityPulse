
'use client';

import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { useRouter } from 'next/navigation';

interface User {
  name: string;
  email: string;
}

interface StoredUser extends User {
    password?: string;
}

interface AuthContextType {
  user: User | null;
  signup: (userData: StoredUser) => Promise<{ success: boolean; messageKey: string }>;
  login: (credentials: Omit<StoredUser, 'name'>) => Promise<{ success: boolean; messageKey: string }>;
  logout: () => void;
  updateUser: (userData: Partial<User>) => void;
  signInWithGoogle: () => Promise<{ success: boolean; messageKey: string }>;
  signInWithFacebook: () => Promise<{ success: boolean; messageKey: string }>;
  signInWithTwitter: () => Promise<{ success: boolean; messageKey: string }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const USERS_DB_KEY = 'citysense_users';
const CURRENT_USER_KEY = 'citysense_currentUser';

const getUsersFromStorage = (): StoredUser[] => {
    try {
        const users = typeof window !== 'undefined' ? localStorage.getItem(USERS_DB_KEY) : null;
        return users ? JSON.parse(users) : [];
    } catch (e) {
        return [];
    }
}

const saveUsersToStorage = (users: StoredUser[]) => {
    localStorage.setItem(USERS_DB_KEY, JSON.stringify(users));
}

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const router = useRouter();

  useEffect(() => {
    try {
        const storedUser = localStorage.getItem(CURRENT_USER_KEY);
        if (storedUser && storedUser !== 'undefined') {
          setUser(JSON.parse(storedUser));
        }
    } catch (error) {
        console.error("Failed to parse user from localStorage", error);
        localStorage.removeItem(CURRENT_USER_KEY);
    }
  }, []);

  const signup = async (userData: StoredUser): Promise<{ success: boolean; messageKey: string }> => {
    const users = getUsersFromStorage();
    const existingUser = users.find(u => u.email === userData.email);

    if (existingUser) {
        return { success: false, messageKey: 'auth.emailExists' };
    }

    const newUser = { name: userData.name, email: userData.email, password: userData.password };
    users.push(newUser);
    saveUsersToStorage(users);
    
    const userToStore = { name: newUser.name, email: newUser.email };
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(userToStore));
    setUser(userToStore);
    router.push('/profile');
    return { success: true, messageKey: 'auth.signupSuccess' };
  };

  const login = async (credentials: Omit<StoredUser, 'name'>): Promise<{ success: boolean; messageKey: string }> => {
    const users = getUsersFromStorage();
    const foundUser = users.find(u => u.email === credentials.email);

    if (!foundUser) {
        return { success: false, messageKey: 'auth.userNotFound' };
    }
    
    if (foundUser.password !== credentials.password) {
        return { success: false, messageKey: 'auth.incorrectPassword' };
    }
    
    const userToStore = { name: foundUser.name, email: foundUser.email };
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(userToStore));
    setUser(userToStore);
    router.push('/profile');
    return { success: true, messageKey: 'auth.loginSuccess' };
  };

  const signInWithProvider = async (provider: 'Google' | 'Facebook' | 'Twitter'): Promise<{ success: boolean; messageKey: string }> => {
    const mockUser: User = {
        name: `Alex ${provider}`,
        email: `alex.${provider.toLowerCase()}@example.com`,
    };

    // For social sign-ins, we can create a "dummy" entry in our user database
    // if one doesn't exist, to make the experience consistent.
    const users = getUsersFromStorage();
    const existingUser = users.find(u => u.email === mockUser.email);
    if (!existingUser) {
        users.push({ ...mockUser, password: 'social_login_mock_password' });
        saveUsersToStorage(users);
    }
    
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(mockUser));
    setUser(mockUser);
    router.push('/profile');
    return { success: true, messageKey: 'auth.loginSuccess' };
  };

  const signInWithGoogle = () => signInWithProvider('Google');
  const signInWithFacebook = () => signInWithProvider('Facebook');
  const signInWithTwitter = () => signInWithProvider('Twitter');

  const logout = () => {
    localStorage.removeItem(CURRENT_USER_KEY);
    setUser(null);
    router.push('/auth');
  };

  const updateUser = (userData: Partial<User>) => {
    if (user) {
      const updatedUser = { ...user, ...userData };
      const users = getUsersFromStorage();
      const userIndex = users.findIndex(u => u.email === user.email);
      
      if (userIndex > -1) {
          const originalPassword = users[userIndex].password;
          users[userIndex] = { ...updatedUser, password: originalPassword };
          saveUsersToStorage(users);
      }

      localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(updatedUser));
      setUser(updatedUser);
    }
  };

  return (
    <AuthContext.Provider value={{ user, signup, login, logout, updateUser, signInWithGoogle, signInWithFacebook, signInWithTwitter }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
