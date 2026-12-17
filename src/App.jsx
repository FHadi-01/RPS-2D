import React, { useEffect, useRef, useState } from 'react';
import { SoundEngine } from './audio.js';
import { Creature, TrainerAvatar } from './PixelArt.jsx';
import { BIOMES, TRAINERS } from './trainers.js';

const MOVES = ['rock', 'paper', 'scissors'];
const BEATS = { rock: 'scissors', paper: 'rock', scissors: 'paper' };
const WORDS = ['ROCK', 'PAPER', 'SCISSORS'];
const LINES = {
  intro: ["Welcome to my dojo. The entry fee is one good guess.", "I trained on a mountaintop. The Wi-Fi was terrible.", "Three moves. Infinite confidence. Questionable knees.", "Take your time. Actually, you have six seconds."],
  win: ["A brilliant move. I will pretend I taught you that.", "My winning streak was mostly a rumor anyway.", "You beat me? Quick, hide the scoreboard.", "That was skill. I demand a rematch for scientific reasons."],
  lose: ["My hands are officially smarter than my mouth.", "Victory! I would bow, but my back has other plans.", "The secret technique was guessing. Do not tell anyone.", "Another win. My trophy shelf is a cardboard box."],
  draw: ["A tie. We may be sharing the same brain cell.", "We both picked that? My mind-reading subscription expired.", "A draw. Even the universe shrugged."],
  miss: ["No move? A dramatic pause is not a fourth option.", "Even my tea picked faster, and it has no hands."],
};
const randomLine = (kind) => LINES[kind][Math.floor(Math.random() * LINES[kind].length)];
const resultFor = (you, foe) => !you ? 'miss' : you === foe ? 'draw' : BEATS[you] === foe ? 'win' : 'lose';
const savedSettings = () => { try { return { music: true, effects: true, volume: 60, motion: true, speed: '2', chantSpeed: '1', skipOnPick: false, ...JSON.parse(localStorage.getItem('rps2d-settings')) }; } catch { return { music: true, effects: true, volume: 60, motion: true, speed: '2', chantSpeed: '1', skipOnPick: false }; } };
const emptyStats = { battlesWon: 0, battlesLost: 0, roundsWon: 0, roundsLost: 0, casualWon: 0, casualLost: 0, hardcoreWon: 0, hardcoreLost: 0, endlessRuns: 0, endlessTrainers: 0, longestEndlessRun: 0 };
const savedStats = () => { try { return { ...emptyStats, ...JSON.parse(localStorage.getItem('rps2d-stats')) }; } catch { return emptyStats; } };
function shuffled(items) { const copy = [...items]; for (let i = copy.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [copy[i], copy[j]] = [copy[j], copy[i]]; } return copy; }
function makeRun(length) { return shuffled(TRAINERS).slice(0, length).map(t => ({ ...t, biome: t.id === 0 ? BIOMES[0] : BIOMES[1 + Math.floor(Math.random() * (BIOMES.length - 1))] })); }

