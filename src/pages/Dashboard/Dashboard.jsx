import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Card, Button, Badge } from '../../components/ui';
import { useAuth } from '../../context/AuthContext';
import { Coins, TrendingUp, Users, Award, Gift, Play, Star, CreditCard, Package, Sparkles, Trophy, Zap, User } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { casinosService, NIVELES } from '../../api/casinosService';
import { pedidosService } from '../../api/pedidosService';
import { useNavigate } from 'react-router-dom';
import { generateSHA256 } from '../../utils/crypto';

const SLOT_SECRET = import.meta.env.VITE_SLOT_SECRET || 'PlenitSlot#2026SecureKey';

// ============================================================
// SLOT MACHINE SYMBOLS (SVG)
// ============================================================
const CherryIcon = ({ size = 24, color = "#f43f5e" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="9" cy="17" r="5" fill={`${color}22`} />
    <circle cx="18" cy="13" r="4" fill={`${color}22`} />
    <path d="M9 12c1-3 4-7 12-8" />
    <path d="M18 9c-2-3-3-4-3-4" />
  </svg>
);

const LemonIcon = ({ size = 24, color = "#84cc16" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M2 12c0-5 4-9 10-9s10 4 10 9-4 9-10 9-10-4-10-9Z" fill={`${color}22`} />
    <path d="m14 20 3-3" />
    <path d="m7 7 3-3" />
  </svg>
);

const DiamondIcon = ({ size = 24, color = "#60a5fa" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 2 2 12l10 10 10-10L12 2Z" fill={`${color}22`} />
  </svg>
);

const SevenIcon = ({ size = 24, color = "#ffd700" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 4h14l-8 16" />
  </svg>
);

const SymbolIcon = ({ id, size = 40 }) => {
  switch (id) {
    case 'cherry': return <CherryIcon size={size} />;
    case 'lemon': return <LemonIcon size={size} />;
    case 'diamond': return <DiamondIcon size={size} />;
    case 'seven': return <SevenIcon size={size} />;
    case 'coin': return <Coins size={size} color="#f59e0b" />;
    case 'star': return <Star size={size} color="#a78bfa" />;
    case 'slot': return <Zap size={size} color="#ef4444" />;
    default: return null;
  }
};

const SYMBOLS = ['cherry', 'lemon', 'diamond', 'seven', 'coin', 'star', 'slot'];
const REEL_ITEMS = 20; // Items per reel during spin

const PRIZE_TABLE = {
  'sevensevenseven': { coins: 2000, label: '¡¡JACKPOT!!', color: '#ffd700' },
  'diamonddiamonddiamond': { coins: 1500, label: '¡DIAMANTES!', color: '#60a5fa' },
  'coincoincoin': { coins: 1000, label: '¡TRIPLE COIN!', color: '#f59e0b' },
  'starstarstar': { coins: 750, label: '¡ESTRELLAS!', color: '#a78bfa' },
  'slotslotslot': { coins: 500, label: '¡TRIPLE SLOT!', color: '#ef4444' },
  'cherrycherrycherry': { coins: 300, label: '¡CEREZAS!', color: '#f43f5e' },
  'lemonlemonlemon': { coins: 200, label: '¡LIMONES!', color: '#84cc16' },
};

function getRandomSymbol() {
  return SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)];
}

function buildReelStrip(finalSymbol) {
  const strip = [];
  for (let i = 0; i < REEL_ITEMS - 1; i++) {
    strip.push(getRandomSymbol());
  }
  strip.push(finalSymbol);
  return strip;
}

function calculatePrize(s1, s2, s3) {
  const combo = s1 + s2 + s3;
  if (PRIZE_TABLE[combo]) return PRIZE_TABLE[combo];
  // Two matching
  if (s1 === s2 || s2 === s3 || s1 === s3) return { coins: 50, label: '¡Par!', color: '#94a3b8' };
  // No match
  return { coins: 0, label: 'Sin suerte', color: '#64748b' };
}

const SlotReel = ({ symbols, spinning, delay: reelDelay, onComplete }) => {
  const reelRef = useRef(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!spinning) {
      setDone(false);
      return;
    }
    setDone(false);
    const el = reelRef.current;
    if (!el) return;

    // Reset position
    el.style.transition = 'none';
    el.style.transform = 'translateY(0)';

    const timer = setTimeout(() => {
      const itemH = 80;
      const finalPos = -(symbols.length - 1) * itemH;
      el.style.transition = `transform ${1.2 + reelDelay * 0.3}s cubic-bezier(0.15, 0.85, 0.35, 1)`;
      el.style.transform = `translateY(${finalPos}px)`;

      const endTimer = setTimeout(() => {
        setDone(true);
        onComplete?.();
      }, (1.2 + reelDelay * 0.3) * 1000);

      return () => clearTimeout(endTimer);
    }, reelDelay * 250);

    return () => clearTimeout(timer);
  }, [spinning, symbols, reelDelay]);

  return (
    <div style={{
      width: '80px', height: '80px', overflow: 'hidden',
      borderRadius: '14px', position: 'relative',
      backgroundColor: 'var(--background-color)',
      border: done ? '2px solid var(--primary-color)' : '2px solid var(--border-color)',
      boxShadow: done ? '0 0 20px rgba(239,68,68,0.3)' : 'inset 0 2px 8px rgba(0,0,0,0.15)',
      transition: 'border 0.3s ease, box-shadow 0.3s ease',
    }}>
      <div ref={reelRef} style={{ display: 'flex', flexDirection: 'column' }}>
        {symbols.map((id, i) => (
          <div key={i} style={{
            width: '80px', height: '80px', display: 'flex',
            alignItems: 'center', justifyContent: 'center',
            flexShrink: 0,
          }}>
            <SymbolIcon id={id} size={44} />
          </div>
        ))}
      </div>
    </div>
  );
};

