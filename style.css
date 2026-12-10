:root {
  --bg-main: #302e2b;
  --bg-sidebar: #262421;
  --bg-panel: #262421;
  --bg-card: #211f1c;
  --bg-input: #3c3a37;
  --border-subtle: #3d3b38;
  --text-main: #ffffff;
  --text-muted: #9e9c99;
  --green-primary: #81b64c;
  --green-hover: #95cc5c;
  --board-light: #ebecd0;
  --board-dark: #779556;
}

* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
}

body {
  background-color: var(--bg-main);
  color: var(--text-main);
  height: 100vh;
  overflow: hidden;
}

.app-container {
  display: flex;
  height: 100vh;
  width: 100vw;
}

/* Left Sidebar */
.sidebar {
  width: 72px;
  background-color: var(--bg-sidebar);
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 14px 0;
  gap: 10px;
  border-right: 1px solid var(--border-subtle);
}

.logo {
  font-size: 30px;
  color: var(--green-primary);
  margin-bottom: 10px;
  user-select: none;
}

.nav-item {
  width: 58px;
  padding: 10px 4px;
  background: transparent;
  border: none;
  border-radius: 8px;
  color: var(--text-muted);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  cursor: pointer;
  transition: background 0.15s, color 0.15s;
}

.nav-item span {
  font-size: 18px;
}

