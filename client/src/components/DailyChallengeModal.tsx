import { Button } from './ui/button';
import type { DailyChallenge } from '@/lib/agentkit';

interface DailyChallengeModalProps {
  challenge: DailyChallenge;
  onAccept: () => void;
  onSkip: () => void;
}

export function DailyChallengeModal({ challenge, onAccept, onSkip }: DailyChallengeModalProps) {
  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return '#4CAF50';
      case 'medium': return '#FFA500';
      case 'hard': return '#FF4444';
      default: return '#FFD700';
    }
  };

  const getChallengeDescription = () => {
    switch (challenge.type) {
      case 'dodge':
        return `Dodge ${challenge.target} knives`;
      case 'collect':
        return `Collect ${challenge.target} coins`;
      case 'survive':
        return `Survive for ${challenge.target} seconds`;
      case 'score':
        return `Score ${challenge.target} points`;
      default:
        return 'Complete the challenge';
    }
  };

  const getChallengeIcon = () => {
    switch (challenge.type) {
      case 'dodge': return '🔪';
      case 'collect': return '🪙';
      case 'survive': return '⏱️';
      case 'score': return '🎯';
      default: return '⭐';
    }
  };

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.85)',
      zIndex: 2000,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px',
    }}>
      <div style={{
        backgroundColor: '#1a1a1a',
        borderRadius: '20px',
        padding: '40px 30px',
        maxWidth: '500px',
        width: '100%',
        border: '3px solid #FFD700',
        boxShadow: '0 0 40px rgba(255, 215, 0, 0.4), 0 0 80px rgba(255, 215, 0, 0.2)',
        animation: 'slideDown 0.4s ease-out',
      }}>
        {/* Header */}
        <div style={{
          textAlign: 'center',
          marginBottom: '25px',
        }}>
          <div style={{
            fontSize: '64px',
            marginBottom: '10px',
          }}>
            🤖
          </div>
          <h2 style={{
            fontSize: '28px',
            fontWeight: 'bold',
            background: 'linear-gradient(135deg, #FFD700, #FFA500)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            margin: 0,
            marginBottom: '10px',
          }}>
            Daily AI Challenge
          </h2>
          <div style={{
            display: 'inline-block',
            padding: '6px 16px',
            borderRadius: '20px',
            backgroundColor: getDifficultyColor(challenge.difficulty),
            color: 'white',
            fontSize: '12px',
            fontWeight: 'bold',
            textTransform: 'uppercase',
            letterSpacing: '1px',
          }}>
            {challenge.difficulty}
          </div>
        </div>

        {/* Challenge Details */}
        <div style={{
          backgroundColor: 'rgba(255, 215, 0, 0.1)',
          border: '2px solid rgba(255, 215, 0, 0.3)',
          borderRadius: '15px',
          padding: '20px',
          marginBottom: '25px',
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '15px',
            marginBottom: '15px',
          }}>
            <div style={{
              fontSize: '48px',
            }}>
              {getChallengeIcon()}
            </div>
            <div style={{ flex: 1 }}>
              <div style={{
                fontSize: '20px',
                fontWeight: 'bold',
                color: '#FFD700',
                marginBottom: '5px',
              }}>
                {getChallengeDescription()}
              </div>
              <div style={{
                fontSize: '14px',
                color: '#999',
              }}>
                {challenge.reward}
              </div>
            </div>
          </div>

          {/* AI Tip */}
          <div style={{
            backgroundColor: 'rgba(0, 0, 0, 0.4)',
            borderRadius: '10px',
            padding: '15px',
            borderLeft: '4px solid #FFD700',
          }}>
            <div style={{
              fontSize: '12px',
              color: '#FFD700',
              fontWeight: 'bold',
              marginBottom: '8px',
              textTransform: 'uppercase',
              letterSpacing: '1px',
            }}>
              💡 AI Tip
            </div>
            <div style={{
              fontSize: '16px',
              color: 'white',
              lineHeight: '1.5',
            }}>
              {challenge.aiTip}
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div style={{
          display: 'flex',
          gap: '15px',
        }}>
          <Button
            onClick={onAccept}
            style={{
              flex: 1,
              backgroundColor: '#FFD700',
              color: '#000',
              padding: '14px 24px',
              fontSize: '16px',
              fontWeight: 'bold',
              border: 'none',
              boxShadow: '0 4px 15px rgba(255, 215, 0, 0.4)',
            }}
          >
            ✅ Accept Challenge
          </Button>
          <Button
            onClick={onSkip}
            style={{
              backgroundColor: '#333',
              color: 'white',
              padding: '14px 24px',
              fontSize: '16px',
            }}
          >
            Skip
          </Button>
        </div>

        {/* Note */}
        <div style={{
          textAlign: 'center',
          fontSize: '12px',
          color: '#666',
          marginTop: '20px',
        }}>
          Complete to earn a bonus badge on the blockchain!
        </div>
      </div>

      <style>{`
        @keyframes slideDown {
          from {
            opacity: 0;
            transform: translateY(-30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  );
}
