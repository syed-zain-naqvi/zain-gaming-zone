// ========== GAME SETUP ==========
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const wrapper = document.getElementById('canvasWrapper');

// Game Constants
const GRAVITY = 0.45;
const JUMP_FORCE = -8;
const PIPE_SPEED = 3;
const PIPE_GAP = 150;
const PIPE_WIDTH = 60;
const PIPE_SPAWN_RATE = 100;

// Game State
let bird, pipes, score, highScore, gameRunning, frameCount;
highScore = parseInt(localStorage.getItem('flappyHighScore')) || 0;

// ========== INITIALIZATION ==========
function init() {
    resizeCanvas();
    updateHighScoreDisplay();
    createParticles();
    setupEventListeners();
    resetGame();
    draw();
}

function resizeCanvas() {
    const rect = wrapper.getBoundingClientRect();
    canvas.width = rect.width;
    canvas.height = rect.height;
}

function resetGame() {
    bird = {
        x: canvas.width * 0.2,
        y: canvas.height / 2,
        width: 35,
        height: 28,
        velocity: 0,
        rotation: 0
    };
    pipes = [];
    score = 0;
    frameCount = 0;
    updateScoreDisplay();
}

// ========== EVENT LISTENERS ==========
function setupEventListeners() {
    // Click/Tap to jump
    wrapper.addEventListener('click', handleJump);
    wrapper.addEventListener('touchstart', (e) => {
        e.preventDefault();
        handleJump();
    }, { passive: false });
    
    // Keyboard
    document.addEventListener('keydown', (e) => {
        if (e.code === 'Space') {
            e.preventDefault();
            handleJump();
        }
    });
    
    // Buttons
    document.getElementById('startBtn').addEventListener('click', (e) => {
        e.stopPropagation();
        startGame();
    });
    
    document.getElementById('restartBtn').addEventListener('click', (e) => {
        e.stopPropagation();
        restartGame();
    });
    
    // Resize
    window.addEventListener('resize', () => {
        resizeCanvas();
        if (!gameRunning) {
            bird.x = canvas.width * 0.2;
            bird.y = canvas.height / 2;
            draw();
        }
    });
}

function handleJump() {
    if (gameRunning) {
        bird.velocity = JUMP_FORCE;
    }
}

// ========== PARTICLES ==========
function createParticles() {
    const container = document.getElementById('particles');
    const colors = ['#ff0040', '#00ffff', '#00ff88', '#ffff00', '#ff00ff'];
    
    for (let i = 0; i < 15; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        particle.style.left = Math.random() * 100 + '%';
        particle.style.width = (3 + Math.random() * 4) + 'px';
        particle.style.height = particle.style.width;
        particle.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
        particle.style.animationDelay = Math.random() * 20 + 's';
        particle.style.animationDuration = (15 + Math.random() * 10) + 's';
        container.appendChild(particle);
    }
}

// ========== GAME CONTROL ==========
function startGame() {
    document.getElementById('startScreen').classList.add('hidden');
    resetGame();
    gameRunning = true;
    requestAnimationFrame(gameLoop);
}

function restartGame() {
    document.getElementById('gameOver').classList.add('hidden');
    document.getElementById('newRecord').classList.add('hidden');
    resetGame();
    gameRunning = true;
    requestAnimationFrame(gameLoop);
}

function gameOver() {
    gameRunning = false;
    
    const isNewRecord = score > highScore;
    if (isNewRecord) {
        highScore = score;
        localStorage.setItem('flappyHighScore', highScore);
        updateHighScoreDisplay();
    }
    
    document.getElementById('finalScore').textContent = score;
    document.getElementById('finalBest').textContent = highScore;
    
    if (isNewRecord && score > 0) {
        document.getElementById('newRecord').classList.remove('hidden');
    }
    
    document.getElementById('gameOver').classList.remove('hidden');
}

// ========== GAME LOOP ==========
function gameLoop() {
    if (!gameRunning) return;
    
    update();
    draw();
    requestAnimationFrame(gameLoop);
}

function update() {
    frameCount++;
    
    // Bird physics
    bird.velocity += GRAVITY;
    bird.y += bird.velocity;
    bird.rotation = Math.min(Math.max(bird.velocity * 3, -30), 90);
    
    // Ground collision
    if (bird.y + bird.height > canvas.height - 50) {
        bird.y = canvas.height - 50 - bird.height;
        return gameOver();
    }
    
    // Ceiling collision
    if (bird.y < 0) {
        bird.y = 0;
        bird.velocity = 0;
    }
    
    // Spawn pipes
    if (frameCount % PIPE_SPAWN_RATE === 0) {
        spawnPipe();
    }
    
    // Update pipes
    for (let i = pipes.length - 1; i >= 0; i--) {
        const pipe = pipes[i];
        pipe.x -= PIPE_SPEED;
        
        // Score point
        if (!pipe.passed && pipe.x + PIPE_WIDTH < bird.x) {
            pipe.passed = true;
            score++;
            updateScoreDisplay();
        }
        
        // Remove off-screen pipes
        if (pipe.x + PIPE_WIDTH < 0) {
            pipes.splice(i, 1);
            continue;
        }
        
        // Collision detection
        if (checkCollision(pipe)) {
            return gameOver();
        }
    }
}

function spawnPipe() {
    const minHeight = 80;
    const maxHeight = canvas.height - PIPE_GAP - minHeight - 50;
    const topHeight = minHeight + Math.random() * maxHeight;
    
    pipes.push({
        x: canvas.width,
        topHeight: topHeight,
        bottomY: topHeight + PIPE_GAP,
        passed: false
    });
}

