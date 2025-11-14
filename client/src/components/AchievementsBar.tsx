import { useState, useEffect } from 'react';
import { getBadgesForWallet, getUnmintedBadgesCount, type BadgeData } from '@/lib/achievement-system';

interface AchievementsBarProps {
  walletAddress: string | null;
  onShowBadges: () => void;
}

export function AchievementsBar({ walletAddress, onShowBadges }: AchievementsBarProps) {
  const [badges, setBadges] = useState<BadgeData[]>([]);
  const [unmintedCount, setUnmintedCount] = useState(0);

  useEffect(() => {
    if (walletAddress) {
      loadBadges();
    }
  }, [walletAddress]);

  const loadBadges = () => {
    if (!walletAddress) return;
    
    const userBadges = getBadgesForWallet(walletAddress);
    setBadges(userBadges);
    setUnmintedCount(getUnmintedBadgesCount(walletAddress));
  };

  if (!walletAddress) return null;

  const unlockedBadges = badges.filter(b => b.unlocked);

  return (
    <div
      onClick={onShowBadges}
      style={{
        position: 'absolute',
        top: '160px',
        left: '20px',
        zIndex: 10,
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        padding: '12px 16px',
        borderRadius: '10px',
        border: '2px solid #9945FF',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        transition: 'all 0.3s ease',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.backgroundColor = 'rgba(153, 69, 255, 0.2)';
        e.currentTarget.style.transform = 'scale(1.05)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.backgroundColor = 'rgba(0, 0, 0, 0.8)';
        e.currentTarget.style.transform = 'scale(1)';
      }}
    >
      <div style={{
        display: 'flex',
        gap: '4px',
        alignItems: 'center'
      }}>
        {unlockedBadges.slice(0, 5).map((badge, index) => (
          <div
            key={badge.id}
            style={{
              fontSize: '24px',
              filter: badge.minted ? 'none' : 'drop-shadow(0 0 8px #FFD700)',
              animation: badge.minted ? 'none' : 'pulse 2s infinite',
            }}
            title={badge.name}
          >
            {badge.icon}
          </div>
        ))}
        {unlockedBadges.length > 5 && (
          <div style={{
            fontSize: '16px',
            color: '#9945FF',
            fontWeight: 'bold'
          }}>
            +{unlockedBadges.length - 5}
          </div>
        )}
      </div>

      <div style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '2px'
      }}>
        <div style={{
          color: '#9945FF',
          fontSize: '14px',
          fontWeight: 'bold',
          fontFamily: 'Inter, sans-serif'
        }}>
          Achievements
        </div>
        <div style={{
          color: '#fff',
          fontSize: '12px',
          fontFamily: 'Inter, sans-serif'
        }}>
          {unlockedBadges.length} / {badges.length} unlocked
        </div>
        {unmintedCount > 0 && (
          <div style={{
            color: '#FFD700',
            fontSize: '11px',
            fontWeight: 'bold',
            fontFamily: 'Inter, sans-serif'
          }}>
            🔔 {unmintedCount} ready to mint!
          </div>
        )}
      </div>

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.6; }
        }
      `}</style>
    </div>
  );
}
