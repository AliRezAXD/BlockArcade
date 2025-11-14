import type { DailyChallenge } from '@/lib/agentkit';

interface ChallengeProgressBarProps {
  challenge: DailyChallenge;
  current: number;
  target: number;
  percentage: number;
}

export function ChallengeProgressBar({ challenge, current, target, percentage }: ChallengeProgressBarProps) {
  const getChallengeLabel = () => {
    switch (challenge.type) {
      case 'dodge':
        return `Dodges: ${current}/${target}`;
      case 'collect':
        return `Coins: ${current}/${target}`;
      case 'survive':
        return `Time: ${current}s/${target}s`;
      case 'score':
        return `Score: ${current}/${target}`;
      default:
        return `Progress: ${current}/${target}`;
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return '#4CAF50';
      case 'medium': return '#FFA500';
      case 'hard': return '#FF4444';
      default: return '#FFD700';
    }
  };

  return (
    <div style={{
      position: 'fixed',
      top: '70px',
      left: '50%',
      transform: 'translateX(-50%)',
      backgroundColor: 'rgba(0, 0, 0, 0.85)',
      border: '2px solid #FFD700',
      borderRadius: '12px',
      padding: '12px 20px',
      minWidth: '300px',
      maxWidth: '400px',
      boxShadow: '0 4px 15px rgba(255, 215, 0, 0.3)',
      zIndex: 50,
      backdropFilter: 'blur(10px)',
    }}>
      {/* Challenge Title */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: '10px',
      }}>
        <div style={{
          fontSize: '14px',
          fontWeight: 'bold',
          color: '#FFD700',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
        }}>
          <span>🤖</span>
          <span>Daily Challenge</span>
        </div>
        <div style={{
          fontSize: '11px',
          padding: '3px 10px',
          borderRadius: '12px',
          backgroundColor: getDifficultyColor(challenge.difficulty),
          color: 'white',
          fontWeight: 'bold',
          textTransform: 'uppercase',
        }}>
          {challenge.difficulty}
        </div>
      </div>

      {/* Progress Bar */}
      <div style={{
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
        borderRadius: '8px',
        height: '24px',
        position: 'relative',
        overflow: 'hidden',
        marginBottom: '8px',
      }}>
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          height: '100%',
          width: `${percentage}%`,
          background: 'linear-gradient(90deg, #FFD700, #FFA500)',
          transition: 'width 0.3s ease',
          boxShadow: percentage > 0 ? '0 0 10px rgba(255, 215, 0, 0.5)' : 'none',
        }} />
        <div style={{
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          height: '100%',
          fontSize: '12px',
          fontWeight: 'bold',
          color: 'white',
          textShadow: '0 1px 3px rgba(0, 0, 0, 0.8)',
          zIndex: 1,
        }}>
          {getChallengeLabel()}
        </div>
      </div>

      {/* Completion Status */}
      {percentage >= 100 && (
        <div style={{
          textAlign: 'center',
          fontSize: '12px',
          color: '#4CAF50',
          fontWeight: 'bold',
          animation: 'pulse 1s ease-in-out infinite',
        }}>
          ✅ Challenge Complete! Game over to claim reward.
        </div>
      )}

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.6; }
        }
      `}</style>
    </div>
  );
}
