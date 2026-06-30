/**
 * LATENT SPACE KEYNOTE PRESENTATION - APP JS
 * Core interactivity, animations, and mathematical simulations.
 */

// ==========================================
// 1. SLIDE ROUTER & NAV CONTROLLER
// ==========================================
class PresentationController {
    constructor() {
        this.currentSlide = 1;
        this.totalSlides = 10;
        this.slideElements = [];
        this.progressBar = document.getElementById('progress-bar');
        this.slideIndicator = document.getElementById('current-slide-num');
        
        this.init();
    }

    init() {
        // Collect slide elements
        for (let i = 1; i <= this.totalSlides; i++) {
            const el = document.getElementById(`slide-${i}`);
            if (el) this.slideElements.push(el);
        }

        // Set total slide count in UI
        document.getElementById('total-slides-num').innerText = this.totalSlides;

        // Initialize progress
        this.updateUI();

        // Keyboard navigation
        window.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'PageDown') {
                e.preventDefault();
                this.next();
            } else if (e.key === 'ArrowLeft' || e.key === 'Backspace' || e.key === 'PageUp') {
                e.preventDefault();
                this.prev();
            } else if (e.key === 'Escape') {
                e.preventDefault();
                this.goTo(1);
            }
        });
    }

    next() {
        if (this.currentSlide < this.totalSlides) {
            this.goTo(this.currentSlide + 1);
        }
    }

    prev() {
        if (this.currentSlide > 1) {
            this.goTo(this.currentSlide - 1);
        }
    }

    goTo(index) {
        if (index < 1 || index > this.totalSlides) return;

        // Fire exit hooks for the current slide
        this.exitSlideHook(this.currentSlide);

        this.currentSlide = index;

        // Update classes
        this.slideElements.forEach((slide, idx) => {
            if (idx + 1 === this.currentSlide) {
                slide.classList.add('active');
            } else {
                slide.classList.remove('active');
            }
        });

        // Fire entry hooks for the new slide
        this.entrySlideHook(this.currentSlide);

        // Update header UI
        this.updateUI();
    }

    updateUI() {
        // Progress Bar
        const pct = ((this.currentSlide - 1) / (this.totalSlides - 1)) * 100;
        this.progressBar.style.width = `${pct}%`;

        // Text indicator
        this.slideIndicator.innerText = this.currentSlide;

        // Header visibility (hide on first slide, show on others)
        const header = document.querySelector('.app-header');
        if (this.currentSlide === 1) {
            header.style.opacity = '0';
            header.style.pointerEvents = 'none';
        } else {
            header.style.opacity = '1';
            header.style.pointerEvents = 'auto';
        }
    }

    entrySlideHook(slideIndex) {
        console.log(`Entering slide: ${slideIndex}`);
        
        if (slideIndex === 2) {
            startMNISTAnimation();
        } else if (slideIndex === 3) {
            initializeAutoencoderGrid();
        } else if (slideIndex === 4) {
            mathSim.reset('encoder');
        } else if (slideIndex === 5) {
            mathSim.reset('decoder');
        } else if (slideIndex === 6) {
            resetLossCalculation();
        } else if (slideIndex === 7) {
            initializeLatentSpaceGraph();
        } else if (slideIndex === 10) {
            // Summary transition
            gsap.from('.flow-step', {
                opacity: 0,
                y: 30,
                stagger: 0.2,
                duration: 0.8,
                ease: 'back.out(1.7)'
            });
            gsap.from('.final-quote', {
                opacity: 0,
                scale: 0.95,
                duration: 1,
                delay: 1,
                ease: 'power2.out'
            });
        }
    }

    exitSlideHook(slideIndex) {
        console.log(`Exiting slide: ${slideIndex}`);
        
        if (slideIndex === 2) {
            stopMNISTAnimation();
        } else if (slideIndex === 4) {
            mathSim.pause('encoder');
        } else if (slideIndex === 5) {
            mathSim.pause('decoder');
        } else if (slideIndex === 7) {
            // Clean up mouse drag listeners
            cleanupLatentGraphListeners();
        }
    }
}

// Global presentation instance
let presentation;
window.addEventListener('DOMContentLoaded', () => {
    presentation = new PresentationController();
    
    // Parse equations
    if (typeof renderMathInElement === 'function') {
        renderMathInElement(document.body, {
            delimiters: [
                {left: '$$', right: '$$', display: true},
                {left: '$', right: '$', display: false},
                {left: '\\(', right: '\\)', display: false},
                {left: '\\[', right: '\\[', display: true}
            ]
        });
    }

    // Initialize background particles
    initGlobalParticles();
});


// ==========================================
// 2. GLOBAL BACKGROUND PARTICLES
// ==========================================
let bgCanvas, bgCtx, bgAnimationId;
const particles = [];

function initGlobalParticles() {
    bgCanvas = document.getElementById('bg-canvas');
    if (!bgCanvas) return;
    bgCtx = bgCanvas.getContext('2d');
    
    resizeBgCanvas();
    window.addEventListener('resize', resizeBgCanvas);

    // Create particles
    const particleCount = Math.min(60, Math.floor((bgCanvas.width * bgCanvas.height) / 25000));
    for (let i = 0; i < particleCount; i++) {
        particles.push({
            x: Math.random() * bgCanvas.width,
            y: Math.random() * bgCanvas.height,
            vx: (Math.random() - 0.5) * 0.4,
            vy: (Math.random() - 0.5) * 0.4,
            radius: Math.random() * 2 + 1,
            color: Math.random() > 0.5 ? 'rgba(0, 242, 254, 0.4)' : 'rgba(155, 81, 224, 0.4)'
        });
    }

    animateBgParticles();
}

function resizeBgCanvas() {
    bgCanvas.width = window.innerWidth;
    bgCanvas.height = window.innerHeight;
}

function animateBgParticles() {
    bgCtx.clearRect(0, 0, bgCanvas.width, bgCanvas.height);
    
    // Update and draw particles
    particles.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;

        // Wrap around walls
        if (p.x < 0) p.x = bgCanvas.width;
        if (p.x > bgCanvas.width) p.x = 0;
        if (p.y < 0) p.y = bgCanvas.height;
        if (p.y > bgCanvas.height) p.y = 0;

        bgCtx.beginPath();
        bgCtx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        bgCtx.fillStyle = p.color;
        bgCtx.fill();
    });

    // Draw connecting lines
    bgCtx.lineWidth = 0.5;
    for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
            const p1 = particles[i];
            const p2 = particles[j];
            const dx = p1.x - p2.x;
            const dy = p1.y - p2.y;
            const dist = Math.sqrt(dx * dx + dy * dy);

            if (dist < 150) {
                const alpha = (1 - dist / 150) * 0.12;
                bgCtx.strokeStyle = `rgba(255, 255, 255, ${alpha})`;
                bgCtx.beginPath();
                bgCtx.moveTo(p1.x, p1.y);
                bgCtx.lineTo(p2.x, p2.y);
                bgCtx.stroke();
            }
        }
    }

    bgAnimationId = requestAnimationFrame(animateBgParticles);
}


// ==========================================
// 3. SECTION 2: DIMENSIONALITY REDUCTION
// ==========================================
let mnistCanvas, mnistCtx, mnistAnimationId;
let mnistPhase = 0; // 0: Grid, 1: Flattening, 2: Compressing, 3: Latent Point
let mnistTimer = 0;

