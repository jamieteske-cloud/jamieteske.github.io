// ==========================================
// app.js - Main Game, Multiplayer & Profiles
// ==========================================

const game = new Chess();
let board = null;
let selectedSq = null;
let pendingPromo = null;
let moveTags = [];
let levyRookQuoteShown = false;

const BOT_QUOTES = {
  "bot-bill": {
    start: "hi, I’m new to chess wanna play?",
    botWin: "well played!",
    botLoss: "well played!"
  },
  "bot-jamie": {
    start: "good luck, you’ll need it",
    botWin: "well played.",
    botLoss: "I didn’t lose, I mearly failed to win!"
  },
  "bot-levy": {
    start: "I’m known as the Gm hunter for a reason.",
    rook: "and he sacrificed the ROOOOOOK!",
    botWin: "don’t worry I didn’t expect you to win.",
    botLoss: "I lost? How!?"
  },
  "bot-magnus": {
    start: "you won’t win.",
    botWin: "still the world champ.",
    botLoss: "I should have gone with checkers."
  },
  "bot-fischer": {
    start: "I advise you to resign.",
    botWin: "I hate chess.",
    botLoss: "did my cat mittens teach you?"
  }
};

function showBotQuote(text) {
  const bubble = document.getElementById("botChatBubble");
  const textEl = document.getElementById("botChatText");
  if (!bubble || !textEl || !text) return;
  textEl.textContent = `"${text}"`;
  bubble.classList.remove("hidden");
}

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
function getPieceSvg(piece) {
  const isWhite = piece[0] === "w";
  const fill = isWhite ? "#ffffff" : "#1f1e1c";
  const stroke = isWhite ? "#1f1e1c" : "#000000";
  const detail = isWhite ? "#1f1e1c" : "#ffffff";

  const shapes = {
    P: `<path d="M22.5 9c-2.21 0-4 1.79-4 4 0 .89.29 1.71.78 2.38C17.33 16.5 16 18.59 16 21c0 2.03.94 3.84 2.41 5.03-3 1.06-7.41 5.55-7.41 13.47h23c0-7.92-4.41-12.41-7.41-13.47 1.47-1.19 2.41-3 2.41-5.03 0-2.41-1.33-4.5-3.28-5.62.49-.67.78-1.49.78-2.38 0-2.21-1.79-4-4-4z"/>`,
    R: `<g><path d="M9 39h27v-3H9v3zM12 36v-4h21v4H12zM11 14V9h4v2h5V9h5v2h5V9h4v5"/><path d="M34 14l-3 3H14l-3-3"/><path d="M31 17v12.5H14V17"/><path d="M31 29.5l1.5 2.5h-20l1.5-2.5"/><path d="M11 14h23" fill="none" stroke="${detail}" stroke-width="1.2"/></g>`,
    N: `<g><path d="M22 10c10.5 1 16.5 8 16 29H15c0-9 10-6.5 8-21"/><path d="M24 18c.38 2.91-5.55 7.37-8 9-3 2-2.82 4.34-5 4-1.042-.94 1.41-3.04 0-3-1 0 .19 1.23-1 2-1 0-4.003 1-4-4 0-2 6-12 6-12s1.89-1.9 2-3.5c-.73-.994-.5-2-.5-3 1-1 3 2.5 3 2.5h2s.78-1.992 2.5-3c1 0 1 3 1 3"/><circle cx="15" cy="14.5" r="1.2" fill="${detail}" stroke="none"/></g>`,
    B: `<g><path d="M9 36c3.39-.97 10.11.43 13.5-2 3.39 2.43 10.11 1.03 13.5 2 0 0 1.65.54 3 2-.68.97-1.65.99-3 .5-3.39-.97-10.11.46-13.5-1-3.39 1.46-10.11.03-13.5 1-1.354.49-2.323.47-3-.5 1.354-1.94 3-2 3-2z"/><path d="M15 32c2.5 2.5 12.5 2.5 15 0 .5-1.5 0-2 0-2 0-2.5-2.5-4-2.5-4 5.5-1.5 6-11.5-5-15.5-11 4-10.5 14-5 15.5 0 0-2.5 1.5-2.5 4 0 0-.5.5 0 2z"/><circle cx="22.5" cy="8" r="2.2"/><path d="M17.5 26h10M15 30h15M22.5 15.5v5M20 18h5" fill="none" stroke="${detail}" stroke-width="1.5"/></g>`,
    Q: `<g><circle cx="6" cy="12" r="2"/><circle cx="14" cy="9" r="2"/><circle cx="22.5" cy="8" r="2"/><circle cx="31" cy="9" r="2"/><circle cx="39" cy="12" r="2"/><path d="M9 26c8.5-1.5 21-1.5 27 0l2-12-7 11V11l-5.5 13.5-3-15-3 15-5.5-14V25L7 14l2 12z"/><path d="M9 26c0 2 1.5 2 2.5 4 1 1.5 1 1 .5 3.5-1.5 1-1.5 2.5-1.5 2.5-1.5 1.5.5 2.5.5 2.5 6.5 1 16.5 1 23 0 0 0 1.5-1 0-2.5 0 0 .5-1.5-1-2.5-.5-2.5-.5-2 .5-3.5 1-2 2.5-2 2.5-4-8.5-1.5-18.5-1.5-27 0z"/><path d="M11.5 30c3.5-1 18.5-1 22 0M12 33.5c6-1 15-1 21 0" fill="none" stroke="${detail}" stroke-width="1.4"/></g>`,
    K: `<g><path d="M22.5 11.63V6M20 8h5" fill="none" stroke="${stroke}" stroke-width="1.8"/><path d="M22.5 25s4.5-7.5 3-10.5c0 0-1-2.5-3-2.5s-3 2.5-3 2.5c-1.5 3 3 10.5 3 10.5"/><path d="M11.5 37c5.5 3.5 15.5 3.5 21 0v-7s9-4.5 6-10.5c-4-6.5-13.5-3.5-16 4V27v-3.5c-3.5-7.5-13-10.5-16-4-3 6 5 10 5 10V37z"/><path d="M11.5 30c5.5-3 15.5-3 21 0M11.5 33.5c5.5-3 15.5-3 21 0M11.5 37c5.5-3 15.5-3 21 0" fill="none" stroke="${detail}" stroke-width="1.4"/></g>`
  };

 const svg = `<svg xmlns="${atob("aHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmc=")}" viewBox="0 0 45 45"><g fill="${fill}" stroke="${stroke}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${shapes[piece[1]]}</g></svg>`; 
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
}

