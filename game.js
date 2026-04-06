// Pac-Man Simple Game
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const tileSize = 40;
const rows = 14;
const cols = 14;
const speed = 2; // pixels per frame

// Maze layout: 0 = path, 1 = wall, 2 = dot
const maze = [
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1],
    [1,2,2,2,2,2,2,2,2,2,2,2,2,1],
    [1,2,1,1,1,2,1,1,1,2,1,1,2,1],
    [1,2,1,2,2,2,2,2,2,2,2,1,2,1],
    [1,2,1,2,1,1,2,1,2,1,1,1,2,1],
    [1,2,2,2,1,2,2,2,2,2,2,2,2,1],
    [1,1,1,2,1,1,1,1,1,1,1,2,1,1],
    [1,2,2,2,2,2,2,2,2,2,2,2,2,1],
    [1,2,1,1,1,1,2,1,2,1,1,1,2,1],
    [1,2,2,2,2,2,2,2,2,2,2,2,2,1],
    [1,1,1,1,1,1,2,1,2,1,1,1,1,1],
    [1,2,2,2,2,1,2,2,2,1,2,2,2,1],
    [1,2,2,2,2,2,2,2,2,2,2,2,2,1],
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1]
];

let pacman = {
    x: 1, y: 1, dir: 'right', lives: 3, score: 0,
    px: 1 * tileSize, py: 1 * tileSize, nextDir: null
};
let mouthAngle = 0.25 * Math.PI;
let mouthOpening = true;
let ghosts = [
    { x: 7, y: 7, px: 7 * tileSize, py: 7 * tileSize, dir: 'left', color: '#ff2222', name: 'red' },
    { x: 12, y: 7, px: 12 * tileSize, py: 7 * tileSize, dir: 'left', color: '#ffb8ff', name: 'pink' },
    { x: 1, y: 12, px: 1 * tileSize, py: 12 * tileSize, dir: 'right', color: '#00ffff', name: 'cyan' }
];
let gameOver = false;
let win = false;

function drawMaze() {
    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            if (maze[r][c] === 1) {
                ctx.fillStyle = '#0033ff'; // bright blue wall
                ctx.fillRect(c * tileSize, r * tileSize, tileSize, tileSize);
            } else {
                ctx.fillStyle = '#000'; // black path
                ctx.fillRect(c * tileSize, r * tileSize, tileSize, tileSize);
                if (maze[r][c] === 2) {
                    ctx.beginPath();
                    ctx.arc(c * tileSize + tileSize/2, r * tileSize + tileSize/2, 4, 0, 2 * Math.PI);
                    ctx.fillStyle = '#fff700'; // yellow dot
                    ctx.fill();
                }
            }
        }
    }
}

function drawPacman() {
    let centerX = pacman.px + tileSize/2;
    let centerY = pacman.py + tileSize/2;
    let radius = tileSize/2 - 4;
    let startAngle, endAngle;
    // Set mouth direction
    if (pacman.dir === 'right') {
        startAngle = mouthAngle;
        endAngle = 2 * Math.PI - mouthAngle;
    } else if (pacman.dir === 'left') {
        startAngle = Math.PI + mouthAngle;
        endAngle = Math.PI - mouthAngle;
    } else if (pacman.dir === 'up') {
        startAngle = 1.5 * Math.PI + mouthAngle;
        endAngle = 1.5 * Math.PI - mouthAngle;
    } else if (pacman.dir === 'down') {
        startAngle = 0.5 * Math.PI + mouthAngle;
        endAngle = 0.5 * Math.PI - mouthAngle;
    } else {
        startAngle = mouthAngle;
        endAngle = 2 * Math.PI - mouthAngle;
    }
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, startAngle, endAngle);
    ctx.lineTo(centerX, centerY);
    ctx.fillStyle = '#fff700';
    ctx.fill();
}

function drawGhosts() {
    ghosts.forEach(ghost => {
        ctx.beginPath();
        ctx.arc(ghost.px + tileSize/2, ghost.py + tileSize/2, tileSize/2 - 4, Math.PI, 2 * Math.PI);
        ctx.lineTo(ghost.px + tileSize/2 + tileSize/2 - 4, ghost.py + tileSize/2 + tileSize/2 - 4);
        ctx.lineTo(ghost.px + tileSize/2 - tileSize/2 + 4, ghost.py + tileSize/2 + tileSize/2 - 4);
        ctx.closePath();
        ctx.fillStyle = ghost.color;
        ctx.fill();
        // Eyes
        ctx.beginPath();
        ctx.arc(ghost.px + tileSize/2 - 7, ghost.py + tileSize/2 - 5, 4, 0, 2 * Math.PI);
        ctx.arc(ghost.px + tileSize/2 + 7, ghost.py + tileSize/2 - 5, 4, 0, 2 * Math.PI);
        ctx.fillStyle = '#fff';
        ctx.fill();
    });
}

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawMaze();
    drawPacman();
    drawGhosts();
}

