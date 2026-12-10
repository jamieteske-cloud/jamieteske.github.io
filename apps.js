// ==========================================
// app.js - Main Game, Multiplayer & Profiles
// ==========================================

const game = new Chess();
let board = null;
let selectedSq = null;
let pendingPromo = null;
let moveTags = [];

// Clocks & Game State
let whiteTime = 600;
let blackTime = 600;
let clockInterval = null;
let gameOver = false;
let gameSaved = false;

// Online Multiplayer (PeerJS WebRTC)
let peer = null;
let conn = null;
let myOnlineColor = "w";

// User Profile (localStorage)
let currentUser = localStorage.getItem("chess_active_user") || null;

// DOM Elements
const statusEl = document.getElementById("statusText");
const moveListEl = document.getElementById("moveList");
const modeSelect = document.getElementById("modeSelect");
const timeSelect = document.getElementById("timeSelect");
const topClockEl = document.getElementById("topClock");
const bottomClockEl = document.getElementById("bottomClock");
const reviewBtn = document.getElementById("reviewBtn");
const reviewSummary = document.getElementById("reviewSummary");

// --- 1. Chessboard Initialization & Legal Move Highlights ---
function initBoard() {
  board = Chessboard("board", {
    draggable: true,
    position: "start",
      pieceTheme: atob("aHR0cHM6Ly9jaGVzc2JvYXJkanMuY29tL2ltZy9jaGVzc3BpZWNlcy93aWtpcGVkaWEve3BpZWNlfS5wbmc="),
    onDragStart: onDragStart,
    onDrop: onDrop,
    onSnapEnd: () => board.position(game.fen())
  });

  $("#board").on("click", ".square-55d63", function () {
    handleSquareClick($(this).attr("data-square"));
  });

  window.addEventListener("resize", () => board.resize());
}

function clearHighlights() {
  $("#board .square-55d63").removeClass("highlight-sq");
}

function highlightLegalMoves(sq) {
  clearHighlights();
  const moves = game.moves({ square: sq, verbose: true });
  if (!moves.length) return;
  $(`#board .square-${sq}`).addClass("highlight-sq");
  moves.forEach((m) => $(`#board .square-${m.to}`).addClass("highlight-sq"));
}

function canMoveSide(turn) {
  if (gameOver) return false;
  const mode = modeSelect.value;
  if (mode.startsWith("bot-")) return turn === "w";
  if (mode === "online") return conn && conn.open && turn === myOnlineColor;
  return true;
}

function onDragStart(source, piece) {
  if (!canMoveSide(game.turn())) return false;
  if ((game.turn() === "w" && piece.startsWith("b")) || (game.turn() === "b" && piece.startsWith("w"))) {
    return false;
  }
  highlightLegalMoves(source);
  return true;
}

function onDrop(source, target) {
  clearHighlights();
  if (source === target) return;

  const piece = game.get(source);
  const isPromo =
    piece &&
    piece.type === "p" &&
    ((piece.color === "w" && target[1] === "8") || (piece.color === "b" && target[1] === "1"));

  if (isPromo) {
    const legal = game.moves({ square: source, verbose: true }).some((m) => m.to === target);
    if (!legal) return "snapback";
    pendingPromo = { from: source, to: target };
    document.getElementById("promoModal").classList.remove("hidden");
    return;
  }

  const move = executeMove(source, target, "q");
  if (!move) return "snapback";
}

function handleSquareClick(sq) {
  if (!canMoveSide(game.turn())) return;

  if (selectedSq) {
    const move = executeMove(selectedSq, sq, "q");
    selectedSq = null;
    clearHighlights();
    if (move) return;
  }

  const piece = game.get(sq);
  if (piece && piece.color === game.turn()) {
    selectedSq = sq;
    highlightLegalMoves(sq);
  } else {
    selectedSq = null;
    clearHighlights();
  }
}

// --- 2. Core Move Execution, Bots & Status ---
function executeMove(from, to, promotion, isRemote = false) {
  const move = game.move({ from, to, promotion: promotion || "q" });
  if (!move) return null;

  board.position(game.fen());
  if (game.history().length === 1) startClock();
  renderMoveList();
  updateStatus();

  if (!isRemote && modeSelect.value === "online" && conn && conn.open) {
    conn.send({ type: "move", from, to, promotion: promotion || "q" });
  }

  if (!gameOver && modeSelect.value.startsWith("bot-") && game.turn() === "b") {
    statusEl.textContent = "Bot is thinking...";
    setTimeout(triggerBotMove, 220);
  }
  return move;
}

async function triggerBotMove() {
  if (gameOver || game.turn() !== "b") return;
  const best = await ChessEngineWrapper.getBotMove(game.fen(), modeSelect.value);
  if (best) executeMove(best.from, best.to, best.promotion);
}

