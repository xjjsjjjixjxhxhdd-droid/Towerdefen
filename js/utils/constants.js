// ===== GAME CONSTANTS =====

const CONSTANTS = {
    // Game Settings
    GAME: {
        FPS: 60,
        CANVAS_WIDTH: 1200,
        CANVAS_HEIGHT: 800,
        GRID_SIZE: 40,
        BASE_HEALTH: 100,
        SELL_REFUND_PERCENT: 0.7
    },

    // Difficulty Settings
    DIFFICULTY: {
        EASY: {
            name: 'Easy',
            waves: 30,
            startGold: 1000,
            enemyHealthMultiplier: 1.0,
            enemySpeedMultiplier: 1.0,
            goldMultiplier: 1.0
        },
        NORMAL: {
            name: 'Normal',
            waves: 60,
            startGold: 1200,
            enemyHealthMultiplier: 1.3,
            enemySpeedMultiplier: 1.1,
            goldMultiplier: 1.2
        },
        HARD: {
            name: 'Hard',
            waves: 40,
            startGold: 4000,
            enemyHealthMultiplier: 2.0,
            enemySpeedMultiplier: 1.3,
            goldMultiplier: 1.5
        },
        NIGHTMARE: {
            name: 'Nightmare',
            waves: 100,
            startGold: 5000,
            enemyHealthMultiplier: 3.0,
            enemySpeedMultiplier: 1.5,
            goldMultiplier: 2.0
        },
        INFINITE: {
            name: 'Infinite',
            waves: Infinity,
            startGold: 5000,
            enemyHealthMultiplier: 1.0,
            enemySpeedMultiplier: 1.0,
            goldMultiplier: 2.5,
            scalingPerWave: 1.1
        }
    },

    // Tower Types
    TOWERS: {
        PISTOL: {
            id: 'pistol',
            name: 'ปืนพก',
            cost: 50,
            damage: 15,
            fireRate: 1.0,
            range: 150,
            canHitAir: false,
            limit: Infinity,
            description: 'ยิงช้าแต่ดาเมจกลาง'
        },
        SMG: {
            id: 'smg',
            name: 'SMG',
            cost: 120,
            damage: 8,
            fireRate: 3.0,
            range: 140,
            canHitAir: true,
            limit: Infinity,
            description: 'ยิงเร็วแต่ดาเมจเบา'
        },
        MINIGUN: {
            id: 'minigun',
            name: 'Minigun',
            cost: 7250,
            damage: 25,
            fireRate: 5.0,
            range: 160,
            canHitAir: false,
            limit: Infinity,
            description: 'ยิงเร็วและดาเมจแรง'
        },
        FARM: {
            id: 'farm',
            name: 'ฟาร์ม',
            cost: 700,
            damage: 0,
            fireRate: 0,
            range: 0,
            canHitAir: false,
            limit: 30,
            incomePerWave: 200,
            description: 'เอาไว้ทำเงิน'
        },
        FLAMETHROWER: {
            id: 'flamethrower',
            name: 'ปืนไฟ',
            cost: 300,
            damage: 5,
            fireRate: 10.0,
            range: 100,
            canHitAir: false,
            limit: Infinity,
            description: 'สร้างดาเมจทีละน้อยแต่เร็ว'
        },
        COMMANDER: {
            id: 'commander',
            name: 'ผู้บัญชาการ',
            cost: 800,
            damage: 0,
            fireRate: 0,
            range: 200,
            canHitAir: false,
            limit: Infinity,
            buffRadius: 200,
            skillCooldown: 30,
            description: 'มีสกิลเพิ่มความเร็วและดาเมจ'
        },
        DJ: {
            id: 'dj',
            name: 'DJ',
            cost: 1200,
            damage: 0,
            fireRate: 0,
            range: 180,
            canHitAir: false,
            limit: Infinity,
            buffRadius: 180,
            description: 'เพิ่มความเร็วและลดค่าอัพเกรด'
        },
        BUNKER: {
            id: 'bunker',
            name: 'ป้อมปืน',
            cost: 6000,
            damage: 30,
            fireRate: 4.0,
            range: 200,
            canHitAir: true,
            limit: Infinity,
            cannotReceiveBuff: true,
            description: 'ยิงเร็วและดาเมจ ซ้อมตัวเองได้'
        },
        HELICOPTER: {
            id: 'helicopter',
            name: 'ฮอริคอปเตอร์',
            cost: 13000,
            damage: 40,
            fireRate: 3.0,
            range: 180,
            canHitAir: true,
            limit: 30,
            canMove: true,
            cannotReceiveBuff: true,
            description: 'บินได้ ตีตัว Air ได้ เคลื่อนที่ได้'
        },
        AC130: {
            id: 'ac130',
            name: 'ฐาน AC-130',
            cost: 40000,
            damage: 100,
            fireRate: 2.0,
            range: 9999,
            canHitAir: false,
            limit: 7,
            duration: 80,
            cooldown: 70,
            cannotReceiveBuff: true,
            description: 'AC-130 บินรอบแมพ ยิงทั้งแมพ'
        },
        BATTLESHIP: {
            id: 'battleship',
            name: 'เรือรบ',
            cost: 70000,
            damage: 200,
            fireRate: 1.5,
            range: 9999,
            canHitAir: true,
            limit: 2,
            waterOnly: true,
            cannotReceiveBuff: true,
            description: 'วางได้เฉพาะบนน้ำ ดาเมจแรงมาก'
        },
        BARRACKS: {
            id: 'barracks',
            name: 'ฐานทัพ',
            cost: 100000,
            damage: 0,
            fireRate: 0,
            range: 0,
            canHitAir: false,
            limit: 4,
            cannotReceiveBuff: true,
            description: 'ปล่อยทหารตามทาง'
        }
    },

    // Upgrade Paths
    UPGRADE: {
        PATH1: {
            name: 'ความเร็ว',
            maxLevel: 5,
            bonuses: {
                fireRateMultiplier: [1.2, 1.4, 1.6, 1.8, 2.0],
                rangeBonus: [10, 20, 30, 40, 50],
                armorPenetration: [0.1, 0.2, 0.3, 0.4, 0.5]
            }
        },
        PATH2: {
            name: 'ดาเมจ',
            maxLevel: 5,
            bonuses: {
                damageMultiplier: [1.5, 2.0, 2.5, 3.0, 4.0],
                rangeBonus: [5, 10, 15, 20, 25]
            }
        },
        RESTRICTION: {
            maxPath1IfPath2Over3: 2,
            maxPath2IfPath1Over3: 2
        }
    },

    // Enemy Types
    ENEMIES: {
        NORMAL: {
            id: 'normal',
            name: 'ธรรมดา',
            health: 100,
            speed: 1.0,
            armor: 0,
            gold: 10,
            isAir: false,
            canAttack: false
        },
        FAST: {
            id: 'fast',
            name: 'วิ่งไว',
            health: 60,
            speed: 2.0,
            armor: 0,
            gold: 15,
            isAir: false,
            canAttack: false
        },
        ARMORED: {
            id: 'armored',
            name: 'เกราะ',
            health: 300,
            speed: 0.7,
            armor: 50,
            gold: 30,
            isAir: false,
            canAttack: false
        },
        ATTACK: {
            id: 'attack',
            name: 'โจมตี',
            health: 150,
            speed: 1.0,
            armor: 0,
            gold: 25,
            isAir: false,
            canAttack: true,
            attackDamage: 5,
            attackRange: 80
        },
        AIR: {
            id: 'air',
            name: 'บิน',
            health: 80,
            speed: 1.5,
            armor: 0,
            gold: 20,
            isAir: true,
            canAttack: false
        },
        BOSS: {
            id: 'boss',
            name: 'บอส',
            health: 5000,
            speed: 0.5,
            armor: 100,
            gold: 500,
            isAir: false,
            canAttack: true,
            attackDamage: 20,
            attackRange: 150,
            specialAbility: true
        }
    },

    // Colors
    COLORS: {
        TOWER: {
            pistol: '#8B4513',
            smg: '#4169E1',
            minigun: '#FF4500',
            farm: '#32CD32',
            flamethrower: '#FF6347',
            commander: '#FFD700',
            dj: '#FF1493',
            bunker: '#696969',
            helicopter: '#00CED1',
            ac130: '#1E90FF',
            battleship: '#2F4F4F',
            barracks: '#8B0000'
        },
        ENEMY: {
            normal: '#FF6B6B',
            fast: '#FFA500',
            armored: '#808080',
            attack: '#DC143C',
            air: '#87CEEB',
            boss: '#8B008B'
        },
        UI: {
            gold: '#FFD700',
            health: '#FF4444',
            wave: '#2196F3',
            range: 'rgba(76, 175, 80, 0.2)',
            path: '#8B4513'
        }
    },

    // Game States
    GAME_STATE: {
        MENU: 'menu',
        PLAYING: 'playing',
        PAUSED: 'paused',
        WAVE_COMPLETE: 'wave_complete',
        GAME_OVER: 'game_over',
        VICTORY: 'victory'
    },

    // Audio
    AUDIO: {
        MUSIC_VOLUME: 0.7,
        SFX_VOLUME: 0.8
    },

    // Storage Keys
    STORAGE: {
        SETTINGS: 'td_settings',
        HIGH_SCORE: 'td_high_score',
        SAVE_GAME: 'td_save_game'
    }
};

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = CONSTANTS;
}