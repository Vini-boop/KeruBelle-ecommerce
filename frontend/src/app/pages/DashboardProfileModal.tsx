import React, { useState } from 'react';
import { useAuth } from '../providers/AuthProvider';

export default function DashboardProfileModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { user, updateProfile } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [saving, setSaving] = useState(false);

  React.useEffect(() => {
    if (open) {
      setName(user?.name || '');
      setPhone(user?.phone || '');
    }
  }, [open, user]);

  const handleSave = async () => {
    if (!updateProfile) return;
    setSaving(true);
    const res = await updateProfile(name, phone);
    setSaving(false);
    if (res.success) {
      onClose();
      alert('Profile updated');
    } else {
      alert(res.message || 'Failed to update profile');
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-60 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative bg-white rounded-lg p-6 w-full max-w-md shadow-lg">
        <h3 className="text-lg font-semibold mb-4">Edit Profile</h3>
        <div className="space-y-3">
          <div>
            <label className="block text-sm text-gray-600">Full name</label>
            <input value={name} onChange={e => setName(e.target.value)} className="mt-1 w-full border rounded px-3 py-2" />
          </div>
          <div>
            <label className="block text-sm text-gray-600">Phone</label>
            <input value={phone} onChange={e => setPhone(e.target.value)} className="mt-1 w-full border rounded px-3 py-2" />
          </div>
        </div>
        <div className="mt-4 flex justify-end gap-2">
          <button onClick={onClose} className="px-4 py-2 rounded bg-gray-100">Cancel</button>
          <button onClick={handleSave} disabled={saving} className="px-4 py-2 rounded bg-gradient-to-r from-[#F8C8DC] to-[#D4A5B8] text-white">{saving ? 'Saving...' : 'Save'}</button>
        </div>
      </div>
    </div>
  );
}
