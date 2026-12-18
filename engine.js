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
    "rnbqkbnr/pppppppp/8/8/5P2/8/PPPPP1PP/RNBQKBNR b KQkq": "Bird's Opening",
    "rnbqkbnr/pppppppp/8/8/6P1/8/PPPPPP1P/RNBQKBNR b KQkq": "Grob's Attack",
    "rnbqkbnr/pppppppp/8/8/1P6/8/P1PPPPPP/RNBQKBNR b KQkq": "Polish Opening",
    "rnbqkbnr/pppppppp/8/8/8/1P6/P1PPPPPP/RNBQKBNR b KQkq": "Nimzo-Larsen Attack",
    "rnbqkbnr/pppppppp/8/8/8/4P3/PPPP1PPP/RNBQKBNR b KQkq": "Van't Kruijs Opening",
    "rnbqkbnr/pppppppp/8/8/8/2P5/PP1PPPPP/RNBQKBNR b KQkq": "Saragossa Opening",
    "rnbqkbnr/pppppppp/8/8/8/6P1/PPPPPP1P/RNBQKBNR b KQkq": "Benko's Opening",
    "rnbqkbnr/pppppppp/8/8/8/2N5/PPPPPPPP/R1BQKBNR b KQkq": "Dunst Opening",
    "rnbqkbnr/pppppppp/8/8/P7/8/1PPPPPPP/RNBQKBNR b KQkq": "Ware Opening",
    "rnbqkbnr/pppppppp/8/8/8/P7/1PPPPPPP/RNBQKBNR b KQkq": "Anderssen's Opening",
    "rnbqkbnr/pppppppp/8/8/7P/8/PPPPPPP1/RNBQKBNR b KQkq": "Desprez Opening",
    "rnbqkbnr/pppppppp/8/8/8/7P/PPPPPPP1/RNBQKBNR b KQkq": "Clemenz Opening",
    "rnbqkbnr/pppppppp/8/8/8/5P2/PPPPP1PP/RNBQKBNR b KQkq": "Barnes Opening",
    "rnbqkbnr/pppppppp/8/8/8/N7/PPPPPPPP/R1BQKBNR b KQkq": "Sodium Attack",
    "rnbqkbnr/pppppppp/8/8/8/7N/PPPPPPPP/RNBQKB1R b KQkq": "Amar Opening",
    "r1bqkb1r/pppp1ppp/2n2n2/4N3/4P3/8/PPPP1PPP/RNBQKB1R w KQkq": "Stafford Gambit",
    "r1bqkb1r/pppp1ppp/2n2n2/4N3/4P3/2N5/PPPP1PPP/R1BQKB1R b KQkq": "Halloween Gambit",
    "r1bqk1nr/pppp1Bpp/2n5/2b1p3/4P3/5N2/PPPP1PPP/RNBQK2R b KQkq": "Jerome Gambit",
    "r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/2P2N2/PP1P1PPP/RNBQK2R b KQkq": "Giuoco Piano: c3",
    "r1bqkb1r/pppp1ppp/2n2n2/4p3/2BPP3/5N2/PPP2PPP/RNBQK2R b KQkq": "Two Knights: Modern",
    "r1bqkbnr/1ppp1ppp/p1n5/1B2p3/4P3/5N2/PPPP1PPP/RNBQK2R w KQkq": "Ruy Lopez: Morphy Defense",
    "r1bqkb1r/pppp1ppp/2n2n2/1B2p3/4P3/5N2/PPPP1PPP/RNBQK2R w KQkq": "Ruy Lopez: Berlin Defense",
    "r1bqkbnr/pppp2pp/2n5/1B2pp2/4P3/5N2/PPPP1PPP/RNBQK2R w KQkq": "Ruy Lopez: Schliemann Defense",
    "rnbqkbnr/ppp2ppp/8/3pp3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq": "Elephant Gambit",
    "rnbqkbnr/pppp2pp/8/4pp2/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq": "Latvian Gambit",
    "rnbqkbnr/pppp1ppp/8/8/3pP3/5N2/PPP2PPP/RNBQKB1R b KQkq": "Scotch Gambit",
    "rnbqk1nr/pppp1ppp/8/2b1p3/4PP2/8/PPPP2PP/RNBQKBNR w KQkq": "King's Gambit Declined: Classical",
    "rnbqkbnr/ppp2ppp/8/3pp3/4PP2/8/PPPP2PP/RNBQKBNR w KQkq": "Falkbeer Countergambit",
    "rnbqkb1r/pp2pp1p/3p1np1/8/3NP3/2N5/PPP2PPP/R1BQKB1R w KQkq": "Sicilian Dragon",
    "r1bqkbnr/pp1p1ppp/2n5/4p3/3NP3/8/PPP2PPP/RNBQKB1R w KQkq": "Sicilian Sveshnikov",
    "rnbqkbnr/pp1ppppp/8/2p5/4P3/2P5/PP1P1PPP/RNBQKBNR b KQkq": "Sicilian Alapin",
    "rnbqkbnr/pp1ppppp/8/2p5/4P3/2N5/PPPP1PPP/R1BQKBNR b KQkq": "Closed Sicilian",
    "rnbqkbnr/pp2pppp/2p5/3pP3/3P4/8/PPP2PPP/RNBQKBNR b KQkq": "Caro-Kann Advance",
    "rnbqkbnr/pp2pppp/2p5/8/3PN3/8/PPP2PPP/R1BQKBNR b KQkq": "Caro-Kann Classical",
    "rnbqkbnr/ppp2ppp/4p3/3pP3/3P4/8/PPP2PPP/RNBQKBNR b KQkq": "French Advance",
    "rnbqk1nr/ppp2ppp/4p3/3p4/1b1PP3/2N5/PPP2PPP/R1BQKBNR w KQkq": "French Winawer",
    "rnbqkbnr/ppp2ppp/4p3/3p4/3PP3/8/PPPN1PPP/R1BQKBNR b KQkq": "French Tarrasch",
    "rnb1kbnr/ppp1pppp/8/3q4/8/8/PPPP1PPP/RNBQKBNR w KQkq": "Scandinavian: Qxd5",
    "rnbqkb1r/ppp1pppp/5n2/3P4/8/8/PPPP1PPP/RNBQKBNR w KQkq": "Scandinavian: Modern",
    "rnbqkb1r/ppp1pp1p/5np1/3p4/2PP4/2N5/PP2PPPP/R1BQKBNR w KQkq": "Grünfeld Defense",
    "rnbqkb1r/p1pp1ppp/1p2pn2/8/2PP4/5N2/PP2PPPP/RNBQKB1R w KQkq": "Queen's Indian Defense",
    "rnbqk2r/pppp1ppp/4pn2/8/1bPP4/5N2/PP2PPPP/RNBQKB1R w KQkq": "Bogo-Indian Defense",
    "rnbqkb1r/pppp1ppp/4pn2/8/2PP4/6P1/PP2PP1P/RNBQKBNR b KQkq": "Catalan Opening",
    "rnbqkb1r/pp1p1ppp/4pn2/2pP4/2P5/8/PP2PPPP/RNBQKBNR w KQkq": "Modern Benoni",
    "rnbqkb1r/pppp1ppp/4pn2/8/3P1B2/5N2/PPP1PPPP/RN1QKB1R b KQkq": "London System: Nf6",
    "rnbqkb1r/ppp1pppp/5n2/3p2B1/3P4/2N5/PPP1PPPP/R2QKBNR b KQkq": "Richter-Veresov Attack",
    "rnbqkbnr/ppp1pppp/8/3p4/3PP3/8/PPP2PPP/RNBQKBNR b KQkq": "Blackmar-Diemer Gambit",
    "rnbqkbnr/ppppp1pp/8/5p2/3PP3/8/PPP2PPP/RNBQKBNR b KQkq": "Staunton Gambit",
    "r1bqkbnr/pppppppp/2n5/8/4P3/8/PPPP1PPP/RNBQKBNR w KQkq": "Nimzowitsch Defense",
    "rnbqkbnr/p1pppppp/1p6/8/4P3/8/PPPP1PPP/RNBQKBNR w KQkq": "Owen's Defense",
    "rnbqkbnr/pppppp1p/6p1/8/4P3/8/PPPP1PPP/RNBQKBNR w KQkq": "Modern Defense",
    "rnbqkbnr/1ppppppp/p7/8/4P3/8/PPPP1PPP/RNBQKBNR w KQkq": "St. George Defense",
    "rnbqkbnr/ppppp1pp/8/5p2/4P3/8/PPPP1PPP/RNBQKBNR w KQkq": "Fred Defense",
    "rnbqkb1r/pppppppp/7n/8/4P3/8/PPPP1PPP/RNBQKBNR w KQkq": "Adams Defense",
    "r1bqkbnr/pppppppp/n7/8/4P3/8/PPPP1PPP/RNBQKBNR w KQkq": "Lemming Defense",
    "rnbqkbnr/pppp1ppp/4p3/8/3P4/8/PPP1PPPP/RNBQKBNR w KQkq": "Horwitz Defense",
    "rnbqkbnr/pp1ppppp/8/2p5/3P4/8/PPP1PPPP/RNBQKBNR w KQkq": "Old Benoni",
    "r1bqkbnr/pppppppp/2n5/8/3P4/8/PPP1PPPP/RNBQKBNR w KQkq": "Chigorin-style 1...Nc6",
    "rnbqkbnr/p1pppppp/1p6/8/3P4/8/PPP1PPPP/RNBQKBNR w KQkq": "English Defense",
    "rnbqkbnr/pppppp1p/6p1/8/3P4/8/PPP1PPPP/RNBQKBNR w KQkq": "Modern Defense vs d4",
    "rnbqkbnr/pp1ppppp/2p5/8/3P4/8/PPP1PPPP/RNBQKBNR w KQkq": "Caro-Kann vs d4",
    "rnbqkbnr/ppp1pppp/3p4/8/3P4/8/PPP1PPPP/RNBQKBNR w KQkq": "Wade / Pirc vs d4",
    "rnbqkbnr/p1pppppp/8/1p6/3P4/8/PPP1PPPP/RNBQKBNR w KQkq": "Polish Defense",
    "rnbqkbnr/pppp1ppp/8/4p3/2P5/8/PP1PPPPP/RNBQKBNR w KQkq": "Reversed Sicilian",
    "rnbqkbnr/pp1ppppp/8/2p5/2P5/8/PP1PPPPP/RNBQKBNR w KQkq": "Symmetrical English",
    "rnbqkb1r/pppppppp/5n2/8/2P5/8/PP1PPPPP/RNBQKBNR w KQkq": "Anglo-Indian Defense",
    "rnbqkbnr/pppp1ppp/4p3/8/2P5/8/PP1PPPPP/RNBQKBNR w KQkq": "English: 1...e6",
    "rnbqkbnr/pp1ppppp/2p5/8/2P5/8/PP1PPPPP/RNBQKBNR w KQkq": "English: 1...c6",
    "rnbqkbnr/ppppp1pp/8/5p2/2P5/8/PP1PPPPP/RNBQKBNR w KQkq": "Anglo-Dutch Defense",
    "rnbqkbnr/pppppp1p/6p1/8/2P5/8/PP1PPPPP/RNBQKBNR w KQkq": "English: 1...g6",
    "rnbqkbnr/ppp1pppp/8/3p4/8/5N2/PPPPPPPP/RNBQKB1R w KQkq": "Reti: 1...d5",
    "rnbqkb1r/pppppppp/5n2/8/8/5N2/PPPPPPPP/RNBQKB1R w KQkq": "Reti: 1...Nf6",
    "rnbqkbnr/pp1ppppp/8/2p5/8/5N2/PPPPPPPP/RNBQKB1R w KQkq": "Reti: 1...c5",
    "rnbqkbnr/ppppp1pp/8/5p2/8/5N2/PPPPPPPP/RNBQKB1R w KQkq": "Reti: 1...f5",
    "rnbqkbnr/pppp1ppp/4p3/8/8/5N2/PPPPPPPP/RNBQKB1R w KQkq": "Reti: 1...e6",
    "rnbqkbnr/pppppp1p/6p1/8/8/5N2/PPPPPPPP/RNBQKB1R w KQkq": "Reti: 1...g6"
 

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

      const quickMaterial = () => {
        const temp = new Chess(fen);
        if (temp.in_checkmate()) return -10000;
        if (temp.in_draw() || temp.in_stalemate()) return 0;
        const vals = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };
        let sum = 0;
        temp.board().flat().forEach((sq) => {
          if (sq) sum += sq.color === "w" ? vals[sq.type] : -vals[sq.type];
        });
        return sum * sign;
      };

      if (!worker) return resolve(quickMaterial());

      let finished = false;
      let latestCp = null;

      const timer = setTimeout(() => {
        if (!finished) {
          finished = true;
          resolve(latestCp !== null ? latestCp : quickMaterial());
        }
      }, isFirst ? 2500 : 900);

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
          resolve(latestCp !== null ? latestCp : quickMaterial());
        }
      };

      worker.postMessage("setoption name Skill Level value 20");
      worker.postMessage(`position fen ${fen}`);
      worker.postMessage("go movetime 350");
    });
  }

  // Convert centipawns into win % (0-100) like Chess.com so +34 doesn't break math
  function cpToWinPct(cp) {
    const clamped = Math.max(-1500, Math.min(1500, cp));
    return 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * clamped)) - 1);
  }

  // Classify a move into all 9 Chess.com tiers using Win% change
  function classifyMove(moveIndex, fenAfter, cpLoss, prevScoreMover, newScoreMover, moveObj) {
    const shortFen = fenAfter.split(" ").slice(0, 3).join(" ");
    if (moveIndex < 10 && Boolean(BOOK_FENS[shortFen])) {
      return { label: "Book", cls: "b-book", key: "book" };
    }

    const winBefore = cpToWinPct(prevScoreMover);
    const winAfter = cpToWinPct(newScoreMover);
    const winDrop = Math.max(0, winBefore - winAfter);
    const winGain = winAfter - winBefore;

    const isMajorOrMinor = ["q", "r", "b", "n"].includes(moveObj.piece);
    const isPieceSacrifice = !moveObj.captured && isMajorOrMinor && !moveObj.san.includes("#");

    // 1. Brilliant (!!) - sound piece sacrifice that gains/keeps a strong advantage
    if (winDrop <= 2 && isPieceSacrifice && winAfter >= 60 && winGain >= 8) {
      return { label: "Brilliant !!", cls: "b-brilliant", key: "brilliant" };
    }

    // 2. Great (!) - checkmate or swings a tight game sharply in your favor
    if (moveObj.san.includes("#") || (winDrop <= 2 && winGain >= 10)) {
      return { label: "Great !", cls: "b-great", key: "great" };
    }

    // 3. Best (★) - engine top choice (virtually zero win% drop)
    if (winDrop <= 1.2) {
      return { label: "Best ★", cls: "b-best", key: "best" };
    }

    // 4. Excellent - very strong move, tiny loss
    if (winDrop <= 3.5) {
      return { label: "Excellent", cls: "b-excellent", key: "excellent" };
    }

    // 5. Good - solid playable move
    if (winDrop <= 7.5) {
      return { label: "Good", cls: "b-good", key: "good" };
    }

    // 6. Inaccuracy (?!) - slight slip
    if (winDrop <= 13) {
      return { label: "Inaccuracy ?!", cls: "b-inaccuracy", key: "inaccuracy" };
    }

    // 7. Miss - failed to punish an opponent's mistake/blunder while still ahead
    if (winBefore >= 68 && winAfter >= 52 && winDrop <= 22) {
      return { label: "Miss", cls: "b-miss", key: "miss" };
    }

    // 8. Mistake (?) - clear error
    if (winDrop <= 22) {
      return { label: "Mistake ?", cls: "b-mistake", key: "mistake" };
    }

    // 9. Blunder (??) - game-changing drop
    return { label: "Blunder ??", cls: "b-blunder", key: "blunder" };
  }

  return {
    getBotMove,
    evaluatePosition,
    classifyMove,
    getOpeningName
  };
})();
