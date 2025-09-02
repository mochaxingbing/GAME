const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// 玩家飞机
const player = {
    x: canvas.width / 2,
    y: canvas.height - 50,
    width: 40,
    height: 40,
    color: '#00ff00',
    speed: 5,
    isInvincible: false,
    shootCooldown: 0,
    engineParticles: []
};

// 子弹数组
let bullets = [];
// 敌机数组
let enemies = [];
// 分数
let score = 0;
// 爆炸效果数组
let explosions = [];

// 星星数组
let stars = [];

// 玩家飞机图片
const playerImg = new Image();
playerImg.src = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA1MTIgNTEyIj48cGF0aCBmaWxsPSIjMDBmZjAwIiBkPSJNMjU2IDQ4TDEyMCAyNDBoMjcyTDI1NiA0OHptMCA0MTZMMTIwIDI3MmgyNzJMMjU2IDQ2NHoiLz48L3N2Zz4=';

// 敌机图片
const enemyImg = new Image();
enemyImg.src = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA1MTIgNTEyIj48cGF0aCBmaWxsPSIjZmYwMDAwIiBkPSJNMjU2IDQ4TDEyMCAyNDBoMjcyTDI1NiA0OHptMCA0MTZMMTIwIDI3MmgyNzJMMjU2IDQ2NHoiLz48L3N2Zz4=';

// 在文件开头添加游戏状态变量
let gameState = {
    isPlaying: false,
    isPaused: false,
    level: 1,
    lives: 3,
    powerUpTimer: 0,
    hasPowerUp: false
};

// 添加粒子系统
let particles = [];

// 在文件开头添加自适应相关代码
function resizeCanvas() {
    const container = document.getElementById('gameContainer');
    const containerWidth = container.clientWidth;
    const containerHeight = container.clientHeight;
    
    // 基准尺寸
    const baseWidth = 400;
    const baseHeight = 600;
    
    // 计算缩放比例
    let scale;
    if (containerWidth / containerHeight > baseWidth / baseHeight) {
        // 如果容器更宽，以高度为准
        scale = containerHeight / baseHeight;
    } else {
        // 如果容器更高，以宽度为准
        scale = containerWidth / baseWidth;
    }
    
    // 设置画布尺寸
    canvas.width = baseWidth * scale;
    canvas.height = baseHeight * scale;
    
    // 更新游戏比例
    gameState.scale = scale;
    
    // 重新定位玩家
    player.x = (canvas.width - player.width) / 2;
    player.y = canvas.height - player.height - 10;
}

// 修改事件监听器，添加触摸支持
function addEventListeners() {
    // 鼠标控制
    canvas.addEventListener('mousemove', (e) => {
        if (!gameState.isPlaying) return;
        const rect = canvas.getBoundingClientRect();
        player.x = e.clientX - rect.left - player.width / 2;
        limitPlayerPosition();
    });

    // 触摸控制
    canvas.addEventListener('touchmove', (e) => {
        e.preventDefault();
        if (!gameState.isPlaying) return;
        const rect = canvas.getBoundingClientRect();
        const touch = e.touches[0];
        player.x = touch.clientX - rect.left - player.width / 2;
        limitPlayerPosition();
    }, { passive: false });

    // 点击/触摸射击
    function handleShoot(e) {
        e.preventDefault();
        if (!gameState.isPlaying) {
            startGame();
            return;
        }
        
        if (player.shootCooldown <= 0) {
            bullets.push({
                x: player.x + player.width / 2 - 2,
                y: player.y,
                width: 4 * gameState.scale,
                height: 15 * gameState.scale,
                color: '#fff'
            });
            player.shootCooldown = 10;
        }
    }

    canvas.addEventListener('click', handleShoot);
    canvas.addEventListener('touchstart', handleShoot);
}

// 限制玩家位置
function limitPlayerPosition() {
    if (player.x < 0) player.x = 0;
    if (player.x > canvas.width - player.width) {
        player.x = canvas.width - player.width;
    }
}

// 修改游戏初始化
function initGame() {
    // 设置初始缩放比例
    gameState.scale = 1;
    
    // 调整玩家尺寸
    player.width = 40 * gameState.scale;
    player.height = 40 * gameState.scale;
    
    // 初始化星星
    initStars();
    
    // 添加事件监听
    addEventListeners();
    
    // 监听窗口大小变化
    window.addEventListener('resize', () => {
        resizeCanvas();
        initStars(); // 重新初始化星星
    });
    
    // 初始化画布大小
    resizeCanvas();
}

// 修改创建敌机函数
function createEnemy() {
    if (Math.random() < 0.03) {
        enemies.push({
            x: Math.random() * (canvas.width - 30 * gameState.scale),
            y: 0,
            width: 30 * gameState.scale,
            height: 30 * gameState.scale,
            color: '#ff0000',
            speed: 2 * gameState.scale
        });
    }
}