// Grid representation of a handwritten "3" (14x14)
const digitGrid = [
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,1,1,1,1,1,1,0,0,0,0,0],
    [0,0,1,1,0,0,0,0,1,1,0,0,0,0],
    [0,0,0,0,0,0,0,0,1,1,0,0,0,0],
    [0,0,0,0,0,0,0,1,1,0,0,0,0,0],
    [0,0,0,0,0,1,1,1,0,0,0,0,0,0],
    [0,0,0,0,0,0,1,1,1,1,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,1,1,0,0,0],
    [0,0,0,0,0,0,0,0,0,1,1,0,0,0],
    [0,0,1,1,0,0,0,0,1,1,0,0,0,0],
    [0,0,0,1,1,1,1,1,1,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0]
];

// Flat list of pixels with coordinates
const pixelsList = [];
digitGrid.forEach((row, r) => {
    row.forEach((val, c) => {
        pixelsList.push({
            r: r,
            c: c,
            val: val,
            // Original grid placement
            gridX: 135 + c * 13,
            gridY: 135 + r * 13,
            // Current animating position
            x: 0,
            y: 0,
            alpha: val > 0 ? 0.9 : 0.05
        });
    });
});

function startMNISTAnimation() {
    mnistCanvas = document.getElementById('pixels-canvas');
    if (!mnistCanvas) return;
    mnistCtx = mnistCanvas.getContext('2d');
    mnistPhase = 0;
    mnistTimer = 0;
    
    // Reset positions
    pixelsList.forEach(p => {
        p.x = p.gridX;
        p.y = p.gridY;
    });

    animateMNIST();
}

function stopMNISTAnimation() {
    if (mnistAnimationId) {
        cancelAnimationFrame(mnistAnimationId);
    }
}

function animateMNIST() {
    mnistCtx.clearRect(0, 0, mnistCanvas.width, mnistCanvas.height);
    mnistTimer++;

    // Draw Title for current visual phase
    mnistCtx.font = '12px Outfit';
    mnistCtx.fillStyle = 'rgba(255, 255, 255, 0.4)';
    mnistCtx.textAlign = 'center';
    let phaseText = '';
    if (mnistPhase === 0) phaseText = 'Raw 28 x 28 Grid (784 Pixels)';
    else if (mnistPhase === 1) phaseText = 'Flattening into 1D Vector';
    else if (mnistPhase === 2) phaseText = 'Dense Feature Projection';
    else if (mnistPhase === 3) phaseText = '2D Latent Representation Bottleneck';
    mnistCtx.fillText(phaseText, mnistCanvas.width / 2, 25);

    // Grid coordinates
    const gridLeft = 135;
    const gridTop = 135;
    const cellSize = 13;
    const cols = 14;

    // Trigger state changes
    if (mnistPhase === 0 && mnistTimer > 90) {
        mnistPhase = 1;
        mnistTimer = 0;
    } else if (mnistPhase === 1 && mnistTimer > 120) {
        mnistPhase = 2;
        mnistTimer = 0;
    } else if (mnistPhase === 2 && mnistTimer > 120) {
        mnistPhase = 3;
        mnistTimer = 0;
    } else if (mnistPhase === 3 && mnistTimer > 150) {
        // Reset loop
        mnistPhase = 0;
        mnistTimer = 0;
        pixelsList.forEach(p => {
            p.x = p.gridX;
            p.y = p.gridY;
        });
    }

    // Handle animations based on phase
    if (mnistPhase === 0) {
        // Just draw the 14x14 grid
        pixelsList.forEach(p => {
            mnistCtx.beginPath();
            mnistCtx.rect(p.gridX, p.gridY, cellSize - 1, cellSize - 1);
            mnistCtx.fillStyle = p.val > 0 ? `rgba(0, 242, 254, ${p.alpha})` : 'rgba(255, 255, 255, 0.03)';
            if (p.val > 0) {
                mnistCtx.shadowBlur = 4;
                mnistCtx.shadowColor = 'rgba(0, 242, 254, 0.5)';
            } else {
                mnistCtx.shadowBlur = 0;
            }
            mnistCtx.fill();
        });
        mnistCtx.shadowBlur = 0;
    } 
    else if (mnistPhase === 1) {
        // Flatten grid into vertical array
        const t = Math.min(1, mnistTimer / 90);
        const easeT = t * t * (3 - 2 * t); // Smoothstep

        // We want the 196 pixels to line up vertically on the left
        const vectorLeft = 50;
        const vectorTop = 50;
        const cellSpacing = 1.8;

        pixelsList.forEach((p, idx) => {
            const destX = vectorLeft;
            const destY = vectorTop + idx * cellSpacing;

            p.x = p.gridX + (destX - p.gridX) * easeT;
            p.y = p.gridY + (destY - p.gridY) * easeT;

            mnistCtx.beginPath();
            mnistCtx.rect(p.x, p.y, cellSize - 2, cellSpacing);
            mnistCtx.fillStyle = p.val > 0 ? `rgba(0, 242, 254, ${p.alpha})` : 'rgba(255, 255, 255, 0.05)';
            mnistCtx.fill();
        });
    }
    else if (mnistPhase === 2) {
        // Draw flattened vector on left
        const vectorLeft = 50;
        const vectorTop = 50;
        const cellSpacing = 1.8;
        
        pixelsList.forEach((p, idx) => {
            p.x = vectorLeft;
            p.y = vectorTop + idx * cellSpacing;

            mnistCtx.beginPath();
            mnistCtx.rect(p.x, p.y, cellSize - 2, cellSpacing);
            mnistCtx.fillStyle = p.val > 0 ? `rgba(0, 242, 254, ${p.alpha})` : 'rgba(255, 255, 255, 0.03)';
            mnistCtx.fill();
        });

        // Draw dense layer compression lines and intermediate nodes
        const layerX = [180, 280, 360];
        const layerCounts = [12, 8, 5];
        const layerYOffsets = [80, 110, 140];
        const layerGaps = [24, 28, 32];
        const layerColors = ['var(--accent-blue)', 'var(--accent-purple)', 'var(--accent-pink)'];

        // Draw connecting feedforward lines (schematic)
        const lineT = Math.min(1, mnistTimer / 50);
        
        // Draw layer nodes
        layerX.forEach((lx, layerIdx) => {
            const count = layerCounts[layerIdx];
            const startY = layerYOffsets[layerIdx];
            const gap = layerGaps[layerIdx];
            const col = layerColors[layerIdx];

            for (let i = 0; i < count; i++) {
                const ny = startY + i * gap;
                
                // Glow
                mnistCtx.beginPath();
                mnistCtx.arc(lx, ny, 6, 0, Math.PI * 2);
                mnistCtx.fillStyle = `rgba(255, 255, 255, 0.03)`;
                mnistCtx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
                if (mnistTimer > 30) {
                    mnistCtx.fillStyle = col.replace(')', ', 0.15)');
                    mnistCtx.strokeStyle = col;
                    mnistCtx.shadowBlur = 6;
                    mnistCtx.shadowColor = col;
                }
                mnistCtx.lineWidth = 1;
                mnistCtx.fill();
                mnistCtx.stroke();
                mnistCtx.shadowBlur = 0;
            }
        });

        // Draw traveling signals
        if (lineT > 0) {
            mnistCtx.strokeStyle = 'rgba(0, 242, 254, 0.3)';
            mnistCtx.lineWidth = 1;
            // From vector to Layer 1
            const activePixels = pixelsList.filter((p, i) => p.val > 0 && i % 4 === 0);
            activePixels.forEach(p => {
                const targetNodeY = layerYOffsets[0] + Math.floor(Math.random() * layerCounts[0]) * layerGaps[0];
                const cx = p.x + (layerX[0] - p.x) * lineT;
                const cy = p.y + (targetNodeY - p.y) * lineT;
                
                mnistCtx.beginPath();
                mnistCtx.arc(cx, cy, 2, 0, Math.PI * 2);
                mnistCtx.fillStyle = 'var(--accent-blue)';
                mnistCtx.fill();
            });
        }
    }
    else if (mnistPhase === 3) {
        // Compression down to 2 final nodes (Latent coordinates)
        const nodeX = 390;
        const nodeY1 = 180;
        const nodeY2 = 250;

        // Draw input representation (extremely small scale)
        mnistCtx.fillStyle = 'rgba(255,255,255,0.05)';
        mnistCtx.fillText('...', 100, 215);

        // Draw lines squeezing into 2 nodes
        mnistCtx.beginPath();
        mnistCtx.moveTo(180, 80);
        mnistCtx.lineTo(nodeX, nodeY1);
        mnistCtx.lineTo(180, 360);
        mnistCtx.strokeStyle = 'rgba(155, 81, 224, 0.15)';
        mnistCtx.lineWidth = 1.5;
        mnistCtx.stroke();

        mnistCtx.beginPath();
        mnistCtx.moveTo(180, 80);
        mnistCtx.lineTo(nodeX, nodeY2);
        mnistCtx.lineTo(180, 360);
        mnistCtx.stroke();

        // Animate nodes pulsing
        const pulse = 1 + Math.sin(mnistTimer * 0.08) * 0.1;
        
        // Node 1
        mnistCtx.beginPath();
        mnistCtx.arc(nodeX, nodeY1, 14 * pulse, 0, Math.PI * 2);
        mnistCtx.fillStyle = 'rgba(155, 81, 224, 0.2)';
        mnistCtx.strokeStyle = 'var(--accent-purple)';
        mnistCtx.shadowBlur = 15;
        mnistCtx.shadowColor = 'var(--accent-purple)';
        mnistCtx.lineWidth = 2.5;
        mnistCtx.fill();
        mnistCtx.stroke();
        
        // Node 2
        mnistCtx.beginPath();
        mnistCtx.arc(nodeX, nodeY2, 14 * pulse, 0, Math.PI * 2);
        mnistCtx.fillStyle = 'rgba(155, 81, 224, 0.2)';
        mnistCtx.stroke();
        
        mnistCtx.shadowBlur = 0;

        // Node coordinate labels
        mnistCtx.font = 'bold 11px JetBrains Mono';
        mnistCtx.fillStyle = '#fff';
        mnistCtx.fillText('z₁ = 1.8', nodeX + 45, nodeY1 + 4);
        mnistCtx.fillText('z₂ = 3.3', nodeX + 45, nodeY2 + 4);
    }

    mnistAnimationId = requestAnimationFrame(animateMNIST);
}


