// ===== MAIN APPLICATION =====

class TowerDefenseGame {
    constructor() {
        this.initialized = false;
        this.currentScreen = 'loading';
        this.screens = {};
        this.buttons = {};
    }

    /**
     * Initialize the game
     */
    async init() {
        console.log('Initializing Tower Defense Game...');
        
        // Show loading screen
        this.showLoadingScreen();
        
        // Simulate loading
        await this.loadAssets();
        
        // Initialize components
        this.initializeScreens();
        this.initializeButtons();
        this.initializeSettings();
        
        // Hide loading screen and show main menu
        this.hideLoadingScreen();
        this.showScreen('mainMenu');
        
        this.initialized = true;
        console.log('Game initialized successfully!');
    }

    /**
     * Show loading screen
     */
    showLoadingScreen() {
        const loadingScreen = document.getElementById('loadingScreen');
        const progressBar = loadingScreen.querySelector('.loading-progress');
        
        let progress = 0;
        const interval = setInterval(() => {
            progress += Math.random() * 15;
            if (progress >= 100) {
                progress = 100;
                clearInterval(interval);
            }
            progressBar.style.width = progress + '%';
        }, 100);
    }

    /**
     * Hide loading screen
     */
    hideLoadingScreen() {
        const loadingScreen = document.getElementById('loadingScreen');
        loadingScreen.classList.add('hidden');
        setTimeout(() => {
            loadingScreen.style.display = 'none';
        }, 500);
    }

    /**
     * Load game assets
     */
    async loadAssets() {
        return new Promise(resolve => {
            // Simulate asset loading
            setTimeout(resolve, 2000);
        });
    }

    /**
     * Initialize screens
     */
    initializeScreens() {
        this.screens = {
            mainMenu: document.getElementById('mainMenu'),
            settingsMenu: document.getElementById('settingsMenu'),
            difficultyMenu: document.getElementById('difficultyMenu'),
            gameScreen: document.getElementById('gameScreen')
        };
    }

    /**
     * Initialize buttons
     */
    initializeButtons() {
        // Main Menu Buttons
        document.getElementById('startGameBtn').addEventListener('click', () => {
            this.showScreen('difficultyMenu');
        });

        document.getElementById('settingsBtn').addEventListener('click', () => {
            this.showScreen('settingsMenu');
        });

        document.getElementById('exitGameBtn').addEventListener('click', () => {
            this.exitGame();
        });

        // Settings Menu Buttons
        document.getElementById('saveSettingsBtn').addEventListener('click', () => {
            this.saveSettings();
        });

        document.getElementById('backFromSettingsBtn').addEventListener('click', () => {
            this.showScreen('mainMenu');
        });

        // Difficulty Selection
        document.querySelectorAll('.difficulty-card').forEach(card => {
            card.addEventListener('click', (e) => {
                const difficulty = card.dataset.difficulty;
                this.startGame(difficulty);
            });
        });

        document.getElementById('backFromDifficultyBtn').addEventListener('click', () => {
            this.showScreen('mainMenu');
        });

        // Settings Controls
        this.initializeSettingsControls();

        // Game Controls
        this.initializeGameControls();
    }

    /**
     * Initialize settings controls
     */
    initializeSettingsControls() {
        // Theme Mode
        const themeMode = document.getElementById('themeMode');
        themeMode.value = GameConfig.settings.theme;
        themeMode.addEventListener('change', (e) => {
            GameConfig.updateSetting('theme', e.target.value);
        });

        // Theme Color
        const themeColor = document.getElementById('themeColor');
        themeColor.value = GameConfig.settings.themeColor;
        themeColor.addEventListener('change', (e) => {
            GameConfig.updateSetting('themeColor', e.target.value);
        });

        // Auto Skip Wave
        const autoSkipWave = document.getElementById('autoSkipWave');
        autoSkipWave.checked = GameConfig.settings.autoSkipWave;
        autoSkipWave.addEventListener('change', (e) => {
            GameConfig.updateSetting('autoSkipWave', e.target.checked);
        });

        // Music Volume
        const musicVolume = document.getElementById('musicVolume');
        const musicVolumeValue = document.getElementById('musicVolumeValue');
        musicVolume.value = GameConfig.settings.musicVolume;
        musicVolume.addEventListener('input', (e) => {
            musicVolumeValue.textContent = e.target.value + '%';
            GameConfig.updateSetting('musicVolume', parseInt(e.target.value));
        });

        // SFX Volume
        const sfxVolume = document.getElementById('sfxVolume');
        const sfxVolumeValue = document.getElementById('sfxVolumeValue');
        sfxVolume.value = GameConfig.settings.sfxVolume;
        sfxVolume.addEventListener('input', (e) => {
            sfxVolumeValue.textContent = e.target.value + '%';
            GameConfig.updateSetting('sfxVolume', parseInt(e.target.value));
        });

        // Show FPS
        const showFPS = document.getElementById('showFPS');
        showFPS.checked = GameConfig.settings.showFPS;
        showFPS.addEventListener('change', (e) => {
            GameConfig.updateSetting('showFPS', e.target.checked);
            this.toggleFPSCounter(e.target.checked);
        });

        // Particle Effects
        const particleEffects = document.getElementById('particleEffects');
        particleEffects.checked = GameConfig.settings.particleEffects;
        particleEffects.addEventListener('change', (e) => {
            GameConfig.updateSetting('particleEffects', e.target.checked);
        });
    }

