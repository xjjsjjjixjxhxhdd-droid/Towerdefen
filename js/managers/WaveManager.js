// ===== WAVE MANAGER =====

class WaveManager {
    constructor(gameManager) {
        this.gameManager = gameManager;
        this.currentWave = 0;
        this.totalWaves = 0;
        this.waveInProgress = false;
        this.enemies = [];
        this.enemiesSpawned = 0;
        this.enemiesKilled = 0;
        this.spawnTimer = 0;
        this.spawnDelay = 1.0; // seconds between spawns
        this.waveData = [];
        this.difficulty = null;
        
        this.init();
    }    /**
     * Initialize Wave Manager
     */
    init() {
        console.log('Initializing Wave Manager...');
        this.setupDifficulty();
        this.generateWaveData();
        console.log('Wave Manager initialized');
    }

    /**
     * Setup difficulty settings
     */
    setupDifficulty() {
        const difficultyName = GameConfig.currentDifficulty;
        if (!difficultyName) {
            console.error('No difficulty selected!');
            return;
        }

        this.difficulty = CONSTANTS.DIFFICULTY[difficultyName.toUpperCase()];
        this.totalWaves = this.difficulty.waves;
        this.currentWave = 0;

        console.log(`Difficulty: ${this.difficulty.name}, Waves: ${this.totalWaves}`);
    }

    /**
     * Generate wave data for all waves
     */
    generateWaveData() {
        this.waveData = [];

        const maxWaves = this.totalWaves === Infinity ? 100 : this.totalWaves;

        for (let wave = 1; wave <= maxWaves; wave++) {
            const waveInfo = this.generateWave(wave);
            this.waveData.push(waveInfo);
        }

        console.log(`Generated ${this.waveData.length} waves`);
    }

    /**
     * Generate single wave composition
     */
    generateWave(waveNumber) {
        const wave = {
            number: waveNumber,
            enemies: [],
            totalEnemies: 0,
            goldReward: 0
        };

        // Base enemy count increases with wave
        let baseCount = Math.floor(5 + waveNumber * 1.5);

        // Enemy composition based on wave number
        if (waveNumber === 1) {
            // Wave 1: Only normal enemies
            wave.enemies.push({
                type: 'NORMAL',
                count: 10
            });
        } else if (waveNumber < 5) {
            // Early waves: Normal + some fast
            wave.enemies.push({
                type: 'NORMAL',
                count: Math.floor(baseCount * 0.7)
            });
            wave.enemies.push({
                type: 'FAST',
                count: Math.floor(baseCount * 0.3)
            });
        } else if (waveNumber < 10) {
            // Mid-early: Mix of normal, fast, and armored
            wave.enemies.push({
                type: 'NORMAL',
                count: Math.floor(baseCount * 0.5)
            });
            wave.enemies.push({
                type: 'FAST',
                count: Math.floor(baseCount * 0.3)
            });
            wave.enemies.push({
                type: 'ARMORED',
                count: Math.floor(baseCount * 0.2)
            });
        } else if (waveNumber < 20) {
            // Mid game: Add air and attack enemies
            wave.enemies.push({
                type: 'NORMAL',
                count: Math.floor(baseCount * 0.3)
            });
            wave.enemies.push({
                type: 'FAST',
                count: Math.floor(baseCount * 0.2)
            });
            wave.enemies.push({
                type: 'ARMORED',
                count: Math.floor(baseCount * 0.2)
            });
            wave.enemies.push({
                type: 'AIR',
                count: Math.floor(baseCount * 0.2)
            });
            wave.enemies.push({
                type: 'ATTACK',
                count: Math.floor(baseCount * 0.1)
            });
        } else {
            // Late game: All enemy types
            wave.enemies.push({
                type: 'NORMAL',
                count: Math.floor(baseCount * 0.2)
            });
            wave.enemies.push({
                type: 'FAST',
                count: Math.floor(baseCount * 0.2)
            });
            wave.enemies.push({
                type: 'ARMORED',
                count: Math.floor(baseCount * 0.25)
            });
            wave.enemies.push({
                type: 'AIR',
                count: Math.floor(baseCount * 0.2)
            });
            wave.enemies.push({
                type: 'ATTACK',
                count: Math.floor(baseCount * 0.15)
            });
        }

        // Boss waves (every 10 waves)
        if (waveNumber % 10 === 0) {
            wave.enemies.push({
                type: 'BOSS',
                count: 1
            });
        }

        // Calculate total enemies and gold reward
        wave.enemies.forEach(group => {
            wave.totalEnemies += group.count;
            const enemyConfig = CONSTANTS.ENEMIES[group.type];
            wave.goldReward += enemyConfig.gold * group.count;
        });

        // Apply difficulty multiplier
        wave.goldReward = Math.floor(wave.goldReward * this.difficulty.goldMultiplier);

        return wave;
    }