// ==========================================
// 4. SECTION 3: AUTOENCODER GRID POPULATION
// ==========================================
function initializeAutoencoderGrid() {
    const inputGrid = document.querySelector('.ae-digit-grid');
    const outputGrid = document.querySelector('.reconstructed-grid');
    if (!inputGrid || !outputGrid) return;
    
    inputGrid.innerHTML = '';
    outputGrid.innerHTML = '';

    // Simplified 14x14 grid pixel array for a clean visual
    const digitPattern = [
        0,0,0,0,0,0,0,0,0,0,0,0,0,0,
        0,0,0,1,1,1,1,1,1,0,0,0,0,0,
        0,0,1,1,1,0,0,0,1,1,0,0,0,0,
        0,0,0,0,0,0,0,0,1,1,0,0,0,0,
        0,0,0,0,0,0,0,1,1,0,0,0,0,0,
        0,0,0,0,0,1,1,1,0,0,0,0,0,0,
        0,0,0,0,0,0,1,1,1,1,0,0,0,0,
        0,0,0,0,0,0,0,0,0,1,1,0,0,0,
        0,0,0,0,0,0,0,0,0,1,1,0,0,0,
        0,0,1,1,0,0,0,0,1,1,0,0,0,0,
        0,0,0,1,1,1,1,1,1,0,0,0,0,0,
        0,0,0,0,0,0,0,0,0,0,0,0,0,0,
        0,0,0,0,0,0,0,0,0,0,0,0,0,0,
        0,0,0,0,0,0,0,0,0,0,0,0,0,0
    ];

    // Populate Input (Sharp blue pixels)
    digitPattern.forEach(val => {
        const cell = document.createElement('div');
        if (val > 0) {
            cell.style.backgroundColor = 'var(--accent-blue)';
            cell.style.boxShadow = '0 0 4px var(--accent-blue)';
        }
        inputGrid.appendChild(cell);
    });

    // Populate Reconstructed Output (Slightly blurry, noisier pink pixels to show reconstruction)
    digitPattern.forEach((val, idx) => {
        const cell = document.createElement('div');
        if (val > 0) {
            // A bit blurry/varying opacities
            const opacity = 0.65 + Math.random() * 0.35;
            cell.style.backgroundColor = `rgba(255, 8, 68, ${opacity})`;
            cell.style.boxShadow = `0 0 3px rgba(255, 8, 68, ${opacity})`;
        } else {
            // Add a tiny bit of background noise (reconstruction artifact)
            if (Math.random() > 0.94) {
                cell.style.backgroundColor = 'rgba(255, 8, 68, 0.1)';
            }
        }
        outputGrid.appendChild(cell);
    });

    // Setup interactive tooltip logic
    const tooltipText = document.getElementById('tooltip-text');
    const aeBlocks = document.querySelectorAll('.ae-block');
    
    aeBlocks.forEach(block => {
        block.addEventListener('mouseenter', () => {
            const text = block.getAttribute('data-tooltip');
            tooltipText.innerHTML = `<strong>${block.querySelector('.ae-block-header').innerText}</strong>: ${text}`;
            gsap.to(block, { scale: 1.04, duration: 0.2 });
        });
        
        block.addEventListener('mouseleave', () => {
            tooltipText.innerText = "Hover over any block in the architecture pipeline to understand its role.";
            gsap.to(block, { scale: 1.0, duration: 0.2 });
        });
    });
}


// ==========================================
// 5. SECTION 4 & 5: WORKED MATH WALKTHROUGH
// ==========================================
class MathSimulation {
    constructor() {
        this.states = {
            encoder: {
                step: 0,
                maxSteps: 9,
                isPlaying: false,
                timer: null,
                speed: 1250, // ms between steps
                calculationText: "Click Play to begin the mathematical walkthrough."
            },
            decoder: {
                step: 0,
                maxSteps: 4,
                isPlaying: false,
                timer: null,
                speed: 1250,
                calculationText: "Click Play to begin the mathematical walkthrough."
            }
        };

        this.setupEquationHovers();
    }

