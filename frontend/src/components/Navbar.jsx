import { Link, useLocation } from "react-router-dom";

function Navbar({ user, onLogout }) {
  const location = useLocation();

  const linkClass = (path) =>
    location.pathname === path
      ? "text-indigo-600 font-medium"
      : "text-slate-500 hover:text-slate-800";

  return (
    <nav className="bg-white border-b border-slate-200 shadow-sm">
      <div className="max-w-4xl mx-auto px-4 py-3 flex justify-between items-center">
        <div className="flex gap-6 items-center">
          <span className="font-bold text-lg text-indigo-600">💬 ChatApp</span>
          <Link to="/" className={linkClass("/")}>
            Chat
          </Link>
          <Link to="/users" className={linkClass("/users")}>
            {user.role === "admin" ? "Users" : "Profile"}
          </Link>
        </div>

        <div className="flex gap-3 items-center">
          <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center font-semibold">
            {user.name.charAt(0).toUpperCase()}
          </div>
          <div className="hidden sm:block leading-tight">
            <p className="text-sm font-medium">{user.name}</p>
            <p className="text-xs text-slate-400">{user.role}</p>
          </div>
          <button
            onClick={onLogout}
            className="ml-2 text-sm border border-slate-300 px-3 py-1.5 rounded-lg hover:bg-slate-50"
          >
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
