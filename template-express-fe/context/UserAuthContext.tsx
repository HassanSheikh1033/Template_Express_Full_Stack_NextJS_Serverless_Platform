"use client";

import React, { createContext, useState, useEffect, ReactNode } from "react";

interface User {
  id: string;
  name: string;
  fullname: string;
  email: string;
  avatar: string;
  role: string;
}

interface UserAuthContextType {
  user: User | null;
  AuthLogin: (userData: User) => void;
  logout: () => void;
  refreshProfile: boolean;
  setRefreshProfile: (value: boolean) => void;
  userLoading: boolean;
}

const UserAuthContext = createContext<UserAuthContextType | undefined>(
  undefined
);

const UserAuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [refreshProfile, setRefreshProfile] = useState<boolean>(false);
  const [userLoading, setUserLoading] = useState<boolean>(true);

  useEffect(() => {
    setUserLoading(true);
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
    setUserLoading(false);
  }, [refreshProfile]);

  const AuthLogin = (userData: User) => {
    setUser(userData);
    localStorage.setItem("user", JSON.stringify(userData));
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("user");
  };

  return (
    <UserAuthContext.Provider
      value={{
        user,
        AuthLogin,
        logout,
        refreshProfile,
        setRefreshProfile,
        userLoading,
      }}
    >
      {children}
    </UserAuthContext.Provider>
  );
};

const useUserAuth = (): UserAuthContextType => {
  const context = React.useContext(UserAuthContext);
  if (!context) {
    throw new Error("useUserAuth must be used within a UserAuthProvider");
  }
  return context;
};

export { UserAuthProvider, useUserAuth };
