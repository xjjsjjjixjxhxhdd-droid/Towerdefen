// ===== BATTLESHIP TOWER =====

class BattleshipTower extends Tower {
    constructor(x, y) {
        super(CONSTANTS.TOWERS.BATTLESHIP, x, y);
        this.waterOnly = true;
        this.size = 50;
        this.turrets = [
            { x: -10, y: -15, rotation: 0 },
            { x: 10, y: -15, rotation: 0 },
            { x: -10, y: 15, rotation: 0 },
            { x: 10, y: 15, rotation: 0 }
        ];
        this.currentTurret = 0;
        this.hasRailgun = false;
        this.bobPhase = 0;
    }

    /**
     * Update tower
     */
    update(deltaTime, gameManager) {
        // Bobbing animation
        this.bobPhase += deltaTime * 2;

        // Update turret rotations
        if (this.target && this.target.alive) {
            this.turrets.forEach(turret => {
                const turretWorldX = this.x + turret.x;
                const turretWorldY = this.y + turret.y;
                const angle = Math.atan2(
                    this.target.position.y - turretWorldY,
                    this.target.position.x - turretWorldX
                );
                turret.rotation = angle;
            });
        }

        // Check for railgun
        if (this.hasAbility('Railgun')) {
            this.hasRailgun = true;
        }

        super.update(deltaTime, gameManager);
    }

    /**
     * Shoot projectile
     */
    shoot(gameManager) {
        if (!this.target) return;

        // Full Salvo ability - all turrets fire
        const turretCount = this.hasAbility('Full Salvo') ? 4 : 1;

        for (let i = 0; i < turretCount; i++) {
            const turret = this.turrets[this.currentTurret];
            const turretWorldX = this.x + turret.x;
            const turretWorldY = this.y + turret.y;

            const projectileType = this.hasRailgun ? 'LASER' : 'CANNON';

            gameManager.projectileSystem.createProjectile({
                type: projectileType,
                x: turretWorldX,
                y: turretWorldY,
                targetX: this.target.position.x,
                targetY: this.target.position.y,
                target: this.target,
                damage: this.damage,
                armorPenetration: this.armorPenetration,
                pierce: this.hasRailgun,
                maxPierce: 10
            });

            // Create muzzle flash
            this.createMuzzleFlash(gameManager, turretWorldX, turretWorldY);

            this.currentTurret = (this.currentTurret + 1) % this.turrets.length;
        }

        // Yamato Cannon ability - massive damage
        if (this.hasAbility('Yamato Cannon')) {
            gameManager.projectileSystem.createProjectile({
                type: 'CANNON',
                x: this.x,
                y: this.y - 20,
                targetX: this.target.position.x,
                targetY: this.target.position.y,
                target: this.target,
                damage: this.damage * 3,
                armorPenetration: 1.0
            });

            // Screen shake
            gameManager.uiManager.shakeScreen();
        }
    }

    /**
     * Create muzzle flash effect
     */
    createMuzzleFlash(gameManager, x, y) {
        if (!GameConfig.settings.particleEffects) return;

        for (let i = 0; i < 10; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = Helpers.randomFloat(100, 200);

            gameManager.particles.push({
                x: x,
                y: y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                size: Helpers.randomFloat(3, 8),
                color: '#FFA500',
                life: 0.5,
                maxLife: 0.5,
                update: function(deltaTime) {
                    this.x += this.vx * deltaTime;
                    this.y += this.vy * deltaTime;
                    this.vx *= 0.95;
                    this.vy *= 0.95;
                },
                draw: function(ctx) {
                    const alpha = this.life / this.maxLife;
                    ctx.fillStyle = this.color;
                    ctx.globalAlpha = alpha;
                    ctx.beginPath();
                    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.globalAlpha = 1;
                }
            });
        }
    }

    /**
     * Draw tower
     */
    draw(ctx) {
        const bobOffset = Math.sin(this.bobPhase) * 3;

        ctx.save();
        ctx.translate(this.x, this.y + bobOffset);

        // Draw water ripples
        ctx.strokeStyle = 'rgba(135, 206, 235, 0.3)';
        ctx.lineWidth = 2;
        for (let i = 0; i < 3; i++) {
            const ripplePhase = (this.bobPhase + i * Math.PI * 2 / 3) % (Math.PI * 2);
            const rippleRadius = this.size / 2 + 10 + ripplePhase / (Math.PI * 2) * 20;
            const alpha = 1 - ripplePhase / (Math.PI * 2);
            
            ctx.globalAlpha = alpha * 0.5;
            ctx.beginPath();
            ctx.arc(0, 0, rippleRadius, 0, Math.PI * 2);
            ctx.stroke();
        }
        ctx.globalAlpha = 1;

        // Draw ship hull
        ctx.fillStyle = '#2F4F4F';
        ctx.fillRect(-this.size / 2, -this.size / 2, this.size, this.size);

        // Draw deck
        ctx.fillStyle = '#696969';
        ctx.fillRect(-this.size / 2 + 5, -this.size / 2 + 5, this.size - 10, this.size - 10);

        // Draw turrets
        this.turrets.forEach(turret => {
            ctx.save();
            ctx.translate(turret.x, turret.y);
            ctx.rotate(turret.rotation);

            // Turret base
            ctx.fillStyle = '#555555';
            ctx.beginPath();
            ctx.arc(0, 0, 8, 0, Math.PI * 2);
            ctx.fill();

            // Turret barrel
            ctx.fillStyle = '#333333';
            ctx.fillRect(0, -3, 15, 6);

            ctx.restore();
        });

        // Draw bridge
        ctx.fillStyle = '#4A4A4A';
        ctx.fillRect(-8, -8, 16, 16);

        // Draw radar
        ctx.strokeStyle = '#FFD700';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, -8);
        ctx.lineTo(0, -15);
        ctx.stroke();

        ctx.fillStyle = '#FFD700';
        ctx.beginPath();
        ctx.arc(0, -15, 3, 0, Math.PI * 2);
        ctx.fill();

        // Draw icon
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '20px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(this.getIcon(), 0, 0);

        ctx.restore();

        // Draw ship name
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 12px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('USS DESTROYER', this.x, this.y + this.size / 2 + 20);

        // Draw upgrade indicators
        this.drawUpgradeIndicators(ctx);
    }
}

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = BattleshipTower;
}