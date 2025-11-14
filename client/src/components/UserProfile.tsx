import { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { generateReferralCode, getShortReferralCode } from '@/lib/referral-utils';
import { fetchReferralCountOnChain } from '@/lib/blockchain-referral';
import { CARV_RPC_ENDPOINT } from '@/lib/carv-program';

interface UserProfileProps {
  walletAddress: string;
  onClose: () => void;
}

interface UserStats {
  level: number;
  totalGames: number;
  highScore: number;
  totalDodges: number;
  bananaTokens: number;
  referralCode: string;
  referralCount: number;
}

export function UserProfile({ walletAddress, onClose }: UserProfileProps) {
  const [stats, setStats] = useState<UserStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [balance, setBalance] = useState<number>(0);

  useEffect(() => {
    loadUserStats();
    loadBalance();
  }, [walletAddress]);

  const loadUserStats = async () => {
    try {
      setLoading(true);
      
      // Load from localStorage
      const highScore = parseInt(localStorage.getItem('bananaHighScore') || '0');
      const totalGames = parseInt(localStorage.getItem(`totalGames_${walletAddress}`) || '0');
      const totalDodges = parseInt(localStorage.getItem(`totalDodges_${walletAddress}`) || '0');
      const bananaTokens = parseInt(localStorage.getItem(`bananaTokens_${walletAddress}`) || '0');
      
      // Calculate level: every 100 score = 1 level
      const level = Math.floor(highScore / 100);
      
      // Generate referral code from wallet address
      const referralCode = generateReferralCode(walletAddress);
      
      // Set initial stats immediately (without referral count)
      setStats({
        level,
        totalGames,
        highScore,
        totalDodges,
        bananaTokens,
        referralCode,
        referralCount: 0 // Default to 0
      });
      
      setLoading(false);
      
      // Fetch referral count in background (don't block UI)
      console.log('🔍 Fetching on-chain referral count in background...');
      fetchReferralCountOnChain(walletAddress).then((referralCount) => {
        setStats(prev => prev ? { ...prev, referralCount } : null);
      }).catch((error) => {
        console.warn('Could not fetch referral count:', error);
      });
      
    } catch (error) {
      console.error('Error loading user stats:', error);
      setLoading(false);
    }
  };

  const loadBalance = async () => {
    try {
      if (window.solanaWeb3) {
        const { Connection, PublicKey } = window.solanaWeb3;
        const connection = new Connection(CARV_RPC_ENDPOINT, 'confirmed');
        const pubkey = new PublicKey(walletAddress);
        const bal = await connection.getBalance(pubkey);
        setBalance(bal / 1000000000); // Convert lamports to SOL
      }
    } catch (error) {
      console.warn('Could not fetch balance:', error);
    }
  };

  const copyReferralCode = () => {
    if (stats) {
      const referralLink = `${window.location.origin}?ref=${stats.referralCode}`;
      navigator.clipboard.writeText(referralLink);
      alert(`✅ Referral link copied!\n\n${referralLink}\n\nShare with friends to earn bonus points!`);
    }
  };

  const getLevelTitle = (level: number): string => {
    if (level === 0) return 'Banana Newbie 🍌';
    if (level < 5) return 'Peel Apprentice 🥉';
    if (level < 10) return 'Dodge Master 🥈';
    if (level < 20) return 'Banana Legend 🥇';
    return 'Golden Banana 👑';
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
          🍌
        </div>
      </div>
    );
  }

  if (!stats) return null;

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
      padding: '20px'
    }}>
      <div style={{
        backgroundColor: '#1a1a1a',
        borderRadius: '20px',
        border: '4px solid #FFD700',
        padding: '40px',
        maxWidth: '600px',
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
            color: '#FFD700',
            margin: 0,
            fontWeight: 'bold'
          }}>
            🍌 Banana Profile
          </h1>
          <Button onClick={onClose} style={{
            backgroundColor: '#FF0000',
            color: 'white',
            padding: '8px 16px'
          }}>
            ✖ Close
          </Button>
        </div>

        {/* Wallet Info */}
        <div style={{
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          padding: '20px',
          borderRadius: '12px',
          marginBottom: '20px',
          border: '2px solid #90EE90'
        }}>
          <div style={{ color: '#90EE90', fontSize: '14px', marginBottom: '8px' }}>Wallet Address</div>
          <div style={{
            color: '#fff',
            fontSize: '16px',
            fontFamily: 'monospace',
            wordBreak: 'break-all'
          }}>
            {walletAddress.substring(0, 12)}...{walletAddress.substring(walletAddress.length - 12)}
          </div>
          <div style={{
            color: '#4CAF50',
            fontSize: '14px',
            marginTop: '10px'
          }}>
            💰 Balance: {balance.toFixed(4)} SOL (CARV Testnet)
          </div>
        </div>

        {/* Level & Title */}
        <div style={{
          backgroundColor: 'rgba(255, 215, 0, 0.1)',
          padding: '20px',
          borderRadius: '12px',
          marginBottom: '20px',
          border: '2px solid #FFD700',
          textAlign: 'center'
        }}>
          <div style={{
            fontSize: '48px',
            marginBottom: '10px'
          }}>
            {getLevelTitle(stats.level)}
          </div>
          <div style={{
            fontSize: '24px',
            color: '#FFD700',
            fontWeight: 'bold'
          }}>
            Level {stats.level}
          </div>
        </div>

        {/* Stats Grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '15px',
          marginBottom: '20px'
        }}>
          <StatCard title="High Score" value={stats.highScore.toString()} icon="🏆" />
          <StatCard title="Total Games" value={stats.totalGames.toString()} icon="🎮" />
          <StatCard title="Total Dodges" value={stats.totalDodges.toString()} icon="🔪" />
          <StatCard title="Banana Tokens" value={stats.bananaTokens.toString()} icon="🪙" />
        </div>

        {/* Referral Section */}
        <div style={{
          backgroundColor: 'rgba(153, 69, 255, 0.1)',
          padding: '20px',
          borderRadius: '12px',
          border: '2px solid #9945FF'
        }}>
          <div style={{
            fontSize: '20px',
            color: '#9945FF',
            fontWeight: 'bold',
            marginBottom: '15px'
          }}>
            🎁 Referral Program
          </div>
          <div style={{
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
            padding: '15px',
            borderRadius: '8px',
            marginBottom: '15px'
          }}>
            <div style={{ color: '#fff', fontSize: '14px', marginBottom: '8px' }}>Your Referral Code</div>
            <div style={{
              color: '#9945FF',
              fontSize: '20px',
              fontWeight: 'bold',
              fontFamily: 'monospace',
              marginBottom: '10px',
              wordBreak: 'break-all'
            }}>
              {getShortReferralCode(walletAddress)}
            </div>
            <div style={{
              color: '#666',
              fontSize: '12px',
              fontFamily: 'monospace',
              marginBottom: '10px'
            }}>
              Full code: {stats.referralCode.slice(0, 8)}...{stats.referralCode.slice(-8)}
            </div>
            <Button onClick={copyReferralCode} style={{
              backgroundColor: '#9945FF',
              color: 'white',
              width: '100%',
              padding: '12px',
              fontWeight: 'bold'
            }}>
              📋 Copy Referral Link
            </Button>
          </div>
          <div style={{
            color: '#fff',
            fontSize: '14px',
            lineHeight: '1.6'
          }}>
            Share your code and get <strong style={{ color: '#FFD700' }}>+100 bonus points</strong> when friends join!
            <br />
            <div style={{ marginTop: '10px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span>On-Chain Referrals:</span>
              <strong style={{ color: '#9945FF', fontSize: '18px' }}>{stats.referralCount}</strong>
              <span style={{ color: '#4CAF50', fontSize: '12px' }}>✓ Verified on CARV SVM</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, icon }: { title: string; value: string; icon: string }) {
  return (
    <div style={{
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      padding: '20px',
      borderRadius: '12px',
      border: '2px solid #444',
      textAlign: 'center'
    }}>
      <div style={{ fontSize: '32px', marginBottom: '8px' }}>{icon}</div>
      <div style={{ color: '#999', fontSize: '14px', marginBottom: '8px' }}>{title}</div>
      <div style={{ color: '#FFD700', fontSize: '24px', fontWeight: 'bold' }}>{value}</div>
    </div>
  );
}
