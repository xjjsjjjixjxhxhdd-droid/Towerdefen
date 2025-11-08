// ===== FLAMETHROWER TOWER =====

class FlamethrowerTower extends Tower {
    constructor(x, y) {
        super(CONSTANTS.TOWERS.FLAMETHROWER, x, y);
        this.dotMultiplier = 1.0;
        this.flameParticles = [];
    }

    /**
     * Update tower
     */
    update(deltaTime, gameManager) {
        super.update(deltaTime, gameManager);

        // Update flame particles
        this.flameParticles = this.flameParticles.filter(p => {
            p.life -= deltaTime;
            p.x += p.vx * deltaTime;
            p.y += p.vy * deltaTime;
            p.size *= 0.98;
            return p.life > 0;
        });
    }

    /**
     * Shoot flame
     */
    shoot(gameManager) {
        if (!this.target) return;

        // Get all enemies in cone
        const enemies = this.getEnemiesInCone(gameManager);

        enemies.forEach(enemy => {
            // Create flame projectile
            gameManager.projectileSystem.createProjectile({
                type: 'FLAME',
                x: this.x,
                y: this.y,
                targetX: enemy.position.x,
                targetY: enemy.position.y,
                target: enemy,
                damage: gameManager.buffSystem.getBuffedStat(this, 'damage', this.damage),
                armorPenetration: this.armorPenetration
            });

            // Apply burn effect
            const burnDamage = this.damage * 0.2 * this.dotMultiplier;
            gameManager.waveManager.applyEffect(enemy, {
                type: 'burn',
                duration: 3,
                value: burnDamage
            });
        });

        // Create flame particles
        this.createFlameParticles();
    }

    /**
     * Get enemies in cone
     */
    getEnemiesInCone(gameManager) {
        const enemies = gameManager.waveManager.getEnemiesInRange(
            this.x,
            this.y,
            this.range,
            this.canHitAir
        );

        // Filter by cone angle
        const coneAngle = Math.PI / 4; // 45 degrees

        return enemies.filter(enemy => {
            const angle = Math.atan2(
                enemy.position.y - this.y,
                enemy.position.x - this.x
            );

            const angleDiff = Math.abs(angle - this.rotation);
            return angleDiff <= coneAngle;
        });
    }

    /**
     * Create flame particles
     */
    createFlameParticles() {
        if (!GameConfig.settings.particleEffects) return;

        for (let i = 0; i < 5; i++) {
            const angle = this.rotation + (Math.random() - 0.5) * 0.5;
            const speed = Helpers.randomFloat(50, 150);

            this.flameParticles.push({
                x: this.x + Math.cos(this.rotation) * this.size / 2,
                y: this.y + Math.sin(this.rotation) * this.size / 2,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                size: Helpers.randomFloat(5, 10),
                color: Helpers.randomElement(['#FF4500', '#FF6347', '#FFA500']),
                life: Helpers.randomFloat(0.3, 0.6)
            });
        }
    }

    /**
     * Draw tower
     */
    draw(ctx) {
        super.draw(ctx);

        // Draw flame particles
        this.flameParticles.forEach(p => {
            ctx.fillStyle = p.color;
            ctx.globalAlpha = p.life;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();
            ctx.globalAlpha = 1;
        });

        // Draw flame cone when shooting
        if (this.target && this.cooldown < 0.5) {
            ctx.save();
            ctx.translate(this.x, this.y);
            ctx.rotate(this.rotation);

            const gradient = ctx.createLinearGradient(0, 0, this.range, 0);
            gradient.addColorStop(0, 'rgba(255, 69, 0, 0.5)');
            gradient.addColorStop(1, 'rgba(255, 69, 0, 0)');

            ctx.fillStyle = gradient;
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.arc(0, 0, this.range, -Math.PI / 4, Math.PI / 4);
            ctx.closePath();
            ctx.fill();

            ctx.restore();
        }
    }
}

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = FlamethrowerTower;
}