    /**
     * Start next wave
     */
    startNextWave() {
        if (this.waveInProgress) {
            console.warn('Wave already in progress!');
            return false;
        }

        this.currentWave++;

        // Check if game is complete
        if (this.currentWave > this.totalWaves && this.totalWaves !== Infinity) {
            this.gameManager.onVictory();
            return false;
        }

        // For infinite mode, generate new wave if needed
        if (this.totalWaves === Infinity && this.currentWave > this.waveData.length) {
            const newWave = this.generateWave(this.currentWave);
            this.waveData.push(newWave);
        }

        const waveInfo = this.waveData[this.currentWave - 1];
        if (!waveInfo) {
            console.error('Wave data not found!');
            return false;
        }

        this.waveInProgress = true;
        this.enemiesSpawned = 0;
        this.enemiesKilled = 0;
        this.spawnTimer = 0;

        // Update UI
        GameConfig.currentWave = this.currentWave;
        this.gameManager.uiManager.showWaveAnnouncement(this.currentWave);
        this.gameManager.uiManager.updateUI();

        console.log(`Starting Wave ${this.currentWave}/${this.totalWaves}`);
        console.log(`Enemies: ${waveInfo.totalEnemies}, Reward: ${waveInfo.goldReward}G`);

        return true;
    }

    /**
     * Update wave (called every frame)
     */
    update(deltaTime) {
        if (!this.waveInProgress) return;

        const waveInfo = this.waveData[this.currentWave - 1];
        if (!waveInfo) return;

        // Spawn enemies
        this.spawnTimer += deltaTime;
        if (this.spawnTimer >= this.spawnDelay && this.enemiesSpawned < waveInfo.totalEnemies) {
            this.spawnNextEnemy(waveInfo);
            this.spawnTimer = 0;
        }

        // Update wave progress
        this.gameManager.uiManager.updateWaveProgress(
            this.enemiesKilled,
            waveInfo.totalEnemies
        );

        // Check if wave is complete
        if (this.enemiesKilled >= waveInfo.totalEnemies) {
            this.completeWave(waveInfo);
        }
    }

    /**
     * Spawn next enemy in wave
     */
    spawnNextEnemy(waveInfo) {
        // Find which enemy type to spawn
        let enemiesRemaining = this.enemiesSpawned;
        let enemyType = null;

        for (const group of waveInfo.enemies) {
            if (enemiesRemaining < group.count) {
                enemyType = group.type;
                break;
            }
            enemiesRemaining -= group.count;
        }

        if (!enemyType) return;

        // Create enemy
        const enemyConfig = CONSTANTS.ENEMIES[enemyType];
        const enemy = this.createEnemy(enemyConfig);

        this.enemies.push(enemy);
        this.enemiesSpawned++;

        // Notify game manager
        if (this.gameManager.onEnemySpawn) {
            this.gameManager.onEnemySpawn(enemy);
        }
    }