function updateStatus() {
  const turnName = game.turn() === "w" ? "White" : "Black";
  updateClockHighlight();

  if (game.in_checkmate()) {
    const winner = game.turn() === "w" ? "Black" : "White";
    endGame(`Checkmate! ${winner} wins.`, winner);
  } else if (game.in_draw() || game.in_stalemate() || game.in_threefold_repetition()) {
    endGame("Game drawn.", "Draw");
  } else {
    statusEl.textContent = game.in_check() ? `${turnName} is in check!` : `${turnName} to move`;
  }
}

function endGame(message, resultLabel) {
  gameOver = true;
  clearInterval(clockInterval);
  statusEl.textContent = message;
  reviewBtn.classList.remove("hidden");
  saveGameToProfile(resultLabel);
}

// --- 3. Clocks & Reset ---
function formatTime(sec) {
  const m = Math.floor(Math.max(0, sec) / 60);
  const s = Math.max(0, sec) % 60;
  return `${m}:${s < 10 ? "0" : ""}${s}`;
}

function updateClockDisplay() {
  const isFlipped = board.orientation() === "black";
  topClockEl.textContent = formatTime(isFlipped ? whiteTime : blackTime);
  bottomClockEl.textContent = formatTime(isFlipped ? blackTime : whiteTime);
}

function updateClockHighlight() {
  const isFlipped = board.orientation() === "black";
  const whiteTurn = game.turn() === "w";
  const topActive = (isFlipped && whiteTurn) || (!isFlipped && !whiteTurn);
  topClockEl.classList.toggle("active-clock", topActive && !gameOver);
  bottomClockEl.classList.toggle("active-clock", !topActive && !gameOver);
}

function startClock() {
  clearInterval(clockInterval);
  clockInterval = setInterval(() => {
    if (gameOver) return;
    if (game.turn() === "w") {
      whiteTime--;
      if (whiteTime <= 0) endGame("Time out! Black wins.", "Black");
    } else {
      blackTime--;
      if (blackTime <= 0) endGame("Time out! White wins.", "White");
    }
    updateClockDisplay();
  }, 1000);
}

function resetGame(notifyPeer = true) {
  clearInterval(clockInterval);
  game.reset();
  board.start();
  moveTags = [];
  selectedSq = null;
  gameOver = false;
  gameSaved = false;
  whiteTime = blackTime = parseInt(timeSelect.value, 10);

  reviewBtn.classList.add("hidden");
  reviewSummary.classList.add("hidden");
  moveListEl.innerHTML = "";

  if (modeSelect.value === "online") {
    board.orientation(myOnlineColor === "w" ? "white" : "black");
  }
  updatePlayerLabels();
  updateClockDisplay();
  updateStatus();

  if (notifyPeer && modeSelect.value === "online" && conn && conn.open) {
    conn.send({ type: "reset", time: whiteTime });
  }
}

function updatePlayerLabels() {
  const mode = modeSelect.value;
  const userLabel = currentUser || "You";
  const oppLabel = mode.startsWith("bot-") ? "Bot" : mode === "online" ? "Friend" : "Player 2";
  const isFlipped = board.orientation() === "black";

  document.getElementById("bottomName").textContent = `${isFlipped ? oppLabel : userLabel} (${isFlipped ? "Black" : "White"})`;
  document.getElementById("topName").textContent = `${isFlipped ? userLabel : oppLabel} (${isFlipped ? "White" : "Black"})`;
}

// --- 4. Move List & Post-Game Stockfish Review ---
function renderMoveList() {
  const history = game.history();
  moveListEl.innerHTML = "";

  for (let i = 0; i < history.length; i += 2) {
    const row = document.createElement("div");
    row.className = "move-row";

    const wTag = moveTags[i] ? `<span class="badge ${moveTags[i].cls}">${moveTags[i].label}</span>` : "";
    const bTag = moveTags[i + 1] ? `<span class="badge ${moveTags[i + 1].cls}">${moveTags[i + 1].label}</span>` : "";

    row.innerHTML = `
      <span class="move-num">${i / 2 + 1}.</span>
      <span class="move-cell">${history[i]} ${wTag}</span>
      <span class="move-cell">${history[i + 1] || ""} ${bTag}</span>
    `;
    moveListEl.appendChild(row);
  }
  moveListEl.scrollTop = moveListEl.scrollHeight;
}