    /**
     * Initialize game controls
     */
    initializeGameControls() {
        // Speed Button
        const speedBtn = document.getElementById('speedBtn');
        if (speedBtn) {
            speedBtn.addEventListener('click', () => {
                const newSpeed = GameConfig.cycleGameSpeed();
                speedBtn.querySelector('#speedText').textContent = newSpeed + 'x';
                Helpers.showNotification(`ความเร็ว: ${newSpeed}x`, 'info', 1000);
            });
        }

        // Pause Button
        const pauseBtn = document.getElementById('pauseBtn');
        if (pauseBtn) {
            pauseBtn.addEventListener('click', () => {
                this.togglePause();
            });
        }

        // Menu Button
        const menuBtn = document.getElementById('menuBtn');
        if (menuBtn) {
            menuBtn.addEventListener('click', () => {
                this.showPauseMenu();
            });
        }

        // Resume Button
        const resumeBtn = document.getElementById('resumeBtn');
        if (resumeBtn) {
            resumeBtn.addEventListener('click', () => {
                this.hidePauseMenu();
            });
        }

        // Exit to Menu Button
        const exitToMenuBtn = document.getElementById('exitToMenuBtn');
        if (exitToMenuBtn) {
            exitToMenuBtn.addEventListener('click', () => {
                this.exitToMenu();
            });
        }
    }

    /**
     * Initialize settings
     */
    initializeSettings() {
        GameConfig.init();
        this.toggleFPSCounter(GameConfig.settings.showFPS);
    }

    /**
     * Show screen
     */
    showScreen(screenName) {
        // Hide all screens
        Object.values(this.screens).forEach(screen => {
            screen.classList.remove('active');
        });

        // Show selected screen
        if (this.screens[screenName]) {
            this.screens[screenName].classList.add('active');
            this.currentScreen = screenName;
        }
    }

    /**
     * Save settings
     */
    saveSettings() {
        GameConfig.saveSettings();
        Helpers.showNotification('บันทึกการตั้งค่าแล้ว', 'success');
    }

    /**
     * Start game
     */
    startGame(difficulty) {
        console.log(`Starting game with difficulty: ${difficulty}`);
        GameConfig.startNewGame(difficulty);
        
        Helpers.showNotification(`เริ่มเกมโหมด ${difficulty.toUpperCase()}`, 'info', 2000);
        
        // Show loading before starting game
        setTimeout(() => {
            this.showScreen('gameScreen');
            // Game will be initialized in next parts
        }, 500);
    }

    /**
     * Toggle pause
     */
    togglePause() {
        // Will be implemented with game loop
        console.log('Toggle pause');
    }

    /**
     * Show pause menu
     */
    showPauseMenu() {
        const pauseMenu = document.getElementById('pauseMenu');
        if (pauseMenu) {
            pauseMenu.style.display = 'flex';
        }
    }

    /**
     * Hide pause menu
     */
    hidePauseMenu() {
        const pauseMenu = document.getElementById('pauseMenu');
        if (pauseMenu) {
            pauseMenu.style.display = 'none';
        }
    }

    /**
     * Exit to menu
     */
    exitToMenu() {
        if (confirm('คุณต้องการออกจากเกมหรือไม่? (ความคืบหน้าจะไม่ถูกบันทึก)')) {
            this.hidePauseMenu();
            this.showScreen('mainMenu');
            GameConfig.resetGameState();
        }
    }

