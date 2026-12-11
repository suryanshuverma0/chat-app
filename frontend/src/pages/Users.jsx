import { useEffect, useState } from "react";
import api from "../api";

function Users({ user, onUserUpdate, onLogout }) {
  const isAdmin = user.role === "admin";

  // Profile form
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [password, setPassword] = useState("");
  const [profileMsg, setProfileMsg] = useState("");

  // Admin: user list and new user form
  const [users, setUsers] = useState([]);
  const [newUser, setNewUser] = useState({ name: "", email: "", password: "", role: "user" });
  const [adminMsg, setAdminMsg] = useState("");

  const loadUsers = async () => {
    try {
      const res = await api.get("/users");
      setUsers(res.data);
    } catch (err) {
      setAdminMsg(err.response?.data?.message || "Could not load users");
    }
  };

  useEffect(() => {
    if (isAdmin) loadUsers();
  }, []);

  // Update own profile
  const updateProfile = async (e) => {
    e.preventDefault();
    setProfileMsg("");

    try {
      const body = { name, email };
      if (password) body.password = password;

      const res = await api.put(`/users/${user._id}`, body);
      onUserUpdate(res.data);
      setPassword("");
      setProfileMsg("Profile updated");
      if (isAdmin) loadUsers();
    } catch (err) {
      setProfileMsg(err.response?.data?.message || "Update failed");
    }
  };

  // Delete own account
  const deleteMyAccount = async () => {
    if (!window.confirm("Are you sure you want to delete your account?")) return;

    try {
      await api.delete(`/users/${user._id}`);
      onLogout();
    } catch (err) {
      setProfileMsg(err.response?.data?.message || "Delete failed");
    }
  };

  // Admin: create a user
  const createUser = async (e) => {
    e.preventDefault();
    setAdminMsg("");

    try {
      await api.post("/users", newUser);
      setNewUser({ name: "", email: "", password: "", role: "user" });
      setAdminMsg("User created");
      loadUsers();
    } catch (err) {
      setAdminMsg(err.response?.data?.message || "Create failed");
    }
  };

  // Admin: change role
  const changeRole = async (id, role) => {
    try {
      await api.put(`/users/${id}`, { role });
      loadUsers();
    } catch (err) {
      setAdminMsg(err.response?.data?.message || "Update failed");
    }
  };

  // Admin: delete a user
  const deleteUser = async (id) => {
    if (!window.confirm("Delete this user?")) return;

    try {
      await api.delete(`/users/${id}`);
      if (id === user._id) {
        onLogout();
        return;
      }
      loadUsers();
    } catch (err) {
      setAdminMsg(err.response?.data?.message || "Delete failed");
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-4 space-y-6">
      {/* My profile */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
        <h2 className="text-lg font-semibold mb-4">👤 My Profile</h2>
        {profileMsg && <p className="mb-3 text-sm text-indigo-700 bg-indigo-50 p-2 rounded-lg">{profileMsg}</p>}

        <form onSubmit={updateProfile} className="grid gap-3 sm:grid-cols-3">
          <div>
            <label className="block text-sm font-medium mb-1">Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Name"
              className="w-full border border-slate-300 p-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-400"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email"
              className="w-full border border-slate-300 p-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-400"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">New password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Leave empty to keep"
              className="w-full border border-slate-300 p-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-400"
            />
          </div>
          <div className="sm:col-span-3 flex gap-2">
            <button type="submit" className="bg-indigo-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-indigo-700">
              Save
            </button>
            <button
              type="button"
              onClick={deleteMyAccount}
              className="border border-red-300 text-red-600 px-4 py-2 rounded-lg hover:bg-red-50"
            >
              Delete My Account
            </button>
          </div>
        </form>
      </div>

      {/* Admin section */}
      {isAdmin && (
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <h2 className="text-lg font-semibold mb-4">👥 All Users <span className="text-xs font-normal text-slate-400">(admin)</span></h2>
          {adminMsg && <p className="mb-3 text-sm text-indigo-700 bg-indigo-50 p-2 rounded-lg">{adminMsg}</p>}

          <form onSubmit={createUser} className="grid gap-3 sm:grid-cols-5 mb-6">
            <input
              type="text"
              placeholder="Name"
              value={newUser.name}
              onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
              className="border border-slate-300 p-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-400"
              required
            />
            <input
              type="email"
              placeholder="Email"
              value={newUser.email}
              onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
              className="border border-slate-300 p-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-400"
              required
            />
            <input
              type="password"
              placeholder="Password"
              value={newUser.password}
              onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
              className="border border-slate-300 p-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-400"
              required
            />
            <select
              value={newUser.role}
              onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
              className="border border-slate-300 p-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-400"
            >
              <option value="user">user</option>
              <option value="admin">admin</option>
            </select>
            <button type="submit" className="bg-emerald-600 text-white rounded-lg font-medium py-2 hover:bg-emerald-700">
              Add User
            </button>
          </form>

          <div className="overflow-x-auto rounded-lg border border-slate-200">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500 uppercase text-xs">
              <tr>
                <th className="p-3">Name</th>
                <th className="p-3">Email</th>
                <th className="p-3">Role</th>
                <th className="p-3">Action</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id} className="border-t border-slate-200 hover:bg-slate-50">
                  <td className="p-3">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-xs font-semibold">
                        {u.name.charAt(0).toUpperCase()}
                      </div>
                      {u.name}
                    </div>
                  </td>
                  <td className="p-3 text-slate-500">{u.email}</td>
                  <td className="p-3">
                    <select
                      value={u.role}
                      onChange={(e) => changeRole(u._id, e.target.value)}
                      disabled={u._id === user._id}
                      title={u._id === user._id ? "You cannot change your own role" : ""}
                      className="border border-slate-300 p-1 rounded-lg disabled:bg-slate-100 disabled:text-slate-400"
                    >
                      <option value="user">user</option>
                      <option value="admin">admin</option>
                    </select>
                  </td>
                  <td className="p-3">
                    <button
                      onClick={() => deleteUser(u._id)}
                      className="text-red-600 border border-red-300 px-3 py-1 rounded-lg hover:bg-red-50"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        </div>
      )}
    </div>
  );
}

export default Users;
