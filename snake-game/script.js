// ========== GAME CONFIGURATION ==========
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const GRID_SIZE = 20;
let CELL_SIZE;
let gameLoop;
let score = 0;
let highScore = localStorage.getItem('snakeHighScore') || 0;

// Game State
let snake = [];
let food = {};
let specialFood = null;
let direction = 'right';
let nextDirection = 'right';
let gameRunning = false;
let speed = 120;

// Colors
const COLORS = {
    snake: ['#ff0040', '#ff1a5c', '#ff3377', '#ff4d93'],
    snakeHead: '#00ffff',
    food: '#00ff88',
    special: '#ffff00',
    grid: 'rgba(255, 0, 64, 0.1)'
};

// ========== INITIALIZATION ==========
function init() {
    resizeCanvas();
    updateHighScoreDisplay();
    createParticles();
    setupEventListeners();
}

function resizeCanvas() {
    const wrapper = canvas.parentElement;
    const size = Math.min(wrapper.clientWidth, wrapper.clientHeight);
    canvas.width = size;
    canvas.height = size;
    CELL_SIZE = size / GRID_SIZE;
}

function setupEventListeners() {
    // Keyboard
    document.addEventListener('keydown', handleKeyPress);
    
    // Buttons
    document.getElementById('startBtn').addEventListener('click', startGame);
    document.getElementById('restartBtn').addEventListener('click', restartGame);
    
    // Mobile Controls
    document.querySelectorAll('.control-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const dir = btn.dataset.dir;
            changeDirection(dir);
        });
    });
    
    // Resize
    window.addEventListener('resize', () => {
        resizeCanvas();
        if (!gameRunning) draw();
    });
}

// ========== PARTICLES ==========
function createParticles() {
    const container = document.getElementById('particles');
    const colors = ['#ff0040', '#00ffff', '#00ff88', '#ffff00', '#ff00ff'];
    
    for (let i = 0; i < 20; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        particle.style.left = Math.random() * 100 + '%';
        particle.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
        particle.style.animationDelay = Math.random() * 15 + 's';
        particle.style.animationDuration = (10 + Math.random() * 10) + 's';
        container.appendChild(particle);
    }
}

// ========== GAME CONTROLS ==========
function handleKeyPress(e) {
    const keyMap = {
        'ArrowUp': 'up', 'KeyW': 'up',
        'ArrowDown': 'down', 'KeyS': 'down',
        'ArrowLeft': 'left', 'KeyA': 'left',
        'ArrowRight': 'right', 'KeyD': 'right'
    };
    
    if (keyMap[e.code]) {
        e.preventDefault();
        changeDirection(keyMap[e.code]);
    }
}

function changeDirection(newDir) {
    const opposites = { up: 'down', down: 'up', left: 'right', right: 'left' };
    if (opposites[newDir] !== direction) {
        nextDirection = newDir;
    }
}

// ========== GAME STATE ==========
function startGame() {
    document.getElementById('startScreen').classList.add('hidden');
    resetGame();
    gameRunning = true;
    gameLoop = setInterval(update, speed);
}

function restartGame() {
    document.getElementById('gameOver').classList.add('hidden');
    resetGame();
    gameRunning = true;
    gameLoop = setInterval(update, speed);
}

function resetGame() {
    const center = Math.floor(GRID_SIZE / 2);
    snake = [
        { x: center, y: center },
        { x: center - 1, y: center },
        { x: center - 2, y: center }
    ];
    direction = 'right';
    nextDirection = 'right';
    score = 0;
    speed = 120;
    specialFood = null;
    updateScoreDisplay();
    spawnFood();
}

function gameOver() {
    gameRunning = false;
    clearInterval(gameLoop);
    
    if (score > highScore) {
        highScore = score;
        localStorage.setItem('snakeHighScore', highScore);
        updateHighScoreDisplay();
    }
    
    document.getElementById('finalScore').textContent = score;
    document.getElementById('gameOver').classList.remove('hidden');
}

