// ===== SMG TOWER =====

class SMGTower extends Tower {
    constructor(x, y) {
        super(CONSTANTS.TOWERS.SMG, x, y);
        this.targets = [];
        this.maxTargets = 1;
        this.critChance = 0;
    }

    /**
     * Find targets
     */
    findTarget(gameManager) {
        // Multi-target ability
        if (this.hasAbility('Multi-Target')) {
            this.maxTargets = 3;
        }

        if (this.hasAbility('Bullet Storm')) {
            this.maxTargets = 5;
        }

        // Get multiple targets
        const enemies = gameManager.waveManager.getEnemiesInRange(
            this.x,
            this.y,
            this.range,
            this.canHitAir
        );

        this.targets = enemies.slice(0, this.maxTargets);
        this.target = this.targets[0] || null;
    }

    /**
     * Shoot projectiles
     */
    shoot(gameManager) {
        if (this.targets.length === 0) return;

        // Critical hit chance
        if (this.hasAbility('Critical Hits')) {
            this.critChance = 0.15;
        }

        if (this.hasAbility('Headshot Master')) {
            this.critChance = 0.30;
        }

        // Shoot at all targets
        this.targets.forEach(target => {
            if (!target.alive) return;

            const isCrit = Math.random() < this.critChance;
            const damage = gameManager.buffSystem.getBuffedStat(
                this,
                'damage',
                this.damage
            ) * (isCrit ? 2.0 : 1.0);

            gameManager.projectileSystem.createProjectile({
                type: 'BULLET',
                x: this.x,
                y: this.y,
                targetX: target.position.x,
                targetY: target.position.y,
                target: target,
                damage: damage,
                armorPenetration: this.armorPenetration
            });

            // Show crit effect
            if (isCrit && gameManager.uiManager) {
                gameManager.uiManager.createParticle(
                    target.position.x,
                    target.position.y,
                    'spark'
                );
            }
        });
    }

    /**
     * Draw tower
     */
    draw(ctx) {
        super.draw(ctx);

        // Draw targeting lines to all targets
        if (this.targets.length > 1) {
            ctx.strokeStyle = 'rgba(65, 105, 225, 0.3)';
            ctx.lineWidth = 1;
            ctx.setLineDash([5, 5]);

            this.targets.forEach(target => {
                if (target.alive) {
                    ctx.beginPath();
                    ctx.moveTo(this.x, this.y);
                    ctx.lineTo(target.position.x, target.position.y);
                    ctx.stroke();
                }
            });

            ctx.setLineDash([]);
        }
    }
}

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = SMGTower;
}