// ===== BUFF SYSTEM =====

class BuffSystem {
    constructor(gameManager) {
        this.gameManager = gameManager;
        this.activeBuffs = new Map(); // towerId -> array of buffs
    }

    /**
     * Update all buffs
     */
    update(deltaTime) {
        // Clear expired buffs
        this.activeBuffs.forEach((buffs, towerId) => {
            this.activeBuffs.set(
                towerId,
                buffs.filter(buff => {
                    if (buff.duration !== Infinity) {
                        buff.duration -= deltaTime;
                        return buff.duration > 0;
                    }
                    return true;
                })
            );
        });

        // Apply buffs from support towers
        this.applySupportBuffs();
    }

    /**
     * Apply buffs from support towers (Commander, DJ)
     */
    applySupportBuffs() {
        const supportTowers = this.gameManager.towers.filter(t => 
            t.config.id === 'commander' || t.config.id === 'dj'
        );

        supportTowers.forEach(supportTower => {
            const towersInRange = this.getTowersInRange(
                supportTower.x,
                supportTower.y,
                supportTower.buffRadius || supportTower.range
            );

            towersInRange.forEach(tower => {
                // Don't buff towers that can't receive buffs
                if (tower.config.cannotReceiveBuff) return;
                // Don't buff self
                if (tower.id === supportTower.id) return;

                if (supportTower.config.id === 'commander') {
                    this.applyCommanderBuff(tower, supportTower);
                } else if (supportTower.config.id === 'dj') {
                    this.applyDJBuff(tower, supportTower);
                }
            });
        });
    }

    /**
     * Apply Commander buff
     */
    applyCommanderBuff(tower, commander) {
        const buffPower = commander.buffMultiplier || 1.1;
        
        this.addBuff(tower.id, {
            source: 'commander',
            sourceId: commander.id,
            type: 'damage',
            value: buffPower,
            duration: Infinity
        });

        this.addBuff(tower.id, {
            source: 'commander',
            sourceId: commander.id,
            type: 'fireRate',
            value: buffPower,
            duration: Infinity
        });
    }

    /**
     * Apply DJ buff
     */
    applyDJBuff(tower, dj) {
        const buffPower = dj.buffMultiplier || 1.15;
        
        this.addBuff(tower.id, {
            source: 'dj',
            sourceId: dj.id,
            type: 'fireRate',
            value: buffPower,
            duration: Infinity
        });

        // Upgrade discount
        if (dj.upgradeDiscount) {
            this.addBuff(tower.id, {
                source: 'dj',
                sourceId: dj.id,
                type: 'upgradeDiscount',
                value: dj.upgradeDiscount,
                duration: Infinity
            });
        }
    }

    /**
     * Add buff to tower
     */
    addBuff(towerId, buff) {
        if (!this.activeBuffs.has(towerId)) {
            this.activeBuffs.set(towerId, []);
        }

        const buffs = this.activeBuffs.get(towerId);
        
        // Check if buff from same source exists
        const existingIndex = buffs.findIndex(b => 
            b.source === buff.source && 
            b.sourceId === buff.sourceId && 
            b.type === buff.type
        );

        if (existingIndex !== -1) {
            // Update existing buff
            buffs[existingIndex] = buff;
        } else {
            // Add new buff
            buffs.push(buff);
        }
    }

    /**
     * Remove buff from tower
     */
    removeBuff(towerId, source, sourceId, type) {
        if (!this.activeBuffs.has(towerId)) return;

        const buffs = this.activeBuffs.get(towerId);
        this.activeBuffs.set(
            towerId,
            buffs.filter(b => 
                !(b.source === source && b.sourceId === sourceId && b.type === type)
            )
        );
    }

    /**
     * Remove all buffs from source
     */
    removeBuffsFromSource(sourceId) {
        this.activeBuffs.forEach((buffs, towerId) => {
            this.activeBuffs.set(
                towerId,
                buffs.filter(b => b.sourceId !== sourceId)
            );
        });
    }

    /**
     * Get tower buffs
     */
    getTowerBuffs(towerId) {
        return this.activeBuffs.get(towerId) || [];
    }

    /**
     * Calculate buffed stat
     */
    getBuffedStat(tower, statName, baseValue) {
        const buffs = this.getTowerBuffs(tower.id);
        let multiplier = 1;
        let addition = 0;

        buffs.forEach(buff => {
            if (buff.type === statName) {
                if (buff.additive) {
                    addition += buff.value;
                } else {
                    multiplier *= buff.value;
                }
            }
        });

        return (baseValue + addition) * multiplier;
    }

    /**
     * Get towers in range
     */
    getTowersInRange(x, y, range) {
        return this.gameManager.towers.filter(tower => {
            const distance = Helpers.distance(x, y, tower.x, tower.y);
            return distance <= range;
        });
    }

