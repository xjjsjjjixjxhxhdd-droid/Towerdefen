// ===== UI MANAGER =====

class UIManager {
    constructor(gameManager) {
        this.gameManager = gameManager;
        this.elements = {};
        this.towerButtons = [];
        this.selectedTowerButton = null;
        this.towerInfoPanel = null;
        this.notifications = [];
        
        this.init();
    }

    /**
     * Initialize UI Manager
     */
    init() {
        console.log('Initializing UI Manager...');
        
        this.cacheElements();
        this.setupTowerPanel();
        this.setupEventListeners();
        this.updateUI();
        
        console.log('UI Manager initialized');
    }

    /**
     * Cache DOM elements
     */
    cacheElements() {
        this.elements = {
            // Top Bar
            goldAmount: document.getElementById('goldAmount'),
            healthAmount: document.getElementById('healthAmount'),
            waveNumber: document.getElementById('waveNumber'),
            totalWaves: document.getElementById('totalWaves'),
            gameTime: document.getElementById('gameTime'),
            
            // Controls
            speedBtn: document.getElementById('speedBtn'),
            speedText: document.getElementById('speedText'),
            pauseBtn: document.getElementById('pauseBtn'),
            menuBtn: document.getElementById('menuBtn'),
            
            // Tower Panel
            towerList: document.getElementById('towerList'),
            
            // Tower Info Panel
            towerInfoPanel: document.getElementById('towerInfoPanel'),
            towerName: document.getElementById('towerName'),
            towerDamage: document.getElementById('towerDamage'),
            towerRange: document.getElementById('towerRange'),
            towerDPS: document.getElementById('towerDPS'),
            towerSpeed: document.getElementById('towerSpeed'),
            
            // Upgrade
            path1Level: document.getElementById('path1Level'),
            path2Level: document.getElementById('path2Level'),
            path1Cost: document.getElementById('path1Cost'),
            path2Cost: document.getElementById('path2Cost'),
            upgradePath1: document.getElementById('upgradePath1'),
            upgradePath2: document.getElementById('upgradePath2'),
            upgradeMaxPath1: document.getElementById('upgradeMaxPath1'),
            upgradeMaxPath2: document.getElementById('upgradeMaxPath2'),
            
            // Sell
            sellTower: document.getElementById('sellTower'),
            sellValue: document.getElementById('sellValue'),
            
            // Close
            closeTowerInfo: document.getElementById('closeTowerInfo'),
            
            // FPS
            fpsCounter: document.getElementById('fpsCounter'),
            
            // Pause Menu
            pauseMenu: document.getElementById('pauseMenu')
        };
    }

    /**
     * Setup tower panel with all towers
     */
    setupTowerPanel() {
        const towerList = this.elements.towerList;
        towerList.innerHTML = '';

        // Create tower buttons for each tower type
        Object.values(CONSTANTS.TOWERS).forEach(tower => {
            const towerItem = this.createTowerButton(tower);
            towerList.appendChild(towerItem);
            this.towerButtons.push({
                element: towerItem,
                config: tower
            });
        });
    }

    /**
     * Create tower button element
     */
    createTowerButton(towerConfig) {
        const towerItem = document.createElement('div');
        towerItem.className = 'tower-item';
        towerItem.dataset.towerId = towerConfig.id;

        // Tower icon
        const icon = document.createElement('div');
        icon.className = 'tower-icon';
        icon.style.background = CONSTANTS.COLORS.TOWER[towerConfig.id] || '#888';
        icon.textContent = this.getTowerIcon(towerConfig.id);

        // Tower info
        const info = document.createElement('div');
        info.className = 'tower-info';

        const name = document.createElement('h4');
        name.textContent = towerConfig.name;

        const desc = document.createElement('p');
        desc.textContent = towerConfig.description;

        const cost = document.createElement('div');
        cost.className = 'tower-cost';
        cost.textContent = `${Helpers.formatNumber(towerConfig.cost)}G`;

        info.appendChild(name);
        info.appendChild(desc);
        info.appendChild(cost);

        // Limit info
        if (towerConfig.limit !== Infinity) {
            const limit = document.createElement('div');
            limit.className = 'tower-limit';
            limit.textContent = `จำกัด: ${towerConfig.limit} units`;
            info.appendChild(limit);
        }

        towerItem.appendChild(icon);
        towerItem.appendChild(info);

        return towerItem;
    }

