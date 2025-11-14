import { useEffect, useRef, useState, useCallback } from 'react';
import { useBananaGame } from '@/lib/stores/useBananaGame';
import { decodeReferralCode } from '@/lib/referral-utils';
import { recordReferralOnChain, hasReferralBeenRecorded } from '@/lib/blockchain-referral';
import { generateChallenge, getTodayDateString, getChallengeProgress, markChallengeCompleted, markChallengeAccepted, markChallengePreviewed, dismissChallengeSuggestion, shouldShowChallengeSuggestion, isChallengeActive, isChallengeAvailable, saveChallengeHistory, type DailyChallenge } from '@/lib/agentkit';
import { CARV_RPC_ENDPOINT } from '@/lib/carv-program';
import { DailyChallengeModal } from './DailyChallengeModal';
import { GameUI } from './GameUI';

interface Banana {
  x: number;
  y: number;
  width: number;
  height: number;
  velocityY: number;
  isJumping: boolean;
  animFrame: number;
}

interface Knife {
  x: number;
  y: number;
  width: number;
  height: number;
  id: number;
  counted?: boolean;
}

interface Coin {
  x: number;
  y: number;
  radius: number;
  id: number;
}

const GRAVITY = 0.6;
const JUMP_STRENGTH = -12;
const GROUND_Y = 300;
const BANANA_WIDTH = 40;
const BANANA_HEIGHT = 80;
const KNIFE_WIDTH = 20;
const KNIFE_HEIGHT = 60;
const INITIAL_SPEED = 3;

