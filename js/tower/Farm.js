// ===== FARM TOWER =====

class FarmTower extends Tower {
    constructor(x, y) {
        super(CONSTANTS.TOWERS.FARM, x, y);
        this.income = 200; // Base income per wave
        this.bonusHealth = 0;
        this.waveCounter = 0;
        this.animationTimer = 0;
        this.isBank = false;
        this.bankBalance = 0;
        this.bankInterest = 0.05;
    }

    /**
     * Update tower
     */
    update(deltaTime, gameManager) {
        this.animationTimer += deltaTime;

        // Bank ability - accumulate interest
        if (this.hasAbility('Bank')) {
            this.isBank = true;
            this.bankBalance += this.income * this.bankInterest * deltaTime / 60;
        }

        // Mega Farm ability
        if (this.hasAbility('Mega Farm')) {
            this.bankInterest = 0.10;
        }
    }

    /**
     * Generate income at end of wave
     */
    generateIncome(gameManager) {
        let totalIncome = this.income;

        // Add bank balance
        if (this.isBank) {
            totalIncome += Math.floor(this.bankBalance);
            this.bankBalance = 0;
        }

        // Add to game gold
        GameConfig.addGold(totalIncome);

        // Add bonus health if path 2
        if (this.bonusHealth > 0) {
            GameConfig.heal(this.bonusHealth);
        }

        // Show income popup
        if (gameManager.uiManager) {
            gameManager.uiManager.showGoldPopup(this.x, this.y, totalIncome);
        }

        this.waveCounter++;

        return totalIncome;
    }

    /**
     * Draw tower
     */
    draw(ctx) {
        // Draw farm base
        ctx.fillStyle = CONSTANTS.COLORS.TOWER[this.config.id];
        ctx.fillRect(
            this.x - this.size / 2,
            this.y - this.size / 2,
            this.size,
            this.size
        );

        // Draw animated crops
        const cropSize = 8;
        const rows = 3;
        const cols = 3;
        const spacing = this.size / (cols + 1);

        for (let row = 0; row < rows; row++) {
            for (let col = 0; col < cols; col++) {
                const cropX = this.x - this.size / 2 + spacing * (col + 1);
                const cropY = this.y - this.size / 2 + spacing * (row + 1);
                
                // Animate crops growing
                const growthPhase = (this.animationTimer + row + col) % 2;
                const cropHeight = cropSize * (0.5 + growthPhase * 0.5);

                ctx.fillStyle = '#90EE90';
                ctx.fillRect(
                    cropX - cropSize / 4,
                    cropY - cropHeight / 2,
                    cropSize / 2,
                    cropHeight
                );
            }
        }

        // Draw icon
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '20px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(this.getIcon(), this.x, this.y);

        // Draw income indicator
        ctx.fillStyle = '#FFD700';
        ctx.font = 'bold 12px Arial';
        ctx.fillText(
            `+${Helpers.formatNumber(this.income)}G`,
            this.x,
            this.y + this.size / 2 + 15
        );

        // Draw bank balance if applicable
        if (this.isBank && this.bankBalance > 0) {
            ctx.fillStyle = '#4CAF50';
            ctx.font = 'bold 10px Arial';
            ctx.fillText(
                `Bank: ${Math.floor(this.bankBalance)}G`,
                this.x,
                this.y - this.size / 2 - 10
            );
        }

        // Draw upgrade indicators
        this.drawUpgradeIndicators(ctx);
    }

    /**
     * Override - Farm doesn't shoot
     */
    shoot(gameManager) {
        // Farms don't shoot
    }

    /**
     * Override - Farm doesn't need targets
     */
    findTarget(gameManager) {
        // Farms don't target
    }
}

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = FarmTower;
}