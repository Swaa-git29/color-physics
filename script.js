/**
 * COLOR PHYSICS — Script
 * Physics engine with chromatic properties
 */

const canvas = document.getElementById('physics-canvas');
const ctx = canvas.getContext('2d');
const colorBtns = document.querySelectorAll('.color-btn');
const resetBtn = document.getElementById('reset-btn');

let width, height;
let selectedColor = 'red';
let bodies = [];

class Body {
    constructor(x, y, w, h, color = 'grey') {
        this.x = x;
        this.y = y;
        this.w = w;
        this.h = h;
        this.color = color;
        this.vx = 0;
        this.vy = 0;
        this.mass = 1;
        this.gravity = 0.5;
        this.isStatic = false;
    }

    update() {
        if (this.isStatic) return;

        // Apply properties based on color
        switch(this.color) {
            case 'red': 
                this.mass = 3; 
                this.gravity = 0.8;
                break;
            case 'blue': 
                this.mass = 1; 
                this.gravity = -0.2; // Floats
                break;
            case 'purple': 
                this.gravity = -0.5; // Reverses
                break;
            default:
                this.mass = 1;
                this.gravity = 0.5;
        }

        this.vy += this.gravity;
        this.x += this.vx;
        this.y += this.vy;

        // Floor collision
        if (this.y + this.h > height) {
            this.y = height - this.h;
            this.vy *= -0.2;
        }
        // Ceiling collision
        if (this.y < 0) {
            this.y = 0;
            this.vy *= -0.2;
        }
    }

    draw() {
        ctx.fillStyle = this.getColorHex();
        ctx.fillRect(this.x, this.y, this.w, this.h);
        
        // Glow effect
        if(this.color !== 'grey') {
            ctx.shadowBlur = 15;
            ctx.shadowColor = this.getColorHex();
        } else {
            ctx.shadowBlur = 0;
        }
    }

    getColorHex() {
        switch(this.color) {
            case 'red': return '#ff4757';
            case 'blue': return '#2e86de';
            case 'yellow': return '#ffa502';
            case 'purple': return '#8e44ad';
            default: return '#576574';
        }
    }
}

function resize() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
    initLevel();
}

function initLevel() {
    bodies = [];
    // Floor
    let floor = new Body(0, height - 20, width, 20);
    floor.isStatic = true;
    bodies.push(floor);

    // Player blocks
    bodies.push(new Body(width * 0.3, 100, 50, 50));
    bodies.push(new Body(width * 0.6, 100, 50, 50));
}

function loop() {
    ctx.clearRect(0, 0, width, height);
    bodies.forEach(b => {
        b.update();
        b.draw();
    });
    requestAnimationFrame(loop);
}

// Interaction
canvas.addEventListener('mousedown', (e) => {
    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;

    bodies.forEach(b => {
        if(mx > b.x && mx < b.x + b.w && my > b.y && my < b.y + b.h && !b.isStatic) {
            b.color = selectedColor;
            b.vy = 0; // Reset velocity on paint
        }
    });
});

colorBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        colorBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        selectedColor = btn.dataset.color;
    });
});

resetBtn.addEventListener('click', initLevel);

window.addEventListener('resize', resize);
resize();
loop();


// --- Procedural Ambient Audio Engine ---
const AmbientAudio = (() => {
    let ctx = null;
    let initialized = false;

    const init = () => {
        if (initialized) return;
        ctx = new (window.AudioContext || window.webkitAudioContext)();
        
        // Create a deep drone
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const lfo = ctx.createOscillator();
        const lfoGain = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(55, ctx.currentTime); // A1 note

        lfo.frequency.setValueAtTime(0.5, ctx.currentTime);
        lfoGain.gain.setValueAtTime(10, ctx.currentTime);
        
        lfo.connect(lfoGain);
        lfoGain.connect(osc.frequency);

        gain.gain.setValueAtTime(0, ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.05, ctx.currentTime + 2);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start();
        lfo.start();
        initialized = true;
    };

    return {
        start: () => {
            if (ctx && ctx.state === 'suspended') ctx.resume();
            init();
        }
    };
})();

// Trigger on first interaction
['click', 'scroll', 'keydown'].forEach(evt => {
    window.addEventListener(evt, () => AmbientAudio.start(), { once: true });
});