// 修改绘制UI函数
function drawUI() {
    const fontSize = 20 * gameState.scale;
    ctx.fillStyle = '#fff';
    ctx.font = `bold ${fontSize}px Arial`;
    ctx.textAlign = 'left';
    ctx.fillText(`分数: ${score}`, 10 * gameState.scale, 30 * gameState.scale);
    ctx.fillText(`等级: ${gameState.level}`, 10 * gameState.scale, 60 * gameState.scale);
    
    // 绘制生命值
    for (let i = 0; i < gameState.lives; i++) {
        ctx.fillStyle = '#00ff00';
        ctx.beginPath();
        ctx.arc(
            canvas.width - (30 * gameState.scale) * (i + 1),
            20 * gameState.scale,
            10 * gameState.scale,
            0,
            Math.PI * 2
        );
        ctx.fill();
    }
}

// 在游戏开始前初始化
initGame();

// 开始游戏循环
gameLoop(); 

// 添加粒子类
class Particle {
    constructor(x, y, color, speed, life, size) {
        this.x = x;
        this.y = y;
        this.color = color;
        this.speed = speed;
        this.life = life;
        this.size = size;
        this.alpha = 1;
        this.dx = (Math.random() - 0.5) * speed;
        this.dy = (Math.random() - 0.5) * speed;
    }

    update() {
        this.x += this.dx;
        this.y += this.dy;
        this.alpha -= 1 / this.life;
        this.size *= 0.99;
        return this.alpha > 0;
    }

    draw() {
        ctx.save();
        ctx.globalAlpha = this.alpha;
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
}

// 添加爆炸类
class Explosion {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.radius = 2;
        this.maxRadius = 20;
        this.speed = 1;
        this.particles = [];
        for (let i = 0; i < 8; i++) {
            this.particles.push({
                x: x,
                y: y,
                angle: (Math.PI * 2 / 8) * i,
                speed: 2
            });
        }
    }

    update() {
        this.radius += this.speed;
        this.particles.forEach(particle => {
            particle.x += Math.cos(particle.angle) * particle.speed;
            particle.y += Math.sin(particle.angle) * particle.speed;
        });
        return this.radius < this.maxRadius;
    }

    draw() {
        ctx.fillStyle = '#ff6600';
        this.particles.forEach(particle => {
            ctx.beginPath();
            ctx.arc(particle.x, particle.y, 2, 0, Math.PI * 2);
            ctx.fill();
        });
    }
}

// 添加初始化星星函数
function initStars() {
    stars = [];
    for (let i = 0; i < 50; i++) {
        stars.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            size: Math.random() * 2 + 1,
            speed: Math.random() * 2 + 1
        });
    }
}

// 添加碰撞检测函数
function collision(rect1, rect2) {
    return rect1.x < rect2.x + rect2.width &&
           rect1.x + rect1.width > rect2.x &&
           rect1.y < rect2.y + rect2.height &&
           rect1.y + rect1.height > rect2.y;
}

// 添加创建爆炸效果函数
function createExplosion(x, y) {
    for (let i = 0; i < 20; i++) {
        particles.push(new Particle(
            x, y,
            '#ff6600',
            Math.random() * 4 + 2,
            30,
            Math.random() * 3 + 1
        ));
    }
    explosions.push(new Explosion(x, y));
}

// 添加玩家受击函数
function playerHit() {
    player.isInvincible = true;
    setTimeout(() => {
        player.isInvincible = false;
    }, 2000);
    
    for (let i = 0; i < 20; i++) {
        particles.push(new Particle(
            player.x + player.width/2,
            player.y + player.height/2,
            '#ff0000', 5, 30, 3
        ));
    }
}

// 添加游戏结束函数
function gameOver() {
    gameState.isPlaying = false;
    ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 48px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('游戏结束', canvas.width/2, canvas.height/2 - 50);
    ctx.font = '24px Arial';
    ctx.fillText(`最终得分: ${score}`, canvas.width/2, canvas.height/2 + 20);
    ctx.fillText('点击重新开始', canvas.width/2, canvas.height/2 + 60);
}

// 添加开始游戏函数
function startGame() {
    gameState.isPlaying = true;
    gameState.lives = 3;
    score = 0;
    gameState.level = 1;
    enemies = [];
    bullets = [];
    particles = [];
    player.x = (canvas.width - player.width) / 2;
    player.y = canvas.height - player.height - 10;
}