    /**
     * Exit game
     */
    exitGame() {
        if (confirm('คุณต้องการออกจากเกมหรือไม่?')) {
            window.close();
        }
    }

    /**
     * Toggle FPS counter
     */
    toggleFPSCounter(show) {
        const fpsCounter = document.getElementById('fpsCounter');
        if (fpsCounter) {
            fpsCounter.style.display = show ? 'block' : 'none';
        }
    }    /**
     * Update FPS counter
     */
    updateFPS(fps) {
        const fpsCounter = document.getElementById('fpsCounter');
        if (fpsCounter && GameConfig.settings.showFPS) {
            fpsCounter.textContent = `FPS: ${Math.round(fps)}`;
            
            // Color based on performance
            if (fps >= 50) {
                fpsCounter.style.color = '#4CAF50';
            } else if (fps >= 30) {
                fpsCounter.style.color = '#FFA500';
            } else {
                fpsCounter.style.color = '#FF4444';
            }
        }
    }

    /**
     * Handle window resize
     */
    handleResize() {
        const canvas = document.getElementById('gameCanvas');
        if (canvas && this.currentScreen === 'gameScreen') {
            // Canvas resize will be handled in game manager
            console.log('Window resized');
        }
    }

    /**
     * Handle visibility change
     */
    handleVisibilityChange() {
        if (document.hidden && this.currentScreen === 'gameScreen') {
            // Auto-pause when tab is hidden
            this.showPauseMenu();
        }
    }
}

// Create game instance
const game = new TowerDefenseGame();

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    game.init();
});

// Handle window events
window.addEventListener('resize', () => {
    game.handleResize();
});

document.addEventListener('visibilitychange', () => {
    game.handleVisibilityChange();
});

// Prevent context menu on canvas
document.addEventListener('contextmenu', (e) => {
    if (e.target.tagName === 'CANVAS') {
        e.preventDefault();
    }
});

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = TowerDefenseGame;
}
// เพิ่มในคลาส TowerDefenseGame

    /**
     * Start game (อัพเดทฟังก์ชันเดิม)
     */
    startGame(difficulty) {
        console.log(`Starting game with difficulty: ${difficulty}`);
        GameConfig.startNewGame(difficulty);
        
        Helpers.showNotification(`เริ่มเกมโหมด ${difficulty.toUpperCase()}`, 'info', 2000);
        
        // Show loading
        setTimeout(() => {
            this.showScreen('gameScreen');
            
            // Initialize game manager
            if (!this.gameManager) {
                this.gameManager = new GameManager();
            }
            
            this.gameManager.init();
            
            // Start first wave after delay
            setTimeout(() => {
                this.gameManager.waveManager.startNextWave();
            }, 1000);
            
        }, 500);
    }

    /**
     * Initialize game controls (อัพเดทฟังก์ชันเดิม)
     */
    initializeGameControls() {
        // Speed Button
        const speedBtn = document.getElementById('speedBtn');
        if (speedBtn) {
            speedBtn.addEventListener('click', () => {
                if (this.gameManager) {
                    this.gameManager.changeSpeed();
                }
            });
        }

        // Pause Button
        const pauseBtn = document.getElementById('pauseBtn');
        if (pauseBtn) {
            pauseBtn.addEventListener('click', () => {
                if (this.gameManager) {
                    this.gameManager.togglePause();
                }
            });
        }

        // Menu Button
        const menuBtn = document.getElementById('menuBtn');
        if (menuBtn) {
            menuBtn.addEventListener('click', () => {
                this.showPauseMenu();
            });
        }

        // Resume Button
        const resumeBtn = document.getElementById('resumeBtn');
        if (resumeBtn) {
            resumeBtn.addEventListener('click', () => {
                this.hidePauseMenu();
                if (this.gameManager) {
                    this.gameManager.togglePause();
                }
            });
        }

        // Exit to Menu Button
        const exitToMenuBtn = document.getElementById('exitToMenuBtn');
        if (exitToMenuBtn) {
            exitToMenuBtn.addEventListener('click', () => {
                this.exitToMenu();
            });
        }

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (this.currentScreen !== 'gameScreen') return;
            
            switch(e.key) {
                case 'Escape':
                    this.showPauseMenu();
                    break;
                case ' ':
                    if (this.gameManager && !this.gameManager.isPaused) {
                        this.gameManager.waveManager.startNextWave();
                    }
                    break;
                case '1':
                case '2':
                case '3':
                case '4':
                    if (this.gameManager) {
                        const speedIndex = parseInt(e.key) - 1;
                        GameConfig.currentSpeedIndex = speedIndex;
                        this.gameManager.gameSpeed = GameConfig.getGameSpeed();
                        this.gameManager.uiManager.updateSpeedButton(this.gameManager.gameSpeed);
                    }
                    break;
            }
        });
    }

    /**
     * Exit to menu (อัพเดทฟังก์ชันเดิม)
     */
    exitToMenu() {
        if (confirm('คุณต้องการออกจากเกมหรือไม่? (ความคืบหน้าจะไม่ถูกบันทึก)')) {
            this.hidePauseMenu();
            
            // Destroy game manager
            if (this.gameManager) {
                this.gameManager.destroy();
                this.gameManager = null;
            }
            
            this.showScreen('mainMenu');
            GameConfig.resetGameState();
        }
    }// ===== TOWER DEFENSE GAME - MAIN =====

