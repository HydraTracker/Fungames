/* FunGames.io final script - tabs fixed, games open in card, sounds & confetti, 5 games */

/* ---------- options ---------- */
const opt = {
  sound: true,
  anim: true,
  difficulty: 'medium'
};

/* ---------- DOM refs ---------- */
const tabBtns = document.querySelectorAll('.tab-btn');
const tabs = document.querySelectorAll('.tab');
const playBtns = document.querySelectorAll('.play-btn');
const overlay = document.getElementById('result-overlay');
const resultIcon = document.getElementById('result-icon');
const resultText = document.getElementById('result-text');
const resultOk = document.getElementById('result-ok');
const confettiCanvas = document.getElementById('confetti');

/* ---------- tab switching (fixed) ---------- */
tabBtns.forEach(btn=>{
  btn.addEventListener('click', ()=>{
    // highlight active button
    tabBtns.forEach(b=>b.classList.remove('active'));
    btn.classList.add('active');
    // show corresponding section only
    const target = btn.dataset.tab;
    tabs.forEach(t=>{
      if(t.id === target){
        t.classList.add('active');
      } else {
        t.classList.remove('active');
      }
    });
  });
});

/* ---------- options bindings ---------- */
document.getElementById('opt-dark').addEventListener('change', e=>{
  document.body.classList.toggle('dark', e.target.checked);
});
document.getElementById('opt-sound').addEventListener('change', e=>{
  opt.sound = e.target.checked;
});
document.getElementById('opt-anim').addEventListener('change', e=>{
  opt.anim = e.target.checked;
});
document.getElementById('opt-difficulty').addEventListener('change', e=>{
  opt.difficulty = e.target.value;
});

/* ---------- sounds ---------- */
function playSound(name){
  if(!opt.sound) return;
  let src = '';
  if(name==='click') src = 'https://actions.google.com/sounds/v1/cartoon/wood_plank_flicks.ogg';
  if(name==='win') src = 'https://actions.google.com/sounds/v1/cartoon/clang_and_wobble.ogg';
  if(name==='lose') src = 'https://actions.google.com/sounds/v1/human_voices/boo.ogg';
  if(name==='tie') src = 'https://actions.google.com/sounds/v1/cartoon/pop.ogg';
  if(!src) return;
  const a = new Audio(src);
  a.volume = 0.9;
  a.play().catch(()=>{/* ignore autoplay errors */});
}

/* ---------- overlay UI ---------- */
function showResult(type, text){
  resultIcon.textContent = type==='win' ? '🎉' : type==='lose' ? '😢' : type==='tie' ? '🤝' : 'ℹ️';
  resultText.textContent = text;
  overlay.classList.remove('hidden');
  // sounds & confetti
  if(type==='win'){ playSound('win'); if(opt.anim) startConfetti(); }
  else if(type==='lose'){ playSound('lose'); }
  else if(type==='tie'){ playSound('tie'); }
  else playSound('click');
  // auto hide
  setTimeout(()=>{ overlay.classList.add('hidden'); stopConfetti(); }, 2100);
}
resultOk.addEventListener('click', ()=>{
  overlay.classList.add('hidden');
  stopConfetti();
});

/* ---------- confetti ---------- */
const cc = confettiCanvas.getContext ? confettiCanvas.getContext('2d') : null;
let confettiParticles = [];
function resizeConfetti(){ confettiCanvas.width = innerWidth; confettiCanvas.height = innerHeight; }
window.addEventListener('resize', resizeConfetti); resizeConfetti();

function startConfetti(){
  if(!cc) return;
  confettiParticles = Array.from({length:80}).map(()=>({
    x: Math.random()*confettiCanvas.width,
    y: Math.random()*-confettiCanvas.height,
    r: 4 + Math.random()*6,
    d: 1 + Math.random()*3,
    color: `hsl(${Math.random()*360} 80% 55%)`,
    tilt: Math.random()*10-5
  }));
  confettiCanvas.style.display = 'block';
  requestAnimationFrame(stepConfetti);
}
function stopConfetti(){ confettiParticles=[]; if(cc){ cc.clearRect(0,0,confettiCanvas.width,confettiCanvas.height); confettiCanvas.style.display='none'; } }
function stepConfetti(){
  if(!cc) return;
  cc.clearRect(0,0,confettiCanvas.width,confettiCanvas.height);
  confettiParticles.forEach(p=>{
    cc.fillStyle = p.color;
    cc.beginPath();
    cc.ellipse(p.x, p.y, p.r, p.r*0.6, p.tilt, 0, Math.PI*2);
    cc.fill();
    p.y += p.d;
    p.x += Math.sin(p.y/20);
    p.tilt += 0.1;
    if(p.y > confettiCanvas.height + 20) p.y = -10;
  });
  if(confettiParticles.length) requestAnimationFrame(stepConfetti);
}

