const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// 設定畫布大小
canvas.width = 800;
canvas.height = 400;

const paddleWidth = 15, paddleHeight = 15;
const puckRadius = 8;
const winningScore = 7;

let playerScore = 0;
let aiScore = 0;
let gameState = 'start'; // 'start', 'play', 'gameOver'

// 玩家球拍
const player = {
    x: 50,
    y: canvas.height / 2,
    radius: paddleWidth,
    color: 'red'
};

// AI 球拍
const ai = {
    x: canvas.width - 50,
    y: canvas.height / 2,
    radius: paddleWidth,
    color: 'blue',
    speed: 4
};

// 冰球
const puck = {
    x: canvas.width / 2,
    y: canvas.height / 2,
    radius: puckRadius,
    speedX: 5,
    speedY: 5,
    color: 'black'
};

// 繪製圓形 (用於球拍和冰球)
function drawCircle(x, y, radius, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2, false);
    ctx.fill();
}

// 繪製矩形 (用於球門)
function drawRect(x, y, width, height, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, width, height);
}

// 繪製分隔線
function drawNet() {
    ctx.beginPath();
    ctx.setLineDash([10, 10]);
    ctx.moveTo(canvas.width / 2, 0);
    ctx.lineTo(canvas.width / 2, canvas.height);
    ctx.strokeStyle = 'white';
    ctx.stroke();
    ctx.setLineDash([]);
}

// 繪製文字
function drawText(text, x, y, color, size = '45px') {
    ctx.fillStyle = color;
    ctx.font = `${size} sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText(text, x, y);
}

// 更新遊戲邏輯
function update() {
    if (gameState !== 'play') return;

    // 移動冰球
    puck.x += puck.speedX;
    puck.y += puck.speedY;

    // AI 移動邏輯
    let targetY = puck.y;
    if (ai.y < targetY - 10) {
        ai.y += ai.speed;
    } else if (ai.y > targetY + 10) {
        ai.y -= ai.speed;
    }

    // 冰球與上下牆壁的碰撞
    if (puck.y + puck.radius > canvas.height || puck.y - puck.radius < 0) {
        puck.speedY = -puck.speedY;
    }

    // 偵測得分
    if (puck.x - puck.radius < 0) {
        aiScore++;
        checkWin();
    } else if (puck.x + puck.radius > canvas.width) {
        playerScore++;
        checkWin();
    }

    // 冰球與球拍的碰撞
    let playerDist = getDistance(player.x, player.y, puck.x, puck.y);
    if (playerDist < player.radius + puck.radius) {
        let angle = Math.atan2(puck.y - player.y, puck.x - player.x);
        puck.speedX = Math.cos(angle) * 7;
        puck.speedY = Math.sin(angle) * 7;
    }

    let aiDist = getDistance(ai.x, ai.y, puck.x, puck.y);
    if (aiDist < ai.radius + puck.radius) {
        let angle = Math.atan2(puck.y - ai.y, puck.x - ai.x);
        puck.speedX = Math.cos(angle) * 7;
        puck.speedY = Math.sin(angle) * 7;
    }
}

// 檢查勝利條件
function checkWin() {
    if (playerScore >= winningScore || aiScore >= winningScore) {
        gameState = 'gameOver';
    } else {
        resetPuck();
    }
}

// 計算兩點距離
function getDistance(x1, y1, x2, y2) {
    let xDist = x2 - x1;
    let yDist = y2 - y1;
    return Math.sqrt(Math.pow(xDist, 2) + Math.pow(yDist, 2));
}

// 重置冰球位置
function resetPuck() {
    puck.x = canvas.width / 2;
    puck.y = canvas.height / 2;
    puck.speedX = (puck.speedX > 0) ? -5 : 5;
    puck.speedY = Math.random() * 10 - 5;
}

// 重置整個遊戲
function resetGame() {
    playerScore = 0;
    aiScore = 0;
    gameState = 'play';
    resetPuck();
}

// 渲染遊戲畫面
function render() {
    // 清除畫布並繪製背景
    drawRect(0, 0, canvas.width, canvas.height, '#d1e9ff');

    if (gameState === 'start') {
        drawText('冰上曲棍球', canvas.width / 2, canvas.height / 2 - 40, 'black', '60px');
        drawText('請按 Enter 開始遊戲', canvas.width / 2, canvas.height / 2 + 20, 'black', '30px');
        return;
    }
    
    // 繪製中線
    drawNet();

    // 繪製分數
    drawText(playerScore, canvas.width / 4, 50, 'black');
    drawText(aiScore, 3 * canvas.width / 4, 50, 'black');

    // 繪製球拍
    drawCircle(player.x, player.y, player.radius, player.color);
    drawCircle(ai.x, ai.y, ai.radius, ai.color);

    // 繪製冰球
    if (gameState === 'play') {
        drawCircle(puck.x, puck.y, puck.radius, puck.color);
    }

    if (gameState === 'gameOver') {
        let winnerText = playerScore >= winningScore ? '您獲勝了!' : 'AI 獲勝!';
        let winnerColor = playerScore >= winningScore ? 'green' : 'red';
        
        drawText(winnerText, canvas.width / 2, canvas.height / 2 - 40, winnerColor, '60px');
        drawText('請按 Enter 重新開始', canvas.width / 2, canvas.height / 2 + 20, 'black', '30px');
    }
}

// 遊戲主循環
function gameLoop() {
    update();
    render();
    requestAnimationFrame(gameLoop);
}

// 滑鼠移動事件
canvas.addEventListener('mousemove', (evt) => {
    if (gameState === 'play') {
        let rect = canvas.getBoundingClientRect();
        player.y = evt.clientY - rect.top;
    }
});

// 鍵盤事件
window.addEventListener('keydown', (evt) => {
    if (evt.key === 'Enter') {
        if (gameState === 'start' || gameState === 'gameOver') {
            resetGame();
        }
    }
});

// 啟動遊戲
gameLoop();
