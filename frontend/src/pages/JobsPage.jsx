import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import client from '../api/client';
import { Plus, Briefcase, Trash2, FolderPlus, MapPin, Tag, Eye } from 'lucide-react';

const JobsPage = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Job creation form state
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [title, setTitle] = useState('');
  const [department, setDepartment] = useState('');
  const [description, setDescription] = useState('');
  const [skillsInput, setSkillsInput] = useState('');
  const [createLoading, setCreateLoading] = useState(false);

  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    try {
      const response = await client.get('/jobs');
      setJobs(response.data);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch jobs. Please verify backend connectivity.');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateJob = async (e) => {
    e.preventDefault();
    setCreateLoading(true);
    setError('');

    // Parse comma separated skills
    const required_skills = skillsInput
      .split(',')
      .map((s) => s.strip ? s.strip() : s.trim())
      .filter((s) => s.length > 0);

    try {
      const response = await client.post('/jobs', {
        title,
        description,
        department,
        required_skills,
      });

      setJobs([response.data, ...jobs]);
      setShowCreateModal(false);
      // Reset form
      setTitle('');
      setDepartment('');
      setDescription('');
      setSkillsInput('');
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.detail || 'Failed to create job.');
    } finally {
      setCreateLoading(false);
    }
  };

  const handleDeleteJob = async (id, e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!window.confirm('Are you sure you want to delete this job? All applications will be lost.')) {
      return;
    }

    try {
      await client.delete(`/jobs/${id}`);
      setJobs(jobs.filter((j) => j.id !== id));
    } catch (err) {
      console.error(err);
      alert('Failed to delete job.');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-8 w-full flex-1 flex flex-col">
      
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">Active Jobs</h1>
          <p className="text-gray-400 mt-1">Manage positions, track candidates, and evaluate match percentages</p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-brand-500 hover:bg-brand-600 text-white font-semibold text-sm transition-all focus:outline-none shadow-lg shadow-brand-500/20 active:scale-95"
        >
          <Plus className="w-4 h-4" />
          Create New Job
        </button>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-dark-900 border border-dark-700 rounded-xl p-6 relative overflow-hidden">
          <div className="absolute -right-6 -bottom-6 text-brand-500/5"><Briefcase className="w-32 h-32" /></div>
          <p className="text-sm font-semibold uppercase tracking-wider text-gray-400">Total Positions</p>
          <p className="text-4xl font-extrabold text-white mt-2">{jobs.length}</p>
        </div>
        <div className="bg-dark-900 border border-dark-700 rounded-xl p-6 relative overflow-hidden">
          <p className="text-sm font-semibold uppercase tracking-wider text-gray-400">Open Pipelines</p>
          <p className="text-4xl font-extrabold text-emerald-500 mt-2">
            {jobs.filter((j) => j.status === 'open').length}
          </p>
        </div>
        <div className="bg-dark-900 border border-dark-700 rounded-xl p-6 relative overflow-hidden">
          <p className="text-sm font-semibold uppercase tracking-wider text-gray-400">Closed Positions</p>
          <p className="text-4xl font-extrabold text-red-500 mt-2">
            {jobs.filter((j) => j.status === 'closed').length}
          </p>
        </div>
      </div>

      {loading ? (
        <div className="flex-1 flex items-center justify-center py-20">
          <div className="w-10 h-10 border-4 border-brand-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : error ? (
        <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-xl text-center mb-6">
          {error}
        </div>
      ) : jobs.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center text-center py-20 bg-dark-900/40 border border-dashed border-dark-700 rounded-2xl p-8">
          <Briefcase className="w-12 h-12 text-gray-600 mb-4" />
          <h3 className="text-lg font-bold text-white">No jobs found</h3>
          <p className="text-gray-400 mt-1 max-w-sm">Get started by creating your first job post or running the seed script.</p>
          <button
            onClick={() => setShowCreateModal(true)}
            className="mt-6 px-4 py-2 bg-dark-800 border border-dark-600 hover:bg-dark-700 rounded-lg text-sm font-medium transition-all text-white"
          >
            Create Job
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {jobs.map((job) => (
            <Link
              key={job.id}
              to={`/jobs/${job.id}`}
              className="group bg-dark-900 hover:bg-dark-850 border border-dark-700 hover:border-dark-600 rounded-xl p-6 shadow-md transition-all flex flex-col justify-between relative overflow-hidden"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-brand-500/10 text-brand-400 border border-brand-500/20">
                    {job.department}
                  </span>
                  <span
                    className={`text-xs font-bold px-2 py-0.5 rounded ${
                      job.status === 'open' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'
                    }`}
                  >
                    {job.status.toUpperCase()}
                  </span>
                </div>

                <h3 className="text-xl font-bold text-white group-hover:text-brand-400 transition-colors">
                  {job.title}
                </h3>
                
                <p className="text-sm text-gray-400 mt-3 line-clamp-3">
                  {job.description}
                </p>

                {/* Skill Badges */}
                <div className="flex flex-wrap gap-1.5 mt-4">
                  {job.required_skills.slice(0, 4).map((skill, index) => (
                    <span
                      key={index}
                      className="inline-flex items-center gap-1 text-[11px] font-medium bg-dark-800 text-gray-300 px-2 py-0.5 rounded border border-dark-700"
                    >
                      <Tag className="w-2.5 h-2.5 text-gray-500" />
                      {skill}
                    </span>
                  ))}
                  {job.required_skills.length > 4 && (
                    <span className="text-[11px] bg-dark-800 text-gray-400 px-2 py-0.5 rounded border border-dark-700">
                      +{job.required_skills.length - 4} more
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-dark-800 mt-6 pt-4 text-xs text-gray-500">
                <span>Created {new Date(job.created_at).toLocaleDateString()}</span>
                <div className="flex items-center gap-2">
                  <span className="flex items-center gap-1 px-2.5 py-1 rounded bg-dark-800 text-gray-300 group-hover:bg-brand-500 group-hover:text-white transition-all">
                    <Eye className="w-3.5 h-3.5" />
                    Board
                  </span>
                  <button
                    onClick={(e) => handleDeleteJob(job.id, e)}
                    className="p-1.5 rounded bg-dark-800 hover:bg-red-500/10 hover:text-red-400 text-gray-500 transition-all border border-dark-700 hover:border-red-500/20"
                    title="Delete Job"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}

      {/* Create Job Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-lg bg-dark-900 border border-dark-700 rounded-2xl p-6 shadow-2xl relative">
            <h3 className="text-xl font-bold text-white mb-6">Create New Job Position</h3>
            
            <form onSubmit={handleCreateJob} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase text-gray-400 mb-1.5">Job Title</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Senior Python Backend Developer"
                  className="w-full bg-dark-950 border border-dark-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-brand-500 transition-all text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase text-gray-400 mb-1.5">Department</label>
                  <input
                    type="text"
                    required
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    placeholder="e.g., Engineering"
                    className="w-full bg-dark-950 border border-dark-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-brand-500 transition-all text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-gray-400 mb-1.5">Required Skills (Comma Separated)</label>
                  <input
                    type="text"
                    required
                    value={skillsInput}
                    onChange={(e) => setSkillsInput(e.target.value)}
                    placeholder="Python, FastAPI, SQL, Docker"
                    className="w-full bg-dark-950 border border-dark-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-brand-500 transition-all text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-gray-400 mb-1.5">Job Description</label>
                <textarea
                  required
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe the role responsibilities and qualifications..."
                  className="w-full bg-dark-950 border border-dark-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-brand-500 transition-all text-sm"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-dark-800">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 rounded-lg bg-dark-800 hover:bg-dark-700 border border-dark-600 text-gray-300 transition-all text-sm font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createLoading}
                  className="px-5 py-2 rounded-lg bg-brand-500 hover:bg-brand-600 active:bg-brand-700 text-white font-medium text-sm transition-all focus:outline-none shadow-lg shadow-brand-500/20 disabled:opacity-50"
                >
                  {createLoading ? 'Creating...' : 'Create Position'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default JobsPage;
