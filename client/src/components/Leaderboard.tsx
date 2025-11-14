import { useState, useEffect, useRef } from 'react';
import { useWallet } from '@solana/wallet-adapter-react';
import { Button } from './ui/button';
import { mintBadgeOnChain } from '@/lib/blockchain';
import { fetchTransactionsFromAPI } from '@/lib/transaction-api';
import { useLeaderboard, type LeaderboardEntry } from '@/lib/stores/useLeaderboard';

interface LeaderboardProps {
  onClose?: () => void;
  isFixedDisplay?: boolean;
}

export function Leaderboard({ onClose, isFixedDisplay = false }: LeaderboardProps) {
  const { scores, loading, refreshCounter, setScores, setLoading } = useLeaderboard();
  const [error, setError] = useState<string | null>(null);
  const [mintingIndex, setMintingIndex] = useState<number | null>(null);
  const [viewMode, setViewMode] = useState<'highest' | 'cumulative'>('highest');
  const { publicKey, signTransaction } = useWallet();
  const lastFetchTime = useRef(0);
  const cachedTransactions = useRef<any[]>([]);
  const lastRefreshCounter = useRef(refreshCounter);
  const FETCH_DEBOUNCE = 5000; // 5 seconds

  useEffect(() => {
    // Clear cache when refreshCounter changes (new data available)
    if (refreshCounter !== lastRefreshCounter.current) {
      console.log('🔄 Refresh triggered, clearing cache and resetting debounce');
      cachedTransactions.current = [];
      lastFetchTime.current = 0; // Reset debounce to allow immediate fetch
      lastRefreshCounter.current = refreshCounter;
    }
    loadLeaderboard();
  }, [refreshCounter, viewMode]);

  const loadLeaderboard = async () => {
    try {
      setLoading(true);
      setError(null);
      
      let dbScores: any[] = [];
      
      // Use cached transactions if available and just switching modes
      if (cachedTransactions.current.length > 0) {
        console.log('📦 Using cached transactions, recomputing for mode:', viewMode);
        dbScores = cachedTransactions.current;
      } else {
        // Debounce to prevent excessive database polling
        const now = Date.now();
        if (now - lastFetchTime.current < FETCH_DEBOUNCE) {
          console.log('⏱️ Leaderboard fetch debounced');
          return;
        }
        lastFetchTime.current = now;

        console.log('📊 Fetching leaderboard from database...');
        const response = await fetchTransactionsFromAPI(1, 100);
        
        if (response.success && response.transactions) {
          // Convert database transactions to leaderboard entries and cache
          dbScores = response.transactions.map((tx: any) => {
            const timestamp =
              tx.timestamp !== undefined && tx.timestamp !== null
                ? new Date(tx.timestamp).getTime()
                : Date.now();

            return {
              player: tx.player,
              score: typeof tx.score === 'number' ? tx.score : Number(tx.score) || 0,
              timestamp,
              achievement: tx.achievement || undefined,
              signature: tx.signature,
            };
          });
          cachedTransactions.current = dbScores;
        }
      }
      
      let fetchedScores: LeaderboardEntry[] = [];
      
      if (dbScores.length > 0) {
        if (viewMode === 'highest') {
          // Group by player and keep only highest score per player
          const playerBestScores = new Map<string, LeaderboardEntry>();
          dbScores.forEach((entry: LeaderboardEntry) => {
            const existing = playerBestScores.get(entry.player);
            if (!existing || entry.score > existing.score || 
                (entry.score === existing.score && entry.timestamp < existing.timestamp)) {
              playerBestScores.set(entry.player, entry);
            }
          });
          
          // Sort by score (descending), then by timestamp (ascending for tie-breaking)
          fetchedScores = Array.from(playerBestScores.values())
            .sort((a, b) => {
              if (b.score !== a.score) {
                return b.score - a.score; // Higher score wins
              }
              return a.timestamp - b.timestamp; // Earlier timestamp wins on tie
            })
            .slice(0, 10);
        } else {
          // Cumulative mode: sum all scores per player
          const playerCumulativeScores = new Map<string, { player: string, totalScore: number, timestamp: number, signature: string }>();
          dbScores.forEach((entry: LeaderboardEntry) => {
            const existing = playerCumulativeScores.get(entry.player);
            if (existing) {
              existing.totalScore += entry.score;
              // Keep earliest timestamp
              if (entry.timestamp < existing.timestamp) {
                existing.timestamp = entry.timestamp;
              }
            } else {
              playerCumulativeScores.set(entry.player, {
                player: entry.player,
                totalScore: entry.score,
                timestamp: entry.timestamp,
                signature: entry.signature,
              });
            }
          });
          
          // Convert to leaderboard entries and sort
          fetchedScores = Array.from(playerCumulativeScores.values())
            .map(p => ({
              player: p.player,
              score: p.totalScore,
              timestamp: p.timestamp,
              signature: p.signature,
              achievement: undefined,
            }))
            .sort((a, b) => {
              if (b.score !== a.score) {
                return b.score - a.score;
              }
              return a.timestamp - b.timestamp;
            })
            .slice(0, 10);
        }
        
        console.log(`📊 Loaded ${fetchedScores.length} minted scores from database`);
      }
      
      setScores(fetchedScores);
    } catch (err) {
      console.error('Failed to load leaderboard:', err);
      const errorMessage = err instanceof Error ? err.message : 'Could not load leaderboard';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    });
  };

  const getRankEmoji = (rank: number) => {
    if (rank === 1) return '🥇';
    if (rank === 2) return '🥈';
    if (rank === 3) return '🥉';
    return `${rank}`;
  };

  const handleMintNFT = async (entry: LeaderboardEntry, index: number) => {
    if (!publicKey || !signTransaction) {
      alert('Please connect your wallet first');
      return;
    }

    try {
      setMintingIndex(index);
      
      const badge = {
        id: `leaderboard_rank_${index + 1}`,
        name: `Leaderboard Rank #${index + 1}`,
        description: `Achieved rank #${index + 1} with ${entry.score} points`,
        icon: getRankEmoji(index + 1),
        type: 'leaderboard',
        threshold: entry.score,
      };

      const result = await mintBadgeOnChain(
        publicKey.toString(),
        badge,
        signTransaction
      );

      if (result.success) {
        alert(`🎉 Successfully minted NFT badge for Rank #${index + 1}!`);
      } else {
        alert(`Failed to mint NFT: ${result.error}`);
      }
    } catch (error) {
      console.error('Mint error:', error);
      alert(`Error minting NFT: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setMintingIndex(null);
    }
  };

  const handleShareToX = (entry: LeaderboardEntry, rank: number) => {
    const text = `🍌 I'm rank #${rank} on Banana Knife Dodge with ${entry.score} points! 🏆\n\nPlay now and climb the leaderboard on CARV SVM Testnet!\n\n#CARVLeaderboard #BananaKnifeDodge #CARVCommunity`;
    const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank', 'width=550,height=420');
  };

  // Fixed display (compact table above canvas)
  if (isFixedDisplay) {
    return (
      <div style={{
        position: 'fixed',
        top: '260px',
        right: '10px',
        backgroundColor: 'rgba(0, 0, 0, 0.85)',
        borderRadius: '12px',
        padding: '15px',
        maxWidth: '310px',
        width: '310px',
        maxHeight: 'calc(100vh - 280px)',
        overflowY: 'auto',
        border: '2px solid #FFD700',
        boxShadow: '0 0 20px rgba(255, 215, 0, 0.3)',
        zIndex: 100,
        backdropFilter: 'blur(10px)',
      }}>
        <div style={{
          fontSize: '16px',
          fontWeight: 'bold',
          color: '#FFD700',
          marginBottom: '10px',
          textAlign: 'center',
          background: 'linear-gradient(135deg, #FFD700, #FFA500)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
        }}>
          🏆 Top 10 Leaderboard
        </div>

        {loading && (
          <div style={{ textAlign: 'center', padding: '20px', color: '#FFD700', fontSize: '14px' }}>
            Loading...
          </div>
        )}

        {!loading && scores.length === 0 && (
          <div style={{ textAlign: 'center', padding: '20px', color: '#999', fontSize: '12px' }}>
            No scores yet. Be the first!
          </div>
        )}

        {!loading && scores.length > 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            {scores.map((entry, index) => (
              <div
                key={entry.signature}
                style={{
                  background: index < 3 
                    ? 'linear-gradient(90deg, rgba(255, 215, 0, 0.2), rgba(255, 165, 0, 0.1))'
                    : 'rgba(255, 255, 255, 0.05)',
                  border: index < 3 ? '1px solid rgba(255, 215, 0, 0.4)' : '1px solid rgba(255, 255, 255, 0.1)',
                  borderRadius: '8px',
                  padding: '8px 10px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  fontSize: '12px',
                }}
              >
                <span style={{ 
                  color: index < 3 ? '#FFD700' : '#999', 
                  fontWeight: 'bold',
                  minWidth: '24px',
                  fontSize: '14px',
                }}>
                  {getRankEmoji(index + 1)}
                </span>
                <span style={{ 
                  color: 'white', 
                  fontFamily: 'monospace',
                  flex: 1,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}>
                  {entry.player.slice(0, 4)}...{entry.player.slice(-3)}
                </span>
                <span style={{ 
                  color: '#FFD700', 
                  fontWeight: 'bold',
                  fontSize: '14px',
                }}>
                  {entry.score}
                </span>
              </div>
            ))}
          </div>
        )}

        <div style={{
          marginTop: '10px',
          textAlign: 'center',
          fontSize: '10px',
          color: '#666',
        }}>
          On-chain verified • CARV SVM
        </div>
      </div>
    );
  }

  // Full modal display
  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.9)',
      zIndex: 1000,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px',
    }}>
      <div style={{
        backgroundColor: '#1a1a1a',
        borderRadius: '20px',
        padding: '30px',
        maxWidth: '700px',
        width: '100%',
        maxHeight: '85vh',
        overflow: 'auto',
        border: '3px solid #FFD700',
        boxShadow: '0 0 30px rgba(255, 215, 0, 0.3)',
      }}>
        {/* Header */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '25px',
        }}>
          <h2 style={{
            fontSize: '32px',
            fontWeight: 'bold',
            background: 'linear-gradient(135deg, #FFD700, #FFA500)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            margin: 0,
            fontFamily: 'Inter, sans-serif',
          }}>
            🏆 Global Leaderboard
          </h2>
          {onClose && (
            <Button
              onClick={onClose}
              style={{
                backgroundColor: '#333',
                color: 'white',
                padding: '8px 16px',
                fontSize: '14px',
              }}
            >
              ✕ Close
            </Button>
          )}
        </div>

        {/* View Mode Toggle */}
        <div style={{
          display: 'flex',
          gap: '10px',
          marginBottom: '15px',
          justifyContent: 'center',
        }}>
          <Button
            onClick={() => setViewMode('highest')}
            style={{
              backgroundColor: viewMode === 'highest' ? '#9945FF' : '#333',
              color: 'white',
              padding: '8px 20px',
              fontSize: '13px',
              border: viewMode === 'highest' ? '2px solid #FFD700' : '1px solid #555',
            }}
          >
            🏆 Highest Score
          </Button>
          <Button
            onClick={() => setViewMode('cumulative')}
            style={{
              backgroundColor: viewMode === 'cumulative' ? '#9945FF' : '#333',
              color: 'white',
              padding: '8px 20px',
              fontSize: '13px',
              border: viewMode === 'cumulative' ? '2px solid #FFD700' : '1px solid #555',
            }}
          >
            📊 Cumulative Total
          </Button>
        </div>

        <div style={{
          fontSize: '14px',
          color: '#999',
          marginBottom: '20px',
          textAlign: 'center',
        }}>
          {viewMode === 'highest' 
            ? 'On-chain scores from CARV SVM Testnet • Top 10 Players by Highest Score'
            : 'On-chain scores from CARV SVM Testnet • Top 10 Players by Total Score Sum'
          }
        </div>

        {/* Loading State */}
        {loading && (
          <div style={{
            textAlign: 'center',
            padding: '40px',
            color: '#FFD700',
            fontSize: '18px',
          }}>
            <div style={{ marginBottom: '15px', fontSize: '48px' }}>🍌</div>
            Loading leaderboard...
          </div>
        )}

        {/* Error State */}
        {error && !loading && scores.length === 0 && (
          <div style={{
            textAlign: 'center',
            padding: '40px',
            color: '#ff6b6b',
          }}>
            <div style={{ marginBottom: '15px', fontSize: '48px' }}>⚠️</div>
            <div>{error}</div>
            <Button
              onClick={loadLeaderboard}
              style={{
                marginTop: '20px',
                backgroundColor: '#9945FF',
                color: 'white',
              }}
            >
              🔄 Retry
            </Button>
          </div>
        )}

        {/* Empty State */}
        {!loading && scores.length === 0 && !error && (
          <div style={{
            textAlign: 'center',
            padding: '40px',
            color: '#999',
          }}>
            <div style={{ marginBottom: '15px', fontSize: '48px' }}>📊</div>
            <div>No scores recorded yet.</div>
            <div style={{ marginTop: '10px', fontSize: '14px' }}>
              Be the first to mint your high score on CARV SVM Testnet!
            </div>
          </div>
        )}

        {/* Leaderboard List */}
        {!loading && scores.length > 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {scores.map((entry, index) => (
              <div
                key={entry.signature}
                style={{
                  background: index < 3 
                    ? 'linear-gradient(135deg, rgba(255, 215, 0, 0.15), rgba(255, 165, 0, 0.08))'
                    : 'rgba(255, 255, 255, 0.05)',
                  border: index < 3 ? '2px solid rgba(255, 215, 0, 0.4)' : '1px solid rgba(255, 255, 255, 0.1)',
                  borderRadius: '12px',
                  padding: '15px 20px',
                  transition: 'transform 0.2s, box-shadow 0.2s',
                }}
              >
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '15px',
                  marginBottom: '10px',
                }}>
                  {/* Rank */}
                  <div style={{
                    fontSize: '28px',
                    fontWeight: 'bold',
                    color: index < 3 ? '#FFD700' : '#999',
                    minWidth: '50px',
                    textAlign: 'center',
                  }}>
                    {getRankEmoji(index + 1)}
                  </div>

                  {/* Player Info */}
                  <div style={{ flex: 1 }}>
                    <div style={{
                      fontSize: '16px',
                      fontWeight: 'bold',
                      color: 'white',
                      fontFamily: 'monospace',
                      marginBottom: '4px',
                    }}>
                      {entry.player.slice(0, 6)}...{entry.player.slice(-4)}
                    </div>
                    <div style={{
                      fontSize: '12px',
                      color: '#999',
                    }}>
                      {formatDate(entry.timestamp)}
                      {entry.achievement && (
                        <span style={{ marginLeft: '8px', color: '#FFD700' }}>
                          {entry.achievement}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Score */}
                  <div style={{
                    fontSize: '32px',
                    fontWeight: 'bold',
                    background: 'linear-gradient(135deg, #FFD700, #FFA500)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    minWidth: '100px',
                    textAlign: 'right',
                  }}>
                    {entry.score}
                  </div>
                </div>

                {/* Action Buttons - Only show Share to X for current user's score */}
                {publicKey && entry.player === publicKey.toString() && (
                  <div style={{
                    display: 'flex',
                    gap: '10px',
                    marginTop: '12px',
                  }}>
                    <Button
                      onClick={() => handleShareToX(entry, index + 1)}
                      style={{
                        flex: 1,
                        backgroundColor: '#1DA1F2',
                        color: 'white',
                        padding: '8px 16px',
                        fontSize: '13px',
                      }}
                    >
                      𝕏 Share to X
                    </Button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Footer */}
        {!loading && scores.length > 0 && (
          <div style={{
            marginTop: '25px',
            textAlign: 'center',
            fontSize: '12px',
            color: '#666',
          }}>
            Showing top {scores.length} scores • Verified on CARV SVM Testnet
          </div>
        )}
      </div>
    </div>
  );
}
