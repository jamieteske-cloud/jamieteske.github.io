// ==========================================
// engine.js - Stockfish Worker, Bots & Review
// ==========================================

const ChessEngineWrapper = (() => {
  let sfWorker = null;

  // Common opening FEN prefixes (first 4 fields) for "Book" move classification
  const BOOK_FENS = new Set([
    "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq",
    "rnbqkbnr/pppppppp/8/8/3P4/8/PPP1PPPP/RNBQKBNR b KQkq",
    "rnbqkbnr/pppppppp/8/8/2P5/8/PP1PPPPP/RNBQKBNR b KQkq",
    "rnbqkbnr/pppppppp/8/8/8/5N2/PPPPPPPP/RNBQKB1R b KQkq",
    "rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq",
    "rnbqkbnr/pp1ppppp/8/2p5/4P3/8/PPPP1PPP/RNBQKBNR w KQkq",
    "rnbqkbnr/pppp1ppp/4p3/8/4P3/8/PPPP1PPP/RNBQKBNR w KQkq",
    "rnbqkbnr/pp1ppppp/2p5/8/4P3/8/PPPP1PPP/RNBQKBNR w KQkq",
    "rnbqkbnr/pppp1ppp/8/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R b KQkq",
    "r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq",
    "r1bqkbnr/pppp1ppp/2n5/1B2p3/4P3/5N2/PPPP1PPP/RNBQK2R b KQkq",
    "r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R b KQkq",
    "rnbqkbnr/ppp1pppp/8/3p4/3P4/8/PPP1PPPP/RNBQKBNR w KQkq",
    "rnbqkbnr/ppp1pppp/8/3p4/2PP4/8/PP2PPPP/RNBQKBNR b KQkq",
    "rnbqkb1r/pppppppp/5n2/8/3P4/8/PPP1PPPP/RNBQKBNR w KQkq",
    "rnbqkb1r/pppppppp/5n2/8/2PP4/8/PP2PPPP/RNBQKBNR b KQkq"
  ]);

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

  // Material + center control fallback evaluation (centipawns from White's perspective)
  function fallbackEval(fen) {
    const values = { P: 100, N: 320, B: 330, R: 500, Q: 900, K: 0, p: -100, n: -320, b: -330, r: -500, q: -900, k: 0 };
    const boardPart = fen.split(" ")[0];
    const rows = boardPart.split("/");
    let score = 0;

    for (let r = 0; r < 8; r++) {
      let c = 0;
      for (const ch of rows[r]) {
        if (ch >= "1" && ch <= "8") {
          c += parseInt(ch, 10);
        } else {
          score += values[ch] || 0;
          if ((r === 3 || r === 4) && (c === 3 || c === 4)) {
            score += ch >= "A" && ch <= "Z" ? 25 : -25;
          }
          c++;
        }
      }
    }
    return score;
  }

    // Fallback smart move picker if Stockfish CDN is blocked by firewall
  function fallbackBestMove(fen, level) {
    const tempGame = new Chess(fen);
    const moves = tempGame.moves({ verbose: true });
    if (!moves.length) return null;

    // Bill plays completely random moves 75% of the time
    if (level === "bot-bill" && Math.random() < 0.75) {
      return moves[Math.floor(Math.random() * moves.length)];
    }

    // Jamie makes a random move 35% of the time and adds high evaluation noise
    if (level === "bot-jamie" && Math.random() < 0.35) {
      return moves[Math.floor(Math.random() * moves.length)];
    }

    const noise = level === "bot-bill" ? 350 : level === "bot-jamie" ? 160 : 12;
    const isWhite = tempGame.turn() === "w";
    let bestMove = moves[0];
    let bestScore = isWhite ? -999999 : 999999;

    for (const m of moves) {
      tempGame.move(m);
      let sc = fallbackEval(tempGame.fen()) + (Math.random() * noise * 2 - noise);
      tempGame.undo();

      if ((isWhite && sc > bestScore) || (!isWhite && sc < bestScore)) {
        bestScore = sc;
        bestMove = m;
      }
    }
    return bestMove;
  }

  // Ask Stockfish for a bot move across all 4 named bots
  function getBotMove(fen, difficulty) {
    return new Promise((resolve) => {
      // Nerf Bill (65% random move) and Jamie (30% casual blunder)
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
        "bot-bill":    { skill: 0,  depth: 1 },
        "bot-jamie":   { skill: 3,  depth: 3 },
        "bot-levy":    { skill: 15, depth: 10 },
        "bot-magnus":  { skill: 20, depth: 15 },
        "bot-fischer": { skill: 20, depth: 20 }
      }[difficulty] || { skill: 3, depth: 3 };

      let finished = false;
      const timer = setTimeout(() => {
        if (!finished) {
          finished = true;
          resolve(fallbackBestMove(fen, difficulty));
        }
      }, difficulty === "bot-fischer" ? 5500 : difficulty === "bot-magnus" ? 4000 : 2500);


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
      worker.postMessage(`go depth ${config.depth}`);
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
    const shortFen = fenAfter.split(" ").slice(0, 4).join(" ");
    if (moveIndex < 8 && (BOOK_FENS.has(shortFen) || (moveIndex < 4 && cpLoss <= 45))) {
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
    classifyMove
  };
})();
