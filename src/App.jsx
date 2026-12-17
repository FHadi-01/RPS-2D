import { useEffect, useRef, useState } from 'react';

const MOVES = ['rock', 'paper', 'scissors'];
const BEATS = { rock: 'scissors', paper: 'rock', scissors: 'paper' };
const WORDS = ['ROCK', 'PAPER', 'SCISSORS'];
const LINES = {
  intro: ["I studied the fist for forty years. Mostly by making sandwiches.", "Welcome, challenger. My hands are ready and my knees are negotiating.", "Behold my secret technique: choosing one of three things."],
  win: ["My ancestors are laughing. One of them is my uncle, and he is still alive.", "Fine. You win. I was distracted by how cool my robe looks.", "The student surpasses the master. Please don't tell the other masters."],
  lose: ["A flawless victory! Please ignore the part where I guessed.", "You have learned my greatest lesson: I am extremely lucky.", "I win! My hands are requesting a parade."],
  draw: ["A draw. Our brain cells must share a group chat.", "Great minds think alike. So do our hands, apparently.", "A tie! The universe refuses to pick a favorite."],
  miss: ["No move? Bold strategy. Terrible tournament record.", "I have seen glaciers choose faster, and they do not have hands."],
};
const randomLine = (kind) => LINES[kind][Math.floor(Math.random() * LINES[kind].length)];
const resultFor = (you, foe) => !you ? 'miss' : you === foe ? 'draw' : BEATS[you] === foe ? 'win' : 'lose';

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
  const choiceRef = useRef(null);
  const foeRef = useRef(null);
  const lastPhase = useRef('title');

  function startRound() {
    const picked = MOVES[Math.floor(Math.random() * MOVES.length)];
    choiceRef.current = null;
    foeRef.current = picked;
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
          setResult(outcome);
          setLine(randomLine(outcome));
        }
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

  return <main className="page">
    <section className="game" aria-label="Trainer Pu rock paper scissors battle">
      <div className="battlefield">
        <Scenery />
        <div className="stage-label">DOJO CLEARING <span>ROUND {round || 1}</span></div>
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
        {phase === 'title' && <div className="start-overlay"><div className="start-card"><span className="eyebrow">TRAINER PU'S DOJO</span><h1>RPS 2D</h1><p>Three moves. Six seconds. One extremely confident sensei.</p><button onClick={startRound}>START BATTLE <span>▶</span></button><small>Choose with the buttons or R / P / S</small></div></div>}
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
