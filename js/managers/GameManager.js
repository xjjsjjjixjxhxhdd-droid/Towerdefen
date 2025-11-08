// ===== GAME MANAGER =====

class GameManager {
    constructor() {
        this.canvas = null;
        this.ctx = null;
        this.uiManager = null;
        this.waveManager = null;
        
        this.towers = [];
        this.projectiles = [];
        this.particles = [];
        
        this.gameState = CONSTANTS.GAME_STATE.MENU;
        this.isPaused = false;
        this.gameSpeed = 1;
        
        this.lastTime = 0;
        this.deltaTime = 0;
        this.fps = 60;
        this.fpsCounter = 0;
        this.fpsTime = 0;
        
        this.occupiedCells = new Set();
        this.pathCells = new Set();
        
        this.stats = {
            enemiesKilled: 0,
            towersPlaced: 0,
            goldEarned: 0,
            damageDealt: 0
        };
    }

    /**
     * Initialize game
     */
    init() {
        console.log('Initializing Game Manager...');
        
        // Setup canvas
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.resizeCanvas();
        
        // Initialize managers
        this.uiManager = new UIManager(this);
        this.waveManager = new WaveManager(this);
        
        // Setup path
        this.setupPath();
        
        // Start game loop
        this.gameState = CONSTANTS.GAME_STATE.PLAYING;
        this.lastTime = performance.now();
        this.gameLoop();
        
        console.log('Game Manager initialized');
    }

    /**
     * Resize canvas
     */
    resizeCanvas() {
        const container = this.canvas.parentElement;
        this.canvas.width = container.clientWidth;
        this.canvas.height = container.clientHeight;
    }

    /**
     * Setup game path
     */
    setupPath() {
        // Simple path for now (will be expanded in later parts)
        const gridSize = CONSTANTS.GAME.GRID_SIZE;
        const path = [
            { x: 0, y: 10 },
            { x: 10, y: 10 },
            { x: 10, y: 5 },
            { x: 20, y: 5 },
            { x: 20, y: 15 },
            { x: 30, y: 15 }
        ];

        path.forEach(point => {
            const key = `${point.x},${point.y}`;
            this.pathCells.add(key);
        });

        this.path = path;
    }

    /**
     * Main game loop
     */
    gameLoop(currentTime = 0) {
        // Calculate delta time
        this.deltaTime = (currentTime - this.lastTime) / 1000;
        this.lastTime = currentTime;

        // Apply game speed
        const adjustedDelta = this.deltaTime * this.gameSpeed;

        // Update FPS
        this.updateFPS(this.deltaTime);

        // Clear canvas
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        // Draw background
        this.drawBackground();

        // Update and draw if not paused
        if (!this.isPaused && this.gameState === CONSTANTS.GAME_STATE.PLAYING) {
            this.update(adjustedDelta);
        }

        this.draw();

        // Continue loop
        requestAnimationFrame((time) => this.gameLoop(time));
    }

    /**
     * Update game state
     */
    update(deltaTime) {
        // Update game time
        GameConfig.updateGameTime(deltaTime);

        // Update wave manager
        this.waveManager.update(deltaTime);

        // Update towers
        this.updateTowers(deltaTime);

        // Update projectiles
        this.updateProjectiles(deltaTime);

        // Update particles
        this.updateParticles(deltaTime);

        // Update enemies
        this.updateEnemies(deltaTime);

        // Update UI
        this.uiManager.updateUI();
    }

    /**
     * Draw game
     */
    draw() {
        // Draw path
        this.drawPath();

        // Draw towers
        this.drawTowers();

        // Draw enemies
        this.drawEnemies();

        // Draw projectiles
        this.drawProjectiles();

        // Draw particles
        this.drawParticles();

        // Draw tower preview if placing
        if (GameConfig.placingTower) {
            this.drawTowerPreview();
        }

        // Draw range indicator if tower selected
        if (GameConfig.selectedTowerInstance) {
            this.drawRangeIndicator(GameConfig.selectedTowerInstance);
        }
    }

    /**
     * Draw background
     */
    drawBackground() {
        // Grass background
        this.ctx.fillStyle = '#2d5016';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // Grid (optional)
        if (GameConfig.settings.showGrid) {
            this.drawGrid();
        }
    }

    /**
     * Draw grid
     */
    drawGrid() {
        const gridSize = CONSTANTS.GAME.GRID_SIZE;
        this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
        this.ctx.lineWidth = 1;

        for (let x = 0; x < this.canvas.width; x += gridSize) {
            this.ctx.beginPath();
            this.ctx.moveTo(x, 0);
            this.ctx.lineTo(x, this.canvas.height);
            this.ctx.stroke();
        }

        for (let y = 0; y < this.canvas.height; y += gridSize) {
            this.ctx.beginPath();
            this.ctx.moveTo(0, y);
            this.ctx.lineTo(this.canvas.width, y);
            this.ctx.stroke();
        }
    }

