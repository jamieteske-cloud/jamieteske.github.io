// ==========================================
// engine.js - Stockfish Worker, Bots & Review
// ==========================================

const ChessEngineWrapper = (() => {
  let sfWorker = null;

  // Common opening FEN prefixes (first 4 fields) for "Book" move classification
    const BOOK_FENS = {
    "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq": "King's Pawn Opening",
    "rnbqkbnr/pppppppp/8/8/8/3P4/PPP1PPPP/RNBQKBNR b KQkq": "Mieses Opening",
    "rnbqkbnr/pppppppp/8/8/3P4/8/PPP1PPPP/RNBQKBNR b KQkq": "Queen's Pawn Opening",
    "rnbqkbnr/pppppppp/8/8/2P5/8/PP1PPPPP/RNBQKBNR b KQkq": "English Opening",
    "rnbqkbnr/pppppppp/8/8/8/5N2/PPPPPPPP/RNBQKB1R b KQkq": "Reti Opening",
    "rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq": "Open Game",
    "rnbqkbnr/pp1ppppp/8/2p5/4P3/8/PPPP1PPP/RNBQKBNR w KQkq": "Sicilian Defense",
    "rnbqkbnr/pppp1ppp/4p3/8/4P3/8/PPPP1PPP/RNBQKBNR w KQkq": "French Defense",
    "rnbqkbnr/pp1ppppp/2p5/8/4P3/8/PPPP1PPP/RNBQKBNR w KQkq": "Caro-Kann Defense",
    "rnbqkbnr/pppp1ppp/8/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R b KQkq": "King's Knight Opening",
    "r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq": "King's Knight: Nc6",
    "r1bqkbnr/pppp1ppp/2n5/1B2p3/4P3/5N2/PPPP1PPP/RNBQK2R b KQkq": "Ruy Lopez",
    "r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R b KQkq": "Italian Game",
    "rnbqkbnr/ppp1pppp/8/3p4/3P4/8/PPP1PPPP/RNBQKBNR w KQkq": "Double Queen's Pawn",
    "rnbqkbnr/ppp1pppp/8/3p4/2PP4/8/PP2PPPP/RNBQKBNR b KQkq": "Queen's Gambit",
    "rnbqkb1r/pppppppp/5n2/8/3P4/8/PPP1PPPP/RNBQKBNR w KQkq": "Indian Defense",
    "rnbqkb1r/pppppppp/5n2/8/2PP4/8/PP2PPPP/RNBQKBNR b KQkq": "Indian Game",
    "rnbqkbnr/pppp1ppp/8/4p3/4PP2/8/PPPP2PP/RNBQKBNR b KQkq": "King's Gambit",
    "rnbqkbnr/pppp1ppp/8/8/4Pp2/8/PPPP2PP/RNBQKBNR w KQkq": "King's Gambit Accepted",
    "rnbqkbnr/pppp1ppp/8/8/3pP3/8/PPP2PPP/RNBQKBNR w KQkq": "Center Game",
    "rnbqkbnr/pppp1ppp/8/8/3pP3/2P5/PP3PPP/RNBQKBNR b KQkq": "Danish Gambit",
    "rnbqkb1r/pppp1ppp/5n2/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq": "Petrov's Defense",
    "rnbqkbnr/ppp2ppp/3p4/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq": "Philidor Defense",
    "r1bqkbnr/pppp1ppp/2n5/4p3/3PP3/5N2/PPP2PPP/RNBQKB1R b KQkq": "Scotch Game",
    "r1bqkb1r/pppp1ppp/2n2n2/4p3/4P3/2N2N2/PPPP1PPP/R1BQKB1R w KQkq": "Four Knights Game",
    "r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq": "Giuoco Piano",
    "r1bqk1nr/pppp1ppp/2n5/2b1p3/1PB1P3/5N2/P1PP1PPP/RNBQK2R b KQkq": "Evans Gambit",
    "r1bqkb1r/pppp1ppp/2n2n2/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq": "Two Knights Defense",
    "r1bqkb1r/pppp1ppp/2n2n2/4p1N1/2B1P3/8/PPPP1PPP/RNBQK2R b KQkq": "Fried Liver Attack",
    "r1bqkbnr/pppp1ppp/8/4p3/2BnP3/5N2/PPPP1PPP/RNBQK2R w KQkq": "Blackburne Shilling Gambit",
    "rnbqkbnr/pppp1ppp/8/4p3/2B1P3/8/PPPP1PPP/RNBQK1NR b KQkq": "Bishop's Opening",
    "rnbqkbnr/pppp1ppp/8/4p3/4P3/2N5/PPPP1PPP/R1BQKBNR b KQkq": "Vienna Game",
    "rnbqkb1r/pppp1ppp/5n2/4p3/4PP2/2N5/PPPP2PP/R1BQKBNR b KQkq": "Vienna Gambit",
    "rnbqkbnr/pppp1ppp/8/4p2Q/4P3/8/PPPP1PPP/RNB1KBNR b KQkq": "Wayward Queen Attack",
    "rnbqkbnr/ppp1pppp/8/3p4/4P3/8/PPPP1PPP/RNBQKBNR w KQkq": "Scandinavian Defense",
    "rnbqkb1r/pppppppp/5n2/8/4P3/8/PPPP1PPP/RNBQKBNR w KQkq": "Alekhine's Defense",
    "rnbqkbnr/ppp1pppp/3p4/8/4P3/8/PPPP1PPP/RNBQKBNR w KQkq": "Pirc Defense",
    "rnbqkbnr/pppppp1p/6p1/8/4P3/8/PPPP1PPP/RNBQKBNR w KQkq": "Modern Defense",
    "rnbqkb1r/1p2pppp/p2p1n2/8/3NP3/2N5/PPP2PPP/R1BQKB1R w KQkq": "Sicilian Najdorf",
    "rnbqkbnr/pp1ppppp/8/2p5/1P2P3/8/P1PP1PPP/RNBQKBNR b KQkq": "Wing Gambit",
    "rnbqkbnr/pp1ppppp/8/8/3pP3/2P5/PP3PPP/RNBQKBNR b KQkq": "Smith-Morra Gambit",
    "rnbqkbnr/ppp1pppp/8/3p4/3P1B2/8/PPP1PPPP/RN1QKBNR b KQkq": "London System",
    "rnbqkbnr/ppp1pppp/8/8/2pP4/8/PP2PPPP/RNBQKBNR w KQkq": "Queen's Gambit Accepted",
    "rnbqkbnr/ppp2ppp/4p3/3p4/2PP4/8/PP2PPPP/RNBQKBNR w KQkq": "Queen's Gambit Declined",
    "rnbqkbnr/pp2pppp/2p5/3p4/2PP4/8/PP2PPPP/RNBQKBNR w KQkq": "Slav Defense",
    "rnbqkbnr/ppp2ppp/8/3pp3/2PP4/8/PP2PPPP/RNBQKBNR w KQkq": "Albin Countergambit",
    "rnbqkbnr/pppp1ppp/8/4p3/3P4/8/PPP1PPPP/RNBQKBNR w KQkq": "Englund Gambit",
    "rnbqkbnr/ppppp1pp/8/5p2/3P4/8/PPP1PPPP/RNBQKBNR w KQkq": "Dutch Defense",
    "rnbqkb1r/pppp1ppp/5n2/4p3/2PP4/8/PP2PPPP/RNBQKBNR w KQkq": "Budapest Gambit",
    "rnbqkb1r/p2ppppp/5n2/1ppP4/2P5/8/PP2PPPP/RNBQKBNR w KQkq": "Benko Gambit",
    "rnbqk2r/ppppppbp/5np1/8/2PP4/2N5/PP2PPPP/R1BQKBNR w KQkq": "King's Indian Defense",
    "rnbqk2r/pppp1ppp/4pn2/8/1bPP4/2N5/PP2PPPP/R1BQKBNR w KQkq": "Nimzo-Indian Defense",
    "rnbqkbnr/pppppppp/8/8/5P2/8/PPPPP1PP/RNBQKBNR b KQkq": "Bird's Opening"

  };

  function getOpeningName(fen) {
         const shortFen = fen.split(" ").slice(0, 3).join(" ");
    return BOOK_FENS[shortFen] || "";
  }

  function getWorker() {
    if (sfWorker) return sfWorker;
    try {
               const url = atob("aHR0cHM6Ly9jZG5qcy5jbG91ZGZsYXJlLmNvbS9hamF4L2xpYnMvc3RvY2tmaXNoLmpzLzEwLjAuMi9zdG9ja2Zpc2guanM=");  
      const blob = new Blob([`importScripts("${url}");`], { type: "application/javascript" });
      sfWorker = new Worker(URL.createObjectURL(blob));
      sfWorker.postMessage("uci");
    } catch (err) {
      console.warn("Stockfish worker unavailable, using fallback:", err);
      sfWorker = null;
    }
    return sfWorker;
  }

  // Piece-Square Tables (from White's perspective) for positional awareness
  const PST = {
    p: [
       0,  0,  0,  0,  0,  0,  0,  0,
      50, 50, 50, 50, 50, 50, 50, 50,
      10, 10, 20, 30, 30, 20, 10, 10,
       5,  5, 10, 25, 25, 10,  5,  5,
       0,  0,  0, 20, 20,  0,  0,  0,
       5, -5,-10,  0,  0,-10, -5,  5,
       5, 10, 10,-20,-20, 10, 10,  5,
       0,  0,  0,  0,  0,  0,  0,  0
    ],
    n: [
     -50,-40,-30,-30,-30,-30,-40,-50,
     -40,-20,  0,  0,  0,  0,-20,-40,
     -30,  0, 10, 15, 15, 10,  0,-30,
     -30,  5, 15, 20, 20, 15,  5,-30,
     -30,  0, 15, 20, 20, 15,  0,-30,
     -30,  5, 10, 15, 15, 10,  5,-30,
     -40,-20,  0,  5,  5,  0,-20,-40,
     -50,-40,-30,-30,-30,-30,-40,-50
    ],
    b: [
     -20,-10,-10,-10,-10,-10,-10,-20,
     -10,  0,  0,  0,  0,  0,  0,-10,
     -10,  0,  5, 10, 10,  5,  0,-10,
     -10,  5,  5, 10, 10,  5,  5,-10,
     -10,  0, 10, 10, 10, 10,  0,-10,
     -10, 10, 10, 10, 10, 10, 10,-10,
     -10,  5,  0,  0,  0,  0,  5,-10,
     -20,-10,-10,-10,-10,-10,-10,-20
    ],
    r: [
       0,  0,  0,  0,  0,  0,  0,  0,
       5, 10, 10, 10, 10, 10, 10,  5,
      -5,  0,  0,  0,  0,  0,  0, -5,
      -5,  0,  0,  0,  0,  0,  0, -5,
      -5,  0,  0,  0,  0,  0,  0, -5,
      -5,  0,  0,  0,  0,  0,  0, -5,
      -5,  0,  0,  0,  0,  0,  0, -5,
       0,  0,  0,  5,  5,  0,  0,  0
    ],
    q: [
     -20,-10,-10, -5, -5,-10,-10,-20,
     -10,  0,  0,  0,  0,  0,  0,-10,
     -10,  0,  5,  5,  5,  5,  0,-10,
      -5,  0,  5,  5,  5,  5,  0, -5,
       0,  0,  5,  5,  5,  5,  0, -5,
     -10,  5,  5,  5,  5,  5,  0,-10,
     -10,  0,  5,  0,  0,  0,  0,-10,
     -20,-10,-10, -5, -5,-10,-10,-20
    ],
    k: [
     -30,-40,-40,-50,-50,-40,-40,-30,
     -30,-40,-40,-50,-50,-40,-40,-30,
     -30,-40,-40,-50,-50,-40,-40,-30,
     -30,-40,-40,-50,-50,-40,-40,-30,
     -20,-30,-30,-40,-40,-30,-30,-20,
     -10,-20,-20,-20,-20,-20,-20,-10,
      20, 20,  0,  0,  0,  0, 20, 20,
      20, 30, 10,  0,  0, 10, 30, 20
    ]
  };

  function evaluateBoardObj(chessObj) {
    if (chessObj.in_checkmate()) return chessObj.turn() === "w" ? -99999 : 99999;
    if (chessObj.in_draw() || chessObj.in_stalemate()) return 0;

    const values = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 20000 };
    const board = chessObj.board();
    let score = 0;

    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const sq = board[r][c];
        if (!sq) continue;
        const idx = sq.color === "w" ? r * 8 + c : (7 - r) * 8 + c;
        const val = values[sq.type] + (PST[sq.type] ? PST[sq.type][idx] : 0);
        score += sq.color === "w" ? val : -val;
      }
    }
    return score;
  }

  function fallbackEval(fen) {
    return evaluateBoardObj(new Chess(fen));
  }

  // Alpha-Beta Minimax search (looks 3-4 plies ahead, orders captures first)
  function minimax(chessObj, depth, alpha, beta, isMaximizing) {
    if (depth === 0 || chessObj.game_over()) {
      return evaluateBoardObj(chessObj);
    }

    const moves = chessObj.moves({ verbose: true });
    moves.sort((a, b) => (b.captured ? 10 : 0) - (a.captured ? 10 : 0));

    if (isMaximizing) {
      let maxEval = -999999;
      for (const m of moves) {
        chessObj.move(m);
        const ev = minimax(chessObj, depth - 1, alpha, beta, false);
        chessObj.undo();
        if (ev > maxEval) maxEval = ev;
        if (ev > alpha) alpha = ev;
        if (beta <= alpha) break;
      }
      return maxEval;
    } else {
      let minEval = 999999;
      for (const m of moves) {
        chessObj.move(m);
        const ev = minimax(chessObj, depth - 1, alpha, beta, true);
        chessObj.undo();
        if (ev < minEval) minEval = ev;
        if (ev < beta) beta = ev;
        if (beta <= alpha) break;
      }
      return minEval;
    }
  }

  function fallbackBestMove(fen, level) {
    const tempGame = new Chess(fen);
    const moves = tempGame.moves({ verbose: true });
    if (!moves.length) return null;

    if (level === "bot-bill" && Math.random() < 0.70) {
      return moves[Math.floor(Math.random() * moves.length)];
    }
    if (level === "bot-jamie" && Math.random() < 0.30) {
      return moves[Math.floor(Math.random() * moves.length)];
    }

    // Order captures/checks first for fast alpha-beta pruning
    moves.sort((a, b) => (b.captured ? 10 : 0) - (a.captured ? 10 : 0));

    const searchDepth = level === "bot-fischer" ? 3 : level === "bot-magnus" ? 2 : 1;
    const noise = level === "bot-bill" ? 320 : level === "bot-jamie" ? 150 : 0;
    const isWhite = tempGame.turn() === "w";
    let bestMove = moves[0];
    let bestScore = isWhite ? -999999 : 999999;

    for (const m of moves) {
      tempGame.move(m);
      let sc = minimax(tempGame, searchDepth - 1, -999999, 999999, !isWhite);
      if (noise > 0) sc += (Math.random() * noise * 2 - noise);
      tempGame.undo();

      if ((isWhite && sc > bestScore) || (!isWhite && sc < bestScore)) {
        bestScore = sc;
        bestMove = m;
      }
    }
    return bestMove;
  }

  // Ask Stockfish for a bot move across all 5 named bots
  function getBotMove(fen, difficulty) {
    return new Promise((resolve) => {
      const tempGame = new Chess(fen);
      const legalMoves = tempGame.moves({ verbose: true });
      if (!legalMoves.length) return resolve(null);

      if (difficulty === "bot-bill" && Math.random() < 0.65) {
        return resolve(legalMoves[Math.floor(Math.random() * legalMoves.length)]);
      }
      if (difficulty === "bot-jamie" && Math.random() < 0.30) {
        return resolve(legalMoves[Math.floor(Math.random() * legalMoves.length)]);
      }

      const worker = getWorker();
      if (!worker) return resolve(fallbackBestMove(fen, difficulty));

      const config = {
        "bot-bill":    { skill: 0,  movetime: 80 },
        "bot-jamie":   { skill: 3,  movetime: 150 },
        "bot-levy":    { skill: 15, movetime: 600 },
        "bot-magnus":  { skill: 20, movetime: 1200 },
        "bot-fischer": { skill: 20, movetime: 2200 }
      }[difficulty] || { skill: 3, movetime: 150 };

      let finished = false;
      const timer = setTimeout(() => {
        if (!finished) {
          finished = true;
          resolve(fallbackBestMove(fen, difficulty));
        }
      }, config.movetime + 1200);

      worker.onmessage = (e) => {
        const line = String(e.data);
        if (line.startsWith("bestmove") && !finished) {
          finished = true;
          clearTimeout(timer);
          const parts = line.split(" ");
          const uci = parts[1];
          if (!uci || uci === "(none)") return resolve(null);
          resolve({
            from: uci.slice(0, 2),
            to: uci.slice(2, 4),
            promotion: uci.length > 4 ? uci[4] : "q"
          });
        }
      };

      worker.postMessage(`setoption name Skill Level value ${config.skill}`);
      worker.postMessage(`position fen ${fen}`);
      worker.postMessage(`go movetime ${config.movetime}`);
    });
  }


 
  // Evaluate a single FEN from the side-to-move's perspective (in centipawns)
  function evaluatePosition(fen, isFirst) {
    return new Promise((resolve) => {
      const worker = getWorker();
      const turn = fen.split(" ")[1];
      const sign = turn === "w" ? 1 : -1;

      if (!worker) return resolve(fallbackEval(fen) * sign);

      let finished = false;
      let latestCp = null;

      const timer = setTimeout(() => {
        if (!finished) {
          finished = true;
          resolve(latestCp !== null ? latestCp : fallbackEval(fen) * sign);
        }
      }, isFirst ? 3000 : 1100);

      worker.onmessage = (e) => {
        const line = String(e.data);
        if (line.includes("score cp ")) {
          const match = line.match(/score cp (-?\d+)/);
          if (match) latestCp = parseInt(match[1], 10);
        } else if (line.includes("score mate ")) {
          const match = line.match(/score mate (-?\d+)/);
          if (match) {
            const mateIn = parseInt(match[1], 10);
            latestCp = mateIn === 0 ? -10000 : mateIn > 0 ? 10000 : -10000;
          }
        } else if (line.startsWith("bestmove") && !finished) {
          finished = true;
          clearTimeout(timer);
          resolve(latestCp !== null ? latestCp : fallbackEval(fen) * sign);
        }
      };

      worker.postMessage("setoption name Skill Level value 20");
      worker.postMessage(`position fen ${fen}`);
      worker.postMessage("go depth 10");
    });
  }

  // Classify a move into Brilliant, Great, Book, Good, Mistake, or Blunder
  function classifyMove(moveIndex, fenAfter, cpLoss, prevScoreMover, newScoreMover, moveObj) {
        const shortFen = fenAfter.split(" ").slice(0, 3).join(" ");
    if (moveIndex < 8 && (Boolean(BOOK_FENS[shortFen]) || (moveIndex < 4 && cpLoss <= 45))) {
      return { label: "Book", cls: "b-book", key: "book" };
    }

    const swing = newScoreMover - prevScoreMover;
    const isMajorOrMinor = ["q", "r", "b", "n"].includes(moveObj.piece);
    const isPieceSacrifice = !moveObj.captured && isMajorOrMinor && !moveObj.san.includes("#");

    // Brilliant: sound sacrifice (minimal centipawn loss + positive/maintained advantage)
    if (cpLoss <= 25 && isPieceSacrifice && newScoreMover >= 80 && swing >= 120) {
      return { label: "Brilliant !!", cls: "b-brilliant", key: "brilliant" };
    }

    // Great move: only strong move / big positive swing / checkmate
    if (moveObj.san.includes("#") || (cpLoss <= 25 && swing >= 140)) {
      return { label: "Great !", cls: "b-great", key: "great" };
    }

    if (cpLoss <= 95) {
      return { label: "Good", cls: "b-good", key: "good" };
    }
    if (cpLoss <= 240) {
      return { label: "Mistake ?", cls: "b-mistake", key: "mistake" };
    }
    return { label: "Blunder ??", cls: "b-blunder", key: "blunder" };
  }

  return {
    getBotMove,
    evaluatePosition,
    classifyMove,
    getOpeningName
  };
})();
