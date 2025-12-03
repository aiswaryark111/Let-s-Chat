import { createContext, useState, useEffect, useContext } from "react";
import axios from "axios";

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const userInfo = JSON.parse(localStorage.getItem("userInfo"));
    if (userInfo) {
      setUser(userInfo);
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    const { data } = await axios.post(
      `${import.meta.env.VITE_API_URL}/api/auth/login`,
      {
        email,
        password,
      }
    );
    localStorage.setItem("userInfo", JSON.stringify(data));
    setUser(data);
  };

  const register = async (username, email, password) => {
    const { data } = await axios.post(
      `${import.meta.env.VITE_API_URL}/api/auth/register`,
      {
        username,
        email,
        password,
      }
    );
    localStorage.setItem("userInfo", JSON.stringify(data));
    setUser(data);
  };

  const logout = async () => {
    localStorage.removeItem("userInfo");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};