    /**
     * Draw path
     */
    drawPath() {
        if (!this.path) return;

        const gridSize = CONSTANTS.GAME.GRID_SIZE;
        
        this.ctx.fillStyle = 'rgba(139, 69, 19, 0.5)';
        this.ctx.strokeStyle = 'rgba(139, 69, 19, 0.8)';
        this.ctx.lineWidth = 2;

        // Draw path segments
        this.ctx.beginPath();
        this.path.forEach((point, index) => {
            const x = point.x * gridSize + gridSize / 2;
            const y = point.y * gridSize + gridSize / 2;

            if (index === 0) {
                this.ctx.moveTo(x, y);
            } else {
                this.ctx.lineTo(x, y);
            }
        });
        this.ctx.stroke();

        // Draw path cells
        this.path.forEach(point => {
            const x = point.x * gridSize;
            const y = point.y * gridSize;
            this.ctx.fillRect(x, y, gridSize, gridSize);
        });
    }

    /**
     * Update towers
     */
    updateTowers(deltaTime) {
        this.towers.forEach(tower => {
            if (tower.update) {
                tower.update(deltaTime, this);
            }
        });
    }

    /**
     * Draw towers
     */
    drawTowers() {
        this.towers.forEach(tower => {
            if (tower.draw) {
                tower.draw(this.ctx);
            }
        });
    }

    /**
     * Update projectiles
     */
    updateProjectiles(deltaTime) {
        this.projectiles = this.projectiles.filter(projectile => {
            projectile.update(deltaTime, this);
            return projectile.active;
        });
    }

    /**
     * Draw projectiles
     */
    drawProjectiles() {
        this.projectiles.forEach(projectile => {
            projectile.draw(this.ctx);
        });
    }

    /**
     * Update particles
     */
    updateParticles(deltaTime) {
        this.particles = this.particles.filter(particle => {
            particle.life -= deltaTime;
            particle.update(deltaTime);
            return particle.life > 0;
        });
    }

    /**
     * Draw particles
     */
    drawParticles() {
        this.particles.forEach(particle => {
            particle.draw(this.ctx);
        });
    }

    /**
     * Update enemies
     */
    updateEnemies(deltaTime) {
        const enemies = this.waveManager.getActiveEnemies();
        
        enemies.forEach(enemy => {
            // Update effects
            this.waveManager.updateEnemyEffects(enemy, deltaTime);

            // Move enemy along path
            this.moveEnemyAlongPath(enemy, deltaTime);

            // Check if reached end
            if (enemy.pathProgress >= 1.0) {
                this.waveManager.onEnemyReachedEnd(enemy);
            }
        });
    }

    /**
     * Move enemy along path
     */
    moveEnemyAlongPath(enemy, deltaTime) {
        if (!this.path || this.path.length < 2) return;

        const speed = this.waveManager.getEnemySpeed(enemy);
        const gridSize = CONSTANTS.GAME.GRID_SIZE;
        
        // Calculate total path length
        let totalLength = 0;
        for (let i = 1; i < this.path.length; i++) {
            const dx = (this.path[i].x - this.path[i - 1].x) * gridSize;
            const dy = (this.path[i].y - this.path[i - 1].y) * gridSize;
            totalLength += Math.sqrt(dx * dx + dy * dy);
        }

        // Move along path
        const moveDistance = speed * deltaTime * 50; // 50 pixels per second per speed unit
        enemy.pathProgress += moveDistance / totalLength;
        enemy.pathProgress = Math.min(1.0, enemy.pathProgress);

        // Calculate position
        let currentLength = 0;
        const targetLength = enemy.pathProgress * totalLength;

        for (let i = 1; i < this.path.length; i++) {
            const p1 = this.path[i - 1];
            const p2 = this.path[i];
            
            const dx = (p2.x - p1.x) * gridSize;
            const dy = (p2.y - p1.y) * gridSize;
            const segmentLength = Math.sqrt(dx * dx + dy * dy);

            if (currentLength + segmentLength >= targetLength) {
                const t = (targetLength - currentLength) / segmentLength;
                enemy.position.x = (p1.x * gridSize + gridSize / 2) + dx * t;
                enemy.position.y = (p1.y * gridSize + gridSize / 2) + dy * t;
                break;
            }

            currentLength += segmentLength;
        }
    }

    /**
     * Draw enemies
     */
    drawEnemies() {
        const enemies = this.waveManager.getActiveEnemies();
        
        enemies.forEach(enemy => {
            // Draw enemy
            const color = CONSTANTS.COLORS.ENEMY[enemy.type] || '#FF0000';
            const size = enemy.config.id === 'BOSS' ? 30 : 20;

            this.ctx.fillStyle = color;
            this.ctx.beginPath();
            this.ctx.arc(enemy.position.x, enemy.position.y, size / 2, 0, Math.PI * 2);
            this.ctx.fill();

            // Draw health bar
            this.drawEnemyHealthBar(enemy, size);

            // Draw effects
            this.drawEnemyEffects(enemy);
        });
    }

    /**
     * Draw enemy health bar
     */
    drawEnemyHealthBar(enemy, size) {
        const barWidth = size + 10;
        const barHeight = 4;
        const x = enemy.position.x - barWidth / 2;
        const y = enemy.position.y - size / 2 - 10;

        const healthPercent = enemy.health / enemy.maxHealth;

        // Background
        this.ctx.fillStyle = '#333333';
        this.ctx.fillRect(x, y, barWidth, barHeight);

        // Health
        const healthColor = healthPercent > 0.5 ? '#4CAF50' : 
                           healthPercent > 0.25 ? '#FFA500' : '#FF4444';
        this.ctx.fillStyle = healthColor;
        this.ctx.fillRect(x, y, barWidth * healthPercent, barHeight);
    }

