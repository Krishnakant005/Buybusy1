import React, { createContext, useContext, useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth,db } from "../firebaseinit";


const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [loadingAuth, setLoadingAuth] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        setCurrentUser(null);
        setLoadingAuth(false);
        return;
      }
      try {
        // fetch user profile (name, email) from /users/{uid}
        const docRef = doc(db, "users", user.uid);
        const snap = await getDoc(docRef);
        if (snap.exists()) {
          setCurrentUser({ uid: user.uid, ...snap.data() });
        } else {
          // fallback: basic auth info
          setCurrentUser({ uid: user.uid, email: user.email });
        }
      } catch (err) {
        console.error("AuthContext user fetch error:", err);
        setCurrentUser({ uid: user.uid, email: user.email });
      } finally {
        setLoadingAuth(false);
      }
    });

    return () => unsubscribe();
  }, []);

  return (
    <AuthContext.Provider value={{ currentUser }}>
      {!loadingAuth && children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
