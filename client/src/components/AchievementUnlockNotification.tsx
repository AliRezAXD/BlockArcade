import { useEffect, useState, useRef } from 'react';
import { Button } from './ui/button';
import type { BadgeData } from '@/lib/achievement-system';

interface AchievementUnlockNotificationProps {
  badge: BadgeData;
  onClose: () => void;
  onMint: (badge: BadgeData) => Promise<string | null>;
}

export function AchievementUnlockNotification({
  badge,
  onClose,
  onMint
}: AchievementUnlockNotificationProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [isMinting, setIsMinting] = useState(false);
  const autoCloseTimerRef = useRef<number | null>(null);

  useEffect(() => {
    setTimeout(() => setIsVisible(true), 100);
    
    // Set auto-close timer (will be cleared if user attempts to mint)
    autoCloseTimerRef.current = window.setTimeout(() => {
      setIsVisible(false);
      setTimeout(onClose, 300);
    }, 5000);

    return () => {
      if (autoCloseTimerRef.current !== null) {
        clearTimeout(autoCloseTimerRef.current);
      }
    };
  }, [onClose]);

  return (
    <div
      style={{
        position: 'fixed',
        top: isVisible ? '80px' : '0',
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: 200,
        opacity: isVisible ? 1 : 0,
        transition: 'all 0.3s ease-in-out',
        pointerEvents: 'auto',
      }}
    >
      <div
        style={{
          backgroundColor: '#1a1a1a',
          borderRadius: '15px',
          border: '3px solid #FFD700',
          padding: '20px 30px',
          boxShadow: '0 0 30px rgba(255, 215, 0, 0.5), 0 10px 50px rgba(0, 0, 0, 0.5)',
          textAlign: 'center',
          animation: 'glow 2s ease-in-out infinite',
          minWidth: '350px',
        }}
      >
        <div
          style={{
            fontSize: '48px',
            marginBottom: '10px',
            animation: 'bounce 0.6s ease-in-out',
          }}
        >
          {badge.icon}
        </div>

        <div
          style={{
            color: '#FFD700',
            fontSize: '20px',
            fontWeight: 'bold',
            marginBottom: '8px',
            fontFamily: 'Inter, sans-serif',
            textShadow: '0 0 10px rgba(255, 215, 0, 0.5)',
          }}
        >
          🎉 Achievement Unlocked!
        </div>

        <div
          style={{
            color: '#9945FF',
            fontSize: '24px',
            fontWeight: 'bold',
            marginBottom: '8px',
            fontFamily: 'Inter, sans-serif',
          }}
        >
          {badge.name}
        </div>

        <div
          style={{
            color: '#ccc',
            fontSize: '14px',
            marginBottom: '15px',
            fontFamily: 'Inter, sans-serif',
          }}
        >
          {badge.description}
        </div>

        <div
          style={{
            display: 'flex',
            gap: '10px',
            justifyContent: 'center',
          }}
        >
          <Button
            onClick={async () => {
              // Clear auto-close timer when user attempts to mint
              if (autoCloseTimerRef.current !== null) {
                clearTimeout(autoCloseTimerRef.current);
                autoCloseTimerRef.current = null;
              }
              
              setIsMinting(true);
              const signature = await onMint(badge);
              setIsMinting(false);
              
              if (signature) {
                // Mint successful - close notification
                setIsVisible(false);
                setTimeout(onClose, 300);
              }
              // If signature is null (mint failed/cancelled), keep notification open for retry
              // Don't restart auto-close timer - user must manually dismiss or retry
            }}
            disabled={isMinting}
            style={{
              backgroundColor: isMinting ? '#6b21a8' : '#9945FF',
              color: 'white',
              padding: '10px 20px',
              fontWeight: 'bold',
              fontSize: '14px',
              border: '2px solid #9945FF',
              opacity: isMinting ? 0.7 : 1,
              cursor: isMinting ? 'wait' : 'pointer',
            }}
          >
            {isMinting ? '⏳ Minting...' : '🎨 Mint Badge NFT'}
          </Button>
          <Button
            onClick={() => {
              setIsVisible(false);
              setTimeout(onClose, 300);
            }}
            style={{
              backgroundColor: 'rgba(255, 255, 255, 0.1)',
              color: 'white',
              padding: '10px 20px',
              fontWeight: 'bold',
              fontSize: '14px',
              border: '2px solid rgba(255, 255, 255, 0.3)',
            }}
          >
            Later
          </Button>
        </div>
      </div>

      <style>{`
        @keyframes glow {
          0%, 100% {
            box-shadow: 0 0 30px rgba(255, 215, 0, 0.5), 0 10px 50px rgba(0, 0, 0, 0.5);
          }
          50% {
            box-shadow: 0 0 50px rgba(255, 215, 0, 0.8), 0 10px 50px rgba(0, 0, 0, 0.5);
          }
        }

        @keyframes bounce {
          0%, 100% { transform: translateY(0); }
          25% { transform: translateY(-15px); }
          50% { transform: translateY(0); }
          75% { transform: translateY(-8px); }
        }
      `}</style>
    </div>
  );
}
