
import React, { createContext, useState, useEffect } from 'react';
import { onAuthStateChanged, setPersistence, browserLocalPersistence, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { auth } from '@/firebase/config';
import * as api from '@/firebase/api';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let unsubscribe;
    setPersistence(auth, browserLocalPersistence)
      .then(() => {
        unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
          if (firebaseUser) {
            const profile = await api.getUserProfile(firebaseUser.uid);
            if (profile) {
              setUser({ ...firebaseUser, ...profile });
            } else {
              setUser(firebaseUser);
            }
          } else {
            setUser(null);
          }
          setLoading(false);
        });
      })
      .catch((error) => {
        console.error("Error setting authentication persistence:", error);
        setLoading(false);
      });

    return () => {
      if (unsubscribe) {
        unsubscribe();
      }
    };
  }, []);

  // Login function
  const login = async (email, password) => {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const profile = await api.getUserProfile(userCredential.user.uid);
    if (profile) {
      setUser({ ...userCredential.user, ...profile });
    } else {
      setUser(userCredential.user);
    }
  };

  // Logout function
  const logout = async () => {
    await signOut(auth);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
