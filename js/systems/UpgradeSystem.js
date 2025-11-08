// ===== UPGRADE SYSTEM =====

class UpgradeSystem {
    constructor() {
        this.upgradeDefinitions = this.initUpgradeDefinitions();
    }

    /**
     * Initialize upgrade definitions for each tower
     */
    initUpgradeDefinitions() {
        return {
            // Pistol Upgrades
            pistol: {
                path1: {
                    name: 'Rapid Fire',
                    levels: [
                        { fireRate: 1.2, range: 10, cost: 75 },
                        { fireRate: 1.4, range: 20, cost: 150 },
                        { fireRate: 1.6, range: 30, cost: 300, special: 'Double Shot' },
                        { fireRate: 1.8, range: 40, cost: 600 },
                        { fireRate: 2.0, range: 50, cost: 1200, special: 'Triple Shot' }
                    ]
                },
                path2: {
                    name: 'Heavy Rounds',
                    levels: [
                        { damage: 1.5, range: 5, cost: 100 },
                        { damage: 2.0, range: 10, cost: 200 },
                        { damage: 2.5, range: 15, cost: 400, special: 'Armor Pierce' },
                        { damage: 3.0, range: 20, cost: 800 },
                        { damage: 4.0, range: 25, cost: 1600, special: 'Explosive Rounds' }
                    ]
                }
            },

            // SMG Upgrades
            smg: {
                path1: {
                    name: 'Spray & Pray',
                    levels: [
                        { fireRate: 1.3, range: 15, cost: 180 },
                        { fireRate: 1.6, range: 30, cost: 360 },
                        { fireRate: 2.0, range: 45, cost: 720, special: 'Multi-Target' },
                        { fireRate: 2.5, range: 60, cost: 1440 },
                        { fireRate: 3.0, range: 75, cost: 2880, special: 'Bullet Storm' }
                    ]
                },
                path2: {
                    name: 'Precision',
                    levels: [
                        { damage: 1.4, range: 10, cost: 200 },
                        { damage: 1.8, range: 20, cost: 400 },
                        { damage: 2.2, range: 30, cost: 800, special: 'Critical Hits' },
                        { damage: 2.8, range: 40, cost: 1600 },
                        { damage: 3.5, range: 50, cost: 3200, special: 'Headshot Master' }
                    ]
                }
            },

            // Minigun Upgrades
            minigun: {
                path1: {
                    name: 'Overclocked',
                    levels: [
                        { fireRate: 1.2, range: 20, cost: 10875 },
                        { fireRate: 1.4, range: 40, cost: 21750 },
                        { fireRate: 1.6, range: 60, cost: 43500, special: 'Spin Up' },
                        { fireRate: 1.8, range: 80, cost: 87000 },
                        { fireRate: 2.0, range: 100, cost: 174000, special: 'Maximum Overdrive' }
                    ]
                },
                path2: {
                    name: 'Armor Shredder',
                    levels: [
                        { damage: 1.3, armorPen: 0.2, cost: 14500 },
                        { damage: 1.6, armorPen: 0.4, cost: 29000 },
                        { damage: 2.0, armorPen: 0.6, cost: 58000, special: 'Depleted Uranium' },
                        { damage: 2.5, armorPen: 0.8, cost: 116000 },
                        { damage: 3.0, armorPen: 1.0, cost: 232000, special: 'Total Penetration' }
                    ]
                }
            },

            // Farm Upgrades
            farm: {
                path1: {
                    name: 'Efficiency',
                    levels: [
                        { income: 1.5, cost: 1050 },
                        { income: 2.0, cost: 2100 },
                        { income: 2.5, cost: 4200, special: 'Bank' },
                        { income: 3.0, cost: 8400 },
                        { income: 4.0, cost: 16800, special: 'Mega Farm' }
                    ]
                },
                path2: {
                    name: 'Defense',
                    levels: [
                        { income: 1.2, health: 10, cost: 1400 },
                        { income: 1.4, health: 20, cost: 2800 },
                        { income: 1.6, health: 30, cost: 5600, special: 'Fortified' },
                        { income: 1.8, health: 40, cost: 11200 },
                        { income: 2.0, health: 50, cost: 22400, special: 'Bunker Farm' }
                    ]
                }
            },

            // Flamethrower Upgrades
            flamethrower: {
                path1: {
                    name: 'Inferno',
                    levels: [
                        { fireRate: 1.3, range: 15, cost: 450 },
                        { fireRate: 1.6, range: 30, cost: 900 },
                        { fireRate: 2.0, range: 45, cost: 1800, special: 'Blue Flame' },
                        { fireRate: 2.5, range: 60, cost: 3600 },
                        { fireRate: 3.0, range: 75, cost: 7200, special: 'Dragon Breath' }
                    ]
                },
                path2: {
                    name: 'Napalm',
                    levels: [
                        { damage: 1.5, dot: 1.5, cost: 600 },
                        { damage: 2.0, dot: 2.0, cost: 1200 },
                        { damage: 2.5, dot: 2.5, cost: 2400, special: 'Sticky Fire' },
                        { damage: 3.0, dot: 3.0, cost: 4800 },
                        { damage: 4.0, dot: 4.0, cost: 9600, special: 'Hellfire' }
                    ]
                }
            },

            // Commander Upgrades
            commander: {
                path1: {
                    name: 'Leadership',
                    levels: [
                        { buffRange: 1.2, buffPower: 1.2, cost: 1200 },
                        { buffRange: 1.4, buffPower: 1.4, cost: 2400 },
                        { buffRange: 1.6, buffPower: 1.6, cost: 4800, special: 'Call to Arms' },
                        { buffRange: 1.8, buffPower: 1.8, cost: 9600 },
                        { buffRange: 2.0, buffPower: 2.0, cost: 19200, special: 'Supreme Commander' }
                    ]
                },
                path2: {
                    name: 'Tactics',
                    levels: [
                        { cooldown: 0.9, duration: 1.2, cost: 1600 },
                        { cooldown: 0.8, duration: 1.4, cost: 3200 },
                        { cooldown: 0.7, duration: 1.6, cost: 6400, special: 'Battle Cry' },
                        { cooldown: 0.6, duration: 1.8, cost: 12800 },
                        { cooldown: 0.5, duration: 2.0, cost: 25600, special: 'War Machine' }
                    ]
                }
            },

            // DJ Upgrades
            dj: {
                path1: {
                    name: 'Bass Boost',
                    levels: [
                        { buffRange: 1.2, buffPower: 1.2, cost: 1800 },
                        { buffRange: 1.4, buffPower: 1.4, cost: 3600 },
                        { buffRange: 1.6, buffPower: 1.6, cost: 7200, special: 'Rave Mode' },
                        { buffRange: 1.8, buffPower: 1.8, cost: 14400 },
                        { buffRange: 2.0, buffPower: 2.0, cost: 28800, special: 'Epic Drop' }
                    ]
                },
                path2: {
                    name: 'Discount Beats',
                    levels: [
                        { discount: 0.05, buffRange: 1.1, cost: 2400 },
                        { discount: 0.10, buffRange: 1.2, cost: 4800 },
                        { discount: 0.15, buffRange: 1.3, cost: 9600, special: 'Sale Event' },
                        { discount: 0.20, buffRange: 1.4, cost: 19200 },
                        { discount: 0.25, buffRange: 1.5, cost: 38400, special: 'Black Friday' }
                    ]
                }
            },

            // Bunker Upgrades
            bunker: {
                path1: {
                    name: 'Heavy Artillery',
                    levels: [
                        { fireRate: 1.2, range: 25, cost: 9000 },
                        { fireRate: 1.4, range: 50, cost: 18000 },
                        { fireRate: 1.6, range: 75, cost: 36000, special: 'Dual Cannons' },
                        { fireRate: 1.8, range: 100, cost: 72000 },
                        { fireRate: 2.0, range: 125, cost: 144000, special: 'Fortress' }
                    ]
                },
                path2: {
                    name: 'Explosive Shells',
                    levels: [
                        { damage: 1.4, explosion: 30, cost: 12000 },
                        { damage: 1.8, explosion: 40, cost: 24000 },
                        { damage: 2.2, explosion: 50, cost: 48000, special: 'Cluster Bombs' },
                        { damage: 2.8, explosion: 60, cost: 96000 },
                        { damage: 3.5, explosion: 75, cost: 192000, special: 'Tactical Nuke' }
                    ]
                }
            },

            // Helicopter Upgrades
            helicopter: {
                path1: {
                    name: 'Apache',
                    levels: [
                        { fireRate: 1.2, range: 20, cost: 19500 },
                        { fireRate: 1.4, range: 40, cost: 39000 },
                        { fireRate: 1.6, range: 60, cost: 78000, special: 'Rocket Pods' },
                        { fireRate: 1.8, range: 80, cost: 156000 },
                        { fireRate: 2.0, range: 100, cost: 312000, special: 'AH-64 Apache' }
                    ]
                },
                path2: {
                    name: 'Havoc',
                    levels: [
                        { damage: 1.5, armor: 50, cost: 26000 },
                        { damage: 2.0, armor: 100, cost: 52000 },
                        { damage: 2.5, armor: 150, cost: 104000, special: 'Heavy Armor' },
                        { damage: 3.0, armor: 200, cost: 208000 },
                        { damage: 4.0, armor: 300, cost: 416000, special: 'Mi-28 Havoc' }
                    ]
                }
            },

            // AC-130 Upgrades
            ac130: {
                path1: {
                    name: 'Extended Flight',
                    levels: [
                        { duration: 1.2, cooldown: 0.95, cost: 60000 },
                        { duration: 1.4, cooldown: 0.90, cost: 120000 },
                        { duration: 1.6, cooldown: 0.85, cost: 240000, special: 'Rapid Deploy' },
                        { duration: 1.8, cooldown: 0.80, cost: 480000 },
                        { duration: 2.0, cooldown: 0.75, cost: 960000, special: 'Permanent Air Support' }
                    ]
                },
                path2: {
                    name: 'Heavy Payload',
                    levels: [
                        { damage: 1.5, fireRate: 1.2, cost: 80000 },
                        { damage: 2.0, fireRate: 1.4, cost: 160000 },
                        { damage: 2.5, fireRate: 1.6, cost: 320000, special: 'Carpet Bomb' },
                        { damage: 3.0, fireRate: 1.8, cost: 640000 },
                        { damage: 4.0, fireRate: 2.0, cost: 1280000, special: 'Death From Above' }
                    ]
                }
            },

            // Battleship Upgrades
            battleship: {
                path1: {
                    name: 'Broadside',
                    levels: [
                        { fireRate: 1.2, range: 100, cost: 105000 },
                        { fireRate: 1.4, range: 200, cost: 210000 },
                        { fireRate: 1.6, range: 300, cost: 420000, special: 'Full Salvo' },
                        { fireRate: 1.8, range: 400, cost: 840000 },
                        { fireRate: 2.0, range: 500, cost: 1680000, special: 'Dreadnought' }
                    ]
                },
                path2: {
                    name: 'Naval Artillery',
                    levels: [
                        { damage: 1.5, explosion: 100, cost: 140000 },
                        { damage: 2.0, explosion: 120, cost: 280000 },
                        { damage: 2.5, explosion: 140, cost: 560000, special: 'Railgun' },
                        { damage: 3.0, explosion: 160, cost: 1120000 },
                        { damage: 4.0, explosion: 200, cost: 2240000, special: 'Yamato Cannon' }
                    ]
                }
            },

            // Barracks Upgrades
            barracks: {
                path1: {
                    name: 'Training',
                    levels: [
                        { unitDamage: 1.3, unitSpeed: 1.2, cost: 150000 },
                        { unitDamage: 1.6, unitSpeed: 1.4, cost: 300000 },
                        { unitDamage: 2.0, unitSpeed: 1.6, cost: 600000, special: 'Elite Troops' },
                        { unitDamage: 2.5, unitSpeed: 1.8, cost: 1200000 },
                        { unitDamage: 3.0, unitSpeed: 2.0, cost: 2400000, special: 'Special Forces' }
                    ]
                },
                path2: {
                    name: 'Recruitment',
                    levels: [
                        { spawnRate: 1.3, unitCount: 1.2, cost: 200000 },
                        { spawnRate: 1.6, unitCount: 1.4, cost: 400000 },
                        { spawnRate: 2.0, unitCount: 1.6, cost: 800000, special: 'Mass Production' },
                        { spawnRate: 2.5, unitCount: 1.8, cost: 1600000 },
                        { spawnRate: 3.0, unitCount: 2.0, cost: 3200000, special: 'Army Factory' }
                    ]
                }
            }
        };
    }

