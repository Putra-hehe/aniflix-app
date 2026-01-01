import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from 'react';
import { User } from '../types';
// Import Firebase auth and providers
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  GoogleAuthProvider,
  FacebookAuthProvider,
  signInWithPopup,
  updateProfile,
  onAuthStateChanged,
  User as FirebaseUser,
} from 'firebase/auth';
import { auth } from '../firebase';

/**
 * Type definition for the authentication context. It exposes the current
 * authenticated user, a loading flag, and helper functions for login,
 * registration, third‑party login, and logout. These functions wrap
 * Firebase Authentication methods and populate the custom `role` field
 * based on custom claims returned in the user's ID token.
 */
interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  handleLogin: (email: string, password: string) => Promise<void>;
  handleRegister: (
    email: string,
    password: string,
    displayName?: string
  ) => Promise<void>;
  handleGoogleLogin: () => Promise<void>;
  handleFacebookLogin: () => Promise<void>;
  handleLogout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

/**
 * Extract application user from Firebase user. This helper reads the
 * custom claims (if any) on the ID token to determine if the user is an
 * admin. The returned object conforms to the local `User` interface.
 */
const mapFirebaseUserToUser = async (firebaseUser: FirebaseUser): Promise<User> => {
  const tokenResult = await firebaseUser.getIdTokenResult();
  const isAdmin = Boolean(tokenResult.claims.admin);
  return {
    uid: firebaseUser.uid,
    email: firebaseUser.email ?? '',
    displayName: firebaseUser.displayName ?? undefined,
    photoURL: firebaseUser.photoURL ?? undefined,
    role: isAdmin ? 'admin' : 'user',
  };
};

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Listen for Firebase Auth state changes. This runs once on mount and
  // whenever the authentication state changes (login/logout). When a
  // Firebase user is present, map it to our local User object and set
  // role based on custom claims. Otherwise set user to null.
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        try {
          const mappedUser = await mapFirebaseUserToUser(firebaseUser);
          setUser(mappedUser);
        } catch (err) {
          console.error('Error mapping Firebase user:', err);
          setUser(null);
        }
      } else {
        setUser(null);
      }
      setIsLoading(false);
    });
    return () => unsubscribe();
  }, []);

  /**
   * Register a new user using email and password. Optionally sets the
   * display name. After registration, fetch the latest ID token to
   * determine role (admin/user).
   */
  const handleRegister = async (
    email: string,
    password: string,
    displayName?: string
  ) => {
    setIsLoading(true);
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      const firebaseUser = cred.user;
      if (displayName) {
        // Update profile with display name; ignore errors if unsupported
        await updateProfile(firebaseUser, { displayName });
      }
      const mappedUser = await mapFirebaseUserToUser(firebaseUser);
      setUser(mappedUser);
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Login existing user via email and password. Reads custom claims to
   * determine role.
   */
  const handleLogin = async (email: string, password: string) => {
    setIsLoading(true);
    try {
      const cred = await signInWithEmailAndPassword(auth, email, password);
      const mappedUser = await mapFirebaseUserToUser(cred.user);
      setUser(mappedUser);
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Login via Google provider. Uses popup sign‑in and extracts role
   * information from the returned ID token. Requires Google sign‑in
   * method to be enabled in Firebase Authentication settings.
   */
  const handleGoogleLogin = async () => {
    setIsLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      const mappedUser = await mapFirebaseUserToUser(result.user);
      setUser(mappedUser);
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Login via Facebook provider. Requires Facebook sign‑in method to be
   * configured in Firebase Authentication. The role is derived from
   * custom claims on the ID token.
   */
  const handleFacebookLogin = async () => {
    setIsLoading(true);
    try {
      const provider = new FacebookAuthProvider();
      const result = await signInWithPopup(auth, provider);
      const mappedUser = await mapFirebaseUserToUser(result.user);
      setUser(mappedUser);
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Logout the current user. Clears user state after successful sign out.
   */
  const handleLogout = async () => {
    setIsLoading(true);
    try {
      await signOut(auth);
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        handleLogin,
        handleRegister,
        handleGoogleLogin,
        handleFacebookLogin,
        handleLogout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};