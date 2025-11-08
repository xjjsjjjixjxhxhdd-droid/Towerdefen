// ===== DJ TOWER =====

class DJTower extends Tower {
    constructor(x, y) {
        super(CONSTANTS.TOWERS.DJ, x, y);
        this.buffRadius = 180;
        this.buffMultiplier = 1.15;
        this.upgradeDiscount = 0;
        this.animationPhase = 0;
        this.hasSkill = false;
        this.skillCooldown = 20;
        this.skillTimer = 0;
        this.raveMode = false;
    }

    /**
     * Update tower
     */
    update(deltaTime, gameManager) {
        this.animationPhase += deltaTime * 5;

        // Update skill
        if (this.skillTimer > 0) {
            this.skillTimer -= deltaTime;
        }

        // Check for Rave Mode ability
        if (this.upgrades.path1 >= 3) {
            this.hasSkill = true;
        }

        // Deactivate rave mode
        if (this.raveMode && this.skillTimer <= 0) {
            this.raveMode = false;
        }
    }

    /**
     * Use skill - Rave Mode
     */
    useSkill(gameManager) {
        if (!this.hasSkill) {
            Helpers.showNotification('Skill not unlocked!', 'warning', 2000);
            return false;
        }

        if (this.skillTimer > 0) {
            Helpers.showNotification(
                `Skill on cooldown: ${Math.ceil(this.skillTimer)}s`,
                'warning',
                2000
            );
            return false;
        }

        // Activate rave mode
        this.raveMode = true;
        this.skillTimer = this.skillCooldown;

        // Apply super buff
        gameManager.buffSystem.applySkillBuff(this, {
            damageMultiplier: 2.0,
            fireRateMultiplier: 2.0,
            duration: 10
        });

        Helpers.showNotification('🎵 RAVE MODE! 🎵', 'success', 2000);
        return true;
    }

    /**
     * Draw tower
     */
    draw(ctx) {
        // Draw base
        ctx.fillStyle = CONSTANTS.COLORS.TOWER[this.config.id];
        ctx.fillRect(
            this.x - this.size / 2,
            this.y - this.size / 2,
            this.size,
            this.size
        );

        // Draw animated DJ equipment
        const phase = this.animationPhase;

        // Turntables
        ctx.fillStyle = '#333333';
        ctx.beginPath();
        ctx.arc(this.x - 8, this.y, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(this.x + 8, this.y, 6, 0, Math.PI * 2);
        ctx.fill();

        // Spinning records
        ctx.save();
        ctx.translate(this.x - 8, this.y);
        ctx.rotate(phase);
        ctx.fillStyle = '#FF1493';
        ctx.fillRect(-2, -2, 4, 4);
        ctx.restore();

        ctx.save();
        ctx.translate(this.x + 8, this.y);
        ctx.rotate(-phase);
        ctx.fillStyle = '#FF1493';
        ctx.fillRect(-2, -2, 4, 4);
        ctx.restore();

        // Draw icon
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '20px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(this.getIcon(), this.x, this.y - 5);

        // Draw buff radius
        const radiusColor = this.raveMode ? 
            `rgba(255, 20, 147, ${0.3 + Math.sin(phase * 2) * 0.2})` :
            'rgba(255, 20, 147, 0.2)';

        ctx.strokeStyle = radiusColor;
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.buffRadius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);

        // Draw sound waves
        for (let i = 0; i < 3; i++) {
            const wavePhase = (phase + i * Math.PI * 2 / 3) % (Math.PI * 2);
            const waveRadius = 20 + wavePhase / (Math.PI * 2) * 30;
            const alpha = 1 - wavePhase / (Math.PI * 2);

            ctx.strokeStyle = `rgba(255, 20, 147, ${alpha * 0.5})`;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(this.x, this.y, waveRadius, 0, Math.PI * 2);
            ctx.stroke();
        }

        // Draw rave mode effects
        if (this.raveMode) {
            // Flashing lights
            const colors = ['#FF0000', '#00FF00', '#0000FF', '#FFFF00', '#FF00FF'];
            const colorIndex = Math.floor(phase * 2) % colors.length;

            ctx.save();
            ctx.globalAlpha = 0.3;
            ctx.fillStyle = colors[colorIndex];
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.buffRadius, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();

            // Particles
            for (let i = 0; i < 8; i++) {
                const angle = phase + (Math.PI * 2 * i) / 8;
                const distance = 40 + Math.sin(phase * 3) * 10;
                const px = this.x + Math.cos(angle) * distance;
                const py = this.y + Math.sin(angle) * distance;

                ctx.fillStyle = colors[(i + Math.floor(phase * 2)) % colors.length];
                ctx.beginPath();
                ctx.arc(px, py, 4, 0, Math.PI * 2);
                ctx.fill();
            }
        }

        // Draw skill indicator
        if (this.hasSkill) {
            const radius = 12;
            const x = this.x + this.size / 2 + 15;
            const y = this.y;

            ctx.fillStyle = '#333333';
            ctx.beginPath();
            ctx.arc(x, y, radius, 0, Math.PI * 2);
            ctx.fill();

            if (this.skillTimer > 0) {
                const progress = 1 - (this.skillTimer / this.skillCooldown);
                ctx.fillStyle = '#FF1493';
                ctx.beginPath();
                ctx.moveTo(x, y);
                ctx.arc(x, y, radius, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * progress);
                ctx.closePath();
                ctx.fill();
            } else {
                ctx.fillStyle = '#4CAF50';
                ctx.beginPath();
                ctx.arc(x, y, radius, 0, Math.PI * 2);
                ctx.fill();

                ctx.fillStyle = '#FFFFFF';
                ctx.font = 'bold 10px Arial';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText('🎵', x, y);
            }
        }

        // Draw upgrade indicators
        this.drawUpgradeIndicators(ctx);
    }

    /**
     * Override - DJ doesn't shoot
     */
    shoot(gameManager) {
        // DJ doesn't shoot
    }

    /**
     * Override - DJ doesn't need targets
     */
    findTarget(gameManager) {
        // DJ doesn't target
    }
}

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = DJTower;
}