    /**
     * Get upgrade info for tower
     */
    getUpgradeInfo(towerId, path, level) {
        const towerUpgrades = this.upgradeDefinitions[towerId];
        if (!towerUpgrades) return null;

        const pathData = path === 1 ? towerUpgrades.path1 : towerUpgrades.path2;
        if (!pathData || level < 0 || level >= pathData.levels.length) return null;

        return {
            name: pathData.name,
            level: level + 1,
            ...pathData.levels[level]
        };
    }

    /**
     * Apply upgrade to tower
     */
    applyUpgrade(tower, path, level) {
        const upgradeInfo = this.getUpgradeInfo(tower.config.id, path, level);
        if (!upgradeInfo) return false;

        // Apply stat changes
        Object.keys(upgradeInfo).forEach(key => {
            if (key === 'name' || key === 'level' || key === 'cost' || key === 'special') return;

            const value = upgradeInfo[key];

            switch (key) {
                case 'damage':
                    tower.damage *= value;
                    break;
                case 'fireRate':
                    tower.fireRate *= value;
                    break;
                case 'range':
                    tower.range += value;
                    break;
                case 'armorPen':
                    tower.armorPenetration = value;
                    break;
                case 'income':
                    if (tower.income) tower.income *= value;
                    break;
                case 'health':
                    if (tower.bonusHealth !== undefined) {
                        tower.bonusHealth += value;
                    }
                    break;
                case 'buffRange':
                    if (tower.buffRadius) tower.buffRadius *= value;
                    break;
                case 'buffPower':
                    if (tower.buffMultiplier) tower.buffMultiplier *= value;
                    break;
                case 'cooldown':
                    if (tower.skillCooldown) tower.skillCooldown *= value;
                    break;
                case 'duration':
                    if (tower.skillDuration) tower.skillDuration *= value;
                    break;
                case 'discount':
                    if (tower.upgradeDiscount !== undefined) {
                        tower.upgradeDiscount += value;
                    }
                    break;
                case 'explosion':
                    tower.explosionRadius = value;
                    break;
                case 'dot':
                    tower.dotMultiplier = value;
                    break;
                case 'armor':
                    tower.armor = value;
                    break;
                case 'unitDamage':
                    if (tower.unitStats) tower.unitStats.damage *= value;
                    break;
                case 'unitSpeed':
                    if (tower.unitStats) tower.unitStats.speed *= value;
                    break;
                case 'spawnRate':
                    if (tower.spawnRate) tower.spawnRate *= value;
                    break;
                case 'unitCount':
                    if (tower.maxUnits) tower.maxUnits = Math.floor(tower.maxUnits * value);
                    break;
            }
        });

        // Apply special abilities
        if (upgradeInfo.special) {
            this.applySpecialAbility(tower, upgradeInfo.special, path, level);
        }

        return true;
    }

