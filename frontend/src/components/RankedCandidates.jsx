import React, { useState } from 'react';
import client from '../api/client';
import { AlertCircle, BrainCircuit, Sparkles, Check, X, Phone, Mail, Edit, Trash2 } from 'lucide-react';

const RankedCandidates = ({ candidates, requiredSkills, onUpdate, onEditCandidate, onDeleteCandidate }) => {
  const [loadingAppId, setLoadingAppId] = useState(null);

  const handleComputeMatch = async (appId) => {
    setLoadingAppId(appId);
    try {
      await client.post(`/applications/${appId}/compute-match`);
      onUpdate();
    } catch (err) {
      console.error(err);
      alert('Failed to calculate AI match score.');
    } finally {
      setLoadingAppId(null);
    }
  };

  const getScoreBadgeStyle = (score) => {
    if (score === null || score === undefined) return 'bg-gray-500/10 text-gray-400 border-gray-500/20';
    if (score >= 70) return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
    if (score >= 40) return 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20';
    return 'bg-red-500/10 text-red-400 border-red-500/20';
  };

  return (
    <div className="bg-dark-900 border border-dark-700 rounded-xl overflow-hidden shadow-xl">
      <div className="p-6 border-b border-dark-800 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-brand-500" />
            Ranked Candidate Matches
          </h3>
          <p className="text-xs text-gray-400 mt-1">
            Candidates sorted by TF-IDF cosine similarity fit percentage. Missing required skills are highlighted below.
          </p>
        </div>
      </div>

      {candidates.length === 0 ? (
        <div className="p-12 text-center text-gray-500">
          <AlertCircle className="w-10 h-10 mx-auto mb-3 text-gray-600" />
          <p className="text-sm font-medium">No candidates applied to this job yet.</p>
          <p className="text-xs text-gray-600 mt-1">Upload a resume to kickstart the matching process.</p>
        </div>
      ) : (
        <div className="divide-y divide-dark-800">
          {candidates.map((cand, index) => {
            const hasScore = cand.match_score !== null && cand.match_score !== undefined;
            
            // Heuristic matching: find which skills are matched vs missing
            const matchedSkills = [];
            const missingSkills = [];
            
            requiredSkills.forEach((skill) => {
              // Case insensitive lookups
              const isMatched = cand.skills.some(
                (s) => s.toLowerCase() === skill.toLowerCase()
              );
              if (isMatched) {
                matchedSkills.push(skill);
              } else {
                missingSkills.push(skill);
              }
            });

            return (
              <div key={cand.candidate_id} className="p-6 hover:bg-dark-850/40 transition-all flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
                
                {/* Ranking & Contact Info */}
                <div className="flex items-start gap-4 min-w-0">
                  <div className="w-8 h-8 rounded-lg bg-dark-800 border border-dark-700 flex items-center justify-center font-bold text-sm text-gray-400 shrink-0 mt-1">
                    #{index + 1}
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-base font-bold text-white">{cand.name}</h4>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 mt-2 text-xs text-gray-400">
                      <span className="flex items-center gap-1">
                        <Mail className="w-3.5 h-3.5 text-gray-500" />
                        {cand.email}
                      </span>
                      {cand.phone && (
                        <span className="flex items-center gap-1">
                          <Phone className="w-3.5 h-3.5 text-gray-500" />
                          {cand.phone}
                        </span>
                      )}
                      <span className="px-2 py-0.5 rounded bg-dark-800 border border-dark-700 font-semibold text-[10px] text-gray-300">
                        STAGE: {cand.stage}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Match evaluation grids */}
                <div className="flex-1 max-w-xl grid grid-cols-1 sm:grid-cols-2 gap-4">
                  
                  {/* Matched Skills */}
                  <div>
                    <span className="block text-[10px] font-semibold text-emerald-400 uppercase tracking-wider mb-2 flex items-center gap-1">
                      <Check className="w-3 h-3 text-emerald-400" />
                      Matched Skills ({matchedSkills.length})
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {matchedSkills.length === 0 ? (
                        <span className="text-[10px] text-gray-600">None matched</span>
                      ) : (
                        matchedSkills.map((s, i) => (
                          <span key={i} className="text-[10px] font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded">
                            {s}
                          </span>
                        ))
                      )}
                    </div>
                  </div>

                  {/* Missing Skills */}
                  <div>
                    <span className="block text-[10px] font-semibold text-red-400 uppercase tracking-wider mb-2 flex items-center gap-1">
                      <X className="w-3 h-3 text-red-400" />
                      Missing Skills ({missingSkills.length})
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {missingSkills.length === 0 ? (
                        <span className="text-[10px] text-emerald-400">Perfect Fit!</span>
                      ) : (
                        missingSkills.map((s, i) => (
                          <span key={i} className="text-[10px] font-medium bg-red-500/10 text-red-400 border border-red-500/20 px-2 py-0.5 rounded">
                            {s}
                          </span>
                        ))
                      )}
                    </div>
                  </div>

                </div>

                {/* Score & Calculation Trigger */}
                <div className="flex items-center gap-3 shrink-0 self-end lg:self-center">
                  {hasScore ? (
                    <div className={`border p-4 rounded-xl text-center min-w-[100px] flex flex-col justify-center items-center ${getScoreBadgeStyle(cand.match_score)}`}>
                      <span className="text-2xl font-extrabold tracking-tight">
                        {Math.round(cand.match_score)}%
                      </span>
                      <span className="text-[9px] uppercase font-bold tracking-wider mt-1 block">
                        Match Score
                      </span>
                    </div>
                  ) : (
                    <div className="border border-dark-700 bg-dark-950/40 p-4 rounded-xl text-center min-w-[100px] flex flex-col justify-center items-center">
                      <span className="text-sm font-bold text-gray-500">Uncalculated</span>
                    </div>
                  )}

                   <button
                    onClick={() => onEditCandidate({ id: cand.candidate_id })}
                    className="p-3 bg-dark-800 hover:bg-dark-750 text-gray-300 hover:text-brand-400 rounded-lg border border-dark-600 transition-all focus:outline-none flex items-center justify-center"
                    title="Edit Candidate"
                  >
                    <Edit className="w-5 h-5" />
                  </button>

                  <button
                    onClick={() => onDeleteCandidate(cand.candidate_id)}
                    className="p-3 bg-dark-800 hover:bg-dark-750 text-gray-300 hover:text-red-400 rounded-lg border border-dark-600 transition-all focus:outline-none flex items-center justify-center"
                    title="Delete Candidate"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>

                  <button
                    onClick={() => handleComputeMatch(cand.application_id)}
                    disabled={loadingAppId === cand.application_id}
                    className="p-3 bg-dark-800 hover:bg-dark-750 text-gray-300 hover:text-white rounded-lg border border-dark-600 transition-all focus:outline-none flex items-center justify-center disabled:opacity-50"
                    title="Recalculate AI Match"
                  >
                    {loadingAppId === cand.application_id ? (
                      <span className="w-5 h-5 border-2 border-brand-500 border-t-transparent rounded-full animate-spin"></span>
                    ) : (
                      <BrainCircuit className="w-5 h-5" />
                    )}
                  </button>
                </div>

              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default RankedCandidates;