    /**
     * Get tower icon emoji
     */
    getTowerIcon(towerId) {
        const icons = {
            pistol: '🔫',
            smg: '🔫',
            minigun: '⚡',
            farm: '🌾',
            flamethrower: '🔥',
            commander: '⭐',
            dj: '🎵',
            bunker: '🏰',
            helicopter: '🚁',
            ac130: '✈️',
            battleship: '🚢',
            barracks: '🏛️'
        };
        return icons[towerId] || '🔷';
    }

    /**
     * Setup event listeners
     */
    setupEventListeners() {
        // Tower selection
        this.towerButtons.forEach(({ element, config }) => {
            element.addEventListener('click', () => {
                this.selectTower(config, element);
            });
        });

        // Tower info panel close
        if (this.elements.closeTowerInfo) {
            this.elements.closeTowerInfo.addEventListener('click', () => {
                this.hideTowerInfo();
            });
        }

        // Upgrade buttons
        if (this.elements.upgradePath1) {
            this.elements.upgradePath1.addEventListener('click', () => {
                this.upgradeTower(1, false);
            });
        }

        if (this.elements.upgradePath2) {
            this.elements.upgradePath2.addEventListener('click', () => {
                this.upgradeTower(2, false);
            });
        }

        if (this.elements.upgradeMaxPath1) {
            this.elements.upgradeMaxPath1.addEventListener('click', () => {
                this.upgradeTower(1, true);
            });
        }

        if (this.elements.upgradeMaxPath2) {
            this.elements.upgradeMaxPath2.addEventListener('click', () => {
                this.upgradeTower(2, true);
            });
        }

        // Sell button
        if (this.elements.sellTower) {
            this.elements.sellTower.addEventListener('click', () => {
                this.sellSelectedTower();
            });
        }

        // Canvas click for tower placement
        const canvas = document.getElementById('gameCanvas');
        if (canvas) {
            canvas.addEventListener('click', (e) => {
                this.handleCanvasClick(e);
            });

            canvas.addEventListener('mousemove', (e) => {
                this.handleCanvasMouseMove(e);
            });
        }
    }

    /**
     * Select tower for placement
     */
    selectTower(towerConfig, buttonElement) {
        // Check if can afford
        if (!GameConfig.canAffordTower(towerConfig)) {
            Helpers.showNotification('เงินไม่พอ!', 'error', 2000);
            Helpers.vibrate(100);
            return;
        }

        // Check tower limit
        if (!GameConfig.canPlaceTowerType(towerConfig)) {
            Helpers.showNotification(`วางได้สูงสุด ${towerConfig.limit} units`, 'warning', 2000);
            return;
        }

        // Deselect previous
        if (this.selectedTowerButton) {
            this.selectedTowerButton.classList.remove('selected');
        }

        // Select new
        this.selectedTowerButton = buttonElement;
        buttonElement.classList.add('selected');

        // Set in config
        GameConfig.selectedTower = towerConfig;
        GameConfig.placingTower = true;

        // Change cursor
        const canvas = document.getElementById('gameCanvas');
        if (canvas) {
            canvas.classList.add('placing-tower');
        }

        Helpers.showNotification(`เลือก ${towerConfig.name}`, 'info', 1500);
    }

    /**
     * Deselect tower
     */
    deselectTower() {
        if (this.selectedTowerButton) {
            this.selectedTowerButton.classList.remove('selected');
            this.selectedTowerButton = null;
        }

        GameConfig.selectedTower = null;
        GameConfig.placingTower = false;

        const canvas = document.getElementById('gameCanvas');
        if (canvas) {
            canvas.classList.remove('placing-tower');
        }
    }

    /**
     * Handle canvas click
     */
    handleCanvasClick(event) {
        if (!this.gameManager) return;

        const canvas = document.getElementById('gameCanvas');
        const pos = Helpers.getCanvasMousePos(canvas, event);

        // If placing tower
        if (GameConfig.placingTower && GameConfig.selectedTower) {
            this.gameManager.placeTower(pos.x, pos.y);
        }
        // If selecting existing tower
        else {
            this.gameManager.selectTowerAt(pos.x, pos.y);
        }
    }

    /**
     * Handle canvas mouse move
     */
    handleCanvasMouseMove(event) {
        if (!this.gameManager || !GameConfig.placingTower) return;

        const canvas = document.getElementById('gameCanvas');
        const pos = Helpers.getCanvasMousePos(canvas, event);

        // Update preview position
        this.gameManager.updateTowerPreview(pos.x, pos.y);
    }

