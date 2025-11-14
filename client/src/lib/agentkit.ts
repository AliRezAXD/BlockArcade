/**
 * Mock CARV Agentkit for Daily AI Challenges
 * Generates daily challenges with AI-powered tips and targets
 */

export type ChallengeType = 'dodge' | 'collect' | 'survive' | 'score';

export interface DailyChallenge {
  type: ChallengeType;
  target: number;
  aiTip: string;
  reward: string;
  difficulty: 'easy' | 'medium' | 'hard';
}

const CHALLENGE_TEMPLATES = [
  // Dodge challenges
  {
    type: 'dodge' as ChallengeType,
    target: 50,
    aiTip: 'Focus on timing! Curved knives ahead.',
    reward: 'Daily Dodger Badge',
    difficulty: 'easy' as const,
  },
  {
    type: 'dodge' as ChallengeType,
    target: 100,
    aiTip: 'Watch for patterns! Knives come in waves.',
    reward: 'Wave Master Badge',
    difficulty: 'medium' as const,
  },
  {
    type: 'dodge' as ChallengeType,
    target: 200,
    aiTip: 'Stay sharp! Speed increases with score.',
    reward: 'Dodge Legend Badge',
    difficulty: 'hard' as const,
  },
  
  // Collect challenges
  {
    type: 'collect' as ChallengeType,
    target: 10,
    aiTip: 'Coins multiply your score! Collect wisely.',
    reward: 'Coin Hunter Badge',
    difficulty: 'easy' as const,
  },
  {
    type: 'collect' as ChallengeType,
    target: 20,
    aiTip: 'Each coin boosts score by 50%! Chain them.',
    reward: 'Coin Master Badge',
    difficulty: 'medium' as const,
  },
  {
    type: 'collect' as ChallengeType,
    target: 35,
    aiTip: 'Perfect timing! Jump high for elevated coins.',
    reward: 'Coin Emperor Badge',
    difficulty: 'hard' as const,
  },
  
  // Survive challenges
  {
    type: 'survive' as ChallengeType,
    target: 60,
    aiTip: 'Patience wins! Survive 60 seconds.',
    reward: 'Survivor Badge',
    difficulty: 'medium' as const,
  },
  {
    type: 'survive' as ChallengeType,
    target: 120,
    aiTip: 'Endurance test! Keep dodging for 2 minutes.',
    reward: 'Endurance Champion Badge',
    difficulty: 'hard' as const,
  },
  
  // Score challenges
  {
    type: 'score' as ChallengeType,
    target: 300,
    aiTip: 'Score multiplier active! Collect coins first.',
    reward: 'Score Chaser Badge',
    difficulty: 'medium' as const,
  },
  {
    type: 'score' as ChallengeType,
    target: 500,
    aiTip: 'Maximize your multiplier! Coins are key.',
    reward: 'High Scorer Badge',
    difficulty: 'hard' as const,
  },
];

/**
 * Generates a daily challenge based on the current date
 * Uses date as seed for consistent daily challenges
 */
export function generateChallenge(): DailyChallenge {
  const today = new Date();
  const dateString = `${today.getFullYear()}-${today.getMonth() + 1}-${today.getDate()}`;
  
  // Use date as seed for deterministic challenge selection
  const seed = dateString.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  const index = seed % CHALLENGE_TEMPLATES.length;
  
  return CHALLENGE_TEMPLATES[index];
}

/**
 * Generates a daily challenge for a specific date (YYYY-MM-DD format)
 * Uses date as seed for deterministic challenge selection
 */
export function generateChallengeForDate(dateString: string): DailyChallenge {
  // Parse the date string to get year, month, day
  const [year, month, day] = dateString.split('-').map(Number);
  const unpadded = `${year}-${month}-${day}`;
  
  // Use date as seed for deterministic challenge selection
  const seed = unpadded.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  const index = seed % CHALLENGE_TEMPLATES.length;
  
  return CHALLENGE_TEMPLATES[index];
}

/**
 * Get today's date string for comparison
 */