const ART = {
  rock: [
    '.......kkkkkk.......','.....kkggggggkk.....','...kkggggggggggkk...','..kggggggggggggggk..',
    '.kggggggggggggggggk.','kggggggggggggggggggk','kggggkkggggggkkggggk','kggggkwkgggggkwkggggk',
    'kggggkkggggggkkggggk','kggggggggggggggggggk','kgggghggggggghggggk','kggghhhggggghhhgggk',
    'kggggggggggggggggggk','.kggggggggggggggggk.','..kggggggggggggggk..','...kkggggggggggkk...',
    '.....kkhhhhhhkk.....','.......kkkkkk.......',
  ],
  paper: [
    '.....kkkkkkkkkkk.....','.....kwwwwwwwwwk.....','.....kwbbbbbbbwk.....','.....kwwwwwwwwwk.....',
    '.....kwwwwwwwwwk.....','.....kwwkwwwwkwwk.....','.....kwwkwwwwkwwk.....','.....kwwwwwwwwwk.....',
    '.....kwwwwwrwwwk.....','.....kwwwwrrrwwk.....','.....kwwwwwrwwwk.....','.....kwwwwwwwwwk.....',
    '.....kwbbbbbbbwk.....','.....kwwwwwwwwwk.....','.....kwwwwwwwwwk.....','.....kwwwwwwwwwk.....',
    '.....kkkkkkkkkkk.....','.....................',
  ],
  scissors: [
    '....rrr.....rrr......','...rkkkr...rkkkr.....','..rkwwkkr.rkwwkkr....','..rkwwkkrrkwwkkr.....',
    '...rkkkrrrrkkkr......','....rrrrkrrrr........','.......kkk...........','......ksssk..........',
    '.....kssskssk........','....ksssk.kssk.......','...ksssk...kssk......','..ksssk.....kssk.....',
    '.ksssk.......kssk....','ksssk.........kssk...','kssk...........kssk..','ksk.............ksk..',
    'kk...............kk..','.....................',
  ],
  trainer: [
    '.......hhhhhh........','.....hhhhhhrhhh......','....hhwwwwwwhh.......','....hwwwwwwwwh.......',
    '....hwkwwkwkwh.......','....hwwwwwwwwh.......','.....hwwkkwwh........','......hhhhhh.........',
    '....rrrbbbbrrr.......','...rrrbbbbbrrrr......','..rrrbbbbbbbrrr......','..rrbbbbbbbbrrr......',
    '...rbbbbbbbbrr.......','....bbbbbbbb.........','....bbb..bbb.........','...bbb....bbb........',
    '..kkkk....kkkk.......','..kkkk....kkkk.......',
  ],
  hero: [
    '.......cccccc........','.....cccccccccc......','....ccwwwwwwcc.......','....cwwwwwwwwc.......',
    '....cwwwwwwwwc...ww..','.....cwwwwc....wwww.','......cccc.....wwww.','....bbbggbbb..wwwww.',
    '...bbbggggbbbwwww...','..bbbggggggbbbb......','..bbbggggggbbb.......','...bbbbbbbbbb........',
    '....bbbbbbbb.........','....bbb..bbb.........','...bbb....bbb........','..kkkk....kkkk.......','..kkkk....kkkk.......','.....................',
  ],
};
const PALETTE = { k: '#24353e', g: '#91949b', h: '#626d75', w: '#fff8e5', b: '#78c5dc', r: '#ed706a', s: '#d8ebee', c: '#d45650' };
const TRAINER_PALETTE = { ...PALETTE, h: '#725348', w: '#f2c99e', b: '#e9e2c4', r: '#9d5550' };
const HERO_PALETTE = { ...PALETTE, c: '#415c83', w: '#efbd96', b: '#4375a2', g: '#d5e5d2' };

function Sprite({ kind, className = '', label }) {
  const rows = ART[kind];
  const palette = kind === 'trainer' ? TRAINER_PALETTE : kind === 'hero' ? HERO_PALETTE : PALETTE;
  return <svg className={`sprite ${className}`} viewBox={`0 0 ${rows[0].length} ${rows.length}`} role="img" aria-label={label || kind} shapeRendering="crispEdges">
    {rows.flatMap((row, y) => [...row].map((pixel, x) => pixel === '.' ? null : <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill={palette[pixel]} />))}
  </svg>;
}

function Scenery({ biome }) {
  return <div className={`scenery biome-${biome.name.toLowerCase().replaceAll(' ', '-')}`} style={{ '--biome-sky': biome.sky, '--biome-land': biome.land, '--biome-hill': biome.hill }} aria-hidden="true">
    <div className="sky" /><div className="sun" /><div className="cloud cloud-a" /><div className="cloud cloud-b" />
    <div className="mountain mountain-a" /><div className="mountain mountain-b" /><div className="forest" />
    <div className="dojo-hut"><span className="roof"/><span className="wall"/><span className="door"/></div>
    <div className="field" /><div className="platform platform-foe" /><div className="platform platform-you" />
    <div className="grass grass-a" /><div className="grass grass-b" /><div className="grass grass-c" />
  </div>;
}

