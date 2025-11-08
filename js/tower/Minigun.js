// ===== MINIGUN TOWER =====

class MinigunTower extends Tower {
    constructor(x, y) {
        super(CONSTANTS.TOWERS.MINIGUN, x, y);
        this.spinUpLevel = 0;
        this.maxSpinUp = 5;
        this.spinUpRate = 0.5; // per second
        this.spinDownRate = 1.0; // per second
        this.isShooting = false;
    }

    /**
     * Update tower
     */
    update(deltaTime, gameManager) {
        // Find target
        this.findTarget(gameManager);

        this.isShooting = this.target !== null;

        // Update spin up/down
        if (this.isShooting) {
            this.spinUpLevel = Math.min(
                this.maxSpinUp,
                this.spinUpLevel + this.spinUpRate * deltaTime
            );
        } else {
            this.spinUpLevel = Math.max(
                0,
                this.spinUpLevel - this.spinDownRate * deltaTime
            );
        }

        // Calculate fire rate based on spin up
        const spinUpMultiplier = 1 + (this.spinUpLevel / this.maxSpinUp);
        
        // Check for spin up ability
        if (this.hasAbility('Spin Up')) {
            this.maxSpinUp = 10;
        }

        if (this.hasAbility('Maximum Overdrive')) {
            this.maxSpinUp = 15;
        }

        const buffedFireRate = gameManager.buffSystem.getBuffedStat(
            this,
            'fireRate',
            this.fireRate
        ) * spinUpMultiplier;

        // Update cooldown
        this.cooldown -= deltaTime * buffedFireRate;

        if (this.cooldown <= 0 && this.target) {
            this.shoot(gameManager);
            this.cooldown = 1;
        }

        // Update rotation
        if (this.target && this.target.alive) {
            const angle = Math.atan2(
                this.target.position.y - this.y,
                this.target.position.x - this.x
            );
            this.rotation = angle;
        }
    }

    /**
     * Draw tower
     */
    draw(ctx) {
        super.draw(ctx);

        // Draw spin up indicator
        if (this.spinUpLevel > 0) {
            const barWidth = this.size;
            const barHeight = 4;
            const x = this.x - barWidth / 2;
            const y = this.y + this.size / 2 + 5;

            // Background
            ctx.fillStyle = '#333333';
            ctx.fillRect(x, y, barWidth, barHeight);

            // Spin up level
            const spinPercent = this.spinUpLevel / this.maxSpinUp;
            ctx.fillStyle = spinPercent >= 0.8 ? '#FF4444' : '#FFA500';
            ctx.fillRect(x, y, barWidth * spinPercent, barHeight);
        }

        // Draw muzzle flash when shooting
        if (this.isShooting && this.cooldown < 0.1) {
            ctx.save();
            ctx.translate(this.x, this.y);
            ctx.rotate(this.rotation);
            
            ctx.fillStyle = '#FFD700';
            ctx.globalAlpha = 0.7;
            ctx.beginPath();
            ctx.arc(this.size / 2 + 10, 0, 8, 0, Math.PI * 2);
            ctx.fill();
            ctx.globalAlpha = 1;
            
            ctx.restore();
        }
    }
}

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = MinigunTower;
}