class TowerDefenseGame {
    constructor() {
        this.currentScreen = 'mainMenu';
        this.gameManager = null;
    }

    /**
     * Initialize game
     */
    init() {
        console.log('Initializing Tower Defense Game...');
        
        this.initializeScreens();
        this.initializeMainMenu();
        this.initializeDifficultyMenu();
        this.initializeSettingsMenu();
        this.initializeGameControls();
        this.setupGlobalShortcuts();
        
        this.showScreen('mainMenu');
        
        console.log('Game initialized successfully!');
    }

    /**
     * Initialize screens
     */
    initializeScreens() {
        // Hide all screens initially
        const screens = document.querySelectorAll('.screen');
        screens.forEach(screen => {
            screen.style.display = 'none';
        });
    }

    /**
     * Show specific screen
     */
    showScreen(screenId) {
        // Hide all screens
        const screens = document.querySelectorAll('.screen');
        screens.forEach(screen => {
            screen.style.display = 'none';
        });

        // Show target screen
        const targetScreen = document.getElementById(screenId);
        if (targetScreen) {
            targetScreen.style.display = 'flex';
            this.currentScreen = screenId;
        }
    }

    /**
     * Initialize main menu
     */
    initializeMainMenu() {
        // Play Button
        const playBtn = document.getElementById('playBtn');
        if (playBtn) {
            playBtn.addEventListener('click', () => {
                this.showScreen('difficultyScreen');
            });
        }

        // Settings Button
        const settingsBtn = document.getElementById('settingsBtn');
        if (settingsBtn) {
            settingsBtn.addEventListener('click', () => {
                this.showScreen('settingsScreen');
            });
        }

        // Credits Button
        const creditsBtn = document.getElementById('creditsBtn');
        if (creditsBtn) {
            creditsBtn.addEventListener('click', () => {
                this.showCredits();
            });
        }
    }

    /**
     * Initialize difficulty menu
     */
    initializeDifficultyMenu() {
        const difficulties = ['easy', 'medium', 'hard', 'expert', 'impossible'];

        difficulties.forEach(diff => {
            const btn = document.getElementById(`${diff}Btn`);
            if (btn) {
                btn.addEventListener('click', () => {
                    this.startGame(diff);
                });
            }
        });

        // Back button
        const backBtn = document.getElementById('backFromDifficulty');
        if (backBtn) {
            backBtn.addEventListener('click', () => {
                this.showScreen('mainMenu');
            });
        }
    }