    setupEquationHovers() {
        // Hover details for Encoder Formula
        const encoderTerms = {
            'z': '<strong>z (Latent Vector)</strong>: The compressed 2D coordinate representation containing key semantic features. Here, \(z = [1.8, 3.3]^T\).',
            'W': '<strong>W (Weight Matrix)</strong>: Projection matrix mapping 3D input to 2D bottleneck features. Weights are optimized during training.',
            'x': '<strong>x (Input Vector)</strong>: High-dimensional raw input values. Here, a 3D vector \(x = [2, 3, 1]^T\).',
            'b': '<strong>b (Bias Vector)</strong>: Shifts the activation output for each neuron in the bottleneck layer.'
        };

        document.querySelectorAll('#slide-4 .eq-term').forEach(el => {
            el.addEventListener('mouseenter', () => {
                const term = el.getAttribute('data-term');
                document.getElementById('equation-desc-box').innerHTML = encoderTerms[term] || '';
                renderMathInElement(document.getElementById('equation-desc-box'));
                el.classList.add('active');
            });
            el.addEventListener('mouseleave', () => {
                document.getElementById('equation-desc-box').innerText = 'Hover over any term in the equation to see its role.';
                el.classList.remove('active');
            });
        });

        // Hover details for Decoder Formula
        const decoderTerms = {
            'x_hat': '<strong>x̂ (Reconstructed Input)</strong>: The 3D output vector generated by decoding the 2D latent representation. Goal: \(x̂ \approx x\).',
            'W_d': '<strong>W_d (Weight Matrix)</strong>: Map matrix scaling the 2D bottleneck representations back up to 3D reconstruction coordinates.',
            'z_dec': '<strong>z (Latent Vector)</strong>: The 2D compressed coordinates derived from the input vector.',
            'b_d': '<strong>b_d (Bias Vector)</strong>: Shifts output reconstruction dimensions. In this math example, biases are 0.'
        };

        document.querySelectorAll('#slide-5 .eq-term').forEach(el => {
            el.addEventListener('mouseenter', () => {
                const term = el.getAttribute('data-term');
                document.getElementById('decoder-equation-desc-box').innerHTML = decoderTerms[term] || '';
                renderMathInElement(document.getElementById('decoder-equation-desc-box'));
                el.classList.add('active');
            });
            el.addEventListener('mouseleave', () => {
                document.getElementById('decoder-equation-desc-box').innerText = 'Hover over any term to inspect the mathematical components.';
                el.classList.remove('active');
            });
        });
    }

    next(mode) {
        const state = this.states[mode];
        if (state.step < state.maxSteps) {
            state.step++;
            this.render(mode);
        } else {
            this.pause(mode);
        }
    }

    prev(mode) {
        const state = this.states[mode];
        if (state.step > 0) {
            state.step--;
            this.render(mode);
        }
    }

    reset(mode) {
        this.pause(mode);
        this.states[mode].step = 0;
        this.render(mode);
    }

    togglePlay(mode) {
        const state = this.states[mode];
        const btn = document.getElementById(`${mode}-btn-play`);
        const label = document.getElementById(`${mode}-play-icon`);

        if (state.isPlaying) {
            this.pause(mode);
        } else {
            state.isPlaying = true;
            label.innerText = "Pause";
            btn.classList.remove('btn-primary');
            btn.classList.add('btn-secondary');
            
            // Loop steps
            if (state.step >= state.maxSteps) state.step = 0;
            this.render(mode);
            
            state.timer = setInterval(() => {
                if (state.step < state.maxSteps) {
                    this.next(mode);
                } else {
                    this.pause(mode);
                }
            }, state.speed);
        }
    }

    pause(mode) {
        const state = this.states[mode];
        state.isPlaying = false;
        const btn = document.getElementById(`${mode}-btn-play`);
        const label = document.getElementById(`${mode}-play-icon`);
        
        if (label) label.innerText = "Play";
        if (btn) {
            btn.classList.add('btn-primary');
            btn.classList.remove('btn-secondary');
        }

        if (state.timer) {
            clearInterval(state.timer);
            state.timer = null;
        }
    }

    updateSpeed(mode, val) {
        this.states[mode].speed = parseInt(val);
        if (this.states[mode].isPlaying) {
            this.pause(mode);
            this.togglePlay(mode);
        }
    }

    render(mode) {
        const step = this.states[mode].step;
        const textEl = document.getElementById(`${mode}-calculation-text`);

        // Clear highlights
        document.querySelectorAll(`#${mode}-matrix-W .matrix-cell`).forEach(el => el.className = 'matrix-cell');
        document.querySelectorAll(`#${mode}-vector-x .matrix-cell`).forEach(el => el.className = 'matrix-cell');
        document.querySelectorAll(`#${mode}-vector-z .matrix-cell`).forEach(el => el.className = 'matrix-cell');
        document.querySelectorAll(`#${mode}-vector-b .matrix-cell`).forEach(el => el.className = 'matrix-cell');

        if (mode === 'encoder') {
            const z0El = document.getElementById('e-z-0');
            const z1El = document.getElementById('e-z-1');

            switch (step) {
                case 0:
                    z0El.innerText = '?';
                    z1El.innerText = '?';
                    textEl.innerText = "Ready. We will compute the 2D Latent Vector z = Wx + b element-by-element.";
                    break;
                case 1:
                    document.getElementById('e-w-0-0').classList.add('highlight');
                    document.getElementById('e-x-0').classList.add('highlight-target');
                    z0El.innerText = '?';
                    z1El.innerText = '?';
                    textEl.innerHTML = "Row 1, Product 1: Multiply weight <strong>0.5</strong> by input <strong>2</strong>.<br>\\[0.5 \\times 2 = 1.0\\]";
                    break;
                case 2:
                    document.getElementById('e-w-0-1').classList.add('highlight');
                    document.getElementById('e-x-1').classList.add('highlight-target');
                    textEl.innerHTML = "Row 1, Product 2: Multiply weight <strong>0.2</strong> by input <strong>3</strong>, add to sum.<br>\\[1.0 + (0.2 \\times 3) = 1.0 + 0.6 = 1.6\\]";
                    break;
                case 3:
                    document.getElementById('e-w-0-2').classList.add('highlight');
                    document.getElementById('e-x-2').classList.add('highlight-target');
                    textEl.innerHTML = "Row 1, Product 3: Multiply weight <strong>0.1</strong> by input <strong>1</strong>, add to sum.<br>\\[1.6 + (0.1 \\times 1) = 1.6 + 0.1 = 1.7\\]";
                    break;
                case 4:
                    document.getElementById('e-b-0').classList.add('highlight-bias');
                    z0El.innerText = '1.8';
                    z0El.classList.add('highlight-bias');
                    textEl.innerHTML = "Row 1, Bias: Add first bias dimension <strong>0.1</strong> to get first latent coordinate.<br>\\[1.7 + 0.1 = 1.8\\]";
                    break;
                case 5:
                    document.getElementById('e-w-1-0').classList.add('highlight');
                    document.getElementById('e-x-0').classList.add('highlight-target');
                    z1El.innerText = '?';
                    textEl.innerHTML = "Row 2, Product 1: Multiply weight <strong>0.3</strong> by input <strong>2</strong>.<br>\\[0.3 \\times 2 = 0.6\\]";
                    break;
                case 6:
                    document.getElementById('e-w-1-1').classList.add('highlight');
                    document.getElementById('e-x-1').classList.add('highlight-target');
                    textEl.innerHTML = "Row 2, Product 2: Multiply weight <strong>0.7</strong> by input <strong>3</strong>, add to sum.<br>\\[0.6 + (0.7 \\times 3) = 0.6 + 2.1 = 2.7\\]";
                    break;
                case 7:
                    document.getElementById('e-w-1-2').classList.add('highlight');
                    document.getElementById('e-x-2').classList.add('highlight-target');
                    textEl.innerHTML = "Row 2, Product 3: Multiply weight <strong>0.4</strong> by input <strong>1</strong>, add to sum.<br>\\[2.7 + (0.4 \\times 1) = 2.7 + 0.4 = 3.1\\]";
                    break;
                case 8:
                    document.getElementById('e-b-1').classList.add('highlight-bias');
                    z1El.innerText = '3.3';
                    z1El.classList.add('highlight-bias');
                    textEl.innerHTML = "Row 2, Bias: Add second bias dimension <strong>0.2</strong> to get second latent coordinate.<br>\\[3.1 + 0.2 = 3.3\\]";
                    break;
                case 9:
                    z0El.innerText = '1.8';
                    z1El.innerText = '3.3';
                    textEl.innerHTML = "Complete! Input vector <strong>[2, 3, 1]^T</strong> has been projected into 2D Latent Vector <strong>z = [1.8, 3.3]^T</strong>.";
                    break;
            }
        } 
        else if (mode === 'decoder') {
            const x0El = document.getElementById('d-x-0');
            const x1El = document.getElementById('d-x-1');
            const x2El = document.getElementById('d-x-2');

            switch (step) {
                case 0:
                    x0El.innerText = '?';
                    x1El.innerText = '?';
                    x2El.innerText = '?';
                    textEl.innerText = "Ready. We will reconstruct the 3D features x̂ = W_d * z (biases = 0 in this sample).";
                    break;
                case 1:
                    document.getElementById('d-w-0-0').classList.add('highlight');
                    document.getElementById('d-w-0-1').classList.add('highlight');
                    document.getElementById('d-z-0').classList.add('highlight-target');
                    document.getElementById('d-z-1').classList.add('highlight-target');
                    x0El.innerText = '1.74';
                    x0El.classList.add('highlight');
                    x1El.innerText = '?';
                    x2El.innerText = '?';
                    textEl.innerHTML = "Compute reconstructed Dim 1:<br>\\[0.6 \\times 1.8 + 0.2 \\times 3.3 = 1.08 + 0.66 = 1.74\\]";
                    break;
                case 2:
                    document.getElementById('d-w-1-0').classList.add('highlight');
                    document.getElementById('d-w-1-1').classList.add('highlight');
                    document.getElementById('d-z-0').classList.add('highlight-target');
                    document.getElementById('d-z-1').classList.add('highlight-target');
                    x1El.innerText = '3.18';
                    x1El.classList.add('highlight');
                    x2El.innerText = '?';
                    textEl.innerHTML = "Compute reconstructed Dim 2:<br>\\[0.3 \\times 1.8 + 0.8 \\times 3.3 = 0.54 + 2.64 = 3.18\\]";
                    break;
                case 3:
                    document.getElementById('d-w-2-0').classList.add('highlight');
                    document.getElementById('d-w-2-1').classList.add('highlight');
                    document.getElementById('d-z-0').classList.add('highlight-target');
                    document.getElementById('d-z-1').classList.add('highlight-target');
                    x2El.innerText = '1.23';
                    x2El.classList.add('highlight');
                    textEl.innerHTML = "Compute reconstructed Dim 3:<br>\\[0.5 \\times 1.8 + 0.1 \\times 3.3 = 0.90 + 0.33 = 1.23\\]";
                    break;
                case 4:
                    x0El.innerText = '1.74';
                    x1El.innerText = '3.18';
                    x2El.innerText = '1.23';
                    textEl.innerHTML = "Reconstruction complete! Reconstructed output is <strong>[1.74, 3.18, 1.23]^T</strong>, very similar to original input <strong>[2, 3, 1]^T</strong>.";
                    break;
            }
        }

        // Render equations using KaTeX
        if (typeof renderMathInElement === 'function') {
            renderMathInElement(textEl);
        }
    }
}