export default function App() {
  const [round, setRound] = useState(0);
  const [phase, setPhase] = useState('title');
  const [elapsed, setElapsed] = useState(0);
  const [choice, setChoice] = useState(null);
  const [foe, setFoe] = useState(null);
  const [result, setResult] = useState(null);
  const [line, setLine] = useState(randomLine('intro'));
  const [screen, setScreen] = useState('menu');
  const [settings, setSettings] = useState(savedSettings);
  const [scores, setScores] = useState({ wins: 0, losses: 0, draws: 0, streak: 0 });
  const [stats, setStats] = useState(savedStats);
  const [trainerIndex, setTrainerIndex] = useState(0);
  const [youHp, setYouHp] = useState(3);
  const [foeHp, setFoeHp] = useState(3);
  const [mode, setMode] = useState('casual');
  const [paused, setPaused] = useState(false);
  const [settingsOrigin, setSettingsOrigin] = useState('menu');
  const runRef = useRef(TRAINERS);
  const modeRef = useRef('casual');
  const pauseRef = useRef(false);
  const skipAtRef = useRef(null);
  const abortRef = useRef(false);
  const hpRef = useRef({ you: 3, foe: 3 });
  const trainerRef = useRef(0);
  const audio = useRef(new SoundEngine());
  const choiceRef = useRef(null);
  const foeRef = useRef(null);
  const resultRef = useRef(null);
  const lastPhase = useRef('title');
  const settingsRef = useRef(settings);
  settingsRef.current = settings;
  const trainer = runRef.current[trainerIndex] || TRAINERS[0];
  const sound = (name) => audio.current.effect(name, settingsRef.current.effects ? settingsRef.current.volume / 100 : 0);

  useEffect(() => { try { localStorage.setItem('rps2d-settings', JSON.stringify(settings)); } catch { /* Private browsing may block storage. */ } }, [settings]);
  useEffect(() => { try { localStorage.setItem('rps2d-stats', JSON.stringify(stats)); } catch { /* Private browsing may block storage. */ } }, [stats]);
  useEffect(() => {
    if (!settings.music || screen !== 'game' || paused) return undefined;
    let step = 0;
    const timer = setInterval(() => audio.current.music(step++, settings.volume / 100), 260);
    return () => clearInterval(timer);
  }, [settings.music, settings.volume, screen, paused]);

  function updateSetting(name, value) { setSettings((previous) => ({ ...previous, [name]: value })); if (name !== 'volume' || value % 5 === 0) sound('click'); }
  function togglePause() { const next = !pauseRef.current; pauseRef.current = next; setPaused(next); sound('click'); }
  function leaveRun() { abortRef.current = true; pauseRef.current = false; setPaused(false); setScreen('menu'); }

  function startRun(selectedMode) {
    const hardcore = selectedMode === 'hardcore';
    modeRef.current = selectedMode;
    setMode(selectedMode);
    runRef.current = makeRun(hardcore ? 10 : 50);
    trainerRef.current = 0;
    hpRef.current = { you: hardcore ? 10 : 3, foe: hardcore ? 1 : 3 };
    setTrainerIndex(0); setYouHp(hpRef.current.you); setFoeHp(hpRef.current.foe);
    abortRef.current = false;
    pauseRef.current = false; setPaused(false);
    setScores({ wins: 0, losses: 0, draws: 0, streak: 0 });
    if (selectedMode === 'endless') setStats(previous => ({ ...previous, endlessRuns: previous.endlessRuns + 1 }));
    startRound(0);
  }

  function startRound(index = trainerRef.current) {
    setScreen('game');
    sound('click');
    const picked = MOVES[Math.floor(Math.random() * MOVES.length)];
    choiceRef.current = null;
    foeRef.current = picked;
    resultRef.current = null;
    lastPhase.current = 'count';
    setChoice(null);
    setFoe(picked);
    setResult(null);
    setElapsed(0);
    skipAtRef.current = null;
    setLine(runRef.current[index].intro);
    setPhase('count');
    setRound((n) => n + 1);
  }

  function pick(move) {
    if (phase !== 'count' || paused) return;
    sound('pick');
    choiceRef.current = move;
    setChoice(move);
    if (settingsRef.current.skipOnPick) skipAtRef.current = performance.now();
  }

  useEffect(() => {
    if (phase !== 'count') return undefined;
    const onKey = (event) => {
      const move = { r: 'rock', p: 'paper', s: 'scissors' }[event.key.toLowerCase()];
      if (move) pick(move);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [phase]);

  useEffect(() => {
    if (round === 0) return undefined;
    let started = performance.now();
    let pausedAt = null;
    const timer = window.setInterval(() => {
      const now = performance.now();
      if (abortRef.current) { window.clearInterval(timer); return; }
      if (pauseRef.current) { pausedAt ??= now; return; }
      if (pausedAt !== null) { const pauseLength = now - pausedAt; started += pauseLength; if (skipAtRef.current !== null) skipAtRef.current += pauseLength; pausedAt = null; }
      const realSeconds = (now - started) / 1000;
      const chantRate = Number(settingsRef.current.chantSpeed) || 1;
      const chantDuration = 6 / chantRate;
      const seconds = skipAtRef.current !== null ? 6 + (now - skipAtRef.current) / 1000 : realSeconds < chantDuration ? realSeconds * chantRate : 6 + realSeconds - chantDuration;
      setElapsed(seconds);
      const rate = settingsRef.current.speed === 'skip' ? Infinity : Number(settingsRef.current.speed);
      const revealEnd = 6 + (rate === Infinity ? 0 : .35 / rate);
      const rushEnd = revealEnd + (rate === Infinity ? 0 : .42 / rate);
      const impactEnd = rushEnd + (rate === Infinity ? 0 : .55 / rate);
      const resultEnd = impactEnd + (rate === Infinity ? .15 : .85 / rate);
      const next = seconds < 6 ? 'count' : seconds < revealEnd ? 'reveal' : seconds < rushEnd ? 'rush' : seconds < impactEnd ? 'impact' : seconds < resultEnd ? 'result' : 'finish';
      if (next !== lastPhase.current) {
        lastPhase.current = next;
        if (next !== 'count' && resultRef.current === null) {
          const outcome = resultFor(choiceRef.current, foeRef.current);
          resultRef.current = outcome;
          setResult(outcome);
          const opponent = runRef.current[trainerRef.current];
          setLine(outcome === 'win' ? opponent.lose : outcome === 'draw' ? opponent.draw : opponent.win);
          if (outcome === 'win') { hpRef.current.foe--; setFoeHp(hpRef.current.foe); }
          if (outcome === 'lose' || outcome === 'miss') { hpRef.current.you--; setYouHp(hpRef.current.you); }
          setStats(previous => ({ ...previous, roundsWon: previous.roundsWon + (outcome === 'win' ? 1 : 0), roundsLost: previous.roundsLost + (outcome === 'lose' || outcome === 'miss' ? 1 : 0) }));
          sound('reveal');
          setScores((previous) => ({
            wins: previous.wins + (outcome === 'win' ? 1 : 0),
            losses: previous.losses + (outcome === 'lose' || outcome === 'miss' ? 1 : 0),
            draws: previous.draws + (outcome === 'draw' ? 1 : 0),
            streak: outcome === 'win' ? previous.streak + 1 : 0,
          }));
        }
        if (next === 'impact') sound('clash');
        if (next === 'result') sound(resultRef.current === 'win' ? 'win' : resultRef.current === 'draw' ? 'draw' : 'lose');
        if (next === 'finish') {
          window.clearInterval(timer);
          if (hpRef.current.you <= 0) { setStats(previous => ({ ...previous, battlesLost: previous.battlesLost + 1, hardcoreLost: previous.hardcoreLost + (modeRef.current === 'hardcore' ? 1 : 0), casualLost: previous.casualLost + (modeRef.current === 'casual' ? 1 : 0), longestEndlessRun: modeRef.current === 'endless' ? Math.max(previous.longestEndlessRun, trainerRef.current) : previous.longestEndlessRun })); setScreen('defeat'); return; }
          if (hpRef.current.foe <= 0) {
            const defeated = trainerRef.current + 1;
            setStats(previous => ({ ...previous, battlesWon: previous.battlesWon + 1, endlessTrainers: previous.endlessTrainers + (modeRef.current === 'endless' ? 1 : 0), longestEndlessRun: modeRef.current === 'endless' ? Math.max(previous.longestEndlessRun, defeated) : previous.longestEndlessRun }));
            if (modeRef.current !== 'endless' && trainerRef.current === runRef.current.length - 1) { setStats(previous => ({ ...previous, hardcoreWon: previous.hardcoreWon + (modeRef.current === 'hardcore' ? 1 : 0), casualWon: previous.casualWon + (modeRef.current === 'casual' ? 1 : 0) })); setScreen('complete'); return; }
            const following = trainerRef.current + 1;
            if (modeRef.current === 'endless' && following >= runRef.current.length) runRef.current.push(...makeRun(50));
            trainerRef.current = following;
            hpRef.current = { you: modeRef.current === 'hardcore' ? hpRef.current.you : modeRef.current === 'casual' ? 3 : Math.min(3, hpRef.current.you + 1), foe: modeRef.current === 'hardcore' ? 1 : 3 };
            setTrainerIndex(following); setYouHp(hpRef.current.you); setFoeHp(hpRef.current.foe);
            startRound(following);
          } else startRound();
          return;
        }
        setPhase(next);
      }
    }, 30);
    return () => window.clearInterval(timer);
  }, [round]);

  const counting = screen === 'game' && !paused && phase === 'count';
  const activeWord = WORDS[Math.min(2, Math.floor(elapsed / 2))];
  const showFighters = ['reveal', 'rush', 'impact', 'result'].includes(phase);
  const winner = result === 'win' ? choice : result === 'lose' || result === 'miss' ? foe : null;
  const outcomeText = result === 'win' ? 'YOU WIN!' : result === 'draw' ? 'A DRAW!' : result === 'miss' ? 'NO MOVE!' : 'TRAINER PU WINS!';

  return <main className={`page ${settings.motion ? '' : 'reduced-motion'}`} style={{ '--rush-duration': `${.42 / (Number(settings.speed) || 3)}s`, '--cloud-duration': `${.16 / (Number(settings.speed) || 3)}s` }}>
    <section className="game" aria-label="RPS 2D trainer battle">
      <header className="game-topbar"><div className="brand"><span className="brand-mark">✦</span> RPS <em>2D</em></div>{screen === 'game' && <div className="top-actions"><span className="record">{mode.toUpperCase()} · {trainerIndex + 1}{mode === 'endless' ? '' : `/${mode === 'hardcore' ? 10 : 50}`}</span><button onClick={togglePause}>Ⅱ PAUSE</button></div>}</header>
      <div className="battlefield">
        <Scenery biome={trainer.biome} />
        {screen === 'game' && <div className="stage-label">{trainer.biome.name.toUpperCase()} <span>{trainerIndex + 1}{mode === 'endless' ? '' : ` / ${mode === 'hardcore' ? 10 : 50}`}</span></div>}
        <div className="spark spark-one"/><div className="spark spark-two"/><div className="spark spark-three"/>
        {screen === 'game' && <><div className="status status-foe"><span>{trainer.name.toUpperCase()}</span><small>{trainer.title.toUpperCase()}</small><div className="hearts" aria-label={`${foeHp} opponent hearts`}>{Array.from({length: mode === 'hardcore' ? 1 : 3},(_,i) => <b key={i} className={i < foeHp ? 'full' : 'empty'}>♥</b>)}</div></div>
        <div className="status status-you"><span>YOU</span><small>{mode.toUpperCase()}</small><div className="hearts" aria-label={`${youHp} player hearts`}>{Array.from({length: mode === 'hardcore' ? 10 : 3},(_,i) => <b key={i} className={i < youHp ? 'full' : 'empty'}>♥</b>)}</div></div></>}
        <div className="trainer trainer-foe"><TrainerAvatar id={trainer.id}/><span className={`emotion ${phase === 'result' ? result === 'win' ? 'sad' : result === 'lose' || result === 'miss' ? 'happy' : 'neutral' : ''}`}>{phase === 'result' ? result === 'win' ? ':( ' : result === 'lose' || result === 'miss' ? ':D' : ':|' : ''}</span></div>
        <div className="trainer trainer-you"><TrainerAvatar hero/></div>
        {counting && <><div className="shout shout-foe">{activeWord}!</div><div className="shout shout-you">{activeWord}!</div><div className="chant-track"><i style={{ width: `${Math.min(100, elapsed / 6 * 100)}%` }} /></div></>}
        {showFighters && <div className={`fighters phase-${phase} result-${result}`}>
          {phase !== 'result' && <>
            {choice ? <div className="combatant combatant-you"><Creature kind={choice} label={`Your ${choice}`} /><b>YOUR {choice.toUpperCase()}</b></div> : <div className="combatant combatant-you no-move">NO MOVE</div>}
            <div className="combatant combatant-foe"><Creature kind={foe} label={`${trainer.name}'s ${foe}`} /><b>{trainer.name.toUpperCase()}'S {foe.toUpperCase()}</b></div>
          </>}
          {phase === 'impact' && <div className="fight-cloud"><i/><i/><i/><i/><i/><i/></div>}
          {phase === 'result' && <>
            {winner ? <div className="victor"><Creature kind={winner} label={`Winning ${winner}`} /><b>{winner.toUpperCase()} WINS</b></div> : <div className="draw-fighters"><Creature kind={choice} /><Creature kind={foe} /></div>}
            <div className={`outcome outcome-${result}`}>{result === 'win' ? 'YOUR POINT!' : result === 'draw' ? 'A DRAW!' : `${trainer.name.toUpperCase()} SCORES!`}</div>
          </>}
        </div>}
        {screen === 'menu' && <div className="start-overlay"><div className="start-card"><h1>RPS <span>2D</span></h1><div className="menu-hero"><Creature kind="rock"/><Creature kind="paper"/><Creature kind="scissors"/></div><button onClick={() => setScreen('modes')}>GAME MODES</button><button className="secondary" onClick={() => { setSettingsOrigin('menu'); setScreen('settings'); }}>SETTINGS</button><button className="secondary" onClick={() => setScreen('stats')}>STATISTICS</button><button className="secondary" onClick={() => setScreen('how')}>HOW TO PLAY</button><button className="secondary" onClick={() => { setScreen('quit'); window.close(); }}>QUIT</button></div></div>}
        {screen === 'stats' && <div className="start-overlay"><div className="start-card info-card"><h2>STATISTICS</h2><div className="stats-grid"><span>RPS rounds won</span><b>{stats.roundsWon}</b><span>RPS rounds lost</span><b>{stats.roundsLost}</b><span>Trainers defeated</span><b>{stats.battlesWon}</b><span>Battles lost</span><b>{stats.battlesLost}</b><span>Casual runs won</span><b>{stats.casualWon}</b><span>Casual runs lost</span><b>{stats.casualLost}</b><span>Hardcore runs won</span><b>{stats.hardcoreWon}</b><span>Hardcore runs lost</span><b>{stats.hardcoreLost}</b><span>Endless runs played</span><b>{stats.endlessRuns}</b><span>Endless trainers defeated</span><b>{stats.endlessTrainers}</b><span>Longest Endless run</span><b>{stats.longestEndlessRun}</b></div><button onClick={() => setScreen('menu')}>BACK</button></div></div>}
        {screen === 'modes' && <div className="start-overlay"><div className="start-card info-card"><h2>GAME MODES</h2><div className="mode-card"><b>CASUAL</b><button onClick={() => startRun('casual')}>PLAY ▶</button></div><div className="mode-card"><b>HARDCORE</b><button onClick={() => startRun('hardcore')}>PLAY ▶</button></div><div className="mode-card"><b>ENDLESS</b><button onClick={() => startRun('endless')}>PLAY ▶</button></div><button className="secondary" onClick={() => setScreen('menu')}>BACK</button></div></div>}
        {screen === 'how' && <div className="start-overlay"><div className="start-card info-card"><span className="eyebrow">THE RULES</span><h2>HOW TO PLAY</h2><p>Choose Rock, Paper, or Scissors during the six-second chant. Rock beats Scissors, Scissors beats Paper, and Paper beats Rock. Press R, P, or S, or use the buttons.</p><p className="mode-rule"><b>Casual:</b> 50 trainers, three hearts, fully restored after each trainer defeated.</p><p className="mode-rule"><b>Hardcore:</b> 10 trainers, 10 hearts for the whole run, and one-heart opponents.</p><p className="mode-rule"><b>Endless:</b> Casual rules with no fixed finish; keep going until your hearts run out.</p><button onClick={() => setScreen('menu')}>BACK TO MENU</button></div></div>}
        {screen === 'settings' && <div className="start-overlay"><div className="start-card info-card"><h2>SETTINGS</h2><label className="setting-row">Soundtrack <input type="checkbox" checked={settings.music} onChange={(e) => updateSetting('music', e.target.checked)}/></label><label className="setting-row">Sound effects <input type="checkbox" checked={settings.effects} onChange={(e) => updateSetting('effects', e.target.checked)}/></label><label className="setting-row">Volume <input type="range" min="0" max="100" value={settings.volume} onChange={(e) => updateSetting('volume', Number(e.target.value))}/><span>{settings.volume}%</span></label><label className="setting-row">Animation speed <select value={settings.speed} onChange={(e) => updateSetting('speed', e.target.value)}><option value="0.5">0.5×</option><option value="1">1×</option><option value="2">2×</option><option value="3">3×</option><option value="skip">Skip</option></select></label><label className="setting-row">Chant speed <select value={settings.chantSpeed} onChange={(e) => updateSetting('chantSpeed', e.target.value)}><option value="1">1×</option><option value="2">2×</option><option value="3">3×</option></select></label><label className="setting-row">Skip chant on pick <input type="checkbox" checked={settings.skipOnPick} onChange={(e) => updateSetting('skipOnPick', e.target.checked)}/></label><button onClick={() => setScreen(settingsOrigin)}>DONE</button></div></div>}
        {paused && screen === 'game' && <div className="start-overlay pause-overlay"><div className="start-card info-card"><h2>PAUSED</h2><button onClick={togglePause}>RESUME</button><button className="secondary" onClick={() => { setSettingsOrigin('game'); setScreen('settings'); }}>SETTINGS</button><button className="secondary" onClick={leaveRun}>MAIN MENU</button></div></div>}
        {screen === 'defeat' && <div className="start-overlay"><div className="start-card info-card"><h2>RUN OVER</h2><p>Reached trainer {trainerIndex + 1}.</p><button onClick={() => startRun(mode)}>TRY AGAIN</button><button className="secondary" onClick={() => setScreen('menu')}>MAIN MENU</button></div></div>}
        {screen === 'complete' && <div className="start-overlay"><div className="start-card info-card"><h2>CHAMPION!</h2><button onClick={() => startRun(mode)}>PLAY AGAIN</button><button className="secondary" onClick={() => setScreen('menu')}>MAIN MENU</button></div></div>}
        {screen === 'quit' && <div className="start-overlay"><div className="start-card info-card"><h2>SEE YOU SOON!</h2><p>You can close this browser tab whenever you are ready.</p><button onClick={() => setScreen('menu')}>BACK TO MENU</button></div></div>}
      </div>
      <div className="ui-bottom" style={{ display: screen === 'game' ? 'grid' : 'none' }}>
        <div className="dialogue"><span className="speaker">{trainer.name.toUpperCase()}</span><p>{line}</p></div>
        <div className="command"><div className="command-head"><strong>{phase === 'result' ? 'BATTLE COMPLETE' : 'PICK YOUR MOVE!'}</strong><span>{counting ? `WORD ${Math.min(3, Math.floor(elapsed / 2) + 1)} OF 3` : 'R / P / S'}</span></div>
          <div className="moves">{MOVES.map((move, i) => <button key={move} onClick={() => pick(move)} disabled={!counting} className={`move ${move} ${choice === move ? 'selected' : ''}`} aria-pressed={choice === move}><span className="move-icon"><Creature kind={move} /></span><span>{move.toUpperCase()}<small>{['R', 'P', 'S'][i]}</small></span></button>)}</div>
          <div className="move-hint">{counting ? choice ? `${choice.toUpperCase()} selected` : 'Choose your move' : ''}</div>
        </div>
      </div>
    </section>
  </main>;
}