    /**
     * Show tower info panel
     */
    showTowerInfo(tower) {
        const panel = this.elements.towerInfoPanel;
        if (!panel) return;

        GameConfig.selectedTowerInstance = tower;

        // Update tower info
        this.elements.towerName.textContent = tower.config.name;
        this.elements.towerDamage.textContent = Math.round(tower.damage);
        this.elements.towerRange.textContent = Math.round(tower.range);
        this.elements.towerDPS.textContent = Helpers.calculateDPS(tower.damage, tower.fireRate).toFixed(1);
        this.elements.towerSpeed.textContent = tower.fireRate.toFixed(2) + '/s';

        // Update upgrade info
        this.updateUpgradeInfo(tower);

        // Update sell value
        const sellValue = Helpers.calculateSellValue(tower.totalSpent);
        this.elements.sellValue.textContent = Helpers.formatNumber(sellValue);

        // Show panel
        panel.style.display = 'block';
        panel.classList.add('animate-slideInLeft');
    }

    /**
     * Hide tower info panel
     */
    hideTowerInfo() {
        const panel = this.elements.towerInfoPanel;
        if (!panel) return;

        panel.classList.remove('animate-slideInLeft');
        panel.classList.add('animate-slideOutLeft');

        setTimeout(() => {
            panel.style.display = 'none';
            panel.classList.remove('animate-slideOutLeft');
        }, 300);

        GameConfig.selectedTowerInstance = null;

        // Hide range indicator
        if (this.gameManager) {
            this.gameManager.hideRangeIndicator();
        }
    }

    /**
     * Update upgrade info
     */
    updateUpgradeInfo(tower) {
        // Path 1
        this.elements.path1Level.textContent = tower.upgrades.path1;
        const path1Cost = Helpers.calculateUpgradeCost(tower.config.cost, tower.upgrades.path1, 1);
        this.elements.path1Cost.textContent = Helpers.formatNumber(path1Cost);

        // Path 2
        this.elements.path2Level.textContent = tower.upgrades.path2;
        const path2Cost = Helpers.calculateUpgradeCost(tower.config.cost, tower.upgrades.path2, 2);
        this.elements.path2Cost.textContent = Helpers.formatNumber(path2Cost);

        // Check if can upgrade
        const canUpgradePath1 = this.canUpgradePath(tower, 1);
        const canUpgradePath2 = this.canUpgradePath(tower, 2);

        this.elements.upgradePath1.disabled = !canUpgradePath1 || GameConfig.gold < path1Cost;
        this.elements.upgradePath2.disabled = !canUpgradePath2 || GameConfig.gold < path2Cost;
        this.elements.upgradeMaxPath1.disabled = !canUpgradePath1;
        this.elements.upgradeMaxPath2.disabled = !canUpgradePath2;
    }

    /**
     * Check if can upgrade path
     */
    canUpgradePath(tower, path) {
        const currentLevel = path === 1 ? tower.upgrades.path1 : tower.upgrades.path2;
        const otherLevel = path === 1 ? tower.upgrades.path2 : tower.upgrades.path1;

        // Max level check
        if (currentLevel >= 5) return false;

        // Restriction check
        if (otherLevel > 3 && currentLevel >= 2) return false;

        return true;
    }

    /**
     * Upgrade tower
     */
    upgradeTower(path, maxUpgrade = false) {
        const tower = GameConfig.selectedTowerInstance;
        if (!tower || !this.gameManager) return;

        if (maxUpgrade) {
            this.gameManager.upgradeTowerMax(tower, path);
        } else {
            this.gameManager.upgradeTower(tower, path);
        }

        // Update UI
        this.updateUpgradeInfo(tower);
        this.updateUI();
    }

    /**
     * Sell selected tower
     */
    sellSelectedTower() {
        const tower = GameConfig.selectedTowerInstance;
        if (!tower || !this.gameManager) return;

        if (confirm(`ขาย ${tower.config.name} ในราคา ${Helpers.formatNumber(Helpers.calculateSellValue(tower.totalSpent))}G?`)) {
            this.gameManager.sellTower(tower);
            this.hideTowerInfo();
            this.updateUI();
        }
    }

