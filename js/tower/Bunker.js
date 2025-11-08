// ===== BUNKER TOWER =====

class BunkerTower extends Tower {
    constructor(x, y) {
        super(CONSTANTS.TOWERS.BUNKER, x, y);
        this.size = 40;
        this.explosionRadius = 0;
        this.dualCannons = false;
        this.armor = 0;
    }

    /**
     * Update tower
     */
    update(deltaTime, gameManager) {
        // Bunker can upgrade itself
        if (this.hasAbility('Dual Cannons')) {
            this.dualCannons = true;
        }

        super.update(deltaTime, gameManager);
    }

    /**
     * Shoot projectile
     */
    shoot(gameManager) {
        if (!this.target) return;

        const projectileType = this.explosionRadius > 0 ? 'CANNON' : 'BULLET';

        // Single or dual shot
        const shots = this.dualCannons ? 2 : 1;

        for (let i = 0; i < shots; i++) {
            const offsetX = (i - 0.5) * 15;

            gameManager.projectileSystem.createProjectile({
                type: projectileType,
                x: this.x + offsetX,
                y: this.y,
                targetX: this.target.position.x,
                targetY: this.target.position.y,
                target: this.target,
                damage: gameManager.buffSystem.getBuffedStat(this, 'damage', this.damage),
                armorPenetration: this.armorPenetration
            });
        }

        // Cluster bombs ability
        if (this.hasAbility('Cluster Bombs')) {
            setTimeout(() => {
                const enemies = gameManager.waveManager.getEnemiesInRange(
                    this.target.position.x,
                    this.target.position.y,
                    this.explosionRadius * 1.5,
                    true
                );

                enemies.forEach(enemy => {
                    gameManager.waveManager.damageEnemy(
                        enemy,
                        this.damage * 0.5,
                        this.armorPenetration
                    );
                });
            }, 500);
        }
    }

    /**
     * Draw tower
     */
    draw(ctx) {
        // Draw bunker structure
        ctx.fillStyle = '#696969';
        ctx.fillRect(
            this.x - this.size / 2,
            this.y - this.size / 2,
            this.size,
            this.size
        );

        // Draw armor plating
        ctx.strokeStyle = '#555555';
        ctx.lineWidth = 3;
        ctx.strokeRect(
            this.x - this.size / 2,
            this.y - this.size / 2,
            this.size,
            this.size
        );

        // Draw cannons
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation);

        if (this.dualCannons) {
            // Two cannons
            ctx.fillStyle = '#333333';
            ctx.fillRect(0, -8, this.size / 2, 6);
            ctx.fillRect(0, 2, this.size / 2, 6);
        } else {
            // Single cannon
            ctx.fillStyle = '#333333';
            ctx.fillRect(0, -6, this.size / 2, 12);
        }

        ctx.restore();

        // Draw icon
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '24px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(this.getIcon(), this.x, this.y);

        // Draw armor indicator
        if (this.armor > 0) {
            ctx.fillStyle = '#4CAF50';
            ctx.font = 'bold 10px Arial';
            ctx.fillText(
                `Armor: ${this.armor}`,
                this.x,
                this.y + this.size / 2 + 15
            );
        }

        // Draw upgrade indicators
        this.drawUpgradeIndicators(ctx);
    }
}

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = BunkerTower;
}