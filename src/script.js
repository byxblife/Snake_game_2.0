
// Game Settings
const CONFIG = {
    gridSize: 15, // Logical grid size (pixels per cell in internal logic)
    tileCount: 40, // 40x40 grid -> 600x600 canvas
    colors: {
        bg: '#8BAE47',
        snake: '#000000',
        food: '#FF0000',
        border: '#000000'
    },
    speeds: {
        initial: 200, // Faster initial speed for smoother feel 
        min: 50,
        decrement: 5
    }
};

// DOM Elements
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const levelEl = document.getElementById('level');
const pauseBtn = document.getElementById('pauseBtn');
const pauseOverlay = document.getElementById('pauseOverlay');
const controlBtns = document.querySelectorAll('.controlBtn');

// Game State
let state = {
    snake: [{x: 20, y: 20}],
    food: {x: 5, y: 5},
    dx: 0,
    dy: 0,
    nextDx: 0, 
    nextDy: 0,
    score: 0,
    level: 1,
    speed: CONFIG.speeds.initial,
    gameInterval: null,
    isPaused: false,
    isOver: false,
    hasStarted: false
};

// --- Initialization ---

function init() {
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    resetGame();
    draw(); // Draw initial state
    
    // Event Listeners
    setupControls();
}

// Canvas Scaling for Responsiveness
function resizeCanvas() {
    const wrapper = document.getElementById('canvasWrapper');
    const rect = wrapper.getBoundingClientRect();
    
    // We want to keep internal resolution at 600x600 for logic consistency
    // but scale via CSS. The canvas width/height attributes remain 600.
    // However, to ensure crisp rendering, we can rely on CSS 'image-rendering: pixelated'.
    
    // Just ensure the canvas element fills the wrapper
    // The visual scaling is handled by CSS aspect-ratio and width: 100%
}

// --- Game Logic ---

function startGame() {
    if (state.hasStarted) return;
    state.hasStarted = true;
    state.isOver = false;
    state.dx = 1; // Start moving right by default
    state.dy = 0;
    state.nextDx = 1;
    state.nextDy = 0;
    state.gameInterval = setInterval(gameLoop, state.speed);
    updateUI();
}

function resetGame() {
    state = {
        snake: [{x: 20, y: 20}, {x: 19, y: 20}, {x: 18, y: 20}], // Start with 3 segments
        food: getRandomFoodPosition(),
        dx: 0,
        dy: 0,
        nextDx: 0,
        nextDy: 0,
        score: 0,
        level: 1,
        speed: CONFIG.speeds.initial,
        gameInterval: null,
        isPaused: false,
        isOver: false,
        hasStarted: false
    };
    if (state.gameInterval) clearInterval(state.gameInterval);
    updateUI();
}

function gameLoop() {
    if (state.isPaused || state.isOver) return;
    
    update();
    draw();
}

function update() {
    // Apply buffered direction change
    state.dx = state.nextDx;
    state.dy = state.nextDy;

    const head = { x: state.snake[0].x + state.dx, y: state.snake[0].y + state.dy };

    // Wall Collision Check
    if (head.x < 0 || head.x >= CONFIG.tileCount || head.y < 0 || head.y >= CONFIG.tileCount) {
        gameOver();
        return;
    }

    // Self Collision Check
    for (let segment of state.snake) {
        if (head.x === segment.x && head.y === segment.y) {
            gameOver();
            return;
        }
    }

    state.snake.unshift(head);

    // Food Collision Check
    if (head.x === state.food.x && head.y === state.food.y) {
        state.score += 1;
        state.level = Math.floor(state.score / 5) + 1;
        
        // Increase speed
        if (state.speed > CONFIG.speeds.min) {
            state.speed -= CONFIG.speeds.decrement;
            clearInterval(state.gameInterval);
            state.gameInterval = setInterval(gameLoop, state.speed);
        }
        
        state.food = getRandomFoodPosition();
    } else {
        state.snake.pop(); // Remove tail if no food eaten
    }
    
    updateUI();
}

function draw() {
    // Clear Canvas
    ctx.fillStyle = CONFIG.colors.bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw Food
    ctx.fillStyle = CONFIG.colors.food;
    // Pixel perfect align
    ctx.fillRect(state.food.x * CONFIG.gridSize, state.food.y * CONFIG.gridSize, CONFIG.gridSize - 1, CONFIG.gridSize - 1);

    // Draw Snake
    ctx.fillStyle = CONFIG.colors.snake;
    state.snake.forEach((segment) => {
        ctx.fillRect(segment.x * CONFIG.gridSize, segment.y * CONFIG.gridSize, CONFIG.gridSize - 1, CONFIG.gridSize - 1);
    });
}