    /**
     * Apply skill buff (temporary)
     */
    applySkillBuff(tower, skill) {
        const towersInRange = this.getTowersInRange(
            tower.x,
            tower.y,
            tower.buffRadius || tower.range
        );

        towersInRange.forEach(t => {
            if (t.config.cannotReceiveBuff) return;

            this.addBuff(t.id, {
                source: 'skill',
                sourceId: tower.id,
                type: 'damage',
                value: skill.damageMultiplier || 1.5,
                duration: skill.duration || 10
            });

            this.addBuff(t.id, {
                source: 'skill',
                sourceId: tower.id,
                type: 'fireRate',
                value: skill.fireRateMultiplier || 1.5,
                duration: skill.duration || 10
            });

            // Visual effect
            this.createBuffEffect(t.x, t.y);
        });

        // Show notification
        Helpers.showNotification(
            `${tower.config.name} activated skill!`,
            'info',
            2000
        );
    }

    /**
     * Create buff visual effect
     */
    createBuffEffect(x, y) {
        if (!GameConfig.settings.particleEffects) return;

        // Create buff indicator
        const buffEl = document.createElement('div');
        buffEl.className = 'buff-indicator';
        buffEl.style.left = (x - 15) + 'px';
        buffEl.style.top = (y - 15) + 'px';
        
        document.body.appendChild(buffEl);

        setTimeout(() => {
            buffEl.remove();
        }, 2000);

        // Create particles
        for (let i = 0; i < 8; i++) {
            const angle = (Math.PI * 2 * i) / 8;
            const distance = 30;
            const px = x + Math.cos(angle) * distance;
            const py = y + Math.sin(angle) * distance;

            this.gameManager.particles.push({
                x: px,
                y: py,
                vx: Math.cos(angle) * 50,
                vy: Math.sin(angle) * 50,
                size: 5,
                color: '#FFD700',
                life: 1.0,
                maxLife: 1.0,
                update: function(deltaTime) {
                    this.x += this.vx * deltaTime;
                    this.y += this.vy * deltaTime;
                    this.vx *= 0.95;
                    this.vy *= 0.95;
                },
                draw: function(ctx) {
                    const alpha = this.life / this.maxLife;
                    ctx.fillStyle = this.color;
                    ctx.globalAlpha = alpha;
                    ctx.shadowBlur = 10;
                    ctx.shadowColor = this.color;
                    ctx.beginPath();
                    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.shadowBlur = 0;
                    ctx.globalAlpha = 1;
                }
            });
        }
    }

    /**
     * Draw buff indicators
     */
    draw(ctx) {
        this.activeBuffs.forEach((buffs, towerId) => {
            const tower = this.gameManager.towers.find(t => t.id === towerId);
            if (!tower || buffs.length === 0) return;

            // Draw buff icon above tower
            const iconSize = 16;
            const spacing = 18;
            const startX = tower.x - (buffs.length * spacing) / 2;
            const y = tower.y - 40;

            buffs.forEach((buff, index) => {
                const x = startX + index * spacing;

                // Draw buff background
                ctx.fillStyle = this.getBuffColor(buff.source);
                ctx.beginPath();
                ctx.arc(x, y, iconSize / 2, 0, Math.PI * 2);
                ctx.fill();

                // Draw buff icon
                ctx.fillStyle = '#FFFFFF';
                ctx.font = `${iconSize - 4}px Arial`;
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText(this.getBuffIcon(buff.source), x, y);
            });
        });
    }

    /**
     * Get buff color
     */
    getBuffColor(source) {
        const colors = {
            commander: '#FFD700',
            dj: '#FF1493',
            skill: '#00FFFF',
            farm: '#32CD32'
        };
        return colors[source] || '#888888';
    }

    /**
     * Get buff icon
     */
    getBuffIcon(source) {
        const icons = {
            commander: '⭐',
            dj: '🎵',
            skill: '⚡',
            farm: '💰'
        };
        return icons[source] || '↑';
    }

    /**
     * Get buff summary for tower
     */
    getBuffSummary(tower) {
        const buffs = this.getTowerBuffs(tower.id);
        const summary = {
            damage: 1,
            fireRate: 1,
            range: 0,
            upgradeDiscount: 0
        };

        buffs.forEach(buff => {
            if (buff.type === 'damage') {
                summary.damage *= buff.value;
            } else if (buff.type === 'fireRate') {
                summary.fireRate *= buff.value;
            } else if (buff.type === 'range') {
                summary.range += buff.value;
            } else if (buff.type === 'upgradeDiscount') {
                summary.upgradeDiscount += buff.value;
            }
        });

        return summary;
    }

    /**
     * Clear all buffs
     */
    clear() {
        this.activeBuffs.clear();
    }
}

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = BuffSystem;
}