// Global math simulation instance
const mathSim = new MathSimulation();


// ==========================================
// 6. SECTION 6: LOSS CALCULATION
// ==========================================
function resetLossCalculation() {
    document.querySelectorAll('.loss-step-row').forEach(row => {
        row.classList.remove('active');
    });
}

function animateLossCalculation() {
    resetLossCalculation();
    
    // Animate row evaluations sequentially
    const tl = gsap.timeline();
    tl.to('#loss-row-0', {
        className: "loss-step-row active",
        duration: 0.5
    })
    .to('#loss-row-1', {
        className: "loss-step-row active",
        duration: 0.5,
        delay: 0.4
    })
    .to('#loss-row-2', {
        className: "loss-step-row active",
        duration: 0.5,
        delay: 0.4
    })
    .to('#loss-row-total', {
        className: "loss-step-row total-row active",
        duration: 0.8,
        delay: 0.6
    });

    // Pulse the final loss value
    tl.to('.highlight-val', {
        scale: 1.2,
        duration: 0.3,
        yoyo: true,
        repeat: 1
    });
}


// ==========================================
// 7. SECTION 7: INTERACTIVE LATENT SPACE
// ==========================================
let latentGraphCanvas, latentGraphCtx;
let generatorCanvas, generatorCtx;
let isDraggingLatentPoint = false;

// Latent coordinate values
let currentZ1 = -0.50;
let currentZ2 = 0.50;

// Cluster points dataset (for display background)
const datasetPoints = [];
const clusterCenters = {
    cat: { x: -1.2, y: 1.2, color: '#00f2fe' },
    dog: { x: 1.2, y: 1.2, color: '#00ff87' },
    car: { x: 0, y: -1.2, color: '#ff0844' }
};

// Generate background scatter points near centers
function generateScatterPoints() {
    if (datasetPoints.length > 0) return; // Only generate once

    Object.keys(clusterCenters).forEach(key => {
        const center = clusterCenters[key];
        for (let i = 0; i < 20; i++) {
            // Box-Muller transform for normal distribution scatter
            const u1 = Math.random() || 0.0001;
            const u2 = Math.random() || 0.0001;
            const randStdX = Math.sqrt(-2.0 * Math.log(u1)) * Math.cos(2.0 * Math.PI * u2) * 0.28;
            const randStdY = Math.sqrt(-2.0 * Math.log(u1)) * Math.sin(2.0 * Math.PI * u2) * 0.28;

            datasetPoints.push({
                x: center.x + randStdX,
                y: center.y + randStdY,
                color: center.color
            });
        }
    });
}

function initializeLatentSpaceGraph() {
    latentGraphCanvas = document.getElementById('latent-graph-canvas');
    generatorCanvas = document.getElementById('generator-canvas');
    if (!latentGraphCanvas || !generatorCanvas) return;

    latentGraphCtx = latentGraphCanvas.getContext('2d');
    generatorCtx = generatorCanvas.getContext('2d');

    generateScatterPoints();
    drawLatentGraph();
    drawMorphedShape();

    // Mouse drag handlers
    latentGraphCanvas.addEventListener('mousedown', handleLatentMouseDown);
    window.addEventListener('mousemove', handleLatentMouseMove);
    window.addEventListener('mouseup', handleLatentMouseUp);

    // Touch support
    latentGraphCanvas.addEventListener('touchstart', handleLatentTouchStart, { passive: false });
    window.addEventListener('touchmove', handleLatentTouchMove, { passive: false });
    window.addEventListener('touchend', handleLatentTouchEnd);
}

function cleanupLatentGraphListeners() {
    isDraggingLatentPoint = false;
    window.removeEventListener('mousemove', handleLatentMouseMove);
    window.removeEventListener('mouseup', handleLatentMouseUp);
    window.removeEventListener('touchmove', handleLatentTouchMove);
    window.removeEventListener('touchend', handleLatentTouchEnd);
}

// Convert math coordinates to canvas pixels
function mathToCanvasCoords(mx, my) {
    const cx = latentGraphCanvas.width / 2;
    const cy = latentGraphCanvas.height / 2;
    const scale = 50; // 50 pixels per unit

    // Canvas Y axis is downwards, math Y is upwards
    return {
        x: cx + mx * scale,
        y: cy - my * scale
    };
}

// Convert canvas pixels to math coordinates
function canvasToMathCoords(cx, cy) {
    const centerX = latentGraphCanvas.width / 2;
    const centerY = latentGraphCanvas.height / 2;
    const scale = 50;

    return {
        x: (cx - centerX) / scale,
        y: (centerY - cy) / scale
    };
}

