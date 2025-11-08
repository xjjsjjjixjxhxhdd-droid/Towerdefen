// ===== AC-130 TOWER =====

class AC130Tower extends Tower {
    constructor(x, y) {
        super(CONSTANTS.TOWERS.AC130, x, y);
        this.isBase = true;
        this.planeActive = false;
        this.planeX = 0;
        this.planeY = 0;
        this.planeAngle = 0;
        this.planeRadius = 300;
        this.planeSpeed = 2; // radians per second
        this.duration = 80; // seconds
        this.cooldownTime = 70; // seconds
        this.activeTimer = 0;
        this.cooldownTimer = 0;
        this.size = 40;
        this.canCallPlane = true;
    }

    /**
     * Update tower
     */
    update(deltaTime, gameManager) {
        if (this.planeActive) {
            // Update plane position (circular path)
            this.planeAngle += this.planeSpeed * deltaTime;
            this.planeX = gameManager.canvas.width / 2 + Math.cos(this.planeAngle) * this.planeRadius;
            this.planeY = gameManager.canvas.height / 2 + Math.sin(this.planeAngle) * this.planeRadius;

            // Update active timer
            this.activeTimer += deltaTime;

            if (this.activeTimer >= this.duration) {
                // Plane leaves
                this.planeActive = false;
                this.cooldownTimer = this.cooldownTime;
                this.canCallPlane = false;
                Helpers.showNotification('AC-130 returning to base', 'info', 2000);
            }

            // Shoot at enemies
            this.shootFromPlane(gameManager, deltaTime);
        } else if (this.cooldownTimer > 0) {
            // Update cooldown
            this.cooldownTimer -= deltaTime;
            
            if (this.cooldownTimer <= 0) {
                this.canCallPlane = true;
                Helpers.showNotification('AC-130 ready!', 'success', 2000);
            }
        }
    }

    /**
     * Call AC-130
     */
    callPlane(gameManager) {
        if (!this.canCallPlane) {
            Helpers.showNotification(
                `AC-130 on cooldown: ${Math.ceil(this.cooldownTimer)}s`,
                'warning',
                2000
            );
            return false;
        }

        this.planeActive = true;
        this.activeTimer = 0;
        this.planeAngle = 0;
        this.canCallPlane = false;

        Helpers.showNotification('AC-130 INBOUND!', 'success', 3000);
        
        // Visual effect
        gameManager.uiManager.flashScreen('#FFFFFF', 500);

        return true;
    }

    /**
     * Shoot from plane
     */
    shootFromPlane(gameManager, deltaTime) {
        // Fire rate based on upgrades
        const fireRate = this.fireRate * (1 + this.upgrades.path2 * 0.2);
        this.cooldown -= deltaTime * fireRate;

        if (this.cooldown <= 0) {
            // Find random enemy
            const enemies = gameManager.waveManager.getActiveEnemies();
            if (enemies.length === 0) return;

            const target = Helpers.randomElement(enemies);

            // Carpet bomb ability
            const bombCount = this.hasAbility('Carpet Bomb') ? 5 : 1;

            for (let i = 0; i < bombCount; i++) {
                const offsetX = (i - (bombCount - 1) / 2) * 50;

                gameManager.projectileSystem.createProjectile({
                    type: 'CANNON',
                    x: this.planeX,
                    y: this.planeY,
                    targetX: target.position.x + offsetX,
                    targetY: target.position.y,
                    target: target,
                    damage: this.damage,
                    armorPenetration: this.armorPenetration
                });
            }

            this.cooldown = 1;
        }
    }

    /**
     * Draw tower
     */
    draw(ctx) {
        // Draw base
        ctx.fillStyle = '#1E90FF';
        ctx.fillRect(
            this.x - this.size / 2,
            this.y - this.size / 2,
            this.size,
            this.size
        );

        // Draw runway
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 2;
        ctx.setLineDash([10, 5]);
        ctx.beginPath();
        ctx.moveTo(this.x - this.size / 2, this.y);
        ctx.lineTo(this.x + this.size / 2, this.y);
        ctx.stroke();
        ctx.setLineDash([]);

        // Draw icon
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '24px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(this.getIcon(), this.x, this.y);

        // Draw status
        if (this.planeActive) {
            ctx.fillStyle = '#4CAF50';
            ctx.font = 'bold 12px Arial';
            ctx.fillText(
                `Active: ${Math.ceil(this.duration - this.activeTimer)}s`,
                this.x,
                this.y + this.size / 2 + 15
            );
        } else if (this.cooldownTimer > 0) {
            ctx.fillStyle = '#FF9800';
            ctx.font = 'bold 12px Arial';
            ctx.fillText(
                `Cooldown: ${Math.ceil(this.cooldownTimer)}s`,
                this.x,
                this.y + this.size / 2 + 15
            );
        } else {
            ctx.fillStyle = '#4CAF50';
            ctx.font = 'bold 12px Arial';
            ctx.fillText('READY', this.x, this.y + this.size / 2 + 15);
        }

        // Draw plane if active
        if (this.planeActive) {
            this.drawPlane(ctx);
        }

        // Draw upgrade indicators
        this.drawUpgradeIndicators(ctx);
    }

    /**
     * Draw AC-130 plane
     */
    drawPlane(ctx) {
        ctx.save();
        ctx.translate(this.planeX, this.planeY);
        ctx.rotate(this.planeAngle + Math.PI / 2);

        // Plane body
        ctx.fillStyle = '#2F4F4F';
        ctx.fillRect(-15, -30, 30, 60);

        // Wings
        ctx.fillStyle = '#696969';
        ctx.fillRect(-40, -10, 80, 20);

        // Tail
        ctx.fillRect(-8, -40, 16, 15);

        // Engines
        ctx.fillStyle = '#FF4500';
        for (let i = 0; i < 4; i++) {
            const engineX = -30 + i * 20;
            ctx.beginPath();
            ctx.arc(engineX, 0, 4, 0, Math.PI * 2);
            ctx.fill();
        }

        // Cockpit
        ctx.fillStyle = '#87CEEB';
        ctx.fillRect(-8, 20, 16, 10);

        ctx.restore();

        // Draw flight path
        ctx.strokeStyle = 'rgba(30, 144, 255, 0.3)';
        ctx.lineWidth = 2;
        ctx.setLineDash([10, 10]);
        ctx.beginPath();
        ctx.arc(
            ctx.canvas.width / 2,
            ctx.canvas.height / 2,
            this.planeRadius,
            0,
            Math.PI * 2
        );
        ctx.stroke();
        ctx.setLineDash([]);
    }

    /**
     * Override - Base doesn't shoot directly
     */
    shoot(gameManager) {
        // Base doesn't shoot
    }

    /**
     * Override - Base doesn't need targets
     */
    findTarget(gameManager) {
        // Base doesn't target
    }
}

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = AC130Tower;
}