const SlotMachine = ({ onWin, userId }) => {
  const [spinning, setSpinning] = useState(false);
  const [reels, setReels] = useState([['slot'], ['slot'], ['slot']]);
  const [result, setResult] = useState(null);
  const [completedReels, setCompletedReels] = useState(0);
  const [showResult, setShowResult] = useState(false);

  const spin = useCallback(async () => {
    if (spinning) return;

    setShowResult(false);
    setResult(null);
    setCompletedReels(0);

    // Generate final symbols
    const final1 = getRandomSymbol();
    const final2 = getRandomSymbol();
    const final3 = getRandomSymbol();

    // Bias towards wins (30% chance of at least a pair)
    let f1 = final1, f2 = final2, f3 = final3;
    if (Math.random() < 0.35) {
      f2 = f1; // Force pair
      if (Math.random() < 0.25) {
        f3 = f1; // Force triple (rare ~8.75%)
      }
    }

    setReels([
      buildReelStrip(f1),
      buildReelStrip(f2),
      buildReelStrip(f3),
    ]);
    setSpinning(true);

    const prize = calculatePrize(f1, f2, f3);
    setResult({ ...prize, symbols: [f1, f2, f3] });
  }, [spinning]);

  const handleReelComplete = useCallback(() => {
    setCompletedReels(prev => {
      const newVal = prev + 1;
      if (newVal >= 3) {
        setSpinning(false);
        setTimeout(() => setShowResult(true), 300);
      }
      return newVal;
    });
  }, []);

  // Apply win after result shows
  useEffect(() => {
    if (showResult && result && result.coins > 0) {
      onWin(result.coins);
    }
  }, [showResult, result]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.5rem' }}>
      {/* Machine Frame */}
      <div style={{
        background: 'linear-gradient(145deg, #1a1a2e, #16213e)',
        borderRadius: '24px', padding: '2rem',
        border: '2px solid #2a2a4a',
        boxShadow: '0 20px 60px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.05)',
        width: '100%', maxWidth: '380px',
      }}>
        {/* Title */}
        <div style={{ textAlign: 'center', marginBottom: '1.25rem' }}>
          <div style={{ fontSize: '0.65rem', letterSpacing: '0.15em', color: '#ffd700', fontWeight: 700, marginBottom: '0.25rem' }}>
            ★ PLENIT SLOTS ★
          </div>
          <div style={{ fontSize: '0.55rem', color: '#94a3b8', letterSpacing: '0.1em' }}>
            GIRA Y GANA PLENITCOINS
          </div>
        </div>

        {/* Reels */}
        <div style={{
          display: 'flex', gap: '0.75rem', justifyContent: 'center',
          padding: '1.25rem',
          background: 'linear-gradient(180deg, #0f0f23, #1a1a3e)',
          borderRadius: '16px',
          border: '1px solid #2a2a5a',
          boxShadow: 'inset 0 4px 12px rgba(0,0,0,0.5)',
        }}>
          <SlotReel symbols={reels[0]} spinning={spinning} delay={0} onComplete={handleReelComplete} />
          <SlotReel symbols={reels[1]} spinning={spinning} delay={1} onComplete={handleReelComplete} />
          <SlotReel symbols={reels[2]} spinning={spinning} delay={2} onComplete={handleReelComplete} />
        </div>

        {/* Result */}
        <AnimatePresence>
          {showResult && result && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.8 }}
              style={{
                textAlign: 'center', marginTop: '1rem',
                padding: '0.75rem', borderRadius: '12px',
                background: result.coins > 0
                  ? `linear-gradient(135deg, ${result.color}15, ${result.color}08)`
                  : 'rgba(100,116,139,0.1)',
                border: `1px solid ${result.color}33`,
              }}
            >
              <div style={{ fontSize: '1.1rem', fontWeight: 900, color: result.color }}>
                {result.coins >= 500 && <Sparkles size={16} style={{ verticalAlign: 'middle', marginRight: '0.3rem' }} />}
                {result.label}
              </div>
              {result.coins > 0 ? (
                <div style={{ fontSize: '0.85rem', color: '#ffd700', fontWeight: 700, marginTop: '0.25rem', display: 'flex', alignItems: 'center', gap: '0.3rem', justifyContent: 'center' }}>
                  <Coins size={14} />
                  {result.coins.toLocaleString()}
                </div>
              ) : (
                <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '0.15rem' }}>
                  ¡Intenta de nuevo!
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Spin Button */}
        <button
          onClick={spin}
          disabled={spinning}
          style={{
            width: '100%', marginTop: '1.25rem',
            padding: '1rem', borderRadius: '14px',
            border: 'none', cursor: spinning ? 'not-allowed' : 'pointer',
            background: spinning
              ? 'linear-gradient(135deg, #374151, #4b5563)'
              : 'linear-gradient(135deg, #ef4444, #dc2626, #b91c1c)',
            color: '#fff', fontSize: '1.1rem', fontWeight: 900,
            fontFamily: 'var(--font-sans)',
            letterSpacing: '0.05em',
            boxShadow: spinning ? 'none' : '0 8px 24px rgba(239,68,68,0.4)',
            transition: 'all 0.3s ease',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem',
          }}
        >
          {spinning ? (
            <>
              <motion.span animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 0.6 }} style={{ display: 'flex' }}>
                <Zap size={18} />
              </motion.span>
              GIRANDO...
            </>
          ) : (
            <>
              <Play size={20} />
              GIRAR
            </>
          )}
        </button>
      </div>

      {/* Prize Table */}
      <div style={{
        width: '100%', maxWidth: '380px',
        padding: '1rem', borderRadius: '14px',
        backgroundColor: 'var(--card-background)',
        border: '1px solid var(--border-color)',
      }}>
        <p style={{ fontSize: '0.65rem', fontWeight: 700, color: 'var(--text-muted)', letterSpacing: '0.08em', margin: '0 0 0.75rem', textAlign: 'center' }}>
          🏆 TABLA DE PREMIOS
        </p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
          {Object.entries(PRIZE_TABLE).map(([combo, info]) => (
            <div key={combo} style={{
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              padding: '0.35rem 0.5rem', borderRadius: '8px', fontSize: '0.8rem',
              backgroundColor: 'var(--background-color)',
            }}>
              <div style={{ display: 'flex', gap: '0.25rem' }}>
                <SymbolIcon id={combo.substring(0, combo.length / 3)} size={16} />
                <SymbolIcon id={combo.substring(0, combo.length / 3)} size={16} />
                <SymbolIcon id={combo.substring(0, combo.length / 3)} size={16} />
              </div>
              <span style={{ fontWeight: 800, color: info.color }}>{info.coins.toLocaleString()}</span>
            </div>
          ))}
          <div style={{
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            padding: '0.35rem 0.5rem', fontSize: '0.8rem',
          }}>
            <span>2 iguales</span>
            <span style={{ fontWeight: 700, color: '#94a3b8' }}>50</span>
          </div>
        </div>
      </div>
    </div>
  );
};

