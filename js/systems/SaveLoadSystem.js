// ===== SAVE/LOAD SYSTEM =====

class SaveLoadSystem {
    constructor(gameManager) {
        this.gameManager = gameManager;
        this.autoSaveInterval = 60; // seconds
        this.autoSaveTimer = 0;
        this.maxSaveSlots = 3;
    }

    /**
     * Update auto-save
     */
    update(deltaTime) {
        if (!GameConfig.settings.autoSave) return;

        this.autoSaveTimer += deltaTime;

        if (this.autoSaveTimer >= this.autoSaveInterval) {
            this.autoSave();
            this.autoSaveTimer =  0;
        }
    }

    /**
     * Auto-save game
     */
    autoSave() {
        this.saveGame('autosave');
        console.log('Auto-saved game');
    }

    /**
     * Save game to slot
     */
    saveGame(slotName = 'quicksave') {
        try {
            const saveData = {
                version: '1.0.0',
                timestamp: Date.now(),
                difficulty: GameConfig.currentDifficulty,
                wave: GameConfig.currentWave,
                gold: GameConfig.gold,
                health: GameConfig.health,
                score: GameConfig.score,
                gameTime: GameConfig.gameTime,
                towers: this.serializeTowers(),
                waveManager: this.serializeWaveManager(),
                stats: this.gameManager.stats,
                settings: GameConfig.settings
            };

            Storage.save(`save_${slotName}`, saveData);
            
            Helpers.showNotification('Game saved!', 'success', 2000);
            return true;
        } catch (error) {
            console.error('Save error:', error);
            Helpers.showNotification('Failed to save game', 'error', 2000);
            return false;
        }
    }

    /**
     * Load game from slot
     */
    loadGame(slotName = 'quicksave') {
        try {
            const saveData = Storage.load(`save_${slotName}`);
            
            if (!saveData) {
                Helpers.showNotification('No save found', 'warning', 2000);
                return false;
            }

            // Restore game state
            GameConfig.currentDifficulty = saveData.difficulty;
            GameConfig.currentWave = saveData.wave;
            GameConfig.gold = saveData.gold;
            GameConfig.health = saveData.health;
            GameConfig.score = saveData.score;
            GameConfig.gameTime = saveData.gameTime;

            // Clear current game
            this.gameManager.towers = [];
            this.gameManager.projectiles = [];
            this.gameManager.particles = [];
            this.gameManager.occupiedCells.clear();

            // Restore towers
            this.deserializeTowers(saveData.towers);

            // Restore wave manager
            this.deserializeWaveManager(saveData.waveManager);

            // Restore stats
            this.gameManager.stats = saveData.stats;

            // Update UI
            this.gameManager.uiManager.updateUI();

            Helpers.showNotification('Game loaded!', 'success', 2000);
            return true;
        } catch (error) {
            console.error('Load error:', error);
            Helpers.showNotification('Failed to load game', 'error', 2000);
            return false;
        }
    }

    /**
     * Serialize towers
     */
    serializeTowers() {
        return this.gameManager.towers.map(tower => ({
            configId: tower.config.id,
            x: tower.x,
            y: tower.y,
            upgrades: tower.upgrades,
            totalSpent: tower.totalSpent,
            specialAbilities: tower.specialAbilities
        }));
    }

    /**
     * Deserialize towers
     */
    deserializeTowers(towersData) {
        towersData.forEach(data => {
            const config = CONSTANTS.TOWERS[data.configId.toUpperCase()];
            if (!config) return;

            const tower = this.gameManager.createTowerInstance(config, data.x, data.y);
            if (!tower) return;

            tower.upgrades = data.upgrades;
            tower.totalSpent = data.totalSpent;
            tower.specialAbilities = data.specialAbilities || [];

            // Apply upgrades
            for (let i = 0; i < tower.upgrades.path1; i++) {
                this.gameManager.upgradeSystem.applyUpgrade(tower, 1, i);
            }
            for (let i = 0; i < tower.upgrades.path2; i++) {
                this.gameManager.upgradeSystem.applyUpgrade(tower, 2, i);
            }

            this.gameManager.towers.push(tower);

            // Mark cell as occupied
            const gridPos = Helpers.getGridPosition(
                tower.x,
                tower.y,
                CONSTANTS.GAME.GRID_SIZE
            );
            const cellKey = `${gridPos.gridX},${gridPos.gridY}`;
            this.gameManager.occupiedCells.add(cellKey);
        });
    }

    /**
     * Serialize wave manager
     */
    serializeWaveManager() {
        return {
            currentWave: this.gameManager.waveManager.currentWave,
            waveInProgress: this.gameManager.waveManager.waveInProgress,
            enemiesKilled: this.gameManager.waveManager.enemiesKilled
        };
    }

    /**
     * Deserialize wave manager
     */
    deserializeWaveManager(data) {
        this.gameManager.waveManager.currentWave = data.currentWave;
        this.gameManager.waveManager.waveInProgress = data.waveInProgress;
        this.gameManager.waveManager.enemiesKilled = data.enemiesKilled;
    }

