import { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { getBadgesForWallet, markBadgeAsMinted, type BadgeData } from '@/lib/achievement-system';

interface BadgesViewerProps {
  walletAddress: string;
  onClose: () => void;
  onMintBadge: (badge: BadgeData) => Promise<string | null>;
}

export function BadgesViewer({ walletAddress, onClose, onMintBadge }: BadgesViewerProps) {
  const [badges, setBadges] = useState<BadgeData[]>([]);
  const [filter, setFilter] = useState<'all' | 'unlocked' | 'locked'>('all');
  const [minting, setMinting] = useState<string | null>(null);

  useEffect(() => {
    loadBadges();
  }, [walletAddress]);

  const loadBadges = () => {
    const userBadges = getBadgesForWallet(walletAddress);
    setBadges(userBadges);
  };

  const handleMint = async (badge: BadgeData) => {
    if (!badge.unlocked || badge.minted || minting) return;
    
    setMinting(badge.id);
    try {
      const signature = await onMintBadge(badge);
      if (signature) {
        markBadgeAsMinted(badge.id, walletAddress, signature);
        loadBadges();
      }
    } finally {
      setMinting(null);
    }
  };

  const filteredBadges = badges.filter(badge => {
    if (filter === 'unlocked') return badge.unlocked;
    if (filter === 'locked') return !badge.unlocked;
    return true;
  });

  const scoreBadges = filteredBadges.filter(b => b.type === 'score');
  const coinBadges = filteredBadges.filter(b => b.type === 'coin');
  const gamesBadges = filteredBadges.filter(b => b.type === 'games');
  const cumulativeBadges = filteredBadges.filter(b => b.type === 'cumulative');
  const unlockedCount = badges.filter(b => b.unlocked).length;
  const mintedCount = badges.filter(b => b.minted).length;

  return (
    <div
      style={{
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
        overflowY: 'auto',
      }}
    >
      <div
        style={{
          backgroundColor: '#1a1a1a',
          borderRadius: '20px',
          border: '4px solid #9945FF',
          padding: '40px',
          maxWidth: '900px',
          width: '100%',
          maxHeight: '90vh',
          overflowY: 'auto',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '30px',
          }}
        >
          <div>
            <h1
              style={{
                fontSize: '36px',
                color: '#9945FF',
                margin: 0,
                fontWeight: 'bold',
                fontFamily: 'Inter, sans-serif',
              }}
            >
              🏆 Achievements & Badges
            </h1>
            <div
              style={{
                color: '#ccc',
                fontSize: '14px',
                marginTop: '8px',
                fontFamily: 'Inter, sans-serif',
              }}
            >
              {unlockedCount} unlocked • {mintedCount} minted on CARV SVM
            </div>
          </div>
          <Button
            onClick={onClose}
            style={{
              backgroundColor: '#FF0000',
              color: 'white',
              padding: '8px 16px',
            }}
          >
            ✖ Close
          </Button>
        </div>

        <div
          style={{
            display: 'flex',
            gap: '10px',
            marginBottom: '30px',
          }}
        >
          <Button
            onClick={() => setFilter('all')}
            style={{
              backgroundColor: filter === 'all' ? '#9945FF' : 'rgba(153, 69, 255, 0.2)',
              color: 'white',
              padding: '10px 20px',
              fontWeight: 'bold',
            }}
          >
            All ({badges.length})
          </Button>
          <Button
            onClick={() => setFilter('unlocked')}
            style={{
              backgroundColor: filter === 'unlocked' ? '#4CAF50' : 'rgba(76, 175, 80, 0.2)',
              color: 'white',
              padding: '10px 20px',
              fontWeight: 'bold',
            }}
          >
            Unlocked ({unlockedCount})
          </Button>
          <Button
            onClick={() => setFilter('locked')}
            style={{
              backgroundColor: filter === 'locked' ? '#666' : 'rgba(102, 102, 102, 0.2)',
              color: 'white',
              padding: '10px 20px',
              fontWeight: 'bold',
            }}
          >
            Locked ({badges.length - unlockedCount})
          </Button>
        </div>

        {scoreBadges.length > 0 && (
          <div style={{ marginBottom: '30px' }}>
            <h2
              style={{
                fontSize: '20px',
                color: '#FFD700',
                marginBottom: '15px',
                fontWeight: 'bold',
                fontFamily: 'Inter, sans-serif',
              }}
            >
              🎯 Score Achievements
            </h2>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
                gap: '15px',
              }}
            >
              {scoreBadges.map((badge) => (
                <BadgeCard
                  key={badge.id}
                  badge={badge}
                  onMint={handleMint}
                  minting={minting === badge.id}
                />
              ))}
            </div>
          </div>
        )}

        {coinBadges.length > 0 && (
          <div style={{ marginBottom: '30px' }}>
            <h2
              style={{
                fontSize: '20px',
                color: '#FFD700',
                marginBottom: '15px',
                fontWeight: 'bold',
                fontFamily: 'Inter, sans-serif',
              }}
            >
              💰 Coin Collection Badges
            </h2>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
                gap: '15px',
              }}
            >
              {coinBadges.map((badge) => (
                <BadgeCard
                  key={badge.id}
                  badge={badge}
                  onMint={handleMint}
                  minting={minting === badge.id}
                />
              ))}
            </div>
          </div>
        )}

        {gamesBadges.length > 0 && (
          <div style={{ marginBottom: '30px' }}>
            <h2
              style={{
                fontSize: '20px',
                color: '#FFD700',
                marginBottom: '15px',
                fontWeight: 'bold',
                fontFamily: 'Inter, sans-serif',
              }}
            >
              🎮 Games Played Badges
            </h2>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
                gap: '15px',
              }}
            >
              {gamesBadges.map((badge) => (
                <BadgeCard
                  key={badge.id}
                  badge={badge}
                  onMint={handleMint}
                  minting={minting === badge.id}
                />
              ))}
            </div>
          </div>
        )}

        {cumulativeBadges.length > 0 && (
          <div>
            <h2
              style={{
                fontSize: '20px',
                color: '#FFD700',
                marginBottom: '15px',
                fontWeight: 'bold',
                fontFamily: 'Inter, sans-serif',
              }}
            >
              📊 Cumulative Points Badges
            </h2>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
                gap: '15px',
              }}
            >
              {cumulativeBadges.map((badge) => (
                <BadgeCard
                  key={badge.id}
                  badge={badge}
                  onMint={handleMint}
                  minting={minting === badge.id}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function BadgeCard({
  badge,
  onMint,
  minting,
}: {
  badge: BadgeData;
  onMint: (badge: BadgeData) => void;
  minting: boolean;
}) {
  return (
    <div
      style={{
        backgroundColor: badge.unlocked
          ? 'rgba(153, 69, 255, 0.1)'
          : 'rgba(0, 0, 0, 0.5)',
        border: badge.unlocked
          ? '2px solid #9945FF'
          : '2px solid #444',
        borderRadius: '12px',
        padding: '20px',
        textAlign: 'center',
        filter: badge.unlocked ? 'none' : 'grayscale(1) opacity(0.5)',
        position: 'relative',
      }}
    >
      {badge.minted && (
        <div
          style={{
            position: 'absolute',
            top: '10px',
            right: '10px',
            backgroundColor: '#4CAF50',
            color: 'white',
            padding: '4px 8px',
            borderRadius: '12px',
            fontSize: '10px',
            fontWeight: 'bold',
          }}
        >
          ✓ MINTED
        </div>
      )}

      <div
        style={{
          fontSize: '48px',
          marginBottom: '10px',
        }}
      >
        {badge.icon}
      </div>

      <div
        style={{
          color: badge.unlocked ? '#fff' : '#666',
          fontSize: '16px',
          fontWeight: 'bold',
          marginBottom: '8px',
          fontFamily: 'Inter, sans-serif',
        }}
      >
        {badge.name}
      </div>

      <div
        style={{
          color: badge.unlocked ? '#ccc' : '#555',
          fontSize: '12px',
          marginBottom: '12px',
          minHeight: '36px',
          fontFamily: 'Inter, sans-serif',
        }}
      >
        {badge.description}
      </div>

      {badge.unlocked && !badge.minted && (
        <Button
          onClick={() => onMint(badge)}
          disabled={minting}
          style={{
            backgroundColor: minting ? '#666' : '#9945FF',
            color: 'white',
            padding: '8px 16px',
            fontSize: '12px',
            fontWeight: 'bold',
            width: '100%',
          }}
        >
          {minting ? '⏳ Minting...' : '🎨 Mint NFT'}
        </Button>
      )}

      {badge.minted && badge.mintSignature && (
        <Button
          onClick={() =>
            window.open(
              `https://explorer.testnet.carv.io/tx/${badge.mintSignature}`,
              '_blank'
            )
          }
          style={{
            backgroundColor: '#4CAF50',
            color: 'white',
            padding: '8px 16px',
            fontSize: '12px',
            fontWeight: 'bold',
            width: '100%',
          }}
        >
          🔍 View on Explorer
        </Button>
      )}

      {!badge.unlocked && (
        <div
          style={{
            color: '#666',
            fontSize: '12px',
            fontWeight: 'bold',
            fontFamily: 'Inter, sans-serif',
          }}
        >
          🔒 Locked
        </div>
      )}
    </div>
  );
}