function canMove(x, y, dir) {
    let nx = x, ny = y;
    if (dir === 'right') nx++;
    else if (dir === 'left') nx--;
    else if (dir === 'up') ny--;
    else if (dir === 'down') ny++;
    
    // Check boundaries
    if (nx < 0 || nx >= cols || ny < 0 || ny >= rows) {
        return false;
    }
    
    // Check if target tile is not a wall
    return maze[ny][nx] !== 1;
}

function movePacman() {
    // Get exact tile coordinates
    let tileX = Math.floor(pacman.px / tileSize);
    let tileY = Math.floor(pacman.py / tileSize);
    
    // Calculate position within the tile (0 to tileSize-1)
    let offsetX = pacman.px - (tileX * tileSize);
    let offsetY = pacman.py - (tileY * tileSize);
    
    // Only allow direction changes when at tile center (no offset)
    if (offsetX === 0 && offsetY === 0) {
        pacman.x = tileX;
        pacman.y = tileY;
        
        if (pacman.nextDir && canMove(tileX, tileY, pacman.nextDir)) {
            pacman.dir = pacman.nextDir;
            pacman.nextDir = null;
        }
    }
    
    // Move in current direction
    let canMoveInDirection = false;
    
    if (pacman.dir === 'right') {
        if (offsetX === 0) {
            // At tile boundary, check if we can move to next tile
            canMoveInDirection = canMove(tileX, tileY, 'right');
        } else {
            // Still moving within current tile
            canMoveInDirection = true;
        }
        if (canMoveInDirection) {
            pacman.px += speed;
        }
    } else if (pacman.dir === 'left') {
        if (offsetX === 0) {
            canMoveInDirection = canMove(tileX, tileY, 'left');
        } else {
            canMoveInDirection = true;
        }
        if (canMoveInDirection) {
            pacman.px -= speed;
        }
    } else if (pacman.dir === 'up') {
        if (offsetY === 0) {
            canMoveInDirection = canMove(tileX, tileY, 'up');
        } else {
            canMoveInDirection = true;
        }
        if (canMoveInDirection) {
            pacman.py -= speed;
        }
    } else if (pacman.dir === 'down') {
        if (offsetY === 0) {
            canMoveInDirection = canMove(tileX, tileY, 'down');
        } else {
            canMoveInDirection = true;
        }
        if (canMoveInDirection) {
            pacman.py += speed;
        }
    }
    
    // Update tile position and collect dots
    let newTileX = Math.floor(pacman.px / tileSize);
    let newTileY = Math.floor(pacman.py / tileSize);
    
    if (newTileX !== pacman.x || newTileY !== pacman.y) {
        pacman.x = newTileX;
        pacman.y = newTileY;
        
        // Check bounds and collect dots
        if (newTileX >= 0 && newTileX < cols && newTileY >= 0 && newTileY < rows) {
            if (maze[newTileY][newTileX] === 2) {
                maze[newTileY][newTileX] = 0;
                pacman.score++;
                document.getElementById('score').textContent = 'Score: ' + pacman.score;
                checkWin();
            }
        }
    }
}

