import { useState } from 'react';
import { Calendar } from '@/components/ui/calendar';
import { Card } from '@/components/ui/card';
import { 
  getCompletedChallengeDates, 
  getChallengeHistoryForDate,
  getTodayDateString,
  type ChallengeHistory 
} from '@/lib/agentkit';
import { Trophy, Lock, Target } from 'lucide-react';

interface DailyChallengeCalendarProps {
  currentChallengeAccepted?: boolean;
  currentChallengeCompleted?: boolean;
}

// Helper to convert Date to YYYY-MM-DD string using local time
function dateToLocalString(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

// Helper to convert YYYY-MM-DD string to local Date object
function localStringToDate(dateStr: string): Date {
  const [year, month, day] = dateStr.split('-').map(Number);
  return new Date(year, month - 1, day);
}

export function DailyChallengeCalendar({ 
  currentChallengeAccepted = false,
  currentChallengeCompleted = false 
}: DailyChallengeCalendarProps) {
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const [selectedHistory, setSelectedHistory] = useState<ChallengeHistory | null>(null);
  
  const completedDates = getCompletedChallengeDates();
  const today = getTodayDateString();

  // Convert completed date strings to Date objects for calendar highlighting
  // Parse as local dates to avoid UTC timezone shifts
  const completedDateObjects = completedDates.map(localStringToDate);

  const handleDayClick = (date: Date | undefined) => {
    if (!date) return;
    
    setSelectedDate(date);
    
    // Format date to YYYY-MM-DD using local time
    const dateStr = dateToLocalString(date);
    const history = getChallengeHistoryForDate(dateStr);
    setSelectedHistory(history);
  };

  const getDayStatus = (dateStr: string): 'completed' | 'today' | 'future' | 'missed' => {
    const date = localStringToDate(dateStr);
    const nowDate = localStringToDate(today);
    
    if (dateStr === today) {
      return currentChallengeCompleted ? 'completed' : 'today';
    }
    
    if (completedDates.includes(dateStr)) {
      return 'completed';
    }
    
    if (date > nowDate) {
      return 'future';
    }
    
    return 'missed';
  };

  const selectedDateStr = selectedDate ? dateToLocalString(selectedDate) : '';
  const dayStatus = selectedDateStr ? getDayStatus(selectedDateStr) : 'future';

  return (
    <Card className="p-4 bg-gradient-to-br from-yellow-50 to-orange-50 border-2 border-yellow-400 shadow-lg">
      <div className="flex flex-col gap-4">
        <div className="flex items-center gap-2 border-b-2 border-yellow-400 pb-2">
          <Trophy className="h-5 w-5 text-yellow-600" />
          <h3 className="text-lg font-bold text-yellow-900">Daily AI Challenges</h3>
        </div>
        
        <Calendar
          mode="single"
          selected={selectedDate}
          onSelect={handleDayClick}
          modifiers={{
            completed: completedDateObjects,
          }}
          modifiersClassNames={{
            completed: 'bg-green-500 text-white hover:bg-green-600 font-bold',
          }}
          className="rounded-md border-2 border-yellow-300 bg-white"
        />

        {/* Legend */}
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 rounded-full bg-green-500"></div>
            <span className="text-gray-700">Completed</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 rounded-full bg-blue-500"></div>
            <span className="text-gray-700">Today</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 rounded-full bg-gray-300"></div>
            <span className="text-gray-700">Missed</span>
          </div>
          <div className="flex items-center gap-1">
            <Lock className="w-3 h-3 text-gray-400" />
            <span className="text-gray-700">Locked</span>
          </div>
        </div>

        {/* Selected day info */}
        {selectedDate && (
          <div className="p-3 bg-white rounded-lg border-2 border-yellow-300">
            <div className="font-semibold text-yellow-900 mb-2">
              {selectedDate.toLocaleDateString('en-US', { 
                month: 'long', 
                day: 'numeric', 
                year: 'numeric' 
              })}
            </div>
            
            {dayStatus === 'completed' && (
              <div className="flex items-start gap-2">
                <Trophy className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
                <div>
                  <div className="font-medium text-green-700">Challenge Completed!</div>
                  {selectedHistory && (
                    <div className="text-sm text-gray-600 mt-1">
                      <div className="capitalize">{selectedHistory.challenge.type} Challenge</div>
                      <div className="text-xs text-gray-500 mt-1">
                        Reward: {selectedHistory.challenge.reward}
                      </div>
                      {selectedHistory.mintTx && (
                        <div className="text-xs text-blue-600 mt-1 truncate">
                          NFT Minted ✓
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}
            
            {dayStatus === 'today' && (
              <div className="flex items-start gap-2">
                <Target className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
                <div>
                  <div className="font-medium text-blue-700">
                    {currentChallengeAccepted ? 'Challenge Active' : 'Challenge Available'}
                  </div>
                  <div className="text-sm text-gray-600">
                    {currentChallengeAccepted 
                      ? 'Complete the challenge to earn your NFT!' 
                      : 'Open and accept today\'s challenge'}
                  </div>
                </div>
              </div>
            )}
            
            {dayStatus === 'future' && (
              <div className="flex items-start gap-2">
                <Lock className="h-5 w-5 text-gray-400 flex-shrink-0 mt-0.5" />
                <div>
                  <div className="font-medium text-gray-600">Locked</div>
                  <div className="text-sm text-gray-500">
                    Come back on this day to unlock the challenge
                  </div>
                </div>
              </div>
            )}
            
            {dayStatus === 'missed' && (
              <div className="flex items-start gap-2">
                <div className="h-5 w-5 rounded-full bg-gray-300 flex-shrink-0 mt-0.5"></div>
                <div>
                  <div className="font-medium text-gray-600">Challenge Missed</div>
                  <div className="text-sm text-gray-500">
                    This challenge has expired
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </Card>
  );
}
