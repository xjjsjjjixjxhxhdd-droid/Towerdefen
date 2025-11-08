// ===== COMMANDER TOWER =====

class CommanderTower extends Tower {
    constructor(x, y) {
        super(CONSTANTS.TOWERS.COMMANDER, x, y);
        this.buffRadius = 200;
        this.buffMultiplier = 1.1;
        this.skillCooldown = 30;
        this.skillDuration = 10;
        this.skillTimer = 0;
        this.skillActive = false;
        this.hasSkill = false;
    }

    /**
     * Update tower
     */
    update(deltaTime, gameManager) {
        // Update skill cooldown
        if (this.skillTimer > 0) {
            this.skillTimer -= deltaTime;
        }

        // Check if has skill ability
        if (this.upgrades.path1 >= 3) {
            this.hasSkill = true;
        }

        // Deactivate skill when duration ends
        if (this.skillActive && this.skillTimer <= this.skillCooldown - this.skillDuration) {
            this.skillActive = false;
        }
    }

    /**
     * Use skill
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

        // Activate skill
        this.skillActive = true;
        this.skillTimer = this.skillCooldown;

        // Apply buff to nearby towers
        gameManager.buffSystem.applySkillBuff(this, {
            damageMultiplier: 1.5,
            fireRateMultiplier: 1.5,
            duration: this.skillDuration
        });

        // Visual effect
        this.createSkillEffect(gameManager);

        Helpers.showNotification('Call to Arms activated!', 'success', 2000);
        return true;
    }

    /**
     * Create skill effect
     */
    createSkillEffect(gameManager) {
        if (!gameManager.uiManager) return;

        // Create expanding circle effect
        const skillEffect = document.createElement('div');
        skillEffect.className = 'skill-effect';
        skillEffect.style.left = (this.x - this.buffRadius) + 'px';
        skillEffect.style.top = (this.y - this.buffRadius) + 'px';
        skillEffect.style.width = (this.buffRadius * 2) + 'px';
        skillEffect.style.height = (this.buffRadius * 2) + 'px';

        document.body.appendChild(skillEffect);

        setTimeout(() => {
            skillEffect.remove();
        }, 1000);
    }

    /**
     * Draw tower
     */
    draw(ctx) {
        super.draw(ctx);

        // Draw buff radius
        ctx.strokeStyle = this.skillActive ? 
            'rgba(255, 215, 0, 0.5)' : 
            'rgba(255, 215, 0, 0.2)';
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.buffRadius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);

        // Draw skill cooldown indicator
        if (this.hasSkill) {
            const radius = 15;
            const x = this.x;
            const y = this.y - this.size / 2 - 25;

            // Background circle
            ctx.fillStyle = '#333333';
            ctx.beginPath();
            ctx.arc(x, y, radius, 0, Math.PI * 2);
            ctx.fill();

            // Cooldown arc
            if (this.skillTimer > 0) {
                const progress = 1 - (this.skillTimer / this.skillCooldown);
                ctx.fillStyle = '#FFD700';
                ctx.beginPath();
                ctx.moveTo(x, y);
                ctx.arc(x, y, radius, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * progress);
                ctx.closePath();
                ctx.fill();

                // Cooldown text
                ctx.fillStyle = '#FFFFFF';
                ctx.font = 'bold 10px Arial';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText(Math.ceil(this.skillTimer), x, y);
            } else {
                // Ready indicator
                ctx.fillStyle = '#4CAF50';
                ctx.beginPath();
                ctx.arc(x, y, radius, 0, Math.PI * 2);
                ctx.fill();

                ctx.fillStyle = '#FFFFFF';
                ctx.font = 'bold 12px Arial';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText('✓', x, y);
            }
        }

        // Draw skill active indicator
        if (this.skillActive) {
            ctx.save();
            ctx.globalAlpha = 0.5 + Math.sin(Date.now() / 200) * 0.3;
            ctx.strokeStyle = '#FFD700';
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size / 2 + 5, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
        }
    }

    /**
     * Override - Commander doesn't shoot
     */
    shoot(gameManager) {
        // Commander doesn't shoot
    }

    /**
     * Override - Commander doesn't need targets
     */
    findTarget(gameManager) {
        // Commander doesn't target
    }
}

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = CommanderTower;
}