function moveGhosts() {
    ghosts.forEach(ghost => {
        let tileX = Math.floor(ghost.px / tileSize);
        let tileY = Math.floor(ghost.py / tileSize);
        let offsetX = ghost.px - (tileX * tileSize);
        let offsetY = ghost.py - (tileY * tileSize);
        
        // Update AI behavior only at tile boundaries
        if (offsetX === 0 && offsetY === 0) {
            ghost.x = tileX;
            ghost.y = tileY;
            
            // Calculate best direction based on AI
            let dx = pacman.x - ghost.x;
            let dy = pacman.y - ghost.y;
            let bestDir = ghost.dir;
            
            if (ghost.name === 'red') {
                // Direct pursuit
                if (Math.abs(dx) > Math.abs(dy)) {
                    bestDir = dx > 0 ? 'right' : 'left';
                } else if (dy !== 0) {
                    bestDir = dy > 0 ? 'down' : 'up';
                }
            } else if (ghost.name === 'pink') {
                // Ambush behavior
                let targetX = pacman.x, targetY = pacman.y;
                if (pacman.dir === 'right') targetX += 2;
                else if (pacman.dir === 'left') targetX -= 2;
                else if (pacman.dir === 'up') targetY -= 2;
                else if (pacman.dir === 'down') targetY += 2;
                
                dx = targetX - ghost.x;
                dy = targetY - ghost.y;
                if (Math.abs(dx) > Math.abs(dy)) {
                    bestDir = dx > 0 ? 'right' : 'left';
                } else if (dy !== 0) {
                    bestDir = dy > 0 ? 'down' : 'up';
                }
            } else if (ghost.name === 'cyan') {
                // Dynamic behavior
                let dist = Math.abs(dx) + Math.abs(dy);
                if (dist <= 3) {
                    // Retreat
                    if (Math.abs(dx) > Math.abs(dy)) {
                        bestDir = dx > 0 ? 'left' : 'right';
                    } else if (dy !== 0) {
                        bestDir = dy > 0 ? 'up' : 'down';
                    }
                } else {
                    // Pursue
                    if (Math.abs(dx) > Math.abs(dy)) {
                        bestDir = dx > 0 ? 'right' : 'left';
                    } else if (dy !== 0) {
                        bestDir = dy > 0 ? 'down' : 'up';
                    }
                }
            }
            
            // Use best direction if valid, otherwise find any valid direction
            if (canMove(tileX, tileY, bestDir)) {
                ghost.dir = bestDir;
            } else {
                let validDirs = ['up', 'down', 'left', 'right'].filter(dir => 
                    canMove(tileX, tileY, dir));
                if (validDirs.length > 0) {
                    ghost.dir = validDirs[Math.floor(Math.random() * validDirs.length)];
                }
            }
        }
        
        // Move in current direction
        let canMoveInDirection = false;
        
        if (ghost.dir === 'right') {
            if (offsetX === 0) {
                canMoveInDirection = canMove(tileX, tileY, 'right');
            } else {
                canMoveInDirection = true;
            }
            if (canMoveInDirection) {
                ghost.px += speed;
            }
        } else if (ghost.dir === 'left') {
            if (offsetX === 0) {
                canMoveInDirection = canMove(tileX, tileY, 'left');
            } else {
                canMoveInDirection = true;
            }
            if (canMoveInDirection) {
                ghost.px -= speed;
            }
        } else if (ghost.dir === 'up') {
            if (offsetY === 0) {
                canMoveInDirection = canMove(tileX, tileY, 'up');
            } else {
                canMoveInDirection = true;
            }
            if (canMoveInDirection) {
                ghost.py -= speed;
            }
        } else if (ghost.dir === 'down') {
            if (offsetY === 0) {
                canMoveInDirection = canMove(tileX, tileY, 'down');
            } else {
                canMoveInDirection = true;
            }
            if (canMoveInDirection) {
                ghost.py += speed;
            }
        }
    });
}

function checkCollision() {
    let collided = ghosts.some(ghost => {
        let dx = Math.abs(pacman.px - ghost.px);
        let dy = Math.abs(pacman.py - ghost.py);
        return dx < tileSize/2 && dy < tileSize/2;
    });
    if (collided) {
        pacman.lives--;
        document.getElementById('lives').textContent = 'Lives: ' + pacman.lives;
        if (pacman.lives <= 0) {
            gameOver = true;
            document.getElementById('message').textContent = 'Game Over!';
        } else {
            // Reset positions to safe spots
            pacman.x = 1; pacman.y = 1;
            pacman.px = 1 * tileSize; pacman.py = 1 * tileSize;
            pacman.dir = 'right'; pacman.nextDir = 'right';
            ghosts[0].x = 7; ghosts[0].y = 7; ghosts[0].px = 7 * tileSize; ghosts[0].py = 7 * tileSize; ghosts[0].dir = 'left';
            ghosts[1].x = 12; ghosts[1].y = 7; ghosts[1].px = 12 * tileSize; ghosts[1].py = 7 * tileSize; ghosts[1].dir = 'left';
            ghosts[2].x = 1; ghosts[2].y = 12; ghosts[2].px = 1 * tileSize; ghosts[2].py = 12 * tileSize; ghosts[2].dir = 'right';
        }
    }
}

function checkWin() {
    let dotsLeft = 0;
    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            if (maze[r][c] === 2) dotsLeft++;
        }
    }
    if (dotsLeft === 0) {
        win = true;
        document.getElementById('message').textContent = 'You Win!';
    }
}

function gameLoop() {
    if (!gameOver && !win) {
        // Animate Pac-Man's mouth
        if (mouthOpening) {
            mouthAngle += 0.05 * Math.PI;
            if (mouthAngle >= 0.40 * Math.PI) mouthOpening = false;
        } else {
            mouthAngle -= 0.05 * Math.PI;
            if (mouthAngle <= 0.15 * Math.PI) mouthOpening = true;
        }
        movePacman();
        moveGhosts();
        checkCollision();
        draw();
        requestAnimationFrame(gameLoop);
    } else {
        draw();
    }
}

document.addEventListener('keydown', function(e) {
    if (gameOver || win) return;
    if (e.key === 'ArrowUp') pacman.nextDir = 'up';
    else if (e.key === 'ArrowDown') pacman.nextDir = 'down';
    else if (e.key === 'ArrowLeft') pacman.nextDir = 'left';
    else if (e.key === 'ArrowRight') pacman.nextDir = 'right';
});

draw();
gameLoop();
