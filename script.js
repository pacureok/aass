const player = document.getElementById('player');
const obstacle = document.getElementById('obstacle');
const gameContainer = document.getElementById('game-container');
const scoreDisplay = document.getElementById('score');
const startButton = document.getElementById('startButton');
const gameOverScreen = document.getElementById('gameOverScreen');
const finalScoreDisplay = document.getElementById('finalScore');
const restartButton = document.getElementById('restartButton');

let playerBottom = 0;
let isJumping = false;
let isGameOver = false;
let score = 0;
let gameInterval;
let obstacleInterval;
let scoreInterval;

const gravity = 1; // Ajusta este valor para una gravedad más o menos fuerte
const jumpStrength = 20; // Ajusta este valor para un salto más o menos alto
const obstacleSpeed = 5; // Velocidad de movimiento del obstáculo

function jump() {
    if (!isJumping && !isGameOver) {
        isJumping = true;
        let jumpHeight = 0;
        const jumpInterval = setInterval(() => {
            if (playerBottom >= 100) { // Altura máxima del salto
                clearInterval(jumpInterval);
                fall();
            }
            playerBottom += jumpStrength / 4; // Ajusta para velocidad de subida
            player.style.bottom = playerBottom + 'px';
        }, 20); // Velocidad de la animación de subida
    }
}

function fall() {
    const fallInterval = setInterval(() => {
        if (playerBottom <= 0) {
            clearInterval(fallInterval);
            playerBottom = 0;
            isJumping = false;
        }
        playerBottom -= gravity * 2; // Ajusta para velocidad de bajada
        player.style.bottom = playerBottom + 'px';
    }, 20); // Velocidad de la animación de bajada
}

function generateObstacle() {
    if (isGameOver) return;

    let obstacleRight = -20;
    obstacle.style.right = obstacleRight + 'px';
    obstacle.style.display = 'block'; // Asegura que sea visible

    obstacleInterval = setInterval(() => {
        if (isGameOver) {
            clearInterval(obstacleInterval);
            return;
        }

        obstacleRight += obstacleSpeed;
        obstacle.style.right = obstacleRight + 'px';

        // Detectar colisión
        const playerRect = player.getBoundingClientRect();
        const obstacleRect = obstacle.getBoundingClientRect();

        if (
            playerRect.left < obstacleRect.right &&
            playerRect.right > obstacleRect.left &&
            playerRect.top < obstacleRect.bottom &&
            playerRect.bottom > obstacleRect.top
        ) {
            // Colisión
            gameOver();
        }

        if (obstacleRight > gameContainer.clientWidth + 20) {
            // Obstáculo fuera de pantalla, resetear y generar uno nuevo
            clearInterval(obstacleInterval);
            // Pequeño retraso antes de generar el siguiente obstáculo para variar el ritmo
            setTimeout(generateObstacle, Math.random() * 1500 + 1000); // Entre 1 y 2.5 segundos
        }
    }, 20);
}

function updateScore() {
    if (isGameOver) return;
    score++;
    scoreDisplay.textContent = `Puntuación: ${score}`;
}

function startGame() {
    isGameOver = false;
    score = 0;
    scoreDisplay.textContent = 'Puntuación: 0';
    playerBottom = 0;
    player.style.bottom = '0px';
    obstacle.style.right = '-20px'; // Resetear posición del obstáculo
    obstacle.style.display = 'none'; // Ocultar hasta que aparezca

    startButton.classList.add('hidden');
    gameOverScreen.classList.add('hidden');

    // Empezar a generar obstáculos después de un pequeño retraso
    setTimeout(generateObstacle, 1000); // Primer obstáculo después de 1 segundo
    scoreInterval = setInterval(updateScore, 500); // Aumentar puntuación cada 0.5 segundos
}

function gameOver() {
    isGameOver = true;
    clearInterval(obstacleInterval);
    clearInterval(scoreInterval);
    gameContainer.removeEventListener('click', jump);
    document.removeEventListener('keydown', handleKeyDown);

    finalScoreDisplay.textContent = score;
    gameOverScreen.classList.remove('hidden');
}

function restartGame() {
    gameOverScreen.classList.add('hidden');
    startButton.classList.remove('hidden'); // Mostrar el botón de inicio de nuevo
    resetGameState();
}

function resetGameState() {
    isJumping = false;
    isGameOver = false;
    score = 0;
    playerBottom = 0;
    player.style.bottom = '0px';
    obstacle.style.right = '-20px';
    obstacle.style.display = 'none'; // Asegurarse de que el obstáculo no esté visible

    // Limpiar cualquier intervalo que pudiera estar corriendo
    clearInterval(gameInterval);
    clearInterval(obstacleInterval);
    clearInterval(scoreInterval);

    // Reestablecer listeners para la siguiente partida si el usuario presiona Start
    // O si decides que el juego empiece automáticamente al reiniciar, quita esto
    // y llama a startGame() directamente.
}


function handleKeyDown(event) {
    if (event.code === 'Space' || event.code === 'ArrowUp') {
        jump();
    }
}

// Event Listeners
startButton.addEventListener('click', () => {
    startGame();
    gameContainer.addEventListener('click', jump); // Saltar al hacer click en el juego
    document.addEventListener('keydown', handleKeyDown); // Saltar con la barra espaciadora o flecha arriba
});

restartButton.addEventListener('click', restartGame);

// Inicializar estado del juego al cargar la página
resetGameState();