    /**
     * Apply special ability
     */
    applySpecialAbility(tower, abilityName, path, level) {
        if (!tower.specialAbilities) {
            tower.specialAbilities = [];
        }

        tower.specialAbilities.push({
            name: abilityName,
            path: path,
            level: level + 1
        });

        console.log(`${tower.config.name} gained special ability: ${abilityName}`);
    }

    /**
     * Calculate total upgrade cost
     */
    calculateTotalCost(towerId, path, fromLevel, toLevel) {
        let totalCost = 0;

        for (let i = fromLevel; i < toLevel; i++) {
            const upgradeInfo = this.getUpgradeInfo(towerId, path, i);
            if (upgradeInfo) {
                totalCost += upgradeInfo.cost;
            }
        }

        return totalCost;
    }

    /**
     * Get upgrade description
     */
    getUpgradeDescription(towerId, path, level) {
        const upgradeInfo = this.getUpgradeInfo(towerId, path, level);
        if (!upgradeInfo) return '';

        let description = `${upgradeInfo.name} Level ${upgradeInfo.level}\n`;

        Object.keys(upgradeInfo).forEach(key => {
            if (key === 'name' || key === 'level' || key === 'cost') return;

            const value = upgradeInfo[key];

            switch (key) {
                case 'damage':
                    description += `+${((value - 1) * 100).toFixed(0)}% Damage\n`;
                    break;
                case 'fireRate':
                    description += `+${((value - 1) * 100).toFixed(0)}% Fire Rate\n`;
                    break;
                case 'range':
                    description += `+${value} Range\n`;
                    break;
                case 'armorPen':
                    description += `${(value * 100).toFixed(0)}% Armor Penetration\n`;
                    break;
                case 'special':
                    description += `⭐ ${value}\n`;
                    break;
            }
        });

        return description;
    }
}

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = UpgradeSystem;
}