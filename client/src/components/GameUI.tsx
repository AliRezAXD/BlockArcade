import { useState, useEffect, useCallback } from 'react';

import { useWallet } from '@solana/wallet-adapter-react';

import { WalletMultiButton } from '@solana/wallet-adapter-react-ui';

import { Button } from './ui/button';

import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';

import { useBananaGame } from '@/lib/stores/useBananaGame';

import { recordHighScoreOnChain, mintBadgeOnChain } from '@/lib/blockchain';

import { CARV_RPC_ENDPOINT } from '@/lib/carv-program';

import { Leaderboard } from './Leaderboard';

import { UserProfile } from './UserProfile';

import { TransactionHistory } from './TransactionHistory';

import { SuccessOverlay } from './SuccessOverlay';

import { generateReferralCode, getShortReferralCode } from '@/lib/referral-utils';

import { saveTransaction } from '@/lib/transaction-storage';

import { AchievementsBar } from './AchievementsBar';

import { BadgesViewer } from './BadgesViewer';

import { AchievementUnlockNotification } from './AchievementUnlockNotification';

import { ChallengeProgressBar } from './ChallengeProgressBar';

import { MissedChallengesPanel } from './MissedChallengesPanel';

import { useLeaderboard } from '@/lib/stores/useLeaderboard';

import type { DailyChallenge } from '@/lib/agentkit';

import { getTodayDateString, saveChallengeHistory } from '@/lib/agentkit';

import { 

  checkScoreAchievements, 

  checkCoinAchievements,

  checkGamesPlayedAchievements,

  checkCumulativePointsAchievements,

  type BadgeData 

} from '@/lib/achievement-system';




interface GameUIProps {

  score: number;

  highScore: number;

  gameStarted: boolean;

  gameOver: boolean;

  walletAddress: string | null;

  coinsCollected: number;

  dailyChallenge: DailyChallenge | null;

  challengeProgress?: {

    current: number;

    target: number;

    percentage: number;

  };

  challengeCompleted: boolean;

  hasChallengeAvailable: boolean;

  shouldShowChallengeSuggestion: boolean;

  onStart: () => void;

  onResetToMenu: () => void;

  onWalletChange: (address: string | null) => void;

  onOpenChallenge: () => void;

  onChallengeCompleted?: (challenge: DailyChallenge) => void;

  onWalletStatusChange?: (status: {
    ready: boolean;
    connected: boolean;
    networkOk: boolean;
    message?: string;
  }) => void;
}



declare global {

  interface Window {

    solana?: any;

    solanaWeb3?: any;

  }

}



