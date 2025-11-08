// ===== STATISTICS UI =====

class StatisticsUI {
    constructor() {
        this.stats = this.loadStats();
        this.sessionStats = this.resetSessionStats();
    }

    /**
     * Load statistics from storage
     */
    loadStats() {
        return Storage.load('statistics', {
            totalGamesPlayed: 0,
            totalGamesWon: 0,
            totalPlayTime: 0,
            highestWave: 0,
            totalGoldEarned: 0,
            totalEnemiesKilled: 0,
            totalTowersPlaced: 0,
            totalDamageDealt: 0,
            favoriteMap: 'map1',
            favoriteTower: 'pistol',
            achievements: []
        });
    }

    /**
     * Save statistics
     */
    saveStats() {
        Storage.save('statistics', this.stats);
    }

    /**
     * Reset session stats
     */
    resetSessionStats() {
        return {
            startTime: Date.now(),
            goldEarned: 0,
            enemiesKilled: 0,
            towersPlaced: 0,
            damageDealt: 0,
            wavesCompleted: 0
        };
    }

    /**
     * Update statistics
     */
    updateStats(gameStats) {
        // Update totals
        this.stats.totalGamesPlayed++;
        this.stats.totalPlayTime += gameStats.playTime || 0;
        this.stats.totalGoldEarned += gameStats.goldEarned || 0;
        this.stats.totalEnemiesKilled += gameStats.enemiesKilled || 0;
        this.stats.totalTowersPlaced += gameStats.towersPlaced || 0;
        this.stats.totalDamageDealt += gameStats.damageDealt || 0;

        // Update highest wave
        if (gameStats.wave > this.stats.highestWave) {
            this.stats.highestWave = gameStats.wave;
        }

        // Update win count
        if (gameStats.victory) {
            this.stats.totalGamesWon++;
        }

        this.saveStats();
        this.checkAchievements(gameStats);
    }

    /**
     * Check for achievements
     */
    checkAchievements(gameStats) {
        const achievements = [
            {
                id: 'first_win',
                name: 'First Victory',
                description: 'Win your first game',
                condition: () => this.stats.totalGamesWon >= 1
            },
            {
                id: 'wave_master',
                name: 'Wave Master',
                description: 'Reach wave 50',
                condition: () => this.stats.highestWave >= 50
            },
            {
                id: 'millionaire',
                name: 'Millionaire',
                description: 'Earn 1,000,000 gold total',
                condition: () => this.stats.totalGoldEarned >= 1000000
            },
            {
                id: 'exterminator',
                name: 'Exterminator',
                description: 'Kill 10,000 enemies',
                condition: () => this.stats.totalEnemiesKilled >= 10000
            },
            {
                id: 'architect',
                name: 'Architect',
                description: 'Place 1,000 towers',
                condition: () => this.stats.totalTowersPlaced >= 1000
            },
            {
                id: 'veteran',
                name: 'Veteran',
                description: 'Play 100 games',
                condition: () => this.stats.totalGamesPlayed >= 100
            }
        ];

        achievements.forEach(achievement => {
            if (!this.stats.achievements.includes(achievement.id) && achievement.condition()) {
                this.unlockAchievement(achievement);
            }
        });
    }

    /**
     * Unlock achievement
     */
    unlockAchievement(achievement) {
        this.stats.achievements.push(achievement.id);
        this.saveStats();

        // Show achievement notification
        Helpers.showNotification(
            `🏆 Achievement Unlocked: ${achievement.name}`,
            'success',
            5000
        );

        if (this.uiManager) {
            this.uiManager.showAchievement(achievement.name, achievement.description);
        }
    }

    /**
     * Show statistics screen
     */
    showStatistics() {
        const statsScreen = document.createElement('div');
        statsScreen.className = 'statistics-screen overlay-menu';
        statsScreen.innerHTML = `
            <div class="overlay-content" style="max-width: 600px;">
                <h2>📊 Statistics</h2>
                
                <div class="stats-grid">
                    <div class="stat-card">
                        <div class="stat-value">${this.stats.totalGamesPlayed}</div>
                        <div class="stat-label">Games Played</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-value">${this.stats.totalGamesWon}</div>
                        <div class="stat-label">Games Won</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-value">${((this.stats.totalGamesWon / Math.max(1, this.stats.totalGamesPlayed)) * 100).toFixed(1)}%</div>
                        <div class="stat-label">Win Rate</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-value">${Helpers.formatTime(this.stats.totalPlayTime)}</div>
                        <div class="stat-label">Play Time</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-value">${this.stats.highestWave}</div>
                        <div class="stat-label">Highest Wave</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-value">${Helpers.formatNumber(this.stats.totalGoldEarned)}</div>
                        <div class="stat-label">Gold Earned</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-value">${Helpers.formatNumber(this.stats.totalEnemiesKilled)}</div>
                        <div class="stat-label">Enemies Killed</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-value">${Helpers.formatNumber(this.stats.totalTowersPlaced)}</div>
                        <div class="stat-label">Towers Placed</div>
                    </div>
                </div>

                <h3 style="margin-top: 2rem;">🏆 Achievements (${this.stats.achievements.length})</h3>
                <div class="achievements-list">
                    ${this.renderAchievements()}
                </div>

                <button class="btn btn-primary" id="closeStatsBtn" style="margin-top: 2rem;">Close</button>
            </div>
        `;

        document.body.appendChild(statsScreen);

        document.getElementById('closeStatsBtn').addEventListener('click', () => {
            statsScreen.remove();
        });
    }

    /**
     * Render achievements
     */
    renderAchievements() {
        const allAchievements = [
            { id: 'first_win', name: 'First Victory', icon: '🎉' },
            { id: 'wave_master', name: 'Wave Master', icon: '🌊' },
            { id: 'millionaire', name: 'Millionaire', icon: '💰' },
            { id: 'exterminator', name: 'Exterminator', icon: '💀' },
            { id: 'architect', name: 'Architect', icon: '🏗️' },
            { id: 'veteran', name: 'Veteran', icon: '⭐' }
        ];

        return allAchievements.map(ach => {
            const unlocked = this.stats.achievements.includes(ach.id);
            return `
                <div class="achievement-item ${unlocked ? 'unlocked' : 'locked'}">
                    <span class="achievement-icon">${unlocked ? ach.icon : '🔒'}</span>
                    <span class="achievement-name">${ach.name}</span>
                </div>
            `;
        }).join('');
    }
}

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = StatisticsUI;
}