    /**
     * Update all UI elements
     */
    updateUI() {
        // Update gold
        if (this.elements.goldAmount) {
            this.elements.goldAmount.textContent = Helpers.formatNumber(GameConfig.gold);
        }

        // Update health
        if (this.elements.healthAmount) {
            this.elements.healthAmount.textContent = GameConfig.health;
        }

        // Update wave
        if (this.elements.waveNumber) {
            this.elements.waveNumber.textContent = GameConfig.currentWave;
        }

        if (this.elements.totalWaves && GameConfig.currentDifficulty) {
            const difficulty = CONSTANTS.DIFFICULTY[GameConfig.currentDifficulty.toUpperCase()];
            this.elements.totalWaves.textContent = difficulty.waves === Infinity ? '∞' : difficulty.waves;
        }

        // Update tower buttons availability
        this.updateTowerButtons();
    }

    /**
     * Update tower buttons state
     */
    updateTowerButtons() {
        this.towerButtons.forEach(({ element, config }) => {
            const canAfford = GameConfig.canAffordTower(config);
            const canPlace = GameConfig.canPlaceTowerType(config);
            
            if (!canAfford || !canPlace) {
                element.classList.add('disabled');
            } else {
                element.classList.remove('disabled');
            }

            // Update limit display if exists
            if (config.limit !== Infinity) {
                const limitEl = element.querySelector('.tower-limit');
                if (limitEl) {
                    const count = GameConfig.getTowerCount(config.id);
                    limitEl.textContent = `${count}/${config.limit} units`;
                    
                    if (count >= config.limit) {
                        limitEl.style.color = '#FF4444';
                    } else {
                        limitEl.style.color = '';
                    }
                }
            }
        });
    }

    /**
     * Update game time display
     */
    updateGameTime(time) {
        if (this.elements.gameTime) {
            this.elements.gameTime.textContent = Helpers.formatTime(time);
        }
    }

    /**
     * Update FPS counter
     */
    updateFPS(fps) {
        if (this.elements.fpsCounter && GameConfig.settings.showFPS) {
            this.elements.fpsCounter.textContent = `FPS: ${Math.round(fps)}`;
            
            // Color based on performance
            if (fps >= 50) {
                this.elements.fpsCounter.style.color = '#4CAF50';
            } else if (fps >= 30) {
                this.elements.fpsCounter.style.color = '#FFA500';
            } else {
                this.elements.fpsCounter.style.color = '#FF4444';
            }
        }
    }

    /**
     * Update speed button
     */
    updateSpeedButton(speed) {
        if (this.elements.speedText) {
            this.elements.speedText.textContent = speed + 'x';
        }
    }

    /**
     * Show notification
     */
    showNotification(message, type = 'info', duration = 3000) {
        Helpers.showNotification(message, type, duration);
    }

    /**
     * Show wave announcement
     */
    showWaveAnnouncement(waveNumber) {
        const announcement = document.createElement('div');
        announcement.className = 'wave-indicator';
        announcement.textContent = `Wave ${waveNumber}`;
        document.body.appendChild(announcement);

        setTimeout(() => {
            announcement.remove();
        }, 2000);

        // Play sound
        Helpers.playSound('wave_start');
    }

    /**
     * Show wave complete
     */
    showWaveComplete(waveNumber, goldEarned) {
        const notification = document.createElement('div');
        notification.className = 'game-notification wave-complete';
        notification.innerHTML = `
            <h3>Wave ${waveNumber} Complete!</h3>
            <p>+${Helpers.formatNumber(goldEarned)}G</p>
        `;
        document.body.appendChild(notification);

        setTimeout(() => {
            notification.style.animation = 'fadeOut 0.5s ease';
            setTimeout(() => notification.remove(), 500);
        }, 2000);

        Helpers.playSound('wave_complete');
    }

    /**
     * Show damage number
     */
    showDamageNumber(x, y, damage, isCrit = false) {
        if (!GameConfig.settings.particleEffects) return;

        const damageEl = document.createElement('div');
        damageEl.className = 'damage-number' + (isCrit ? ' critical' : '');
        damageEl.textContent = Math.round(damage);
        damageEl.style.left = x + 'px';
        damageEl.style.top = y + 'px';
        
        document.body.appendChild(damageEl);

        setTimeout(() => {
            damageEl.remove();
        }, 1000);
    }

    /**
     * Show gold popup
     */
    showGoldPopup(x, y, amount) {
        if (!GameConfig.settings.particleEffects) return;

        const goldEl = document.createElement('div');
        goldEl.className = 'gold-popup';
        goldEl.textContent = '+' + Helpers.formatNumber(amount) + 'G';
        goldEl.style.left = x + 'px';
        goldEl.style.top = y + 'px';
        
        document.body.appendChild(goldEl);

        setTimeout(() => {
            goldEl.remove();
        }, 1500);
    }