function drawLatentGraph() {
    latentGraphCtx.clearRect(0, 0, latentGraphCanvas.width, latentGraphCanvas.height);

    const w = latentGraphCanvas.width;
    const h = latentGraphCanvas.height;
    const cx = w / 2;
    const cy = h / 2;

    // Draw grid lines
    latentGraphCtx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
    latentGraphCtx.lineWidth = 1;
    for (let x = -3; x <= 3; x += 1) {
        if (x === 0) continue;
        const pt = mathToCanvasCoords(x, 0);
        latentGraphCtx.beginPath();
        latentGraphCtx.moveTo(pt.x, 0);
        latentGraphCtx.lineTo(pt.x, h);
        latentGraphCtx.stroke();
    }
    for (let y = -3; y <= 3; y += 1) {
        if (y === 0) continue;
        const pt = mathToCanvasCoords(0, y);
        latentGraphCtx.beginPath();
        latentGraphCtx.moveTo(0, pt.y);
        latentGraphCtx.lineTo(w, pt.y);
        latentGraphCtx.stroke();
    }

    // Draw Axis lines
    latentGraphCtx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
    latentGraphCtx.lineWidth = 1.5;
    
    // X Axis
    latentGraphCtx.beginPath();
    latentGraphCtx.moveTo(0, cy);
    latentGraphCtx.lineTo(w, cy);
    latentGraphCtx.stroke();
    
    // Y Axis
    latentGraphCtx.beginPath();
    latentGraphCtx.moveTo(cx, 0);
    latentGraphCtx.lineTo(cx, h);
    latentGraphCtx.stroke();

    // Axis Labels
    latentGraphCtx.font = '10px JetBrains Mono';
    latentGraphCtx.fillStyle = 'rgba(255, 255, 255, 0.4)';
    latentGraphCtx.textAlign = 'right';
    latentGraphCtx.fillText('z₁ (Latent Dim 1)', w - 10, cy - 8);
    
    latentGraphCtx.textAlign = 'left';
    latentGraphCtx.fillText('z₂ (Latent Dim 2)', cx + 10, 15);

    // Draw Scatter points
    datasetPoints.forEach(pt => {
        const cpt = mathToCanvasCoords(pt.x, pt.y);
        latentGraphCtx.beginPath();
        latentGraphCtx.arc(cpt.x, cpt.y, 3.5, 0, Math.PI * 2);
        latentGraphCtx.fillStyle = pt.color;
        latentGraphCtx.globalAlpha = 0.22;
        latentGraphCtx.fill();
        latentGraphCtx.globalAlpha = 1.0;
    });

    // Draw Cluster Centers
    Object.keys(clusterCenters).forEach(key => {
        const center = clusterCenters[key];
        const cpt = mathToCanvasCoords(center.x, center.y);

        // Core dot
        latentGraphCtx.beginPath();
        latentGraphCtx.arc(cpt.x, cpt.y, 6, 0, Math.PI * 2);
        latentGraphCtx.fillStyle = center.color;
        latentGraphCtx.shadowBlur = 10;
        latentGraphCtx.shadowColor = center.color;
        latentGraphCtx.fill();
        latentGraphCtx.shadowBlur = 0;

        // Label
        latentGraphCtx.font = 'bold 11px Outfit';
        latentGraphCtx.fillStyle = '#fff';
        latentGraphCtx.textAlign = 'center';
        latentGraphCtx.fillText(key.toUpperCase(), cpt.x, cpt.y - 12);
    });

    // Draw Crosshair (Current Selection)
    const cpt = mathToCanvasCoords(currentZ1, currentZ2);
    
    // Outer pulsing ring
    latentGraphCtx.beginPath();
    latentGraphCtx.arc(cpt.x, cpt.y, 14, 0, Math.PI * 2);
    latentGraphCtx.strokeStyle = 'var(--accent-purple)';
    latentGraphCtx.lineWidth = 1.5;
    latentGraphCtx.stroke();
    
    // Core crosshair dot
    latentGraphCtx.beginPath();
    latentGraphCtx.arc(cpt.x, cpt.y, 4, 0, Math.PI * 2);
    latentGraphCtx.fillStyle = '#fff';
    latentGraphCtx.shadowBlur = 8;
    latentGraphCtx.shadowColor = '#fff';
    latentGraphCtx.fill();
    latentGraphCtx.shadowBlur = 0;
}

// Draggable mouse operations
function handleLatentMouseDown(e) {
    const rect = latentGraphCanvas.getBoundingClientRect();
    const scaleX = latentGraphCanvas.width / rect.width;
    const scaleY = latentGraphCanvas.height / rect.height;
    
    const mouseX = (e.clientX - rect.left) * scaleX;
    const mouseY = (e.clientY - rect.top) * scaleY;
    
    // Snap pointer to click location and start drag
    isDraggingLatentPoint = true;
    updateLatentPointFromScreen(e.clientX, e.clientY);
}

function handleLatentMouseMove(e) {
    if (!isDraggingLatentPoint) return;
    updateLatentPointFromScreen(e.clientX, e.clientY);
}

function handleLatentMouseUp() {
    isDraggingLatentPoint = false;
}

// Touch support helpers
function handleLatentTouchStart(e) {
    if (e.touches.length === 1) {
        e.preventDefault();
        isDraggingLatentPoint = true;
        updateLatentPointFromScreen(e.touches[0].clientX, e.touches[0].clientY);
    }
}

function handleLatentTouchMove(e) {
    if (!isDraggingLatentPoint) return;
    e.preventDefault();
    updateLatentPointFromScreen(e.touches[0].clientX, e.touches[0].clientY);
}

function handleLatentTouchEnd() {
    isDraggingLatentPoint = false;
}

function updateLatentPointFromScreen(screenX, screenY) {
    const rect = latentGraphCanvas.getBoundingClientRect();
    const scaleX = latentGraphCanvas.width / rect.width;
    const scaleY = latentGraphCanvas.height / rect.height;

    let cx = (screenX - rect.left) * scaleX;
    let cy = (screenY - rect.top) * scaleY;

    // Bound to internal canvas coordinates
    cx = Math.max(0, Math.min(latentGraphCanvas.width, cx));
    cy = Math.max(0, Math.min(latentGraphCanvas.height, cy));

    const coords = canvasToMathCoords(cx, cy);
    currentZ1 = Math.max(-3.0, Math.min(3.0, coords.x));
    currentZ2 = Math.max(-3.0, Math.min(3.0, coords.y));

    // Update coordinate labels
    document.getElementById('coord-z1').innerText = currentZ1.toFixed(2);
    document.getElementById('coord-z2').innerText = currentZ2.toFixed(2);

    // Redraw
    drawLatentGraph();
    drawMorphedShape();
}

/**
 * Draws the morphed generative representation based on coordinates
 */
