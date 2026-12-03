
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";

const UserContext = createContext(null);

export const UserProvider = ({ children }) => {
  const [profile, setProfile] = useState(() => {
    try {
      const savedProfile = localStorage.getItem("workflex_profile");
      return savedProfile ? JSON.parse(savedProfile) : null;
    } catch {
      return null;
    }
  });

  const updateProfile = useCallback((updates) => {
    setProfile((previous) => {
      const updatedProfile = {
        ...(previous || {}),
        ...(typeof updates === "function" ? updates(previous || {}) : updates),
      };

      try {
        localStorage.setItem(
          "workflex_profile",
          JSON.stringify(updatedProfile)
        );
      } catch (error) {
        console.error("Unable to save profile:", error);
      }

      return updatedProfile;
    });
  }, []);

  const clearProfile = useCallback(() => {
    setProfile(null);

    try {
      localStorage.removeItem("workflex_profile");
    } catch (error) {
      console.error("Unable to clear profile:", error);
    }
  }, []);

  const value = useMemo(
    () => ({
      profile,
      setProfile,
      updateProfile,
      clearProfile,
    }),
    [profile, updateProfile, clearProfile]
  );

  return (
    <UserContext.Provider value={value}>
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => {
  const context = useContext(UserContext);

  if (!context) {
    throw new Error("useUser must be used inside UserProvider.");
  }

  return context;
};

export default UserContext;
