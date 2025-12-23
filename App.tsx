
import React, { useState, useEffect, useCallback, useRef } from 'react';
import GameView from './components/GameView';
import UIOverlay from './components/UIOverlay';
import { GameStatus, Skin } from './types';
import { getBirdWisdom } from './services/gemini';
import { INITIAL_LIVES, SKINS, LIFE_PRICE, MAX_STARTING_LIVES } from './constants';

const App: React.FC = () => {
  const [status, setStatus] = useState<GameStatus>('START');
  const [score, setScore] = useState(0);
  const [sessionCoins, setSessionCoins] = useState(0);
  const [totalCoins, setTotalCoins] = useState(() => {
    const saved = localStorage.getItem('sky-dodge-total-coins');
    return saved ? parseInt(saved, 10) : 0;
  });
  
  const [extraStartingLives, setExtraStartingLives] = useState(() => {
    const saved = localStorage.getItem('sky-dodge-extra-lives');
    return saved ? parseInt(saved, 10) : 0;
  });

  const [lives, setLives] = useState(INITIAL_LIVES + extraStartingLives);
  const [highScore, setHighScore] = useState(() => {
    const saved = localStorage.getItem('sky-dodge-high-score');
    return saved ? parseInt(saved, 10) : 0;
  });
  const [ownedSkins, setOwnedSkins] = useState<string[]>(() => {
    const saved = localStorage.getItem('sky-dodge-owned-skins');
    return saved ? JSON.parse(saved) : ['default'];
  });
  const [selectedSkinId, setSelectedSkinId] = useState(() => {
    return localStorage.getItem('sky-dodge-selected-skin') || 'default';
  });
  const [wisdom, setWisdom] = useState<string>('');
  const [loadingWisdom, setLoadingWisdom] = useState(false);

  const selectedSkin = SKINS.find(s => s.id === selectedSkinId) || SKINS[0];

  const handleGameOver = useCallback(async (finalScore: number, finalSessionCoins: number) => {
    setScore(finalScore);
    setSessionCoins(finalSessionCoins);
    
    // Add session coins to total
    const newTotal = totalCoins + finalSessionCoins;
    setTotalCoins(newTotal);
    localStorage.setItem('sky-dodge-total-coins', newTotal.toString());

    setStatus('GAME_OVER');
    
    if (finalScore > highScore) {
      setHighScore(finalScore);
      localStorage.setItem('sky-dodge-high-score', finalScore.toString());
    }

    setLoadingWisdom(true);
    const newWisdom = await getBirdWisdom(finalScore);
    setWisdom(newWisdom);
    setLoadingWisdom(false);
  }, [highScore, totalCoins]);

  const startGame = () => {
    setScore(0);
    setSessionCoins(0);
    setLives(INITIAL_LIVES + extraStartingLives);
    setWisdom('');
    setStatus('PLAYING');
  };

  const buySkin = (skin: Skin) => {
    if (totalCoins >= skin.price && !ownedSkins.includes(skin.id)) {
      const newTotal = totalCoins - skin.price;
      const newOwned = [...ownedSkins, skin.id];
      setTotalCoins(newTotal);
      setOwnedSkins(newOwned);
      localStorage.setItem('sky-dodge-total-coins', newTotal.toString());
      localStorage.setItem('sky-dodge-owned-skins', JSON.stringify(newOwned));
    }
  };

  const buyLife = () => {
    if (totalCoins >= LIFE_PRICE && (INITIAL_LIVES + extraStartingLives) < MAX_STARTING_LIVES) {
      const newTotal = totalCoins - LIFE_PRICE;
      const newExtra = extraStartingLives + 1;
      setTotalCoins(newTotal);
      setExtraStartingLives(newExtra);
      localStorage.setItem('sky-dodge-total-coins', newTotal.toString());
      localStorage.setItem('sky-dodge-extra-lives', newExtra.toString());
    }
  };

  const selectSkin = (skinId: string) => {
    if (ownedSkins.includes(skinId)) {
      setSelectedSkinId(skinId);
      localStorage.setItem('sky-dodge-selected-skin', skinId);
    }
  };

  const currentStartingLives = INITIAL_LIVES + extraStartingLives;

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-slate-900 select-none">
      {/* Background Ambience */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-10 left-10 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-10 right-10 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-pulse delay-700"></div>
      </div>

      <GameView 
        status={status} 
        onGameOver={handleGameOver} 
        onScoreUpdate={setScore}
        onCoinsUpdate={setSessionCoins}
        onLivesUpdate={setLives}
        selectedSkin={selectedSkin}
        initialLivesCount={currentStartingLives}
      />

      <UIOverlay 
        status={status} 
        setStatus={setStatus}
        score={score} 
        sessionCoins={sessionCoins}
        totalCoins={totalCoins}
        highScore={highScore} 
        ownedSkins={ownedSkins}
        selectedSkinId={selectedSkinId}
        onStart={startGame}
        onBuySkin={buySkin}
        onBuyLife={buyLife}
        onSelectSkin={selectSkin}
        wisdom={wisdom}
        loadingWisdom={loadingWisdom}
        currentStartingLives={currentStartingLives}
      />
      
      {/* HUD during gameplay */}
      {status === 'PLAYING' && (
        <>
          <div className="absolute top-6 left-6 text-white font-bold pointer-events-none space-y-2">
            <div>
              <div className="text-sm uppercase tracking-widest text-blue-400">Score</div>
              <div className="text-4xl tabular-nums drop-shadow-lg">{score}</div>
            </div>
            <div className="flex items-center gap-2">
              <div className="text-sm uppercase tracking-widest text-yellow-400">Coins</div>
              <div className="text-2xl tabular-nums drop-shadow-lg text-yellow-300">
                <i className="fas fa-coins mr-2"></i>{sessionCoins}
              </div>
            </div>
          </div>
          
          <div className="absolute top-6 right-6 text-white font-bold text-right pointer-events-none space-y-2">
            <div>
              <div className="text-sm uppercase tracking-widest text-amber-400">Best</div>
              <div className="text-2xl tabular-nums drop-shadow-lg">{highScore}</div>
            </div>
            <div className="flex justify-end gap-1">
              {[...Array(MAX_STARTING_LIVES)].map((_, i) => {
                const isActive = i < lives;
                const isPossible = i < currentStartingLives;
                if (!isPossible) return null;
                return (
                  <i 
                    key={i} 
                    className={`fas fa-heart text-2xl transition-all duration-300 ${isActive ? 'text-rose-500' : 'text-slate-700 scale-90'}`}
                  ></i>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default App;
