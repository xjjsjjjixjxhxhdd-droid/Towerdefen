// ===== GAME CONFIGURATION =====

const GameConfig = {
    // Current game settings
    settings: {
        theme: 'light',
        themeColor: '#4CAF50',
        autoSkipWave: false,
        gameSpeed: 1,
        musicVolume: 70,
        sfxVolume: 80,
        showFPS: true,
        particleEffects: true
    },

    // Current game state
    currentDifficulty: null,
    currentWave: 0,
    gold: 0,
    health: 100,
    score: 0,
    gameTime: 0,

    // Tower placement
    selectedTower: null,
    placingTower: false,
    selectedTowerInstance: null,

    // Game speed multipliers
    speedMultipliers: [1, 2, 3, 4],
    currentSpeedIndex: 0,

    /**
     * Initialize configuration
     */
    init() {
        this.loadSettings();
        this.applyTheme();
    },

    /**
     * Load settings from storage
     */
    loadSettings() {
        const saved = Storage.loadSettings();
        this.settings = { ...this.settings, ...saved };
    },

    /**
     * Save settings to storage
     */
    saveSettings() {
        Storage.saveSettings(this.settings);
    },

    /**
     * Apply theme
     */
    applyTheme() {
        const body = document.body;
        
        // Apply theme mode
        if (this.settings.theme === 'dark') {
            body.classList.add('dark-theme');
        } else {
            body.classList.remove('dark-theme');
        }

        // Apply theme color
        document.documentElement.style.setProperty('--accent-color', this.settings.themeColor);
        
        // Calculate hover color (slightly darker)
        const color = this.settings.themeColor;
        const hoverColor = this.adjustColor(color, -20);
        document.documentElement.style.setProperty('--accent-hover', hoverColor);
    },

    /**
     * Adjust color brightness
     */
    adjustColor(color, amount) {
        const num = parseInt(color.replace('#', ''), 16);
        const r = Math.max(0, Math.min(255, (num >>  16) + amount));
        const g = Math.max(0, Math.min(255, ((num >> 8) & 0x00FF) + amount));
        const b = Math.max(0, Math.min(255, (num & 0x0000FF) + amount));
        return '#' + (0x1000000 + (r << 16) + (g << 8) + b).toString(16).slice(1);
    },

    /**
     * Update setting
     */
    updateSetting(key, value) {
        this.settings[key] = value;
        this.saveSettings();
        
        // Apply changes immediately
        if (key === 'theme' || key === 'themeColor') {
            this.applyTheme();
        }
    },

    /**
     * Get current game speed
     */
    getGameSpeed() {
        return this.speedMultipliers[this.currentSpeedIndex];
    },

    /**
     * Cycle game speed
     */
    cycleGameSpeed() {
        this.currentSpeedIndex = (this.currentSpeedIndex + 1) % this.speedMultipliers.length;
        return this.getGameSpeed();
    },

    /**
     * Reset game state
     */
    resetGameState() {
        this.currentWave = 0;
        this.gold = 0;
        this.health = CONSTANTS.GAME.BASE_HEALTH;
        this.score = 0;
        this.gameTime = 0;
        this.selectedTower = null;
        this.placingTower = false;
        this.selectedTowerInstance = null;
        this.currentSpeedIndex = 0;
    },

    /**
     * Start new game
     */
    startNewGame(difficulty) {
        this.resetGameState();
        this.currentDifficulty = difficulty;
        
        const difficultyConfig = CONSTANTS.DIFFICULTY[difficulty.toUpperCase()];
        if (difficultyConfig) {
            this.gold = difficultyConfig.startGold;
        }
    },

    /**
     * Add gold
     */
    addGold(amount) {
        this.gold += amount;
        this.updateUI();
    },

    /**
     * Remove gold
     */
    removeGold(amount) {
        if (this.gold >= amount) {
            this.gold -= amount;
            this.updateUI();
            return true;
        }
        return false;
    },

    /**
     * Take damage
     */
    takeDamage(amount) {
        this.health = Math.max(0, this.health - amount);
        this.updateUI();
        
        if (this.health <= 0) {
            return true; // Game over
        }
        return false;
    },

    /**
     * Heal
     */
    heal(amount) {
        this.health = Math.min(CONSTANTS.GAME.BASE_HEALTH, this.health + amount);
        this.updateUI();
    },

    /**
     * Add score
     */
    addScore(points) {
        this.score += points;
        this.updateUI();
    },

    /**
     * Update UI elements
     */
    updateUI() {
        const goldEl = document.getElementById('goldAmount');
        const healthEl = document.getElementById('healthAmount');
        const waveEl = document.getElementById('waveNumber');
        
        if (goldEl) goldEl.textContent = Helpers.formatNumber(this.gold);
        if (healthEl) healthEl.textContent = this.health;
        if (waveEl) waveEl.textContent = this.currentWave;
    },

    /**
     * Update game time
     */
    updateGameTime(deltaTime) {
        this.gameTime += deltaTime;
        const timeEl = document.getElementById('gameTime');
        if (timeEl) {
            timeEl.textContent = Helpers.formatTime(this.gameTime);
        }
    },

    /**
     * Get tower count
     */
    getTowerCount(towerId) {
        // This will be implemented when we have tower management
        return 0;
    },

    /**
     * Can afford tower
     */
    canAffordTower(towerConfig) {
        return this.gold >= towerConfig.cost;
    },

    /**
     * Can place tower
     */
    canPlaceTowerType(towerConfig) {
        if (towerConfig.limit === Infinity) return true;
        return this.getTowerCount(towerConfig.id) < towerConfig.limit;
    },

    /**
     * Export game state
     */
    exportState() {
        return {
            difficulty: this.currentDifficulty,
            wave: this.currentWave,
            gold: this.gold,
            health: this.health,
            score: this.score,
            gameTime: this.gameTime,
            timestamp: Date.now()
        };
    },

    /**
     * Import game state
     */
    importState(state) {
        this.currentDifficulty = state.difficulty;
        this.currentWave = state.wave;
        this.gold = state.gold;
        this.health = state.health;
        this.score = state.score;
        this.gameTime = state.gameTime;
        this.updateUI();
    }
};

// Initialize on load
if (typeof window !== 'undefined') {
    window.addEventListener('DOMContentLoaded', () => {
        GameConfig.init();
    });
}

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = GameConfig;
}