// ============================================================
// MAIN DASHBOARD COMPONENT
// ============================================================
const Dashboard = () => {
  const { user, setUser } = useAuth();
  const [clientData, setClientData] = useState(null);
  const [recentPedidos, setRecentPedidos] = useState([]);
  const [coinAnimation, setCoinAnimation] = useState(null);
  const navigate = useNavigate();

  const isClient = user?.role === 'Client';

  useEffect(() => {
    if (isClient) {
      setClientData({
        coins: user.coins,
        nivel: NIVELES.find(n => n.id === user.nivelId) || NIVELES[0]
      });
      loadRecentPedidos();
    }
  }, [user, isClient]);

  const loadRecentPedidos = async () => {
    try {
      const all = await pedidosService.getAll({
        clienteId: user.id,
        estado: 'Todos'
      });

      const normalized = all.map(p => ({
        ...p,
        id: p.id || p.Id,
        numeroPedido: p.numeroPedido || p.NumeroPedido,
        totalCoins: p.totalCoins !== undefined ? p.totalCoins : (p.TotalCoins || 0),
        estado: p.estado || p.Estado,
        items: p.items || []
      }));

      setRecentPedidos(normalized.slice(0, 3));
    } catch (err) {
      console.error(err);
    }
  };

  const handleSlotWin = async (coins) => {
    if (coins <= 0) return;
    try {
      // Generar hash de verificación para el backend: {tarjetaId}{cantidad}{SecretKey}
      const dataToHash = `${user.name}${coins}${SLOT_SECRET}`;
      const hash = await generateSHA256(dataToHash);

      // Usar el nuevo endpoint seguro
      const updated = await casinosService.claimReward({
        tarjetaID: user.name,
        cantidad: coins,
        verificationHash: hash
      });

      setCoinAnimation(coins);
      setTimeout(() => setCoinAnimation(null), 2500);

      // Actualizar sesión: Intentar usar datos del backend o calcular localmente si no vienen
      const newCoins = (updated.coins !== undefined) ? updated.coins :
        (updated.Coins !== undefined ? updated.Coins :
          (updated.nuevoSaldo !== undefined ? updated.nuevoSaldo :
            (updated.NuevoSaldo !== undefined ? updated.NuevoSaldo : (user.coins + coins))));

      const newNivelId = updated.nivelId || updated.NivelId || user.nivelId;

      const newSession = { ...user, coins: newCoins, nivelId: newNivelId };
      setUser(newSession);
      localStorage.setItem('auth_session', JSON.stringify(newSession));
    } catch (err) {
      console.error('Error al reclamar premio:', err);
    }
  };

  const nextNivel = NIVELES.find(n => n.id === (user?.nivelId || 0) + 1);
  const currentNivel = clientData?.nivel || NIVELES[0];
  const progressToNext = nextNivel
    ? Math.min(100, ((user?.coins || 0) / nextNivel.requisito) * 100)
    : 100;
  const puntosRestantes = nextNivel ? Math.max(0, nextNivel.requisito - (user?.coins || 0)) : 0;

  const getEstadoColor = (estado) => {
    const map = { 'Pendiente': '#f59e0b', 'En Preparación': '#3b82f6', 'Entregado': '#22c55e', 'Anulado': '#ef4444' };
    return map[estado] || '#94a3b8';
  };

  // =========================================
  // VISTA CLIENTE
  // =========================================
  if (isClient) {
    return (
      <div className="dashboard-container">
        {/* Coin win animation */}
        {coinAnimation && (
          <div
            className="fade-in"
            style={{
              position: 'fixed', top: '100px', right: '40px', zIndex: 999,
              background: 'linear-gradient(135deg, #ffd700, #f59e0b)',
              color: '#000', fontWeight: 900, fontSize: '1.5rem',
              padding: '1rem 2rem', borderRadius: '16px',
              boxShadow: '0 12px 40px rgba(255,215,0,0.5)',
              display: 'flex', alignItems: 'center', gap: '0.5rem',
            }}
          >
            <Sparkles size={24} />
            <Coins size={24} />
            {coinAnimation.toLocaleString()}
          </div>
        )}

        {/* Header */}
        <div style={{ marginBottom: '2rem' }}>
          <h1 className="text-3xl font-extrabold" style={{ color: 'var(--text-color)', marginBottom: '0.25rem' }}>
            ¡Hola, {user.displayName}! 👋
          </h1>
          <p className="text-muted">Bienvenido de vuelta a PlenitCoins · Tu fortuna te espera</p>
        </div>

        {/* Stats Row */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1.25rem', marginBottom: '2rem' }}>
          <Card style={{
            height: '100%',
            background: `linear-gradient(135deg, ${currentNivel.color}08, ${currentNivel.color}15)`,
            borderLeft: `4px solid ${currentNivel.color}`,
            position: 'relative', overflow: 'hidden',
            display: 'flex', flexDirection: 'column', justifyContent: 'center'
          }}>
            <div style={{ position: 'absolute', right: '-10px', bottom: '-10px', opacity: 0.06, fontSize: '5rem' }}>🪙</div>
            <div className="text-xs font-bold text-muted" style={{ letterSpacing: '0.05em', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <Coins size={14} /> SALDO ACTUAL
            </div>
            <div className="text-3xl font-black" style={{ lineHeight: 1, display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <Coins size={24} style={{ color: 'var(--primary-color)' }} />
              {user.coins?.toLocaleString()}
            </div>
            <div className="text-xs text-muted" style={{ marginTop: '0.5rem' }}>PlenitCoins disponibles</div>
          </Card>

          <Card style={{
            height: '100%',
            borderLeft: `4px solid ${currentNivel?.color || '#ccc'}`,
            display: 'flex', flexDirection: 'column', justifyContent: 'center'
          }}>
            <div className="text-xs font-bold text-muted" style={{ letterSpacing: '0.05em', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <Award size={14} /> TU NIVEL
            </div>
            <div className="text-3xl font-black" style={{ color: currentNivel?.color, lineHeight: 1 }}>
              {currentNivel?.nombre?.toUpperCase()}
            </div>
            <div style={{ marginTop: '0.5rem' }}>
              <Badge style={{ backgroundColor: currentNivel?.color + '22', color: currentNivel?.color, fontSize: '0.65rem' }}>
                Multiplicador x{currentNivel?.multiplicador}
              </Badge>
            </div>
          </Card>

          <Card style={{
            height: '100%',
            borderLeft: '4px solid var(--primary-color)',
            display: 'flex', flexDirection: 'column', justifyContent: 'center'
          }}>
            <div className="text-xs font-bold text-muted" style={{ letterSpacing: '0.05em', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <Star size={14} /> PRÓXIMO NIVEL
            </div>
            {nextNivel ? (
              <>
                <div className="text-lg font-black" style={{ color: nextNivel.color, lineHeight: 1.2 }}>
                  {nextNivel.nombre.toUpperCase()}
                </div>
                <div style={{ marginTop: '0.75rem' }}>
                  <div style={{
                    width: '100%', height: '8px', borderRadius: '4px',
                    backgroundColor: 'var(--border-color)', overflow: 'hidden'
                  }}>
                    <div
                      style={{ height: '100%', width: `${progressToNext}%`, background: `linear-gradient(90deg, var(--primary-color), ${nextNivel.color})`, borderRadius: '4px', transition: 'width 0.5s ease-out' }}
                    />
                  </div>
                  <p className="text-xs text-muted" style={{ margin: '0.35rem 0 0' }}>
                    Faltan <strong style={{ color: nextNivel.color }}>{puntosRestantes.toLocaleString()}</strong> pts
                  </p>
                </div>
              </>
            ) : (
              <div>
                <div className="text-lg font-black" style={{ color: '#ffd700' }}>¡NIVEL MAX!</div>
                <p className="text-xs text-muted" style={{ marginTop: '0.35rem' }}>Has alcanzado el máximo 🏆</p>
              </div>
            )}
          </Card>
        </div>

        {/* Main Content: Slot Machine + Side Panel */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>

          {/* Slot Machine */}
          <div>
            <Card style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '2rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
                <Zap size={20} style={{ color: 'var(--primary-color)' }} />
                <h2 className="text-lg font-bold" style={{ margin: 0 }}>PlenitSlots</h2>
              </div>
              <SlotMachine onWin={handleSlotWin} userId={user.id} />
            </Card>
          </div>

          {/* Right Column */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {/* Quick Actions */}
            <div>
              <Card>
                <h3 className="text-sm font-bold text-muted mb-4" style={{ letterSpacing: '0.05em' }}>ACCESOS RÁPIDOS</h3>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                  <button
                    onClick={() => navigate('/catalogo')}
                    style={{
                      padding: '1.25rem 1rem', borderRadius: '14px',
                      border: '1px solid var(--border-color)', backgroundColor: 'var(--background-color)',
                      cursor: 'pointer', textAlign: 'center', transition: 'all 0.2s ease',
                      fontFamily: 'var(--font-sans)', color: 'var(--text-color)',
                    }}
                  >
                    <Gift size={28} style={{ color: 'var(--primary-color)', margin: '0 auto 0.5rem', display: 'block' }} />
                    <span style={{ fontWeight: 700, fontSize: '0.85rem' }}>Catálogo</span>
                    <p className="text-xs text-muted" style={{ margin: '0.2rem 0 0' }}>Canjea premios</p>
                  </button>
                  <button
                    onClick={() => navigate('/pedidos')}
                    style={{
                      padding: '1.25rem 1rem', borderRadius: '14px',
                      border: '1px solid var(--border-color)', backgroundColor: 'var(--background-color)',
                      cursor: 'pointer', textAlign: 'center', transition: 'all 0.2s ease',
                      fontFamily: 'var(--font-sans)', color: 'var(--text-color)',
                    }}
                  >
                    <Package size={28} style={{ color: '#3b82f6', margin: '0 auto 0.5rem', display: 'block' }} />
                    <span style={{ fontWeight: 700, fontSize: '0.85rem' }}>Mis Pedidos</span>
                    <p className="text-xs text-muted" style={{ margin: '0.2rem 0 0' }}>Ver estado</p>
                  </button>
                </div>
              </Card>
            </div>

            {/* Recent Orders */}
            <div>
              <Card>
                <div className="flex-between mb-4">
                  <h3 className="text-sm font-bold text-muted" style={{ letterSpacing: '0.05em', margin: 0 }}>ÚLTIMOS PEDIDOS</h3>
                  <button
                    onClick={() => navigate('/pedidos')}
                    style={{ border: 'none', background: 'none', color: 'var(--primary-color)', fontSize: '0.75rem', fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--font-sans)' }}
                  >
                    Ver todos →
                  </button>
                </div>
                {recentPedidos.length === 0 ? (
                  <div className="flex-center py-6" style={{ flexDirection: 'column', gap: '0.5rem' }}>
                    <Package size={32} style={{ color: 'var(--text-muted)', opacity: 0.3 }} />
                    <p className="text-xs text-muted">Sin pedidos aún</p>
                    <Button size="sm" variant="secondary" onClick={() => navigate('/catalogo')} style={{ borderRadius: '8px', fontSize: '0.75rem' }}>
                      Ir al catálogo
                    </Button>
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    {recentPedidos.map(p => (
                      <div key={p.id} style={{
                        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                        padding: '0.75rem 1rem', borderRadius: '12px',
                        backgroundColor: 'var(--background-color)', border: '1px solid var(--border-color)',
                      }}>
                        <div>
                          <p style={{ margin: 0, fontWeight: 700, fontSize: '0.85rem' }}>{p.numeroPedido}</p>
                          <p style={{ margin: '0.1rem 0 0', fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                            {p.items.length} producto{p.items.length > 1 ? 's' : ''} · <Coins size={12} style={{ display: 'inline', verticalAlign: 'middle', marginRight: '0.2rem' }} /> {p.totalCoins.toLocaleString()}
                          </p>
                        </div>
                        <span style={{
                          fontSize: '0.65rem', fontWeight: 700,
                          padding: '0.25rem 0.6rem', borderRadius: '20px',
                          backgroundColor: getEstadoColor(p.estado) + '18',
                          color: getEstadoColor(p.estado),
                          border: `1px solid ${getEstadoColor(p.estado)}33`,
                        }}>
                          {p.estado}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            </div>

            {/* Card Security */}
            <div>
              <div style={{
                padding: '1.25rem', borderRadius: '16px',
                border: '1px solid var(--border-color)',
                background: 'var(--card-background)',
                display: 'flex', alignItems: 'center', gap: '1rem',
              }}>
                <div style={{
                  width: '48px', height: '32px', borderRadius: '6px',
                  background: 'linear-gradient(135deg, var(--primary-color), #b91c1c)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: '#fff', flexShrink: 0,
                }}>
                  <CreditCard size={18} />
                </div>
                <div>
                  <div className="text-sm font-bold">Tarjeta: {user.name}</div>
                  <div className="text-xs text-muted">ID único de lealtad · No compartas tu PIN</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // =========================================
  // VISTA ADMINISTRADOR / STAFF
  // =========================================
  const adminStats = [
    { title: 'Jugadores Registrados', value: '2,840', icon: <Users />, color: 'var(--primary-color)' },
    { title: 'Puntos Circulantes', value: '1.2M', icon: <Coins />, color: '#ffd700' },
    { title: 'Canjes Hoy', value: '45', icon: <Gift />, color: 'var(--green-500)' },
    { title: 'Nivel Promedio', value: 'Plata', icon: <TrendingUp />, color: '#c0c0c0' },
  ];

  return (
    <div className="dashboard-container">
      <div className="flex-between mb-8">
        <div>
          <h1 className="text-2xl font-bold">Consola de Administración *VISTA SIN FUNCION*</h1>
          <p className="text-muted">Gestión de fidelidad y economía de puntos</p>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-4 mb-8">
        {adminStats.map((stat, idx) => (
          <motion.div key={stat.title} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: idx * 0.1 }}>
            <Card className="flex flex-column gap-2" style={{ borderLeft: `4px solid ${stat.color}` }}>
              <div className="flex-between text-muted">
                <span className="text-sm font-medium">{stat.title}</span>
                <span style={{ color: stat.color }}>{stat.icon}</span>
              </div>
              <span className="text-2xl font-bold mt-1">{stat.value}</span>
            </Card>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-6">
        <Card title="Control de Emisión de Puntos">
          <p className="text-sm text-muted mb-4">Flujo de PlenitCoins detectado en las últimas 24 horas.</p>
          <div style={{ height: '200px', display: 'flex', alignItems: 'flex-end', gap: '8px', padding: '10px' }}>
            {[40, 70, 45, 90, 65, 80, 55].map((h, i) => (
              <div key={i} style={{ flex: 1, backgroundColor: 'var(--primary-color)', height: `${h}%`, borderRadius: '4px 4px 0 0', opacity: 0.7 }} />
            ))}
          </div>
        </Card>

      </div>
    </div>
  );
};

export default Dashboard;