async function runGameReview() {
  const verboseHistory = game.history({ verbose: true });
  if (!verboseHistory.length) return;

  reviewSummary.classList.remove("hidden");
  const reviewStatusEl = document.getElementById("reviewStatus");
  const reviewCountsEl = document.getElementById("reviewCounts");
  reviewCountsEl.innerHTML = "";
  moveTags = [];

  const replay = new Chess();
  const fens = [replay.fen()];
  for (const m of verboseHistory) {
    replay.move(m);
    fens.push(replay.fen());
  }

  const evals = [];
  for (let i = 0; i < fens.length; i++) {
    reviewStatusEl.textContent = `Analyzing ${i + 1}/${fens.length}...`;
    evals.push(await ChessEngineWrapper.evaluatePosition(fens[i], i === 0));
  }

  const counts = { brilliant: 0, great: 0, book: 0, good: 0, mistake: 0, blunder: 0 };
  for (let i = 0; i < verboseHistory.length; i++) {
    const beforeMover = evals[i];
    const afterMover = -evals[i + 1];
    const cpLoss = Math.max(0, beforeMover - afterMover);
    const tag = ChessEngineWrapper.classifyMove(i, fens[i + 1], cpLoss, beforeMover, afterMover, verboseHistory[i]);
    moveTags[i] = tag;
    counts[tag.key]++;
  }

  reviewStatusEl.textContent = "Complete";
  reviewCountsEl.innerHTML = `
    <span class="badge b-brilliant">Brilliant: ${counts.brilliant}</span>
    <span class="badge b-great">Great: ${counts.great}</span>
    <span class="badge b-book">Book: ${counts.book}</span>
    <span class="badge b-good">Good: ${counts.good}</span>
    <span class="badge b-mistake">Mistake: ${counts.mistake}</span>
    <span class="badge b-blunder">Blunder: ${counts.blunder}</span>
  `;
  renderMoveList();
}
// --- 5. PeerJS Online Multiplayer ---
function setupPeerConnection(connection) {
  conn = connection;
  const onlineMsg = document.getElementById("onlineStatusMsg");

  conn.on("open", () => {
    onlineMsg.textContent = "Connected! Starting match...";
    modeSelect.value = "online";
    document.getElementById("onlineModal").classList.add("hidden");
    resetGame(false);
  });

  conn.on("data", (data) => {
    if (data.type === "move") {
      executeMove(data.from, data.to, data.promotion, true);
    } else if (data.type === "reset") {
      timeSelect.value = String(data.time);
      resetGame(false);
    }
  });

  conn.on("close", () => {
    statusEl.textContent = "Opponent disconnected.";
  });
}

document.getElementById("hostRoomBtn").onclick = () => {
  const code = String(Math.floor(100000 + Math.random() * 900000));
  const onlineMsg = document.getElementById("onlineStatusMsg");
  if (peer) peer.destroy();

  myOnlineColor = "w";
  onlineMsg.textContent = "Creating room...";
  peer = new Peer(`jamiechess-${code}`);

  peer.on("open", () => {
    document.getElementById("roomCodeText").textContent = code;
    document.getElementById("hostDisplay").classList.remove("hidden");
    onlineMsg.textContent = "Waiting for friend to join...";
  });

  peer.on("connection", (incoming) => setupPeerConnection(incoming));
  peer.on("error", (err) => {
    onlineMsg.textContent = `Network error: ${err.type}`;
  });
};

document.getElementById("joinRoomBtn").onclick = () => {
  const code = document.getElementById("joinCodeInput").value.trim();
  const onlineMsg = document.getElementById("onlineStatusMsg");
  if (code.length !== 6) {
    onlineMsg.textContent = "Enter a valid 6-digit code.";
    return;
  }
  if (peer) peer.destroy();

  myOnlineColor = "b";
  onlineMsg.textContent = `Connecting to ${code}...`;
  peer = new Peer();

  peer.on("open", () => {
    const outgoing = peer.connect(`jamiechess-${code}`);
    setupPeerConnection(outgoing);
  });
  peer.on("error", (err) => {
    onlineMsg.textContent = `Could not connect: ${err.type}`;
  });
};

// --- 6. Login System & Last 10 Games Storage ---
function getUsersDB() {
  return JSON.parse(localStorage.getItem("chess_users_db") || "{}");
}

function saveUsersDB(db) {
  localStorage.setItem("chess_users_db", JSON.stringify(db));
}