    /**
     * Draw enemy effects
     */
    drawEnemyEffects(enemy) {
        enemy.effects.forEach((effect, index) => {
            const iconSize = 12;
            const x = enemy.position.x + 15 + (index * 15);
            const y = enemy.position.y - 15;

            let icon = '';
            let color = '';

            switch (effect.type) {
                case 'slow':
                    icon = '❄️';
                    color = '#00BFFF';
                    break;
                case 'burn':
                    icon = '🔥';
                    color = '#FF4500';
                    break;
                case 'freeze':
                    icon = '🧊';
                    color = '#00CED1';
                    break;
                case 'stun':
                    icon = '⚡';
                    color = '#FFD700';
                    break;
            }

            this.ctx.font = `${iconSize}px Arial`;
            this.ctx.fillText(icon, x, y);
        });
    }

    /**
     * Draw tower preview
     */
    drawTowerPreview() {
        // Will be implemented with tower placement
                const tower = GameConfig.selectedTower;
        if (!tower) return;

        const canvas = this.canvas;
        const mousePos = this.mousePosition || { x: 0, y: 0 };

        // Snap to grid
        const gridPos = Helpers.getGridPosition(
            mousePos.x,
            mousePos.y,
            CONSTANTS.GAME.GRID_SIZE
        );

        // Check if valid placement
        const isValid = Helpers.canPlaceTower(
            gridPos.x,
            gridPos.y,
            CONSTANTS.GAME.GRID_SIZE,
            this.occupiedCells,
            this.pathCells
        );

        // Draw tower preview
        const size = CONSTANTS.GAME.GRID_SIZE * 0.8;
        this.ctx.fillStyle = isValid ? 
            'rgba(76, 175, 80, 0.5)' : 
            'rgba(255, 68, 68, 0.5)';
        
        this.ctx.fillRect(
            gridPos.x - size / 2,
            gridPos.y - size / 2,
            size,
            size
        );

        // Draw range circle
        this.ctx.strokeStyle = isValid ? 
            'rgba(76, 175, 80, 0.5)' : 
            'rgba(255, 68, 68, 0.5)';
        this.ctx.lineWidth = 2;
        this.ctx.setLineDash([5, 5]);
        this.ctx.beginPath();
        this.ctx.arc(gridPos.x, gridPos.y, tower.range, 0, Math.PI * 2);
        this.ctx.stroke();
        this.ctx.setLineDash([]);

        // Draw tower icon
        this.ctx.fillStyle = CONSTANTS.COLORS.TOWER[tower.id] || '#888';
        this.ctx.font = '24px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
        this.ctx.fillText(
            this.uiManager.getTowerIcon(tower.id),
            gridPos.x,
            gridPos.y
        );
    }

    /**
     * Update tower preview position
     */
    updateTowerPreview(x, y) {
        this.mousePosition = { x, y };
    }

    /**
     * Place tower
     */
    placeTower(x, y) {
        const tower = GameConfig.selectedTower;
        if (!tower) return false;

        // Snap to grid
        const gridPos = Helpers.getGridPosition(
            x,
            y,
            CONSTANTS.GAME.GRID_SIZE
        );

        // Check if valid placement
        if (!Helpers.canPlaceTower(
            gridPos.x,
            gridPos.y,
            CONSTANTS.GAME.GRID_SIZE,
            this.occupiedCells,
            this.pathCells
        )) {
            Helpers.showNotification('ไม่สามารถวางที่นี่ได้!', 'error', 2000);
            Helpers.vibrate(100);
            return false;
        }

        // Check if can afford
        if (!GameConfig.removeGold(tower.cost)) {
            Helpers.showNotification('เงินไม่พอ!', 'error', 2000);
            Helpers.vibrate(100);
            return false;
        }

        // Create tower instance (will be implemented in tower classes)
        const towerInstance = this.createTowerInstance(tower, gridPos.x, gridPos.y);
        
        if (!towerInstance) {
            GameConfig.addGold(tower.cost); // Refund
            return false;
        }

        // Add to towers array
        this.towers.push(towerInstance);

        // Mark cell as occupied
        const cellKey = `${gridPos.gridX},${gridPos.gridY}`;
        this.occupiedCells.add(cellKey);

        // Update stats
        this.stats.towersPlaced++;

        // Deselect tower
        this.uiManager.deselectTower();

        // Show notification
        Helpers.showNotification(`วาง ${tower.name} แล้ว!`, 'success', 1500);

        // Update UI
        this.uiManager.updateUI();

        return true;
    }