// 添加更新函数
function update() {
    if (!gameState.isPlaying || gameState.isPaused) return;

    // 更新玩家射击冷却
    if (player.shootCooldown > 0) {
        player.shootCooldown--;
    }

    // 更新子弹
    bullets = bullets.filter(bullet => {
        bullet.y -= 7;
        particles.push(new Particle(
            bullet.x, bullet.y + bullet.height,
            '#ffff00', 2, 10, 1
        ));
        return bullet.y > 0;
    });

    // 更新敌机
    for (let i = enemies.length - 1; i >= 0; i--) {
        const enemy = enemies[i];
        enemy.y += enemy.speed;
        enemy.x += Math.sin(enemy.y / 30) * 2;
        
        // 检测子弹击中
        for (let j = bullets.length - 1; j >= 0; j--) {
            if (collision(bullets[j], enemy)) {
                createExplosion(enemy.x + enemy.width/2, enemy.y + enemy.height/2);
                bullets.splice(j, 1);
                enemies.splice(i, 1);
                score += 10;
                break;
            }
        }
        
        // 检测玩家碰撞
        if (!player.isInvincible && collision(enemy, player)) {
            gameState.lives--;
            if (gameState.lives <= 0) {
                gameOver();
            } else {
                playerHit();
            }
            enemies.splice(i, 1);
            continue;
        }
        
        // 移除超出屏幕的敌机
        if (enemy.y > canvas.height) {
            enemies.splice(i, 1);
        }
    }

    // 更新粒子
    particles = particles.filter(particle => particle.update());
    
    // 更新爆炸效果
    explosions = explosions.filter(explosion => explosion.update());

    // 更新星星
    updateStars();
    
    // 创建新敌机
    createEnemy();
}

// 添加绘制函数
function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // 绘制星星
    drawStars();

    if (gameState.isPlaying) {
        // 绘制玩家
        if (!player.isInvincible || Math.floor(Date.now() / 100) % 2) {
            drawPlayer(player.x, player.y);
        }

        // 绘制子弹
        bullets.forEach(bullet => {
            const gradient = ctx.createLinearGradient(bullet.x, bullet.y, bullet.x, bullet.y - bullet.height);
            gradient.addColorStop(0, '#ffff00');
            gradient.addColorStop(1, '#ff6600');
            ctx.fillStyle = gradient;
            ctx.shadowBlur = 10;
            ctx.shadowColor = '#ffff00';
            ctx.fillRect(bullet.x, bullet.y - bullet.height, bullet.width, bullet.height);
        });
        ctx.shadowBlur = 0;

        // 绘制敌机
        enemies.forEach(enemy => drawEnemy(enemy));

        // 绘制粒子
        particles.forEach(particle => particle.draw());
        
        // 绘制爆炸效果
        explosions.forEach(explosion => explosion.draw());

        // 绘制UI
        drawUI();
    } else {
        // 绘制开始界面
        drawStartScreen();
    }
}

// 添加游戏循环
function gameLoop() {
    update();
    draw();
    requestAnimationFrame(gameLoop);
}

// 添加绘制星星函数
function drawStars() {
    ctx.fillStyle = '#ffffff';
    stars.forEach(star => {
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.size * gameState.scale, 0, Math.PI * 2);
        ctx.fill();
    });
}

// 添加更新星星位置的函数
function updateStars() {
    stars.forEach(star => {
        star.y += star.speed * gameState.scale;
        if (star.y > canvas.height) {
            star.y = 0;
            star.x = Math.random() * canvas.width;
        }
    });
}

// 添加绘制开始界面函数
function drawStartScreen() {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    ctx.fillStyle = '#fff';
    ctx.font = `bold ${36 * gameState.scale}px Arial`;
    ctx.textAlign = 'center';
    ctx.fillText('太空射击', canvas.width / 2, canvas.height / 2 - 50 * gameState.scale);
    
    ctx.font = `${20 * gameState.scale}px Arial`;
    ctx.fillText('点击开始游戏', canvas.width / 2, canvas.height / 2 + 20 * gameState.scale);
    ctx.fillText('使用鼠标移动飞机', canvas.width / 2, canvas.height / 2 + 50 * gameState.scale);
    ctx.fillText('点击鼠标射击', canvas.width / 2, canvas.height / 2 + 80 * gameState.scale);
}

// 添加绘制玩家飞机函数
function drawPlayer(x, y) {
    ctx.save();
    ctx.translate(x + player.width / 2, y + player.height / 2);
    ctx.drawImage(playerImg, -player.width / 2, -player.height / 2, player.width, player.height);
    
    // 添加发动机效果
    ctx.fillStyle = '#00ffff';
    for (let i = 0; i < 3; i++) {
        const offset = Math.random() * 5 * gameState.scale;
        ctx.beginPath();
        ctx.moveTo(-player.width * 0.2, player.height / 2);
        ctx.lineTo(-player.width * 0.4, player.height / 2 + 10 * gameState.scale + offset);
        ctx.lineTo(0, player.height / 2);
        ctx.fill();
        
        ctx.beginPath();
        ctx.moveTo(player.width * 0.2, player.height / 2);
        ctx.lineTo(player.width * 0.4, player.height / 2 + 10 * gameState.scale + offset);
        ctx.lineTo(0, player.height / 2);
        ctx.fill();
    }
    ctx.restore();
}

// 添加绘制敌机函数
function drawEnemy(enemy) {
    ctx.save();
    ctx.translate(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2);
    ctx.rotate(Math.PI);
    ctx.drawImage(enemyImg, -enemy.width / 2, -enemy.height / 2, enemy.width, enemy.height);
    ctx.restore();
} 