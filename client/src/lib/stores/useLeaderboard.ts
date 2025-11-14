import { create } from 'zustand';

export interface LeaderboardEntry {
  player: string;
  score: number;
  timestamp: number;
  achievement?: string;
  signature: string;
}

interface LeaderboardStore {
  scores: LeaderboardEntry[];
  loading: boolean;
  lastRefresh: number;
  refreshCounter: number;
  setScores: (scores: LeaderboardEntry[]) => void;
  setLoading: (loading: boolean) => void;
  triggerRefresh: () => void;
  addScore: (entry: LeaderboardEntry) => void;
}

const LEADERBOARD_STORAGE_KEY = 'banana_leaderboard_v1';

// Load scores from localStorage
const loadLocalScores = (): LeaderboardEntry[] => {
  try {
    const stored = localStorage.getItem(LEADERBOARD_STORAGE_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (error) {
    console.error('Failed to load leaderboard from localStorage:', error);
  }
  return [];
};

// Save scores to localStorage
const saveLocalScores = (scores: LeaderboardEntry[]) => {
  try {
    localStorage.setItem(LEADERBOARD_STORAGE_KEY, JSON.stringify(scores));
  } catch (error) {
    console.error('Failed to save leaderboard to localStorage:', error);
  }
};

export const useLeaderboard = create<LeaderboardStore>((set, get) => ({
  scores: loadLocalScores(),
  loading: false,
  lastRefresh: 0,
  refreshCounter: 0,
  
  setScores: (scores: LeaderboardEntry[]) => {
    const sortedScores = [...scores].sort((a, b) => b.score - a.score).slice(0, 10);
    saveLocalScores(sortedScores);
    set({ scores: sortedScores, lastRefresh: Date.now() });
  },
  
  setLoading: (loading: boolean) => set({ loading }),
  
  triggerRefresh: () => set((state) => ({ refreshCounter: state.refreshCounter + 1 })),
  
  addScore: (entry: LeaderboardEntry) => {
    const currentScores = get().scores;
    const existingIndex = currentScores.findIndex(s => s.player === entry.player);
    
    let updatedScores: LeaderboardEntry[];
    if (existingIndex >= 0) {
      // Update if new score is higher
      if (entry.score > currentScores[existingIndex].score) {
        updatedScores = [
          ...currentScores.slice(0, existingIndex),
          entry,
          ...currentScores.slice(existingIndex + 1),
        ];
      } else {
        return; // Don't update if score is lower
      }
    } else {
      // Add new entry
      updatedScores = [...currentScores, entry];
    }
    
    // Sort and keep top 10
    const sortedScores = updatedScores.sort((a, b) => b.score - a.score).slice(0, 10);
    saveLocalScores(sortedScores);
    set({ scores: sortedScores, lastRefresh: Date.now() });
  },
}));
