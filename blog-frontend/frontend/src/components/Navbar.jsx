import { Link, useNavigate, useLocation } from "react-router-dom";
import { useContext } from "react";
import { AuthCtx } from "../BlogApp";

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logoutUser } = useContext(AuthCtx);

  const logout = () => {
    logoutUser();
    navigate("/login");
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="navbar">
      <div className="container nav-inner">
        <Link to="/" className="nav-logo">
          Ink<span>.</span>
        </Link>

        <div className="nav-links">
          <Link to="/" className={`nav-link${isActive("/") ? " nav-link-active" : ""}`}>
            Explore
          </Link>

          {user && (
            <>
              <Link to="/create" className={`nav-link${isActive("/create") ? " nav-link-active" : ""}`}>
                Write
              </Link>
              <Link to="/myposts" className={`nav-link${isActive("/myposts") ? " nav-link-active" : ""}`}>
                My Posts
              </Link>
            </>
          )}

          {!user ? (
            <>
              <Link to="/login" className="btn btn-ghost btn-sm">
                Sign in
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm">
                Join free
              </Link>
            </>
          ) : (
            <>
              <span className="nav-user">👤 {user.name || user.email}</span>
              <button onClick={logout} className="btn btn-ghost btn-sm">
                Sign out
              </button>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