function drawMorphedShape() {
    if (!generatorCtx) return;
    
    const w = generatorCanvas.width;
    const h = generatorCanvas.height;
    const cx = w / 2;
    const cy = h / 2;

    generatorCtx.clearRect(0, 0, w, h);

    // 1. Calculate weights to clusters using RBF (Radial Basis Function)
    const distCat = Math.sqrt((currentZ1 - clusterCenters.cat.x)**2 + (currentZ2 - clusterCenters.cat.y)**2);
    const distDog = Math.sqrt((currentZ1 - clusterCenters.dog.x)**2 + (currentZ2 - clusterCenters.dog.y)**2);
    const distCar = Math.sqrt((currentZ1 - clusterCenters.car.x)**2 + (currentZ2 - clusterCenters.car.y)**2);

    // Softmax-like normalized RBF kernel
    const sigma = 1.35; // Controls morph blend sharpness
    const aCat = Math.exp(-(distCat**2) / (2 * sigma**2));
    const aDog = Math.exp(-(distDog**2) / (2 * sigma**2));
    const aCar = Math.exp(-(distCar**2) / (2 * sigma**2));
    const sumA = aCat + aDog + aCar;

    const wCat = aCat / sumA;
    const wDog = aDog / sumA;
    const wCar = aCar / sumA;

    // 2. Interpolate features based on weights
    const isAnimal = wCat + wDog; // 1 for pure animal, 0 for pure car
    
    const bodyWidth = isAnimal * 105 + wCar * 165;
    const bodyHeight = isAnimal * 105 + wCar * 75;
    
    // Radii of corners
    const bodyRoundness = isAnimal * 52.5 + wCar * 12;

    // Headlights (Car) vs Eyes (Animals)
    const eyeSpacing = isAnimal * 42 + wCar * 105;
    const eyeYOffset = isAnimal * (-10) + wCar * (-2);
    const eyeSize = wCat * 8.5 + wDog * 8 + wCar * 14;

    // Car cabin properties
    const cabinWidth = wCar * 95;
    const cabinHeight = wCar * 38;

    // Wheels properties
    const wheelRadius = wCar * 18;
    const wheelY = cy + bodyHeight/2;

    // Animal ears tip positions (relative to base corners)
    const earHeight = wCat * 36 + wDog * 24;
    const earSpacing = bodyWidth * 0.35;
    
    // Left ear tip interpolation:
    // Cat: Upwards and outwards
    const catLeftTipX = cx - earSpacing - 12;
    const catLeftTipY = cy - bodyHeight/2 - earHeight;
    // Dog: Downwards and floppy
    const dogLeftTipX = cx - bodyWidth/2 - 12;
    const dogLeftTipY = cy - bodyHeight/2 + earHeight * 0.9;
    
    const leftEarTipX = catLeftTipX * wCat + dogLeftTipX * wDog;
    const leftEarTipY = catLeftTipY * wCat + dogLeftTipY * wDog;

    // Right ear tip interpolation (symmetric):
    const catRightTipX = cx + earSpacing + 12;
    const catRightTipY = cy - bodyHeight/2 - earHeight;
    const dogRightTipX = cx + bodyWidth/2 + 12;
    const dogRightTipY = cy - bodyHeight/2 + earHeight * 0.9;

    const rightEarTipX = catRightTipX * wCat + dogRightTipX * wDog;
    const rightEarTipY = catRightTipY * wCat + dogRightTipY * wDog;

    // Animal nose/snout
    const noseWidth = wCat * 8 + wDog * 24;
    const noseHeight = wCat * 6 + wDog * 16;
    const noseY = cy + eyeYOffset + 18;

    // Whiskers (Cat)
    const whiskersLength = wCat * 28;

    // 3. COLOR INTERPOLATION (RGBA)
    // Cat (Cyan): [0, 242, 254], Dog (Green): [0, 255, 135], Car (Pink): [255, 8, 68]
    const rVal = Math.round(0 * wCat + 0 * wDog + 255 * wCar);
    const gVal = Math.round(242 * wCat + 255 * wDog + 8 * wCar);
    const bVal = Math.round(254 * wCat + 135 * wDog + 68 * wCar);
    
    const fillStyle = `rgba(${rVal}, ${gVal}, ${bVal}, 0.12)`;
    const strokeStyle = `rgba(${rVal}, ${gVal}, ${bVal}, 1.0)`;

    // 4. DRAWING PATHS
    generatorCtx.shadowBlur = 10;
    generatorCtx.shadowColor = `rgba(${rVal}, ${gVal}, ${bVal}, 0.3)`;

    // A. Draw Car Wheels (if Car component exists)
    if (wCar > 0.05) {
        const leftWheelX = cx - bodyWidth/3;
        const rightWheelX = cx + bodyWidth/3;

        [leftWheelX, rightWheelX].forEach(wx => {
            generatorCtx.beginPath();
            generatorCtx.arc(wx, wheelY, wheelRadius, 0, Math.PI * 2);
            generatorCtx.fillStyle = '#151518';
            generatorCtx.strokeStyle = strokeStyle;
            generatorCtx.lineWidth = 3.5;
            generatorCtx.fill();
            generatorCtx.stroke();
            
            // Hubcap
            generatorCtx.beginPath();
            generatorCtx.arc(wx, wheelY, wheelRadius * 0.45, 0, Math.PI * 2);
            generatorCtx.fillStyle = strokeStyle;
            generatorCtx.fill();
        });
    }

    // B. Draw Animal Ears (if Animal component exists)
    if (isAnimal > 0.05) {
        generatorCtx.lineWidth = 3;
        generatorCtx.fillStyle = fillStyle;
        generatorCtx.strokeStyle = strokeStyle;

        // Left Ear
        generatorCtx.beginPath();
        generatorCtx.moveTo(cx - bodyWidth/3, cy - bodyHeight/2 + 5);
        generatorCtx.lineTo(leftEarTipX, leftEarTipY);
        generatorCtx.lineTo(cx - bodyWidth/10, cy - bodyHeight/2 + 15);
        generatorCtx.closePath();
        generatorCtx.fill();
        generatorCtx.stroke();

        // Right Ear
        generatorCtx.beginPath();
        generatorCtx.moveTo(cx + bodyWidth/3, cy - bodyHeight/2 + 5);
        generatorCtx.lineTo(rightEarTipX, rightEarTipY);
        generatorCtx.lineTo(cx + bodyWidth/10, cy - bodyHeight/2 + 15);
        generatorCtx.closePath();
        generatorCtx.fill();
        generatorCtx.stroke();
    }

    // C. Draw Main Body/Head
    generatorCtx.beginPath();
    generatorCtx.roundRect(cx - bodyWidth/2, cy - bodyHeight/2, bodyWidth, bodyHeight, bodyRoundness);
    generatorCtx.fillStyle = fillStyle;
    generatorCtx.strokeStyle = strokeStyle;
    generatorCtx.lineWidth = 4;
    generatorCtx.fill();
    generatorCtx.stroke();

    // D. Draw Car Cabin / Windows
    if (wCar > 0.05) {
        generatorCtx.beginPath();
        generatorCtx.roundRect(cx - cabinWidth/2, cy - bodyHeight/2 - cabinHeight + 2, cabinWidth, cabinHeight, [12, 12, 0, 0]);
        generatorCtx.fillStyle = fillStyle;
        generatorCtx.strokeStyle = strokeStyle;
        generatorCtx.lineWidth = 3.5;
        generatorCtx.fill();
        generatorCtx.stroke();

        // Cabin Window glass
        if (wCar > 0.25) {
            generatorCtx.beginPath();
            generatorCtx.roundRect(cx - cabinWidth/2.5, cy - bodyHeight/2 - cabinHeight + 6, cabinWidth/1.25, cabinHeight - 8, [8, 8, 0, 0]);
            generatorCtx.fillStyle = 'rgba(9, 9, 9, 0.7)';
            generatorCtx.fill();
        }
    }

    // E. Draw Snout / Nose / Whiskers (Animals)
    if (isAnimal > 0.1) {
        // Draw Snout area (Dog)
        if (wDog > 0.15) {
            generatorCtx.beginPath();
            generatorCtx.roundRect(cx - noseWidth * 1.1, noseY - 5, noseWidth * 2.2, noseHeight * 1.6, 10);
            generatorCtx.fillStyle = `rgba(${rVal}, ${gVal}, ${bVal}, 0.08)`;
            generatorCtx.strokeStyle = `rgba(${rVal}, ${gVal}, ${bVal}, 0.4)`;
            generatorCtx.lineWidth = 1.5;
            generatorCtx.fill();
            generatorCtx.stroke();
        }

        // Draw Nose node
        generatorCtx.beginPath();
        generatorCtx.ellipse(cx, noseY, noseWidth/2, noseHeight/2, 0, 0, Math.PI * 2);
        generatorCtx.fillStyle = strokeStyle;
        generatorCtx.fill();

        // Whiskers (Cat)
        if (wCat > 0.15) {
            generatorCtx.strokeStyle = `rgba(0, 242, 254, ${wCat * 0.8})`;
            generatorCtx.lineWidth = 1.5;
            const whisLeft = cx - noseWidth/2 - 6;
            const whisRight = cx + noseWidth/2 + 6;

            // Left Whiskers
            [[-8, -12], [0, -2], [6, 8]].forEach(arr => {
                generatorCtx.beginPath();
                generatorCtx.moveTo(whisLeft, noseY + 2);
                generatorCtx.lineTo(whisLeft - whiskersLength, noseY + arr[0]);
                generatorCtx.stroke();
            });

            // Right Whiskers
            [[-8, -12], [0, -2], [6, 8]].forEach(arr => {
                generatorCtx.beginPath();
                generatorCtx.moveTo(whisRight, noseY + 2);
                generatorCtx.lineTo(whisRight + whiskersLength, noseY + arr[0]);
                generatorCtx.stroke();
            });
        }
    }

    // F. Draw Eyes / Headlights
    const leftEyeX = cx - eyeSpacing / 2;
    const rightEyeX = cx + eyeSpacing / 2;
    const eyeY = cy + eyeYOffset;

    [leftEyeX, rightEyeX].forEach((ex, idx) => {
        // Clear shadow blur for inner eyes details
        generatorCtx.shadowBlur = 0;

        if (wCar > 0.25) {
            // Draw Car Headlights (Bright Yellow glow)
            const radGlow = generatorCtx.createRadialGradient(ex, eyeY, 1, ex, eyeY, eyeSize);
            radGlow.addColorStop(0, '#ffffff');
            radGlow.addColorStop(0.3, '#fff4cc');
            radGlow.addColorStop(1, 'rgba(255, 244, 204, 0)');
            
            generatorCtx.beginPath();
            generatorCtx.arc(ex, eyeY, eyeSize, 0, Math.PI * 2);
            generatorCtx.fillStyle = radGlow;
            generatorCtx.fill();
        } else {
            // Draw Animal Eyes
            // Outer Sclera/Ring
            generatorCtx.beginPath();
            generatorCtx.arc(ex, eyeY, eyeSize, 0, Math.PI * 2);
            generatorCtx.fillStyle = '#0a0a0c';
            generatorCtx.strokeStyle = strokeStyle;
            generatorCtx.lineWidth = 2.5;
            generatorCtx.fill();
            generatorCtx.stroke();

            // Pupil
            const pupilWidth = wCat * 1.8 + wDog * 4.2;
            const pupilHeight = wCat * 6 + wDog * 4.2;
            if (isAnimal > 0.2) {
                generatorCtx.beginPath();
                generatorCtx.ellipse(ex, eyeY, pupilWidth, pupilHeight, 0, 0, Math.PI * 2);
                generatorCtx.fillStyle = strokeStyle;
                generatorCtx.fill();

                // Shiny glint
                generatorCtx.beginPath();
                generatorCtx.arc(ex - pupilWidth*0.4, eyeY - pupilHeight*0.4, 2, 0, Math.PI * 2);
                generatorCtx.fillStyle = '#fff';
                generatorCtx.fill();
            }
        }
    });
}


