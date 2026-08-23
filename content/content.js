(function () {
  'use strict';

  if (window.__FantaCheckLoaded) return;
  window.__FantaCheckLoaded = true;

  let widgetEl = null;
  let playersData = [];
  let selectedRMs = new Set(['ALL']);
  let currentStatusFilter = 'ALL';
  let searchQuery = '';
  let isMinimized = false;
  let isVisible = true;
  let myTabId = null;

  const STANDARD_RM_ROLES = ['Por', 'Dd', 'Ds', 'Dc', 'E', 'M', 'C', 'T', 'W', 'A', 'Pc'];

  let settings = {
    fontSize: 'medium',
    theme: 'dark',
    height: 380,
    width: 300,
    budget: 500,
    enableBudget: false
  };

  // ─── Iniezione CSS Dinamico nel Documento ─────────────────────────────────
  const STYLE_ID = '__fanta_auction_styles__';
  if (!document.getElementById(STYLE_ID)) {
    const styleEl = document.createElement('style');
    styleEl.id = STYLE_ID;
    styleEl.textContent = `
      /* ─── TEMI VISIVI ───────────────────────────────────────── */
      #fanta-auction-root.fa-theme-dark {
        --fa-bg: rgba(15, 23, 42, 0.97);
        --fa-header-bg: linear-gradient(135deg, #1E293B 0%, #0F172A 100%);
        --fa-border: rgba(71, 85, 105, 0.8);
        --fa-text: #F8FAFC;
        --fa-text-muted: #94A3B8;
        --fa-card-bg: rgba(30, 41, 59, 0.9);
        --fa-card-hover: rgba(51, 65, 85, 0.95);
        --fa-input-bg: #1E293B;
        --fa-accent: #10B981;
      }

      #fanta-auction-root.fa-theme-light {
        --fa-bg: rgba(255, 255, 255, 0.98);
        --fa-header-bg: linear-gradient(135deg, #F1F5F9 0%, #E2E8F0 100%);
        --fa-border: #CBD5E1;
        --fa-text: #0F172A;
        --fa-text-muted: #64748B;
        --fa-card-bg: #F1F5F9;
        --fa-card-hover: #E2E8F0;
        --fa-input-bg: #FFFFFF;
        --fa-accent: #059669;
      }

      #fanta-auction-root.fa-theme-cyber {
        --fa-bg: rgba(5, 15, 25, 0.98);
        --fa-header-bg: linear-gradient(135deg, #0D2847 0%, #050F19 100%);
        --fa-border: #06B6D4;
        --fa-text: #ECFEFF;
        --fa-text-muted: #67E8F9;
        --fa-card-bg: rgba(12, 35, 64, 0.9);
        --fa-card-hover: rgba(21, 56, 98, 0.95);
        --fa-input-bg: #081B2E;
        --fa-accent: #00FFCC;
      }

      #fanta-auction-root.fa-theme-gold {
        --fa-bg: rgba(24, 24, 27, 0.98);
        --fa-header-bg: linear-gradient(135deg, #3F3F46 0%, #18181B 100%);
        --fa-border: #F59E0B;
        --fa-text: #FAFAFA;
        --fa-text-muted: #D4D4D8;
        --fa-card-bg: rgba(39, 39, 42, 0.9);
        --fa-card-hover: rgba(63, 63, 70, 0.95);
        --fa-input-bg: #27272A;
        --fa-accent: #F59E0B;
      }

      /* ─── FONTS ────────────────────────────────────────────── */
      #fanta-auction-root.fa-font-small { font-size: 10px !important; }
      #fanta-auction-root.fa-font-medium { font-size: 11px !important; }
      #fanta-auction-root.fa-font-large { font-size: 13px !important; }

      #fanta-auction-root {
        all: initial;
        position: fixed !important;
        top: 20px !important;
        right: 20px !important;
        z-index: 2147483647 !important;
        width: 300px !important;
        max-width: calc(100vw - 20px) !important;
        height: 380px !important;
        min-height: 180px !important;
        max-height: 92vh !important;
        background: var(--fa-bg) !important;
        border: 1px solid var(--fa-border) !important;
        border-radius: 10px !important;
        box-shadow: 0 12px 32px rgba(0,0,0,0.6) !important;
        font-family: system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif !important;
        color: var(--fa-text) !important;
        display: flex !important;
        flex-direction: column !important;
        overflow: hidden !important;
        user-select: none !important;
        line-height: 1.4 !important;
        box-sizing: border-box !important;
      }

      /* HANDLE IN BASSO (altezza) */
      #fanta-auction-root .fa-resize-handle {
        flex-shrink: 0 !important;
        height: 10px !important;
        cursor: ns-resize !important;
        display: flex !important;
        align-items: center !important;
        justify-content: center !important;
        background: rgba(0,0,0,0.15) !important;
        border-top: 1px solid var(--fa-border) !important;
        position: relative !important;
      }
      #fanta-auction-root .fa-resize-handle::before {
        content: '' !important;
        display: block !important;
        width: 30px !important;
        height: 3px !important;
        border-radius: 2px !important;
        background: var(--fa-border) !important;
      }
      #fanta-auction-root .fa-resize-handle:hover::before {
        background: var(--fa-accent) !important;
      }

      /* HANDLE SINISTRO (larghezza) */
      #fanta-auction-root .fa-resize-left {
        position: absolute !important;
        top: 0 !important;
        left: 0 !important;
        width: 6px !important;
        height: calc(100% - 10px) !important;
        cursor: ew-resize !important;
        z-index: 10 !important;
      }
      #fanta-auction-root .fa-resize-left:hover {
        background: linear-gradient(to right, rgba(16,185,129,0.3), transparent) !important;
      }

      /* HANDLE DESTRO (larghezza) */
      #fanta-auction-root .fa-resize-right {
        position: absolute !important;
        top: 0 !important;
        right: 0 !important;
        width: 6px !important;
        height: calc(100% - 10px) !important;
        cursor: ew-resize !important;
        z-index: 10 !important;
      }
      #fanta-auction-root .fa-resize-right:hover {
        background: linear-gradient(to left, rgba(16,185,129,0.3), transparent) !important;
      }

      /* ANGOLO INFERIORE SINISTRO (resize diagonale) */
      #fanta-auction-root .fa-resize-corner {
        position: absolute !important;
        bottom: 0 !important;
        left: 0 !important;
        width: 16px !important;
        height: 16px !important;
        cursor: nesw-resize !important;
        z-index: 11 !important;
      }
      #fanta-auction-root .fa-resize-corner::before {
        content: '◤' !important;
        position: absolute !important;
        bottom: 2px !important;
        left: 2px !important;
        font-size: 10px !important;
        color: var(--fa-border) !important;
        line-height: 1 !important;
      }
      #fanta-auction-root .fa-resize-corner:hover::before {
        color: var(--fa-accent) !important;
      }

      /* ANGOLO INFERIORE DESTRO (resize diagonale) */
      #fanta-auction-root .fa-resize-corner-right {
        position: absolute !important;
        bottom: 0 !important;
        right: 0 !important;
        width: 16px !important;
        height: 16px !important;
        cursor: nwse-resize !important;
        z-index: 11 !important;
      }
      #fanta-auction-root .fa-resize-corner-right::before {
        content: '◥' !important;
        position: absolute !important;
        bottom: 2px !important;
        right: 2px !important;
        font-size: 10px !important;
        color: var(--fa-border) !important;
        line-height: 1 !important;
      }
      #fanta-auction-root .fa-resize-corner-right:hover::before {
        color: var(--fa-accent) !important;
      }

      #fanta-auction-root * {
        box-sizing: border-box !important;
        font-family: inherit !important;
        margin: 0 !important;
        padding: 0 !important;
      }

      #fanta-auction-root.fa-minimized {
        height: auto !important;
        min-height: unset !important;
        width: 190px !important;
      }

      #fanta-auction-root.fa-minimized .fa-body,
      #fanta-auction-root.fa-minimized .fa-footer {
        display: none !important;
      }

      #fanta-auction-root.fa-hidden {
        display: none !important;
      }

      /* HEADER */
      #fanta-auction-root .fa-header {
        background: var(--fa-header-bg) !important;
        padding: 6px 10px !important;
        display: flex !important;
        align-items: center !important;
        justify-content: space-between !important;
        cursor: grab !important;
        border-bottom: 1px solid var(--fa-border) !important;
        flex-shrink: 0 !important;
      }
      #fanta-auction-root .fa-header:active { cursor: grabbing !important; }
      #fanta-auction-root .fa-header-left {
        display: flex !important;
        align-items: center !important;
        gap: 5px !important;
        overflow: hidden !important;
      }
      #fanta-auction-root .fa-title {
        font-size: 1em !important;
        font-weight: 700 !important;
        color: var(--fa-text) !important;
        white-space: nowrap !important;
      }
      #fanta-auction-root .fa-pills {
        display: flex !important;
        gap: 3px !important;
      }
      #fanta-auction-root .fa-pill {
        font-size: 0.8em !important;
        font-weight: 700 !important;
        padding: 1px 5px !important;
        border-radius: 10px !important;
        white-space: nowrap !important;
      }
      #fanta-auction-root .fa-pill-avail {
        background: rgba(16,185,129,0.2) !important;
        color: #10B981 !important;
        border: 1px solid rgba(16,185,129,0.5) !important;
      }
      #fanta-auction-root .fa-pill-taken {
        background: rgba(239,68,68,0.2) !important;
        color: #EF4444 !important;
        border: 1px solid rgba(239,68,68,0.5) !important;
      }
      #fanta-auction-root .fa-pill-budget {
        background: rgba(59,130,246,0.2) !important;
        color: #3B82F6 !important;
        border: 1px solid rgba(59,130,246,0.5) !important;
      }
      #fanta-auction-root .fa-pill-budget.fa-budget-warning {
        background: rgba(239,68,68,0.2) !important;
        color: #EF4444 !important;
        border-color: rgba(239,68,68,0.5) !important;
      }
      #fanta-auction-root .fa-price-spent {
        font-size: 0.8em !important;
        font-weight: 700 !important;
        color: #F59E0B !important;
        background: rgba(245,158,11,0.15) !important;
        padding: 1px 4px !important;
        border-radius: 3px !important;
        border: 1px solid rgba(245,158,11,0.3) !important;
        margin-left: 4px !important;
      }
      #fanta-auction-root .fa-header-actions {
        display: flex !important;
        gap: 2px !important;
      }
      #fanta-auction-root .fa-btn-icon {
        all: unset !important;
        color: var(--fa-text-muted) !important;
        width: 22px !important;
        height: 22px !important;
        border-radius: 4px !important;
        display: flex !important;
        align-items: center !important;
        justify-content: center !important;
        cursor: pointer !important;
        font-size: 1.1em !important;
        line-height: 1 !important;
        transition: background 0.15s, color 0.15s !important;
      }
      #fanta-auction-root .fa-btn-icon:hover {
        background: var(--fa-card-hover) !important;
        color: var(--fa-text) !important;
      }
      #fanta-auction-root .fa-btn-close:hover {
        background: rgba(239,68,68,0.25) !important;
        color: #EF4444 !important;
      }

      /* BODY */
      #fanta-auction-root .fa-body {
        padding: 6px !important;
        display: flex !important;
        flex-direction: column !important;
        gap: 6px !important;
        flex: 1 !important;
        min-height: 0 !important;
        overflow: hidden !important;
        position: relative !important;
      }
      #fanta-auction-root .fa-search-wrap {
        position: relative !important;
        display: flex !important;
        align-items: center !important;
        flex-shrink: 0 !important;
      }
      #fanta-auction-root .fa-search {
        all: unset !important;
        display: block !important;
        width: 100% !important;
        padding: 4px 24px 4px 8px !important;
        background: var(--fa-input-bg) !important;
        border: 1px solid var(--fa-border) !important;
        border-radius: 6px !important;
        color: var(--fa-text) !important;
        font-size: 0.95em !important;
        box-sizing: border-box !important;
      }
      #fanta-auction-root .fa-search:focus {
        border-color: var(--fa-accent) !important;
        outline: none !important;
      }
      #fanta-auction-root .fa-search-clear {
        all: unset !important;
        position: absolute !important;
        right: 6px !important;
        color: var(--fa-text-muted) !important;
        cursor: pointer !important;
        font-size: 1.1em !important;
      }

      /* ROLE CHIPS (Mantra RM) */
      #fanta-auction-root .fa-roles {
        display: flex !important;
        gap: 3px !important;
        flex-wrap: wrap !important;
        flex-shrink: 0 !important;
        max-height: 58px !important;
        overflow-y: auto !important;
        padding-bottom: 2px !important;
      }
      #fanta-auction-root .fa-roles::-webkit-scrollbar {
        width: 3px !important;
        height: 3px !important;
      }
      #fanta-auction-root .fa-chip {
        all: unset !important;
        padding: 2px 5px !important;
        background: var(--fa-input-bg) !important;
        border: 1px solid var(--fa-border) !important;
        border-radius: 4px !important;
        color: var(--fa-text-muted) !important;
        font-size: 0.78em !important;
        font-weight: 700 !important;
        cursor: pointer !important;
        text-align: center !important;
        transition: all 0.15s !important;
        display: inline-flex !important;
        align-items: center !important;
        justify-content: center !important;
        gap: 2px !important;
        white-space: nowrap !important;
        user-select: none !important;
      }
      #fanta-auction-root .fa-chip-cnt {
        font-size: 0.85em !important;
        opacity: 0.8 !important;
      }
      #fanta-auction-root .fa-chip:hover { background: var(--fa-card-hover) !important; color: var(--fa-text) !important; }
      #fanta-auction-root .fa-chip.fa-active { background: #10B981 !important; color: #000 !important; border-color: #10B981 !important; font-weight: 800 !important; }
      #fanta-auction-root .fa-chip-Por.fa-active { background: #F59E0B !important; border-color: #F59E0B !important; color: #000 !important; }
      #fanta-auction-root .fa-chip-Dd.fa-active,
      #fanta-auction-root .fa-chip-Ds.fa-active,
      #fanta-auction-root .fa-chip-Dc.fa-active { background: #10B981 !important; border-color: #10B981 !important; color: #000 !important; }
      #fanta-auction-root .fa-chip-E.fa-active,
      #fanta-auction-root .fa-chip-M.fa-active,
      #fanta-auction-root .fa-chip-C.fa-active { background: #3B82F6 !important; border-color: #3B82F6 !important; color: #fff !important; }
      #fanta-auction-root .fa-chip-T.fa-active,
      #fanta-auction-root .fa-chip-W.fa-active { background: #8B5CF6 !important; border-color: #8B5CF6 !important; color: #fff !important; }
      #fanta-auction-root .fa-chip-A.fa-active,
      #fanta-auction-root .fa-chip-Pc.fa-active { background: #EF4444 !important; border-color: #EF4444 !important; color: #fff !important; }

      /* STATUS TABS */
      #fanta-auction-root .fa-status-tabs {
        display: flex !important;
        background: var(--fa-input-bg) !important;
        border-radius: 5px !important;
        padding: 2px !important;
        gap: 2px !important;
        flex-shrink: 0 !important;
      }
      #fanta-auction-root .fa-tab {
        all: unset !important;
        flex: 1 !important;
        padding: 2px 4px !important;
        border-radius: 3px !important;
        color: var(--fa-text-muted) !important;
        font-size: 0.85em !important;
        font-weight: 600 !important;
        cursor: pointer !important;
        text-align: center !important;
        display: block !important;
      }
      #fanta-auction-root .fa-tab.fa-active { background: var(--fa-card-hover) !important; color: var(--fa-text) !important; }

      /* PLAYERS LIST */
      #fanta-auction-root .fa-list {
        flex: 1 !important;
        min-height: 0 !important;
        overflow-y: auto !important;
        display: flex !important;
        flex-direction: column !important;
        gap: 3px !important;
      }
      #fanta-auction-root .fa-list::-webkit-scrollbar { width: 4px !important; }
      #fanta-auction-root .fa-list::-webkit-scrollbar-track { background: var(--fa-input-bg) !important; border-radius: 3px !important; }
      #fanta-auction-root .fa-list::-webkit-scrollbar-thumb { background: var(--fa-border) !important; border-radius: 3px !important; }

      #fanta-auction-root .fa-item {
        display: flex !important;
        align-items: center !important;
        justify-content: space-between !important;
        background: var(--fa-card-bg) !important;
        border: 1px solid var(--fa-border) !important;
        padding: 4px 6px !important;
        border-radius: 6px !important;
        gap: 4px !important;
      }
      #fanta-auction-root .fa-item:hover { background: var(--fa-card-hover) !important; }
      #fanta-auction-root .fa-item.fa-taken {
        background: rgba(239,68,68,0.1) !important;
        border-color: rgba(239,68,68,0.35) !important;
        opacity: 0.75 !important;
      }
      #fanta-auction-root .fa-item-left {
        display: flex !important;
        align-items: center !important;
        gap: 6px !important;
        overflow: hidden !important;
        flex: 1 !important;
      }
      #fanta-auction-root .fa-badge {
        width: 17px !important;
        height: 17px !important;
        border-radius: 3px !important;
        display: flex !important;
        align-items: center !important;
        justify-content: center !important;
        font-size: 0.8em !important;
        font-weight: 800 !important;
        flex-shrink: 0 !important;
        border-width: 1px !important;
        border-style: solid !important;
      }
      #fanta-auction-root .fa-badge-P { background: rgba(245,158,11,0.2) !important; color: #F59E0B !important; border-color: #F59E0B !important; }
      #fanta-auction-root .fa-badge-D { background: rgba(16,185,129,0.2) !important; color: #10B981 !important; border-color: #10B981 !important; }
      #fanta-auction-root .fa-badge-C { background: rgba(59,130,246,0.2) !important; color: #3B82F6 !important; border-color: #3B82F6 !important; }
      #fanta-auction-root .fa-badge-A { background: rgba(239,68,68,0.2) !important; color: #EF4444 !important; border-color: #EF4444 !important; }
      
      #fanta-auction-root .fa-details {
        display: flex !important;
        flex-direction: column !important;
        overflow: hidden !important;
      }
      #fanta-auction-root .fa-name-row {
        display: flex !important;
        align-items: center !important;
        gap: 4px !important;
        overflow: hidden !important;
      }
      #fanta-auction-root .fa-name {
        font-size: 0.95em !important;
        font-weight: 600 !important;
        color: var(--fa-text) !important;
        white-space: nowrap !important;
        overflow: hidden !important;
        text-overflow: ellipsis !important;
      }
      /* Tag Ruolo Mantra RM */
      #fanta-auction-root .fa-rm-wrap {
        display: inline-flex !important;
        gap: 2px !important;
        flex-shrink: 0 !important;
      }
      #fanta-auction-root .fa-rm-tag {
        font-size: 0.75em !important;
        font-weight: 700 !important;
        padding: 1px 4px !important;
        border-radius: 3px !important;
        white-space: nowrap !important;
        flex-shrink: 0 !important;
        background: rgba(16,185,129,0.15) !important;
        color: #10B981 !important;
        border: 1px solid rgba(16,185,129,0.3) !important;
      }
      #fanta-auction-root .fa-rm-tag.fa-rm-Por { background: rgba(245,158,11,0.2) !important; color: #F59E0B !important; border-color: rgba(245,158,11,0.4) !important; }
      #fanta-auction-root .fa-rm-tag.fa-rm-Dd,
      #fanta-auction-root .fa-rm-tag.fa-rm-Ds,
      #fanta-auction-root .fa-rm-tag.fa-rm-Dc { background: rgba(16,185,129,0.2) !important; color: #10B981 !important; border-color: rgba(16,185,129,0.4) !important; }
      #fanta-auction-root .fa-rm-tag.fa-rm-E,
      #fanta-auction-root .fa-rm-tag.fa-rm-M,
      #fanta-auction-root .fa-rm-tag.fa-rm-C { background: rgba(59,130,246,0.2) !important; color: #3B82F6 !important; border-color: rgba(59,130,246,0.4) !important; }
      #fanta-auction-root .fa-rm-tag.fa-rm-T,
      #fanta-auction-root .fa-rm-tag.fa-rm-W { background: rgba(139,92,246,0.2) !important; color: #8B5CF6 !important; border-color: rgba(139,92,246,0.4) !important; }
      #fanta-auction-root .fa-rm-tag.fa-rm-A,
      #fanta-auction-root .fa-rm-tag.fa-rm-Pc { background: rgba(239,68,68,0.2) !important; color: #EF4444 !important; border-color: rgba(239,68,68,0.4) !important; }
      #fanta-auction-root .fa-team {
        font-size: 0.8em !important;
        color: var(--fa-text-muted) !important;
      }
      #fanta-auction-root .fa-item-right {
        display: flex !important;
        align-items: center !important;
        gap: 4px !important;
        flex-shrink: 0 !important;
      }
      #fanta-auction-root .fa-qt {
        font-size: 0.85em !important;
        font-weight: 700 !important;
        color: #F59E0B !important;
        background: rgba(245,158,11,0.12) !important;
        padding: 1px 4px !important;
        border-radius: 3px !important;
      }
      #fanta-auction-root .fa-btn-take {
        all: unset !important;
        display: inline-block !important;
        padding: 3px 6px !important;
        border-radius: 4px !important;
        font-size: 0.8em !important;
        font-weight: 700 !important;
        cursor: pointer !important;
        border-width: 1px !important;
        border-style: solid !important;
        background: rgba(16,185,129,0.15) !important;
        color: #10B981 !important;
        border-color: #10B981 !important;
      }
      #fanta-auction-root .fa-btn-take:hover { background: #10B981 !important; color: #000 !important; }
      #fanta-auction-root .fa-btn-release {
        all: unset !important;
        display: inline-block !important;
        padding: 3px 6px !important;
        border-radius: 4px !important;
        font-size: 0.8em !important;
        font-weight: 700 !important;
        cursor: pointer !important;
        border-width: 1px !important;
        border-style: solid !important;
        background: rgba(239,68,68,0.15) !important;
        color: #EF4444 !important;
        border-color: #EF4444 !important;
      }
      #fanta-auction-root .fa-btn-release:hover { background: #EF4444 !important; color: #fff !important; }

      /* FOOTER */
      #fanta-auction-root .fa-footer {
        background: rgba(0,0,0,0.2) !important;
        padding: 3px 8px !important;
        border-top: 1px solid var(--fa-border) !important;
        display: flex !important;
        align-items: center !important;
        justify-content: space-between !important;
        font-size: 0.75em !important;
        color: var(--fa-text-muted) !important;
        flex-shrink: 0 !important;
      }
      #fanta-auction-root .fa-btn-export-text {
        all: unset !important;
        display: inline-flex !important;
        align-items: center !important;
        gap: 3px !important;
        cursor: pointer !important;
        font-weight: 700 !important;
        color: var(--fa-accent) !important;
        padding: 1px 4px !important;
        border-radius: 3px !important;
        transition: background 0.15s !important;
      }
      #fanta-auction-root .fa-btn-export-text:hover {
        background: rgba(16,185,129,0.15) !important;
      }

      /* MODALE ESPORTAZIONE */
      #fanta-auction-root .fa-modal-overlay {
        position: absolute !important;
        top: 0 !important;
        left: 0 !important;
        right: 0 !important;
        bottom: 0 !important;
        background: rgba(0,0,0,0.75) !important;
        backdrop-filter: blur(2px) !important;
        z-index: 100 !important;
        display: none !important;
        align-items: center !important;
        justify-content: center !important;
        padding: 12px !important;
      }
      #fanta-auction-root .fa-modal-overlay.fa-show {
        display: flex !important;
      }
      #fanta-auction-root .fa-modal-box {
        background: var(--fa-card-bg) !important;
        border: 1px solid var(--fa-border) !important;
        border-radius: 8px !important;
        width: 100% !important;
        max-width: 250px !important;
        box-shadow: 0 8px 24px rgba(0,0,0,0.8) !important;
        overflow: hidden !important;
        display: flex !important;
        flex-direction: column !important;
      }
      #fanta-auction-root .fa-modal-header {
        background: var(--fa-header-bg) !important;
        padding: 6px 10px !important;
        display: flex !important;
        align-items: center !important;
        justify-content: space-between !important;
        font-weight: 700 !important;
        font-size: 0.95em !important;
        border-bottom: 1px solid var(--fa-border) !important;
      }
      #fanta-auction-root .fa-modal-body {
        padding: 10px !important;
        display: flex !important;
        flex-direction: column !important;
        gap: 8px !important;
      }
      #fanta-auction-root .fa-modal-desc {
        font-size: 0.85em !important;
        color: var(--fa-text-muted) !important;
        line-height: 1.3 !important;
      }
      #fanta-auction-root .fa-modal-btn {
        all: unset !important;
        display: flex !important;
        align-items: center !important;
        justify-content: center !important;
        gap: 6px !important;
        padding: 7px 10px !important;
        border-radius: 6px !important;
        font-weight: 700 !important;
        font-size: 0.9em !important;
        cursor: pointer !important;
        text-align: center !important;
        transition: transform 0.1s, opacity 0.15s !important;
      }
      #fanta-auction-root .fa-modal-btn:active {
        transform: scale(0.97) !important;
      }
      #fanta-auction-root .fa-modal-btn-wa {
        background: linear-gradient(135deg, #25D366 0%, #128C7E 100%) !important;
        color: #FFFFFF !important;
        box-shadow: 0 2px 8px rgba(37, 211, 102, 0.3) !important;
      }
      #fanta-auction-root .fa-modal-btn-wa:hover {
        opacity: 0.9 !important;
      }
      #fanta-auction-root .fa-modal-btn-csv {
        background: rgba(59, 130, 246, 0.2) !important;
        color: #3B82F6 !important;
        border: 1px solid #3B82F6 !important;
      }
      #fanta-auction-root .fa-modal-btn-csv:hover {
        background: #3B82F6 !important;
        color: #FFFFFF !important;
      }

      /* TOAST NOTIFICATION */
      #fanta-auction-root .fa-toast {
        position: absolute !important;
        bottom: 30px !important;
        left: 50% !important;
        transform: translateX(-50%) !important;
        background: rgba(16, 185, 129, 0.95) !important;
        color: #000000 !important;
        font-weight: 700 !important;
        font-size: 0.82em !important;
        padding: 5px 10px !important;
        border-radius: 6px !important;
        box-shadow: 0 4px 14px rgba(0,0,0,0.5) !important;
        z-index: 200 !important;
        pointer-events: none !important;
        white-space: nowrap !important;
        animation: faToastIn 0.2s ease-in-out !important;
      }
      @keyframes faToastIn {
        from { opacity: 0; transform: translate(-50%, 5px); }
        to { opacity: 1; transform: translate(-50%, 0); }
      }
    `;
    (document.head || document.documentElement).appendChild(styleEl);
  }

  // ─── Init ─────────────────────────────────────────────────────────────────
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  function init() {
    try {
      chrome.runtime.sendMessage({ action: 'GET_MY_TAB_ID' }, (res) => {
        if (res && res.tabId) {
          myTabId = res.tabId;
          applyVisibility();
        }
      });
    } catch (e) { }

    chrome.storage.local.get(['playersData', 'widgetVisible', 'widgetPosition', 'widgetSettings'], (data) => {
      playersData = data.playersData || [];
      isVisible = data.widgetVisible !== false;
      if (data.widgetSettings) {
        settings = { ...settings, ...data.widgetSettings };
      }
      const pos = data.widgetPosition || { top: 20, right: 20 };
      buildWidget(pos);
      applySettings();
      render();
    });

    chrome.storage.onChanged.addListener((changes, area) => {
      if (area !== 'local') return;
      if (changes.playersData) {
        playersData = changes.playersData.newValue || [];
        render();
      }
      if (changes.widgetVisible !== undefined) {
        isVisible = changes.widgetVisible.newValue !== false;
        applyVisibility();
      }
      if (changes.widgetScope || changes.targetTabId) {
        applyVisibility();
      }
      if (changes.widgetPosition) {
        applyPos(changes.widgetPosition.newValue);
      }
      if (changes.widgetSettings) {
        settings = { ...settings, ...changes.widgetSettings.newValue };
        applySettings();
      }
    });

    chrome.runtime.onMessage.addListener((msg) => {
      if (msg.action === 'RELOAD_WIDGET_DATA') {
        chrome.storage.local.get(['playersData', 'widgetVisible', 'widgetPosition', 'widgetSettings'], (data) => {
          playersData = data.playersData || [];
          isVisible = data.widgetVisible !== false;
          if (data.widgetSettings) settings = { ...settings, ...data.widgetSettings };
          applyVisibility();
          applySettings();
          render();
        });
      }
    });
  }

  // ─── Build DOM ────────────────────────────────────────────────────────────
  function buildWidget(pos) {
    if (widgetEl) return;

    widgetEl = document.createElement('div');
    widgetEl.id = 'fanta-auction-root';
    widgetEl.innerHTML = `
      <div class="fa-header" id="fa-drag-handle">
        <div class="fa-header-left">
          <span>⚽</span>
          <span class="fa-title">FantaCheck</span>
          <div class="fa-pills">
            <span class="fa-pill fa-pill-budget" id="fa-budget" title="Crediti Rimanenti">500 cr</span>
            <span class="fa-pill fa-pill-avail" id="fa-avail">0 Lib</span>
            <span class="fa-pill fa-pill-taken" id="fa-taken">0 Presi</span>
          </div>
        </div>
        <div class="fa-header-actions">
          <button class="fa-btn-icon" id="fa-export-btn" title="Esporta la Mia Rosa">&#x1F4E4;</button>
          <button class="fa-btn-icon" id="fa-minimize" title="Minimizza">&#8722;</button>
          <button class="fa-btn-icon fa-btn-close" id="fa-close" title="Chiudi">&times;</button>
        </div>
      </div>

      <div class="fa-body">
        <div class="fa-search-wrap">
          <input class="fa-search" id="fa-search" type="text" placeholder="🔍 Cerca calciatore, RM (es. Pc, Ds), squadra..." />
          <button class="fa-search-clear" id="fa-search-clear" style="display:none">&times;</button>
        </div>

        <div class="fa-roles" id="fa-roles"></div>

        <div class="fa-status-tabs">
          <button class="fa-tab fa-active" data-status="ALL">Tutti</button>
          <button class="fa-tab" data-status="AVAIL">Disponibili</button>
          <button class="fa-tab" data-status="TAKEN">Presi</button>
        </div>

        <div class="fa-list" id="fa-list"></div>
      </div>

      <div class="fa-footer">
        <button class="fa-btn-export-text" id="fa-export-footer-btn" title="Esporta o copia la rosa per WhatsApp/CSV">&#x1F4E4; Esporta Rosa</button>
        <span id="fa-total">0 Giocatori</span>
      </div>

      <!-- Modale Esportazione Rosa -->
      <div class="fa-modal-overlay" id="fa-export-modal" style="display:none;">
        <div class="fa-modal-box">
          <div class="fa-modal-header">
            <span>&#x1F4E4; Esporta la Mia Rosa</span>
            <button class="fa-btn-icon" id="fa-export-modal-close" title="Chiudi">&times;</button>
          </div>
          <div class="fa-modal-body">
            <p class="fa-modal-desc">Condividi la rosa dei giocatori presi con i tuoi amici o scaricala:</p>
            <button class="fa-modal-btn fa-modal-btn-wa" id="fa-btn-wa">
              <span>&#x1F4AC; Copia per WhatsApp</span>
            </button>
            <button class="fa-modal-btn fa-modal-btn-csv" id="fa-btn-csv">
              <span>&#x1F4C4; Scarica File CSV</span>
            </button>
          </div>
        </div>
      </div>
      <div class="fa-toast" id="fa-toast" style="display:none;"></div>

      <div class="fa-resize-handle" id="fa-resize-handle" title="Trascina per allungare (basso)"></div>
      <div class="fa-resize-left" id="fa-resize-left" title="Trascina per allargare (sinistra)"></div>
      <div class="fa-resize-right" id="fa-resize-right" title="Trascina per allargare (destra)"></div>
      <div class="fa-resize-corner" id="fa-resize-corner" title="Trascina in diagonale (basso-sinistra)"></div>
      <div class="fa-resize-corner-right" id="fa-resize-corner-right" title="Trascina in diagonale (basso-destra)"></div>
    `;

    applyPos(pos);
    applyVisibility();
    (document.body || document.documentElement).appendChild(widgetEl);

    bindEvents();
    bindDrag();
    bindResizeHandles();
  }

  function applySettings() {
    if (!widgetEl) return;

    widgetEl.className = widgetEl.className
      .replace(/fa-theme-\w+/g, '')
      .replace(/fa-font-\w+/g, '')
      .trim();

    widgetEl.classList.add('fa-theme-' + (settings.theme || 'dark'));
    widgetEl.classList.add('fa-font-' + (settings.fontSize || 'medium'));

    if (!isMinimized) {
      if (settings.height) widgetEl.style.setProperty('height', settings.height + 'px', 'important');
      if (settings.width) widgetEl.style.setProperty('width', settings.width + 'px', 'important');
    }
  }

  function applyPos(pos) {
    if (!widgetEl) return;
    const p = pos || { top: 20, right: 20 };
    widgetEl.style.setProperty('top', (p.top || 20) + 'px', 'important');
    if (p.left !== undefined) {
      widgetEl.style.setProperty('left', p.left + 'px', 'important');
      widgetEl.style.setProperty('right', 'auto', 'important');
    } else {
      widgetEl.style.setProperty('right', (p.right !== undefined ? p.right : 20) + 'px', 'important');
      widgetEl.style.setProperty('left', 'auto', 'important');
    }
  }

  function applyVisibility() {
    if (!widgetEl) return;
    chrome.storage.local.get(['widgetVisible', 'widgetScope', 'targetTabId'], (data) => {
      const isGlobalVis = isVisible && data.widgetVisible !== false;
      const scope = data.widgetScope || 'all';
      const targetId = data.targetTabId;

      let shouldShow = isGlobalVis;
      if (scope === 'current' && targetId) {
        shouldShow = isGlobalVis && (myTabId === targetId);
      }

      widgetEl.classList.toggle('fa-hidden', !shouldShow);
    });
  }

  function bindEvents() {
    widgetEl.querySelector('#fa-minimize').addEventListener('click', (e) => {
      e.stopPropagation();
      isMinimized = !isMinimized;
      widgetEl.classList.toggle('fa-minimized', isMinimized);
      if (!isMinimized && settings.height) {
        widgetEl.style.setProperty('height', settings.height + 'px', 'important');
      }
      e.currentTarget.innerHTML = isMinimized ? '&#43;' : '&#8722;';
    });

    widgetEl.querySelector('#fa-close').addEventListener('click', (e) => {
      e.stopPropagation();
      chrome.storage.local.set({ widgetVisible: false });
    });

    // ─── Modale Esportazione Rosa ───
    const exportBtn = widgetEl.querySelector('#fa-export-btn');
    const exportFooterBtn = widgetEl.querySelector('#fa-export-footer-btn');
    const exportModal = widgetEl.querySelector('#fa-export-modal');
    const exportModalClose = widgetEl.querySelector('#fa-export-modal-close');
    const btnWa = widgetEl.querySelector('#fa-btn-wa');
    const btnCsv = widgetEl.querySelector('#fa-btn-csv');

    function openExportModal(e) {
      if (e) e.stopPropagation();
      if (exportModal) {
        exportModal.classList.add('fa-show');
        exportModal.style.setProperty('display', 'flex', 'important');
      }
    }

    function closeExportModal(e) {
      if (e) e.stopPropagation();
      if (exportModal) {
        exportModal.classList.remove('fa-show');
        exportModal.style.setProperty('display', 'none', 'important');
      }
    }

    if (exportBtn) exportBtn.addEventListener('click', openExportModal);
    if (exportFooterBtn) exportFooterBtn.addEventListener('click', openExportModal);
    if (exportModalClose) exportModalClose.addEventListener('click', closeExportModal);

    if (exportModal) {
      exportModal.addEventListener('click', (e) => {
        if (e.target === exportModal) closeExportModal(e);
      });
    }

    if (btnWa) {
      btnWa.addEventListener('click', (e) => {
        e.stopPropagation();
        const taken = playersData.filter(p => p.taken);
        exportWhatsAppContent(taken, settings);
      });
    }

    if (btnCsv) {
      btnCsv.addEventListener('click', (e) => {
        e.stopPropagation();
        const taken = playersData.filter(p => p.taken);
        exportCSVContent(taken, settings);
      });
    }

    const searchInput = widgetEl.querySelector('#fa-search');
    const clearBtn = widgetEl.querySelector('#fa-search-clear');

    searchInput.addEventListener('input', () => {
      searchQuery = searchInput.value.toLowerCase().trim();
      clearBtn.style.display = searchQuery ? 'block' : 'none';
      renderList();
    });

    clearBtn.addEventListener('click', () => {
      searchInput.value = '';
      searchQuery = '';
      clearBtn.style.display = 'none';
      renderList();
    });

    widgetEl.querySelectorAll('.fa-tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        widgetEl.querySelectorAll('.fa-tab').forEach((t) => t.classList.remove('fa-active'));
        tab.classList.add('fa-active');
        currentStatusFilter = tab.dataset.status;
        renderList();
      });
    });
  }

  function bindDrag() {
    const handle = widgetEl.querySelector('#fa-drag-handle');
    let dragging = false, ox = 0, oy = 0;

    handle.addEventListener('mousedown', (e) => {
      if (e.target.closest('button')) return;
      dragging = true;
      const r = widgetEl.getBoundingClientRect();
      ox = e.clientX - r.left;
      oy = e.clientY - r.top;
      document.addEventListener('mousemove', onMove);
      document.addEventListener('mouseup', onUp);
      e.preventDefault();
    });

    function onMove(e) {
      if (!dragging) return;
      let x = Math.max(10, Math.min(e.clientX - ox, window.innerWidth - widgetEl.offsetWidth - 10));
      let y = Math.max(10, Math.min(e.clientY - oy, window.innerHeight - widgetEl.offsetHeight - 10));
      widgetEl.style.setProperty('left', x + 'px', 'important');
      widgetEl.style.setProperty('top', y + 'px', 'important');
      widgetEl.style.setProperty('right', 'auto', 'important');
    }

    function onUp() {
      if (!dragging) return;
      dragging = false;
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseup', onUp);
      const r = widgetEl.getBoundingClientRect();
      chrome.storage.local.set({ widgetPosition: { top: r.top, left: r.left } });
    }
  }

  function bindResizeHandles() {
    // ─── Handle INFERIORE: resize altezza ───
    const handleBottom = widgetEl.querySelector('#fa-resize-handle');
    if (handleBottom) {
      let resizing = false, startY = 0, startH = 0;
      handleBottom.addEventListener('mousedown', (e) => {
        if (isMinimized) return;
        resizing = true; startY = e.clientY;
        startH = widgetEl.getBoundingClientRect().height;
        document.body.style.cursor = 'ns-resize';
        const onMove = (e) => {
          if (!resizing) return;
          const newH = Math.max(180, Math.min(startH + (e.clientY - startY), window.innerHeight - 40));
          widgetEl.style.setProperty('height', newH + 'px', 'important');
        };
        const onUp = () => {
          resizing = false;
          document.body.style.cursor = '';
          document.removeEventListener('mousemove', onMove);
          document.removeEventListener('mouseup', onUp);
          settings.height = Math.round(widgetEl.getBoundingClientRect().height);
          chrome.storage.local.set({ widgetSettings: settings });
        };
        document.addEventListener('mousemove', onMove);
        document.addEventListener('mouseup', onUp);
        e.preventDefault(); e.stopPropagation();
      });
    }

    // ─── Handle SINISTRO: resize larghezza ───
    const handleLeft = widgetEl.querySelector('#fa-resize-left');
    if (handleLeft) {
      let resizing = false, startX = 0, startW = 0, startRight = 0;
      handleLeft.addEventListener('mousedown', (e) => {
        if (isMinimized) return;
        resizing = true; startX = e.clientX;
        const r = widgetEl.getBoundingClientRect();
        startW = r.width;
        startRight = window.innerWidth - r.right;
        document.body.style.cursor = 'ew-resize';
        const onMove = (e) => {
          if (!resizing) return;
          const newW = Math.max(220, Math.min(startW + (startX - e.clientX), window.innerWidth - startRight - 20));
          widgetEl.style.setProperty('width', newW + 'px', 'important');
        };
        const onUp = () => {
          resizing = false;
          document.body.style.cursor = '';
          document.removeEventListener('mousemove', onMove);
          document.removeEventListener('mouseup', onUp);
          settings.width = Math.round(widgetEl.getBoundingClientRect().width);
          chrome.storage.local.set({ widgetSettings: settings });
        };
        document.addEventListener('mousemove', onMove);
        document.addEventListener('mouseup', onUp);
        e.preventDefault(); e.stopPropagation();
      });
    }

    // ─── Angolo INFERIORE-SINISTRO: resize diagonale ───
    const handleCorner = widgetEl.querySelector('#fa-resize-corner');
    if (handleCorner) {
      let resizing = false, startX = 0, startY = 0, startW = 0, startH = 0, startRight = 0;
      handleCorner.addEventListener('mousedown', (e) => {
        if (isMinimized) return;
        resizing = true; startX = e.clientX; startY = e.clientY;
        const r = widgetEl.getBoundingClientRect();
        startW = r.width; startH = r.height;
        startRight = window.innerWidth - r.right;
        document.body.style.cursor = 'nesw-resize';
        const onMove = (e) => {
          if (!resizing) return;
          const newW = Math.max(220, Math.min(startW + (startX - e.clientX), window.innerWidth - startRight - 20));
          const newH = Math.max(180, Math.min(startH + (e.clientY - startY), window.innerHeight - 40));
          widgetEl.style.setProperty('width', newW + 'px', 'important');
          widgetEl.style.setProperty('height', newH + 'px', 'important');
        };
        const onUp = () => {
          resizing = false;
          document.body.style.cursor = '';
          document.removeEventListener('mousemove', onMove);
          document.removeEventListener('mouseup', onUp);
          const r = widgetEl.getBoundingClientRect();
          settings.width = Math.round(r.width);
          settings.height = Math.round(r.height);
          chrome.storage.local.set({ widgetSettings: settings });
        };
        document.addEventListener('mousemove', onMove);
        document.addEventListener('mouseup', onUp);
        e.preventDefault(); e.stopPropagation();
      });
    }

    // ─── Handle DESTRO: resize larghezza ───
    const handleRight = widgetEl.querySelector('#fa-resize-right');
    if (handleRight) {
      let resizing = false, startX = 0, startW = 0, startLeft = 0;
      handleRight.addEventListener('mousedown', (e) => {
        if (isMinimized) return;
        resizing = true; startX = e.clientX;
        const r = widgetEl.getBoundingClientRect();
        startW = r.width;
        startLeft = r.left;
        document.body.style.cursor = 'ew-resize';
        const onMove = (e) => {
          if (!resizing) return;
          const newW = Math.max(220, Math.min(startW + (e.clientX - startX), window.innerWidth - startLeft - 20));
          widgetEl.style.setProperty('width', newW + 'px', 'important');
        };
        const onUp = () => {
          resizing = false;
          document.body.style.cursor = '';
          document.removeEventListener('mousemove', onMove);
          document.removeEventListener('mouseup', onUp);
          settings.width = Math.round(widgetEl.getBoundingClientRect().width);
          chrome.storage.local.set({ widgetSettings: settings });
        };
        document.addEventListener('mousemove', onMove);
        document.addEventListener('mouseup', onUp);
        e.preventDefault(); e.stopPropagation();
      });
    }

    // ─── Angolo INFERIORE-DESTRO: resize diagonale ───
    const handleCornerRight = widgetEl.querySelector('#fa-resize-corner-right');
    if (handleCornerRight) {
      let resizing = false, startX = 0, startY = 0, startW = 0, startH = 0, startLeft = 0;
      handleCornerRight.addEventListener('mousedown', (e) => {
        if (isMinimized) return;
        resizing = true; startX = e.clientX; startY = e.clientY;
        const r = widgetEl.getBoundingClientRect();
        startW = r.width; startH = r.height;
        startLeft = r.left;
        document.body.style.cursor = 'nwse-resize';
        const onMove = (e) => {
          if (!resizing) return;
          const newW = Math.max(220, Math.min(startW + (e.clientX - startX), window.innerWidth - startLeft - 20));
          const newH = Math.max(180, Math.min(startH + (e.clientY - startY), window.innerHeight - 40));
          widgetEl.style.setProperty('width', newW + 'px', 'important');
          widgetEl.style.setProperty('height', newH + 'px', 'important');
        };
        const onUp = () => {
          resizing = false;
          document.body.style.cursor = '';
          document.removeEventListener('mousemove', onMove);
          document.removeEventListener('mouseup', onUp);
          const r = widgetEl.getBoundingClientRect();
          settings.width = Math.round(r.width);
          settings.height = Math.round(r.height);
          chrome.storage.local.set({ widgetSettings: settings });
        };
        document.addEventListener('mousemove', onMove);
        document.addEventListener('mouseup', onUp);
        e.preventDefault(); e.stopPropagation();
      });
    }
  }

  function renderRMChips() {
    const rolesContainer = widgetEl ? widgetEl.querySelector('#fa-roles') : null;
    if (!rolesContainer) return;

    const presentRMs = new Set();
    playersData.forEach(p => {
      if (p.rm) {
        p.rm.split(';').forEach(r => { if (r) presentRMs.add(r); });
      }
    });

    const sortedRMs = STANDARD_RM_ROLES.filter(r => presentRMs.has(r)).concat(
      Array.from(presentRMs).filter(r => !STANDARD_RM_ROLES.includes(r))
    );
    if (sortedRMs.length === 0) {
      sortedRMs.push(...STANDARD_RM_ROLES);
    }

    const rmCounts = {};
    playersData.forEach(p => {
      if (!p.taken && p.rm) {
        p.rm.split(';').forEach(r => {
          if (r) rmCounts[r] = (rmCounts[r] || 0) + 1;
        });
      }
    });

    const isAllActive = selectedRMs.has('ALL') || selectedRMs.size === 0;
    let chipsHTML = `<button class="fa-chip ${isAllActive ? 'fa-active' : ''}" data-rm="ALL">TUTTI</button>`;

    sortedRMs.forEach(role => {
      const isActive = selectedRMs.has(role);
      const count = rmCounts[role] || 0;
      chipsHTML += `<button class="fa-chip fa-chip-${role} ${isActive ? 'fa-active' : ''}" data-rm="${role}">${role}<span class="fa-chip-cnt">(${count})</span></button>`;
    });

    rolesContainer.innerHTML = chipsHTML;

    rolesContainer.querySelectorAll('.fa-chip').forEach(chip => {
      chip.addEventListener('click', () => {
        const rm = chip.dataset.rm;
        if (rm === 'ALL') {
          selectedRMs.clear();
          selectedRMs.add('ALL');
        } else {
          selectedRMs.delete('ALL');
          if (selectedRMs.has(rm)) {
            selectedRMs.delete(rm);
          } else {
            selectedRMs.add(rm);
          }
          if (selectedRMs.size === 0) {
            selectedRMs.add('ALL');
          }
        }
        renderRMChips();
        renderList();
      });
    });
  }

  // ─── Render ───────────────────────────────────────────────────────────────
  function render() {
    if (!widgetEl) return;

    const total = playersData.length;
    const taken = playersData.filter((p) => p.taken).length;
    const avail = total - taken;

    const isBudgetOn = settings.enableBudget === true;
    const budgetEl = widgetEl.querySelector('#fa-budget');
    if (budgetEl) {
      budgetEl.style.display = isBudgetOn ? 'inline-block' : 'none';
      if (isBudgetOn) {
        const spent = playersData.filter((p) => p.taken).reduce((sum, p) => sum + (parseInt(p.price) || 0), 0);
        const initialBudget = settings.budget || 500;
        const rem = initialBudget - spent;
        budgetEl.textContent = rem + ' cr';
        budgetEl.title = `Rimanenti: ${rem} cr / Spesi: ${spent} cr (su ${initialBudget} cr)`;
        budgetEl.classList.toggle('fa-budget-warning', rem < 50);
      }
    }

    widgetEl.querySelector('#fa-avail').textContent = avail + ' Lib';
    widgetEl.querySelector('#fa-taken').textContent = taken + ' Presi';
    widgetEl.querySelector('#fa-total').textContent = total + ' Giocatori';

    renderRMChips();
    renderList();
  }

  function renderList() {
    const list = widgetEl.querySelector('#fa-list');
    if (!list) return;
    list.innerHTML = '';

    if (!playersData.length) {
      list.innerHTML = '<div class="fa-empty"><div class="fa-empty-icon">📁</div><p>Nessun listone caricato.</p><p style="color:var(--fa-text-muted);font-size:0.85em;margin-top:3px">Carica un Excel/CSV dal pannello fisso.</p></div>';
      return;
    }

    const filtered = playersData.filter((p) => {
      if (selectedRMs.size > 0 && !selectedRMs.has('ALL')) {
        if (!p.rm) return false;
        const playerRMList = p.rm.split(';').filter(Boolean);
        const matches = playerRMList.some((r) => selectedRMs.has(r));
        if (!matches) return false;
      }
      if (currentStatusFilter === 'AVAIL' && p.taken) return false;
      if (currentStatusFilter === 'TAKEN' && !p.taken) return false;

      if (searchQuery) {
        const matchName = p.nome.toLowerCase().includes(searchQuery);
        const matchTeam = p.squadra.toLowerCase().includes(searchQuery);
        const matchRM = p.rm && p.rm.toLowerCase().includes(searchQuery);
        if (!matchName && !matchTeam && !matchRM) return false;
      }
      return true;
    });

    if (!filtered.length) {
      list.innerHTML = '<div class="fa-empty"><p>Nessun giocatore trovato.</p></div>';
      return;
    }

    const frag = document.createDocumentFragment();
    filtered.forEach((p) => {
      const item = document.createElement('div');
      item.className = 'fa-item' + (p.taken ? ' fa-taken' : '');

      const rmBadgesHTML = p.rm
        ? `<div class="fa-rm-wrap">` + p.rm.split(';').filter(Boolean).map(r => `<span class="fa-rm-tag fa-rm-${esc(r)}">${esc(r)}</span>`).join('') + `</div>`
        : '';

      item.innerHTML = `
        <div class="fa-item-left">
          <span class="fa-badge fa-badge-${p.ruolo}">${p.ruolo}</span>
          <div class="fa-details">
            <div class="fa-name-row">
              <span class="fa-name">${esc(p.nome)}</span>
              ${rmBadgesHTML}
            </div>
            <span class="fa-team">${esc(p.squadra)} ${settings.enableBudget && p.taken && p.price ? `<span class="fa-price-spent">💰 ${p.price} cr</span>` : ''}</span>
          </div>
        </div>
        <div class="fa-item-right">
          <span class="fa-qt">${p.quotazione}</span>
          <button class="${p.taken ? 'fa-btn-release' : 'fa-btn-take'}">${p.taken ? 'LASCIA' : 'PRENDI'}</button>
        </div>
      `;
      item.querySelector('button').addEventListener('click', () => toggleTaken(p.id));
      frag.appendChild(item);
    });
    list.appendChild(frag);
  }

  function toggleTaken(id) {
    const idx = playersData.findIndex((p) => p.id === id);
    if (idx !== -1) {
      const p = playersData[idx];
      if (!p.taken) {
        if (settings.enableBudget === true) {
          const defVal = p.quotazione || 1;
          const inputVal = prompt(`A quanto hai preso ${p.nome}?`, defVal);
          if (inputVal === null) return; // Annullato dall'utente
          const cost = Math.max(1, parseInt(inputVal) || defVal);
          p.taken = true;
          p.price = cost;
        } else {
          p.taken = true;
        }
      } else {
        p.taken = false;
        p.price = 0;
      }
      chrome.storage.local.set({ playersData }, () => render());
    }
  }

  function showToast(msg) {
    if (!widgetEl) return;
    const toast = widgetEl.querySelector('#fa-toast');
    if (!toast) return;
    toast.textContent = msg;
    toast.style.display = 'block';
    setTimeout(() => {
      toast.style.display = 'none';
    }, 2500);
  }

  function generateWhatsAppText(takenPlayers, settings) {
    if (!takenPlayers || takenPlayers.length === 0) return "";

    const roleOrder = ['P', 'D', 'C', 'A'];
    const roleNames = {
      P: '🧤 PORTIERI',
      D: '🛡️ DIFENSORI',
      C: '⚙️ CENTROCAMPISTI',
      A: '⚽ ATTACCANTI'
    };

    const isBudgetOn = settings && settings.enableBudget === true;
    const initialBudget = (settings && settings.budget) || 500;
    const totalSpent = takenPlayers.reduce((sum, p) => sum + (parseInt(p.price) || 0), 0);
    const remaining = initialBudget - totalSpent;

    let text = `🏆 *LA MIA ROSA - FANTACALCIO* 🏆\n`;
    text += `👥 Giocatori acquistati: ${takenPlayers.length}\n`;
    if (isBudgetOn) {
      text += `💰 Budget: ${initialBudget} cr | 💸 Spesi: ${totalSpent} cr | 🟢 Rimanenti: ${remaining} cr\n`;
    }
    text += `────────────────────\n`;

    roleOrder.forEach(r => {
      const playersInRole = takenPlayers.filter(p => p.ruolo === r);
      if (playersInRole.length > 0) {
        text += `\n${roleNames[r]} (${playersInRole.length}):\n`;
        playersInRole.forEach(p => {
          const rmText = p.rm ? ` [${p.rm}]` : '';
          const priceText = isBudgetOn && p.price ? ` - *${p.price} cr*` : ` - (Qt. ${p.quotazione || 1})`;
          text += `• *${p.nome}* (${p.squadra})${rmText}${priceText}\n`;
        });
      }
    });

    text += `\n────────────────────\n`;
    text += `⚡ _Generato con FantaCheck_`;
    return text;
  }

  function exportWhatsAppContent(takenPlayers, settings) {
    if (!takenPlayers || takenPlayers.length === 0) {
      showToast("⚠️ Nessun giocatore preso nella rosa!");
      return;
    }

    const text = generateWhatsAppText(takenPlayers, settings);
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => {
        showToast("✅ Rosa copiata per WhatsApp!");
        const modal = widgetEl.querySelector('#fa-export-modal');
        if (modal) {
          modal.classList.remove('fa-show');
          modal.style.setProperty('display', 'none', 'important');
        }
      }).catch(() => {
        fallbackCopyWidget(text);
      });
    } else {
      fallbackCopyWidget(text);
    }
  }

  function fallbackCopyWidget(text) {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    try {
      document.execCommand('copy');
      showToast("✅ Rosa copiata per WhatsApp!");
      const modal = widgetEl.querySelector('#fa-export-modal');
      if (modal) {
        modal.classList.remove('fa-show');
        modal.style.setProperty('display', 'none', 'important');
      }
    } catch (e) {
      showToast("⚠️ Errore durante la copia!");
    }
    document.body.removeChild(textarea);
  }

  function exportCSVContent(takenPlayers, settings) {
    if (!takenPlayers || takenPlayers.length === 0) {
      showToast("⚠️ Nessun giocatore preso nella rosa!");
      return;
    }

    const roleOrder = { P: 1, D: 2, C: 3, A: 4 };
    const sorted = [...takenPlayers].sort((a, b) => (roleOrder[a.ruolo] || 99) - (roleOrder[b.ruolo] || 99));
    const isBudgetOn = settings && settings.enableBudget === true;

    const headers = ["Ruolo", "Ruolo Mantra", "Nome", "Squadra", "Quotazione"];
    if (isBudgetOn) headers.push("Prezzo Pagato (cr)");

    const csvRows = [headers.join(";")];

    sorted.forEach(p => {
      const row = [
        `"${(p.ruolo || "").replace(/"/g, '""')}"`,
        `"${(p.rm || "").replace(/"/g, '""')}"`,
        `"${(p.nome || "").replace(/"/g, '""')}"`,
        `"${(p.squadra || "").replace(/"/g, '""')}"`,
        p.quotazione || 1
      ];
      if (isBudgetOn) {
        row.push(parseInt(p.price) || 0);
      }
      csvRows.push(row.join(";"));
    });

    const csvContent = "\uFEFF" + csvRows.join("\r\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "la_mia_rosa_fantacalcio.csv";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    showToast("📄 File CSV scaricato!");
    const modal = widgetEl.querySelector('#fa-export-modal');
    if (modal) {
      modal.classList.remove('fa-show');
      modal.style.setProperty('display', 'none', 'important');
    }
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' }[m]));
  }
})();
