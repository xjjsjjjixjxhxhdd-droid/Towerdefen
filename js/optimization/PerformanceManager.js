// ===== PERFORMANCE MANAGER =====

class PerformanceManager {
    constructor(gameManager) {
        this.gameManager = gameManager;
        this.fpsHistory = [];
        this.maxFPSHistory = 60;
        this.performanceMode = 'high'; // high, medium, low
        this.particleLimit = 500;
        this.projectileLimit = 200;
        
        this.init();
    }

    /**
     * Initialize performance manager
     */
    init() {
        this.detectPerformance();
        this.applyPerformanceSettings();
    }

    /**
     * Detect device performance
     */
    detectPerformance() {
        // Check if mobile
        if (Helpers.isMobile()) {
            this.performanceMode = 'medium';
        }

        // Check canvas size
        const canvas = this.gameManager.canvas;
        if (canvas.width * canvas.height > 1920 * 1080) {
            this.performanceMode = 'medium';
        }
    }

    /**
     * Apply performance settings
     */
    applyPerformanceSettings() {
        switch (this.performanceMode) {
            case 'low':
                this.particleLimit = 100;
                this.projectileLimit = 50;
                GameConfig.settings.particleEffects = false;
                break;
            case 'medium':
                this.particleLimit = 250;
                this.projectileLimit = 100;
                break;
            case 'high':
                this.particleLimit = 500;
                this.projectileLimit = 200;
                break;
        }
    }

    /**
     * Update performance tracking
     */
    update(fps) {
        this.fpsHistory.push(fps);
        
        if (this.fpsHistory.length > this.maxFPSHistory) {
            this.fpsHistory.shift();
        }

        // Auto-adjust performance
        const avgFPS = this.getAverageFPS();
        
        if (avgFPS < 30 && this.performanceMode !== 'low') {
            this.lowerPerformance();
        } else if (avgFPS > 55 && this.performanceMode !== 'high') {
            this.raisePerformance();
        }
    }

    /**
     * Get average FPS
     */
    getAverageFPS() {
        if (this.fpsHistory.length === 0) return 60;
        
        const sum = this.fpsHistory.reduce((a, b) => a + b, 0);
        return sum / this.fpsHistory.length;
    }

    /**
     * Lower performance settings
     */
    lowerPerformance() {
        if (this.performanceMode === 'high') {
            this.performanceMode = 'medium';
        } else if (this.performanceMode === 'medium') {
            this.performanceMode = 'low';
        }

        this.applyPerformanceSettings();
        console.log(`Performance mode: ${this.performanceMode}`);
    }

    /**
     * Raise performance settings
     */
    raisePerformance() {
        if (this.performanceMode === 'low') {
            this.performanceMode = 'medium';
        } else if (this.performanceMode === 'medium') {
            this.performanceMode = 'high';
        }

        this.applyPerformanceSettings();
        console.log(`Performance mode: ${this.performanceMode}`);
    }

    /**
     * Limit particles
     */
    limitParticles() {
        const particles = this.gameManager.particles;
        
        if (particles.length > this.particleLimit) {
            particles.splice(0, particles.length - this.particleLimit);
        }
    }

    /**
     * Limit projectiles
     */
    limitProjectiles() {
        const projectiles = this.gameManager.projectileSystem.projectiles;
        
        if (projectiles.length > this.projectileLimit) {
            projectiles.splice(0, projectiles.length - this.projectileLimit);
        }
    }

    /**
     * Optimize rendering
     */
    optimizeRendering() {
        // Cull off-screen objects
        const canvas = this.gameManager.canvas;
        const margin = 100;

        // Filter particles
        this.gameManager.particles = this.gameManager.particles.filter(p => {
            return p.x >= -margin && p.x <= canvas.width + margin &&
                   p.y >= -margin && p.y <= canvas.height + margin;
        });

        // Filter projectiles
        this.gameManager.projectileSystem.projectiles = 
            this.gameManager.projectileSystem.projectiles.filter(p => {
                return p.x >= -margin && p.x <= canvas.width + margin &&
                       p.y >= -margin && p.y <= canvas.height + margin;
            });
    }

    /**
     * Get performance report
     */
    getPerformanceReport() {
        return {
            mode: this.performanceMode,
            avgFPS: this.getAverageFPS().toFixed(1),
            particles: this.gameManager.particles.length,
            projectiles: this.gameManager.projectileSystem.projectiles.length,
            towers: this.gameManager.towers.length,
            enemies: this.gameManager.waveManager.getActiveEnemies().length
        };
    }

    /**
     * Show performance overlay
     */
    showPerformanceOverlay() {
        let overlay = document.getElementById('performanceOverlay');
        
        if (!overlay) {
            overlay = document.createElement('div');
            overlay.id = 'performanceOverlay';
            overlay.style.cssText = `
                position: fixed;
                top: 150px;
                right: 20px;
                background: rgba(0, 0, 0, 0.8);
                color: #00FF00;
                padding: 15px;
                border-radius: 8px;
                font-family: 'Courier New', monospace;
                font-size: 12px;
                z-index: 1500;
                min-width: 200px;
            `;
            document.body.appendChild(overlay);
        }

        const report = this.getPerformanceReport();
        overlay.innerHTML = `
            <div style="color: #FFD700; font-weight: bold; margin-bottom: 10px;">
                ⚡ Performance Monitor
            </div>
            <div>Mode: ${report.mode.toUpperCase()}</div>
            <div>FPS: ${report.avgFPS}</div>
            <div>Particles: ${report.particles}/${this.particleLimit}</div>
            <div>Projectiles: ${report.projectiles}/${this.projectileLimit}</div>
            <div>Towers: ${report.towers}</div>
            <div>Enemies: ${report.enemies}</div>
        `;
    }

    /**
     * Hide performance overlay
     */
    hidePerformanceOverlay() {
        const overlay = document.getElementById('performanceOverlay');
        if (overlay) {
            overlay.remove();
        }
    }
}

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = PerformanceManager;
}