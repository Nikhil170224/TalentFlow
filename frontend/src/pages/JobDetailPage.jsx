import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import client from '../api/client';
import KanbanBoard from '../components/KanbanBoard';
import RankedCandidates from '../components/RankedCandidates';
import CandidateModal from '../components/CandidateModal';
import EditCandidateModal from '../components/EditCandidateModal';
import { ArrowLeft, UserPlus, Sparkles, LayoutGrid, ListOrdered, Briefcase, MapPin, Tag } from 'lucide-react';

const JobDetailPage = () => {
  const { id } = useParams();
  const [job, setJob] = useState(null);
  const [applications, setApplications] = useState(null);
  const [rankedCandidates, setRankedCandidates] = useState([]);
  const [activeTab, setActiveTab] = useState('kanban'); // 'kanban' or 'ranked'
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showAddCandidateModal, setShowAddCandidateModal] = useState(false);
  const [editingCandidate, setEditingCandidate] = useState(null);

  const handleDeleteCandidate = async (candidateId) => {
    if (
      window.confirm(
        "Are you sure you want to delete this candidate? This will also remove them from all job pipelines."
      )
    ) {
      try {
        await client.delete(`/candidates/${candidateId}`);
        handleUpdate();
      } catch (err) {
        console.error(err);
        alert(err.response?.data?.detail || "Failed to delete candidate.");
      }
    }
  };

  useEffect(() => {
    fetchData();
  }, [id]);

  const fetchData = async () => {
    setLoading(true);
    setError('');
    try {
      // 1. Fetch Job Info
      const jobResponse = await client.get(`/jobs/${id}`);
      setJob(jobResponse.data);

      // 2. Fetch Applications grouped by Stage for Kanban Board
      const appsResponse = await client.get(`/applications?job_id=${id}`);
      setApplications(appsResponse.data);

      // 3. Fetch Ranked Candidates List
      const rankedResponse = await client.get(`/jobs/${id}/ranked-candidates`);
      setRankedCandidates(rankedResponse.data);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch job data. Ensure backend is running.');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async () => {
    try {
      const appsResponse = await client.get(`/applications?job_id=${id}`);
      setApplications(appsResponse.data);

      const rankedResponse = await client.get(`/jobs/${id}/ranked-candidates`);
      setRankedCandidates(rankedResponse.data);
    } catch (err) {
      console.error('Error refreshing job details:', err);
    }
  };

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center py-20">
        <div className="w-10 h-10 border-4 border-brand-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (error || !job) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-8 w-full flex-1 flex flex-col items-center justify-center text-center">
        <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-xl max-w-md mb-6">
          {error || 'Job not found.'}
        </div>
        <Link to="/" className="inline-flex items-center gap-2 text-brand-500 hover:underline">
          <ArrowLeft className="w-4 h-4" /> Back to Dashboard
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-8 w-full flex-1 flex flex-col">
      
      {/* Back to Jobs Link */}
      <Link to="/" className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-gray-400 hover:text-white mb-6 transition-colors">
        <ArrowLeft className="w-4 h-4" />
        Back to Active Jobs
      </Link>

      {/* Job Info Header Panel */}
      <div className="bg-dark-900 border border-dark-700 rounded-2xl p-6 mb-8 relative overflow-hidden">
        <div className="absolute -right-12 -bottom-12 text-brand-500/5"><Briefcase className="w-48 h-48" /></div>
        
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-6 relative z-10">
          <div>
            <div className="flex items-center gap-3 flex-wrap">
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-brand-500/10 text-brand-400 border border-brand-500/20">
                {job.department}
              </span>
              <span className="text-xs bg-dark-800 text-gray-400 px-2 py-0.5 rounded border border-dark-700">
                STATUS: {job.status.toUpperCase()}
              </span>
            </div>
            
            <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight mt-3">{job.title}</h1>
            
            <p className="text-sm text-gray-400 mt-4 max-w-3xl leading-relaxed">{job.description}</p>
            
            {/* Required Skills Badges */}
            <div className="flex flex-wrap items-center gap-2 mt-6">
              <span className="text-xs font-semibold text-gray-500 mr-2 flex items-center gap-1">
                <Tag className="w-3.5 h-3.5" /> Required Skills:
              </span>
              {job.required_skills.map((skill, index) => (
                <span
                  key={index}
                  className="text-xs font-medium bg-dark-800 text-gray-300 px-2.5 py-1 rounded border border-dark-700"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>

          <button
            onClick={() => setShowAddCandidateModal(true)}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-brand-500 hover:bg-brand-600 text-white font-semibold text-sm transition-all focus:outline-none shadow-lg shadow-brand-500/20 active:scale-95 shrink-0 self-start"
          >
            <UserPlus className="w-4 h-4" />
            Add Candidate
          </button>
        </div>
      </div>

      {/* Tabs & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-dark-800 pb-4 mb-6 shrink-0">
        <div className="flex gap-2 bg-dark-900 border border-dark-700 p-1.5 rounded-xl self-start">
          <button
            onClick={() => setActiveTab('kanban')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
              activeTab === 'kanban'
                ? 'bg-brand-500 text-white shadow-md'
                : 'text-gray-400 hover:text-white hover:bg-dark-800'
            }`}
          >
            <LayoutGrid className="w-4 h-4" />
            Kanban Board
          </button>
          <button
            onClick={() => setActiveTab('ranked')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
              activeTab === 'ranked'
                ? 'bg-brand-500 text-white shadow-md'
                : 'text-gray-400 hover:text-white hover:bg-dark-800'
            }`}
          >
            <ListOrdered className="w-4 h-4" />
            Ranked Candidates
          </button>
        </div>
      </div>

      {/* Dynamic Tab Content */}
      <div className="flex-1 flex flex-col">
        {activeTab === 'kanban' ? (
          <KanbanBoard
            applications={applications}
            onUpdate={handleUpdate}
            onEditCandidate={(candidate) => setEditingCandidate(candidate)}
            onDeleteCandidate={handleDeleteCandidate}
          />
        ) : (
          <RankedCandidates
            candidates={rankedCandidates}
            requiredSkills={job.required_skills}
            onUpdate={handleUpdate}
            onEditCandidate={(candidate) => setEditingCandidate(candidate)}
            onDeleteCandidate={handleDeleteCandidate}
          />
        )}
      </div>

      {/* Candidate Modal */}
      <CandidateModal
        isOpen={showAddCandidateModal}
        onClose={() => setShowAddCandidateModal(false)}
        jobId={id}
        onSuccess={handleUpdate}
      />

      {/* Edit Candidate Modal */}
      <EditCandidateModal
        isOpen={!!editingCandidate}
        candidate={editingCandidate}
        onClose={() => setEditingCandidate(null)}
        onSuccess={handleUpdate}
      />

    </div>
  );
};

export default JobDetailPage;
