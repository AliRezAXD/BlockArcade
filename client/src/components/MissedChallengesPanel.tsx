import { useState } from 'react';
import { getChallengeHistory, getTodayDateString, generateChallengeForDate, saveChallengeHistory } from '@/lib/agentkit';
import type { ChallengeHistory, DailyChallenge } from '@/lib/agentkit';
import { Card } from './ui/card';
import { ScrollArea } from './ui/scroll-area';
import { Button } from './ui/button';
import { Trophy, Clock, Target, Coins, TrendingUp, CheckCircle2, XCircle, Circle } from 'lucide-react';
import type { BadgeData } from '@/lib/achievement-system';

interface MissedChallengesPanelProps {
  currentChallengeCompleted?: boolean;
  dailyChallenge?: DailyChallenge | null;
  onMintBadge?: (badge: BadgeData) => Promise<string | null>;
}

const getDifficultyColor = (difficulty: string): string => {
  switch (difficulty) {
    case 'easy': return '#10b981'; // green
    case 'medium': return '#f59e0b'; // orange
    case 'hard': return '#ef4444'; // red
    case 'expert': return '#8b5cf6'; // purple
    default: return '#6b7280'; // gray
  }
};

const getChallengeIcon = (type: string) => {
  switch (type) {
    case 'dodge': return Target;
    case 'collect': return Coins;
    case 'survive': return Clock;
    case 'score': return TrendingUp;
    default: return Trophy;
  }
};

const getChallengeTypeLabel = (type: string, target: number): string => {
  switch (type) {
    case 'dodge': return `Dodge ${target} knives`;
    case 'collect': return `Collect ${target} coins`;
    case 'survive': return `Survive ${target} seconds`;
    case 'score': return `Score ${target} points`;
    default: return `Reach ${target}`;
  }
};

