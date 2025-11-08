// ===== PROJECTILE SYSTEM =====

class ProjectileSystem {
    constructor(gameManager) {
        this.gameManager = gameManager;
        this.projectiles = [];
        this.projectileTypes = this.initProjectileTypes();
    }

    /**
     * Initialize projectile types
     */
    initProjectileTypes() {
        return {
            BULLET: {
                speed: 400,
                size: 4,
                color: '#FFD700',
                trail: true,
                homing: false
            },
            MISSILE: {
                speed: 300,
                size: 6,
                color: '#FF4444',
                trail: true,
                homing: true,
                explosionRadius: 50
            },
            LASER: {
                speed: 800,
                size: 3,
                color: '#00FFFF',
                trail: false,
                homing: false,
                pierce: true
            },
            FLAME: {
                speed: 200,
                size: 8,
                color: '#FF6347',
                trail: true,
                homing: false,
                dot: true
            },
            CANNON: {
                speed: 350,
                size: 10,
                color: '#8B4513',
                trail: true,
                homing: false,
                explosionRadius: 80
            }
        };
    }

    /**
     * Create projectile
     */
    createProjectile(config) {
        const type = this.projectileTypes[config.type] || this.projectileTypes.BULLET;

        const projectile = {
            id: `proj_${Date.now()}_${Math.random()}`,
            type: config.type,
            x: config.x,
            y: config.y,
            targetX: config.targetX,
            targetY: config.targetY,
            target: config.target,
            damage: config.damage,
            speed: type.speed,
            size: type.size,
            color: type.color,
            trail: type.trail,
            homing: type.homing,
            pierce: type.pierce || false,
            dot: type.dot || false,
            explosionRadius: type.explosionRadius || 0,
            armorPenetration: config.armorPenetration || 0,
            active: true,
            distanceTraveled: 0,
            maxDistance: config.maxDistance || 2000,
            trailPositions: [],
            pierceCount: 0,
            maxPierce: config.maxPierce || 3
        };

        this.projectiles.push(projectile);
        return projectile;
    }

    /**
     * Update all projectiles
     */
    update(deltaTime) {
        this.projectiles = this.projectiles.filter(proj => {
            this.updateProjectile(proj, deltaTime);
            return proj.active;
        });
    }

    /**
     * Update single projectile
     */
    updateProjectile(projectile, deltaTime) {
        if (!projectile.active) return;

        // Update homing target
        if (projectile.homing && projectile.target && projectile.target.alive) {
            projectile.targetX = projectile.target.position.x;
            projectile.targetY = projectile.target.position.y;
        }

        // Calculate direction
        const dx = projectile.targetX - projectile.x;
        const dy = projectile.targetY - projectile.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        // Check if reached target
        if (distance < projectile.speed * deltaTime) {
            this.onProjectileHit(projectile);
            return;
        }

        // Move projectile
        const moveDistance = projectile.speed * deltaTime;
        projectile.x += (dx / distance) * moveDistance;
        projectile.y += (dy / distance) * moveDistance;
        projectile.distanceTraveled += moveDistance;

        // Add trail position
        if (projectile.trail) {
            projectile.trailPositions.push({ x: projectile.x, y: projectile.y });
            if (projectile.trailPositions.length > 10) {
                projectile.trailPositions.shift();
            }
        }

        // Check max distance
        if (projectile.distanceTraveled >= projectile.maxDistance) {
            projectile.active = false;
        }

        // Check collision with enemies (for pierce)
        if (projectile.pierce) {
            this.checkPierceCollision(projectile);
        }
    }

    /**
     * Handle projectile hit
     */
    onProjectileHit(projectile) {
        if (projectile.explosionRadius > 0) {
            // Area  damage
            this.createExplosion(projectile);
        } else if (projectile.target && projectile.target.alive) {
            // Single target damage
            this.damageTarget(projectile, projectile.target);
        }

        projectile.active = false;
    }

    /**
     * Create explosion effect
     */
    createExplosion(projectile) {
        const enemies = this.gameManager.waveManager.getEnemiesInRange(
            projectile.x,
            projectile.y,
            projectile.explosionRadius,
            true
        );

        enemies.forEach(enemy => {
            this.damageTarget(projectile, enemy);
        });

        // Visual effect
        if (this.gameManager.uiManager) {
            this.gameManager.uiManager.createExplosion(
                projectile.x,
                projectile.y,
                projectile.explosionRadius
            );
        }

        // Create particles
        this.createExplosionParticles(projectile.x, projectile.y, projectile.explosionRadius);
    }