    /**
     * Initialize settings menu
     */
    initializeSettingsMenu() {
        // Theme Selection
        const themeSelect = document.getElementById('themeSelect');
        if (themeSelect) {
            themeSelect.value = GameConfig.settings.theme;
            themeSelect.addEventListener('change', (e) => {
                GameConfig.updateSettings({ theme: e.target.value });
                Helpers.applyTheme(e.target.value);
            });
        }

        // Color Scheme
        const colorSelect = document.getElementById('colorSelect');
        if (colorSelect) {
            colorSelect.value = GameConfig.settings.colorScheme;
            colorSelect.addEventListener('change', (e) => {
                GameConfig.updateSettings({ colorScheme: e.target.value });
                Helpers.applyColorScheme(e.target.value);
            });
        }

        // Music Volume
        const musicVolume = document.getElementById('musicVolume');
        if (musicVolume) {
            musicVolume.value = GameConfig.settings.musicVolume;
            musicVolume.addEventListener('input', (e) => {
                GameConfig.updateSettings({ musicVolume: parseInt(e.target.value) });
                document.getElementById('musicValue').textContent = e.target.value + '%';
            });
        }

        // SFX Volume
        const sfxVolume = document.getElementById('sfxVolume');
        if (sfxVolume) {
            sfxVolume.value = GameConfig.settings.sfxVolume;
            sfxVolume.addEventListener('input', (e) => {
                GameConfig.updateSettings({ sfxVolume: parseInt(e.target.value) });
                document.getElementById('sfxValue').textContent = e.target.value + '%';
            });
        }

        // Graphics Quality
        const graphicsQuality = document.getElementById('graphicsQuality');
        if (graphicsQuality) {
            graphicsQuality.value = GameConfig.settings.graphicsQuality;
            graphicsQuality.addEventListener('change', (e) => {
                GameConfig.updateSettings({ graphicsQuality: e.target.value });
            });
        }

        // Show FPS
        const showFPS = document.getElementById('showFPS');
        if (showFPS) {
            showFPS.checked = GameConfig.settings.showFPS;
            showFPS.addEventListener('change', (e) => {
                GameConfig.updateSettings({ showFPS: e.target.checked });
            });
        }

        // Show Grid
        const showGrid = document.getElementById('showGrid');
        if (showGrid) {
            showGrid.checked = GameConfig.settings.showGrid;
            showGrid.addEventListener('change', (e) => {
                GameConfig.updateSettings({ showGrid: e.target.checked });
            });
        }

        // Particle Effects
        const particleEffects = document.getElementById('particleEffects');
        if (particleEffects) {
            particleEffects.checked = GameConfig.settings.particleEffects;
            particleEffects.addEventListener('change', (e) => {
                GameConfig.updateSettings({ particleEffects: e.target.checked });
            });
        }

        // Auto Skip Wave
        const autoSkipWave = document.getElementById('autoSkipWave');
        if (autoSkipWave) {
            autoSkipWave.checked = GameConfig.settings.autoSkipWave;
            autoSkipWave.addEventListener('change', (e) => {
                GameConfig.updateSettings({ autoSkipWave: e.target.checked });
            });
        }

        // Auto Save
        const autoSave = document.getElementById('autoSave');
        if (autoSave) {
            autoSave.checked = GameConfig.settings.autoSave;
            autoSave.addEventListener('change', (e) => {
                GameConfig.updateSettings({ autoSave: e.target.checked });
            });
        }

        // Statistics Button
        const statsBtn = document.getElementById('statsBtn');
        if (statsBtn) {
            statsBtn.addEventListener('click', () => {
                if (this.gameManager && this.gameManager.statisticsUI) {
                    this.gameManager.statisticsUI.showStatistics();
                } else {
                    // Create temporary statistics UI
                    const tempStats = new StatisticsUI();
                    tempStats.showStatistics();
                }
            });
        }

        // Save Game Button
        const saveGameBtn = document.getElementById('saveGameBtn');
        if (saveGameBtn) {
            saveGameBtn.addEventListener('click', () => {
                if (this.gameManager && this.gameManager.saveLoadSystem) {
                    this.gameManager.saveLoadSystem.showSaveLoadMenu('save');
                } else {
                    Helpers.showNotification('No active game to save', 'warning', 2000);
                }
            });
        }

        // Load Game Button
        const loadGameBtn = document.getElementById('loadGameBtn');
        if (loadGameBtn) {
            loadGameBtn.addEventListener('click', () => {
                if (this.gameManager && this.gameManager.saveLoadSystem) {
                    this.gameManager.saveLoadSystem.showSaveLoadMenu('load');
                } else {
                    Helpers.showNotification('Start a game first', 'warning', 2000);
                }
            });
        }

        // Performance Toggle
        const perfToggle = document.getElementById('perfToggle');
        if (perfToggle) {
            perfToggle.addEventListener('click', () => {
                if (this.gameManager && this.gameManager.performanceManager) {
                    const overlay = document.getElementById('performanceOverlay');
                    if (overlay) {
                        this.gameManager.performanceManager.hidePerformanceOverlay();
                    } else {
                        this.gameManager.performanceManager.showPerformanceOverlay();
                    }
                } else {
                    Helpers.showNotification('Start a game first', 'warning', 2000);
                }
            });
        }

        // Back button
        const backBtn = document.getElementById('backFromSettings');
        if (backBtn) {
            backBtn.addEventListener('click', () => {
                this.showScreen('mainMenu');
            });
        }
    }

