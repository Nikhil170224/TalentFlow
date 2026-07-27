import React, { useState, useEffect } from 'react';
import client from '../api/client';
import { X, User, Mail, Phone, Tag, AlertTriangle } from 'lucide-react';

const EditCandidateModal = ({ isOpen, candidate, onClose, onSuccess }) => {
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  // Form states
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [skillsInput, setSkillsInput] = useState('');
  const [resumeText, setResumeText] = useState('');

  useEffect(() => {
    if (isOpen && candidate) {
      fetchCandidateDetails();
    }
  }, [isOpen, candidate]);

  const fetchCandidateDetails = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await client.get(`/candidates/${candidate.id || candidate.candidate_id}`);
      const data = response.data;
      setName(data.name || '');
      setEmail(data.email || '');
      setPhone(data.phone || '');
      setSkillsInput(data.skills ? data.skills.join(', ') : '');
      setResumeText(data.resume_text || '');
    } catch (err) {
      console.error(err);
      setError('Failed to fetch candidate details.');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');

    // Parse skills from comma-separated string
    const updatedSkills = skillsInput
      .split(',')
      .map((s) => s.trim())
      .filter((s) => s.length > 0);

    const payload = {
      name,
      email,
      phone: phone || null,
      skills: updatedSkills,
      resume_text: resumeText || null,
    };

    try {
      await client.patch(`/candidates/${candidate.id || candidate.candidate_id}`, payload);
      onSuccess();
      onClose();
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.detail || 'Failed to update candidate details.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="w-full max-w-2xl bg-dark-900 border border-dark-700 rounded-2xl p-6 shadow-2xl relative max-h-[90vh] flex flex-col">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-dark-800 mb-6 shrink-0">
          <h3 className="text-xl font-bold text-white">Edit Candidate</h3>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-dark-800 text-gray-400 hover:text-white transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="mb-6 flex items-start gap-3 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm shrink-0">
            <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <div className="flex-1 overflow-y-auto pr-1">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-12">
              <div className="w-10 h-10 border-4 border-brand-500 border-t-transparent rounded-full animate-spin"></div>
              <p className="text-xs text-gray-400 mt-3">Loading candidate details...</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase text-gray-400 mb-1.5 flex items-center gap-1">
                    <User className="w-3.5 h-3.5 text-brand-500" /> Candidate Name
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-dark-950 border border-dark-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-brand-500 transition-all text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase text-gray-400 mb-1.5 flex items-center gap-1">
                    <Mail className="w-3.5 h-3.5 text-brand-500" /> Email Address
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-dark-950 border border-dark-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-brand-500 transition-all text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase text-gray-400 mb-1.5 flex items-center gap-1">
                    <Phone className="w-3.5 h-3.5 text-brand-500" /> Phone Number
                  </label>
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full bg-dark-950 border border-dark-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-brand-500 transition-all text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase text-gray-400 mb-1.5 flex items-center gap-1">
                    <Tag className="w-3.5 h-3.5 text-brand-500" /> Skills
                  </label>
                  <input
                    type="text"
                    value={skillsInput}
                    onChange={(e) => setSkillsInput(e.target.value)}
                    placeholder="Enter skills separated by commas..."
                    className="w-full bg-dark-950 border border-dark-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-brand-500 transition-all text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-gray-400 mb-1.5">Resume Text</label>
                <textarea
                  rows={6}
                  value={resumeText}
                  onChange={(e) => setResumeText(e.target.value)}
                  className="w-full bg-dark-950 border border-dark-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-brand-500 transition-all text-xs font-mono scrollbar"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-dark-800 shrink-0">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-lg bg-dark-800 hover:bg-dark-700 border border-dark-600 text-gray-300 transition-all text-sm font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-600 active:bg-emerald-700 text-white font-semibold text-sm transition-all focus:outline-none shadow-lg shadow-emerald-500/10 disabled:opacity-50"
                >
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default EditCandidateModal;