    /**
     * Create enemy instance
     */
    createEnemy(config) {
        // Apply difficulty scaling
        const scaledHealth = config.health * this.difficulty.enemyHealthMultiplier;
        const scaledSpeed = config.speed * this.difficulty.enemySpeedMultiplier;

        // For infinite mode, scale with wave number
        let finalHealth = scaledHealth;
        let finalGold = config.gold;

        if (this.totalWaves === Infinity && this.currentWave > 1) {
            const scaling = Math.pow(this.difficulty.scalingPerWave, this.currentWave - 1);
            finalHealth *= scaling;
            finalGold = Math.floor(finalGold * scaling);
        }

        return {
            id: `enemy_${Date.now()}_${Math.random()}`,
            type: config.id,
            config: config,
            health: finalHealth,
            maxHealth: finalHealth,
            speed: scaledSpeed,
            armor: config.armor,
            gold: finalGold,
            isAir: config.isAir,
            canAttack: config.canAttack,
            attackDamage: config.attackDamage || 0,
            attackRange: config.attackRange || 0,
            position: { x: 0, y: 0 }, // Will be set by path system
            pathProgress: 0,
            alive: true,
            effects: [] // Status effects (slow, burn, etc.)
        };
    }

    /**
     * Enemy killed
     */
    onEnemyKilled(enemy) {
        this.enemiesKilled++;
        
        // Remove from active enemies
        const index = this.enemies.indexOf(enemy);
        if (index > -1) {
            this.enemies.splice(index, 1);
        }

        // Award gold
        GameConfig.addGold(enemy.gold);

        // Show gold popup
        if (this.gameManager.uiManager) {
            this.gameManager.uiManager.showGoldPopup(
                enemy.position.x,
                enemy.position.y,
                enemy.gold
            );
        }

        // Update stats
        GameConfig.addScore(enemy.gold * 10);
    }

    /**
     * Enemy reached end
     */
    onEnemyReachedEnd(enemy) {
        this.enemiesKilled++; // Count as "dealt with"
        
        // Remove from active enemies
        const index = this.enemies.indexOf(enemy);
        if (index > -1) {
            this.enemies.splice(index, 1);
        }

        // Take damage
        const damage = enemy.config.id === 'BOSS' ? 20 : 1;
        const gameOver = GameConfig.takeDamage(damage);

        // Effects
        if (this.gameManager.uiManager) {
            this.gameManager.uiManager.flashScreen('#FF4444', 200);
            this.gameManager.uiManager.shakeScreen();
        }

        if (gameOver) {
            this.gameManager.onGameOver();
        }
    }

    /**
     * Complete wave
     */
    completeWave(waveInfo) {
        this.waveInProgress = false;

        // Award wave completion gold
        const bonus = Math.floor(100 + this.currentWave * 50);
        GameConfig.addGold(waveInfo.goldReward + bonus);

        // Show completion
        if (this.gameManager.uiManager) {
            this.gameManager.uiManager.showWaveComplete(
                this.currentWave,
                waveInfo.goldReward + bonus
            );
            this.gameManager.uiManager.hideWaveProgress();
        }

        console.log(`Wave ${this.currentWave} completed!`);

        // Auto-start next wave if enabled
        if (GameConfig.settings.autoSkipWave) {
            setTimeout(() => {
                this.startNextWave();
            }, 2000);
        }
    }

    /**
     * Get active enemies
     */
    getActiveEnemies() {
        return this.enemies.filter(e => e.alive);
    }

    /**
     * Get enemies in range
     */
    getEnemiesInRange(x, y, range, canHitAir = false) {
        return this.enemies.filter(enemy => {
            if (!enemy.alive) return false;
            if (!canHitAir && enemy.isAir) return false;

            const distance = Helpers.distance(x, y, enemy.position.x, enemy.position.y);
            return distance <= range;
        });
    }

    /**
     * Get closest enemy
     */
    getClosestEnemy(x, y, range, canHitAir = false) {
        const enemiesInRange = this.getEnemiesInRange(x, y, range, canHitAir);
        
        if (enemiesInRange.length === 0) return null;

        let closest = null;
        let minDistance = Infinity;

        enemiesInRange.forEach(enemy => {
            const distance = Helpers.distance(x, y, enemy.position.x, enemy.position.y);
            if (distance < minDistance) {
                minDistance = distance;
                closest = enemy;
            }
        });

        return closest;
    }