    /**
     * Initialize game controls
     */
    initializeGameControls() {
        // Speed Button
        const speedBtn = document.getElementById('speedBtn');
        if (speedBtn) {
            speedBtn.addEventListener('click', () => {
                if (this.gameManager) {
                    this.gameManager.changeSpeed();
                }
            });
        }

        // Pause Button
        const pauseBtn = document.getElementById('pauseBtn');
        if (pauseBtn) {
            pauseBtn.addEventListener('click', () => {
                if (this.gameManager) {
                    this.showPauseMenu();
                }
            });
        }

        // Menu Button
        const menuBtn = document.getElementById('menuBtn');
        if (menuBtn) {
            menuBtn.addEventListener('click', () => {
                this.showPauseMenu();
            });
        }

        // Resume Button
        const resumeBtn = document.getElementById('resumeBtn');
        if (resumeBtn) {
            resumeBtn.addEventListener('click', () => {
                this.hidePauseMenu();
            });
        }

        // Quick Save Button
        const saveQuickBtn = document.getElementById('saveQuickBtn');
        if (saveQuickBtn) {
            saveQuickBtn.addEventListener('click', () => {
                if (this.gameManager && this.gameManager.saveLoadSystem) {
                    this.gameManager.saveLoadSystem.saveGame('quicksave');
                }
            });
        }

        // Quick Load Button
        const loadQuickBtn = document.getElementById('loadQuickBtn');
        if (loadQuickBtn) {
            loadQuickBtn.addEventListener('click', () => {
                if (this.gameManager && this.gameManager.saveLoadSystem) {
                    this.gameManager.saveLoadSystem.loadGame('quicksave');
                    this.hidePauseMenu();
                }
            });
        }

        // View Stats Button
        const viewStatsBtn = document.getElementById('viewStatsBtn');
        if (viewStatsBtn) {
            viewStatsBtn.addEventListener('click', () => {
                if (this.gameManager && this.gameManager.statisticsUI) {
                    this.gameManager.statisticsUI.showStatistics();
                }
            });
        }

        // Settings from Pause Button
        const settingsFromPauseBtn = document.getElementById('settingsFromPauseBtn');
        if (settingsFromPauseBtn) {
            settingsFromPauseBtn.addEventListener('click', () => {
                this.hidePauseMenu();
                this.showScreen('settingsScreen');
            });
        }

        // Exit to Menu Button
        const exitToMenuBtn = document.getElementById('exitToMenuBtn');
        if (exitToMenuBtn) {
            exitToMenuBtn.addEventListener('click', () => {
                this.exitToMenu();
            });
        }
    }