function getRandomFoodPosition() {
    let newFood;
    while (true) {
        newFood = {
            x: Math.floor(Math.random() * CONFIG.tileCount),
            y: Math.floor(Math.random() * CONFIG.tileCount)
        };
        // Check if food spawns on snake (simple check)
        let onSnake = state.snake.some(segment => segment.x === newFood.x && segment.y === newFood.y);
        if (!onSnake) break;
    }
    return newFood;
}

function gameOver() {
    state.isOver = true;
    clearInterval(state.gameInterval);
    alert(`GAME OVER\nSCORE: ${state.score}`);
    resetGame();
    draw();
}

function togglePause() {
    if (!state.hasStarted) return;
    
    state.isPaused = !state.isPaused;
    if (state.isPaused) {
        pauseOverlay.style.display = 'flex';
        pauseBtn.textContent = '▶';
    } else {
        pauseOverlay.style.display = 'none';
        pauseBtn.textContent = 'II';
    }
}

function updateUI() {
    scoreEl.textContent = `SCORE: ${state.score}`;
    levelEl.textContent = `LVL: ${state.level}`;
}

// --- Input Handling ---

function setupControls() {
    // Keyboard
    document.addEventListener('keydown', (e) => {
        if (!state.hasStarted && !state.isPaused && ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
            startGame();
        }

        switch(e.key) {
            case 'ArrowUp': if (state.dy === 0) { state.nextDx = 0; state.nextDy = -1; } break;
            case 'ArrowDown': if (state.dy === 0) { state.nextDx = 0; state.nextDy = 1; } break;
            case 'ArrowLeft': if (state.dx === 0) { state.nextDx = -1; state.nextDy = 0; } break;
            case 'ArrowRight': if (state.dx === 0) { state.nextDx = 1; state.nextDy = 0; } break;
            case ' ': togglePause(); break;
        }
    });

    // Virtual Buttons
    const handleBtn = (id) => {
        if (!state.hasStarted) startGame();
        
        switch(id) {
            case 'upBtn': if (state.dy === 0) { state.nextDx = 0; state.nextDy = -1; } break;
            case 'downBtn': if (state.dy === 0) { state.nextDx = 0; state.nextDy = 1; } break;
            case 'leftBtn': if (state.dx === 0) { state.nextDx = -1; state.nextDy = 0; } break;
            case 'rightBtn': if (state.dx === 0) { state.nextDx = 1; state.nextDy = 0; } break;
        }
    };

    controlBtns.forEach(btn => {
        // Touch events for mobile responsiveness
        btn.addEventListener('touchstart', (e) => {
            e.preventDefault(); // Prevent double firing
            btn.classList.add('active-touch');
            handleBtn(btn.id);
        }, {passive: false});
        
        btn.addEventListener('touchend', (e) => {
            e.preventDefault();
            btn.classList.remove('active-touch');
        });

        // Mouse events for desktop
        btn.addEventListener('mousedown', () => handleBtn(btn.id));
    });

    // Pause Button
    pauseBtn.addEventListener('click', togglePause);
    
    // Swipe Handling
    let touchStartX = 0;
    let touchStartY = 0;

    canvas.addEventListener('touchstart', (e) => {
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
        if (!state.hasStarted) startGame();
        e.preventDefault();
    }, {passive: false});

    canvas.addEventListener('touchmove', (e) => {
        e.preventDefault(); // Prevent scrolling
    }, {passive: false});

    canvas.addEventListener('touchend', (e) => {
        if (!touchStartX || !touchStartY) return;
        
        let touchEndX = e.changedTouches[0].clientX;
        let touchEndY = e.changedTouches[0].clientY;
        
        handleSwipe(touchStartX, touchStartY, touchEndX, touchEndY);
        
        touchStartX = 0;
        touchStartY = 0;
    });
}

function handleSwipe(startX, startY, endX, endY) {
    let diffX = endX - startX;
    let diffY = endY - startY;
    
    if (Math.abs(diffX) > Math.abs(diffY)) {
        // Horizontal
        if (Math.abs(diffX) > 30) { // Threshold
            if (diffX > 0 && state.dx === 0) { state.nextDx = 1; state.nextDy = 0; }
            else if (diffX < 0 && state.dx === 0) { state.nextDx = -1; state.nextDy = 0; }
        }
    } else {
        // Vertical
        if (Math.abs(diffY) > 30) {
            if (diffY > 0 && state.dy === 0) { state.nextDx = 0; state.nextDy = 1; }
            else if (diffY < 0 && state.dy === 0) { state.nextDx = 0; state.nextDy = -1; }
        }
    }
}

// Start Init
init();