.nav-item small {
  font-size: 11px;
  font-weight: 600;
  max-width: 54px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.nav-item:hover,
.nav-item.active {
  background-color: var(--bg-input);
  color: var(--text-main);
}

/* Center Board Area */
.board-section {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 12px 24px;
  gap: 10px;
}

.player-bar {
  width: 100%;
  max-width: min(74vh, 620px);
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.player-info {
  display: flex;
  align-items: center;
  gap: 10px;
}

.avatar {
  width: 34px;
  height: 34px;
  border-radius: 6px;
  background-color: var(--bg-input);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
}

.player-name {
  font-weight: 700;
  font-size: 15px;
}

.clock {
  background-color: var(--bg-card);
  color: var(--text-muted);
  font-family: "Courier New", Courier, monospace;
  font-size: 20px;
  font-weight: 700;
  padding: 6px 14px;
  border-radius: 6px;
  min-width: 88px;
  text-align: center;
}

.clock.active-clock {
  background-color: #ffffff;
  color: #1a1917;
}

.chess-board {
  width: 100%;
  max-width: min(74vh, 620px);
  aspect-ratio: 1 / 1;
  border-radius: 4px;
  overflow: hidden;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.45);
}

/* Chessboard.js Square Colors */
.white-1e1d7 {
  background-color: var(--board-light) !important;
  color: var(--board-dark) !important;
}

.black-3c85d {
  background-color: var(--board-dark) !important;
  color: var(--board-light) !important;
}

.highlight-sq {
  box-shadow: inset 0 0 0 4px rgba(255, 255, 51, 0.75);
}

/* Right Panel */
.right-panel {
  width: 360px;
  background-color: var(--bg-panel);
  border-left: 1px solid var(--border-subtle);
  display: flex;
  flex-direction: column;
}

.panel-header {
  padding: 16px 18px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1px solid var(--border-subtle);
}

.panel-header h2 {
  font-size: 17px;
  font-weight: 700;
}

.domain-tag {
  font-size: 12px;
  color: var(--text-muted);
}

.status-banner {
  background-color: var(--bg-input);
  padding: 10px 18px;
  font-size: 14px;
  font-weight: 600;
  color: #d4d2cf;
  border-bottom: 1px solid var(--border-subtle);
}

.move-list-container {
  flex: 1;
  overflow-y: auto;
  padding: 10px 14px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.move-row {
  display: grid;
  grid-template-columns: 38px 1fr 1fr;
  align-items: center;
  padding: 5px 8px;
  border-radius: 4px;
  font-size: 14px;
}

.move-row:nth-child(even) {
  background-color: rgba(255, 255, 255, 0.03);
}

.move-num {
  color: var(--text-muted);
  font-weight: 600;
}

.move-cell {
  display: flex;
  align-items: center;
  gap: 6px;
  font-weight: 600;
}

/* Classification Badges */
.badge {
  font-size: 11px;
  font-weight: 700;
  padding: 2px 6px;
  border-radius: 4px;
  color: #fff;
}

.b-brilliant { background-color: #1baca6; }
.b-great     { background-color: #5c8bb0; }
.b-book      { background-color: #a88865; }
.b-good      { background-color: #81b64c; }
.b-mistake   { background-color: #e58f2a; }
.b-blunder   { background-color: #ca3431; }

/* Review Summary Box */
.review-summary {
  background-color: var(--bg-card);
  padding: 10px 14px;
  border-top: 1px solid var(--border-subtle);
  font-size: 12px;
}

.review-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 6px;
}

.review-counts {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

/* Bottom Controls */
.controls-area {
  padding: 14px;
  background-color: var(--bg-card);
  border-top: 1px solid var(--border-subtle);
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.select-row,
.action-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}

select,
.text-input,
.join-row input {
  background-color: var(--bg-input);
  color: var(--text-main);
  border: 1px solid var(--border-subtle);
  border-radius: 6px;
  padding: 10px;
  font-size: 13px;
  font-weight: 600;
  outline: none;
}

.btn-secondary {
  background-color: var(--bg-input);
  color: var(--text-main);
  border: none;
  border-radius: 6px;
  padding: 10px 12px;
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
}

.btn-secondary:hover {
  background-color: #4b4844;
}

.btn-primary {
  background-color: var(--green-primary);
  color: #ffffff;
  border: none;
  border-radius: 8px;
  padding: 13px;
  font-size: 16px;
  font-weight: 800;
  cursor: pointer;
  box-shadow: 0 4px 0 #537a30;
}

.btn-primary:hover {
  background-color: var(--green-hover);
}

.full-width {
  width: 100%;
}

.hidden {
  display: none !important;
}

/* Modals */
.modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.72);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 999;
}

.modal-card {
  background-color: var(--bg-panel);
  border: 1px solid var(--border-subtle);
  border-radius: 10px;
  padding: 20px;
  width: 92%;
  max-width: 400px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.wide-modal {
  max-width: 500px;
}

.modal-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.close-btn {
  background: none;
  border: none;
  color: var(--text-muted);
  font-size: 18px;
  cursor: pointer;
}

.modal-sub {
  font-size: 13px;
  color: var(--text-muted);
}

.code-box {
  margin-top: 10px;
  padding: 12px;
  background: var(--bg-card);
  border-radius: 6px;
  text-align: center;
}

.code-box strong {
  display: block;
  font-size: 26px;
  letter-spacing: 4px;
  color: var(--green-primary);
  margin-top: 4px;
}

.divider {
  text-align: center;
  font-size: 12px;
  color: var(--text-muted);
}

.join-row {
  display: flex;
  gap: 8px;
}

.join-row input {
  flex: 1;
  text-align: center;
  letter-spacing: 3px;
  font-size: 16px;
}

.online-status {
  font-size: 13px;
  color: #b5b3b0;
  text-align: center;
}

.profile-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: var(--bg-card);
  padding: 10px 12px;
  border-radius: 6px;
}

.saved-games-list {
  max-height: 240px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.saved-game-item {
  background: var(--bg-input);
  padding: 10px;
  border-radius: 6px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  cursor: pointer;
  font-size: 13px;
}

.saved-game-item:hover {
  background: #4b4844;
}

.promo-choices {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 8px;
}

.promo-choices button {
  font-size: 36px;
  padding: 12px;
  background: var(--bg-input);
  border: none;
  border-radius: 8px;
  color: white;
  cursor: pointer;
}

@media (max-width: 860px) {
  body { overflow-y: auto; height: auto; }
  .app-container { flex-direction: column; height: auto; }
  .sidebar { width: 100%; flex-direction: row; justify-content: space-around; }
  .right-panel { width: 100%; }
}
