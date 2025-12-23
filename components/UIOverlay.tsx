
import React from 'react';
import { GameStatus, Skin } from '../types';
import { SKINS, LIFE_PRICE, MAX_STARTING_LIVES } from '../constants';

interface Props {
  status: GameStatus;
  setStatus: (status: GameStatus) => void;
  score: number;
  sessionCoins: number;
  totalCoins: number;
  highScore: number;
  ownedSkins: string[];
  selectedSkinId: string;
  onStart: () => void;
  onBuySkin: (skin: Skin) => void;
  onBuyLife: () => void;
  onSelectSkin: (skinId: string) => void;
  wisdom: string;
  loadingWisdom: boolean;
  currentStartingLives: number;
}

const UIOverlay: React.FC<Props> = ({ 
  status, 
  setStatus,
  score, 
  sessionCoins, 
  totalCoins, 
  highScore, 
  ownedSkins, 
  selectedSkinId,
  onStart, 
  onBuySkin, 
  onBuyLife,
  onSelectSkin,
  wisdom, 
  loadingWisdom,
  currentStartingLives
}) => {
  if (status === 'PLAYING') return null;

  const renderShop = () => (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex items-center justify-between mb-2">
        <h2 className="text-3xl font-extrabold text-white">Bird Shop</h2>
        <div className="bg-yellow-900/40 px-4 py-2 rounded-full border border-yellow-600 flex items-center gap-2">
          <i className="fas fa-coins text-yellow-400"></i>
          <span className="text-yellow-100 font-bold tabular-nums">{totalCoins}</span>
        </div>
      </div>
      
      <div className="grid grid-cols-1 gap-3 max-h-[50vh] overflow-y-auto pr-2 custom-scrollbar">
        {/* Buy Life Option */}
        <div 
          className="p-4 rounded-2xl border bg-rose-900/20 border-rose-500/50 flex items-center gap-4"
        >
          <div className="w-16 h-16 rounded-2xl bg-rose-600 flex items-center justify-center text-3xl shadow-lg">
            ❤️
          </div>
          <div className="flex-1 text-left">
            <div className="text-white font-bold text-lg">+1 Starting Life</div>
            <div className="text-rose-300 text-sm font-medium">Currently: {currentStartingLives} / {MAX_STARTING_LIVES}</div>
            <div className="text-yellow-400 font-medium text-sm flex items-center gap-1">
              <i className="fas fa-coins"></i> {LIFE_PRICE}
            </div>
          </div>
          <button 
            onClick={onBuyLife}
            disabled={totalCoins < LIFE_PRICE || currentStartingLives >= MAX_STARTING_LIVES}
            className={`px-4 py-2 rounded-xl font-bold transition-all ${
              totalCoins >= LIFE_PRICE && currentStartingLives < MAX_STARTING_LIVES
                ? 'bg-yellow-500 hover:bg-yellow-400 text-yellow-950' 
                : 'bg-slate-600 text-slate-400 cursor-not-allowed opacity-50'
            }`}
          >
            {currentStartingLives >= MAX_STARTING_LIVES ? 'Max' : 'Buy'}
          </button>
        </div>

        <div className="border-t border-slate-700 my-2 pt-2 text-left text-xs uppercase tracking-widest text-slate-500 font-bold">Bird Skins</div>

        {SKINS.map((skin) => {
          const isOwned = ownedSkins.includes(skin.id);
          const isSelected = selectedSkinId === skin.id;
          const canAfford = totalCoins >= skin.price;

          return (
            <div 
              key={skin.id}
              className={`p-4 rounded-2xl border transition-all flex items-center gap-4 ${
                isSelected 
                  ? 'bg-blue-600/20 border-blue-500 shadow-[0_0_15px_rgba(59,130,246,0.5)]' 
                  : 'bg-slate-700/50 border-slate-600'
              }`}
            >
              <div 
                className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl shadow-inner"
                style={{ backgroundColor: skin.color }}
              >
                {skin.emoji}
              </div>
              <div className="flex-1 text-left">
                <div className="text-white font-bold text-lg">{skin.name}</div>
                {!isOwned && (
                  <div className="text-yellow-400 font-medium text-sm flex items-center gap-1">
                    <i className="fas fa-coins"></i> {skin.price}
                  </div>
                )}
                {isOwned && <div className="text-slate-400 text-sm font-medium">Owned</div>}
              </div>
              
              {!isOwned ? (
                <button 
                  onClick={() => onBuySkin(skin)}
                  disabled={!canAfford}
                  className={`px-4 py-2 rounded-xl font-bold transition-all ${
                    canAfford 
                      ? 'bg-yellow-500 hover:bg-yellow-400 text-yellow-950' 
                      : 'bg-slate-600 text-slate-400 cursor-not-allowed opacity-50'
                  }`}
                >
                  Buy
                </button>
              ) : (
                <button 
                  onClick={() => onSelectSkin(skin.id)}
                  disabled={isSelected}
                  className={`px-4 py-2 rounded-xl font-bold transition-all ${
                    isSelected 
                      ? 'bg-blue-500 text-white cursor-default' 
                      : 'bg-slate-600 hover:bg-slate-500 text-white'
                  }`}
                >
                  {isSelected ? 'Selected' : 'Select'}
                </button>
              )}
            </div>
          );
        })}
      </div>

      <button 
        onClick={() => setStatus('START')}
        className="w-full bg-slate-700 hover:bg-slate-600 text-white font-bold py-3 rounded-xl transition-all"
      >
        Back to Menu
      </button>
    </div>
  );

  return (
    <div className="absolute inset-0 z-20 flex items-center justify-center bg-slate-900/80 backdrop-blur-sm p-4 text-center">
      <div className="max-w-md w-full p-8 rounded-3xl bg-slate-800 border border-slate-700 shadow-2xl">
        
        {status === 'SHOP' ? renderShop() : (
          <>
            {status === 'START' && (
              <div className="space-y-6">
                <div className="flex justify-center mb-6">
                  <div className="relative">
                    <div className="absolute inset-0 animate-ping bg-blue-500 rounded-full opacity-20"></div>
                    <div 
                      className="w-24 h-24 rounded-full flex items-center justify-center text-5xl relative z-10 shadow-lg"
                      style={{ backgroundColor: SKINS.find(s => s.id === selectedSkinId)?.color || '#2563eb' }}
                    >
                      {SKINS.find(s => s.id === selectedSkinId)?.emoji || '🐦'}
                    </div>
                  </div>
                </div>
                <h1 className="text-4xl font-extrabold text-white tracking-tight">Sky Dodge</h1>
                
                <div className="flex gap-4">
                  <div className="flex-1 bg-slate-700/50 p-4 rounded-xl border border-slate-600">
                    <span className="text-slate-400 block text-xs uppercase tracking-widest mb-1">High Score</span>
                    <span className="text-2xl font-bold text-amber-400 tabular-nums">{highScore}</span>
                  </div>
                  <div className="flex-1 bg-slate-700/50 p-4 rounded-xl border border-slate-600">
                    <span className="text-slate-400 block text-xs uppercase tracking-widest mb-1">Total Coins</span>
                    <span className="text-2xl font-bold text-yellow-400 tabular-nums flex items-center justify-center gap-2">
                      <i className="fas fa-coins text-sm"></i>{totalCoins}
                    </span>
                  </div>
                </div>

                <div className="flex gap-3">
                  <button 
                    onClick={onStart}
                    className="flex-[2] bg-blue-600 hover:bg-blue-500 text-white font-bold py-4 rounded-xl transition-all transform hover:scale-105 active:scale-95 shadow-lg flex items-center justify-center gap-3 text-xl"
                  >
                    <i className="fas fa-play"></i> Start
                  </button>
                  <button 
                    onClick={() => setStatus('SHOP')}
                    className="flex-1 bg-slate-700 hover:bg-slate-600 text-white font-bold py-4 rounded-xl transition-all flex items-center justify-center gap-2 text-xl"
                  >
                    <i className="fas fa-shopping-bag"></i>
                  </button>
                </div>
              </div>
            )}

            {status === 'GAME_OVER' && (
              <div className="space-y-6">
                <div className="text-rose-500 text-6xl mb-4">
                  <i className="fas fa-skull-crossbones"></i>
                </div>
                <h2 className="text-4xl font-extrabold text-white">Flight Ended</h2>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-slate-700/50 p-4 rounded-xl border border-slate-600">
                    <span className="text-slate-400 block text-xs uppercase tracking-widest mb-1">Score</span>
                    <span className="text-3xl font-bold text-white tabular-nums">{score}</span>
                  </div>
                  <div className="bg-slate-700/50 p-4 rounded-xl border border-slate-600">
                    <span className="text-slate-400 block text-xs uppercase tracking-widest mb-1">Earned</span>
                    <span className="text-3xl font-bold text-yellow-400 tabular-nums flex items-center justify-center gap-1">
                      <i className="fas fa-plus text-xs"></i>{sessionCoins}
                    </span>
                  </div>
                </div>

                <div className="mt-4 p-5 bg-blue-900/30 rounded-xl border border-blue-800/50 text-left min-h-[100px] flex flex-col justify-center">
                  <div className="flex items-center gap-2 mb-2 text-blue-400 uppercase text-xs font-bold tracking-widest">
                    <i className="fas fa-brain"></i> Bird Wisdom
                  </div>
                  {loadingWisdom ? (
                    <div className="flex items-center gap-2 text-slate-500">
                      <i className="fas fa-spinner animate-spin"></i>
                      <span>Seeking cosmic avian insights...</span>
                    </div>
                  ) : (
                    <p className="text-blue-100 italic font-medium leading-snug">
                      "{wisdom}"
                    </p>
                  )}
                </div>

                <div className="flex gap-3">
                  <button 
                    onClick={onStart}
                    className="flex-[2] bg-blue-600 hover:bg-blue-500 text-white font-bold py-4 rounded-xl transition-all transform hover:scale-105 active:scale-95 shadow-lg text-xl"
                  >
                    Try Again
                  </button>
                  <button 
                    onClick={() => setStatus('SHOP')}
                    className="flex-1 bg-slate-700 hover:bg-slate-600 text-slate-200 font-bold py-4 rounded-xl transition-all"
                  >
                    <i className="fas fa-shopping-bag"></i>
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgba(30, 41, 59, 0.5);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(71, 85, 105, 0.8);
          border-radius: 10px;
        }
      `}</style>
    </div>
  );
};

export default UIOverlay;