// ==========================================
// 8. SECTION 8: EXPANDABLE AI CARDS
// ==========================================
function toggleExpandCard(cardEl) {
    const isAlreadyExpanded = cardEl.classList.contains('expanded');
    
    // Collapse all cards first
    document.querySelectorAll('.expandable-card').forEach(card => {
        card.classList.remove('expanded');
        gsap.to(card, { scale: 1, duration: 0.3, ease: 'power2.out' });
    });

    // Expand the clicked one if it wasn't expanded
    if (!isAlreadyExpanded) {
        cardEl.classList.add('expanded');
        gsap.to(cardEl, { scale: 1.02, duration: 0.3, ease: 'power2.out' });
        
        // Stagger visual fade-in of details
        gsap.from(cardEl.querySelector('.card-details'), {
            opacity: 0,
            y: 10,
            duration: 0.4
        });
    }
}


// ==========================================
// 9. FINAL SECTION: THANK YOU BURST
// ==========================================
const thankYouTrigger = document.getElementById('thank-you-trigger');
if (thankYouTrigger) {
    thankYouTrigger.addEventListener('mouseenter', () => {
        gsap.to(thankYouTrigger, {
            scale: 1.06,
            duration: 0.3,
            ease: 'power2.out'
        });
    });

    thankYouTrigger.addEventListener('mouseleave', () => {
        gsap.to(thankYouTrigger, {
            scale: 1.0,
            duration: 0.3,
            ease: 'power2.out'
        });
    });

    thankYouTrigger.addEventListener('click', (e) => {
        triggerThankYouBurst(e.clientX, e.clientY);
    });
}

function triggerThankYouBurst(originX, originY) {
    const canvas = document.getElementById('bg-canvas');
    if (!canvas) return;

    const colors = ['#00f2fe', '#9b51e0', '#ff0844', '#00ff87'];
    
    // Spawn 45 fast temporary particles radiating outwards
    for (let i = 0; i < 45; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 6 + 3;
        
        particles.push({
            x: originX || canvas.width / 2,
            y: originY || canvas.height * 0.75,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            radius: Math.random() * 3.5 + 1.5,
            color: colors[Math.floor(Math.random() * colors.length)],
            decay: 0.02, // Will shrink and get removed
            life: 1.0
        });
    }

    // Add a quick check in the animation loop to remove decayed particles
    // Let's modify the animation loop update to decay
}

// Modify global particle update logic slightly to support decay
const parentAnimate = animateBgParticles;
animateBgParticles = function() {
    bgCtx.clearRect(0, 0, bgCanvas.width, bgCanvas.height);
    
    // Update and draw particles
    for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;

        // If it's a burst particle, decay it
        if (p.decay !== undefined) {
            p.life -= p.decay;
            p.radius *= 0.98;
            if (p.life <= 0 || p.radius < 0.2) {
                particles.splice(i, 1);
                continue;
            }
        } else {
            // Standard particles wrapping
            if (p.x < 0) p.x = bgCanvas.width;
            if (p.x > bgCanvas.width) p.x = 0;
            if (p.y < 0) p.y = bgCanvas.height;
            if (p.y > bgCanvas.height) p.y = 0;
        }

        bgCtx.beginPath();
        bgCtx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        bgCtx.fillStyle = p.decay !== undefined ? p.color : p.color;
        // Adjust alpha based on decay
        if (p.decay !== undefined) {
            bgCtx.globalAlpha = p.life;
        }
        bgCtx.fill();
        bgCtx.globalAlpha = 1.0;
    }

    // Draw connecting lines
    bgCtx.lineWidth = 0.5;
    for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
            const p1 = particles[i];
            const p2 = particles[j];
            
            // Only connect standard particles, skip decay ones to prevent messy lines
            if (p1.decay !== undefined || p2.decay !== undefined) continue;

            const dx = p1.x - p2.x;
            const dy = p1.y - p2.y;
            const dist = Math.sqrt(dx * dx + dy * dy);

            if (dist < 150) {
                const alpha = (1 - dist / 150) * 0.12;
                bgCtx.strokeStyle = `rgba(255, 255, 255, ${alpha})`;
                bgCtx.beginPath();
                bgCtx.moveTo(p1.x, p1.y);
                bgCtx.lineTo(p2.x, p2.y);
                bgCtx.stroke();
            }
        }
    }

    bgAnimationId = requestAnimationFrame(animateBgParticles);
};