/* ---------- utility: toggle area ---------- */
function toggleArea(area){
  document.querySelectorAll('.game-area.open').forEach(a=>{ if(a !== area) a.classList.remove('open'); });
  const willOpen = !area.classList.contains('open');
  if(willOpen) area.classList.add('open'); else area.classList.remove('open');
  playSound('click');
}

/* ---------- play handlers ---------- */
playBtns.forEach(btn=>{
  btn.addEventListener('click', ()=>{
    const g = btn.dataset.game;
    const area = document.getElementById(`area-${g}`);
    area.innerHTML = '';
    toggleArea(area);
    setTimeout(()=>{
      if(g==='rps') loadRPS(area);
      if(g==='ttt') loadTTT(area);
      if(g==='guess') loadGuess(area);
      if(g==='memory') loadMemory(area);
      if(g==='dice') loadDice(area);
    }, 80);
  });
});

/* ---------------- RPS ---------------- */
function loadRPS(area){
  area.innerHTML = `
    <div class="area-row">
      <button class="small-btn" data-choice="rock">✊ Rock</button>
      <button class="small-btn" data-choice="paper">✋ Paper</button>
      <button class="small-btn" data-choice="scissors">✌️ Scissors</button>
    </div>
    <div id="rps-msg" style="margin-top:8px"></div>
  `;
  area.querySelectorAll('[data-choice]').forEach(b=>{
    b.addEventListener('click', ()=>{
      const user = b.dataset.choice;
      const opts = ['rock','paper','scissors'];
      const bot = opts[Math.floor(Math.random()*3)];
      let type='tie', msg=`Bot chose ${bot}. It's a tie.`;
      if(user===bot){ type='tie'; msg=`Both chose ${user}. It's a tie.`; }
      else if((user==='rock'&&bot==='scissors')||(user==='paper'&&bot==='rock')||(user==='scissors'&&bot==='paper')){ type='win'; msg=`You chose ${user}. Bot chose ${bot}. You won!`; }
      else { type='lose'; msg=`You chose ${user}. Bot chose ${bot}. You lost.`; }
      document.getElementById('rps-msg').textContent = msg;
      showResult(type, msg);
    });
  });
}

/* ---------------- TTT ---------------- */
function loadTTT(area){
  area.innerHTML = `<div class="ttt-grid"></div><div id="ttt-msg" style="margin-top:10px"></div>`;
  const grid = area.querySelector('.ttt-grid');
  let board = Array(9).fill(null);
  let player = 'X', bot = 'O', active = true;

  function render(){
    grid.innerHTML = '';
    board.forEach((v,i)=>{
      const cell = document.createElement('div');
      cell.className = 'ttt-cell';
      cell.textContent = v || '';
      if(!v && active){
        cell.addEventListener('click', ()=>{
          if(board[i] || !active) return;
          board[i] = player; render();
          if(checkWin(board, player)){ active=false; showResult('win','You won!'); return; }
          if(board.every(x=>x)) { active=false; showResult('tie','Tie game'); return; }
          setTimeout(botMove, 220);
        });
      }
      grid.appendChild(cell);
    });
  }

  function botMove(){
    if(!active) return;
    const empties = board.map((v,i)=>v?null:i).filter(x=>x!==null);
    let move = empties[Math.floor(Math.random()*empties.length)];
    if(opt.difficulty === 'easy'){ move = empties[Math.floor(Math.random()*empties.length)]; }
    else if(opt.difficulty === 'medium'){ move = (board[4]===null) ? 4 : empties[Math.floor(Math.random()*empties.length)]; }
    else { const m = minimax(board, bot); move = m.index; }
    if(move == null){ active=false; showResult('tie','Tie game'); return; }
    board[move] = bot; render();
    if(checkWin(board, bot)){ active=false; showResult('lose','Bot won'); return; }
    if(board.every(x=>x)) { active=false; showResult('tie','Tie game'); return; }
  }

  function checkWin(b, p){
    const wins = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
    return wins.some(line => line.every(i=>b[i]===p));
  }

  function minimax(newBoard, playerSymbol){
    const avail = newBoard.map((v,i)=>v?null:i).filter(x=>x!==null);
    if(checkWin(newBoard, 'X')) return {score:-10};
    if(checkWin(newBoard, 'O')) return {score:10};
    if(avail.length===0) return {score:0};

    const moves = [];
    for(let i of avail){
      const move = {}; move.index = i;
      newBoard[i] = playerSymbol;
      if(playerSymbol === 'O'){ const result = minimax(newBoard, 'X'); move.score = result.score; }
      else { const result = minimax(newBoard, 'O'); move.score = result.score; }
      newBoard[i] = null; moves.push(move);
    }

    let bestMove;
    if(playerSymbol === 'O'){ let bestScore = -Infinity; for(let m of moves) if(m.score > bestScore){ bestScore = m.score; bestMove = m; } }
    else { let bestScore = Infinity; for(let m of moves) if(m.score < bestScore){ bestScore = m.score; bestMove = m; } }
    return bestMove;
  }

  render();
}

