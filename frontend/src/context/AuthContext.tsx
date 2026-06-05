"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { useToast } from "./ToastContext";

// Simple Firebase SDK Config checks
const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

// Check if actual Firebase configuration is present
const isFirebaseConfigured = !!(
  firebaseConfig.apiKey &&
  firebaseConfig.authDomain &&
  firebaseConfig.projectId
);

export interface UserProfile {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
}

interface AuthContextType {
  user: UserProfile | null;
  loading: boolean;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  signUpWithEmail: (email: string, password: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  isMockMode: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const { showToast } = useToast();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [authInstance, setAuthInstance] = useState<any>(null);

  // Dynamic import of Firebase on mount if configured
  useEffect(() => {
    const initAuth = async () => {
      if (isFirebaseConfigured) {
        try {
          const { initializeApp, getApps } = await import("firebase/app");
          const { getAuth, onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, signInWithPopup, GoogleAuthProvider, signOut } = await import("firebase/auth");
          
          let app;
          if (getApps().length === 0) {
            app = initializeApp(firebaseConfig);
          } else {
            app = getApps()[0];
          }
          
          const auth = getAuth(app);
          setAuthInstance(auth);
          
          const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
            if (firebaseUser) {
              setUser({
                uid: firebaseUser.uid,
                email: firebaseUser.email,
                displayName: firebaseUser.displayName || "Aegis User",
                photoURL: firebaseUser.photoURL,
              });
            } else {
              setUser(null);
            }
            setLoading(false);
          });
          
          return () => unsubscribe();
        } catch (error) {
          console.error("Firebase init failed, switching to fallback auth:", error);
          setupMockAuth();
        }
      } else {
        setupMockAuth();
      }
    };

    const setupMockAuth = () => {
      if (typeof window !== "undefined") {
        const session = localStorage.getItem("aegis_mock_session");
        if (session) {
          try {
            setUser(JSON.parse(session));
          } catch (e) {
            localStorage.removeItem("aegis_mock_session");
          }
        }
      }
      setLoading(false);
    };

    initAuth();
  }, []);

  const signInWithEmail = async (email: string, password: string) => {
    setLoading(true);
    if (isFirebaseConfigured && authInstance) {
      try {
        const { signInWithEmailAndPassword } = await import("firebase/auth");
        await signInWithEmailAndPassword(authInstance, email, password);
        showToast("Welcome back!", "success");
      } catch (error: any) {
        setLoading(false);
        showToast(error.message || "Failed to log in", "error");
        throw error;
      }
    } else {
      // Mock Login — auto-register if user doesn't exist for seamless demo experience
      await new Promise((r) => setTimeout(r, 1000));
      const mockUsers = JSON.parse(localStorage.getItem("aegis_mock_users") || "[]");
      const foundUser = mockUsers.find((u: any) => u.email === email);
      
      if (foundUser && foundUser.password !== password) {
        // User exists but wrong password
        setLoading(false);
        const err = new Error("Incorrect password");
        showToast("Incorrect password. Please try again.", "error");
        throw err;
      }
      
      let loggedUser: UserProfile;
      
      if (foundUser) {
        // Existing user, correct password
        loggedUser = {
          uid: foundUser.uid,
          email: foundUser.email,
          displayName: foundUser.displayName || "Local User",
          photoURL: null,
        };
        showToast("Welcome back! (Demo Mode)", "success");
      } else {
        // Auto-register new user for seamless demo
        const newMockUser = {
          uid: Math.random().toString(36).substring(2, 11),
          email,
          password,
          displayName: email.split("@")[0],
        };
        mockUsers.push(newMockUser);
        localStorage.setItem("aegis_mock_users", JSON.stringify(mockUsers));
        loggedUser = {
          uid: newMockUser.uid,
          email: newMockUser.email,
          displayName: newMockUser.displayName,
          photoURL: null,
        };
        showToast("Account created & logged in! (Demo Mode)", "success");
      }
      
      localStorage.setItem("aegis_mock_session", JSON.stringify(loggedUser));
      setUser(loggedUser);
      setLoading(false);
    }
  };

  const signUpWithEmail = async (email: string, password: string) => {
    setLoading(true);
    if (isFirebaseConfigured && authInstance) {
      try {
        const { createUserWithEmailAndPassword, updateProfile } = await import("firebase/auth");
        const cred = await createUserWithEmailAndPassword(authInstance, email, password);
        await updateProfile(cred.user, { displayName: "Aegis User" });
        setUser({
          uid: cred.user.uid,
          email: cred.user.email,
          displayName: "Aegis User",
          photoURL: null,
        });
        showToast("Account created successfully!", "success");
      } catch (error: any) {
        setLoading(false);
        showToast(error.message || "Failed to register", "error");
        throw error;
      }
    } else {
      // Mock Register
      await new Promise((r) => setTimeout(r, 1000));
      const mockUsers = JSON.parse(localStorage.getItem("aegis_mock_users") || "[]");
      const userExists = mockUsers.some((u: any) => u.email === email);
      
      if (userExists) {
        setLoading(false);
        const err = new Error("User already exists");
        showToast("Email already registered", "error");
        throw err;
      }
      
      const newMockUser = {
        uid: Math.random().toString(36).substring(2, 11),
        email,
        password,
        displayName: email.split("@")[0],
      };
      
      mockUsers.push(newMockUser);
      localStorage.setItem("aegis_mock_users", JSON.stringify(mockUsers));
      
      const loggedUser: UserProfile = {
        uid: newMockUser.uid,
        email: newMockUser.email,
        displayName: newMockUser.displayName,
        photoURL: null,
      };
      localStorage.setItem("aegis_mock_session", JSON.stringify(loggedUser));
      setUser(loggedUser);
      setLoading(false);
      showToast("Account registered (Demo Mode)", "success");
    }
  };

  const signInWithGoogle = async () => {
    setLoading(true);
    if (isFirebaseConfigured && authInstance) {
      try {
        const { signInWithPopup, GoogleAuthProvider } = await import("firebase/auth");
        const provider = new GoogleAuthProvider();
        await signInWithPopup(authInstance, provider);
        showToast("Logged in with Google!", "success");
      } catch (error: any) {
        setLoading(false);
        showToast(error.message || "Google authentication failed", "error");
        throw error;
      }
    } else {
      // Mock Google Login
      await new Promise((r) => setTimeout(r, 1200));
      const randomId = Math.floor(Math.random() * 1000);
      const googleUser: UserProfile = {
        uid: `google_mock_${randomId}`,
        email: `hackathon-guest-${randomId}@gmail.com`,
        displayName: `Guest Tester #${randomId}`,
        photoURL: `https://api.dicebear.com/7.x/pixel-art/svg?seed=${randomId}`,
      };
      localStorage.setItem("aegis_mock_session", JSON.stringify(googleUser));
      setUser(googleUser);
      setLoading(false);
      showToast("Logged in with Google (Demo Mode)", "success");
    }
  };

  const logout = async () => {
    setLoading(true);
    if (isFirebaseConfigured && authInstance) {
      try {
        const { signOut } = await import("firebase/auth");
        await signOut(authInstance);
        showToast("Signed out successfully", "info");
      } catch (error: any) {
        setLoading(false);
        showToast("Sign out failed", "error");
        throw error;
      }
    } else {
      localStorage.removeItem("aegis_mock_session");
      setUser(null);
      showToast("Signed out of demo session", "info");
    }
    setLoading(false);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        signInWithEmail,
        signUpWithEmail,
        signInWithGoogle,
        logout,
        isMockMode: !isFirebaseConfigured,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
