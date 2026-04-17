// src/context/AuthContext.js
import { createContext, useState, useEffect, useCallback, useContext } from "react";
// import { useNavigate } from "react-router-dom";

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userInfo, setUserInfo] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Initialize auth state from localStorage
  useEffect(() => {
    try {
      const token = localStorage.getItem("loggedIn");
      const userId = localStorage.getItem("userID");
      
      if (token === "true" && userId) {
        setIsLoggedIn(true);
        setUserInfo({
          userId,
          // Add other user info if needed
        });
      }
    } catch (error) {
      console.error("Error loading auth state:", error);
      // Clear potentially corrupted data
      localStorage.removeItem("loggedIn");
      localStorage.removeItem("userID");
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Login function
  const login = useCallback((userData) => {
    try {
      if (!userData || !userData.userId) {
        throw new Error("Invalid user data");
      }

      localStorage.setItem("loggedIn", "true");
      localStorage.setItem("userID", userData.userId);
      
      setIsLoggedIn(true);
      setUserInfo(userData);
      
      return true;
    } catch (error) {
      console.error("Login error:", error);
      return false;
    }
  }, []);

  // Logout function
  const logout = useCallback(() => {
    try {
      // Clear all auth-related data
      localStorage.removeItem("loggedIn");
      localStorage.removeItem("userID");
      localStorage.removeItem("userType");
      
      setIsLoggedIn(false);
      setUserInfo(null);
      
      // Redirect to login page
      window.location.href = '/dangnhap';
      
      return true;
    } catch (error) {
      console.error("Logout error:", error);
      return false;
    }
  }, []);

  // Check if user is authenticated
  const checkAuth = useCallback(() => {
    const token = localStorage.getItem("loggedIn");
    const userId = localStorage.getItem("userID");
    return token === "true" && !!userId;
  }, []);

  // Update user info
  const updateUserInfo = useCallback((newUserInfo) => {
    setUserInfo(prev => ({
      ...prev,
      ...newUserInfo
    }));
  }, []);

  const value = {
    isLoggedIn,
    userInfo,
    isLoading,
    login,
    logout,
    checkAuth,
    updateUserInfo
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

// Custom hook for using auth context
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};