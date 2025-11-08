// ===== BASE TOWER CLASS =====

class Tower {
    constructor(config, x, y) {
        this.id = `tower_${Date.now()}_${Math.random()}`;
        this.config = config;
        this.x = x;
        this.y = y;
        
        // Base stats
        this.damage = config.damage;
        this.fireRate = config.fireRate;
        this.range = config.range;
        this.canHitAir = config.canHitAir;
        
        // Upgrade tracking
        this.upgrades = {
            path1: 0,
            path2: 0
        };
        
        this.totalSpent = config.cost;
        
        // Combat
        this.cooldown = 0;
        this.target = null;
        this.armorPenetration = 0;
        
        // Special abilities
        this.specialAbilities = [];
        
        // Visual
        this.rotation = 0;
        this.size = 30;
    }

    /**
     * Update tower (called every frame)
     */
    update(deltaTime, gameManager) {
        // Get buffed stats
        const buffedFireRate = gameManager.buffSystem.getBuffedStat(
            this,
            'fireRate',
            this.fireRate
        );

        // Update cooldown
        this.cooldown -= deltaTime * buffedFireRate;

        if (this.cooldown <= 0) {
            // Find target
            this.findTarget(gameManager);

            if (this.target) {
                // Shoot
                this.shoot(gameManager);
                this.cooldown = 1;
            }
        }

        // Update rotation to face target
        if (this.target && this.target.alive) {
            const angle = Math.atan2(
                this.target.position.y - this.y,
                this.target.position.x - this.x
            );
            this.rotation = angle;
        }
    }

    /**
     * Find target
     */
    findTarget(gameManager) {
        this.target = gameManager.waveManager.getClosestEnemy(
            this.x,
            this.y,
            this.range,
            this.canHitAir
        );
    }

    /**
     * Shoot projectile
     */
    shoot(gameManager) {
        if (!this.target) return;

        gameManager.createProjectile(this, this.target);
    }

    /**
     * Draw tower
     */
    draw(ctx) {
        // Draw base
        ctx.fillStyle = CONSTANTS.COLORS.TOWER[this.config.id] || '#888888';
        ctx.fillRect(
            this.x - this.size / 2,
            this.y - this.size / 2,
            this.size,
            this.size
        );

        // Draw barrel/turret
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation);
        
        ctx.fillStyle = '#555555';
        ctx.fillRect(0, -5, this.size / 2, 10);
        
        ctx.restore();

        // Draw icon
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '20px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(this.getIcon(), this.x, this.y);

        // Draw upgrade indicators
        this.drawUpgradeIndicators(ctx);
    }

    /**
     * Draw upgrade indicators
     */
    drawUpgradeIndicators(ctx) {
        const indicatorSize = 6;
        const spacing = 8;

        // Path 1 (left side)
        for (let i = 0; i < this.upgrades.path1; i++) {
            ctx.fillStyle = '#4CAF50';
            ctx.beginPath();
            ctx.arc(
                this.x - this.size / 2 - 5,
                this.y - this.size / 2 + 10 + i * spacing,
                indicatorSize / 2,
                0,
                Math.PI * 2
            );
            ctx.fill();
        }

        // Path 2 (right side)
        for (let i = 0; i < this.upgrades.path2; i++) {
            ctx.fillStyle = '#2196F3';
            ctx.beginPath();
            ctx.arc(
                this.x + this.size / 2 + 5,
                this.y - this.size / 2 + 10 + i * spacing,
                indicatorSize / 2,
                0,
                Math.PI * 2
            );
            ctx.fill();
        }
    }

    /**
     * Get tower icon
     */
    getIcon() {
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
        return icons[this.config.id] || '🔷';
    }

    /**
     * Get sell value
     */
    getSellValue() {
        return Helpers.calculateSellValue(this.totalSpent);
    }

    /**
     * Check if has special ability
     */
    hasAbility(abilityName) {
        return this.specialAbilities.some(a => a.name === abilityName);
    }
}

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = Tower;
}