'use client';

import { useState, useRef } from 'react';
import { useAuth } from '@/store/auth';
import { Bell, Lock, Shield, Trash2, Save, Eye, EyeOff, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';
import api from '@/api/client';

export default function SeekerSettings() {
  const { user, refreshUser } = useAuth();
  const [activeTab, setActiveTab] = useState<'account' | 'notifications' | 'privacy' | 'danger'>('account');

  // ── Account Info ──────────────────────────────────────────────
  const firstNameRef = useRef<HTMLInputElement>(null);
  const lastNameRef  = useRef<HTMLInputElement>(null);
  const [acctSaving, setAcctSaving]  = useState(false);
  const [acctSaved,  setAcctSaved]   = useState(false);
  const [acctError,  setAcctError]   = useState<string | null>(null);

  const handleSaveAccount = async () => {
    setAcctError(null);
    const firstName = firstNameRef.current?.value.trim() || '';
    const lastName  = lastNameRef.current?.value.trim()  || '';
    if (!firstName || !lastName) {
      setAcctError('First name and last name are required.');
      return;
    }
    setAcctSaving(true);
    try {
      await api.put('/auth/account', { firstName, lastName });
      // Refresh global auth store so the navbar immediately shows the new name
      await refreshUser();
      setAcctSaved(true);
      setTimeout(() => setAcctSaved(false), 3000);
    } catch (err: any) {
      setAcctError(err?.response?.data?.message || 'Failed to update account info.');
    } finally {
      setAcctSaving(false);
    }
  };

  // ── Password Change ───────────────────────────────────────────
  const [showOldPw,  setShowOldPw]  = useState(false);
  const [showNewPw,  setShowNewPw]  = useState(false);
  const [showConfPw, setShowConfPw] = useState(false);
  const [currentPw,  setCurrentPw]  = useState('');
  const [newPw,      setNewPw]      = useState('');
  const [confirmPw,  setConfirmPw]  = useState('');
  const [pwSaving,   setPwSaving]   = useState(false);
  const [pwSaved,    setPwSaved]    = useState(false);
  const [pwError,    setPwError]    = useState<string | null>(null);

  const handleChangePassword = async () => {
    setPwError(null);
    if (!currentPw) { setPwError('Please enter your current password.'); return; }
    if (newPw.length < 8) { setPwError('New password must be at least 8 characters.'); return; }
    if (newPw !== confirmPw) { setPwError('New passwords do not match.'); return; }

    setPwSaving(true);
    try {
      await api.put('/auth/change-password', { currentPassword: currentPw, newPassword: newPw });
      setPwSaved(true);
      setCurrentPw(''); setNewPw(''); setConfirmPw('');
      setTimeout(() => setPwSaved(false), 3500);
    } catch (err: any) {
      setPwError(err?.response?.data?.message || 'Failed to update password.');
    } finally {
      setPwSaving(false);
    }
  };

  // ── Notification Preferences (local UI — no backend storage yet) ─
  const [notifications, setNotifications] = useState({
    newJobMatch: true, applicationUpdate: true, savedJobExpiry: true,
    weeklyDigest: false, marketingEmails: false, pushNotifications: true,
  });
  const [notifSaved, setNotifSaved] = useState(false);
  const handleSaveNotifications = () => {
    setNotifSaved(true);
    setTimeout(() => setNotifSaved(false), 3000);
  };

  // ── Privacy (local UI — no backend storage yet) ───────────────
  const [privacy, setPrivacy] = useState({
    profileVisibility: 'Recruiters Only',
    showResume: 'Yes',
    showContact: 'No',
  });
  const [privSaved, setPrivSaved] = useState(false);
  const handleSavePrivacy = () => {
    setPrivSaved(true);
    setTimeout(() => setPrivSaved(false), 3000);
  };

  // ── Danger Zone ───────────────────────────────────────────────
  const [deleteConfirm, setDeleteConfirm] = useState('');
  const [deleting, setDeleting] = useState(false);

  const handleDeleteAccount = async () => {
    if (deleteConfirm !== 'DELETE') return;
    setDeleting(true);
    try {
      await api.delete('/users/me');
      window.location.href = '/';
    } catch (err: any) {
      alert(err?.response?.data?.message || 'Failed to delete account. Please contact support.');
      setDeleting(false);
    }
  };

  const tabs = [
    { id: 'account',       label: 'Account'       },
    { id: 'notifications', label: 'Notifications' },
    { id: 'privacy',       label: 'Privacy'        },
    { id: 'danger',        label: 'Danger Zone'    },
  ];

  const inputStyle = (hasError?: boolean) => ({
    width: '100%',
    padding: '0.5rem 0.75rem',
    border: `1.5px solid ${hasError ? '#dc3545' : '#dee2e6'}`,
    borderRadius: 8,
    fontSize: '0.9rem',
    outline: 'none',
    boxSizing: 'border-box' as const,
  });

  return (
    <div className="animate-fadeIn">
      <div style={{ marginBottom: '1.75rem' }}>
        <h1 style={{ fontFamily: 'Inter, sans-serif', fontWeight: 800, fontSize: '1.5rem', color: '#212529', marginBottom: '0.25rem' }}>Settings</h1>
        <p style={{ color: '#6c757d', fontSize: '0.9rem' }}>Manage your account preferences and security.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '220px 1fr', gap: '1.5rem', alignItems: 'start' }}>
        {/* Sidebar tabs */}
        <div className="card" style={{ padding: '0.5rem 0' }}>
          {tabs.map((tab) => (
            <button key={tab.id} onClick={() => setActiveTab(tab.id as any)}
              style={{
                display: 'block', width: '100%', padding: '0.75rem 1.25rem',
                textAlign: 'left', border: 'none', cursor: 'pointer', fontSize: '0.9rem',
                fontWeight: activeTab === tab.id ? 600 : 400,
                color: activeTab === tab.id
                  ? (tab.id === 'danger' ? '#dc3545' : '#0d6efd')
                  : (tab.id === 'danger' ? '#dc3545' : '#6c757d'),
                borderLeft: `3px solid ${activeTab === tab.id ? (tab.id === 'danger' ? '#dc3545' : '#0d6efd') : 'transparent'}`,
                background: activeTab === tab.id ? (tab.id === 'danger' ? '#f8d7da' : '#e8f0fe') : 'transparent',
              }}>
              {tab.label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div>

          {/* ── ACCOUNT TAB ──────────────────────────────────── */}
          {activeTab === 'account' && (
            <div>
              {/* Account Info */}
              <div className="card" style={{ marginBottom: '1.5rem' }}>
                <h3 className="card-title">Account Information</h3>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
                  <div className="form-group">
                    <label className="form-label">First Name</label>
                    <input ref={firstNameRef} className="form-control" defaultValue={user?.firstName ?? ''} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Last Name</label>
                    <input ref={lastNameRef} className="form-control" defaultValue={user?.lastName ?? ''} />
                  </div>
                </div>
                <div className="form-group" style={{ marginBottom: '1rem' }}>
                  <label className="form-label">Email Address</label>
                  <input
                    type="email"
                    className="form-control"
                    defaultValue={user?.email}
                    disabled
                    style={{ background: '#f8f9fa', color: '#6c757d', cursor: 'not-allowed' }}
                  />
                  <p style={{ fontSize: '0.775rem', color: '#6c757d', marginTop: 4 }}>
                    Email changes require identity verification — contact support.
                  </p>
                </div>
                {acctError && (
                  <div style={{ display: 'flex', gap: 6, alignItems: 'center', background: '#fff5f5', border: '1px solid #f5c2c7', borderRadius: 8, padding: '0.5rem 0.75rem', marginBottom: '0.75rem' }}>
                    <AlertCircle size={14} style={{ color: '#dc3545', flexShrink: 0 }} />
                    <span style={{ fontSize: '0.8125rem', color: '#842029' }}>{acctError}</span>
                  </div>
                )}
                <button onClick={handleSaveAccount} className="btn btn-primary" disabled={acctSaving} style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  {acctSaving ? <><Loader2 size={15} className="animate-spin" /> Saving…</> : acctSaved ? <><CheckCircle size={15} /> Saved!</> : <><Save size={15} /> Save Changes</>}
                </button>
              </div>

              {/* Change Password */}
              <div className="card">
                <h3 className="card-title"><Lock size={16} style={{ marginRight: 6 }} />Change Password</h3>

                <div className="form-group">
                  <label className="form-label">Current Password</label>
                  <div style={{ position: 'relative' }}>
                    <input
                      type={showOldPw ? 'text' : 'password'}
                      className="form-control"
                      style={{ paddingRight: 36 }}
                      placeholder="Enter current password"
                      value={currentPw}
                      onChange={e => setCurrentPw(e.target.value)}
                    />
                    <button type="button" onClick={() => setShowOldPw(!showOldPw)}
                      style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#adb5bd' }}>
                      {showOldPw ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">New Password</label>
                  <div style={{ position: 'relative' }}>
                    <input
                      type={showNewPw ? 'text' : 'password'}
                      className="form-control"
                      style={{ paddingRight: 36 }}
                      placeholder="Min. 8 characters"
                      value={newPw}
                      onChange={e => setNewPw(e.target.value)}
                    />
                    <button type="button" onClick={() => setShowNewPw(!showNewPw)}
                      style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#adb5bd' }}>
                      {showNewPw ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Confirm New Password</label>
                  <div style={{ position: 'relative' }}>
                    <input
                      type={showConfPw ? 'text' : 'password'}
                      className="form-control"
                      style={{ paddingRight: 36, borderColor: confirmPw && confirmPw !== newPw ? '#dc3545' : undefined }}
                      placeholder="Repeat new password"
                      value={confirmPw}
                      onChange={e => setConfirmPw(e.target.value)}
                    />
                    <button type="button" onClick={() => setShowConfPw(!showConfPw)}
                      style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#adb5bd' }}>
                      {showConfPw ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                  {confirmPw && confirmPw !== newPw && (
                    <p style={{ fontSize: '0.775rem', color: '#dc3545', marginTop: 3 }}>Passwords do not match.</p>
                  )}
                </div>

                {pwError && (
                  <div style={{ display: 'flex', gap: 6, alignItems: 'center', background: '#fff5f5', border: '1px solid #f5c2c7', borderRadius: 8, padding: '0.5rem 0.75rem', marginBottom: '0.75rem' }}>
                    <AlertCircle size={14} style={{ color: '#dc3545', flexShrink: 0 }} />
                    <span style={{ fontSize: '0.8125rem', color: '#842029' }}>{pwError}</span>
                  </div>
                )}

                <button onClick={handleChangePassword} className="btn btn-secondary btn-sm" disabled={pwSaving} style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  {pwSaving ? <><Loader2 size={14} className="animate-spin" /> Updating…</> : pwSaved ? <><CheckCircle size={14} /> Password Updated!</> : <><Lock size={14} /> Update Password</>}
                </button>
              </div>
            </div>
          )}

          {/* ── NOTIFICATIONS TAB ────────────────────────────── */}
          {activeTab === 'notifications' && (
            <div className="card">
              <h3 className="card-title"><Bell size={16} style={{ marginRight: 6 }} />Notification Preferences</h3>
              {[
                { key: 'newJobMatch',       label: 'New Job Matches',     desc: 'Get notified when new jobs match your profile.' },
                { key: 'applicationUpdate', label: 'Application Updates', desc: 'Status changes on your job applications.' },
                { key: 'savedJobExpiry',    label: 'Saved Job Expiry',    desc: 'Alerts when saved jobs are about to expire.' },
                { key: 'weeklyDigest',      label: 'Weekly Digest',       desc: 'A weekly summary of top job opportunities.' },
                { key: 'marketingEmails',   label: 'Marketing Emails',    desc: 'News, tips, and product updates.' },
                { key: 'pushNotifications', label: 'Push Notifications',  desc: 'Browser push notifications.' },
              ].map((item) => (
                <div key={item.key} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem 0', borderBottom: '1px solid #f0f0f0' }}>
                  <div>
                    <p style={{ fontWeight: 600, fontSize: '0.9rem', color: '#212529' }}>{item.label}</p>
                    <p style={{ fontSize: '0.8125rem', color: '#6c757d' }}>{item.desc}</p>
                  </div>
                  <label style={{ position: 'relative', display: 'inline-block', width: 44, height: 24, flexShrink: 0 }}>
                    <input type="checkbox" checked={notifications[item.key as keyof typeof notifications]}
                      onChange={(e) => setNotifications({ ...notifications, [item.key]: e.target.checked })}
                      style={{ opacity: 0, width: 0, height: 0 }} />
                    <span style={{ position: 'absolute', cursor: 'pointer', top: 0, left: 0, right: 0, bottom: 0, background: notifications[item.key as keyof typeof notifications] ? '#0d6efd' : '#dee2e6', borderRadius: 12, transition: '0.2s' }}>
                      <span style={{ position: 'absolute', height: 18, width: 18, left: notifications[item.key as keyof typeof notifications] ? 22 : 3, bottom: 3, background: '#fff', borderRadius: '50%', transition: '0.2s' }} />
                    </span>
                  </label>
                </div>
              ))}
              <button onClick={handleSaveNotifications} className="btn btn-primary" style={{ marginTop: '1rem', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                {notifSaved ? <><CheckCircle size={15} /> Saved!</> : <><Save size={15} /> Save Preferences</>}
              </button>
            </div>
          )}

          {/* ── PRIVACY TAB ──────────────────────────────────── */}
          {activeTab === 'privacy' && (
            <div className="card">
              <h3 className="card-title"><Shield size={16} style={{ marginRight: 6 }} />Privacy Settings</h3>
              {[
                { key: 'profileVisibility', label: 'Profile Visibility',      desc: 'Make your profile visible to employers searching for candidates.', options: ['Public', 'Recruiters Only', 'Private'] },
                { key: 'showResume',        label: 'Show Resume to Employers', desc: 'Allow employers to download your resume when viewing your profile.', options: ['Yes', 'No'] },
                { key: 'showContact',       label: 'Show Contact Info',        desc: 'Display phone and email on your public profile.',                   options: ['Yes', 'No'] },
              ].map((item) => (
                <div key={item.key} style={{ marginBottom: '1.5rem', paddingBottom: '1.5rem', borderBottom: '1px solid #f0f0f0' }}>
                  <p style={{ fontWeight: 600, fontSize: '0.9rem', color: '#212529', marginBottom: '0.25rem' }}>{item.label}</p>
                  <p style={{ fontSize: '0.8125rem', color: '#6c757d', marginBottom: '0.75rem' }}>{item.desc}</p>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    {item.options.map((opt) => (
                      <button key={opt}
                        onClick={() => setPrivacy({ ...privacy, [item.key]: opt })}
                        style={{
                          padding: '0.375rem 0.875rem', borderRadius: 9999, border: '1.5px solid', fontSize: '0.8125rem', cursor: 'pointer',
                          borderColor: privacy[item.key as keyof typeof privacy] === opt ? '#0d6efd' : '#dee2e6',
                          background:  privacy[item.key as keyof typeof privacy] === opt ? '#e8f0fe' : '#fff',
                          color:       privacy[item.key as keyof typeof privacy] === opt ? '#0d6efd' : '#6c757d',
                          fontWeight:  privacy[item.key as keyof typeof privacy] === opt ? 600 : 400,
                        }}>
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
              <button onClick={handleSavePrivacy} className="btn btn-primary" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                {privSaved ? <><CheckCircle size={15} /> Saved!</> : <><Save size={15} /> Save Privacy Settings</>}
              </button>
            </div>
          )}

          {/* ── DANGER ZONE TAB ──────────────────────────────── */}
          {activeTab === 'danger' && (
            <div>
              <div className="card" style={{ border: '1px solid #f5c2c7', background: '#fff5f5' }}>
                <div style={{ display: 'flex', gap: 10, marginBottom: '1rem' }}>
                  <AlertCircle size={20} style={{ color: '#dc3545', flexShrink: 0 }} />
                  <div>
                    <h3 style={{ fontFamily: 'Inter, sans-serif', fontWeight: 700, color: '#842029', marginBottom: '0.5rem' }}>Danger Zone</h3>
                    <p style={{ color: '#842029', fontSize: '0.875rem', lineHeight: 1.6 }}>
                      These actions are irreversible. Please proceed with caution.
                    </p>
                  </div>
                </div>
                <hr style={{ borderColor: '#f5c2c7', margin: '1rem 0' }} />

                {/* Delete Account */}
                <div>
                  <h4 style={{ fontWeight: 700, fontSize: '0.9375rem', color: '#dc3545', marginBottom: '0.25rem' }}>Delete Account Permanently</h4>
                  <p style={{ color: '#6c757d', fontSize: '0.875rem', marginBottom: '0.75rem', lineHeight: 1.6 }}>
                    This will permanently delete your account, profile, applications, and all associated data. <strong>This cannot be undone.</strong>
                  </p>
                  <p style={{ color: '#6c757d', fontSize: '0.8125rem', marginBottom: '0.5rem' }}>
                    Type <code style={{ background: '#f8d7da', padding: '1px 6px', borderRadius: 4, fontWeight: 700 }}>DELETE</code> to confirm:
                  </p>
                  <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap' }}>
                    <input
                      className="form-control"
                      style={{ maxWidth: 200, borderColor: deleteConfirm && deleteConfirm !== 'DELETE' ? '#dc3545' : undefined }}
                      placeholder="Type DELETE"
                      value={deleteConfirm}
                      onChange={e => setDeleteConfirm(e.target.value)}
                    />
                    <button
                      className="btn btn-sm"
                      style={{ background: '#dc3545', color: '#fff', borderColor: '#dc3545', display: 'inline-flex', alignItems: 'center', gap: 6, opacity: deleteConfirm !== 'DELETE' ? 0.5 : 1, cursor: deleteConfirm !== 'DELETE' ? 'not-allowed' : 'pointer' }}
                      disabled={deleteConfirm !== 'DELETE' || deleting}
                      onClick={handleDeleteAccount}
                    >
                      {deleting ? <><Loader2 size={14} className="animate-spin" /> Deleting…</> : <><Trash2 size={14} /> Delete My Account</>}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
