// ===== MACRO SYSTEM =====

class MacroSystem {
    constructor(gameManager) {
        this.gameManager = gameManager;
        this.macros = {};
        this.recording = false;
        this.currentMacro = null;
        this.recordedActions = [];
        
        this.loadMacros();
    }

    /**
     * Start recording macro
     */
    startRecording(name) {
        if (this.recording) {
            console.warn('Already recording a macro!');
            return false;
        }

        this.recording = true;
        this.currentMacro = name;
        this.recordedActions = [];

        Helpers.showNotification(`Recording macro: ${name}`, 'info', 2000);
        return true;
    }

    /**
     * Stop recording macro
     */
    stopRecording() {
        if (!this.recording) {
            console.warn('Not recording!');
            return false;
        }

        this.recording = false;

        if (this.recordedActions.length === 0) {
            Helpers.showNotification('No actions recorded!', 'warning', 2000);
            return false;
        }

        // Save macro
        this.macros[this.currentMacro] = {
            name: this.currentMacro,
            actions: [...this.recordedActions],
            created: Date.now()
        };

        this.saveMacros();

        Helpers.showNotification(
            `Macro saved: ${this.currentMacro} (${this.recordedActions.length} actions)`,
            'success',
            3000
        );

        this.currentMacro = null;
        this.recordedActions = [];

        return true;
    }

    /**
     * Record action
     */
    recordAction(action) {
        if (!this.recording) return;

        this.recordedActions.push({
            type: action.type,
            data: action.data,
            timestamp: Date.now()
        });
    }

    /**
     * Play macro
     */
    async playMacro(name, speed = 1.0) {
        const macro = this.macros[name];
        if (!macro) {
            Helpers.showNotification(`Macro not found: ${name}`, 'error', 2000);
            return false;
        }

        Helpers.showNotification(`Playing macro: ${name}`, 'info', 2000);

        for (let i = 0; i < macro.actions.length; i++) {
            const action = macro.actions[i];
            
            // Execute action
            await this.executeAction(action);

            // Wait for next action
            if (i < macro.actions.length - 1) {
                const nextAction = macro.actions[i + 1];
                const delay = (nextAction.timestamp - action.timestamp) / speed;
                await this.sleep(delay);
            }
        }

        Helpers.showNotification(`Macro completed: ${name}`, 'success', 2000);
        return true;
    }

    /**
     * Execute macro action
     */
    async executeAction(action) {
        switch (action.type) {
            case 'placeTower':
                this.gameManager.placeTower(action.data.x, action.data.y);
                break;

            case 'upgradeTower':
                const tower = this.gameManager.towers.find(t => t.id === action.data.towerId);
                if (tower) {
                    this.gameManager.upgradeTower(tower, action.data.path);
                }
                break;

            case 'sellTower':
                const towerToSell = this.gameManager.towers.find(t => t.id === action.data.towerId);
                if (towerToSell) {
                    this.gameManager.sellTower(towerToSell);
                }
                break;

            case 'startWave':
                this.gameManager.waveManager.startNextWave();
                break;

            case 'useSkill':
                const skillTower = this.gameManager.towers.find(t => t.id === action.data.towerId);
                if (skillTower && skillTower.useSkill) {
                    skillTower.useSkill();
                }
                break;
        }
    }

    /**
     * Delete macro
     */
    deleteMacro(name) {
        if (!this.macros[name]) {
            return false;
        }

        delete this.macros[name];
        this.saveMacros();

        Helpers.showNotification(`Macro deleted: ${name}`, 'info', 2000);
        return true;
    }

    /**
     * Get all macros
     */
    getMacros() {
        return Object.values(this.macros);
    }

    /**
     * Save macros to storage
     */
    saveMacros() {
        Storage.save('macros', this.macros);
    }

    /**
     * Load macros from storage
     */
    loadMacros() {
        this.macros = Storage.load('macros', {});
    }

    /**
     * Sleep helper
     */
    sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    /**
     * Export macro
     */
    exportMacro(name) {
        const macro = this.macros[name];
        if (!macro) return null;

        const json = JSON.stringify(macro, null, 2);
        const blob = new Blob([json], { type: 'application/json' });
        const url = URL.createObjectURL(blob);

        const a = document.createElement('a');
        a.href = url;
        a.download = `${name}_macro.json`;
        a.click();

        URL.revokeObjectURL(url);

        Helpers.showNotification(`Macro exported: ${name}`, 'success', 2000);
        return true;
    }

    /**
     * Import macro
     */
    importMacro(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();

            reader.onload = (e) => {
                try {
                    const macro = JSON.parse(e.target.result);
                    
                    if (!macro.name || !macro.actions) {
                        throw new Error('Invalid macro format');
                    }

                    this.macros[macro.name] = macro;
                    this.saveMacros();

                    Helpers.showNotification(`Macro imported: ${macro.name}`, 'success', 2000);
                    resolve(macro);
                } catch (error) {
                    Helpers.showNotification('Failed to import macro', 'error', 2000);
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
    module.exports = MacroSystem;
}