    /**
     * Get all save slots
     */
    getSaveSlots() {
        const slots = [];

        for (let i = 1; i <= this.maxSaveSlots; i++) {
            const saveData = Storage.load(`save_slot${i}`);
            slots.push({
                id: `slot${i}`,
                name: `Save Slot ${i}`,
                data: saveData,
                exists: saveData !== null
            });
        }

        // Add autosave
        const autoSave = Storage.load('save_autosave');
        slots.push({
            id: 'autosave',
            name: 'Auto Save',
            data: autoSave,
            exists: autoSave !== null
        });

        return slots;
    }

    /**
     * Delete save slot
     */
    deleteSave(slotName) {
        Storage.remove(`save_${slotName}`);
        Helpers.showNotification('Save deleted', 'info', 2000);
    }

    /**
     * Show save/load menu
     */
    showSaveLoadMenu(mode = 'save') {
        const slots = this.getSaveSlots();
        
        const menu = document.createElement('div');
        menu.className = 'save-load-menu overlay-menu';
        menu.innerHTML = `
            <div class="overlay-content">
                <h2>${mode === 'save' ? '💾 Save Game' : '📂 Load Game'}</h2>
                
                <div class="save-slots">
                    ${slots.map(slot => this.renderSaveSlot(slot, mode)).join('')}
                </div>

                <button class="btn btn-secondary" id="closeSaveLoadBtn">Cancel</button>
            </div>
        `;

        document.body.appendChild(menu);

        // Setup event listeners
        slots.forEach(slot => {
            const btn = document.getElementById(`${mode}_${slot.id}`);
            if (btn) {
                btn.addEventListener('click', () => {
                    if (mode === 'save') {
                        this.saveGame(slot.id);
                    } else {
                        this.loadGame(slot.id);
                    }
                    menu.remove();
                });
            }

            if (slot.exists) {
                const deleteBtn = document.getElementById(`delete_${slot.id}`);
                if (deleteBtn) {
                    deleteBtn.addEventListener('click', (e) => {
                        e.stopPropagation();
                        if (confirm('Delete this save?')) {
                            this.deleteSave(slot.id);
                            menu.remove();
                            this.showSaveLoadMenu(mode);
                        }
                    });
                }
            }
        });

        document.getElementById('closeSaveLoadBtn').addEventListener('click', () => {
            menu.remove();
        });
    }

    /**
     * Render save slot
     */
    renderSaveSlot(slot, mode) {
        if (!slot.exists && mode === 'load') {
            return `
                <div class="save-slot empty">
                    <div class="save-slot-name">${slot.name}</div>
                    <div class="save-slot-info">Empty Slot</div>
                </div>
            `;
        }

        const data = slot.data;
        const date = data ? new Date(data.timestamp).toLocaleString() : '';

        return `
            <div class="save-slot ${slot.exists ? 'filled' : 'empty'}">
                <div class="save-slot-header">
                    <div class="save-slot-name">${slot.name}</div>
                    ${slot.exists ? `<button class="btn-icon" id="delete_${slot.id}">🗑️</button>` : ''}
                </div>
                ${slot.exists ? `
                    <div class="save-slot-info">
                        <div>Wave: ${data.wave}</div>
                        <div>Gold: ${Helpers.formatNumber(data.gold)}</div>
                        <div>Difficulty: ${data.difficulty}</div>
                        <div class="save-slot-date">${date}</div>
                    </div>
                ` : '<div class="save-slot-info">Empty Slot</div>'}
                <button class="btn btn-primary" id="${mode}_${slot.id}">
                    ${mode === 'save' ? 'Save' : 'Load'}
                </button>
            </div>
        `;
    }

    /**
     * Export save to file
     */
    exportSave(slotName) {
        const saveData = Storage.load(`save_${slotName}`);
        if (!saveData) {
            Helpers.showNotification('No save found', 'warning', 2000);
            return;
        }

        const json = JSON.stringify(saveData, null, 2);
        const blob = new Blob([json], { type: 'application/json' });
        const url = URL.createObjectURL(blob);

        const a = document.createElement('a');
        a.href = url;
        a.download = `towerdefense_save_${slotName}_${Date.now()}.json`;
        a.click();

        URL.revokeObjectURL(url);
        Helpers.showNotification('Save exported!', 'success', 2000);
    }

    /**
     * Import save from file
     */
    importSave(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();

            reader.onload = (e) => {
                try {
                    const saveData = JSON.parse(e.target.result);
                    
                    // Validate save data
                    if (!saveData.version || !saveData.difficulty) {
                        throw new Error('Invalid save file');
                    }

                    // Save to slot
                    Storage.save('save_imported', saveData);
                    
                    Helpers.showNotification('Save imported!', 'success', 2000);
                    resolve(saveData);
                } catch (error) {
                    Helpers.showNotification('Failed to import save', 'error', 2000);
                    reject(error);
                }
            };

            reader.onerror = () => {
                Helpers.showNotification('Failed to read file', 'error', 2000);
                reject(new Error('File read error'));
            };

            reader.readAsText(file);
        });
    }
}

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = SaveLoadSystem;
}