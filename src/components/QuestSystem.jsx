import React from 'react';
import { useFlywheel } from '../context/FlywheelContext';
import { Trophy, CheckCircle2, Circle, Star, Award } from 'lucide-react';

export default function QuestSystem() {
  const { quests, walletConnected } = useFlywheel();

  const completedCount = quests.filter((q) => q.completed).length;

  return (
    <div className="w-full glass-panel border border-purple-500/15 rounded-3xl p-6 relative overflow-hidden flex flex-col justify-between h-full">
      {/* Background radial glow */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/5 blur-3xl pointer-events-none"></div>

      <div>
        {/* Header */}
        <div className="flex justify-between items-center mb-5">
          <div className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-purple-400" />
            <div>
              <h3 className="text-lg font-bold text-white tracking-wide">Ecosystem Missions</h3>
              <p className="text-xs text-slate-400">Interact to validate financial structures</p>
            </div>
          </div>
          <span className="text-[10px] font-mono font-bold text-purple-400 bg-purple-950/40 border border-purple-500/20 px-2 py-0.5 rounded-lg">
            {completedCount} / {quests.length} COMPLETE
          </span>
        </div>

        {/* Quest List */}
        <div className="space-y-3.5">
          {quests.map((quest) => {
            const isCompleted = quest.completed;
            return (
              <div
                key={quest.id}
                className={`p-3 border rounded-2xl transition-all ${
                  isCompleted
                    ? 'bg-purple-950/10 border-purple-500/30 shadow-md'
                    : 'bg-slate-950/20 border-slate-900'
                }`}
                id={`quest-item-${quest.id}`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-2.5">
                    {/* Checkbox Icon */}
                    <div className="mt-0.5 flex-shrink-0">
                      {isCompleted ? (
                        <CheckCircle2 className="w-4 h-4 text-purple-400 fill-purple-950/40" />
                      ) : (
                        <Circle className="w-4 h-4 text-slate-600" />
                      )}
                    </div>

                    <div>
                      <h4 className={`text-xs font-bold ${isCompleted ? 'text-white' : 'text-slate-300'}`}>
                        {quest.title}
                      </h4>
                      <p className="text-[10px] text-slate-500 mt-0.5 leading-snug">
                        {quest.description}
                      </p>
                    </div>
                  </div>

                  {/* Reward Badge */}
                  <div className="flex-shrink-0">
                    <span className={`text-[9px] font-mono font-semibold px-2 py-0.5 rounded-md border flex items-center gap-1 ${
                      isCompleted
                        ? 'bg-purple-500/10 border-purple-400/25 text-purple-300'
                        : 'bg-slate-900 border-slate-800 text-slate-400'
                    }`}>
                      <Award className="w-3 h-3 text-purple-400" />
                      {quest.reward.split(' ')[0]}
                    </span>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="mt-2.5 flex items-center gap-3">
                  <div className="flex-1 bg-slate-900 rounded-full h-1 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        isCompleted ? 'bg-gradient-to-r from-purple-500 to-blue-500' : 'bg-slate-700'
                      }`}
                      style={{ width: `${(quest.progress / quest.max) * 100}%` }}
                    ></div>
                  </div>
                  <span className="text-[8px] font-mono text-slate-500">
                    {quest.progress}/{quest.max}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Footer hint */}
      {!walletConnected && (
        <div className="mt-4 p-2 bg-slate-900/60 border border-slate-900 rounded-xl text-[10px] text-slate-500 text-center font-mono">
          Connect wallet to begin validation milestones
        </div>
      )}
    </div>
  );
}
