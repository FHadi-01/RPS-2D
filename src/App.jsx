import React, { useEffect, useRef, useState } from 'react';
import { SoundEngine } from './audio.js';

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
const savedSettings = () => { try { return { music: true, effects: true, volume: 60, motion: true, ...JSON.parse(localStorage.getItem('rps2d-settings')) }; } catch { return { music: true, effects: true, volume: 60, motion: true }; } };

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

function Scenery() {
  return <div className="scenery" aria-hidden="true">
    <div className="sky" /><div className="sun" /><div className="cloud cloud-a" /><div className="cloud cloud-b" />
    <div className="mountain mountain-a" /><div className="mountain mountain-b" /><div className="forest" />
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
  const audio = useRef(new SoundEngine());
  const choiceRef = useRef(null);
  const foeRef = useRef(null);
  const resultRef = useRef(null);
  const lastPhase = useRef('title');
  const settingsRef = useRef(settings);
  settingsRef.current = settings;
  const sound = (name) => audio.current.effect(name, settingsRef.current.effects ? settingsRef.current.volume / 100 : 0);

  useEffect(() => { try { localStorage.setItem('rps2d-settings', JSON.stringify(settings)); } catch { /* Private browsing may block storage. */ } }, [settings]);
  useEffect(() => {
    if (!settings.music || screen !== 'game') return undefined;
    let step = 0;
    const timer = setInterval(() => audio.current.music(step++, settings.volume / 100), 260);
    return () => clearInterval(timer);
  }, [settings.music, settings.volume, screen]);

  function updateSetting(name, value) { setSettings((previous) => ({ ...previous, [name]: value })); sound('click'); }

  function startRound() {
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
    setLine(randomLine('intro'));
    setPhase('count');
    setRound((n) => n + 1);
  }

  function pick(move) {
    if (phase !== 'count') return;
    sound('pick');
    choiceRef.current = move;
    setChoice(move);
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
    const started = performance.now();
    const timer = window.setInterval(() => {
      const seconds = (performance.now() - started) / 1000;
      setElapsed(seconds);
      const next = seconds < 6 ? 'count' : seconds < 6.9 ? 'reveal' : seconds < 7.9 ? 'rush' : seconds < 9.3 ? 'impact' : 'result';
      if (next !== lastPhase.current) {
        lastPhase.current = next;
        if (next === 'reveal') {
          const outcome = resultFor(choiceRef.current, foeRef.current);
          resultRef.current = outcome;
          setResult(outcome);
          setLine(randomLine(outcome));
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
        setPhase(next);
      }
      if (next === 'result') window.clearInterval(timer);
    }, 30);
    return () => window.clearInterval(timer);
  }, [round]);

  const counting = phase === 'count';
  const activeWord = WORDS[Math.min(2, Math.floor(elapsed / 2))];
  const showFighters = ['reveal', 'rush', 'impact', 'result'].includes(phase);
  const winner = result === 'win' ? choice : result === 'lose' || result === 'miss' ? foe : null;
  const outcomeText = result === 'win' ? 'YOU WIN!' : result === 'draw' ? 'A DRAW!' : result === 'miss' ? 'NO MOVE!' : 'TRAINER PU WINS!';

  return <main className={`page ${settings.motion ? '' : 'reduced-motion'}`}>
    <section className="game" aria-label="RPS 2D trainer battle">
      <header className="game-topbar"><div className="brand"><span className="brand-mark">✦</span> RPS <em>2D</em></div><div className="top-actions"><span className="record">W {scores.wins} <i>·</i> L {scores.losses} <i>·</i> D {scores.draws}</span><button disabled={round > 0 && phase !== 'result'} onClick={() => { sound('click'); setScreen('settings'); }} aria-label="Open settings">⚙ SETTINGS</button><button disabled={round > 0 && phase !== 'result'} onClick={() => { sound('click'); setScreen('menu'); }} aria-label="Open menu">☰ MENU</button></div></header>
      <div className="battlefield">
        <Scenery />
        <div className="stage-label">DOJO CLEARING <span>ROUND {round || 1}</span></div>
        <div className="spark spark-one"/><div className="spark spark-two"/><div className="spark spark-three"/>
        <div className="status status-foe"><span>TRAINER PU</span><small>MASTER OF THREE MOVES</small><div className="status-bar" /></div>
        <div className="status status-you"><span>YOU</span><small>READY FOR BATTLE</small><div className="status-bar" /></div>
        <div className="trainer trainer-foe"><Sprite kind="trainer" label="Trainer Pu" /><span className={`emotion ${phase === 'result' ? result === 'win' ? 'sad' : result === 'lose' || result === 'miss' ? 'happy' : 'neutral' : ''}`}>{phase === 'result' ? result === 'win' ? ':( ' : result === 'lose' || result === 'miss' ? ':D' : ':|' : ''}</span></div>
        <div className="trainer trainer-you"><Sprite kind="hero" label="Player trainer in a ready pose" /></div>
        {counting && <><div className="shout shout-foe">{activeWord}!</div><div className="shout shout-you">{activeWord}!</div><div className="chant-track"><i style={{ width: `${Math.min(100, elapsed / 6 * 100)}%` }} /></div></>}
        {showFighters && <div className={`fighters phase-${phase} result-${result}`}>
          {phase !== 'result' && <>
            {choice ? <div className="combatant combatant-you"><Sprite kind={choice} label={`Your ${choice}`} /><b>YOUR {choice.toUpperCase()}</b></div> : <div className="combatant combatant-you no-move">NO MOVE</div>}
            <div className="combatant combatant-foe"><Sprite kind={foe} label={`Trainer Pu's ${foe}`} /><b>PU'S {foe.toUpperCase()}</b></div>
          </>}
          {phase === 'impact' && <div className="fight-cloud"><span>POW!</span><i/><i/><i/><i/><i/><i/></div>}
          {phase === 'result' && <>
            {winner ? <div className="victor"><Sprite kind={winner} label={`Winning ${winner}`} /><b>{winner.toUpperCase()} WINS</b></div> : <div className="draw-fighters"><Sprite kind={choice} /><Sprite kind={foe} /></div>}
            <div className={`outcome outcome-${result}`}>{outcomeText}</div>
          </>}
        </div>}
        {screen === 'menu' && <div className="start-overlay"><div className="start-card"><span className="eyebrow">A TRAINER BATTLE AWAITS</span><h1>RPS <span>2D</span></h1><p>Three moves. Six seconds. One extremely confident trainer.</p><div className="menu-hero"><Sprite kind="rock"/><Sprite kind="paper"/><Sprite kind="scissors"/></div><button onClick={startRound}>START BATTLE <span>▶</span></button><button className="secondary" onClick={() => { sound('click'); setScreen('how'); }}>HOW TO PLAY</button><small>Choose with the buttons or R / P / S</small></div></div>}
        {screen === 'how' && <div className="start-overlay"><div className="start-card info-card"><span className="eyebrow">THE RULES OF THE DOJO</span><h2>HOW TO PLAY</h2><p>Pick Rock, Paper, or Scissors during the six-second chant. You can change your move until time runs out.</p><p>Rock beats Scissors · Paper beats Rock · Scissors beats Paper.</p><p>Trainer Pu picks randomly before you do. Watch the creatures clash, then try to build a winning streak.</p><button onClick={() => { sound('click'); setScreen('menu'); }}>BACK TO MENU</button></div></div>}
        {screen === 'settings' && <div className="start-overlay"><div className="start-card info-card"><span className="eyebrow">MAKE THE DOJO YOURS</span><h2>SETTINGS</h2><label className="setting-row">Soundtrack <input type="checkbox" checked={settings.music} onChange={(e) => updateSetting('music', e.target.checked)}/></label><label className="setting-row">Sound effects <input type="checkbox" checked={settings.effects} onChange={(e) => updateSetting('effects', e.target.checked)}/></label><label className="setting-row">Volume <input type="range" min="0" max="100" value={settings.volume} onChange={(e) => updateSetting('volume', Number(e.target.value))}/><span>{settings.volume}%</span></label><label className="setting-row">Animations <input type="checkbox" checked={settings.motion} onChange={(e) => updateSetting('motion', e.target.checked)}/></label><button onClick={() => { sound('click'); setScreen(phase === 'title' ? 'menu' : 'game'); }}>DONE</button></div></div>}
      </div>
      <div className="ui-bottom">
        <div className="dialogue"><span className="speaker">TRAINER PU</span><p>{line}</p></div>
        <div className="command"><div className="command-head"><strong>{phase === 'result' ? 'BATTLE COMPLETE' : 'PICK YOUR MOVE!'}</strong><span>{counting ? `WORD ${Math.min(3, Math.floor(elapsed / 2) + 1)} OF 3` : 'R / P / S'}</span></div>
          {phase === 'result' ? <button className="again" onClick={startRound}>PLAY AGAIN <span>↻</span></button> : <div className="moves">{MOVES.map((move, i) => <button key={move} onClick={() => pick(move)} disabled={!counting} className={`move ${move} ${choice === move ? 'selected' : ''}`} aria-pressed={choice === move}><span className="move-icon"><Sprite kind={move} /></span><span>{move.toUpperCase()}<small>{['R', 'P', 'S'][i]}</small></span></button>)}</div>}
          <div className="move-hint">{counting ? choice ? `${choice.toUpperCase()} selected — change it before the chant ends` : 'Choose any time during the six-second chant' : phase === 'result' ? 'Ready for another round?' : 'The choices appear after the chant'}</div>
        </div>
      </div>
    </section>
  </main>;
}