    /**
     * Create tower instance (placeholder)
     */
    createTowerInstance(config, x, y) {
        // This will be replaced with actual tower classes in next parts
        return {
            id: `tower_${Date.now()}_${Math.random()}`,
            config: config,
            x: x,
            y: y,
            damage: config.damage,
            fireRate: config.fireRate,
            range: config.range,
            canHitAir: config.canHitAir,
            upgrades: {
                path1: 0,
                path2: 0
            },
            totalSpent: config.cost,
            cooldown: 0,
            target: null,
            
            update: function(deltaTime, gameManager) {
                // Basic tower logic
                this.cooldown -= deltaTime;

                if (this.cooldown <= 0) {
                    // Find target
                    this.target = gameManager.waveManager.getClosestEnemy(
                        this.x,
                        this.y,
                        this.range,
                        this.canHitAir
                    );

                    if (this.target) {
                        // Shoot
                        gameManager.createProjectile(this, this.target);
                        this.cooldown = 1 / this.fireRate;
                    }
                }
            },

            draw: function(ctx) {
                const size = 30;
                
                // Draw tower
                ctx.fillStyle = CONSTANTS.COLORS.TOWER[this.config.id] || '#888';
                ctx.fillRect(
                    this.x - size / 2,
                    this.y - size / 2,
                    size,
                    size
                );

                // Draw icon
                ctx.fillStyle = '#FFFFFF';
                ctx.font = '20px Arial';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText(
                    gameManager.uiManager.getTowerIcon(this.config.id),
                    this.x,
                    this.y
                );
            }
        };
    }

    /**
     * Create projectile
     */
    createProjectile(tower, target) {
        const projectile = {
            x: tower.x,
            y: tower.y,
            targetX: target.position.x,
            targetY: target.position.y,
            target: target,
            damage: tower.damage,
            speed: 300, // pixels per second
            active: true,

            update: function(deltaTime, gameManager) {
                if (!this.target.alive) {
                    this.active = false;
                    return;
                }

                // Update target position
                this.targetX = this.target.position.x;
                this.targetY = this.target.position.y;

                // Move towards target
                const dx = this.targetX - this.x;
                const dy = this.targetY - this.y;
                const distance = Math.sqrt(dx * dx + dy * dy);

                if (distance < 5) {
                    // Hit target
                    gameManager.waveManager.damageEnemy(this.target, this.damage);
                    this.active = false;
                } else {
                    const moveDistance = this.speed * deltaTime;
                    this.x += (dx / distance) * moveDistance;
                    this.y += (dy / distance) * moveDistance;
                }
            },

            draw: function(ctx) {
                ctx.fillStyle = '#FFD700';
                ctx.beginPath();
                ctx.arc(this.x, this.y, 4, 0, Math.PI * 2);
                ctx.fill();
            }
        };

        this.projectiles.push(projectile);
    }

    /**
     * Select tower at position
     */
    selectTowerAt(x, y) {
        // Find tower at position
        const tower = this.towers.find(t => {
            const size = 30;
            return x >= t.x - size / 2 && x <= t.x + size / 2 &&
                   y >= t.y - size / 2 && y <= t.y + size / 2;
        });

        if (tower) {
            this.uiManager.showTowerInfo(tower);
            this.showRangeIndicator(tower);
        } else {
            this.uiManager.hideTowerInfo();
        }
    }

    /**
     * Show range indicator
     */
    showRangeIndicator(tower) {
        this.rangeIndicatorTower = tower;
    }

    /**
     * Hide range indicator
     */
    hideRangeIndicator() {
        this.rangeIndicatorTower = null;
    }

    /**
     * Draw range indicator
     */
    drawRangeIndicator(tower) {
        this.ctx.strokeStyle = 'rgba(76, 175, 80, 0.5)';
        this.ctx.lineWidth = 2;
        this.ctx.setLineDash([5, 5]);
        this.ctx.beginPath();
        this.ctx.arc(tower.x, tower.y, tower.range, 0, Math.PI * 2);
        this.ctx.stroke();
        this.ctx.setLineDash([]);
    }

    /**
     * Upgrade tower
     */
    upgradeTower(tower, path) {
        const currentLevel = path === 1 ? tower.upgrades.path1 : tower.upgrades.path2;
        const cost = Helpers.calculateUpgradeCost(tower.config.cost, currentLevel, path);

        // Check if can upgrade
        if (!this.uiManager.canUpgradePath(tower, path)) {
            Helpers.showNotification('ไม่สามารถอัพเกรดได้!', 'warning', 2000);
            return false;
        }

        // Check if can afford
        if (!GameConfig.removeGold(cost)) {
            Helpers.showNotification('เงินไม่พอ!', 'error', 2000);
            return false;
        }

        // Apply upgrade
        if (path === 1) {
            tower.upgrades.path1++;
            const bonuses = CONSTANTS.UPGRADE.PATH1.bonuses;
            const level = tower.upgrades.path1 - 1;
            
            tower.fireRate *= bonuses.fireRateMultiplier[level];
            tower.range += bonuses.rangeBonus[level];
        } else {
            tower.upgrades.path2++;
            const bonuses = CONSTANTS.UPGRADE.PATH2.bonuses;
            const level = tower.upgrades.path2 - 1;
            
            tower.damage *= bonuses.damageMultiplier[level];
            tower.range += bonuses.rangeBonus[level];
        }

        tower.totalSpent += cost;

        // Show effect
        this.uiManager.createParticle(tower.x, tower.y, 'spark');
        Helpers.showNotification(`อัพเกรดสำเร็จ!`, 'success', 1500);

        return true;
    }

    /**
     * Upgrade tower to max
     */
    upgradeTowerMax(tower, path) {
        let upgraded = 0;
        
        while (this.uiManager.canUpgradePath(tower, path)) {
            const currentLevel = path === 1 ? tower.upgrades.path1 : tower.upgrades.path2;
            const cost = Helpers.calculateUpgradeCost(tower.config.cost, currentLevel, path);
            
            if (GameConfig.gold < cost) break;
            
            if (this.upgradeTower(tower, path)) {
                upgraded++;
            } else {
                break;
            }
        }

        if (upgraded > 0) {
            Helpers.showNotification(`อัพเกรด ${upgraded} ครั้ง!`, 'success', 2000);
        }
    }

