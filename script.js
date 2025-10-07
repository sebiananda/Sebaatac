document.addEventListener('DOMContentLoaded', () => {
    const canvas = document.getElementById('gameCanvas');
    const ctx = canvas.getContext('2d');

    // Player
    const player = {
        x: canvas.width / 2 - 25,
        y: canvas.height - 60,
        width: 50,
        height: 50,
        color: 'white',
        speed: 5,
        dx: 0
    };

    // Bullets
    const bullets = [];
    const bulletSpeed = 7;

    // Enemies
    const enemies = [];
    let enemySpawnTimer = 0;
    let enemySpawnInterval = 100; // Spawn every 100 frames
    let enemySpeed = 2;

    // Score
    let score = 0;
    let level = 1;

    // Game state
    let gameOver = false;

    // --- Drawing Functions ---
    function drawPlayer() {
        ctx.fillStyle = player.color;
        ctx.fillRect(player.x, player.y, player.width, player.height);
    }

    function drawBullets() {
        ctx.fillStyle = 'yellow';
        for (const bullet of bullets) {
            ctx.fillRect(bullet.x, bullet.y, bullet.width, bullet.height);
        }
    }

    function drawEnemies() {
        ctx.fillStyle = 'red';
        for (const enemy of enemies) {
            ctx.fillRect(enemy.x, enemy.y, enemy.width, enemy.height);
        }
    }

    function drawScore() {
        ctx.fillStyle = 'white';
        ctx.font = '20px Arial';
        ctx.fillText(`Score: ${score}`, 10, 25);
        ctx.fillText(`Level: ${level}`, canvas.width - 100, 25);
    }

    function drawGameOver() {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = 'white';
        ctx.font = '50px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('GAME OVER', canvas.width / 2, canvas.height / 2 - 40);
        ctx.font = '20px Arial';
        ctx.fillText(`Final Score: ${score}`, canvas.width / 2, canvas.height / 2);
        ctx.font = '30px Arial';
        ctx.fillText('Press "R" to Restart', canvas.width / 2, canvas.height / 2 + 50);
        ctx.textAlign = 'left';
    }


    // --- Update Functions ---
    function updatePlayer() {
        player.x += player.dx;

        // Wall detection
        if (player.x < 0) {
            player.x = 0;
        }
        if (player.x + player.width > canvas.width) {
            player.x = canvas.width - player.width;
        }
    }

    function updateBullets() {
        for (let i = bullets.length - 1; i >= 0; i--) {
            const bullet = bullets[i];
            bullet.y -= bulletSpeed;
            if (bullet.y + bullet.height < 0) {
                bullets.splice(i, 1); // Remove bullet if it's off-screen
            }
        }
    }

    function updateEnemies() {
        enemySpawnTimer++;
        if (enemySpawnTimer >= enemySpawnInterval) {
            enemySpawnTimer = 0;
            spawnEnemy();
        }

        for (let i = enemies.length - 1; i >= 0; i--) {
            const enemy = enemies[i];
            enemy.y += enemySpeed;
            if (enemy.y > canvas.height) {
                enemies.splice(i, 1); // Remove enemy if it's off-screen
            }
        }
    }

    function spawnEnemy() {
        const size = 30 + Math.random() * 20;
        const x = Math.random() * (canvas.width - size);
        const y = -size;
        enemies.push({ x, y, width: size, height: size });
    }


    // --- Collision Detection ---
    function detectCollisions() {
        // Bullets vs Enemies
        for (let i = bullets.length - 1; i >= 0; i--) {
            for (let j = enemies.length - 1; j >= 0; j--) {
                const bullet = bullets[i];
                const enemy = enemies[j];

                if (
                    bullet && enemy &&
                    bullet.x < enemy.x + enemy.width &&
                    bullet.x + bullet.width > enemy.x &&
                    bullet.y < enemy.y + enemy.height &&
                    bullet.y + bullet.height > enemy.y
                ) {
                    // Collision detected
                    bullets.splice(i, 1);
                    enemies.splice(j, 1);
                    score += 10;
                    checkLevelUp();
                }
            }
        }

        // Player vs Enemies
        for (const enemy of enemies) {
             if (
                player.x < enemy.x + enemy.width &&
                player.x + player.width > enemy.x &&
                player.y < enemy.y + enemy.height &&
                player.y + player.height > enemy.y
            ) {
                gameOver = true;
            }
        }
    }

    function checkLevelUp() {
        if (score >= level * 100) {
            level++;
            enemySpeed += 0.5;
            enemySpawnInterval = Math.max(20, enemySpawnInterval - 10);
        }
    }


    // --- Game Loop ---
    function gameLoop() {
        if (gameOver) {
            drawGameOver();
            return;
        }

        // Clear canvas
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Update
        updatePlayer();
        updateBullets();
        updateEnemies();
        detectCollisions();

        // Draw
        drawPlayer();
        drawBullets();
        drawEnemies();
        drawScore();

        requestAnimationFrame(gameLoop);
    }

    // --- Game Controls & Restart ---
    function movePlayer(e) {
        if (e.key === 'ArrowRight' || e.key === 'd') {
            player.dx = player.speed;
        } else if (e.key === 'ArrowLeft' || e.key === 'a') {
            player.dx = -player.speed;
        }
    }

    function stopPlayer(e) {
        if (
            e.key === 'ArrowRight' ||
            e.key === 'd' ||
            e.key === 'ArrowLeft' ||
            e.key === 'a'
        ) {
            player.dx = 0;
        }
    }

    function shoot(e) {
        if (e.key === ' ' || e.key === 'Spacebar') {
            const bullet = {
                x: player.x + player.width / 2 - 2.5,
                y: player.y,
                width: 5,
                height: 10
            };
            bullets.push(bullet);
        }
    }

    function restartGame(e) {
        if (gameOver && e.key.toLowerCase() === 'r') {
            // Reset game state
            gameOver = false;
            score = 0;
            level = 1;
            player.x = canvas.width / 2 - 25;
            player.y = canvas.height - 60;
            enemies.length = 0;
            bullets.length = 0;
            enemySpeed = 2;
            enemySpawnInterval = 100;
            gameLoop();
        }
    }

    // --- Event Listeners ---
    document.addEventListener('keydown', movePlayer);
    document.addEventListener('keyup', stopPlayer);
    document.addEventListener('keydown', shoot);
    document.addEventListener('keydown', restartGame);


    // --- Start Game ---
    gameLoop();
});