// ===== TOWER SELECTION UI =====

class TowerSelectionUI {
    constructor(uiManager) {
        this.uiManager = uiManager;
        this.selectedTowerElement = null;
        this.hotkeys = ['Q', 'W', 'E', 'R', 'A', 'S', 'D', 'F', 'Z', 'X', 'C', 'V'];
        
        this.init();
    }

    /**
     * Initialize tower selection UI
     */
    init() {
        this.setupHotkeys();
        this.updateTowerCards();
    }

    /**
     * Setup keyboard hotkeys
     */
    setupHotkeys() {
        document.addEventListener('keydown', (e) => {
            // Ignore if typing in input
            if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') {
                return;
            }

            const key = e.key.toUpperCase();
            const index = this.hotkeys.indexOf(key);

            if (index !== -1 && index < this.uiManager.towerButtons.length) {
                const towerButton = this.uiManager.towerButtons[index];
                towerButton.element.click();
            }

            // ESC to cancel tower placement
            if (key === 'ESCAPE') {
                this.uiManager.deselectTower();
            }

            // Space to start wave
            if (key === ' ' && !GameConfig.placingTower) {
                e.preventDefault();
                this.uiManager.gameManager.waveManager.startNextWave();
            }
        });
    }

    /**
     * Update tower cards with hotkeys
     */
    updateTowerCards() {
        this.uiManager.towerButtons.forEach((button, index) => {
            if (index < this.hotkeys.length) {
                // Add hotkey indicator
                const hotkeyEl = document.createElement('div');
                hotkeyEl.className = 'tower-hotkey';
                hotkeyEl.textContent = this.hotkeys[index];
                hotkeyEl.style.cssText = `
                    position: absolute;
                    top: 5px;
                    right: 5px;
                    background: rgba(0, 0, 0, 0.7);
                    color: white;
                    padding: 3px 6px;
                    border-radius: 4px;
                    font-size: 10px;
                    font-weight: bold;
                `;
                button.element.appendChild(hotkeyEl);
            }
        });
    }

    /**
     * Show tower tooltip
     */
    showTowerTooltip(tower, x, y) {
        const tooltip = document.createElement('div');
        tooltip.className = 'tower-tooltip';
        tooltip.id = 'towerTooltip';
        
        const dps = Helpers.calculateDPS(tower.damage, tower.fireRate);
        
        tooltip.innerHTML = `
            <div class="tooltip-header">
                <span class="tooltip-icon">${this.uiManager.getTowerIcon(tower.id)}</span>
                <span class="tooltip-name">${tower.name}</span>
            </div>
            <div class="tooltip-stats">
                <div class="tooltip-stat">
                    <span>💰 Cost:</span>
                    <span>${Helpers.formatNumber(tower.cost)}G</span>
                </div>
                <div class="tooltip-stat">
                    <span>⚔️ Damage:</span>
                    <span>${tower.damage}</span>
                </div>
                <div class="tooltip-stat">
                    <span>🎯 Range:</span>
                    <span>${tower.range}</span>
                </div>
                <div class="tooltip-stat">
                    <span>⚡ Fire Rate:</span>
                    <span>${tower.fireRate.toFixed(2)}/s</span>
                </div>
                <div class="tooltip-stat">
                    <span>📊 DPS:</span>
                    <span>${dps.toFixed(1)}</span>
                </div>
                ${tower.canHitAir ? '<div class="tooltip-special">✈️ Can hit air units</div>' : ''}
                ${tower.limit !== Infinity ? `<div class="tooltip-special">⚠️ Limit: ${tower.limit}</div>` : ''}
            </div>
            <div class="tooltip-description">${tower.description}</div>
        `;

        tooltip.style.cssText = `
            position: fixed;
            left: ${x + 10}px;
            top: ${y}px;
            background: rgba(0, 0, 0, 0.95);
            color: white;
            padding: 15px;
            border-radius: 8px;
            border: 2px solid var(--accent-color);
            z-index: 10000;
            min-width: 250px;
            box-shadow: 0 8px 24px rgba(0, 0, 0, 0.5);
            pointer-events: none;
        `;

        document.body.appendChild(tooltip);
    }

    /**
     * Hide tower tooltip
     */
    hideTowerTooltip() {
        const tooltip = document.getElementById('towerTooltip');
        if (tooltip) {
            tooltip.remove();
        }
    }
}

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = TowerSelectionUI;
}