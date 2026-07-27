import React, { useState, useRef } from 'react';
import client from '../api/client';
import { X, Upload, Check, AlertTriangle, Info, User, Mail, Phone, Tag } from 'lucide-react';

const CandidateModal = ({ isOpen, onClose, jobId, onSuccess }) => {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [parsedData, setParsedData] = useState(null);
  const [error, setError] = useState('');
  
  // Confirmed form state
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [skills, setSkills] = useState([]);
  const [skillsInput, setSkillsInput] = useState('');
  const [resumeText, setResumeText] = useState('');
  const [saving, setSaving] = useState(false);
  
  const fileInputRef = useRef();

  if (!isOpen) return null;

  const handleFileChange = (e) => {
    const selected = e.target.files[0];
    if (selected) {
      setFile(selected);
      setError('');
    }
  };

  const handleUploadResume = async () => {
    if (!file) {
      setError('Please select a PDF or TXT file first.');
      return;
    }

    setUploading(true);
    setError('');
    
    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await client.post('/candidates/upload-resume', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      const data = response.data;
      setParsedData(data);
      setName(data.name || '');
      setEmail(data.email || '');
      setPhone(data.phone || '');
      setSkills(data.skills || []);
      setSkillsInput(data.skills ? data.skills.join(', ') : '');
      setResumeText(data.resume_text || '');
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.detail || 'Failed to parse resume. Ensure it is a valid PDF or text file.');
    } finally {
      setUploading(false);
    }
  };

  const handleSaveCandidate = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');

    // Parse updated skills
    const updatedSkills = skillsInput
      .split(',')
      .map((s) => s.trim())
      .filter((s) => s.length > 0);

    try {
      // 1. Create the Candidate
      const candidateResponse = await client.post('/candidates', {
        name,
        email,
        phone,
        skills: updatedSkills,
        resume_text: resumeText,
      });

      const candidate = candidateResponse.data;

      // 2. Link Candidate to the Job (Create Application)
      await client.post('/applications', {
        candidate_id: candidate.id,
        job_id: parseInt(jobId),
        notes: 'Candidate sourced via resume upload.',
      });

      onSuccess();
      handleClose();
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.detail || 'Failed to save candidate and create application.');
    } finally {
      setSaving(false);
    }
  };

  const handleClose = () => {
    setFile(null);
    setParsedData(null);
    setError('');
    setName('');
    setEmail('');
    setPhone('');
    setSkills([]);
    setSkillsInput('');
    setResumeText('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="w-full max-w-2xl bg-dark-900 border border-dark-700 rounded-2xl p-6 shadow-2xl relative max-h-[90vh] flex flex-col">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-dark-800 mb-6 shrink-0">
          <h3 className="text-xl font-bold text-white">Add Candidate</h3>
          <button onClick={handleClose} className="p-1 rounded-lg hover:bg-dark-800 text-gray-400 hover:text-white transition-colors">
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
          {/* STEP 1: Upload File */}
          {!parsedData ? (
            <div className="flex flex-col items-center justify-center border-2 border-dashed border-dark-700 hover:border-brand-500/50 rounded-xl p-8 text-center transition-all bg-dark-950/40">
              <Upload className="w-12 h-12 text-gray-500 mb-4" />
              <h4 className="text-base font-bold text-white">Upload Candidate Resume</h4>
              <p className="text-xs text-gray-400 mt-1 max-w-xs mb-6">
                Supports PDF or TXT files. AI will automatically parse name, contact details, and skills.
              </p>
              
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                accept=".pdf,.txt"
                className="hidden"
              />
              
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => fileInputRef.current.click()}
                  className="px-4 py-2 bg-dark-800 hover:bg-dark-750 text-white rounded-lg text-sm font-medium border border-dark-600 transition-all active:scale-95"
                >
                  Select File
                </button>
                {file && (
                  <button
                    onClick={handleUploadResume}
                    disabled={uploading}
                    className="px-5 py-2 bg-brand-500 hover:bg-brand-600 text-white rounded-lg text-sm font-medium transition-all focus:outline-none shadow-lg shadow-brand-500/10 disabled:opacity-50 active:scale-95"
                  >
                    {uploading ? 'Parsing NLP...' : 'Parse Resume'}
                  </button>
                )}
              </div>

              {file && (
                <div className="mt-4 flex items-center gap-2 p-2 rounded-lg bg-dark-800 border border-dark-700 text-xs text-gray-300">
                  <Info className="w-4 h-4 text-brand-400" />
                  <span>Selected: <strong className="text-white">{file.name}</strong></span>
                </div>
              )}
            </div>
          ) : (
            /* STEP 2: Confirm and Edit Parsed Details */
            <form onSubmit={handleSaveCandidate} className="space-y-4">
              <div className="p-3 bg-emerald-500/5 border border-emerald-500/10 rounded-lg text-xs text-emerald-400 flex items-center gap-2 mb-4">
                <Check className="w-4 h-4 shrink-0" />
                <span>Resume parsed successfully! Please confirm details before saving.</span>
              </div>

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
                    <Tag className="w-3.5 h-3.5 text-brand-500" /> Extracted Skills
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
                <label className="block text-xs font-semibold uppercase text-gray-400 mb-1.5">Parsed Resume Text</label>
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
                  onClick={() => setParsedData(null)}
                  className="px-4 py-2 rounded-lg bg-dark-800 hover:bg-dark-700 border border-dark-600 text-gray-300 transition-all text-sm font-medium"
                >
                  Back to Upload
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-600 active:bg-emerald-700 text-white font-semibold text-sm transition-all focus:outline-none shadow-lg shadow-emerald-500/10 disabled:opacity-50"
                >
                  {saving ? 'Saving...' : 'Confirm & Save Candidate'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default CandidateModal;