export function BananaGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [gameStarted, setGameStarted] = useState(false);
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [highScore, setHighScore] = useState(0);
  const [walletAddress, setWalletAddress] = useState<string | null>(null);
  const walletAddressRef = useRef<string | null>(null);
  const [dailyChallenge, setDailyChallenge] = useState<DailyChallenge | null>(null);
  const [showChallengeModal, setShowChallengeModal] = useState(false);
  const [challengeAccepted, setChallengeAccepted] = useState(false);
  const [challengeCompleted, setChallengeCompleted] = useState(false);

  const [walletGateStatus, setWalletGateStatus] = useState({ ready: false, message: `Connect your wallet and set the RPC endpoint to ${CARV_RPC_ENDPOINT} before playing.` });
  const [canvasWidth, setCanvasWidth] = useState(800);
  const [canvasHeight, setCanvasHeight] = useState(400);
  const gameStartTimeRef = useRef<number>(0);
  const animationFrameRef = useRef<number>();
  const lastKnifeSpawnRef = useRef(0);
  const lastCoinSpawnRef = useRef(0);
  const animFrameCountRef = useRef(0);
  const groundOffsetRef = useRef(0);
  const gameSpeedRef = useRef(INITIAL_SPEED);
  const scoreRef = useRef(0);
  const frameCountForUIRef = useRef(0);
  const referralBonusRef = useRef(0);
  const totalDodgesRef = useRef(0);
  const coinsCollectedRef = useRef(0);
  const coinImageRef = useRef<HTMLImageElement | null>(null);
  
  const gameStartedRef = useRef(false);
  const gameOverRef = useRef(false);

  const bananaRef = useRef<Banana>({
    x: 100,
    y: GROUND_Y,
    width: BANANA_WIDTH,
    height: BANANA_HEIGHT,
    velocityY: 0,
    isJumping: false,
    animFrame: 0
  });

  const knivesRef = useRef<Knife[]>([]);
  const coinsRef = useRef<Coin[]>([]);
  const keysRef = useRef({ space: false, touch: false });

  const { playJumpSound, playHitSound, playCoinSound } = useBananaGame();

  useEffect(() => {
    const savedHighScore = localStorage.getItem('bananaHighScore');
    if (savedHighScore) {
      setHighScore(parseInt(savedHighScore));
    }

    // Load coin image
    const coinImage = new Image();
    coinImage.src = '/carv-coin.png';
    coinImage.onload = () => {
      coinImageRef.current = coinImage;
      console.log('💰 Coin image loaded');
    };
    coinImage.onerror = () => {
      console.error('❌ Failed to load coin image');
    };

    // Check for referral code in URL
    const urlParams = new URLSearchParams(window.location.search);
    const refCode = urlParams.get('ref');
    if (refCode) {
      // Give 100 point bonus for using referral code
      referralBonusRef.current = 100;
      console.log(`🎁 Referral code detected: ${refCode} - Bonus: +100 points!`);
      
      // Store referral code to apply bonus later
      localStorage.setItem('pendingReferralCode', refCode);
    }

    // Always generate the daily challenge so it's available
    const challenge = generateChallenge();
    setDailyChallenge(challenge);
    
    // Check if challenge is active from previous session
    if (isChallengeActive()) {
      setChallengeAccepted(true);
      console.log('🤖 Resuming active challenge:', challenge);
    }

    // Note: Wallet is NOT auto-loaded from localStorage
    // User must manually click "Connect Wallet" each time
  }, []);

  // Reset challengeAccepted when challenge is completed
  useEffect(() => {
    if (challengeCompleted) {
      setChallengeAccepted(false);
      console.log('✅ Challenge completed - hiding banner and progress bar');
    }
  }, [challengeCompleted]);

  // Update wallet reference when wallet changes
  useEffect(() => {
    walletAddressRef.current = walletAddress;
    if (walletAddress) {
      localStorage.setItem('currentWallet', walletAddress);
    }
  }, [walletAddress]);

  // Responsive canvas sizing
  useEffect(() => {
    const updateCanvasSize = () => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      
      // Calculate canvas dimensions (full width, 2:1 aspect ratio)
      // Leave some space for UI elements (150px for header/footer)
      const availableHeight = height - 150;
      
      // Try full width first
      let newWidth = width;
      let newHeight = width / 2; // 2:1 aspect ratio
      
      // If height is too large, constrain by height
      if (newHeight > availableHeight) {
        newHeight = availableHeight;
        newWidth = newHeight * 2;
      }
      
      setCanvasWidth(Math.floor(newWidth));
      setCanvasHeight(Math.floor(newHeight));
    };

    updateCanvasSize();
    window.addEventListener('resize', updateCanvasSize);
    
    return () => window.removeEventListener('resize', updateCanvasSize);
  }, []);

  const drawBanana = (ctx: CanvasRenderingContext2D, banana: Banana) => {
    const x = banana.x;
    const y = banana.y;
    
    ctx.save();
    ctx.translate(x + banana.width / 2, y + banana.height / 2);
    
    ctx.fillStyle = '#FFD700';
    ctx.beginPath();
    ctx.ellipse(0, -10, 18, 35, 0, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.fillStyle = '#228B22';
    ctx.beginPath();
    ctx.moveTo(-8, -42);
    ctx.lineTo(-5, -50);
    ctx.lineTo(0, -45);
    ctx.lineTo(5, -50);
    ctx.lineTo(8, -42);
    ctx.lineTo(0, -35);
    ctx.closePath();
    ctx.fill();
    
    ctx.fillStyle = '#000000';
    const legOffset = banana.animFrame === 0 ? 0 : 5;
    ctx.fillRect(-12 + legOffset, 25, 8, 15);
    ctx.fillRect(4 - legOffset, 25, 8, 15);
    
    ctx.fillStyle = '#000000';
    ctx.beginPath();
    ctx.arc(-8, -5, 3, 0, Math.PI * 2);
    ctx.arc(8, -5, 3, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 5, 8, 0, Math.PI);
    ctx.stroke();
    
    ctx.restore();
  };

  const drawKnife = (ctx: CanvasRenderingContext2D, knife: Knife) => {
    ctx.fillStyle = '#C0C0C0';
    ctx.fillRect(knife.x, knife.y, knife.width - 5, knife.height - 20);
    
    ctx.fillStyle = '#8B4513';
    ctx.fillRect(knife.x, knife.y + knife.height - 20, knife.width - 5, 20);
    
    ctx.strokeStyle = '#A0A0A0';
    ctx.lineWidth = 1;
    ctx.strokeRect(knife.x, knife.y, knife.width - 5, knife.height - 20);
  };

  const drawCoin = (ctx: CanvasRenderingContext2D, coin: Coin) => {
    if (coinImageRef.current && coinImageRef.current.complete) {
      // Draw the custom coin image
      const size = coin.radius * 2;
      ctx.drawImage(
        coinImageRef.current,
        coin.x - coin.radius,
        coin.y - coin.radius,
        size,
        size
      );
    } else {
      // Fallback to drawing a circle if image not loaded
      ctx.fillStyle = '#FFD700';
      ctx.beginPath();
      ctx.arc(coin.x, coin.y, coin.radius, 0, Math.PI * 2);
      ctx.fill();
      
      ctx.strokeStyle = '#FFA500';
      ctx.lineWidth = 2;
      ctx.stroke();
      
      ctx.fillStyle = '#FFA500';
      ctx.font = 'bold 12px Arial';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('C', coin.x, coin.y);
    }
  };

  const drawBackground = (ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement) => {
    ctx.fillStyle = '#87CEEB';
    ctx.fillRect(0, 0, canvas.width, GROUND_Y + BANANA_HEIGHT + 20);
    
    ctx.fillStyle = '#90EE90';
    ctx.fillRect(0, GROUND_Y + BANANA_HEIGHT + 20, canvas.width, canvas.height - (GROUND_Y + BANANA_HEIGHT + 20));
  };

  const checkCollision = (banana: Banana, knife: Knife): boolean => {
    // Standard AABB collision detection without margin
    const collision = (
      banana.x < knife.x + knife.width &&
      banana.x + banana.width > knife.x &&
      banana.y < knife.y + knife.height &&
      banana.y + banana.height > knife.y
    );
    
    if (collision) {
      console.log('💥 Collision detected!', {
        bananaX: banana.x,
        bananaY: banana.y,
        knifeX: knife.x,
        knifeY: knife.y
      });
    }
    
    return collision;
  };

  const checkCoinCollision = (banana: Banana, coin: Coin): boolean => {
    const bananaCenterX = banana.x + banana.width / 2;
    const bananaCenterY = banana.y + banana.height / 2;
    const distance = Math.sqrt(
      Math.pow(bananaCenterX - coin.x, 2) + Math.pow(bananaCenterY - coin.y, 2)
    );
    return distance < coin.radius + banana.width / 2;
  };

  const jump = () => {
    if (!bananaRef.current.isJumping) {
      bananaRef.current.velocityY = JUMP_STRENGTH;
      bananaRef.current.isJumping = true;
      playJumpSound();
    }
  };

  const gameLoop = (timestamp: number) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx || !gameStartedRef.current || gameOverRef.current) {
      return;
    }

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    drawBackground(ctx, canvas);
    
    const banana = bananaRef.current;
    banana.velocityY += GRAVITY;
    banana.y += banana.velocityY;
    
    if (banana.y >= GROUND_Y) {
      banana.y = GROUND_Y;
      banana.velocityY = 0;
      banana.isJumping = false;
    }
    
    animFrameCountRef.current++;
    if (animFrameCountRef.current % 10 === 0 && !banana.isJumping) {
      banana.animFrame = banana.animFrame === 0 ? 1 : 0;
    }
    
    drawBanana(ctx, banana);
    
    // Manual control - ONLY jump when user presses space or taps
    if (keysRef.current.space || keysRef.current.touch) {
      console.log('👆 User input detected - jumping');
      jump();
      keysRef.current.touch = false;
    }
    
    const currentSpeed = gameSpeedRef.current;
    groundOffsetRef.current += currentSpeed;
    
    if (timestamp - lastKnifeSpawnRef.current > 1500) {
      knivesRef.current.push({
        x: canvas.width,
        y: GROUND_Y + BANANA_HEIGHT - KNIFE_HEIGHT + 20,
        width: KNIFE_WIDTH,
        height: KNIFE_HEIGHT,
        id: Date.now()
      });
      lastKnifeSpawnRef.current = timestamp;
    }
    
    if (timestamp - lastCoinSpawnRef.current > 2000) {
      const coinY = GROUND_Y - Math.random() * 100;
      coinsRef.current.push({
        x: canvas.width,
        y: coinY,
        radius: 15,
        id: Date.now()
      });
      lastCoinSpawnRef.current = timestamp;
    }
    
    knivesRef.current = knivesRef.current.filter(knife => {
      knife.x -= currentSpeed;
      if (knife.x + knife.width > 0) {
        drawKnife(ctx, knife);
        if (checkCollision(banana, knife)) {
          gameOverRef.current = true;
          setGameOver(true);
          playHitSound();
          const currentScore = Math.floor(scoreRef.current);
          setScore(currentScore);
          if (currentScore > highScore) {
            setHighScore(currentScore);
            localStorage.setItem('bananaHighScore', currentScore.toString());
          }
          
          // Save game stats under actual wallet or guest
          const wallet = walletAddressRef.current || 'guest';
          console.log('💾 Saving stats for wallet:', wallet);
          
          const totalGames = parseInt(localStorage.getItem(`totalGames_${wallet}`) || '0') + 1;
          const totalDodges = parseInt(localStorage.getItem(`totalDodges_${wallet}`) || '0') + totalDodgesRef.current;
          const bananaTokens = parseInt(localStorage.getItem(`bananaTokens_${wallet}`) || '0') + 
                               totalDodgesRef.current + (coinsCollectedRef.current * 10);
          
          localStorage.setItem(`totalGames_${wallet}`, totalGames.toString());
          localStorage.setItem(`totalDodges_${wallet}`, totalDodges.toString());
          localStorage.setItem(`bananaTokens_${wallet}`, bananaTokens.toString());
          
          // Process referral bonus if there was a pending referral code
          const pendingRef = localStorage.getItem('pendingReferralCode');
          if (pendingRef && wallet !== 'guest') {
            // Decode referral code to get referrer's wallet
            const referrerWallet = decodeReferralCode(pendingRef);
            if (referrerWallet && referrerWallet !== wallet) {
              // Record referral on blockchain (async, don't block game end)
              hasReferralBeenRecorded(referrerWallet, wallet).then(alreadyRecorded => {
                if (!alreadyRecorded) {
                  recordReferralOnChain(referrerWallet, wallet).then(result => {
                    if (result.success) {
                      console.log('✅ Referral recorded on-chain! Signature:', result.signature);
                      console.log('🎁 Referrer credited:', referrerWallet.slice(0, 8) + '...');
                    } else {
                      console.warn('⚠️ Failed to record referral on-chain:', result.error);
                    }
                  });
                } else {
                  console.log('ℹ️ Referral already recorded on-chain, skipping duplicate');
                }
              });
            } else if (!referrerWallet) {
              console.warn('⚠️ Could not decode referral code:', pendingRef);
            }
            
            // Clear pending code and bonus
            localStorage.removeItem('pendingReferralCode');
            referralBonusRef.current = 0;
          }
          
          console.log('📊 Game stats saved:');
          console.log('  Wallet:', wallet);
          console.log('  Total Games:', totalGames);
          console.log('  Total Dodges:', totalDodges);
          console.log('  Banana Tokens:', bananaTokens);
          console.log('  Coins Collected this game:', coinsCollectedRef.current);
          
          return false;
        }
        
        // Count successful dodge when knife passes banana
        if (knife.x + knife.width < banana.x && !knife.counted) {
          totalDodgesRef.current++;
          knife.counted = true;
        }
        
        return true;
      }
      return false;
    });
    
    coinsRef.current = coinsRef.current.filter(coin => {
      coin.x -= currentSpeed;
      if (coin.x + coin.radius > 0) {
        drawCoin(ctx, coin);
        if (checkCoinCollision(banana, coin)) {
          coinsCollectedRef.current++;
          playCoinSound();
          console.log('🪙 Coin collected! Total coins:', coinsCollectedRef.current);
          return false;
        }
        return true;
      }
      return false;
    });
    
    // Score multiplier based on coins collected: 1x + 0.5x per coin
    const scoreMultiplier = 1 + (coinsCollectedRef.current * 0.5);
    scoreRef.current += 0.1 * scoreMultiplier;
    
    frameCountForUIRef.current++;
    if (frameCountForUIRef.current % 5 === 0) {
      setScore(Math.floor(scoreRef.current));
    }
    
    // Check challenge completion (only once per game)
    if (challengeAccepted && dailyChallenge && !challengeCompleted) {
      const progress = getChallengeProgress(dailyChallenge, {
        score: Math.floor(scoreRef.current),
        dodges: totalDodgesRef.current,
        coins: coinsCollectedRef.current,
        timeSeconds: Math.floor((Date.now() - gameStartTimeRef.current) / 1000),
      });
      
      if (progress.percentage >= 100) {
        setChallengeCompleted(true);
        markChallengeCompleted(); // Mark as completed in localStorage
        console.log('🎉 Daily challenge completed!');
        console.log(`✨ Challenge reward: ${dailyChallenge.reward}`);
      }
    }
    
    gameSpeedRef.current = INITIAL_SPEED + Math.floor(scoreRef.current / 100) * 0.5;
    
    animationFrameRef.current = requestAnimationFrame(gameLoop);
  };

  const resetToMenu = () => {
    gameStartedRef.current = false;
    gameOverRef.current = false;
    setGameStarted(false);
    setGameOver(false);
    scoreRef.current = 0;
    setScore(0);
    knivesRef.current = [];
    coinsRef.current = [];
    gameSpeedRef.current = INITIAL_SPEED;
    // Clear any stale input flags
    keysRef.current = { space: false, touch: false };
    bananaRef.current = {
      x: 100,
      y: GROUND_Y,
      width: BANANA_WIDTH,
      height: BANANA_HEIGHT,
      velocityY: 0,
      isJumping: false,
      animFrame: 0
    };
  };

  const startGame = () => {
    if (!walletGateStatus.ready) {
      alert(walletGateStatus.message || `Connect your wallet and set the RPC endpoint to ${CARV_RPC_ENDPOINT} before playing.`);
      return;
    }

    console.log('🎮 Starting game');
    gameStartedRef.current = true;
    gameOverRef.current = false;
    setGameStarted(true);
    setGameOver(false);
    scoreRef.current = referralBonusRef.current; // Start with referral bonus if any
    setScore(referralBonusRef.current);
    frameCountForUIRef.current = 0;
    totalDodgesRef.current = 0;
    coinsCollectedRef.current = 0;
    gameStartTimeRef.current = Date.now(); // Track start time for challenge
    setChallengeCompleted(false); // Reset challenge completion
    // Clear any stale input flags from previous game sessions
    keysRef.current = { space: false, touch: false };
    console.log('✅ Input flags reset to:', keysRef.current);
    if (referralBonusRef.current > 0) {
      console.log('🎁 Starting with referral bonus:', referralBonusRef.current);
    }
    if (challengeAccepted && dailyChallenge) {
      console.log('🤖 Challenge active:', dailyChallenge);
    }
    bananaRef.current = {
      x: 100,
      y: GROUND_Y,
      width: BANANA_WIDTH,
      height: BANANA_HEIGHT,
      velocityY: 0,
      isJumping: false,
      animFrame: 0
    };
    knivesRef.current = [];
    coinsRef.current = [];
    lastKnifeSpawnRef.current = 0;
    lastCoinSpawnRef.current = 0;
    groundOffsetRef.current = 0;
    gameSpeedRef.current = INITIAL_SPEED;
  };

  useEffect(() => {
    if (gameStarted && !gameOver) {
      animationFrameRef.current = requestAnimationFrame(gameLoop);
    }
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [gameStarted, gameOver]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        e.preventDefault();
        if (!gameStarted || gameOver) {
          startGame();
        } else {
          console.log('⌨️ Space key pressed');
          keysRef.current.space = true;
        }
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        keysRef.current.space = false;
      }
    };

    const handleTouch = (e: TouchEvent) => {
      e.preventDefault();
      if (!gameStarted || gameOver) {
        startGame();
      } else {
        console.log('👆 Touch detected');
        keysRef.current.touch = true;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('touchstart', handleTouch);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('touchstart', handleTouch);
    };
  }, [gameStarted, gameOver]);

  const handleOpenChallenge = () => {
    if (!isChallengeAvailable()) {
      alert('Daily challenge already completed. Come back tomorrow for a new one!');
      return;
    }

    if (dailyChallenge) {
      markChallengePreviewed();
      setShowChallengeModal(true);
      console.log('dY- Opening challenge modal');
    } else {
      console.warn('?s??,? No daily challenge available');
    }
  };

  const handleAcceptChallenge = () => {
    if (!isChallengeAvailable()) {
      alert('Daily challenge already completed. Come back tomorrow!');
      setShowChallengeModal(false);
      return;
    }

    setChallengeAccepted(true);
    setShowChallengeModal(false);
    markChallengeAccepted();
    console.log('? Daily challenge accepted!');
  };

  const handleSkipChallenge = () => {
    dismissChallengeSuggestion();
    setShowChallengeModal(false);
    console.log('⏭️ Daily challenge dismissed');
  };

  const handleWalletStatusChange = useCallback((status: { ready: boolean; message?: string }) => {
    setWalletGateStatus({
      ready: Boolean(status.ready),
      message: status.message || `Connect your wallet and set the RPC endpoint to ${CARV_RPC_ENDPOINT} before playing.`,
    });
  }, []);

  return (
    <div style={{ 
      width: '100vw', 
      height: '100vh', 
      display: 'flex', 
      flexDirection: 'column',
      alignItems: 'center', 
      justifyContent: 'center',
      backgroundColor: '#1a1a1a',
      position: 'relative',
      overflow: 'hidden'
    }}>
      {showChallengeModal && dailyChallenge && (
        <DailyChallengeModal
          challenge={dailyChallenge}
          onAccept={handleAcceptChallenge}
          onSkip={handleSkipChallenge}
        />
      )}

      <GameUI 
        score={Math.floor(score)} 
        highScore={highScore}
        gameStarted={gameStarted}
        gameOver={gameOver}
        walletAddress={walletAddress}
        coinsCollected={coinsCollectedRef.current}
        dailyChallenge={challengeAccepted ? dailyChallenge : null}
        challengeProgress={challengeAccepted && dailyChallenge && !challengeCompleted ? getChallengeProgress(
          dailyChallenge,
          {
            score: Math.floor(score),
            dodges: totalDodgesRef.current,
            coins: coinsCollectedRef.current,
            timeSeconds: Math.floor((Date.now() - gameStartTimeRef.current) / 1000),
          }
        ) : undefined}
        challengeCompleted={challengeCompleted}
        hasChallengeAvailable={isChallengeAvailable()}
        shouldShowChallengeSuggestion={shouldShowChallengeSuggestion()}
        onStart={startGame}
        onResetToMenu={resetToMenu}
        onWalletChange={setWalletAddress}
        onOpenChallenge={handleOpenChallenge}
        onWalletStatusChange={handleWalletStatusChange}
      />
      
      <canvas
        ref={canvasRef}
        width={canvasWidth}
        height={canvasHeight}
        style={{
          border: '4px solid #FFD700',
          borderRadius: '10px',
          width: '100%',
          backgroundColor: '#87CEEB',
          boxShadow: '0 0 20px rgba(255, 215, 0, 0.5)'
        }}
      />
    </div>
  );
}
