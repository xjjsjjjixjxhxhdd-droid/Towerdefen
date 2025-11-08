// ===== HELICOPTER TOWER =====

class HelicopterTower extends Tower {
    constructor(x, y) {
        super(CONSTANTS.TOWERS.HELICOPTER, x, y);
        this.canMove = true;
        this.isMoving = false;
        this.moveTarget = { x: x, y: y };
        this.moveSpeed = 100; // pixels per second
        this.rotorRotation = 0;
        this.model = 'MH-6'; // Default model
        this.armor = 0;
        this.size = 35;
    }

    /**
     * Update tower
     */
    update(deltaTime, gameManager) {
        // Update rotor rotation
        this.rotorRotation += deltaTime * 20;

        // Handle movement
        if (this.isMoving) {
            this.updateMovement(deltaTime);
        }

        // Update model based on upgrades
        if (this.upgrades.path1 >= 3) {
            this.model = 'AH-64';
        }
        if (this.upgrades.path2 >= 3) {
            this.model = 'Mi-28';
        }

        // Normal tower update
        super.update(deltaTime, gameManager);
    }

    /**
     * Update movement
     */
    updateMovement(deltaTime) {
        const dx = this.moveTarget.x - this.x;
        const dy = this.moveTarget.y - this.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < 5) {
            // Reached destination
            this.isMoving = false;
            this.x = this.moveTarget.x;
            this.y = this.moveTarget.y;
        } else {
            // Move towards target
            const moveDistance = this.moveSpeed * deltaTime;
            this.x += (dx / distance) * moveDistance;
            this.y += (dy / distance) * moveDistance;
        }
    }

    /**
     * Move to position
     */
    moveTo(x, y) {
        this.moveTarget = { x, y };
        this.isMoving = true;
    }

    /**
     * Shoot projectile
     */
    shoot(gameManager) {
        if (!this.target) return;

        // Rocket pods ability
        const hasRocketPods = this.hasAbility('Rocket Pods');
        const shots = hasRocketPods ? 4 : 2;

        for (let i = 0; i < shots; i++) {
            const spreadAngle = (i - (shots - 1) / 2) * 0.15;
            
            gameManager.projectileSystem.createProjectile({
                type: hasRocketPods ? 'MISSILE' : 'BULLET',
                x: this.x,
                y: this.y,
                targetX: this.target.position.x + Math.sin(spreadAngle) * 30,
                targetY: this.target.position.y + Math.cos(spreadAngle) * 30,
                target: this.target,
                damage: gameManager.buffSystem.getBuffedStat(this, 'damage', this.damage),
                armorPenetration: this.armorPenetration
            });
        }
    }

    /**
     * Draw tower
     */
    draw(ctx) {
        // Draw shadow
        ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
        ctx.beginPath();
        ctx.ellipse(this.x, this.y + 10, this.size / 2, this.size / 4, 0, 0, Math.PI * 2);
        ctx.fill();

        // Draw helicopter body
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation);

        // Body
        ctx.fillStyle = this.getHelicopterColor();
        ctx.beginPath();
        ctx.ellipse(0, 0, this.size / 2, this.size / 3, 0, 0, Math.PI * 2);
        ctx.fill();

        // Cockpit
        ctx.fillStyle = '#87CEEB';
        ctx.beginPath();
        ctx.ellipse(-5, -2, 8, 6, 0, 0, Math.PI * 2);
        ctx.fill();

        // Tail
        ctx.fillStyle = this.getHelicopterColor();
        ctx.fillRect(this.size / 4, -2, this.size / 2, 4);

        // Tail rotor
        ctx.save();
        ctx.translate(this.size * 0.75, 0);
        ctx.rotate(this.rotorRotation * 2);
        ctx.strokeStyle = '#333333';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-5, 0);
        ctx.lineTo(5, 0);
        ctx.stroke();
        ctx.restore();

        ctx.restore();

        // Draw main rotor
        ctx.save();
        ctx.translate(this.x, this.y - 5);
        ctx.rotate(this.rotorRotation);

        ctx.strokeStyle = 'rgba(51, 51, 51, 0.5)';
        ctx.lineWidth = 3;
        
        for (let i = 0; i < 4; i++) {
            ctx.save();
            ctx.rotate((Math.PI / 2) * i);
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(this.size / 2 + 5, 0);
            ctx.stroke();
            ctx.restore();
        }

        ctx.restore();

        // Draw model name
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 10px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(this.model, this.x, this.y + this.size / 2 + 15);

        // Draw movement indicator
        if (this.isMoving) {
            ctx.strokeStyle = '#00FFFF';
            ctx.lineWidth = 2;
            ctx.setLineDash([5, 5]);
            ctx.beginPath();
            ctx.moveTo(this.x, this.y);
            ctx.lineTo(this.moveTarget.x, this.moveTarget.y);
            ctx.stroke();
            ctx.setLineDash([]);

            // Target marker
            ctx.fillStyle = '#00FFFF';
            ctx.beginPath();
            ctx.arc(this.moveTarget.x, this.moveTarget.y, 8, 0, Math.PI * 2);
            ctx.fill();
        }

        // Draw upgrade indicators
        this.drawUpgradeIndicators(ctx);
    }

    /**
     * Get helicopter color based on model
     */
    getHelicopterColor() {
        const colors = {
            'MH-6': '#4A4A4A',
            'AH-64': '#2F4F2F',
            'Mi-28': '#8B4513'
        };
        return colors[this.model] || '#4A4A4A';
    }
}

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = HelicopterTower;
}