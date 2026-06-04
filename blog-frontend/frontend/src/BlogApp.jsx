import {
  createContext,
  useContext,
  useState,
  useEffect,
} from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { jwtDecode } from "jwt-decode";

import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import CreateBlog from "./pages/CreateBlog";
import BlogDetails from "./pages/BlogDetails";
import MyPosts from "./pages/MyPosts";
import ProtectedRoute from "./components/ProtectedRoute";

/* ========================= CONTEXTS ========================= */

export const AuthCtx = createContext();
export const ToastCtx = createContext();
export const DarkCtx = createContext();

/* ========================= AUTH ========================= */

function AuthProvider({ children }) {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return;
    try {
      const decoded = jwtDecode(token);
      if (decoded?.exp * 1000 > Date.now()) {
        setUser(decoded);
      } else {
        localStorage.removeItem("token");
      }
    } catch {
      localStorage.removeItem("token");
    }
  }, []);

  const loginUser = (token) => {
    localStorage.setItem("token", token);
    try {
      const decoded = jwtDecode(token);
      setUser(decoded);
    } catch {}
  };

  const logoutUser = () => {
    localStorage.removeItem("token");
    setUser(null);
  };

  return (
    <AuthCtx.Provider value={{ user, loginUser, logoutUser }}>
      {children}
    </AuthCtx.Provider>
  );
}

export const useAuth = () => useContext(AuthCtx);

/* ========================= TOAST ========================= */

function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const add = (msg, type = "success") => {
    const id = Date.now();
    setToasts((p) => [...p, { id, msg, type }]);
    setTimeout(() => {
      setToasts((p) => p.filter((t) => t.id !== id));
    }, 3500);
  };

  return (
    <ToastCtx.Provider value={add}>
      {children}
      <div className="toast-stack">
        {toasts.map((t) => (
          <div key={t.id} className={`toast toast-${t.type}`}>
            {t.msg}
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}

export const useToast = () => useContext(ToastCtx);

/* ========================= DARK MODE ========================= */

function DarkProvider({ children }) {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", dark ? "dark" : "light");
  }, [dark]);
  return (
    <DarkCtx.Provider value={{ dark, toggle: () => setDark((d) => !d) }}>
      {children}
    </DarkCtx.Provider>
  );
}

/* ========================= APP ROUTER ========================= */

export default function BlogApp() {
  return (
    <DarkProvider>
      <AuthProvider>
        <ToastProvider>
          <BrowserRouter>
            <Navbar />
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route
                path="/create"
                element={
                  <ProtectedRoute>
                    <CreateBlog />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/myposts"
                element={
                  <ProtectedRoute>
                    <MyPosts />
                  </ProtectedRoute>
                }
              />
              <Route path="/blog/:id" element={<BlogDetails />} />
            </Routes>
          </BrowserRouter>
        </ToastProvider>
      </AuthProvider>
    </DarkProvider>
  );
}
