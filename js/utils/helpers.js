// ===== HELPER FUNCTIONS =====

const Helpers = {
    /**
     * Calculate distance between two points
     */
    distance(x1, y1, x2, y2) {
        const dx = x2 - x1;
        const dy = y2 - y1;
        return Math.sqrt(dx * dx + dy * dy);
    },

    /**
     * Calculate angle between two points
     */
    angle(x1, y1, x2, y2) {
        return Math.atan2(y2 - y1, x2 - x1);
    },

    /**
     * Check if point is in circle
     */
    pointInCircle(px, py, cx, cy, radius) {
        return this.distance(px, py, cx, cy) <= radius;
    },

    /**
     * Check if point is in rectangle
     */
    pointInRect(px, py, rx, ry, width, height) {
        return px >= rx && px <= rx + width && py >= ry && py <= ry + height;
    },

    /**
     * Clamp value between min and max
     */
    clamp(value, min, max) {
        return Math.min(Math.max(value, min), max);
    },

    /**
     * Linear interpolation
     */
    lerp(start, end, t) {
        return start + (end - start) * t;
    },

    /**
     * Format number with commas
     */
    formatNumber(num) {
        return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    },

    /**
     * Format time (seconds to MM:SS)
     */
    formatTime(seconds) {
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    },

    /**
     * Random integer between min and max (inclusive)
     */
    randomInt(min, max) {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    },

    /**
     * Random float between min and max
     */
    randomFloat(min, max) {
        return Math.random() * (max - min) + min;
    },

    /**
     * Random element from array
     */
    randomElement(array) {
        return array[Math.floor(Math.random() * array.length)];
    },

    /**
     * Shuffle array
     */
    shuffleArray(array) {
        const newArray = [...array];
        for (let i = newArray.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
        }
        return newArray;
    },

    /**
     * Deep clone object
     */
    deepClone(obj) {
        return JSON.parse(JSON.stringify(obj));
    },

    /**
     * Debounce function
     */
    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    },

    /**
     * Throttle function
     */
    throttle(func, limit) {
        let inThrottle;
        return function(...args) {
            if (!inThrottle) {
                func.apply(this, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    },

    /**
     * Create particle effect
     */
    createParticle(x, y, color, size = 5) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        particle.style.cssText = `
            left: ${x}px;
            top: ${y}px;
            width: ${size}px;
            height: ${size}px;
            background: ${color};
            border-radius: 50%;
        `;
        document.body.appendChild(particle);
        setTimeout(() => particle.remove(), 2000);
    },

    /**
     * Show damage number
     */
    showDamageNumber(x, y, damage, isCrit = false) {
        const damageEl = document.createElement('div');
        damageEl.className = 'damage-number';
        damageEl.textContent = Math.round(damage);
        damageEl.style.cssText = `
            position: absolute;
            left: ${x}px;
            top: ${y}px;
            color: ${isCrit ? '#FF0000' : '#FFFFFF'};
            font-weight: bold;
            font-size: ${isCrit ? '24px' : '18px'};
            pointer-events: none;
            text-shadow: 2px 2px 4px rgba(0,0,0,0.8);
        `;
        document.body.appendChild(damageEl);
        setTimeout(() => damageEl.remove(), 800);
    },

    /**
     * Play sound effect
     */
    playSound(soundId, volume = 1.0) {
        // Placeholder for sound system
        console.log(`Playing sound: ${soundId} at volume ${volume}`);
    },

    /**
     * Vibrate device (mobile)
     */
    vibrate(duration = 100) {
        if ('vibrate' in navigator) {
            navigator.vibrate(duration);
        }
    },

    /**
     * Check if mobile device
     */
    isMobile() {
        return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    },

    /**
     * Get canvas mouse position
     */
    getCanvasMousePos(canvas, event) {
        const rect = canvas.getBoundingClientRect();
        const scaleX = canvas.width / rect.width;
        const scaleY = canvas.height / rect.height;
        
        return {
            x: (event.clientX - rect.left) * scaleX,
            y: (event.clientY - rect.top) * scaleY
                };
    },

    /**
     * Convert hex color to rgba
     */
    hexToRgba(hex, alpha = 1) {
        const r = parseInt(hex.slice(1, 3), 16);
        const g = parseInt(hex.slice(3, 5), 16);
        const b = parseInt(hex.slice(5, 7), 16);
        return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    },

    /**
     * Calculate DPS (Damage Per Second)
     */
    calculateDPS(damage, fireRate) {
        return damage * fireRate;
    },

    /**
     * Calculate upgrade cost
     */
    calculateUpgradeCost(baseCost, level, path = 1) {
        const multiplier = path === 1 ? 1.5 : 2.0;
        return Math.floor(baseCost * Math.pow(multiplier, level));
    },

    /**
     * Calculate sell value
     */
    calculateSellValue(totalSpent) {
        return Math.floor(totalSpent * CONSTANTS.GAME.SELL_REFUND_PERCENT);
    },

    /**
     * Check if tower can be placed
     */
    canPlaceTower(x, y, gridSize, occupiedCells, pathCells) {
        const gridX = Math.floor(x / gridSize);
        const gridY = Math.floor(y / gridSize);
        const key = `${gridX},${gridY}`;
        
        // Check if cell is occupied
        if (occupiedCells.has(key)) return false;
        
        // Check if cell is on path
        if (pathCells.has(key)) return false;
        
        return true;
    },

    /**
     * Get grid position
     */
    getGridPosition(x, y, gridSize) {
        return {
            gridX: Math.floor(x / gridSize),
            gridY: Math.floor(y / gridSize),
            x: Math.floor(x / gridSize) * gridSize + gridSize / 2,
            y: Math.floor(y / gridSize) * gridSize + gridSize / 2
        };
    },

    /**
     * Draw circle on canvas
     */
    drawCircle(ctx, x, y, radius, color, fill = true) {
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        if (fill) {
            ctx.fillStyle = color;
            ctx.fill();
        } else {
            ctx.strokeStyle = color;
            ctx.stroke();
        }
    },

    /**
     * Draw rectangle on canvas
     */
    drawRect(ctx, x, y, width, height, color, fill = true) {
        if (fill) {
            ctx.fillStyle = color;
            ctx.fillRect(x, y, width, height);
        } else {
            ctx.strokeStyle = color;
            ctx.strokeRect(x, y, width, height);
        }
    },

    /**
     * Draw line on canvas
     */
    drawLine(ctx, x1, y1, x2, y2, color, width = 1) {
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.strokeStyle = color;
        ctx.lineWidth = width;
        ctx.stroke();
    },

    /**
     * Draw text on canvas
     */
    drawText(ctx, text, x, y, color = '#FFFFFF', size = 16, align = 'center') {
        ctx.fillStyle = color;
        ctx.font = `${size}px Arial`;
        ctx.textAlign = align;
        ctx.fillText(text, x, y);
    },

    /**
     * Draw health bar
     */
    drawHealthBar(ctx, x, y, width, height, currentHealth, maxHealth) {
        const healthPercent = currentHealth / maxHealth;
        
        // Background
        ctx.fillStyle = '#333333';
        ctx.fillRect(x, y, width, height);
        
        // Health
        const healthColor = healthPercent > 0.5 ? '#4CAF50' : 
                           healthPercent > 0.25 ? '#FFA500' : '#FF4444';
        ctx.fillStyle = healthColor;
        ctx.fillRect(x, y, width * healthPercent, height);
        
        // Border
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 1;
        ctx.strokeRect(x, y, width, height);
    },

    /**
     * Create notification
     */
    showNotification(message, type = 'info', duration = 3000) {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.textContent = message;
        notification.style.cssText = `
            position: fixed;
            top: 80px;
            right: 20px;
            padding: 15px 25px;
            background: ${type === 'success' ? '#4CAF50' : 
                         type === 'error' ? '#f44336' : 
                         type === 'warning' ? '#ff9800' : '#2196F3'};
            color: white;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.3);
            z-index: 10000;
            animation: slideInRight 0.3s ease;
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.style.animation = 'slideOutRight 0.3s ease';
            setTimeout(() => notification.remove(), 300);
        }, duration);
    },

    /**
     * Save game state
     */
    saveGame(gameState) {
        try {
            localStorage.setItem(CONSTANTS.STORAGE.SAVE_GAME, JSON.stringify(gameState));
            this.showNotification('เกมถูกบันทึกแล้ว', 'success');
            return true;
        } catch (error) {
            console.error('Error saving game:', error);
            this.showNotification('ไม่สามารถบันทึกเกมได้', 'error');
            return false;
        }
    },

    /**
     * Load game state
     */
    loadGame() {
        try {
            const saved = localStorage.getItem(CONSTANTS.STORAGE.SAVE_GAME);
            return saved ? JSON.parse(saved) : null;
        } catch (error) {
            console.error('Error loading game:', error);
            return null;
        }
    },

    /**
     * Clear saved game
     */
    clearSave() {
        localStorage.removeItem(CONSTANTS.STORAGE.SAVE_GAME);
    },

    /**
     * Get high score
     */
    getHighScore(difficulty) {
        try {
            const scores = JSON.parse(localStorage.getItem(CONSTANTS.STORAGE.HIGH_SCORE) || '{}');
            return scores[difficulty] || 0;
        } catch (error) {
            return 0;
        }
    },

    /**
     * Save high score
     */
    saveHighScore(difficulty, score) {
        try {
            const scores = JSON.parse(localStorage.getItem(CONSTANTS.STORAGE.HIGH_SCORE) || '{}');
            if (!scores[difficulty] || score > scores[difficulty]) {
                scores[difficulty] = score;
                localStorage.setItem(CONSTANTS.STORAGE.HIGH_SCORE, JSON.stringify(scores));
                return true;
            }
            return false;
        } catch (error) {
            console.error('Error saving high score:', error);
            return false;
        }
    },

    /**
     * Request fullscreen
     */
    requestFullscreen(element = document.documentElement) {
        if (element.requestFullscreen) {
            element.requestFullscreen();
        } else if (element.webkitRequestFullscreen) {
            element.webkitRequestFullscreen();
        } else if (element.msRequestFullscreen) {
            element.msRequestFullscreen();
        }
    },

    /**
     * Exit fullscreen
     */
    exitFullscreen() {
        if (document.exitFullscreen) {
            document.exitFullscreen();
        } else if (document.webkitExitFullscreen) {
            document.webkitExitFullscreen();
        } else if (document.msExitFullscreen) {
            document.msExitFullscreen();
        }
    },

    /**
     * Check if fullscreen
     */
    isFullscreen() {
        return !!(document.fullscreenElement || 
                 document.webkitFullscreenElement || 
                 document.msFullscreenElement);
    }
};

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = Helpers;
}