    /**
     * Show game over screen
     */
    showGameOver(stats) {
        const gameOverScreen = document.createElement('div');
        gameOverScreen.className = 'game-over-screen';
        gameOverScreen.innerHTML = `
            <div class="game-over-content">
                <h2>GAME OVER</h2>
                <div class="game-over-stats">
                    <div class="game-over-stat">
                        <span>Wave Reached:</span>
                        <span>${stats.wave}</span>
                    </div>
                    <div class="game-over-stat">
                        <span>Score:</span>
                        <span>${Helpers.formatNumber(stats.score)}</span>
                    </div>
                    <div class="game-over-stat">
                        <span>Enemies Killed:</span>
                        <span>${Helpers.formatNumber(stats.enemiesKilled)}</span>
                    </div>
                    <div class="game-over-stat">
                        <span>Time Played:</span>
                        <span>${Helpers.formatTime(stats.timePlayed)}</span>
                    </div>
                </div>
                <div class="game-over-buttons">
                    <button class="btn btn-primary" id="retryBtn">Try Again</button>
                    <button class="btn btn-secondary" id="mainMenuBtn">Main Menu</button>
                </div>
            </div>
        `;

        document.body.appendChild(gameOverScreen);

        // Event listeners
        document.getElementById('retryBtn').addEventListener('click', () => {
            gameOverScreen.remove();
            if (this.gameManager) {
                this.gameManager.restart();
            }
        });

        document.getElementById('mainMenuBtn').addEventListener('click', () => {
            gameOverScreen.remove();
            window.location.reload();
        });

        Helpers.playSound('game_over');
    }

    /**
     * Show victory screen
     */
    showVictory(stats) {
        const victoryScreen = document.createElement('div');
        victoryScreen.className = 'victory-screen';
        victoryScreen.innerHTML = `
            <div class="victory-content">
                <h2>VICTORY!</h2>
                <div class="victory-stars">⭐⭐⭐</div>
                <div class="game-over-stats">
                    <div class="game-over-stat">
                        <span>Final Score:</span>
                        <span>${Helpers.formatNumber(stats.score)}</span>
                    </div>
                    <div class="game-over-stat">
                        <span>Total Gold Earned:</span>
                        <span>${Helpers.formatNumber(stats.goldEarned)}G</span>
                    </div>
                    <div class="game-over-stat">
                        <span>Enemies Defeated:</span>
                        <span>${Helpers.formatNumber(stats.enemiesKilled)}</span>
                    </div>
                    <div class="game-over-stat">
                        <span>Time:</span>
                        <span>${Helpers.formatTime(stats.timePlayed)}</span>
                    </div>
                </div>
                <div class="game-over-buttons">
                    <button class="btn btn-primary" id="playAgainBtn">Play Again</button>
                    <button class="btn btn-secondary" id="menuBtn">Main Menu</button>
                </div>
            </div>
        `;

        document.body.appendChild(victoryScreen);

        // Event listeners
        document.getElementById('playAgainBtn').addEventListener('click', () => {
            victoryScreen.remove();
            if (this.gameManager) {
                this.gameManager.restart();
            }
        });

        document.getElementById('menuBtn').addEventListener('click', () => {
            victoryScreen.remove();
            window.location.reload();
        });

        Helpers.playSound('victory');
    }

    /**
     * Show loading indicator
     */
    showLoading(message = 'Loading...') {
        const loading = document.createElement('div');
        loading.className = 'game-loading';
        loading.id = 'gameLoading';
        loading.innerHTML = `
            <div class="game-loading-spinner"></div>
            <div class="game-loading-text">${message}</div>
        `;
        document.body.appendChild(loading);
    }

    /**
     * Hide loading indicator
     */
    hideLoading() {
        const loading = document.getElementById('gameLoading');
        if (loading) {
            loading.remove();
        }
    }

    /**
     * Show tooltip
     */
    showTooltip(x, y, text) {
        // Remove existing tooltip
        this.hideTooltip();

        const tooltip = document.createElement('div');
        tooltip.className = 'game-tooltip';
        tooltip.id = 'gameTooltip';
        tooltip.textContent = text;
        tooltip.style.left = x + 'px';
        tooltip.style.top = (y - 40) + 'px';
        
        document.body.appendChild(tooltip);
    }

    /**
     * Hide tooltip
     */
    hideTooltip() {
        const tooltip = document.getElementById('gameTooltip');
        if (tooltip) {
            tooltip.remove();
        }
    }