function updateProfileUI() {
  const navUser = document.getElementById("navUsername");
  const authSec = document.getElementById("authSection");
  const histSec = document.getElementById("historySection");

  if (!currentUser) {
    navUser.textContent = "Log In";
    authSec.classList.remove("hidden");
    histSec.classList.add("hidden");
    return;
  }

  navUser.textContent = currentUser;
  authSec.classList.add("hidden");
  histSec.classList.remove("hidden");
  document.getElementById("loggedUserDisplay").textContent = currentUser;

  const db = getUsersDB();
  const userObj = db[currentUser] || { games: [] };
  const games = userObj.games || [];

  let w = 0, l = 0, d = 0;
  games.forEach((g) => {
    if (g.outcome === "Win") w++;
    else if (g.outcome === "Loss") l++;
    else d++;
  });
  document.getElementById("recordDisplay").textContent = `${w}W - ${l}L - ${d}D`;

  const listEl = document.getElementById("savedGamesList");
  listEl.innerHTML = games.length ? "" : "No saved games yet. Finish a game to record it!";

  games.forEach((g, idx) => {
    const item = document.createElement("div");
    item.className = "saved-game-item";
    const badgeCls = g.outcome === "Win" ? "b-good" : g.outcome === "Loss" ? "b-blunder" : "b-book";
    item.innerHTML = `<span><strong>#${idx + 1} vs ${g.opponent}</strong> (${g.date})</span> <span class="badge ${badgeCls}">${g.outcome}</span>`;
    item.onclick = () => {
      game.load_pgn(g.pgn);
      board.position(game.fen());
      gameOver = true;
      moveTags = [];
      renderMoveList();
      reviewBtn.classList.remove("hidden");
      statusEl.textContent = `Loaded saved game vs ${g.opponent}`;
      document.getElementById("profileModal").classList.add("hidden");
    };
    listEl.appendChild(item);
  });
}

function saveGameToProfile(winnerLabel) {
  if (!currentUser || gameSaved || game.history().length === 0) return;
  gameSaved = true;

  const db = getUsersDB();
  if (!db[currentUser]) db[currentUser] = { password: "", games: [] };

  const playerColor = modeSelect.value === "online" ? (myOnlineColor === "w" ? "White" : "Black") : "White";
  const outcome = winnerLabel === "Draw" ? "Draw" : winnerLabel === playerColor ? "Win" : "Loss";

  db[currentUser].games.unshift({
    date: new Date().toLocaleDateString(),
    opponent: modeSelect.options[modeSelect.selectedIndex].text,
    outcome,
    pgn: game.pgn()
  });

  // Keep only the last 10 games
  db[currentUser].games = db[currentUser].games.slice(0, 10);
  saveUsersDB(db);
  updateProfileUI();
}

document.getElementById("loginSubmitBtn").onclick = () => {
  const user = document.getElementById("usernameInput").value.trim();
  const pass = document.getElementById("passwordInput").value.trim();
  const authMsg = document.getElementById("authMsg");

  if (!user || !pass) {
    authMsg.textContent = "Please enter both username and password.";
    return;
  }

  const db = getUsersDB();
  if (db[user] && db[user].password !== pass) {
    authMsg.textContent = "Incorrect password for this account.";
    return;
  }

  if (!db[user]) db[user] = { password: pass, games: [] };
  saveUsersDB(db);
  currentUser = user;
  localStorage.setItem("chess_active_user", user);
  authMsg.textContent = "";
  updateProfileUI();
  updatePlayerLabels();
};

document.getElementById("logoutBtn").onclick = () => {
  currentUser = null;
  localStorage.removeItem("chess_active_user");
  updateProfileUI();
  updatePlayerLabels();
};

// --- 7. UI Event Listeners ---
document.getElementById("newGameBtn").onclick = () => resetGame(true);
modeSelect.onchange = () => resetGame(false);
timeSelect.onchange = () => resetGame(true);
reviewBtn.onclick = runGameReview;

document.getElementById("takebackBtn").onclick = () => {
  if (gameOver || modeSelect.value === "online") return;
  game.undo();
  if (modeSelect.value.startsWith("bot-")) game.undo();
  board.position(game.fen());
  renderMoveList();
  updateStatus();
};

const flipBoard = () => {
  board.flip();
  updatePlayerLabels();
  updateClockDisplay();
  updateClockHighlight();
};
document.getElementById("flipBtn").onclick = flipBoard;
document.getElementById("navFlip").onclick = flipBoard;

document.getElementById("navOnline").onclick = () => {
  document.getElementById("onlineModal").classList.remove("hidden");
};
document.getElementById("closeOnlineModal").onclick = () => {
  document.getElementById("onlineModal").classList.add("hidden");
};
document.getElementById("navProfile").onclick = () => {
  updateProfileUI();
  document.getElementById("profileModal").classList.remove("hidden");
};
document.getElementById("closeProfileModal").onclick = () => {
  document.getElementById("profileModal").classList.add("hidden");
};

document.querySelectorAll(".promo-choices button").forEach((btn) => {
  btn.onclick = () => {
    document.getElementById("promoModal").classList.add("hidden");
    if (pendingPromo) {
      executeMove(pendingPromo.from, pendingPromo.to, btn.dataset.piece);
      pendingPromo = null;
    }
  };
});

// Boot App
initBoard();
updateProfileUI();
resetGame(false);