export function GameUI({ score, highScore, gameStarted, gameOver, walletAddress, coinsCollected, dailyChallenge, challengeProgress, challengeCompleted, hasChallengeAvailable, shouldShowChallengeSuggestion, onStart, onResetToMenu, onWalletChange, onOpenChallenge, onChallengeCompleted, onWalletStatusChange }: GameUIProps) {

  const [showMintPrompt, setShowMintPrompt] = useState(false);

  const [showChallengeRewardPrompt, setShowChallengeRewardPrompt] = useState(false);

  const [challengeRewardError, setChallengeRewardError] = useState<string | null>(null);

  const [isMintingChallenge, setIsMintingChallenge] = useState(false);

  const [showLeaderboard, setShowLeaderboard] = useState(false);

  const [showProfile, setShowProfile] = useState(false);

  const [showTransactionHistory, setShowTransactionHistory] = useState(false);

  const [showBadgesViewer, setShowBadgesViewer] = useState(false);

  const [showChallengeHistory, setShowChallengeHistory] = useState(false);

  const [successData, setSuccessData] = useState<any>(null);

  const [achievementNotification, setAchievementNotification] = useState<BadgeData | null>(null);

  const [achievementQueue, setAchievementQueue] = useState<BadgeData[]>([]);

  const [badgeRefresh, setBadgeRefresh] = useState(0);

  const [networkStatus, setNetworkStatus] = useState<'unknown' | 'ok' | 'invalid'>('unknown');
  const [networkMessage, setNetworkMessage] = useState('Connect your wallet to start playing on CARV SVM Testnet.');
  const rpcInstruction = `Please set your wallet RPC endpoint to ${CARV_RPC_ENDPOINT} (CARV SVM Testnet) before playing.`;

  const { toggleMute, isMuted } = useBananaGame();

  const { addScore, triggerRefresh } = useLeaderboard();

  const { publicKey, disconnect, connected, wallet, signTransaction } = useWallet();

  const detectCarvNetwork = useCallback(() => {
    const adapterAny = wallet?.adapter as any;
    const endpointCandidates = [
      adapterAny?.wallet?.adapter?.rpcEndpoint,
      adapterAny?.wallet?.adapter?.connection?.rpcEndpoint,
      adapterAny?.wallet?.adapter?.connection?._rpcEndpoint,
      adapterAny?.connection?.rpcEndpoint,
      adapterAny?.connection?._rpcEndpoint,
      adapterAny?.rpcEndpoint,
      adapterAny?._rpcEndpoint,
      (window as any)?.solana?.rpcEndpoint,
      (window as any)?.solana?.provider?.rpcEndpoint,
      (window as any)?.solana?.provider?.connection?._rpcEndpoint,
      (window as any)?.solana?.connection?._rpcEndpoint,
    ].filter((endpoint): endpoint is string => typeof endpoint === 'string');
    const normalizedEndpoints = endpointCandidates.map((endpoint) => endpoint.toLowerCase());
    const endpointMatch = normalizedEndpoints.some(
      (endpoint) =>
        endpoint.includes('rpc.testnet.carv.io') ||
        endpoint.includes('carv.io/rpc') ||
        endpoint === CARV_RPC_ENDPOINT.toLowerCase()
    );

    const networks = [
      adapterAny?.wallet?.adapter?.network,
      adapterAny?.network,
      adapterAny?._network,
      adapterAny?.cluster,
      (window as any)?.solana?.networkVersion,
      (window as any)?.solana?.provider?.network,
    ]
      .map((val: any) => (typeof val === 'string' ? val.toLowerCase() : ''))
      .filter(Boolean);
    const networkMatch = networks.some((net: string) => net.includes('carv'));
    return endpointMatch || networkMatch;
  }, [wallet]);

  const handleNetworkRecheck = useCallback(() => {
    if (!publicKey || !connected) {
      setNetworkStatus('invalid');
      setNetworkMessage('Connect your wallet to start playing on CARV SVM Testnet.');
      onWalletStatusChange?.({
        ready: false,
        connected: false,
        networkOk: false,
        message: 'Connect your wallet to start playing on CARV SVM Testnet.',
      });
      return false;
    }
    const networkOk = detectCarvNetwork();
    setNetworkStatus(networkOk ? 'ok' : 'invalid');
    setNetworkMessage(networkOk ? '' : rpcInstruction);
    onWalletStatusChange?.({
      ready: networkOk,
      connected: true,
      networkOk,
      message: networkOk ? undefined : rpcInstruction,
    });
    return networkOk;
  }, [publicKey, connected, detectCarvNetwork, onWalletStatusChange, rpcInstruction]);

  const handleForceNetworkReady = useCallback(() => {
    setNetworkStatus('ok');
    setNetworkMessage('');
    onWalletStatusChange?.({
      ready: true,
      connected: Boolean(publicKey && connected),
      networkOk: true,
      message: undefined,
    });
  }, [connected, publicKey, onWalletStatusChange]);




  const walletReadyForPlay = connected && networkStatus === 'ok';
  const menuLocked = !walletReadyForPlay;
  const walletGateMessage = networkMessage || rpcInstruction;

  const handleStartClick = () => {
    if (!walletReadyForPlay) {
      alert(walletGateMessage);
      return;
    }
    onStart();
  };


  

  // Wallet adapter hooks



  useEffect(() => {
    if (!connected || !publicKey) {
      setNetworkStatus('invalid');
      setNetworkMessage('Connect your wallet to start playing on CARV SVM Testnet.');
      onWalletStatusChange?.({
        ready: false,
        connected: false,
        networkOk: false,
        message: 'Connect your wallet to start playing on CARV SVM Testnet.',
      });
    }
  }, [connected, publicKey, onWalletStatusChange]);

  // Sync wallet adapter state with game state

  useEffect(() => {

    if (publicKey && connected) {

      const address = publicKey.toString();

      onWalletChange(address);

      localStorage.setItem('currentWallet', address);

      

      // Initialize stats for new wallets and repair corrupted values

      const statsKeys = [

        'totalGames',

        'totalDodges',

        'bananaTokens',

        'referralCount',

        'cumulativePoints'

      ];

      

      statsKeys.forEach(key => {

        const storageKey = `${key}_${address}`;

        const value = localStorage.getItem(storageKey);

        

        // If missing or corrupted (NaN), reset to 0

        if (!value || Number.isNaN(parseInt(value, 10))) {

          localStorage.setItem(storageKey, '0');

          if (key === 'cumulativePoints') {

            console.log('📝 Initialized/repaired achievement tracking for wallet');

          }

        }

      });

      

      console.log('✅ Connected to wallet:', address);

      console.log('🔗 Using wallet:', wallet?.adapter?.name);

      handleNetworkRecheck();


      

      // Test connection to CARV SVM Testnet

      if (window.solanaWeb3) {

        try {

          const { Connection } = window.solanaWeb3;

          const connection = new Connection(CARV_RPC_ENDPOINT, 'confirmed');

          connection.getBalance(publicKey).then((balance: number) => {

            console.log('🔗 Connected to CARV SVM Testnet');

            console.log('💰 Testnet Balance:', balance / 1000000000, 'SOL');

          }).catch((_err: unknown) => {

            console.warn('⚠️ Could not connect to CARV testnet, but wallet connected successfully');

          });

        } catch (rpcError) {

          console.warn('⚠️ Could not connect to CARV testnet, but wallet connected successfully');

        }

      }

    } else if (!connected && walletAddress) {

      // Wallet disconnected

      onWalletChange(null);

      localStorage.removeItem('currentWallet');

      setNetworkStatus('invalid');
      setNetworkMessage('Connect your wallet to start playing on CARV SVM Testnet.');
      onWalletStatusChange?.({
        ready: false,
        connected: false,
        networkOk: false,
        message: 'Connect your wallet to start playing on CARV SVM Testnet.',
      });


      console.log('👋 Wallet disconnected');

    }

  }, [publicKey, connected, wallet, onWalletChange, handleNetworkRecheck, onWalletStatusChange]);



  // Show achievement notification when challenge is completed (immediately, regardless of game state)

  useEffect(() => {

    if (challengeCompleted && dailyChallenge) {

      // Check if we've already minted for this challenge completion

      const today = getTodayDateString();

      const todayDate = new Date();

      const legacyKey = `challengeNFTMinted_${todayDate.getFullYear()}-${todayDate.getMonth() + 1}-${todayDate.getDate()}`;

      const newKey = `challengeNFTMinted_${today}`;

      

      if (localStorage.getItem(newKey) !== 'true' && localStorage.getItem(legacyKey) !== 'true') {

        // Create badge for challenge completion

        const challengeBadgeId = `challenge_${getTodayDateString()}`;

        const challengeBadge: BadgeData = {

          id: challengeBadgeId,

          name: dailyChallenge.reward,

          description: `Completed ${dailyChallenge.type} challenge: ${dailyChallenge.target} ${dailyChallenge.type === 'survive' ? 'seconds' : dailyChallenge.type === 'score' ? 'points' : 'items'}`,

          icon: '🤖',

          type: 'score',

          achievement: `DailyChallenge_${getTodayDateString()}` as any,

          threshold: dailyChallenge.target,

          unlocked: true,

          unlockedAt: Date.now(),

        };

        

        // Add to achievement queue for notification (with dedupe check)

        setAchievementQueue(prev => {

          // Check if badge already exists in queue

          if (prev.some(badge => badge.id === challengeBadgeId)) {

            console.log('⚠️ Challenge badge already in queue, skipping duplicate');

            return prev;

          }

          console.log('🎉 Challenge completed mid-game! Badge added to notification queue');

          return [...prev, challengeBadge];

        });

      }

    }

  }, [challengeCompleted, dailyChallenge]);

  

  // Show challenge reward prompt when game is over (fallback)

  useEffect(() => {

    if (challengeCompleted && dailyChallenge && gameOver) {

      // Check if we've already minted for this challenge completion

      const today = getTodayDateString();

      const todayDate = new Date();

      const legacyKey = `challengeNFTMinted_${todayDate.getFullYear()}-${todayDate.getMonth() + 1}-${todayDate.getDate()}`;

      const newKey = `challengeNFTMinted_${today}`;

      

      if (localStorage.getItem(newKey) !== 'true' && localStorage.getItem(legacyKey) !== 'true') {

        setShowChallengeRewardPrompt(true);

        console.log('🎉 Challenge completed! Reward ready to claim at game over');

      }

    }

  }, [challengeCompleted, dailyChallenge, gameOver]);



  useEffect(() => {

    if (gameOver && score > 0) {

      setShowMintPrompt(true);

      

      // Track global games played (for challenge gating) - works for all players

      let globalGamesPlayed = parseInt(localStorage.getItem('gamesPlayed') || '0', 10);

      if (Number.isNaN(globalGamesPlayed)) {

        globalGamesPlayed = 0;

        console.warn('⚠️ Repaired corrupted gamesPlayed value');

      }

      localStorage.setItem('gamesPlayed', (globalGamesPlayed + 1).toString());

      console.log('🎮 Total games played:', globalGamesPlayed + 1);

    }

  }, [gameOver, score]);



  useEffect(() => {

    if (gameOver && walletAddress && score > 0) {

      console.log('🏆 Checking achievements...');

      console.log('📊 Score:', score, 'Coins:', coinsCollected);

      

      const scoreAchievements = checkScoreAchievements(score, walletAddress);

      const coinAchievements = checkCoinAchievements(coinsCollected, walletAddress);

      

      // Get and increment total games played (with NaN protection)

      let totalGames = parseInt(localStorage.getItem(`totalGames_${walletAddress}`) || '0', 10);

      if (Number.isNaN(totalGames)) {

        totalGames = 0;

        console.warn('⚠️ Repaired corrupted totalGames value');

      }

      const newTotalGames = totalGames + 1;

      localStorage.setItem(`totalGames_${walletAddress}`, newTotalGames.toString());

      

      // Get and update cumulative points (with NaN protection)

      let cumulativePoints = parseInt(localStorage.getItem(`cumulativePoints_${walletAddress}`) || '0', 10);

      if (Number.isNaN(cumulativePoints)) {

        cumulativePoints = 0;

        console.warn('⚠️ Repaired corrupted cumulativePoints value');

      }

      const newCumulativePoints = cumulativePoints + score;

      localStorage.setItem(`cumulativePoints_${walletAddress}`, newCumulativePoints.toString());

      

      console.log('📊 Games played:', newTotalGames, 'Cumulative points:', newCumulativePoints);

      

      // Check achievements with updated values

      const gamesAchievements = checkGamesPlayedAchievements(newTotalGames, walletAddress);

      const cumulativeAchievements = checkCumulativePointsAchievements(newCumulativePoints, walletAddress);

      

      // Update leaderboard with current score (local fallback)

      addScore({

        player: walletAddress,

        score,

        timestamp: Date.now(),

        signature: `local_${walletAddress.slice(0, 8)}_${Date.now()}`,

      });

      console.log('📈 Added score to leaderboard');

      

      const newlyUnlocked = [...scoreAchievements, ...coinAchievements, ...gamesAchievements, ...cumulativeAchievements];

      

      // Check daily challenge completion

      if (challengeCompleted && dailyChallenge) {

        console.log('🤖 Daily challenge completed! Minting reward...');

        const challengeBadge: BadgeData = {

          id: `challenge_${getTodayDateString()}`,

          type: 'games',

          achievement: 'Challenge_Completed' as any,

          name: dailyChallenge.reward,

          description: `Completed daily ${dailyChallenge.type} challenge!`,

          icon: '🤖',

          threshold: dailyChallenge.target,

          unlocked: true,

          unlockedAt: Date.now(),

        };

        

        newlyUnlocked.push(challengeBadge);

        console.log('✨ Added challenge reward:', dailyChallenge.reward);

      }

      

      if (newlyUnlocked.length > 0) {

        console.log('🎉 Unlocked', newlyUnlocked.length, 'new badges!');

        newlyUnlocked.forEach(badge => {

          console.log('  -', badge.icon, badge.name);

        });

        

        setAchievementQueue(newlyUnlocked);

        setBadgeRefresh(prev => prev + 1);

      }

    }

  }, [gameOver, walletAddress, score, coinsCollected, challengeCompleted, dailyChallenge]);



  useEffect(() => {

    if (achievementQueue.length > 0 && !achievementNotification) {

      const [nextBadge, ...rest] = achievementQueue;

      setAchievementNotification(nextBadge);

      setAchievementQueue(rest);

    }

  }, [achievementQueue, achievementNotification]);



  const mintBadge = async (badge: BadgeData): Promise<string | null> => {

    if (!walletAddress || !window.solanaWeb3) {

      alert('Please connect your wallet first!');

      return null;

    }



    if (!signTransaction) {

      alert('Wallet does not support transaction signing. Please try a different wallet.');

      return null;

    }



    try {

      console.log('🎨 Minting badge NFT:', badge.name);

      

      const result = await mintBadgeOnChain(

        walletAddress,

        {

          id: badge.id,

          name: badge.name,

          description: badge.description,

          icon: badge.icon,

          type: badge.type,

          threshold: badge.threshold,

        },

        signTransaction

      );



      if (result.success && result.signature) {

        console.log('✅ Badge NFT minted! Signature:', result.signature);

        

        // Check if this is a challenge badge and mark as minted

        if (badge.id.startsWith('challenge_') || badge.id.startsWith('daily_challenge_')) {

          const today = getTodayDateString();

          const todayDate = new Date();

          const legacyKey = `challengeNFTMinted_${todayDate.getFullYear()}-${todayDate.getMonth() + 1}-${todayDate.getDate()}`;

          const newKey = `challengeNFTMinted_${today}`;

          localStorage.setItem(newKey, 'true');

          localStorage.setItem(legacyKey, 'true');

          console.log('✅ Challenge marked as minted (both key formats)');

          

          // Save to challenge history if this is today's challenge

          if (dailyChallenge && badge.id === `challenge_${today}`) {

            saveChallengeHistory(dailyChallenge, result.signature);

          }

        }

        

        setBadgeRefresh(prev => prev + 1);

        

        return result.signature;

      } else {

        throw new Error(result.error || 'Minting failed');

      }

    } catch (error) {

      setShowMintPrompt(true);

      console.error('❌ Badge minting error:', error);

      

      const errorMessage = error instanceof Error ? error.message : '';

      const errorName = (error as any)?.name || '';

      

      if (errorName === 'WalletSignTransactionError' || errorMessage.includes('User rejected')) {

        alert('Transaction cancelled. You can mint this badge later from the Achievements menu.');

      } else {

        alert(

          `Failed to mint badge NFT.\n\n` +

          `Error: ${errorMessage || 'Unknown error'}\n\n` +

          `You can try minting this badge later from the Achievements menu.`

        );

      }

      

      return null;

    }

  };



  const mintHighScore = async () => {

    if (!walletAddress || !window.solanaWeb3) {

      alert('Please connect your wallet first!');

      return;

    }



    if (!signTransaction) {

      alert('Wallet does not support transaction signing. Please try a different wallet.');

      return;

    }



    try {

      console.log('🍌 Recording high score on CARV SVM Testnet...');

      

      // Use wallet adapter's signTransaction method

      const result = await recordHighScoreOnChain(

        walletAddress, 

        score,

        signTransaction

      );



      if (result.success && result.signature) {

        // Check if this is a new high score

        const isNewHighScore = score > highScore;

        

        // Save transaction to database (and cache)

        await saveTransaction({

          signature: result.signature,

          player: walletAddress,

          score,

          timestamp: Date.now(),

          achievement: result.achievement || null,

          nftMetadata: result.nftMetadata,

          tokenId: result.tokenId,

          estimatedValue: result.estimatedValue,

        });

        

        // Show success overlay instead of alert

        setSuccessData({

          score,

          signature: result.signature,

          achievement: result.achievement,

          nftMetadata: result.nftMetadata,

          tokenId: result.tokenId,

          estimatedValue: result.estimatedValue,

          isNewHighScore

        });

        setShowMintPrompt(false);

        

        // Trigger leaderboard refresh to fetch on-chain data

        triggerRefresh();

        console.log('🔄 Triggered leaderboard refresh');

        

        console.log('✅ Transaction successful!');

        console.log('🔗 Signature:', result.signature);

        console.log('📊 Is new high score:', isNewHighScore);

        if (result.achievement) {

          console.log('🏆 Achievement:', result.achievement);

          console.log('🎨 NFT Metadata:', result.nftMetadata);

        }

      } else {

        throw new Error(result.error || 'Transaction failed');

      }

    } catch (error) {

      setShowMintPrompt(true);

      console.error('❌ Blockchain error:', error);

      

      // Check if it's a wallet signing error

      const errorMessage = error instanceof Error ? error.message : '';

      const errorName = (error as any)?.name || '';

      

      if (errorName === 'WalletSignTransactionError' || errorMessage.includes('User rejected')) {

        alert(

          `❌ Transaction Cancelled\n\n` +

          `You cancelled the transaction in your wallet.\n\n` +

          `Your score (${score}) has been saved locally.\n\n` +

          `Tip: Click "Approve" in your wallet to record your score on CARV SVM Testnet!`

        );

      } else if (errorMessage.includes('Wallet does not support')) {

        alert(

          `⚠️ Wallet Compatibility Issue\n\n` +

          `Your wallet doesn't support transaction signing.\n\n` +

          `Your score (${score}) has been saved locally.\n\n` +

          `Try using Phantom, Backpack, or another compatible wallet.`

        );

      } else {

        alert(

          `⚠️ Could not connect to CARV SVM Testnet.\n\n` +

          `Your score (${score}) has been saved locally.\n\n` +

          `Error: ${errorMessage || 'Unknown error'}\n\n` +

          `Note: Make sure you have testnet SOL and your wallet is connected to CARV Testnet.`

        );

      }

    }

  };



  const claimChallengeReward = async () => {

    if (!walletAddress || !window.solanaWeb3) {

      setChallengeRewardError('Please connect your wallet first!');

      return;

    }



    if (!signTransaction) {

      setChallengeRewardError('Wallet does not support transaction signing. Please try a different wallet.');

      return;

    }



    if (!dailyChallenge) {

      setChallengeRewardError('Challenge data not found');

      return;

    }



    setIsMintingChallenge(true);

    setChallengeRewardError(null);



    try {

      console.log('🎉 Claiming challenge reward...');

      

      // Create badge data from challenge

      const challengeBadge: BadgeData = {

        id: `challenge_${getTodayDateString()}`,

        name: dailyChallenge.reward,

        description: `Completed ${dailyChallenge.type} challenge: ${dailyChallenge.target} ${dailyChallenge.type === 'survive' ? 'seconds' : dailyChallenge.type === 'score' ? 'points' : 'items'}`,

        icon: '🏆',

        type: 'score',

        achievement: `DailyChallenge_${getTodayDateString()}` as any,

        threshold: dailyChallenge.target,

        unlocked: true,

        unlockedAt: Date.now(),

      };



      const result = await mintBadgeOnChain(walletAddress, challengeBadge, signTransaction);



      if (result.success && result.signature) {

        console.log('✅ Challenge NFT minted! Signature:', result.signature);

        

        // Save to challenge history with mint transaction

        saveChallengeHistory(dailyChallenge, result.signature);

        

        // Mark as minted (set both new and legacy format keys for backwards compatibility)

        const today = getTodayDateString();

        const todayDate = new Date();

        const legacyKey = `challengeNFTMinted_${todayDate.getFullYear()}-${todayDate.getMonth() + 1}-${todayDate.getDate()}`;

        const newKey = `challengeNFTMinted_${today}`;

        localStorage.setItem(newKey, 'true');

        localStorage.setItem(legacyKey, 'true');

        

        // Add to achievement queue for notification

        setAchievementQueue(prev => [...prev, challengeBadge]);

        

        // Close prompt and show success

        setShowChallengeRewardPrompt(false);

        setIsMintingChallenge(false);

        

        console.log('🎁 Challenge reward NFT minted successfully!');

      } else {

        throw new Error(result.error || 'Minting failed');

      }

    } catch (error) {

      console.error('❌ Challenge reward error:', error);

      

      const errorMessage = error instanceof Error ? error.message : '';

      const errorName = (error as any)?.name || '';

      

      setIsMintingChallenge(false);

      

      if (errorName === 'WalletSignTransactionError' || errorMessage.includes('User rejected')) {

        setChallengeRewardError('Transaction cancelled. Click "Claim Reward" to try again.');

      } else {

        setChallengeRewardError(errorMessage || 'Failed to mint NFT. Please try again.');

      }

    }

  };



  const shareToTwitter = () => {

    // Generate referral code from wallet address (full wallet for cross-browser tracking)

    const referralCode = walletAddress ? generateReferralCode(walletAddress) : '';

    const shortCode = walletAddress ? getShortReferralCode(walletAddress) : '';

    const referralLink = referralCode ? `${window.location.origin}?ref=${referralCode}` : window.location.href;

    

    const text = encodeURIComponent(

      `🍌 I scored ${score} points in Banana Knife Dodge! Don't let the knives peel you! 🔪\n\n` +

      (shortCode ? `Join with code ${shortCode} for +100 bonus points!\n\n` : '') +

      `Play on @CARVProtocol SVM Testnet #CARVHackathon #Web3Gaming`

    );

    const url = encodeURIComponent(referralLink);

    window.open(`https://twitter.com/intent/tweet?text=${text}&url=${url}`, '_blank');

  };



  return (

    <>

      <div style={{

        position: 'absolute',

        top: '20px',

        left: '20px',

        zIndex: 10,

        display: 'flex',

        gap: '10px',

        alignItems: 'flex-start'

      }}>

        <div style={{

          backgroundColor: 'rgba(0, 0, 0, 0.8)',

          padding: '15px 20px',

          borderRadius: '10px',

          color: '#FFD700',

          fontFamily: 'Inter, sans-serif',

          border: '2px solid #FFD700',

          minWidth: '200px'

        }}>

          <div style={{ fontSize: '24px', fontWeight: 'bold' }}>Score: {score}</div>

          <div style={{ fontSize: '16px', marginTop: '5px' }}>High Score: {highScore}</div>

          {coinsCollected > 0 && (

            <div style={{ fontSize: '14px', marginTop: '5px', display: 'flex', alignItems: 'center', gap: '5px' }}>

              <img src="/carv-coin.png" alt="coin" style={{ width: '16px', height: '16px' }} />

              {coinsCollected}

            </div>

          )}

        </div>

        

        <Button

          onClick={toggleMute}

          style={{

            backgroundColor: 'rgba(0, 0, 0, 0.8)',

            color: '#FFD700',

            fontWeight: 'bold',

            padding: '15px 20px',

            border: '2px solid #FFD700',

            minWidth: '60px',

            minHeight: '60px',

            fontSize: '24px'

          }}

        >

          {isMuted ? '🔇' : '🔊'}

        </Button>



        <Popover>

          <PopoverTrigger asChild>

            <Button

              style={{

                backgroundColor: 'rgba(139, 92, 246, 0.9)',

                color: 'white',

                fontWeight: 'bold',

                padding: '15px 20px',

                border: '2px solid #a78bfa',

                minWidth: '60px',

                minHeight: '60px',

                fontSize: '24px',

                display: 'flex',

                alignItems: 'center',

                justifyContent: 'center'

              }}

            >
              <span style={{ fontWeight: 'bold', fontSize: '14px', letterSpacing: '0.5px' }}>
                AI Daily Challenge
              </span>
            </Button>

          </PopoverTrigger>

          <PopoverContent 

            className="w-auto p-0 border-0 bg-transparent shadow-none"

            align="start"

            sideOffset={10}

          >

            <MissedChallengesPanel 

              currentChallengeCompleted={challengeCompleted}

              dailyChallenge={dailyChallenge}

              onMintBadge={mintBadge}

            />

          </PopoverContent>

        </Popover>

      </div>



      {walletAddress && (

        <AchievementsBar 

          walletAddress={walletAddress}

          onShowBadges={() => setShowBadgesViewer(true)}

          key={badgeRefresh}

        />

      )}



      {gameStarted && dailyChallenge && challengeProgress && (

        <ChallengeProgressBar

          challenge={dailyChallenge}

          current={challengeProgress.current}

          target={challengeProgress.target}

          percentage={challengeProgress.percentage}

        />

      )}



      <div style={{

        position: 'absolute',

        top: '20px',

        right: '20px',

        zIndex: 10,

        display: 'flex',

        gap: '10px',

        flexDirection: 'column',

        alignItems: 'flex-end'

      }}>

        <WalletMultiButton style={{

          backgroundColor: connected ? '#4CAF50' : '#9945FF',

          fontWeight: 'bold',

          padding: '12px 24px',

          fontSize: '16px',

          borderRadius: '8px',

          border: 'none',

          cursor: 'pointer'

        }} />

        

        {walletAddress && (

          <>

            <div style={{

              backgroundColor: 'rgba(0, 0, 0, 0.8)',

              padding: '6px 12px',

              borderRadius: '6px',

              color: '#4CAF50',

              fontFamily: 'monospace',

              fontSize: '12px',

              border: '1px solid #4CAF50'

            }}>

              🔗 CARV Testnet

            </div>

            <Button

              onClick={() => setShowProfile(true)}

              style={{

                backgroundColor: '#FFD700',

                color: '#000',

                fontWeight: 'bold',

                padding: '8px 16px',

                fontSize: '14px',

                border: '2px solid #FFD700'

              }}

            >

              👤 Profile

            </Button>

            <Button

              onClick={() => setShowTransactionHistory(true)}

              style={{

                backgroundColor: '#9945FF',

                color: 'white',

                fontWeight: 'bold',

                padding: '8px 16px',

                fontSize: '14px',

                border: '2px solid #9945FF'

              }}

            >

              🔗 Transactions

            </Button>

          </>

        )}

      </div>



      {!gameStarted && !gameOver && (

        <div style={{

          position: 'absolute',

          top: '50%',

          left: '50%',

          transform: 'translate(-50%, -50%)',

          zIndex: 20,

          textAlign: 'center',

          backgroundColor: 'rgba(0, 0, 0, 0.9)',

          padding: '40px',

          borderRadius: '20px',

          border: '4px solid #FFD700',

          maxWidth: '500px'

        }}>

          <h1 style={{ 

            fontSize: '48px', 

            color: '#FFD700', 

            marginBottom: '20px',

            fontFamily: 'Inter, sans-serif',

            fontWeight: 'bold',

            textShadow: '2px 2px 4px rgba(0,0,0,0.5)'

          }}>

            🍌 Banana Knife Dodge

          </h1>

          <p style={{ 

            fontSize: '20px', 

            color: '#fff', 

            marginBottom: '30px',

            lineHeight: '1.6'

          }}>

            Jump over flying knives!<br />

            Collect CARV coins for bonus points!<br />

            Press <strong>SPACE</strong> or <strong>TAP</strong> to jump

          </p>

          {connected ? (

            <>

              <div style={{ display: 'flex', gap: '15px', justifyContent: 'center', flexWrap: 'wrap' }}>

                <Button

                  onClick={handleStartClick}

                  disabled={!walletReadyForPlay}

                  style={{

                    backgroundColor: walletReadyForPlay ? '#FFD700' : '#8b8b8b',

                    color: walletReadyForPlay ? '#000' : '#333',

                    fontWeight: 'bold',

                    padding: '20px 40px',

                    fontSize: '24px',

                    cursor: walletReadyForPlay ? 'pointer' : 'not-allowed',

                    opacity: walletReadyForPlay ? 1 : 0.6

                  }}

                >

                  START GAME

                </Button>

                <Button

                  onClick={() => walletReadyForPlay && setShowLeaderboard(true)}

                  disabled={menuLocked}

                  title={menuLocked ? walletGateMessage : undefined}

                  style={{

                    backgroundColor: menuLocked ? '#2d2d2d' : '#4CAF50',

                    color: '#fff',

                    fontWeight: 'bold',

                    padding: '20px 40px',

                    fontSize: '24px',

                    cursor: menuLocked ? 'not-allowed' : 'pointer',

                    opacity: menuLocked ? 0.6 : 1

                  }}

                >

                  LEADERBOARD

                </Button>

                <Button

                  disabled={menuLocked || !hasChallengeAvailable}

                  onClick={() => walletReadyForPlay && onOpenChallenge()}

                  title={

                    menuLocked

                      ? walletGateMessage

                      : !hasChallengeAvailable

                        ? 'Daily challenge already completed. Check back tomorrow!'

                        : undefined

                  }

                  style={{

                    backgroundColor: menuLocked

                      ? '#4b5563'

                      : shouldShowChallengeSuggestion

                        ? '#9945FF'

                        : '#8B5CF6',

                    color: '#fff',

                    fontWeight: 'bold',

                    padding: '20px 40px',

                    fontSize: '24px',

                    cursor: menuLocked

                      ? 'not-allowed'

                      : hasChallengeAvailable

                        ? 'pointer'

                        : 'not-allowed',

                    opacity: menuLocked || !hasChallengeAvailable ? 0.6 : 1,

                    position: 'relative',

                    boxShadow: !menuLocked && shouldShowChallengeSuggestion ? '0 0 20px rgba(153, 69, 255, 0.6)' : 'none',

                    animation: !menuLocked && shouldShowChallengeSuggestion ? 'pulse 2s infinite' : 'none',

                    border: menuLocked || !hasChallengeAvailable ? '2px dashed rgba(255, 255, 255, 0.4)' : undefined

                  }}

                >

                  AI DAILY CHALLENGES

                  {shouldShowChallengeSuggestion && (

                    <span style={{

                      position: 'absolute',

                      top: '-8px',

                      right: '-8px',

                      backgroundColor: '#FF0000',

                      color: 'white',

                      borderRadius: '50%',

                      width: '24px',

                      height: '24px',

                      display: 'flex',

                      alignItems: 'center',

                      justifyContent: 'center',

                      fontSize: '14px',

                      fontWeight: 'bold'

                    }}>

                      !

                    </span>

                  )}

                  {challengeCompleted && !shouldShowChallengeSuggestion && (

                    <span style={{

                      position: 'absolute',

                      top: '-8px',

                      right: '-8px',

                      backgroundColor: '#4CAF50',

                      color: 'white',

                      borderRadius: '12px',

                      padding: '4px 8px',

                      fontSize: '12px',

                      fontWeight: 'bold'

                    }}>

                      COMPLETED

                    </span>

                  )}

                </Button>

                {!hasChallengeAvailable && (

                  <div style={{

                    width: '100%',

                    textAlign: 'center',

                    color: '#d1d5db',

                    fontSize: '14px',

                    fontStyle: 'italic',

                    marginTop: '10px'

                  }}>

                    Daily challenge completed - new AI challenge unlocks tomorrow.

                  </div>

                )}

              </div>

              {!walletReadyForPlay && (

                <div style={{

                  marginTop: '15px',

                  backgroundColor: 'rgba(153, 69, 255, 0.12)',

                  border: '1px solid #a78bfa',

                  borderRadius: '12px',

                  padding: '16px',

                  color: '#d1d5db',

                  maxWidth: '520px'

                }}>

                  <p style={{ margin: 0, fontWeight: 'bold', color: '#fff' }}>

                    {networkMessage || rpcInstruction}

                  </p>

                  <p style={{ margin: '8px 0 0 0', fontSize: '14px' }}>

                    RPC endpoint: <code style={{ color: '#FFD700' }}>{CARV_RPC_ENDPOINT}</code>

                  </p>

                  <Button

                    onClick={handleNetworkRecheck}

                    variant="outline"

                    style={{

                      marginTop: '12px',

                      borderColor: '#a78bfa',

                      color: '#a78bfa',

                      fontWeight: 'bold'

                    }}

                  >

                    Re-check RPC

                  </Button>

                  <Button

                    onClick={handleForceNetworkReady}

                    variant="outline"

                    style={{

                      marginTop: '12px',

                      marginLeft: '12px',

                      borderColor: '#FFD700',

                      color: '#FFD700',

                      fontWeight: 'bold'

                    }}

                  >

                    I already set CARV RPC

                  </Button>

                </div>

              )}

            </>

          ) : (

            <div style={{

              marginTop: '15px',

              backgroundColor: 'rgba(153, 69, 255, 0.12)',

              border: '1px solid #a78bfa',

              borderRadius: '12px',

              padding: '16px',

              color: '#d1d5db',

              maxWidth: '520px'

            }}>

              <p style={{ margin: 0, fontWeight: 'bold', color: '#fff' }}>

                Connect your wallet to unlock gameplay.

              </p>

              <p style={{ margin: '8px 0 0 0', fontSize: '14px' }}>

                RPC endpoint: <code style={{ color: '#FFD700' }}>{CARV_RPC_ENDPOINT}</code>

              </p>

            </div>

          )}
          <style>{`

            @keyframes pulse {

              0%, 100% { transform: scale(1); }

              50% { transform: scale(1.05); }

            }

          `}</style>

          <p style={{ 

            fontSize: '14px', 

            color: '#90EE90', 

            marginTop: '20px',

            fontStyle: 'italic'

          }}>

            Built for CARV Community Hackathon 🏆

          </p>

        </div>

      )}



      {gameOver && (

        <div style={{

          position: 'absolute',

          top: '50%',

          left: '50%',

          transform: 'translate(-50%, -50%)',

          zIndex: 20,

          textAlign: 'center',

          backgroundColor: 'rgba(0, 0, 0, 0.95)',

          padding: '40px',

          borderRadius: '20px',

          border: '4px solid #FF0000',

          maxWidth: '500px'

        }}>

          <h1 style={{ 

            fontSize: '48px', 

            color: '#FF0000', 

            marginBottom: '10px',

            fontFamily: 'Inter, sans-serif',

            fontWeight: 'bold'

          }}>

            GAME OVER! 🔪

          </h1>

          <p style={{ 

            fontSize: '24px', 

            color: '#FFD700', 

            marginBottom: '10px'

          }}>

            Don't let the knives peel you! 🍌

          </p>

          <p style={{ 

            fontSize: '32px', 

            color: '#fff', 

            marginBottom: '20px',

            fontWeight: 'bold'

          }}>

            Final Score: {score}

          </p>

          {score > highScore && (

            <p style={{ 

              fontSize: '20px', 

              color: '#90EE90', 

              marginBottom: '20px',

              fontWeight: 'bold'

            }}>

              🎉 NEW HIGH SCORE! 🎉

            </p>

          )}

          

          <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', marginTop: '20px' }}>

            {showChallengeRewardPrompt && walletAddress && (

              <div style={{ 

                display: 'flex', 

                flexDirection: 'column', 

                gap: '10px', 

                backgroundColor: 'rgba(255, 215, 0, 0.1)', 

                padding: '20px', 

                borderRadius: '12px',

                border: '2px solid #FFD700'

              }}>

                <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#FFD700', textAlign: 'center' }}>

                  🎉 Daily Challenge Completed!

                </div>

                <div style={{ fontSize: '16px', color: '#666', textAlign: 'center' }}>

                  Reward: {dailyChallenge?.reward}

                </div>

                {challengeRewardError && (

                  <div style={{ 

                    fontSize: '14px', 

                    color: '#ef4444', 

                    textAlign: 'center', 

                    backgroundColor: 'rgba(239, 68, 68, 0.1)',

                    padding: '10px',

                    borderRadius: '8px'

                  }}>

                    {challengeRewardError}

                  </div>

                )}

                <div style={{ display: 'flex', gap: '10px' }}>

                  <Button

                    onClick={claimChallengeReward}

                    disabled={isMintingChallenge}

                    style={{

                      backgroundColor: '#FFD700',

                      color: '#000',

                      fontWeight: 'bold',

                      padding: '15px 30px',

                      fontSize: '18px',

                      flex: 1

                    }}

                  >

                    {isMintingChallenge ? '⏳ Minting...' : '🏆 Claim Reward NFT'}

                  </Button>

                  <Button

                    onClick={() => {

                      setShowChallengeRewardPrompt(false);

                      setChallengeRewardError(null);

                      // Save without mint signature if skipped

                      if (dailyChallenge) {

                        saveChallengeHistory(dailyChallenge);

                      }

                    }}

                    variant="outline"

                    style={{

                      padding: '15px 20px',

                      fontSize: '16px'

                    }}

                  >

                    Skip

                  </Button>

                </div>

              </div>

            )}

            

            {showMintPrompt && walletAddress && (

              <Button

                onClick={mintHighScore}

                style={{

                  backgroundColor: '#9945FF',

                  color: 'white',

                  fontWeight: 'bold',

                  padding: '15px 30px',

                  fontSize: '18px'

                }}

              >

                🎯 Mint High Score on CARV SVM

              </Button>

            )}

            

            <Button

              onClick={shareToTwitter}

              style={{

                backgroundColor: '#1DA1F2',

                color: 'white',

                fontWeight: 'bold',

                padding: '15px 30px',

                fontSize: '18px'

              }}

            >

              🐦 Share on X (Twitter)

            </Button>

            

            <Button

              onClick={onStart}

              style={{

                backgroundColor: '#FFD700',

                color: '#000',

                fontWeight: 'bold',

                padding: '15px 30px',

                fontSize: '18px'

              }}

            >

              🔄 Play Again

            </Button>

            

            <Button

              onClick={onResetToMenu}

              style={{

                backgroundColor: '#666',

                color: '#fff',

                fontWeight: 'bold',

                padding: '15px 30px',

                fontSize: '18px'

              }}

            >

              🏠 Back to Menu

            </Button>

          </div>

        </div>

      )}



      {/* Leaderboard Modal */}

      {showLeaderboard && (

        <Leaderboard onClose={() => setShowLeaderboard(false)} />

      )}



      {/* User Profile Modal */}

      {showProfile && walletAddress && (

        <UserProfile walletAddress={walletAddress} onClose={() => setShowProfile(false)} />

      )}



      {/* Transaction History Modal */}

      {showTransactionHistory && walletAddress && (

        <TransactionHistory walletAddress={walletAddress} onClose={() => setShowTransactionHistory(false)} />

      )}



      {/* Success Overlay */}

      {successData && (

        <SuccessOverlay

          score={successData.score}

          signature={successData.signature}

          achievement={successData.achievement}

          nftMetadata={successData.nftMetadata}

          tokenId={successData.tokenId}

          estimatedValue={successData.estimatedValue}

          isNewHighScore={successData.isNewHighScore}

          onClose={() => setSuccessData(null)}

        />

      )}



      {/* Badges Viewer Modal */}

      {showBadgesViewer && walletAddress && (

        <BadgesViewer 

          walletAddress={walletAddress}

          onClose={() => setShowBadgesViewer(false)}

          onMintBadge={mintBadge}

        />

      )}



      {/* Achievement Unlock Notification */}

      {achievementNotification && (

        <AchievementUnlockNotification

          badge={achievementNotification}

          onClose={() => setAchievementNotification(null)}

          onMint={mintBadge}

        />

      )}



      {/* Challenge History Modal */}

      {showChallengeHistory && (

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

          <div style={{ position: 'relative', maxWidth: '600px', width: '100%' }}>

            <Button

              onClick={() => setShowChallengeHistory(false)}

              style={{

                position: 'absolute',

                top: '-10px',

                right: '-10px',

                backgroundColor: '#FF4444',

                color: 'white',

                fontWeight: 'bold',

                padding: '10px 15px',

                fontSize: '18px',

                borderRadius: '50%',

                zIndex: 2001,

                minWidth: 'auto',

                width: '40px',

                height: '40px'

              }}

            >

              ✕

            </Button>

            <MissedChallengesPanel 

              currentChallengeCompleted={challengeCompleted}

              dailyChallenge={dailyChallenge}

              onMintBadge={mintBadge}

            />

          </div>

        </div>

      )}

    </>

  );

}