/* ---------------- Guess ---------------- */
function loadGuess(area){
  const range = opt.difficulty === 'easy' ? 20 : opt.difficulty === 'hard' ? 100 : 50;
  const secret = Math.floor(Math.random()*range)+1;
  area.innerHTML = `
    <div style="text-align:center">
      <p>Guess a number between 1 and ${range}</p>
      <input id="guess-input" type="number" min="1" max="${range}" style="width:100px;padding:6px;border-radius:6px;border:1px solid #ccc;">
      <button id="guess-check" class="small-btn">Check</button>
      <div id="guess-msg" style="margin-top:8px"></div>
    </div>
  `;
  area.querySelector('#guess-check').addEventListener('click', ()=>{
    const val = parseInt(area.querySelector('#guess-input').value);
    const msg = area.querySelector('#guess-msg');
    if(!val){ msg.textContent = 'Enter a number'; return; }
    if(val === secret){ msg.textContent = `Correct! It was ${secret}`; showResult('win',`Correct! The number was ${secret}`); }
    else if(val < secret){ msg.textContent = 'Too low!'; showResult('info','Too low'); }
    else { msg.textContent = 'Too high!'; showResult('info','Too high'); }
  });
}

/* ---------------- Memory ---------------- */
function loadMemory(area){
  const pool = ['🍎','🍌','🍒','🍇','🍉','🍓','🍑','🥝'];
  const chosen = pool.slice(0,4);
  const cards = [...chosen, ...chosen].sort(()=>Math.random()-0.5);
  area.innerHTML = `<div class="memory-grid"></div><div id="mem-msg" style="margin-top:10px"></div>`;
  const grid = area.querySelector('.memory-grid');
  let flipped = []; let matched = 0;
  cards.forEach((sym, idx)=>{
    const el = document.createElement('div');
    el.className = 'memory-card'; el.dataset.sym = sym; el.textContent = '';
    el.addEventListener('click', ()=>{
      if(el.textContent || flipped.length===2) return;
      el.textContent = sym; flipped.push(el);
      if(flipped.length === 2){
        if(flipped[0].dataset.sym === flipped[1].dataset.sym){ matched += 2; flipped = []; if(matched === cards.length) showResult('win','You matched all pairs!'); }
        else { setTimeout(()=>{ flipped.forEach(x=>x.textContent=''); flipped = []; }, 700); }
      }
    });
    grid.appendChild(el);
  });
}

/* ---------------- Dice ---------------- */
function loadDice(area){
  area.innerHTML = `
    <div style="text-align:center">
      <p>Pick a number 1–6 and guess Higher / Equal / Lower</p>
      <input id="dice-num" type="number" min="1" max="6" style="width:80px;padding:6px;border-radius:6px;border:1px solid #ccc;">
      <div class="area-row" style="margin-top:8px">
        <button id="dice-h" class="small-btn">Higher</button>
        <button id="dice-e" class="small-btn">Equal</button>
        <button id="dice-l" class="small-btn">Lower</button>
      </div>
      <div id="dice-msg" style="margin-top:8px"></div>
    </div>
  `;
  function roll(){ return Math.floor(Math.random()*6)+1; }
  area.querySelector('#dice-h').onclick = ()=>{
    const g = parseInt(area.querySelector('#dice-num').value);
    if(!g||g<1||g>6){ area.querySelector('#dice-msg').textContent='Enter 1–6'; return; }
    const r = roll(); const won = r > g;
    area.querySelector('#dice-msg').textContent = `Rolled ${r}. ${won?'You won!':'You lost.'}`;
    showResult(won ? 'win' : 'lose', `Rolled ${r}. ${won?'You won!':'You lost.'}`);
  };
  area.querySelector('#dice-l').onclick = ()=>{
    const g = parseInt(area.querySelector('#dice-num').value);
    if(!g||g<1||g>6){ area.querySelector('#dice-msg').textContent='Enter 1–6'; return; }
    const r = roll(); const won = r < g;
    area.querySelector('#dice-msg').textContent = `Rolled ${r}. ${won?'You won!':'You lost.'}`;
    showResult(won ? 'win' : 'lose', `Rolled ${r}. ${won?'You won!':'You lost.'}`);
  };
  area.querySelector('#dice-e').onclick = ()=>{
    const g = parseInt(area.querySelector('#dice-num').value);
    if(!g||g<1||g>6){ area.querySelector('#dice-msg').textContent='Enter 1–6'; return; }
    const r = roll(); const won = r === g;
    area.querySelector('#dice-msg').textContent = `Rolled ${r}. ${won?'You won!':'You lost.'}`;
    showResult(won ? 'win' : 'lose', `Rolled ${r}. ${won?'You won!':'You lost.'}`);
  };
}

/* ---------- initial ---------- */
document.querySelectorAll('.game-area').forEach(a=>a.classList.remove('open'));
stopConfetti();
