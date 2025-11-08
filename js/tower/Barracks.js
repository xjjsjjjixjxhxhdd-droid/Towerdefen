// ===== BARRACKS TOWER =====

class BarracksTower extends Tower {
    constructor(x, y) {
        super(CONSTANTS.TOWERS.BARRACKS, x, y);
        this.size = 45;
        this.units = [];
        this.maxUnits = 5;
        this.spawnRate = 1; // units per wave
        this.spawnTimer = 0;
        this.spawnInterval = 10; // seconds
        this.unitStats = {
            health: 100,
            damage: 10,
            speed: 1.0,
            range: 50
        };
        this.rallyPoint = null;
    }

    /**
     * Update tower
     */
    update(deltaTime, gameManager) {
        // Spawn units
        if (this.units.length < this.maxUnits) {
            this.spawnTimer += deltaTime;
            
            if (this.spawnTimer >= this.spawnInterval) {
                this.spawnUnit(gameManager);
                this.spawnTimer = 0;
            }
        }

        // Update units
        this.updateUnits(deltaTime, gameManager);
    }

    /**
     * Spawn unit
     */
    spawnUnit(gameManager) {
        const unit = {
            id: `unit_${Date.now()}_${Math.random()}`,
            x: this.x,
            y: this.y,
            health: this.unitStats.health,
            maxHealth: this.unitStats.health,
            damage: this.unitStats.damage,
            speed: this.unitStats.speed,
            range: this.unitStats.range,
            target: null,
            cooldown: 0,
            pathProgress: 0,
            alive: true
        };

        this.units.push(unit);

        // Visual effect
        if (gameManager.uiManager) {
            gameManager.uiManager.createParticle(this.x, this.y, 'spark');
        }
    }

    /**
     * Update units
     */
    updateUnits(deltaTime, gameManager) {
        this.units = this.units.filter(unit => {
            if (!unit.alive) return false;

            // Find target
            unit.target = gameManager.waveManager.getClosestEnemy(
                unit.x,
                unit.y,
                unit.range,
                false
            );

            if (unit.target) {
                // Attack
                unit.cooldown -= deltaTime;
                
                if (unit.cooldown <= 0) {
                    gameManager.waveManager.damageEnemy(
                        unit.target,
                        unit.damage,
                        0
                    );
                    unit.cooldown = 1;

                    // Show attack effect
                    if (gameManager.uiManager) {
                        gameManager.uiManager.createParticle(
                            unit.target.position.x,
                            unit.target.position.y,
                            'spark'
                        );
                    }
                }
            } else {
                // Move along path
                this.moveUnitAlongPath(unit, deltaTime, gameManager);
            }

            return true;
        });
    }

    /**
     * Move unit along path
     */
    moveUnitAlongPath(unit, deltaTime, gameManager) {
        if (!gameManager.currentPath) return;

        const moveDistance = unit.speed * deltaTime * 50;
        const pathLength = gameManager.currentPath.totalLength;
        
        unit.pathProgress += moveDistance / pathLength;
        unit.pathProgress = Math.min(1.0, unit.pathProgress);

        // Get position on path
        const position = gameManager.pathSystem.getPositionOnPath(
            gameManager.currentPath,
            unit.pathProgress
        );

        unit.x = position.x;
        unit.y = position.y;

        // Check if reached end
        if (unit.pathProgress >= 1.0) {
            unit.alive = false;
        }
    }

    /**
     * Set rally point
     */
    setRallyPoint(x, y) {
        this.rallyPoint = { x, y };
    }