// ========== FOOD ==========
function spawnFood() {
    do {
        food = {
            x: Math.floor(Math.random() * GRID_SIZE),
            y: Math.floor(Math.random() * GRID_SIZE)
        };
    } while (isOnSnake(food.x, food.y));
    
    // 10% chance for special food
    if (Math.random() < 0.1 && !specialFood) {
        do {
            specialFood = {
                x: Math.floor(Math.random() * GRID_SIZE),
                y: Math.floor(Math.random() * GRID_SIZE),
                timer: 100
            };
        } while (isOnSnake(specialFood.x, specialFood.y) || 
                (specialFood.x === food.x && specialFood.y === food.y));
    }
}

function isOnSnake(x, y) {
    return snake.some(seg => seg.x === x && seg.y === y);
}

// ========== UPDATE ==========
function update() {
    direction = nextDirection;
    
    // Move head
    const head = { ...snake[0] };
    switch (direction) {
        case 'up': head.y--; break;
        case 'down': head.y++; break;
        case 'left': head.x--; break;
        case 'right': head.x++; break;
    }
    
    // Wall collision
    if (head.x < 0 || head.x >= GRID_SIZE || head.y < 0 || head.y >= GRID_SIZE) {
        return gameOver();
    }
    
    // Self collision
    if (isOnSnake(head.x, head.y)) {
        return gameOver();
    }
    
    snake.unshift(head);
    
    // Food collision
    let ate = false;
    if (head.x === food.x && head.y === food.y) {
        score += 10;
        ate = true;
        spawnFood();
    } else if (specialFood && head.x === specialFood.x && head.y === specialFood.y) {
        score += 50;
        ate = true;
        specialFood = null;
    }
    
    if (!ate) {
        snake.pop();
    } else {
        updateScoreDisplay();
        // Speed up slightly
        if (speed > 60) {
            clearInterval(gameLoop);
            speed -= 2;
            gameLoop = setInterval(update, speed);
        }
    }
    
    // Special food timer
    if (specialFood) {
        specialFood.timer--;
        if (specialFood.timer <= 0) specialFood = null;
    }
    
    draw();
}

// ========== DRAW ==========
function draw() {
    // Clear
    ctx.fillStyle = '#0a0a0a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Grid
    ctx.strokeStyle = COLORS.grid;
    ctx.lineWidth = 0.5;
    for (let i = 0; i <= GRID_SIZE; i++) {
        ctx.beginPath();
        ctx.moveTo(i * CELL_SIZE, 0);
        ctx.lineTo(i * CELL_SIZE, canvas.height);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, i * CELL_SIZE);
        ctx.lineTo(canvas.width, i * CELL_SIZE);
        ctx.stroke();
    }
    
    // Food
    drawFood(food.x, food.y, COLORS.food, 10);
    
    // Special Food
    if (specialFood) {
        const alpha = (Math.sin(Date.now() / 100) + 1) / 2;
        drawFood(specialFood.x, specialFood.y, COLORS.special, 15, alpha);
    }
    
    // Snake
    snake.forEach((seg, i) => {
        const color = i === 0 ? COLORS.snakeHead : COLORS.snake[i % COLORS.snake.length];
        const padding = 2;
        const size = CELL_SIZE - padding * 2;
        
        ctx.fillStyle = color;
        ctx.shadowColor = color;
        ctx.shadowBlur = i === 0 ? 15 : 8;
        
        // Rounded rect
        const x = seg.x * CELL_SIZE + padding;
        const y = seg.y * CELL_SIZE + padding;
        const radius = i === 0 ? size / 2 : 4;
        
        ctx.beginPath();
        ctx.roundRect(x, y, size, size, radius);
        ctx.fill();
    });
    
    ctx.shadowBlur = 0;
}

function drawFood(x, y, color, blur, alpha = 1) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.shadowColor = color;
    ctx.shadowBlur = blur;
    
    const cx = x * CELL_SIZE + CELL_SIZE / 2;
    const cy = y * CELL_SIZE + CELL_SIZE / 2;
    const radius = CELL_SIZE / 2 - 3;
    
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
}

// ========== UI ==========
function updateScoreDisplay() {
    document.getElementById('score').textContent = score;
}

function updateHighScoreDisplay() {
    document.getElementById('highscore').textContent = highScore;
}

// ========== START ==========
init();