function checkCollision(pipe) {
    const birdBox = {
        left: bird.x + 5,
        right: bird.x + bird.width - 5,
        top: bird.y + 5,
        bottom: bird.y + bird.height - 5
    };
    
    // Top pipe
    if (birdBox.right > pipe.x && birdBox.left < pipe.x + PIPE_WIDTH) {
        if (birdBox.top < pipe.topHeight) return true;
        if (birdBox.bottom > pipe.bottomY) return true;
    }
    
    return false;
}

// ========== DRAWING ==========
function draw() {
    // Clear canvas
    const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
    gradient.addColorStop(0, '#0d0d1a');
    gradient.addColorStop(0.5, '#1a0a15');
    gradient.addColorStop(1, '#0d0d1a');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Draw stars
    drawStars();
    
    // Draw pipes
    pipes.forEach(drawPipe);
    
    // Draw ground
    drawGround();
    
    // Draw bird
    drawBird();
    
    // Draw score on canvas
    if (gameRunning) {
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 40px Arial';
        ctx.textAlign = 'center';
        ctx.shadowColor = '#00ffff';
        ctx.shadowBlur = 15;
        ctx.fillText(score, canvas.width / 2, 60);
        ctx.shadowBlur = 0;
    }
}

function drawStars() {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
    for (let i = 0; i < 30; i++) {
        const x = (i * 47 + frameCount * 0.2) % canvas.width;
        const y = (i * 31) % (canvas.height - 100);
        ctx.beginPath();
        ctx.arc(x, y, 1, 0, Math.PI * 2);
        ctx.fill();
    }
}

function drawPipe(pipe) {
    const pipeColor = '#ff0040';
    const pipeHighlight = '#ff3366';
    const pipeShadow = '#990025';
    
    ctx.shadowColor = pipeColor;
    ctx.shadowBlur = 20;
    
    // Top pipe
    drawPipeRect(pipe.x, 0, PIPE_WIDTH, pipe.topHeight, pipeColor, pipeHighlight, pipeShadow);
    
    // Top pipe cap
    drawPipeRect(pipe.x - 5, pipe.topHeight - 30, PIPE_WIDTH + 10, 30, pipeColor, pipeHighlight, pipeShadow);
    
    // Bottom pipe
    drawPipeRect(pipe.x, pipe.bottomY, PIPE_WIDTH, canvas.height - pipe.bottomY - 50, pipeColor, pipeHighlight, pipeShadow);
    
    // Bottom pipe cap
    drawPipeRect(pipe.x - 5, pipe.bottomY, PIPE_WIDTH + 10, 30, pipeColor, pipeHighlight, pipeShadow);
    
    ctx.shadowBlur = 0;
}

function drawPipeRect(x, y, w, h, color, highlight, shadow) {
    // Main body
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
    
    // Highlight
    ctx.fillStyle = highlight;
    ctx.fillRect(x + 5, y, 8, h);
    
    // Shadow
    ctx.fillStyle = shadow;
    ctx.fillRect(x + w - 10, y, 8, h);
    
    // Border
    ctx.strokeStyle = '#ff6688';
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, w, h);
}

function drawGround() {
    const groundY = canvas.height - 50;
    
    // Ground gradient
    const groundGradient = ctx.createLinearGradient(0, groundY, 0, canvas.height);
    groundGradient.addColorStop(0, '#1a0a0a');
    groundGradient.addColorStop(1, '#0a0505');
    ctx.fillStyle = groundGradient;
    ctx.fillRect(0, groundY, canvas.width, 50);
    
    // Ground line
    ctx.strokeStyle = '#ff0040';
    ctx.shadowColor = '#ff0040';
    ctx.shadowBlur = 10;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, groundY);
    ctx.lineTo(canvas.width, groundY);
    ctx.stroke();
    ctx.shadowBlur = 0;
    
    // Ground pattern
    ctx.fillStyle = 'rgba(255, 0, 64, 0.2)';
    for (let i = 0; i < canvas.width; i += 30) {
        ctx.fillRect((i + frameCount) % canvas.width, groundY + 10, 15, 30);
    }
}

function drawBird() {
    ctx.save();
    ctx.translate(bird.x + bird.width / 2, bird.y + bird.height / 2);
    ctx.rotate(bird.rotation * Math.PI / 180);
    
    // Glow effect
    ctx.shadowColor = '#00ffff';
    ctx.shadowBlur = 20;
    
    // Bird body
    ctx.fillStyle = '#00ffff';
    ctx.beginPath();
    ctx.ellipse(0, 0, bird.width / 2, bird.height / 2, 0, 0, Math.PI * 2);
    ctx.fill();
    
    // Inner body
    ctx.fillStyle = '#00cccc';
    ctx.beginPath();
    ctx.ellipse(2, 2, bird.width / 2.5, bird.height / 2.5, 0, 0, Math.PI * 2);
    ctx.fill();
    
    // Wing
    const wingOffset = Math.sin(frameCount * 0.3) * 3;
    ctx.fillStyle = '#ff0040';
    ctx.shadowColor = '#ff0040';
    ctx.beginPath();
    ctx.ellipse(-5, wingOffset, 8, 12, -0.3, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.shadowBlur = 0;
    
    // Eye
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(10, -5, 7, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.arc(12, -5, 4, 0, Math.PI * 2);
    ctx.fill();
    
    // Beak
    ctx.fillStyle = '#ffff00';
    ctx.beginPath();
    ctx.moveTo(15, 0);
    ctx.lineTo(25, 3);
    ctx.lineTo(15, 6);
    ctx.closePath();
    ctx.fill();
    
    ctx.restore();
}

// ========== UI UPDATES ==========
function updateScoreDisplay() {
    document.getElementById('score').textContent = score;
}

function updateHighScoreDisplay() {
    document.getElementById('highscore').textContent = highScore;
}

// ========== START GAME ==========
init();