    /**
     * Setup global keyboard shortcuts
     */
    setupGlobalShortcuts() {
        document.addEventListener('keydown', (e) => {
            // Ignore if typing
            if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') {
                return;
            }

            if (!this.gameManager) return;

            switch(e.key) {
                case 'F5':
                    e.preventDefault();
                    // Quick Save
                    this.gameManager.saveLoadSystem.saveGame('quicksave');
                    break;

                case 'F9':
                    e.preventDefault();
                    // Quick Load
                    this.gameManager.saveLoadSystem.loadGame('quicksave');
                    break;

                case 'p':
                case 'P':
                    // Pause
                    this.showPauseMenu();
                    break;

                case 'Escape':
                    // Cancel or Pause
                    if (GameConfig.placingTower) {
                        this.gameManager.uiManager.deselectTower();
                    } else if (!this.gameManager.isPaused) {
                        this.showPauseMenu();
                    } else {
                        this.hidePauseMenu();
                    }
                    break;

                case ' ':
                    e.preventDefault();
                    // Start Wave
                    if (!this.gameManager.isPaused && !GameConfig.placingTower) {
                        this.gameManager.waveManager.startNextWave();
                    }
                    break;

                case 's':
                case 'S':
                    // Sell selected tower
                    if (GameConfig.selectedTowerInstance && !this.gameManager.isPaused) {
                        this.gameManager.sellTower(GameConfig.selectedTowerInstance);
                    }
                    break;

                case 'u':
                case 'U':
                    // Upgrade selected tower (path 1)
                    if (GameConfig.selectedTowerInstance && !this.gameManager.isPaused) {
                        this.gameManager.upgradeTower(GameConfig.selectedTowerInstance, 1);
                    }
                    break;

                case 'i':
                case 'I':
                    // Upgrade selected tower (path 2)
                    if (GameConfig.selectedTowerInstance && !this.gameManager.isPaused) {
                        this.gameManager.upgradeTower(GameConfig.selectedTowerInstance, 2);
                    }
                    break;

                case '+':
                case '=':
                    // Increase game speed
                    if (!this.gameManager.isPaused) {
                        this.gameManager.changeSpeed();
                    }
                    break;

                case 'F3':
                    e.preventDefault();
                    // Toggle performance overlay
                    const overlay = document.getElementById('performanceOverlay');
                    if (overlay) {
                        this.gameManager.performanceManager.hidePerformanceOverlay();
                    } else {
                        this.gameManager.performanceManager.showPerformanceOverlay();
                    }
                    break;
            }
        });
    }

    /**
     * Start game
     */
    startGame(difficulty) {
        console.log(`Starting game with difficulty: ${difficulty}`);
        GameConfig.startNewGame(difficulty);
        
        Helpers.showNotification(`เริ่มเกมโหมด ${difficulty.toUpperCase()}`, 'info', 2000);
        
        // Show loading
        setTimeout(() => {
            this.showScreen('gameScreen');
            
            // Initialize game manager
            if (!this.gameManager) {
                this.gameManager = new GameManager();
            }
            
            this.gameManager.init();
            
            // Start first wave after delay
            setTimeout(() => {
                Helpers.showNotification('กด SPACE เพื่อเริ่ม Wave แรก', 'info', 3000);
            }, 1000);
            
        }, 500);
    }

    /**
     * Show pause menu
     */
    showPauseMenu() {        if (this.gameManager) {
            this.gameManager.togglePause();
        }

        const pauseMenu = document.getElementById('pauseMenu');
        if (pauseMenu) {
            pauseMenu.style.display = 'flex';
        }
    }

    /**
     * Hide pause menu
     */
    hidePauseMenu() {
        const pauseMenu = document.getElementById('pauseMenu');
        if (pauseMenu) {
            pauseMenu.style.display = 'none';
        }

        if (this.gameManager && this.gameManager.isPaused) {
            this.gameManager.togglePause();
        }
    }

    /**
     * Exit to menu
     */
    exitToMenu() {
        if (confirm('คุณต้องการออกจากเกมหรือไม่? (ความคืบหน้าจะไม่ถูกบันทึก)')) {
            this.hidePauseMenu();
            
            // Destroy game manager
            if (this.gameManager) {
                this.gameManager.destroy();
                this.gameManager = null;
            }
            
            this.showScreen('mainMenu');
            GameConfig.resetGameState();
        }
    }

    /**
     * Show credits
     */
    showCredits() {
        const credits = document.createElement('div');
        credits.className = 'overlay-menu';
        credits.innerHTML = `
            <div class="overlay-content">
                <h2>🎮 Credits</h2>
                <div style="text-align: center; margin: 2rem 0;">
                    <h3>Tower Defense Game</h3>
                    <p>Version 1.0.0</p>
                    <br>
                    <p><strong>Developed by:</strong></p>
                    <p>Your Name</p>
                    <br>
                    <p><strong>Special Thanks:</strong></p>
                    <p>All players and testers</p>
                    <br>
                    <p><strong>Technologies Used:</strong></p>
                    <p>HTML5 Canvas, JavaScript ES6, CSS3</p>
                    <br>
                    <p style="margin-top: 2rem; color: var(--text-secondary);">
                        © 2024 Tower Defense Game. All rights reserved.
                    </p>
                </div>
                <button class="btn btn-primary" id="closeCreditsBtn">Close</button>
            </div>
        `;

        document.body.appendChild(credits);

        document.getElementById('closeCreditsBtn').addEventListener('click', () => {
            credits.remove();
        });
    }
}

// Initialize game when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    const game = new TowerDefenseGame();
    game.init();
});
        