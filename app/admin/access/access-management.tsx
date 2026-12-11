"use client";

import { useEffect, useState } from "react";

type Role = { id: string; name: string; description: string | null; permissionKeys: string[] };
type User = { id: string; email: string; displayName: string; status: string; roles: { id: string; name: string }[] };
type Permission = { key: string; description: string | null };
type Data = { roles: Role[]; users: User[]; permissions: Permission[] };

export default function AccessManagement({ canManageRoles, canManageUsers }: { canManageRoles: boolean; canManageUsers: boolean }) {
  const [data, setData] = useState<Data>({ roles: [], users: [], permissions: [] });
  const [selectedRole, setSelectedRole] = useState("");
  const [selectedUser, setSelectedUser] = useState("");
  const [roleName, setRoleName] = useState("");
  const [roleDescription, setRoleDescription] = useState("");
  const [userRoleIds, setUserRoleIds] = useState<string[]>([]);
  const [permissionKeys, setPermissionKeys] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function load() {
    const response = await fetch("/api/admin/access", { cache: "no-store" });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error ?? "Unable to load access settings.");
    setData(result);
    setSelectedRole(current => current || result.roles[0]?.id || "");
    setSelectedUser(current => current || result.users[0]?.id || "");
  }

  useEffect(() => { load().catch(e => setError(e.message)); }, []);

  const role = data.roles.find(item => item.id === selectedRole);
  const user = data.users.find(item => item.id === selectedUser);

  useEffect(() => { setPermissionKeys(role?.permissionKeys ?? []); }, [selectedRole, data.roles]);
  useEffect(() => { setUserRoleIds(user?.roles.map(item => item.id) ?? []); }, [selectedUser, data.users]);

  async function send(body: unknown) {
    const response = await fetch("/api/admin/access", {
      method: body && (body as { operation?: string }).operation === "create-role" ? "POST" : "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error ?? "Unable to save access settings.");
    return result;
  }

  async function createRole(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError(""); setMessage("");
    try {
      await send({ operation: "create-role", name: roleName.trim().toUpperCase().replace(/\s+/g, "_"), description: roleDescription || null });
      setRoleName(""); setRoleDescription(""); await load(); setMessage("Role created.");
    } catch (e) { setError(e instanceof Error ? e.message : "Unable to create role."); }
    finally { setBusy(false); }
  }

  async function savePermissions() {
    setBusy(true); setError(""); setMessage("");
    try { await send({ operation: "set-role-permissions", roleId: selectedRole, permissionKeys }); await load(); setMessage("Role permissions saved."); }
    catch (e) { setError(e instanceof Error ? e.message : "Unable to save permissions."); }
    finally { setBusy(false); }
  }

  async function saveUserRoles() {
    setBusy(true); setError(""); setMessage("");
    try { await send({ operation: "set-user-roles", userId: selectedUser, roleIds: userRoleIds }); await load(); setMessage("User roles updated."); }
    catch (e) { setError(e instanceof Error ? e.message : "Unable to update user roles."); }
    finally { setBusy(false); }
  }

  function toggle(value: string, current: string[], setter: (next: string[]) => void) {
    setter(current.includes(value) ? current.filter(item => item !== value) : [...current, value]);
  }

  return <div className="access-layout">
    {error && <p className="login-error" role="alert">{error}</p>}
    {message && <p className="form-success" role="status">{message}</p>}
    {canManageRoles && <section className="profile-form">
      <div className="profile-form-head"><div><strong>Create an institutional role</strong><p className="muted">Use a clear job-function name, not an individual’s name.</p></div></div>
      <form className="role-create" onSubmit={createRole}>
        <label>Role name<input value={roleName} onChange={e=>setRoleName(e.target.value)} placeholder="e.g. DEPARTMENT_COORDINATOR" required maxLength={50}/></label>
        <label>Description<input value={roleDescription} onChange={e=>setRoleDescription(e.target.value)} placeholder="Responsibilities and scope" maxLength={240}/></label>
        <button type="submit" disabled={busy}>Create role</button>
      </form>
    </section>}
    <div className="access-columns">
      {canManageRoles && <section className="profile-form">
        <div className="profile-form-head"><div><strong>Role permissions</strong><p className="muted">Choose the minimum access this role needs.</p></div></div>
        <label className="access-select">Select role<select value={selectedRole} onChange={e=>setSelectedRole(e.target.value)}>{data.roles.map(item=><option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
        {role && <div className="permission-list">{data.permissions.map(permission=><label className="permission-item" key={permission.key}>
          <input type="checkbox" checked={permissionKeys.includes(permission.key)} onChange={()=>toggle(permission.key,permissionKeys,setPermissionKeys)}/>
          <span><strong>{permission.key}</strong><small>{permission.description}</small></span>
        </label>)}</div>}
        <div className="profile-actions"><button disabled={busy || !selectedRole} onClick={savePermissions}>Save role permissions</button></div>
      </section>}
      {canManageUsers && <section className="profile-form">
        <div className="profile-form-head"><div><strong>Assign roles to users</strong><p className="muted">Users listed here belong to this institution only.</p></div></div>
        <label className="access-select">Select user<select value={selectedUser} onChange={e=>setSelectedUser(e.target.value)}>{data.users.map(item=><option key={item.id} value={item.id}>{item.displayName} · {item.email}</option>)}</select></label>
        {user && <><div className="user-status-line">Account status: <strong>{user.status}</strong></div><div className="permission-list">{data.roles.map(item=><label className="permission-item" key={item.id}>
          <input type="checkbox" checked={userRoleIds.includes(item.id)} onChange={()=>toggle(item.id,userRoleIds,setUserRoleIds)}/>
          <span><strong>{item.name}</strong><small>{item.description}</small></span>
        </label>)}</div><div className="profile-actions"><button disabled={busy} onClick={saveUserRoles}>Save user roles</button></div></>}
      </section>}
    </div>
    <p className="settings-foot">Changes are audit-logged. Elevated permissions and institution administrator assignment require security administrator authority. This page does not yet invite new users or implement MFA enrollment.</p>
  </div>;
}