export function getTodayDateString(): string {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export type ChallengeStatus = 'unseen' | 'previewed' | 'accepted' | 'completed' | 'dismissed';

export interface DailyChallengeState {
  date: string;
  status: ChallengeStatus;
  seenAt?: number;
  acceptedAt?: number;
  completedAt?: number;
  suggestionDismissed?: boolean;
}

const STORAGE_KEY = 'dailyChallengeState';

/**
 * Get the current daily challenge state, resetting if date has changed
 */
export function getChallengeState(): DailyChallengeState {
  const today = getTodayDateString();
  const stored = localStorage.getItem(STORAGE_KEY);
  
  if (stored) {
    try {
      const state: DailyChallengeState = JSON.parse(stored);
      if (state.date === today) {
        return state;
      }
    } catch (e) {
      console.warn('Failed to parse challenge state, resetting');
    }
  }
  
  const newState: DailyChallengeState = {
    date: today,
    status: 'unseen',
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(newState));
  return newState;
}

/**
 * Update the challenge state
 */
function updateChallengeState(updates: Partial<DailyChallengeState>): void {
  const current = getChallengeState();
  const updated = { ...current, ...updates };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
}

/**
 * Mark challenge as previewed (user opened the modal)
 */
export function markChallengePreviewed(): void {
  updateChallengeState({
    status: 'previewed',
    seenAt: Date.now(),
  });
}

/**
 * Mark challenge as accepted (user clicked accept)
 */
export function markChallengeAccepted(): void {
  const current = getChallengeState();
  if (current.status === 'completed') {
    console.log('Daily challenge already completed today; ignoring accept.');
    return;
  }
  updateChallengeState({
    status: 'accepted',
    acceptedAt: Date.now(),
    suggestionDismissed: false,
  });
}

/**
 * Mark challenge as completed (user finished the challenge in-game)
 */
export function markChallengeCompleted(): void {
  updateChallengeState({
    status: 'completed',
    completedAt: Date.now(),
  });
}

/**
 * Mark challenge suggestion as dismissed (user closed auto-suggestion)
 */
export function dismissChallengeSuggestion(): void {
  const current = getChallengeState();
  updateChallengeState({
    status: current.status === 'unseen' ? 'previewed' : current.status,
    suggestionDismissed: true,
    seenAt: current.seenAt || Date.now(),
  });
}

/**
 * Mark challenge as explicitly dismissed/skipped
 */
export function markChallengeSkipped(): void {
  updateChallengeState({
    status: 'dismissed',
  });
}

/**
 * Check if challenge should auto-show after first game
 */
export function shouldShowChallengeSuggestion(): boolean {
  const state = getChallengeState();
  return state.status === 'unseen' && !state.suggestionDismissed;
}

/**
 * Check if challenge is available to be opened manually
 */
export function isChallengeAvailable(): boolean {
  const state = getChallengeState();
  return state.status !== 'completed';
}

/**
 * Check if challenge is currently accepted and active
 */
export function isChallengeActive(): boolean {
  const state = getChallengeState();
  return state.status === 'accepted';
}

/**
 * Check if challenge was completed today (legacy compatibility)
 */
export function wasChallengeCompletedToday(): boolean {
  return getChallengeState().status === 'completed';
}

/**
 * Check if challenge was skipped today (legacy compatibility)
 */
export function wasChallengeSkippedToday(): boolean {
  return getChallengeState().status === 'dismissed';
}

/**
 * Get challenge progress from current game state
 */
export function getChallengeProgress(
  challenge: DailyChallenge,
  gameState: {
    score: number;
    dodges: number;
    coins: number;
    timeSeconds: number;
  }
): { current: number; target: number; percentage: number } {
  let current = 0;
  
  switch (challenge.type) {
    case 'dodge':
      current = gameState.dodges;
      break;
    case 'collect':
      current = gameState.coins;
      break;
    case 'survive':
      current = gameState.timeSeconds;
      break;
    case 'score':
      current = gameState.score;
      break;
  }
  
  const percentage = Math.min((current / challenge.target) * 100, 100);
  
  return {
    current,
    target: challenge.target,
    percentage,
  };
}

/**
 * Challenge history interface
 */
export interface ChallengeHistory {
  date: string;
  challenge: DailyChallenge;
  completedAt: string;
  mintTx?: string; // NFT mint transaction signature
}

/**
 * Save completed challenge to history
 */
export function saveChallengeHistory(challenge: DailyChallenge, mintTx?: string): void {
  const history = getChallengeHistory(); // Already normalized
  const today = normalizeDateString(getTodayDateString());
  
  // Add or update today's entry
  const existing = history.find(h => h.date === today);
  const entry: ChallengeHistory = {
    date: today,
    challenge,
    completedAt: new Date().toISOString(),
    mintTx,
  };
  
  if (existing) {
    // Update existing entry
    const index = history.indexOf(existing);
    history[index] = entry;
  } else {
    // Add new entry
    history.push(entry);
  }
  
  // Keep only last 60 days
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - 60);
  const filtered = history.filter(h => {
    const [year, month, day] = h.date.split('-').map(Number);
    const entryDate = new Date(year, month - 1, day);
    return entryDate >= cutoffDate;
  });
  
  localStorage.setItem('challengeHistory', JSON.stringify(filtered));
}

/**
 * Normalize date string to YYYY-MM-DD format (zero-padded)
 * Handles both old unpadded (2025-11-9) and new padded (2025-11-09) formats
 */
function normalizeDateString(dateStr: string): string {
  const [year, month, day] = dateStr.split('-');
  return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
}

/**
 * Get all challenge history
 */
export function getChallengeHistory(): ChallengeHistory[] {
  try {
    const stored = localStorage.getItem('challengeHistory');
    if (!stored) return [];
    
    const history = JSON.parse(stored) as ChallengeHistory[];
    
    // Normalize all dates in history for consistency
    return history.map(entry => ({
      ...entry,
      date: normalizeDateString(entry.date),
    }));
  } catch {
    return [];
  }
}

/**
 * Get challenge history for a specific date
 */
export function getChallengeHistoryForDate(date: string): ChallengeHistory | null {
  const history = getChallengeHistory();
  return history.find(h => h.date === date) || null;
}

/**
 * Check if challenge was completed on a specific date
 */
export function wasChallengeCompletedOnDate(date: string): boolean {
  return getChallengeHistoryForDate(date) !== null;
}

/**
 * Get all completed challenge dates
 */
export function getCompletedChallengeDates(): string[] {
  const history = getChallengeHistory();
  return history.map(h => h.date);
}