// --- 1. Chessboard Initialization & Legal Move Highlights ---
function initBoard() {
  board = Chessboard("board", {
    draggable: false,
    position: "start",
          pieceTheme: getPieceSvg,
    onDragStart: onDragStart,
    onDrop: onDrop,
    onSnapEnd: () => board.position(game.fen())
  });

    let lastTapAt = 0;

  $("#board").on("touchend click", ".square-55d63", function (e) {
    if (e.type === "touchend") {
      lastTapAt = Date.now();
    } else if (Date.now() - lastTapAt < 400) {
      return;
    }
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
  if (!currentUser) {
    requireLoginGate();
    return false;
  }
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

function tryMoveWithPromo(from, to) {
  const piece = game.get(from);
  const isPromo =
    piece &&
    piece.type === "p" &&
    ((piece.color === "w" && to[1] === "8") || (piece.color === "b" && to[1] === "1"));

  if (isPromo) {
    const legal = game.moves({ square: from, verbose: true }).some((m) => m.to === to);
    if (!legal) return false;
    pendingPromo = { from, to };
    document.getElementById("promoModal").classList.remove("hidden");
    return true;
  }

  return Boolean(executeMove(from, to, "q"));
}

function handleSquareClick(sq) {
  if (!sq || !canMoveSide(game.turn())) return;

  if (selectedSq === sq) {
    selectedSq = null;
    clearHighlights();
    return;
  }

  if (selectedSq) {
    const moved = tryMoveWithPromo(selectedSq, sq);
    selectedSq = null;
    clearHighlights();
    if (moved) return;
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
  updateCapturedAndMaterial();
  updateOpeningBanner();

  const mode = modeSelect.value;
  if (mode.startsWith("bot-") && BOT_QUOTES[mode]) {
    if (game.history().length === 1) {
      showBotQuote(BOT_QUOTES[mode].start);
    }
    if (mode === "bot-levy" && !levyRookQuoteShown && move.color === "w" && move.captured === "r") {
      levyRookQuoteShown = true;
      showBotQuote(BOT_QUOTES["bot-levy"].rook);
    }
  }

  if (!isRemote && modeSelect.value === "online" && conn && conn.open) {
    conn.send({ type: "move", from, to, promotion: promotion || "q" });
  }

  if (!gameOver && modeSelect.value.startsWith("bot-") && game.turn() === "b") {
        const botLabel = modeSelect.options[modeSelect.selectedIndex].text.split(" (")[0];
    statusEl.textContent = `${botLabel} is thinking...`;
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

async function showEndGamePopup(outcome) {
  const modal = document.getElementById("endGameModal");
  if (!modal) return;

  const db = getUsersDB();
  const coachKey = (currentUser && db[currentUser]?.coach) || "bill";
  const coach = COACH_MEDIA[coachKey] || COACH_MEDIA.bill;

  document.getElementById("endResultTitle").textContent =
    outcome === "Win" ? "Victory!" : outcome === "Loss" ? "Defeat" : "Draw";
  document.getElementById("endCoachImg").src = coach.img;
  document.getElementById("endCoachQuote").textContent =
    outcome === "Win" ? coach.win : outcome === "Loss" ? coach.loss : coach.draw;

  const progEl = document.getElementById("endReviewProgress");
  const countsEl = document.getElementById("endReviewCounts");
  progEl.textContent = "Analyzing moves...";
  countsEl.innerHTML = "";
  modal.classList.remove("hidden");

  await runGameReview();

  progEl.textContent = "Match Breakdown";
  countsEl.innerHTML = document.getElementById("reviewCounts").innerHTML;
}

function endGame(message, resultLabel) {
  gameOver = true;
  clearInterval(clockInterval);
  statusEl.textContent = message;
  reviewBtn.classList.remove("hidden");

  const mode = modeSelect.value;
  if (mode.startsWith("bot-") && BOT_QUOTES[mode]) {
    if (resultLabel === "Black") showBotQuote(BOT_QUOTES[mode].botWin);
    else if (resultLabel === "White") showBotQuote(BOT_QUOTES[mode].botLoss);
  }

  saveGameToProfile(resultLabel);
    const playerColor = mode === "online" ? (myOnlineColor === "w" ? "White" : "Black") : "White";
  const outcome = resultLabel === "Draw" ? "Draw" : resultLabel === playerColor ? "Win" : "Loss";
  showEndGamePopup(outcome);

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
    levyRookQuoteShown = false;
  document.getElementById("botChatBubble").classList.add("hidden");
  moveListEl.innerHTML = "";

  if (modeSelect.value === "online") {
    board.orientation(myOnlineColor === "w" ? "white" : "black");
  }
  updatePlayerLabels();
  updateCapturedAndMaterial();
  updateOpeningBanner(true);
  updateClockDisplay();
  updateStatus();

  if (notifyPeer && modeSelect.value === "online" && conn && conn.open) {
    conn.send({ type: "reset", time: whiteTime });
  }
}

function updatePlayerLabels() {
  const mode = modeSelect.value;
  const userLabel = currentUser || "You";
  const botNames = {
    "bot-bill": "Bill",
    "bot-jamie": "Jamie",
    "bot-levy": "Levy",
     "bot-magnus": "Magnus",
    "bot-fischer": "Bobby Fischer"
  };
  const oppLabel = mode.startsWith("bot-")
    ? (botNames[mode] || "Bot")
    : mode === "online"
      ? "Friend"
      : "Player 2";
  const isFlipped = board.orientation() === "black";

  document.getElementById("bottomName").textContent = `${isFlipped ? oppLabel : userLabel} (${isFlipped ? "Black" : "White"})`;
  document.getElementById("topName").textContent = `${isFlipped ? userLabel : oppLabel} (${isFlipped ? "White" : "Black"})`;

}

function updateCapturedAndMaterial() {
  const topEl = document.getElementById("topCaptured");
  const bottomEl = document.getElementById("bottomCaptured");
  if (!topEl || !bottomEl) return;

  const startCounts = { p: 8, n: 2, b: 2, r: 2, q: 1 };
  const vals = { p: 1, n: 3, b: 3, r: 5, q: 9 };
  const icons = { q: "♛", r: "♜", b: "♝", n: "♞", p: "♟" };
  const order = ["q", "r", "b", "n", "p"];

  const onBoard = {
    w: { p: 0, n: 0, b: 0, r: 0, q: 0 },
    b: { p: 0, n: 0, b: 0, r: 0, q: 0 }
  };

  game.board().flat().forEach((sq) => {
    if (sq && onBoard[sq.color][sq.type] !== undefined) {
      onBoard[sq.color][sq.type]++;
    }
  });

  // Pieces White captured (missing Black pieces) and vice versa
  const capturedBy = { w: "", b: "" };
  const mat = { w: 0, b: 0 };

  order.forEach((t) => {
    mat.w += onBoard.w[t] * vals[t];
    mat.b += onBoard.b[t] * vals[t];
    capturedBy.w += icons[t].repeat(Math.max(0, startCounts[t] - onBoard.b[t]));
    capturedBy.b += icons[t].repeat(Math.max(0, startCounts[t] - onBoard.w[t]));
  });

  const diff = mat.w - mat.b;
  const formatSide = (side) => {
    const edge = (side === "w" && diff > 0) || (side === "b" && diff < 0)
      ? `<span class="mat-edge">+${Math.abs(diff)}</span>`
      : "";
    return `${capturedBy[side]} ${edge}`;
  };

  const isFlipped = board.orientation() === "black";
  topEl.innerHTML = formatSide(isFlipped ? "w" : "b");
  bottomEl.innerHTML = formatSide(isFlipped ? "b" : "w");
}

function updateOpeningBanner(reset = false) {
  const el = document.getElementById("openingBanner");
  if (!el) return;
  if (reset || game.history().length === 0) {
    el.textContent = "";
    el.classList.add("hidden");
    return;
  }

  const name = ChessEngineWrapper.getOpeningName(game.fen());
  if (name) {
    el.textContent = name;
    el.classList.remove("hidden");
  }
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

    const counts = {
    brilliant: 0,
    great: 0,
    best: 0,
    book: 0,
    excellent: 0,
    good: 0,
    inaccuracy: 0,
    mistake: 0,
    miss: 0,
    blunder: 0
  };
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
    <span class="badge b-best">Best: ${counts.best}</span>
    <span class="badge b-book">Book: ${counts.book}</span>
    <span class="badge b-excellent">Excellent: ${counts.excellent}</span>
    <span class="badge b-good">Good: ${counts.good}</span>
    <span class="badge b-inaccuracy">Inaccuracy: ${counts.inaccuracy}</span>
    <span class="badge b-mistake">Mistake: ${counts.mistake}</span>
    <span class="badge b-miss">Miss: ${counts.miss}</span>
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

const COACH_INTROS = {
  bill: "Coach Bill: Start with center pawns and get your king safe.",
  mittens: "Coach Mittens: your enemies blood will be spilt.",
  levy: "Coach Levy: Sack the rook or your queen if you want to impress me.",
  magnus: "Coach Magnus: Improve your worst piece before forcing things."
};

const COACH_MEDIA = {
  bill: {
    img: "IMG_0880.jpeg",
    win: "Nice tactics! You kept your pieces safe and brought it home.",
    loss: "You almost won—one or two slips turned it around.",
    draw: "Solid fight! Neither side blinked."
  },
  mittens: {
    img: "IMG_0879.jpeg",
    win: "Nice tactics, human.",
    loss: "You almost won... almost.",
    draw: "A draw? Acceptable. For now."
  },
  levy: {
    img: "IMG_0877.jpeg",
    win: "Nice tactics! That looked straight out of a Gotham recap.",
    loss: "don't make me use my laser eyes",
    draw: "Clean hold. No hanging rooks today."
  },
  magnus: {
    img: "IMG_0878.jpeg",
    win: "Nice tactics. Clean technique at the end.",
    loss: "You almost won. Tighten up the endgame.",
    draw: "Even game. Nothing to complain about."
  }
};


function requireLoginGate() {
  const modal = document.getElementById("profileModal");
  const authSec = document.getElementById("authSection");
  const coachSec = document.getElementById("coachSetupSection");
  const histSec = document.getElementById("historySection");
  const closeBtn = document.getElementById("closeProfileModal");
  const db = getUsersDB();

  if (!currentUser) {
    authSec.classList.remove("hidden");
    coachSec.classList.add("hidden");
    histSec.classList.add("hidden");
    closeBtn.classList.add("hidden");
    modal.classList.remove("hidden");
    statusEl.textContent = "Log in to play.";
    return true;
  }

  if (!db[currentUser]?.coach) {
    authSec.classList.add("hidden");
    coachSec.classList.remove("hidden");
    histSec.classList.add("hidden");
    closeBtn.classList.add("hidden");
    modal.classList.remove("hidden");
    statusEl.textContent = "Choose a coach to start.";
    return true;
  }

  closeBtn.classList.remove("hidden");
  return false;
}

function updateProfileUI() {
  const navUser = document.getElementById("navUsername");
  const authSec = document.getElementById("authSection");
  const coachSec = document.getElementById("coachSetupSection");
  const histSec = document.getElementById("historySection");

  if (requireLoginGate()) {
    navUser.textContent = currentUser || "Log In";
    return;
  }

  const db = getUsersDB();
  const userObj = db[currentUser] || { games: [], coach: "bill" };
  const games = userObj.games || [];

  navUser.textContent = currentUser;
  authSec.classList.add("hidden");
  coachSec.classList.add("hidden");
  histSec.classList.remove("hidden");
  document.getElementById("loggedUserDisplay").textContent = `${currentUser} · Coach ${userObj.coach}`;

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

  const isFirstTime = !db[user];
  if (isFirstTime) db[user] = { password: pass, games: [], coach: null };
  saveUsersDB(db);

  currentUser = user;
  localStorage.setItem("chess_active_user", user);
  authMsg.textContent = "";
  updateProfileUI();
  updatePlayerLabels();

  if (!isFirstTime && db[user].coach) {
    document.getElementById("profileModal").classList.add("hidden");
    updateStatus();
  }
};

document.querySelectorAll(".coach-card").forEach((btn) => {
  btn.onclick = () => {
    if (!currentUser) return;
    const db = getUsersDB();
    if (!db[currentUser]) return;
    db[currentUser].coach = btn.dataset.coach;
    saveUsersDB(db);
    updateProfileUI();
    document.getElementById("profileModal").classList.add("hidden");
    showBotQuote(COACH_INTROS[btn.dataset.coach]);
    updateStatus();
  };
});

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

document.getElementById("resignBtn").onclick = () => {
  if (gameOver || game.history().length === 0) return;

  const mode = modeSelect.value;
  if (mode === "online") {
    const loser = myOnlineColor === "w" ? "White" : "Black";
    const winner = myOnlineColor === "w" ? "Black" : "White";
    endGame(`${loser} resigned. ${winner} wins.`, winner);
  } else if (mode.startsWith("bot-")) {
    endGame("You resigned. Black wins.", "Black");
  } else {
    // Pass & Play: side whose turn it is resigns
    const loser = game.turn() === "w" ? "White" : "Black";
    const winner = game.turn() === "w" ? "Black" : "White";
    endGame(`${loser} resigned. ${winner} wins.`, winner);
  }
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
  const db = getUsersDB();
  if (!currentUser || !db[currentUser]?.coach) return;
  document.getElementById("profileModal").classList.add("hidden");
};

document.getElementById("closeEndModal").onclick = () =>
  document.getElementById("endGameModal").classList.add("hidden");
document.getElementById("endCloseBtn").onclick = () =>
  document.getElementById("endGameModal").classList.add("hidden");
document.getElementById("endNewGameBtn").onclick = () => {
  document.getElementById("endGameModal").classList.add("hidden");
  resetGame(true);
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
