
import { createContext, useContext, useState } from "react";

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem("workflex_user");

      return savedUser ? JSON.parse(savedUser) : null;
    } catch (error) {
      console.error("Unable to load saved user:", error);
      return null;
    }
  });

  const login = (user, token) => {
  if (!user) {
    console.error("Login failed: user information is missing.");
    return;
  }

  if (token) {
    localStorage.setItem("workflex_token", token);
  }

  localStorage.setItem("workflex_user", JSON.stringify(user));
  localStorage.setItem("workflex_current_user", JSON.stringify(user));
  localStorage.setItem("workflex_logged_in", "true");

  setCurrentUser(user);
};

  const logout = () => {
    localStorage.removeItem("workflex_user");
    localStorage.removeItem("workflex_current_user");
    localStorage.removeItem("workflex_logged_in");
    localStorage.removeItem("workflex_token");

    setCurrentUser(null);
  };

  const value = {
    currentUser,
    user: currentUser,
    setCurrentUser,
    login,
    logout,
    isAuthenticated: currentUser !== null,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