    /**
     * Sell tower
     */
    sellTower(tower) {
        const sellValue = Helpers.calculateSellValue(tower.totalSpent);
        
        // Remove from towers array
        const index = this.towers.indexOf(tower);
        if (index > -1) {
            this.towers.splice(index, 1);
        }

        // Free up cell
        const gridPos = Helpers.getGridPosition(
            tower.x,
            tower.y,
            CONSTANTS.GAME.GRID_SIZE
        );
        const cellKey = `${gridPos.gridX},${gridPos.gridY}`;
        this.occupiedCells.delete(cellKey);

        // Refund gold
        GameConfig.addGold(sellValue);

        // Show notification
        Helpers.showNotification(`ขาย ${tower.config.name} ได้ ${Helpers.formatNumber(sellValue)}G`, 'info', 2000);

        return true;
    }

    /**
     * Update FPS counter
     */
    updateFPS(deltaTime) {
        this.fpsCounter++;
        this.fpsTime += deltaTime;

        if (this.fpsTime >= 1.0) {
            this.fps = this.fpsCounter;
            this.fpsCounter = 0;
            this.fpsTime = 0;

            this.uiManager.updateFPS(this.fps);
        }
    }

    /**
     * Toggle pause
     */
    togglePause() {
        this.isPaused = !this.isPaused;
        
        if (this.isPaused) {
            this.uiManager.elements.pauseMenu.style.display = 'flex';
        } else {
            this.uiManager.elements.pauseMenu.style.display = 'none';
        }
    }

    /**
     * Change game speed
     */
    changeSpeed() {
        this.gameSpeed = GameConfig.cycleGameSpeed();
        this.uiManager.updateSpeedButton(this.gameSpeed);
    }

    /**
     * Enemy spawn callback
     */
    onEnemySpawn(enemy) {
        // Set initial position
        if (this.path && this.path.length > 0) {
            const gridSize = CONSTANTS.GAME.GRID_SIZE;
            enemy.position.x = this.path[0].x * gridSize + gridSize / 2;
            enemy.position.y = this.path[0].y * gridSize + gridSize / 2;
        }
    }

    /**
     * Game over
     */
    onGameOver() {
        this.gameState = CONSTANTS.GAME_STATE.GAME_OVER;
        this.isPaused = true;

        const stats = {
            wave: GameConfig.currentWave,
            score: GameConfig.score,
            enemiesKilled: this.stats.enemiesKilled,
            timePlayed: GameConfig.gameTime
        };

        this.uiManager.showGameOver(stats);

        // Save high score
        Helpers.saveHighScore(GameConfig.currentDifficulty, GameConfig.score);
    }

    /**
     * Victory
     */
    onVictory() {
        this.gameState = CONSTANTS.GAME_STATE.VICTORY;
        this.isPaused = true;

        const stats = {
            score: GameConfig.score,
            goldEarned: this.stats.goldEarned,
            enemiesKilled: this.stats.enemiesKilled,
            timePlayed: GameConfig.gameTime
        };

        this.uiManager.showVictory(stats);

        // Save high score
        Helpers.saveHighScore(GameConfig.currentDifficulty, GameConfig.score);
    }

    /**
     * Restart game
     */
        restart() {
        // Reset game state
        GameConfig.resetGameState();
        
        // Clear arrays
        this.towers = [];
        this.projectiles = [];
        this.particles = [];
        this.occupiedCells.clear();
        
        // Reset stats
        this.stats = {
            enemiesKilled: 0,
            towersPlaced: 0,
            goldEarned: 0,
            damageDealt: 0
        };
        
        // Reset managers
        this.waveManager.reset();
        
        // Reset game state
        this.gameState = CONSTANTS.GAME_STATE.PLAYING;
        this.isPaused = false;
        this.gameSpeed = 1;
        
        // Start first wave
        this.waveManager.startNextWave();
        
        // Update UI
        this.uiManager.updateUI();
        
        Helpers.showNotification('เริ่มเกมใหม่!', 'info', 2000);
    }

