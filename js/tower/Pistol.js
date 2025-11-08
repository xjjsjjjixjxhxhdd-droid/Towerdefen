// ===== PISTOL TOWER =====

class PistolTower extends Tower {
    constructor(x, y) {
        super(CONSTANTS.TOWERS.PISTOL, x, y);
        this.multiShot = 1; // Number of shots per attack
    }

    /**
     * Shoot projectile
     */
    shoot(gameManager) {
        if (!this.target) return;

        // Check for multi-shot abilities
        let shots = this.multiShot;
        
        if (this.hasAbility('Double Shot')) {
            shots = 2;
        } else if (this.hasAbility('Triple Shot')) {
            shots = 3;
        }

        // Fire multiple shots
        for (let i = 0; i < shots; i++) {
            const spreadAngle = (i - (shots - 1) / 2) * 0.1;
            
            gameManager.projectileSystem.createProjectile({
                type: 'BULLET',
                x: this.x,
                y: this.y,
                targetX: this.target.position.x + Math.sin(spreadAngle) * 20,
                targetY: this.target.position.y + Math.cos(spreadAngle) * 20,
                target: this.target,
                damage: gameManager.buffSystem.getBuffedStat(this, 'damage', this.damage),
                armorPenetration: this.armorPenetration
            });
        }

        // Check for explosive rounds
        if (this.hasAbility('Explosive Rounds')) {
            gameManager.projectileSystem.createProjectile({
                type: 'CANNON',
                x: this.x,
                y: this.y,
                targetX: this.target.position.x,
                targetY: this.target.position.y,
                target: this.target,
                damage: gameManager.buffSystem.getBuffedStat(this, 'damage', this.damage) * 0.5,
                armorPenetration: this.armorPenetration
            });
        }
    }
}

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = PistolTower;
}