    /**
     * Create particle effect
     */
    createParticle(x, y, type = 'fire') {
        if (!GameConfig.settings.particleEffects) return;

        const particle = document.createElement('div');
        particle.className = `particle ${type}`;
        particle.style.left = x + 'px';
        particle.style.top = y + 'px';
        particle.style.width = Helpers.randomInt(3, 8) + 'px';
        particle.style.height = particle.style.width;
        
        document.body.appendChild(particle);

        setTimeout(() => {
            particle.remove();
        }, type === 'smoke' ? 2000 : 1000);
    }

    /**
     * Create explosion effect
     */
    createExplosion(x, y, size = 60) {
        if (!GameConfig.settings.particleEffects) return;

        const explosion = document.createElement('div');
        explosion.className = 'explosion';
        explosion.style.left = (x - size / 2) + 'px';
        explosion.style.top = (y - size / 2) + 'px';
        explosion.style.width = size + 'px';
        explosion.style.height = size + 'px';
        
        document.body.appendChild(explosion);

        // Create particles
        for (let i = 0; i < 8; i++) {
            const angle = (Math.PI * 2 * i) / 8;
            const distance = Helpers.randomInt(20, 40);
            const px = x + Math.cos(angle) * distance;
            const py = y + Math.sin(angle) * distance;
            this.createParticle(px, py, 'fire');
        }

        setTimeout(() => {
            explosion.remove();
        }, 500);

        Helpers.playSound('explosion');
    }

    /**
     * Show combo indicator
     */
    showCombo(combo) {
        // Remove existing combo
        const existing = document.getElementById('comboIndicator');
        if (existing) existing.remove();

        const comboEl = document.createElement('div');
        comboEl.className = 'combo-indicator';
        comboEl.id = 'comboIndicator';
        comboEl.textContent = `${combo}x COMBO!`;
        
        document.body.appendChild(comboEl);

        setTimeout(() => {
            comboEl.style.animation = 'fadeOut 0.3s ease';
            setTimeout(() => comboEl.remove(), 300);
        }, 2000);
    }

    /**
     * Show achievement
     */
    showAchievement(title, description) {
        const achievement = document.createElement('div');
        achievement.className = 'achievement-popup';
        achievement.innerHTML = `
            <h4>🏆 ${title}</h4>
            <p>${description}</p>
        `;
        
        document.body.appendChild(achievement);

        setTimeout(() => {
            achievement.remove();
        }, 4000);

        Helpers.playSound('achievement');
        Helpers.vibrate(200);
    }

    /**
     * Update wave progress bar
     */
    updateWaveProgress(current, total) {
        let progressBar = document.getElementById('waveProgressBar');
        
        if (!progressBar) {
            progressBar = document.createElement('div');
            progressBar.className = 'wave-progress';
            progressBar.id = 'waveProgressBar';
            progressBar.innerHTML = `
                <div class="wave-progress-fill" id="waveProgressFill"></div>
                <div class="wave-progress-text" id="waveProgressText"></div>
            `;
            document.getElementById('gameScreen').appendChild(progressBar);
        }

        const fill = document.getElementById('waveProgressFill');
        const text = document.getElementById('waveProgressText');

        const percent = (current / total) * 100;
        fill.style.width = percent + '%';
        text.textContent = `${current}/${total} Enemies`;
    }

    /**
     * Hide wave progress bar
     */
    hideWaveProgress() {
        const progressBar = document.getElementById('waveProgressBar');
        if (progressBar) {
            progressBar.remove();
        }
    }

    /**
     * Flash screen effect
     */
    flashScreen(color = 'white', duration = 300) {
        const flash = document.createElement('div');
        flash.className = 'flash-effect';
        flash.style.background = color;
        
        document.body.appendChild(flash);

        setTimeout(() => {
            flash.remove();
        }, duration);
    }

    /**
     * Shake screen effect
     */
    shakeScreen() {
        const gameScreen = document.getElementById('gameScreen');
        if (gameScreen) {
            gameScreen.classList.add('screen-shake');
            setTimeout(() => {
                gameScreen.classList.remove('screen-shake');
            }, 500);
        }
        
        Helpers.vibrate(100);
    }

    /**
     * Clean up
     */
    destroy() {
        this.hideTooltip();
        this.hideLoading();
        this.hideWaveProgress();
        this.hideTowerInfo();
    }
}

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = UIManager;
}