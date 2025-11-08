// ===== AUDIO MANAGER =====

class AudioManager {
    constructor() {
        this.sounds = {};
        this.music = null;
        this.musicVolume = 0.7;
        this.sfxVolume = 0.8;
        this.muted = false;
        
        this.init();
    }

    /**
     * Initialize audio manager
     */
    init() {
        console.log('Initializing Audio Manager...');
        
        // Load settings
        this.musicVolume = GameConfig.settings.musicVolume / 100;
        this.sfxVolume = GameConfig.settings.sfxVolume / 100;
        
        // Initialize sound library (placeholder)
        this.initSounds();
        
        console.log('Audio Manager initialized');
    }

    /**
     * Initialize sounds (placeholder)
     */
    initSounds() {
        // Sound effects will be added here
        this.sounds = {
            tower_place: null,
            tower_shoot: null,
            tower_upgrade: null,
            tower_sell: null,
            enemy_hit: null,
            enemy_death: null,
            explosion: null,
            wave_start: null,
            wave_complete: null,
            game_over: null,
            victory: null,
            achievement: null,
            button_click: null
        };
    }

    /**
     * Play sound effect
     */
    playSound(soundId, volume = 1.0) {
        if (this.muted) return;
        
        const sound = this.sounds[soundId];
        if (!sound) {
            console.log(`Playing sound: ${soundId} (placeholder)`);
            return;
        }

        try {
            const audio = sound.cloneNode();
            audio.volume = this.sfxVolume * volume;
            audio.play();
        } catch (error) {
            console.error('Error playing sound:', error);
        }
    }

    /**
     * Play music
     */
    playMusic(musicId, loop = true) {
        if (this.muted) return;
        
        this.stopMusic();
        
        // Placeholder for music
        console.log(`Playing music: ${musicId}`);
    }

    /**
     * Stop music
     */
    stopMusic() {
        if (this.music) {
            this.music.pause();
            this.music.currentTime = 0;
        }
    }

    /**
     * Set music volume
     */
    setMusicVolume(volume) {
        this.musicVolume = volume;
        if (this.music) {
            this.music.volume = this.musicVolume;
        }
    }

    /**
     * Set SFX volume
     */
    setSFXVolume(volume) {
        this.sfxVolume = volume;
    }

    /**
     * Toggle mute
     */
    toggleMute() {
        this.muted = !this.muted;
        
        if (this.music) {
            this.music.muted = this.muted;
        }
        
        return this.muted;
    }

    /**
     * Clean up
     */
    destroy() {
        this.stopMusic();
    }
}

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = AudioManager;
}