import { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { getAllTransactions, getTransactionStats, StoredTransaction } from '@/lib/transaction-storage';

interface TransactionHistoryProps {
  walletAddress: string;
  onClose: () => void;
}

export function TransactionHistory({ walletAddress, onClose }: TransactionHistoryProps) {
  const [transactions, setTransactions] = useState<StoredTransaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'mine'>('mine');
  const [stats, setStats] = useState({ totalTransactions: 0, myTransactions: 0, highestScore: 0, myHighestScore: 0, userCount: 0 });

  useEffect(() => {
    loadTransactions();
  }, []);

  const loadTransactions = async () => {
    try {
      setLoading(true);
      console.log('📊 Loading transaction history from database...');
      
      // Load from database (with localStorage cache fallback)
      const allTx = await getAllTransactions();
      const txStats = await getTransactionStats(walletAddress);
      
      console.log('✅ Loaded', allTx.length, 'transactions');
      console.log('📊 Stats:', txStats);
      
      setTransactions(allTx);
      setStats(txStats);
      setLoading(false);
    } catch (error) {
      console.error('❌ Error loading transactions:', error);
      setTransactions([]);
      setLoading(false);
    }
  };

  const filteredTransactions = filter === 'mine' 
    ? transactions.filter(tx => tx.player === walletAddress)
    : transactions;

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const shortenAddress = (address: string) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  if (loading) {
    return (
      <div style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.9)',
        zIndex: 100,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}>
        <div style={{
          fontSize: '48px',
          animation: 'spin 1s linear infinite'
        }}>
          🔗
        </div>
      </div>
    );
  }

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.95)',
      zIndex: 100,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px',
      overflowY: 'auto'
    }}>
      <div style={{
        backgroundColor: '#1a1a1a',
        borderRadius: '20px',
        border: '4px solid #9945FF',
        padding: '40px',
        maxWidth: '900px',
        width: '100%',
        maxHeight: '90vh',
        overflowY: 'auto'
      }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '30px'
        }}>
          <h1 style={{
            fontSize: '36px',
            color: '#9945FF',
            margin: 0,
            fontWeight: 'bold'
          }}>
            🔗 Transaction History
          </h1>
          <Button onClick={onClose} style={{
            backgroundColor: '#FF0000',
            color: 'white',
            padding: '8px 16px'
          }}>
            ✖ Close
          </Button>
        </div>

        <div style={{
          display: 'flex',
          gap: '10px',
          marginBottom: '20px'
        }}>
          <Button
            onClick={() => setFilter('all')}
            style={{
              backgroundColor: filter === 'all' ? '#9945FF' : 'rgba(153, 69, 255, 0.2)',
              color: 'white',
              padding: '10px 20px',
              fontWeight: 'bold'
            }}
          >
            🌐 All Transactions
          </Button>
          <Button
            onClick={() => setFilter('mine')}
            style={{
              backgroundColor: filter === 'mine' ? '#FFD700' : 'rgba(255, 215, 0, 0.2)',
              color: filter === 'mine' ? '#000' : '#FFD700',
              padding: '10px 20px',
              fontWeight: 'bold'
            }}
          >
            👤 My Transactions
          </Button>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '15px',
          marginBottom: '20px'
        }}>
          <div style={{
            backgroundColor: 'rgba(153, 69, 255, 0.2)',
            border: '2px solid #9945FF',
            padding: '15px',
            borderRadius: '10px',
            textAlign: 'center'
          }}>
            <div style={{ color: '#9945FF', fontSize: '28px', fontWeight: 'bold' }}>
              {stats.totalTransactions}
            </div>
            <div style={{ color: '#999', fontSize: '12px', marginTop: '5px' }}>
              Total Transactions
            </div>
          </div>
          
          <div style={{
            backgroundColor: 'rgba(255, 215, 0, 0.2)',
            border: '2px solid #FFD700',
            padding: '15px',
            borderRadius: '10px',
            textAlign: 'center'
          }}>
            <div style={{ color: '#FFD700', fontSize: '28px', fontWeight: 'bold' }}>
              {stats.myTransactions}
            </div>
            <div style={{ color: '#999', fontSize: '12px', marginTop: '5px' }}>
              My Transactions
            </div>
          </div>
          
          <div style={{
            backgroundColor: 'rgba(76, 175, 80, 0.2)',
            border: '2px solid #4CAF50',
            padding: '15px',
            borderRadius: '10px',
            textAlign: 'center'
          }}>
            <div style={{ color: '#4CAF50', fontSize: '28px', fontWeight: 'bold' }}>
              {stats.highestScore}
            </div>
            <div style={{ color: '#999', fontSize: '12px', marginTop: '5px' }}>
              Highest Score (All)
            </div>
          </div>
          
          <div style={{
            backgroundColor: 'rgba(76, 175, 80, 0.2)',
            border: '2px solid #4CAF50',
            padding: '15px',
            borderRadius: '10px',
            textAlign: 'center'
          }}>
            <div style={{ color: '#4CAF50', fontSize: '28px', fontWeight: 'bold' }}>
              {stats.myHighestScore}
            </div>
            <div style={{ color: '#999', fontSize: '12px', marginTop: '5px' }}>
              My Highest Score
            </div>
          </div>
        </div>
        
        <div style={{
          backgroundColor: 'rgba(0, 0, 0, 0.3)',
          padding: '15px',
          borderRadius: '10px',
          marginBottom: '20px',
          color: '#4CAF50',
          fontSize: '14px'
        }}>
          ✅ All transactions verified on CARV SVM Testnet
          <br />
          📊 Showing {filteredTransactions.length} transaction(s)
        </div>

        {filteredTransactions.length === 0 ? (
          <div style={{
            textAlign: 'center',
            padding: '60px 20px'
          }}>
            <div style={{
              fontSize: '72px',
              marginBottom: '20px'
            }}>
              {filter === 'mine' ? '🍌' : '🔍'}
            </div>
            <div style={{
              color: '#fff',
              fontSize: '24px',
              marginBottom: '15px',
              fontWeight: 'bold'
            }}>
              {filter === 'mine' ? 'No Transactions Yet!' : 'No On-Chain Transactions Found'}
            </div>
            <div style={{
              color: '#999',
              fontSize: '16px',
              marginBottom: '30px',
              lineHeight: '1.6'
            }}>
              {filter === 'mine' ? (
                <>
                  You haven't recorded any transactions on CARV SVM Testnet yet.
                  <br />
                  Play a game and mint your score to see it here! 🎮
                </>
              ) : (
                <>
                  No transactions have been recorded on the network yet.
                  <br />
                  Be the first to mint a score on CARV SVM Testnet! 🚀
                </>
              )}
            </div>
            <Button
              onClick={onClose}
              style={{
                backgroundColor: '#FFD700',
                color: '#000',
                padding: '14px 32px',
                fontWeight: 'bold',
                fontSize: '16px'
              }}
            >
              🏠 Back to Game
            </Button>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
            {filteredTransactions.map((tx, index) => (
              <div
                key={tx.signature}
                style={{
                  backgroundColor: tx.player === walletAddress ? 'rgba(255, 215, 0, 0.1)' : 'rgba(0, 0, 0, 0.5)',
                  border: tx.player === walletAddress ? '2px solid #FFD700' : '2px solid #444',
                  borderRadius: '12px',
                  padding: '20px',
                  position: 'relative'
                }}
              >
                {tx.player === walletAddress && (
                  <div style={{
                    position: 'absolute',
                    top: '10px',
                    right: '10px',
                    backgroundColor: '#FFD700',
                    color: '#000',
                    padding: '4px 12px',
                    borderRadius: '12px',
                    fontSize: '12px',
                    fontWeight: 'bold'
                  }}>
                    YOUR TX
                  </div>
                )}

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '15px' }}>
                  <div>
                    <div style={{ color: '#999', fontSize: '12px', marginBottom: '5px' }}>
                      #{index + 1} • {formatDate(tx.timestamp)}
                    </div>
                    <div style={{ color: '#fff', fontSize: '16px', fontFamily: 'monospace' }}>
                      {shortenAddress(tx.player)}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ color: '#FFD700', fontSize: '32px', fontWeight: 'bold' }}>
                      {tx.score}
                    </div>
                    <div style={{ color: '#999', fontSize: '12px' }}>
                      points
                    </div>
                  </div>
                </div>

                {tx.achievement && (
                  <div style={{
                    backgroundColor: 'rgba(153, 69, 255, 0.2)',
                    border: '1px solid #9945FF',
                    borderRadius: '8px',
                    padding: '8px 12px',
                    color: '#9945FF',
                    fontSize: '14px',
                    fontWeight: 'bold',
                    marginBottom: '10px'
                  }}>
                    🏆 {tx.achievement}
                  </div>
                )}

                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  paddingTop: '10px',
                  borderTop: '1px solid #333'
                }}>
                  <div style={{ color: '#666', fontSize: '12px', fontFamily: 'monospace' }}>
                    {tx.signature.slice(0, 12)}...{tx.signature.slice(-8)}
                  </div>
                  <Button
                    onClick={() => window.open(`https://explorer.testnet.carv.io/tx/${tx.signature}`, '_blank')}
                    style={{
                      backgroundColor: '#9945FF',
                      color: 'white',
                      padding: '6px 12px',
                      fontSize: '12px'
                    }}
                  >
                    🔍 View on Explorer
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
