"use client";

import { useEffect, useMemo, useState } from "react";
import { UserPlus, Mail, Trash2, Pencil, Crown } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { getTeam, inviteMember, updateMember, resendInvite, removeMember } from "@/lib/api/studioOperations";
import { PageHeader, Card, ErrorBox, Notice, Button, Field, inputClass, Badge, formatDateTime, errorMessage } from "@/Components/studio/operations/ui";

/*
 * Team (Studios Phase 7, spec §14). The owner invites people with a role
 * preset and can adjust each permission. A team member can only grant the
 * permissions they hold themselves; the backend enforces it.
 */

function PermissionPicker({ catalogue, grantable, value, onChange }) {
  const groups = useMemo(() => {
    const out = {};
    for (const p of catalogue) (out[p.group] ||= []).push(p);
    return Object.entries(out);
  }, [catalogue]);

  const toggle = (key) => onChange(value.includes(key) ? value.filter((k) => k !== key) : [...value, key]);

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {groups.map(([group, perms]) => (
        <div key={group}>
          <p className="mb-1 text-xs font-semibold text-zinc-300">{group}</p>
          <div className="space-y-1">
            {perms.map((p) => {
              const allowed = grantable.includes(p.key);
              return (
                <label key={p.key} className={`flex items-start gap-2 text-xs ${allowed ? "text-zinc-300" : "text-zinc-600"}`}>
                  <input type="checkbox" className="mt-0.5 accent-red-600" checked={value.includes(p.key)} disabled={!allowed} onChange={() => toggle(p.key)} />
                  <span>{p.label}</span>
                </label>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

function MemberForm({ team, initial, onCancel, onSubmit, submitLabel, withEmail }) {
  const [form, setForm] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  const pickRole = (role) => {
    const preset = team.roles.find((r) => r.value === role);
    setForm((f) => ({ ...f, role, permissions: role === "custom" ? f.permissions : preset.permissions.filter((p) => team.grantable.includes(p)) }));
  };

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await onSubmit(form);
    } catch (err) {
      setError(errorMessage(err, "Couldn't save."));
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      {withEmail && (
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Email">
            <input type="email" required className={inputClass} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </Field>
          <Field label="Name (optional)">
            <input className={inputClass} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </Field>
        </div>
      )}
      <Field label="Role" hint="A role fills in its permissions. You can then adjust them.">
        <select className={inputClass} value={form.role} onChange={(e) => pickRole(e.target.value)}>
          {team.roles.map((r) => (
            <option key={r.value} value={r.value}>
              {r.label}
            </option>
          ))}
        </select>
      </Field>
      <PermissionPicker
        catalogue={team.permissions}
        grantable={team.grantable}
        value={form.permissions}
        onChange={(permissions) => setForm({ ...form, permissions, role: form.role })}
      />
      <ErrorBox>{error}</ErrorBox>
      <div className="flex justify-end gap-2">
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={busy || (withEmail && !form.email)}>
          {busy ? "Saving…" : submitLabel}
        </Button>
      </div>
    </form>
  );
}

export default function TeamPage() {
  const { can } = useAuth();
  const [version, setVersion] = useState(0);
  const [state, setState] = useState({ v: -1 });
  const [mode, setMode] = useState(null); // null | "invite" | member id being edited
  const [notice, setNotice] = useState(null);
  const [actionError, setActionError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    getTeam()
      .then((res) => !cancelled && setState({ v: version, team: res.data }))
      .catch((err) => !cancelled && setState({ v: version, error: errorMessage(err, "Couldn't load your team.") }));
    return () => {
      cancelled = true;
    };
  }, [version]);

  const team = state.team;
  const reload = (msg) => {
    setMode(null);
    setNotice(msg || null);
    setVersion((v) => v + 1);
  };

  const act = async (fn, msg) => {
    setActionError(null);
    try {
      const res = await fn();
      reload(res?.message || msg);
    } catch (err) {
      setActionError(errorMessage(err, "That didn't work."));
    }
  };

  return (
    <div className="mx-auto max-w-[1100px] space-y-6 text-zinc-100">
      <PageHeader title="Team" subtitle="People who can sign in to this Studio, and what each of them can do">
        {can("team.invite") && team && mode !== "invite" && (
          <Button onClick={() => setMode("invite")} className="flex items-center gap-2">
            <UserPlus size={15} /> Invite someone
          </Button>
        )}
      </PageHeader>

      <ErrorBox>{state.error || actionError}</ErrorBox>
      <Notice>{notice}</Notice>

      {state.v !== version && !team && <div className="h-40 animate-pulse rounded-xl border border-[#272727] bg-[#181818]" />}

      {team && mode === "invite" && (
        <Card className="p-5">
          <h2 className="mb-4 text-sm font-semibold">Invite a team member</h2>
          <p className="mb-4 text-xs text-zinc-400">They get an email with a link to set their own password. The link works for 7 days.</p>
          <MemberForm
            team={team}
            withEmail
            initial={{ email: "", name: "", role: "analyst", permissions: (team.roles.find((r) => r.value === "analyst")?.permissions || []).filter((p) => team.grantable.includes(p)) }}
            submitLabel="Send invitation"
            onCancel={() => setMode(null)}
            onSubmit={async (f) => {
              await inviteMember({ email: f.email, name: f.name || null, role: f.role, permissions: f.permissions });
              reload(`Invitation sent to ${f.email}.`);
            }}
          />
        </Card>
      )}

      {team && (
        <Card>
          <div className="flex items-center gap-3 border-b border-[#272727] px-5 py-4">
            <Crown size={16} className="text-amber-400" />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium">{team.owner.name}</p>
              <p className="text-xs text-zinc-500">{team.owner.email}</p>
            </div>
            <Badge tone="amber">Account owner · full access</Badge>
          </div>
          {team.members.length === 0 && <p className="px-5 py-8 text-center text-sm text-zinc-500">No team members yet.</p>}
          {team.members.map((m) => (
            <div key={m.id} className="border-b border-[#272727] px-5 py-4 last:border-b-0">
              <div className="flex flex-wrap items-center gap-3">
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium">
                    {m.name || m.email} {m.is_me && <span className="text-xs text-zinc-500">(you)</span>}
                  </p>
                  <p className="text-xs text-zinc-500">
                    {m.email} · {m.status === "invited" ? `Invited, link expires ${formatDateTime(m.invite_expires_at)}` : `Last sign-in ${formatDateTime(m.last_login_at)}`}
                  </p>
                </div>
                <Badge tone={m.status === "invited" ? "blue" : "zinc"}>{m.status === "invited" ? "Invitation sent" : m.role_label}</Badge>
                <span className="text-xs text-zinc-500">{m.permissions.length} permissions</span>
                <div className="flex gap-1">
                  {m.manageable && can("team.permissions") && (
                    <Button variant="ghost" title="Change role and permissions" onClick={() => setMode(m.id)}>
                      <Pencil size={14} />
                    </Button>
                  )}
                  {can("team.invite") && (m.status === "invited" || can("owner")) && (
                    <Button
                      variant="ghost"
                      title={m.status === "invited" ? "Send the invitation again" : "Send a link to set a new password"}
                      onClick={() => act(() => resendInvite(m.id))}
                    >
                      <Mail size={14} />
                    </Button>
                  )}
                  {m.manageable && can("team.remove") && (
                    <Button
                      variant="danger"
                      title="Remove from the team"
                      onClick={() => window.confirm(`Remove ${m.name || m.email}? They will be signed out straight away.`) && act(() => removeMember(m.id), "Removed.")}
                    >
                      <Trash2 size={14} />
                    </Button>
                  )}
                </div>
              </div>
              {mode === m.id && (
                <div className="mt-4 rounded-lg border border-[#303030] bg-[#141414] p-4">
                  <MemberForm
                    team={team}
                    initial={{ role: m.role, permissions: m.permissions }}
                    submitLabel="Save changes"
                    onCancel={() => setMode(null)}
                    onSubmit={async (f) => {
                      await updateMember(m.id, { role: f.role, permissions: f.permissions });
                      reload("Permissions updated. They apply straight away.");
                    }}
                  />
                </div>
              )}
            </div>
          ))}
        </Card>
      )}

      {team && (
        <Card className="p-5 text-xs text-zinc-400">
          <p className="mb-2 font-semibold text-zinc-300">Only the account owner can</p>
          <ul className="list-disc space-y-1 pl-5">
            {team.owner_only.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}
