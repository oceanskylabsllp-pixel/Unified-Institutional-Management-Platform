"use client";

import { FormEvent, useState } from "react";

type Profile = {
  name: string;
  code: string | null;
  institutionType: string | null;
  website: string | null;
  email: string | null;
  phone: string | null;
  timezone: string;
};

export default function InstitutionProfileForm({ initial, canEdit }: { initial: Profile; canEdit: boolean }) {
  const [form, setForm] = useState({
    name: initial.name,
    institutionType: initial.institutionType ?? "",
    website: initial.website ?? "",
    email: initial.email ?? "",
    phone: initial.phone ?? "",
    timezone: initial.timezone
  });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  function set<K extends keyof typeof form>(key: K, value: typeof form[K]) {
    setForm(current => ({ ...current, [key]: value }));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    setError("");
    try {
      const response = await fetch("/api/institution", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form)
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Unable to save institution profile.");
      setMessage("Institution profile saved.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to save changes.");
    } finally {
      setBusy(false);
    }
  }

  return <form className="profile-form" onSubmit={submit}>
    <div className="profile-form-head"><div><strong>Official details</strong><p className="muted">Institution code: {initial.code ?? "Not assigned"}</p></div><span className="status">Single institution</span></div>
    <div className="profile-fields">
      <label>Institution name<input value={form.name} onChange={e=>set("name",e.target.value)} required maxLength={180} disabled={!canEdit}/></label>
      <label>Institution type<input value={form.institutionType} onChange={e=>set("institutionType",e.target.value)} placeholder="University, college, institute…" maxLength={100} disabled={!canEdit}/></label>
      <label>Official website<input type="url" value={form.website} onChange={e=>set("website",e.target.value)} placeholder="https://example.edu" maxLength={200} disabled={!canEdit}/></label>
      <label>Official email<input type="email" value={form.email} onChange={e=>set("email",e.target.value)} maxLength={254} disabled={!canEdit}/></label>
      <label>Contact number<input type="tel" value={form.phone} onChange={e=>set("phone",e.target.value)} maxLength={40} disabled={!canEdit}/></label>
      <label>Time zone<input value={form.timezone} onChange={e=>set("timezone",e.target.value)} required maxLength={80} disabled={!canEdit}/></label>
    </div>
    {message && <p className="form-success" role="status">{message}</p>}
    {error && <p className="login-error" role="alert">{error}</p>}
    {canEdit ? <div className="profile-actions"><button type="submit" disabled={busy}>{busy ? "Saving…" : "Save changes"}</button></div> : <p className="muted">You have read-only access to this profile.</p>}
  </form>;
}
