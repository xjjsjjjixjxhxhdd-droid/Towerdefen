// ===== STORAGE MANAGER =====

class StorageManager {
    constructor() {
        this.prefix = 'td_';
    }

    /**
     * Save data to localStorage
     */
    save(key, data) {
        try {
            const serialized = JSON.stringify(data);
            localStorage.setItem(this.prefix + key, serialized);
            return true;
        } catch (error) {
            console.error('Storage save error:', error);
            return false;
        }
    }

    /**
     * Load data from localStorage
     */
    load(key, defaultValue = null) {
        try {
            const item = localStorage.getItem(this.prefix + key);
            return item ? JSON.parse(item) : defaultValue;
        } catch (error) {
            console.error('Storage load error:', error);
            return defaultValue;
        }
    }

    /**
     * Remove data from localStorage
     */
    remove(key) {
        try {
            localStorage.removeItem(this.prefix + key);
            return true;
        } catch (error) {
            console.error('Storage remove error:', error);
            return false;
        }
    }

    /**
     * Clear all game data
     */
    clear() {
        try {
            const keys = Object.keys(localStorage);
            keys.forEach(key => {
                if (key.startsWith(this.prefix)) {
                    localStorage.removeItem(key);
                }
            });
            return true;
        } catch (error) {
            console.error('Storage clear error:', error);
            return false;
        }
    }

    /**
     * Check if key exists
     */
    has(key) {
        return localStorage.getItem(this.prefix + key) !== null;
    }

    /**
     * Get storage size
     */
    getSize() {
        let size = 0;
        for (let key in localStorage) {
            if (localStorage.hasOwnProperty(key) && key.startsWith(this.prefix)) {
                size += localStorage[key].length + key.length;
            }
        }
        return size;
    }

    /**
     * Save settings
     */
    saveSettings(settings) {
        return this.save('settings', settings);
    }

    /**
     * Load settings
     */
    loadSettings() {
        return this.load('settings', {
            theme: 'light',
            themeColor: '#4CAF50',
            autoSkipWave: false,
            gameSpeed: 1,
            musicVolume: 70,
            sfxVolume: 80,
            showFPS: true,
            particleEffects: true
        });
    }

    /**
     * Save game progress
     */
    saveProgress(progress) {
        return this.save('progress', {
            ...progress,
            timestamp: Date.now()
        });
    }

    /**
     * Load game progress
     */
    loadProgress() {
        return this.load('progress');
    }

    /**
     * Save statistics
     */
    saveStats(stats) {
        const currentStats = this.loadStats();
        const updatedStats = {
            ...currentStats,
            ...stats,
            gamesPlayed: (currentStats.gamesPlayed || 0) + 1,
            lastPlayed: Date.now()
        };
        return this.save('stats', updatedStats);
    }

    /**
     * Load statistics
     */
    loadStats() {
        return this.load('stats', {
            gamesPlayed: 0,
            gamesWon: 0,
            totalPlayTime: 0,
            highestWave: 0,
            totalGoldEarned: 0,
            totalEnemiesKilled: 0,
            towersPlaced: 0,
            lastPlayed: null
        });
    }

    /**
     * Save macro
     */
    saveMacro(name, macro) {
        const macros = this.loadMacros();
        macros[name] = {
            ...macro,
            created: Date.now()
        };
        return this.save('macros', macros);
    }

    /**
     * Load macros
     */
    loadMacros() {
        return this.load('macros', {});
    }

    /**
     * Delete macro
     */
    deleteMacro(name) {
        const macros = this.loadMacros();
        delete macros[name];
        return this.save('macros', macros);
    }
}

// Create global instance
const Storage = new StorageManager();

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = StorageManager;
}