    /**
     * Damage enemy
     */
    damageEnemy(enemy, damage, armorPenetration = 0) {
        if (!enemy.alive) return false;

        // Calculate armor reduction
        const effectiveArmor = Math.max(0, enemy.armor * (1 - armorPenetration));
        const damageReduction = effectiveArmor / (effectiveArmor + 100);
        const finalDamage = damage * (1 - damageReduction);

        enemy.health -= finalDamage;

        // Show damage number
        if (this.gameManager.uiManager) {
            const isCrit = Math.random() < 0.1; // 10% crit chance
            this.gameManager.uiManager.showDamageNumber(
                enemy.position.x,
                enemy.position.y - 20,
                finalDamage,
                isCrit
            );
        }

        // Check if killed
        if (enemy.health <= 0) {
            enemy.alive = false;
            this.onEnemyKilled(enemy);
            
            // Create explosion effect
            if (this.gameManager.uiManager) {
                this.gameManager.uiManager.createExplosion(
                    enemy.position.x,
                    enemy.position.y,
                    40
                );
            }

            return true; // Enemy killed
        }

        return false; // Enemy still alive
    }

    /**
     * Apply status effect to enemy
     */
    applyEffect(enemy, effect) {
        if (!enemy.alive) return;

        // Check if effect already exists
        const existing = enemy.effects.find(e => e.type === effect.type);
        
        if (existing) {
            // Refresh duration
            existing.duration = effect.duration;
        } else {
            enemy.effects.push({
                type: effect.type,
                duration: effect.duration,
                value: effect.value
            });
        }
    }

    /**
     * Update enemy effects
     */
    updateEnemyEffects(enemy, deltaTime) {
        if (!enemy.alive) return;

        enemy.effects = enemy.effects.filter(effect => {
            effect.duration -= deltaTime;

            // Apply effect
            switch (effect.type) {
                case 'slow':
                                        // Slow effect is applied when calculating movement
                    break;
                case 'burn':
                    // Damage over time
                    this.damageEnemy(enemy, effect.value * deltaTime, 0);
                    break;
                case 'freeze':
                    // Complete stop
                    break;
                case 'stun':
                    // Cannot move or attack
                    break;
            }

            return effect.duration > 0;
        });
    }

    /**
     * Get enemy speed with effects
     */
    getEnemySpeed(enemy) {
        let speed = enemy.speed;

        enemy.effects.forEach(effect => {
            switch (effect.type) {
                case 'slow':
                    speed *= (1 - effect.value);
                    break;
                case 'freeze':
                case 'stun':
                    speed = 0;
                    break;
            }
        });

        return speed;
    }

    /**
     * Reset wave manager
     */
    reset() {
        this.currentWave = 0;
        this.waveInProgress = false;
        this.enemies = [];
        this.enemiesSpawned = 0;
        this.enemiesKilled = 0;
        this.spawnTimer = 0;
        
        this.setupDifficulty();
        this.generateWaveData();
    }

    /**
     * Get wave statistics
     */
    getStats() {
        return {
            currentWave: this.currentWave,
            totalWaves: this.totalWaves,
            enemiesKilled: this.enemiesKilled,
            activeEnemies: this.enemies.length
        };
    }
}

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = WaveManager;
}    /**
     * Complete wave (อัพเดทฟังก์ชันเดิม)
     */
    completeWave(waveInfo) {
        this.waveInProgress = false;

        // Award wave completion gold
        const bonus = Math.floor(100 + this.currentWave * 50);
        GameConfig.addGold(waveInfo.goldReward + bonus);

        // Trigger farm income
        if (this.gameManager.onWaveComplete) {
            this.gameManager.onWaveComplete();
        }

        // Show completion
        if (this.gameManager.uiManager) {
            this.gameManager.uiManager.showWaveComplete(
                this.currentWave,
                waveInfo.goldReward + bonus
            );
            this.gameManager.uiManager.hideWaveProgress();
        }

        console.log(`Wave ${this.currentWave} completed!`);

        // Auto-start next wave if enabled
        if (GameConfig.settings.autoSkipWave) {
            setTimeout(() => {
                this.startNextWave();
            }, 2000);
        }
    }