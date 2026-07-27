import React, { useState } from 'react';
import client from '../api/client';
import { BrainCircuit, Award, ChevronRight, User, Sparkles, Edit, Trash2 } from 'lucide-react';

const STAGES = ['SOURCED', 'SCREENED', 'INTERVIEW', 'OFFER', 'REJECTED', 'HIRED'];

const STAGE_LABELS = {
  SOURCED: 'Sourced',
  SCREENED: 'Screened',
  INTERVIEW: 'Interview',
  OFFER: 'Offer',
  REJECTED: 'Rejected',
  HIRED: 'Hired',
};

const KanbanBoard = ({ applications, onUpdate, onEditCandidate, onDeleteCandidate }) => {
  const [matchingAppId, setMatchingAppId] = useState(null);

  const handleDragStart = (e, appId) => {
    e.dataTransfer.setData('text/plain', appId.toString());
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = async (e, targetStage) => {
    e.preventDefault();
    const appId = e.dataTransfer.getData('text/plain');
    if (!appId) return;

    try {
      await client.patch(`/applications/${appId}/stage`, {
        stage: targetStage,
      });
      onUpdate();
    } catch (err) {
      console.error('Failed to update stage:', err);
      alert('Error updating candidate stage.');
    }
  };

  const handleComputeMatch = async (appId) => {
    setMatchingAppId(appId);
    try {
      await client.post(`/applications/${appId}/compute-match`);
      onUpdate();
    } catch (err) {
      console.error('Failed to compute match:', err);
      alert('Error triggering AI Match Engine.');
    } finally {
      setMatchingAppId(null);
    }
  };

  const getScoreColor = (score) => {
    if (score === null || score === undefined) return 'text-gray-400 bg-gray-500/10 border-gray-500/20';
    if (score >= 70) return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20';
    if (score >= 40) return 'text-yellow-400 bg-yellow-500/10 border-yellow-500/20';
    return 'text-red-400 bg-red-500/10 border-red-500/20';
  };

  return (
    <div className="flex-1 flex gap-4 overflow-x-auto pb-6 select-none min-h-[500px]">
      {STAGES.map((stage) => {
        const stageApps = applications[stage] || [];
        return (
          <div
            key={stage}
            onDragOver={handleDragOver}
            onDrop={(e) => handleDrop(e, stage)}
            className="flex-1 min-w-[280px] bg-dark-900/60 border border-dark-700/60 rounded-xl p-4 flex flex-col max-h-[70vh]"
          >
            {/* Column Header */}
            <div className="flex items-center justify-between mb-4 shrink-0">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-brand-500"></span>
                <h4 className="text-sm font-bold text-white uppercase tracking-wider">{STAGE_LABELS[stage]}</h4>
              </div>
              <span className="text-xs font-semibold px-2 py-0.5 bg-dark-800 text-gray-400 rounded-md border border-dark-700">
                {stageApps.length}
              </span>
            </div>

            {/* Cards Container */}
            <div className="flex-1 overflow-y-auto space-y-3 pr-1 scrollbar">
              {stageApps.length === 0 ? (
                <div className="h-24 flex items-center justify-center border border-dashed border-dark-800 rounded-lg text-center p-4">
                  <p className="text-xs text-gray-600">Drag candidates here</p>
                </div>
              ) : (
                stageApps.map((app) => (
                  <div
                    key={app.id}
                    draggable
                    onDragStart={(e) => handleDragStart(e, app.id)}
                    className="bg-dark-900 hover:bg-dark-850 border border-dark-700 hover:border-dark-600 rounded-lg p-4 cursor-grab active:cursor-grabbing shadow transition-all hover:shadow-brand-500/5 group"
                  >
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <User className="w-3.5 h-3.5 text-gray-500 shrink-0" />
                        <h5 className="text-sm font-bold text-white truncate group-hover:text-brand-400 transition-colors">
                          {app.candidate.name}
                        </h5>
                      </div>
                      
                      {/* Score Badge */}
                      {app.match_score !== null ? (
                        <span
                          className={`text-xs font-bold px-2 py-0.5 rounded-full border flex items-center gap-0.5 shrink-0 ${getScoreColor(
                            app.match_score
                          )}`}
                          title="AI Fit Match Score"
                        >
                          <Sparkles className="w-2.5 h-2.5" />
                          {Math.round(app.match_score)}%
                        </span>
                      ) : (
                        <button
                          onClick={() => handleComputeMatch(app.id)}
                          disabled={matchingAppId === app.id}
                          className="text-[10px] font-bold text-brand-400 hover:text-brand-300 bg-brand-500/10 hover:bg-brand-500/20 px-2 py-0.5 rounded border border-brand-500/20 flex items-center gap-1 transition-all active:scale-95 disabled:opacity-50 shrink-0"
                        >
                          {matchingAppId === app.id ? (
                            <span className="w-2.5 h-2.5 border-2 border-brand-400 border-t-transparent rounded-full animate-spin"></span>
                          ) : (
                            <BrainCircuit className="w-3 h-3" />
                          )}
                          AI Match
                        </button>
                      )}
                    </div>

                    <p className="text-[11px] text-gray-400 truncate mb-3">
                      {app.candidate.email}
                    </p>

                    {/* Candidate Skills */}
                    <div className="flex flex-wrap gap-1">
                      {app.candidate.skills.slice(0, 3).map((skill, i) => (
                        <span
                          key={i}
                          className="text-[10px] bg-dark-800 text-gray-300 px-1.5 py-0.5 rounded border border-dark-700 truncate max-w-[80px]"
                        >
                          {skill}
                        </span>
                      ))}
                      {app.candidate.skills.length > 3 && (
                        <span className="text-[10px] text-gray-500 px-1 py-0.5">
                          +{app.candidate.skills.length - 3}
                        </span>
                      )}
                    </div>
                    
                    {app.notes && (
                      <p className="text-[10px] text-gray-500 mt-3 border-t border-dark-800 pt-2 line-clamp-1 italic">
                        "{app.notes}"
                      </p>
                    )}

                    <div className="flex justify-end gap-2 mt-3 pt-2 border-t border-dark-850 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onEditCandidate(app.candidate);
                        }}
                        className="p-1 hover:bg-dark-800 text-gray-400 hover:text-brand-400 rounded transition-colors"
                        title="Edit Candidate"
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeleteCandidate(app.candidate.id);
                        }}
                        className="p-1 hover:bg-dark-800 text-gray-400 hover:text-red-400 rounded transition-colors"
                        title="Delete Candidate"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default KanbanBoard;
