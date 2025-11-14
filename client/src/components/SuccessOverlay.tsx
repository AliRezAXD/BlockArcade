import { Button } from './ui/button';

interface SuccessOverlayProps {
  score: number;
  signature: string;
  achievement?: string;
  nftMetadata?: any;
  tokenId?: string;
  estimatedValue?: number;
  isNewHighScore?: boolean;
  onClose: () => void;
}

export function SuccessOverlay({
  score,
  signature,
  achievement,
  nftMetadata,
  tokenId,
  estimatedValue,
  isNewHighScore = true,
  onClose
}: SuccessOverlayProps) {
  const explorerUrl = `https://explorer.testnet.carv.io/tx/${signature}`;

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
      justifyContent: 'center',
      padding: '20px',
      animation: 'fadeIn 0.3s ease-in',
      overflow: 'auto'
    }}>
      <div style={{
        backgroundColor: '#1a1a1a',
        borderRadius: '20px',
        border: '4px solid #4CAF50',
        padding: '30px 25px',
        maxWidth: '550px',
        width: '100%',
        textAlign: 'center',
        boxShadow: '0 0 50px rgba(76, 175, 80, 0.3)',
        maxHeight: '90vh',
        overflowY: 'auto',
        margin: 'auto'
      }}>
        <div style={{
          fontSize: '60px',
          marginBottom: '15px',
          animation: 'bounce 0.6s ease-in-out'
        }}>
          {isNewHighScore ? '🎉' : '✅'}
        </div>

        <h1 style={{
          fontSize: '28px',
          color: '#4CAF50',
          marginBottom: '15px',
          fontWeight: 'bold'
        }}>
          {isNewHighScore ? 'New High Score Achieved!' : 'Score Recorded!'}
        </h1>

        <div style={{
          backgroundColor: 'rgba(255, 215, 0, 0.1)',
          border: '2px solid #FFD700',
          borderRadius: '10px',
          padding: '15px',
          marginBottom: '15px'
        }}>
          <div style={{ color: '#999', fontSize: '13px', marginBottom: '5px' }}>
            Your Score
          </div>
          <div style={{ color: '#FFD700', fontSize: '38px', fontWeight: 'bold' }}>
            {score}
          </div>
        </div>

        {achievement && nftMetadata && (
          <div style={{
            backgroundColor: 'rgba(153, 69, 255, 0.1)',
            border: '2px solid #9945FF',
            borderRadius: '10px',
            padding: '15px',
            marginBottom: '15px'
          }}>
            <div style={{
              color: '#9945FF',
              fontSize: '20px',
              fontWeight: 'bold',
              marginBottom: '12px'
            }}>
              {achievement} Achievement Unlocked!
            </div>
            
            <div style={{ color: '#fff', fontSize: '14px', marginBottom: '8px' }}>
              🎨 Banana Soul NFT Metadata Generated:
            </div>
            <div style={{ color: '#ccc', fontSize: '13px', lineHeight: '1.5' }}>
              • {nftMetadata?.name || 'Achievement Badge'}
              <br />
              • Token ID: {tokenId?.slice(0, 16)}...
              <br />
              • Estimated Value: {estimatedValue} SOL
            </div>
            <div style={{
              color: '#666',
              fontSize: '11px',
              marginTop: '8px',
              fontStyle: 'italic'
            }}>
              (Full NFT minting available with Metaplex integration)
            </div>
          </div>
        )}

        <div style={{
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          border: '2px solid #4CAF50',
          borderRadius: '10px',
          padding: '12px',
          marginBottom: '15px'
        }}>
          <div style={{ color: '#4CAF50', fontSize: '13px', marginBottom: '8px' }}>
            ✅ Verified on CARV SVM Testnet
          </div>
          <div style={{
            color: '#fff',
            fontSize: '11px',
            fontFamily: 'monospace',
            wordBreak: 'break-all',
            marginBottom: '8px'
          }}>
            {signature}
          </div>
          <Button
            onClick={() => window.open(explorerUrl, '_blank')}
            style={{
              backgroundColor: '#9945FF',
              color: 'white',
              padding: '10px 20px',
              fontWeight: 'bold',
              width: '100%',
              fontSize: '14px'
            }}
          >
            🔍 View on CARV Explorer
          </Button>
        </div>

        <Button
          onClick={onClose}
          style={{
            backgroundColor: '#FFD700',
            color: '#000',
            padding: '12px 28px',
            fontWeight: 'bold',
            fontSize: '16px',
            width: '100%'
          }}
        >
          Continue Playing 🍌
        </Button>
      </div>

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes bounce {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-20px); }
        }
      `}</style>
    </div>
  );
}