export function MissedChallengesPanel({ currentChallengeCompleted = false, dailyChallenge = null, onMintBadge }: MissedChallengesPanelProps) {
  const history = getChallengeHistory();
  const today = getTodayDateString();
  const [mintingDate, setMintingDate] = useState<string | null>(null);
  
  // Get all dates from the last 30 days
  const last30Days: Array<{ date: string; status: 'completed' | 'missed' | 'today' }> = [];
  const todayDate = new Date();
  
  for (let i = 29; i >= 0; i--) {
    const date = new Date(todayDate);
    date.setDate(date.getDate() - i);
    const dateStr = date.toISOString().split('T')[0];
    
    const isToday = dateStr === today;
    const historyEntry = history.find(h => h.date === dateStr);
    
    if (isToday) {
      last30Days.push({
        date: dateStr,
        status: currentChallengeCompleted ? 'completed' : 'today'
      });
    } else if (historyEntry) {
      last30Days.push({
        date: dateStr,
        status: 'completed'
      });
    } else {
      last30Days.push({
        date: dateStr,
        status: 'missed'
      });
    }
  }
  
  const missedChallenges = last30Days.filter(d => d.status === 'missed');
  const completedChallenges = last30Days.filter(d => d.status === 'completed');

  return (
    <Card className="p-4 bg-gradient-to-br from-purple-50 to-pink-50 border-2 border-purple-400 shadow-lg">
      <div className="flex flex-col gap-4">
        <div className="flex items-center gap-2 border-b-2 border-purple-400 pb-2">
          <h2 className="text-lg font-bold text-purple-800">AI Daily Challenge</h2>
        </div>

        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="bg-white/80 rounded-lg p-2">
            <div className="text-2xl font-bold text-green-600">{completedChallenges.length}</div>
            <div className="text-xs text-gray-600">Completed</div>
          </div>
          <div className="bg-white/80 rounded-lg p-2">
            <div className="text-2xl font-bold text-red-600">{missedChallenges.length}</div>
            <div className="text-xs text-gray-600">Missed</div>
          </div>
          <div className="bg-white/80 rounded-lg p-2">
            <div className="text-2xl font-bold text-blue-600">30</div>
            <div className="text-xs text-gray-600">Days Shown</div>
          </div>
        </div>

        <ScrollArea className="h-[400px] pr-4">
          <div className="flex flex-col gap-2">
            {last30Days.reverse().map((entry) => {
              const historyEntry = history.find(h => h.date === entry.date);
              // Use stored challenge if available, otherwise generate for that date
              const challenge = historyEntry?.challenge || generateChallengeForDate(entry.date);
              const IconComponent = getChallengeIcon(challenge.type);
              const difficultyColor = getDifficultyColor(challenge.difficulty);
              
              return (
                <Card 
                  key={entry.date}
                  className={`p-3 transition-all ${
                    entry.status === 'completed' 
                      ? 'bg-green-50 border-green-300' 
                      : entry.status === 'today'
                      ? 'bg-blue-50 border-blue-400 border-2'
                      : 'bg-gray-50 border-gray-200 opacity-60'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      {entry.status === 'completed' ? (
                        <CheckCircle2 className="h-5 w-5 text-green-600 flex-shrink-0" />
                      ) : entry.status === 'today' ? (
                        <Circle className="h-5 w-5 text-blue-600 flex-shrink-0" />
                      ) : (
                        <XCircle className="h-5 w-5 text-red-400 flex-shrink-0" />
                      )}
                      
                      <div className="flex flex-col min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-semibold text-gray-700">
                            {entry.date === today ? 'Today' : new Date(entry.date + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                          </span>
                          <span 
                            className="text-xs font-bold px-2 py-0.5 rounded-full text-white capitalize"
                            style={{ backgroundColor: difficultyColor }}
                          >
                            {challenge.difficulty}
                          </span>
                        </div>
                        
                        <div className="flex items-center gap-1 text-xs text-gray-600">
                          <IconComponent className="h-3 w-3" />
                          <span className="truncate">{getChallengeTypeLabel(challenge.type, challenge.target)}</span>
                        </div>
                        
                        {historyEntry?.mintTx && (
                          <div className="text-xs text-green-600 font-medium mt-0.5">
                            🏆 NFT Claimed
                          </div>
                        )}
                      </div>
                    </div>
                    
                    <div className="flex flex-col items-end gap-1">
                      <div className="text-xs text-gray-500 text-right flex-shrink-0">
                        {challenge.reward}
                      </div>
                      
                      {entry.date === today && entry.status === 'completed' && !historyEntry?.mintTx && onMintBadge && (
                        <Button
                          onClick={async () => {
                            setMintingDate(entry.date);
                            const challengeBadge: BadgeData = {
                              id: `challenge_${entry.date}`,
                              type: 'games',
                              achievement: 'Challenge_Completed' as any,
                              name: challenge.reward,
                              description: `Completed daily ${challenge.type} challenge!`,
                              icon: '🤖',
                              threshold: challenge.target,
                              unlocked: true,
                              unlockedAt: Date.now(),
                            };
                            const signature = await onMintBadge(challengeBadge);
                            if (signature) {
                              // Save mint transaction to challenge history
                              saveChallengeHistory(challenge, signature);
                              console.log('✅ Challenge badge minted and saved to history:', signature);
                            }
                            setMintingDate(null);
                          }}
                          disabled={mintingDate === entry.date}
                          style={{
                            backgroundColor: '#FFD700',
                            color: '#000',
                            fontWeight: 'bold',
                            padding: '6px 12px',
                            fontSize: '11px',
                            cursor: mintingDate === entry.date ? 'not-allowed' : 'pointer',
                            opacity: mintingDate === entry.date ? 0.6 : 1
                          }}
                        >
                          {mintingDate === entry.date ? '⏳ Minting...' : '🎨 Mint Badge'}
                        </Button>
                      )}
                      {entry.status === 'missed' && (
                        <div className="text-xs text-gray-400 italic mt-1">
                          Missed
                        </div>
                      )}
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        </ScrollArea>
      </div>
    </Card>
  );
}