    /**
     * Clean up
     */
    destroy() {
        this.isPaused = true;
        this.gameState = CONSTANTS.GAME_STATE.MENU;
        
        if (this.uiManager) {
            this.uiManager.destroy();
        }
    }
}

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = GameManager;
}    /**
     * Initialize game (อัพเดทฟังก์ชันเดิม)
     */
    init() {
        console.log('Initializing Game Manager...');
        
        // Setup canvas
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.resizeCanvas();
        
        // Initialize systems
        this.pathSystem = new PathSystem();
        this.pathSystem.createDefaultPaths(this.canvas.width, this.canvas.height);
        this.currentPath = this.pathSystem.setCurrentPath('map1');
        
        this.projectileSystem = new ProjectileSystem(this);
        this.upgradeSystem = new UpgradeSystem();
        this.buffSystem = new BuffSystem(this);
        this.macroSystem = new MacroSystem(this);
        
        // Initialize managers
        this.uiManager = new UIManager(this);
        this.waveManager = new WaveManager(this);
        
        // Setup path cells
        this.pathCells = this.pathSystem.getPathCells(
            this.currentPath,
            CONSTANTS.GAME.GRID_SIZE
        );
        
        // Start game loop
        this.gameState = CONSTANTS.GAME_STATE.PLAYING;
        this.lastTime = performance.now();
        this.gameLoop();
        
        console.log('Game Manager initialized');
    }

    /**
     * Update game state (อัพเดทฟังก์ชันเดิม)
     */
    update(deltaTime) {
        // Update game time
        GameConfig.updateGameTime(deltaTime);

        // Update wave manager
        this.waveManager.update(deltaTime);

        // Update buff system
        this.buffSystem.update(deltaTime);

        // Update towers
        this.updateTowers(deltaTime);

        // Update projectile system
        this.projectileSystem.update(deltaTime);

        // Update particles
        this.updateParticles(deltaTime);

        // Update enemies
        this.updateEnemies(deltaTime);

        // Update UI
        this.uiManager.updateUI();
    }

    /**
     * Draw game (อัพเดทฟังก์ชันเดิม)
     */
    draw() {
        // Draw path
        this.pathSystem.drawPath(this.ctx, this.currentPath);

        // Draw towers
        this.drawTowers();

        // Draw enemies
        this.drawEnemies();

        // Draw projectile system
        this.projectileSystem.draw(this.ctx);

        // Draw particles
        this.drawParticles();

        // Draw buff system
        this.buffSystem.draw(this.ctx);

        // Draw tower preview if placing
        if (GameConfig.placingTower) {
            this.drawTowerPreview();
        }

        // Draw range indicator if tower selected
        if (GameConfig.selectedTowerInstance) {
            this.drawRangeIndicator(GameConfig.selectedTowerInstance);
        }
    }

    /**
     * Move enemy along path (อัพเดทฟังก์ชันเดิม)
     */
    moveEnemyAlongPath(enemy, deltaTime) {
        if (!this.currentPath) return;

        const speed = this.waveManager.getEnemySpeed(enemy);
        
        // Calculate movement
        const moveDistance = speed * deltaTime * 50;
        const pathLength = this.currentPath.totalLength;
        
        enemy.pathProgress += moveDistance / pathLength;
        enemy.pathProgress = Math.min(1.0, enemy.pathProgress);

        // Get position on path
        const position = this.pathSystem.getPositionOnPath(
            this.currentPath,
            enemy.pathProgress
        );

        enemy.position.x = position.x;
        enemy.position.y = position.y;
        enemy.angle = position.angle;
    }

    /**
     * Create projectile (อัพเดทฟังก์ชันเดิม)
     */
    createProjectile(tower, target) {
        // Determine projectile type based on tower
        let projectileType = 'BULLET';
        
        if (tower.config.id === 'minigun') {
            projectileType = 'BULLET';
        } else if (tower.config.id === 'flamethrower') {
            projectileType = 'FLAME';
        } else if (tower.config.id === 'bunker' || tower.config.id === 'battleship') {
            projectileType = 'CANNON';
        }

        // Get buffed damage
        const buffedDamage = this.buffSystem.getBuffedStat(
            tower,
            'damage',
            tower.damage
        );

        this.projectileSystem.createProjectile({
            type: projectileType,
            x: tower.x,
            y: tower.y,
            targetX: target.position.x,
            targetY: target.position.y,
            target: target,
            damage: buffedDamage,
            armorPenetration: tower.armorPenetration || 0
        });
    }

    /**
     * Upgrade tower (อัพเดทฟังก์ชันเดิม)
     */
    upgradeTower(tower, path) {
        const currentLevel = path === 1 ? tower.upgrades.path1 : tower.upgrades.path2;
        
        // Get upgrade cost with discount
        let cost = Helpers.calculateUpgradeCost(tower.config.cost, currentLevel, path);
        
        // Apply DJ discount if available
        const buffSummary = this.buffSystem.getBuffSummary(tower);
        if (buffSummary.upgradeDiscount > 0) {
            cost = Math.floor(cost * (1 - buffSummary.upgradeDiscount));
        }

        // Check if can upgrade
        if (!this.uiManager.canUpgradePath(tower, path)) {
            Helpers.showNotification('ไม่สามารถอัพเกรดได้!', 'warning', 2000);
            return false;
        }

        // Check if can afford
        if (!GameConfig.removeGold(cost)) {
            Helpers.showNotification('เงินไม่พอ!', 'error', 2000);
            return false;
        }

        // Apply upgrade using upgrade system
        this.upgradeSystem.applyUpgrade(tower, path, currentLevel);

        // Update tower upgrade level
        if (path === 1) {
            tower.upgrades.path1++;
        } else {
            tower.upgrades.path2++;
        }

        tower.totalSpent += cost;

        // Record action if recording macro
        if (this.macroSystem.recording) {
            this.macroSystem.recordAction({
                type: 'upgradeTower',
                data: {
                    towerId: tower.id,
                    path: path
                }
            });
        }

        // Show effect
        this.uiManager.createParticle(tower.x, tower.y, 'spark');
        Helpers.showNotification(`อัพเกรดสำเร็จ!`, 'success', 1500);

        return true;
    }

    /**
     * Place tower (อัพเดทฟังก์ชันเดิม)
     */
    placeTower(x, y) {
        const tower = GameConfig.selectedTower;
        if (!tower) return false;

        // Snap to grid
        const gridPos = Helpers.getGridPosition(
            x,
            y,
            CONSTANTS.GAME.GRID_SIZE
        );

        // Check if valid placement
        if (!Helpers.canPlaceTower(
            gridPos.x,
            gridPos.y,
            CONSTANTS.GAME.GRID_SIZE,
            this.occupiedCells,
            this.pathCells
        )) {
            Helpers.showNotification('ไม่สามารถวางที่นี่ได้!', 'error', 2000);
            Helpers.vibrate(100);
            return false;
        }

        // Check if can afford
        if (!GameConfig.removeGold(tower.cost)) {
            Helpers.showNotification('เงินไม่พอ!', 'error', 2000);
            Helpers.vibrate(100);
            return false;
        }

        // Create tower instance
        const towerInstance = this.createTowerInstance(tower, gridPos.x, gridPos.y);
        
        if (!towerInstance) {
            GameConfig.addGold(tower.cost);
            return false;
        }

        // Add to towers array
        this.towers.push(towerInstance);

        // Mark cell as occupied
        const cellKey = `${gridPos.gridX},${gridPos.gridY}`;
        this.occupiedCells.add(cellKey);

        // Update stats
        this.stats.towersPlaced++;

        // Record action if recording macro
        if (this.macroSystem.recording) {
            this.macroSystem.recordAction({
                type: 'placeTower',
                data: {
                    towerId: tower.id,
                    x: gridPos.x,
                    y: gridPos.y
                }
            });
        }

        // Deselect tower
        this.uiManager.deselectTower();

        // Show notification
        Helpers.showNotification(`วาง ${tower.name} แล้ว!`, 'success', 1500);

        // Update UI
        this.uiManager.updateUI();

        return true;
    }

    /**
     * Update towers (อัพเดทฟังก์ชันเดิม)
     */
    updateTowers(deltaTime) {
        this.towers.forEach(tower => {
            // Get buffed fire rate
            const buffedFireRate = this.buffSystem.getBuffedStat(
                tower,
                'fireRate',
                tower.fireRate
            );

            tower.cooldown -= deltaTime * buffedFireRate;

            if (tower.cooldown <= 0) {
                // Find target
                tower.target = this.waveManager.getClosestEnemy(
                    tower.x,
                    tower.y,
                    tower.range,
                    tower.canHitAir
                );

                if (tower.target) {
                    // Shoot
                    this.createProjectile(tower, tower.target);
                    tower.cooldown = 1;
                }
            }

            // Update custom tower logic
            if (tower.update) {
                tower.update(deltaTime, this);
            }
        });
    }    /**
     * Create tower instance (อัพเดทฟังก์ชันเดิม)
     */
    createTowerInstance(config, x, y) {
        let tower = null;

        switch (config.id) {
            case 'pistol':
                tower = new PistolTower(x, y);
                break;
            case 'smg':
                tower = new SMGTower(x, y);
                break;
            case 'minigun':
                tower = new MinigunTower(x, y);
                break;
            case 'farm':
                tower = new FarmTower(x, y);
                break;
            case 'flamethrower':
                tower = new FlamethrowerTower(x, y);
                break;
            case 'commander':
                tower = new CommanderTower(x, y);
                break;
            case 'dj':
                tower = new DJTower(x, y);
                break;
            case 'bunker':
                tower = new BunkerTower(x, y);
                break;
            // More towers will be added in next part
            default:
                console.error(`Unknown tower type: ${config.id}`);
                return null;
        }

        return tower;
    }    /**
     * Create tower instance (อัพเดทฟังก์ชันเดิม - เพิ่ม Special Towers)
     */
    createTowerInstance(config, x, y) {
        let tower = null;

        switch (config.id) {
            case 'pistol':
                tower = new PistolTower(x, y);
                break;
            case 'smg':
                tower = new SMGTower(x, y);
                break;
            case 'minigun':
                tower = new MinigunTower(x, y);
                break;
            case 'farm':
                tower = new FarmTower(x, y);
                break;
            case 'flamethrower':
                tower = new FlamethrowerTower(x, y);
                break;
            case 'commander':
                tower = new CommanderTower(x, y);
                break;
            case 'dj':
                tower = new DJTower(x, y);
                break;
            case 'bunker':
                tower = new BunkerTower(x, y);
                break;
            case 'helicopter':
                tower = new HelicopterTower(x, y);
                break;
            case 'ac130':
                tower = new AC130Tower(x, y);
                break;
            case 'battleship':
                tower = new BattleshipTower(x, y);
                break;
            case 'barracks':
                tower = new BarracksTower(x, y);
                break;
            default:
                console.error(`Unknown tower type: ${config.id}`);
                return null;
        }

        return tower;
    }    /**
     * Handle special tower interactions
     */
    handleSpecialTowerClick(tower, x, y) {
        if (tower.config.id === 'helicopter') {
            // Move helicopter
            tower.moveTo(x, y);
            Helpers.showNotification('Helicopter moving...', 'info', 1500);
        } else if (tower.config.id === 'ac130') {
            // Call AC-130
            tower.callPlane(this);
        } else if (tower.config.id === 'barracks') {
            // Set rally point
            tower.setRallyPoint(x, y);
            Helpers.showNotification('Rally point set', 'info', 1500);
        } else if (tower.config.id === 'commander' || tower.config.id === 'dj') {
            // Use skill
            tower.useSkill(this);
        }
    }

    /**
     * Handle wave complete for farms
     */
    onWaveComplete() {
        let totalFarmIncome = 0;

        this.towers.forEach(tower => {
            if (tower.config.id === 'farm') {
                totalFarmIncome += tower.generateIncome(this);
            }
        });

        if (totalFarmIncome > 0) {
            Helpers.showNotification(
                `Farm income: +${Helpers.formatNumber(totalFarmIncome)}G`,
                'success',
                2000
            );
        }
    }    /**
     * Initialize game (อัพเดทฟังก์ชันเดิม - เพิ่ม Systems)
     */
    init() {
        console.log('Initializing Game Manager...');
        
        // Setup canvas
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.resizeCanvas();
        
        // Initialize systems
        this.pathSystem = new PathSystem();
        this.pathSystem.createDefaultPaths(this.canvas.width, this.canvas.height);
        this.currentPath = this.pathSystem.setCurrentPath('map1');
        
        this.projectileSystem = new ProjectileSystem(this);
        this.upgradeSystem = new UpgradeSystem();
        this.buffSystem = new BuffSystem(this);
        this.macroSystem = new MacroSystem(this);
        this.saveLoadSystem = new SaveLoadSystem(this);
        this.performanceManager = new PerformanceManager(this);
        
        // Initialize managers
        this.uiManager = new UIManager(this);
        this.waveManager = new WaveManager(this);
        
        // Initialize UI enhancements
        this.towerSelectionUI = new TowerSelectionUI(this.uiManager);
        this.statisticsUI = new StatisticsUI();
        
        // Setup path cells
        this.pathCells = this.pathSystem.getPathCells(
            this.currentPath,
            CONSTANTS.GAME.GRID_SIZE
        );
        
        // Start game loop
        this.gameState = CONSTANTS.GAME_STATE.PLAYING;
        this.lastTime = performance.now();
        this.gameLoop();
        
        console.log('Game Manager initialized');
    }

    /**
     * Update game state (อัพเดทฟังก์ชันเดิม - เพิ่ม Performance)
     */
    update(deltaTime) {
        // Update game time
        GameConfig.updateGameTime(deltaTime);

        // Update save/load system
        this.saveLoadSystem.update(deltaTime);

        // Update wave manager
        this.waveManager.update(deltaTime);

        // Update buff system
        this.buffSystem.update(deltaTime);

        // Update towers
        this.updateTowers(deltaTime);

        // Update projectile system
        this.projectileSystem.update(deltaTime);

        // Update particles
        this.updateParticles(deltaTime);

        // Update enemies
        this.updateEnemies(deltaTime);

        // Performance optimization
        this.performanceManager.limitParticles();
        this.performanceManager.limitProjectiles();
        this.performanceManager.optimizeRendering();

        // Update UI
        this.uiManager.updateUI();
    }

    /**
     * Update FPS counter (อัพเดทฟังก์ชันเดิม)
     */
    updateFPS(deltaTime) {
        this.fpsCounter++;
        this.fpsTime += deltaTime;

        if (this.fpsTime >= 1.0) {
            this.fps = this.fpsCounter;
            this.fpsCounter = 0;
            this.fpsTime = 0;

            this.uiManager.updateFPS(this.fps);
            this.performanceManager.update(this.fps);
        }
    }

    /**
     * Game over (อัพเดทฟังก์ชันเดิม - เพิ่ม Statistics)
     */
    onGameOver() {
        this.gameState = CONSTANTS.GAME_STATE.GAME_OVER;
        this.isPaused = true;

        const stats = {
            wave: GameConfig.currentWave,
            score: GameConfig.score,
            enemiesKilled: this.stats.enemiesKilled,
            timePlayed: GameConfig.gameTime,
            goldEarned: this.stats.goldEarned,
            towersPlaced: this.stats.towersPlaced,
            damageDealt: this.stats.damageDealt,
            playTime: GameConfig.gameTime,
            victory: false
        };

        // Update statistics
        this.statisticsUI.updateStats(stats);

        this.uiManager.showGameOver(stats);

        // Save high score
        Helpers.saveHighScore(GameConfig.currentDifficulty, GameConfig.score);
    }

    /**
     * Victory (อัพเดทฟังก์ชันเดิม - เพิ่ม Statistics)
     */
    onVictory() {
        this.gameState = CONSTANTS.GAME_STATE.VICTORY;
        this.isPaused = true;

        const stats = {
            score: GameConfig.score,
            goldEarned: this.stats.goldEarned,
            enemiesKilled: this.stats.enemiesKilled,
            timePlayed: GameConfig.gameTime,
            wave: GameConfig.currentWave,
            towersPlaced: this.stats.towersPlaced,
            damageDealt: this.stats.damageDealt,
            playTime: GameConfig.gameTime,
            victory: true
        };

        // Update statistics
        this.statisticsUI.updateStats(stats);

        this.uiManager.showVictory(stats);

        // Save high score
        Helpers.saveHighScore(GameConfig.currentDifficulty, GameConfig.score);
    }