    /**
     * Damage target
     */
    damageTarget(projectile, target) {
        if (!target.alive) return;

        const killed = this.gameManager.waveManager.damageEnemy(
            target,
            projectile.damage,
            projectile.armorPenetration
        );

        // Apply DOT effect
        if (projectile.dot) {
            this.gameManager.waveManager.applyEffect(target, {
                type: 'burn',
                duration: 3,
                value: projectile.damage * 0.2
            });
        }

        // Update stats
        this.gameManager.stats.damageDealt += projectile.damage;

        if (killed) {
            this.gameManager.stats.enemiesKilled++;
        }
    }

    /**
     * Check pierce collision
     */
    checkPierceCollision(projectile) {
        if (projectile.pierceCount >= projectile.maxPierce) {
            projectile.active = false;
            return;
        }

        const enemies = this.gameManager.waveManager.getEnemiesInRange(
            projectile.x,
            projectile.y,
            projectile.size * 2,
            true
        );

        enemies.forEach(enemy => {
            if (!projectile.hitEnemies) {
                projectile.hitEnemies = new Set();
            }

            if (!projectile.hitEnemies.has(enemy.id)) {
                this.damageTarget(projectile, enemy);
                projectile.hitEnemies.add(enemy.id);
                projectile.pierceCount++;

                // Create hit effect
                if (this.gameManager.uiManager) {
                    this.gameManager.uiManager.createParticle(
                        enemy.position.x,
                        enemy.position.y,
                        'spark'
                    );
                }
            }
        });
    }

    /**
     * Create explosion particles
     */
    createExplosionParticles(x, y, radius) {
        if (!GameConfig.settings.particleEffects) return;

        const particleCount = Math.floor(radius / 5);

        for (let i = 0; i < particleCount; i++) {
            const angle = (Math.PI * 2 * i) / particleCount;
            const distance = Helpers.randomFloat(radius * 0.5, radius);
            const px = x + Math.cos(angle) * distance;
            const py = y + Math.sin(angle) * distance;

            this.gameManager.particles.push({
                x: px,
                y: py,
                vx: Math.cos(angle) * Helpers.randomFloat(50, 150),
                vy: Math.sin(angle) * Helpers.randomFloat(50, 150),
                size: Helpers.randomFloat(3, 8),
                color: Helpers.randomElement(['#FF4500', '#FFA500', '#FFD700']),
                life: Helpers.randomFloat(0.5, 1.0),
                maxLife: 1.0,
                update: function(deltaTime) {
                    this.x += this.vx * deltaTime;
                    this.y += this.vy * deltaTime;
                    this.vy += 200 * deltaTime; // Gravity
                    this.vx *= 0.98; // Air resistance
                },
                draw: function(ctx) {
                    const alpha = this.life / this.maxLife;
                    ctx.fillStyle = this.color;
                    ctx.globalAlpha = alpha;
                    ctx.beginPath();
                    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.globalAlpha = 1;
                }
            });
        }
    }

    /**
     * Draw all projectiles
     */
    draw(ctx) {
        this.projectiles.forEach(proj => {
            this.drawProjectile(ctx, proj);
        });
    }

    /**
     * Draw single projectile
     */
    drawProjectile(ctx, projectile) {
        // Draw trail
        if (projectile.trail && projectile.trailPositions.length > 1) {
            ctx.strokeStyle = projectile.color;
            ctx.lineWidth = projectile.size / 2;
            ctx.lineCap = 'round';
            ctx.globalAlpha = 0.5;

            ctx.beginPath();
            ctx.moveTo(projectile.trailPositions[0].x, projectile.trailPositions[0].y);

            for (let i = 1; i < projectile.trailPositions.length; i++) {
                ctx.lineTo(projectile.trailPositions[i].x, projectile.trailPositions[i].y);
            }

            ctx.stroke();
            ctx.globalAlpha = 1;
        }

        // Draw projectile
        ctx.fillStyle = projectile.color;
        ctx.shadowBlur = 10;
        ctx.shadowColor = projectile.color;

        if (projectile.type === 'LASER') {
            // Draw laser beam
            const angle = Math.atan2(
                projectile.targetY - projectile.y,
                projectile.targetX - projectile.x
            );
            const length = 20;

            ctx.save();
            ctx.translate(projectile.x, projectile.y);
            ctx.rotate(angle);
            ctx.fillRect(-length / 2, -projectile.size / 2, length, projectile.size);
            ctx.restore();
        } else {
            // Draw circle
            ctx.beginPath();
            ctx.arc(projectile.x, projectile.y, projectile.size, 0, Math.PI * 2);
            ctx.fill();
        }

        ctx.shadowBlur = 0;
    }

    /**
     * Clear all projectiles
     */
    clear() {
        this.projectiles = [];
    }

    /**
     * Get projectile count
     */
    getCount() {
        return this.projectiles.length;
    }
}

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ProjectileSystem;
}