    /**
     * Draw tower
     */
    draw(ctx) {
        // Draw barracks building
        ctx.fillStyle = '#8B0000';
        ctx.fillRect(
            this.x - this.size / 2,
            this.y - this.size / 2,
            this.size,
            this.size
        );

        // Draw roof
        ctx.fillStyle = '#A52A2A';
        ctx.beginPath();
        ctx.moveTo(this.x - this.size / 2 - 5, this.y - this.size / 2);
        ctx.lineTo(this.x, this.y - this.size / 2 - 15);
        ctx.lineTo(this.x + this.size / 2 + 5, this.y - this.size / 2);
        ctx.closePath();
        ctx.fill();

        // Draw door
        ctx.fillStyle = '#654321';
        ctx.fillRect(
            this.x - 8,
            this.y + 5,
            16,
            this.size / 2 - 5
        );

        // Draw windows
        ctx.fillStyle = '#FFD700';
        ctx.fillRect(this.x - 15, this.y - 10, 8, 8);
        ctx.fillRect(this.x + 7, this.y - 10, 8, 8);

        // Draw flag
        ctx.strokeStyle = '#333333';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(this.x, this.y - this.size / 2 - 15);
        ctx.lineTo(this.x, this.y - this.size / 2 - 30);
        ctx.stroke();

        ctx.fillStyle = '#FF0000';
        ctx.beginPath();
        ctx.moveTo(this.x, this.y - this.size / 2 - 30);
        ctx.lineTo(this.x + 15, this.y - this.size / 2 - 25);
        ctx.lineTo(this.x, this.y - this.size / 2 - 20);
        ctx.closePath();
        ctx.fill();

        // Draw icon
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '24px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(this.getIcon(), this.x, this.y);

        // Draw unit count
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 12px Arial';
        ctx.fillText(
            `Units: ${this.units.length}/${this.maxUnits}`,
            this.x,
            this.y + this.size / 2 + 15
        );

        // Draw spawn progress bar
        if (this.units.length < this.maxUnits) {
            const barWidth = this.size;
            const barHeight = 4;
            const x = this.x - barWidth / 2;
            const y = this.y + this.size / 2 + 25;

            ctx.fillStyle = '#333333';
            ctx.fillRect(x, y, barWidth, barHeight);

            const progress = this.spawnTimer / this.spawnInterval;
            ctx.fillStyle = '#4CAF50';
            ctx.fillRect(x, y, barWidth * progress, barHeight);
        }

        // Draw rally point
        if (this.rallyPoint) {
            ctx.strokeStyle = '#FFD700';
            ctx.lineWidth = 2;
            ctx.setLineDash([5, 5]);
            ctx.beginPath();
            ctx.moveTo(this.x, this.y);
            ctx.lineTo(this.rallyPoint.x, this.rallyPoint.y);
            ctx.stroke();
            ctx.setLineDash([]);

            ctx.fillStyle = '#FFD700';
            ctx.beginPath();
            ctx.arc(this.rallyPoint.x, this.rallyPoint.y, 8, 0, Math.PI * 2);
            ctx.fill();
        }

        // Draw units
        this.drawUnits(ctx);

        // Draw upgrade indicators
        this.drawUpgradeIndicators(ctx);
    }

    /**
     * Draw units
     */
    drawUnits(ctx) {
        this.units.forEach(unit => {
            if (!unit.alive) return;

            // Draw unit
            ctx.fillStyle = '#4CAF50';
            ctx.beginPath();
            ctx.arc(unit.x, unit.y, 6, 0, Math.PI * 2);
            ctx.fill();

            // Draw health bar
            const barWidth = 12;
            const barHeight = 2;
            const x = unit.x - barWidth / 2;
            const y = unit.y - 10;

            const healthPercent = unit.health / unit.maxHealth;

            ctx.fillStyle = '#333333';
            ctx.fillRect(x, y, barWidth, barHeight);

            ctx.fillStyle = healthPercent > 0.5 ? '#4CAF50' : '#FF4444';
            ctx.fillRect(x, y, barWidth * healthPercent, barHeight);

            // Draw weapon
            if (unit.target) {
                ctx.strokeStyle = '#FFD700';
                ctx.lineWidth = 1;
                ctx.beginPath();
                ctx.moveTo(unit.x, unit.y);
                ctx.lineTo(unit.target.position.x, unit.target.position.y);
                ctx.stroke();
            }
        });
    }

    /**
     * Override - Barracks doesn't shoot directly
     */
    shoot(gameManager) {
        // Barracks doesn't shoot
    }

    /**
     * Override - Barracks doesn't need targets
     */
    findTarget(gameManager) {
        // Barracks doesn't target
    }
}

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = BarracksTower;
}