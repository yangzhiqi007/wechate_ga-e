import Animation from '../base/animation';
import { SCREEN_WIDTH, SCREEN_HEIGHT } from '../render';

const ENEMY_IMG_SRC = 'images/enemy.png';
const EXPLO_IMG_PREFIX = 'images/explosion';

// 10个关卡Boss配置
export const BOSS_TYPES = {
  // 第1关Boss - 新手守卫
  BOSS_1: {
    id: 1,
    name: '新手守卫',
    width: 100,
    height: 100,
    hp: 50,
    speed: 2,
    color: '#4488ff',
    glowColor: '#88ccff',
    attackPattern: 'single', // 单发攻击
    attackInterval: 60,
    bulletSpeed: 5,
    bulletCount: 1,
    movePattern: 'horizontal', // 水平移动
    score: 100,
  },
  // 第2关Boss - 疾风猎手
  BOSS_2: {
    id: 2,
    name: '疾风猎手',
    width: 110,
    height: 110,
    hp: 80,
    speed: 4,
    color: '#00ff88',
    glowColor: '#88ffcc',
    attackPattern: 'double', // 双发攻击
    attackInterval: 45,
    bulletSpeed: 6,
    bulletCount: 2,
    movePattern: 'zigzag', // Z字形移动
    score: 200,
  },
  // 第3关Boss - 钢铁堡垒
  BOSS_3: {
    id: 3,
    name: '钢铁堡垒',
    width: 140,
    height: 140,
    hp: 150,
    speed: 1.5,
    color: '#888888',
    glowColor: '#cccccc',
    attackPattern: 'spread3', // 3方向散射
    attackInterval: 50,
    bulletSpeed: 4,
    bulletCount: 3,
    movePattern: 'horizontal',
    score: 300,
  },
  // 第4关Boss - 烈焰魔王
  BOSS_4: {
    id: 4,
    name: '烈焰魔王',
    width: 120,
    height: 120,
    hp: 120,
    speed: 3,
    color: '#ff4400',
    glowColor: '#ff8844',
    attackPattern: 'spread5', // 5方向散射
    attackInterval: 40,
    bulletSpeed: 5,
    bulletCount: 5,
    movePattern: 'circular', // 圆形移动
    score: 400,
  },
  // 第5关Boss - 暗影刺客
  BOSS_5: {
    id: 5,
    name: '暗影刺客',
    width: 100,
    height: 100,
    hp: 100,
    speed: 6,
    color: '#440088',
    glowColor: '#8800ff',
    attackPattern: 'targeted', // 追踪玩家
    attackInterval: 30,
    bulletSpeed: 7,
    bulletCount: 2,
    movePattern: 'chase', // 追逐玩家
    score: 500,
  },
  // 第6关Boss - 寒冰女皇
  BOSS_6: {
    id: 6,
    name: '寒冰女皇',
    width: 130,
    height: 130,
    hp: 200,
    speed: 2.5,
    color: '#00ccff',
    glowColor: '#88eeff',
    attackPattern: 'spiral', // 螺旋弹幕
    attackInterval: 8,
    bulletSpeed: 4,
    bulletCount: 1,
    movePattern: 'figure8', // 8字形移动
    score: 600,
  },
  // 第7关Boss - 雷霆战神
  BOSS_7: {
    id: 7,
    name: '雷霆战神',
    width: 150,
    height: 150,
    hp: 250,
    speed: 3,
    color: '#ffff00',
    glowColor: '#ffffaa',
    attackPattern: 'burst', // 爆发弹幕
    attackInterval: 80,
    bulletSpeed: 8,
    bulletCount: 12,
    movePattern: 'random', // 随机移动
    score: 700,
  },
  // 第8关Boss - 虚空领主
  BOSS_8: {
    id: 8,
    name: '虚空领主',
    width: 160,
    height: 160,
    hp: 300,
    speed: 2,
    color: '#000000',
    glowColor: '#440044',
    attackPattern: 'wave', // 波浪弹幕
    attackInterval: 20,
    bulletSpeed: 5,
    bulletCount: 5,
    movePattern: 'teleport', // 瞬移
    score: 800,
  },
  // 第9关Boss - 混沌龙王
  BOSS_9: {
    id: 9,
    name: '混沌龙王',
    width: 180,
    height: 180,
    hp: 400,
    speed: 3.5,
    color: '#ff00ff',
    glowColor: '#ff88ff',
    attackPattern: 'multi', // 多种攻击组合
    attackInterval: 25,
    bulletSpeed: 6,
    bulletCount: 8,
    movePattern: 'aggressive', // 激进移动
    score: 900,
  },
  // 第10关Boss - 终极毁灭者
  BOSS_10: {
    id: 10,
    name: '终极毁灭者',
    width: 200,
    height: 200,
    hp: 500,
    speed: 4,
    color: '#ff0000',
    glowColor: '#ff4444',
    attackPattern: 'ultimate', // 终极弹幕
    attackInterval: 15,
    bulletSpeed: 7,
    bulletCount: 16,
    movePattern: 'ultimate', // 终极移动模式
    score: 1000,
  },
};

// 根据关卡获取Boss配置
export function getBossForLevel(level) {
  const bossKey = `BOSS_${Math.min(level, 10)}`;
  return BOSS_TYPES[bossKey] || BOSS_TYPES.BOSS_1;
}

export default class Boss extends Animation {
  bossType = BOSS_TYPES.BOSS_1;
  hp = 50;
  maxHp = 50;
  speed = 2;
  moveDirection = 1; // 移动方向
  moveTimer = 0; // 移动计时器
  attackTimer = 0; // 攻击计时器
  spiralAngle = 0; // 螺旋弹幕角度
  targetX = 0; // 目标X位置（用于某些移动模式）
  targetY = 0; // 目标Y位置
  phaseTimer = 0; // 阶段计时器
  phase = 0; // 当前阶段
  teleportCooldown = 0; // 瞬移冷却

  constructor() {
    super(ENEMY_IMG_SRC, 100, 100);
  }

  init(bossType) {
    this.bossType = bossType;
    this.width = bossType.width;
    this.height = bossType.height;
    this.hp = bossType.hp;
    this.maxHp = bossType.hp;
    this.speed = bossType.speed;

    // 从屏幕顶部中央出现
    this.x = SCREEN_WIDTH / 2 - this.width / 2;
    this.y = -this.height;
    this.targetY = 80; // 目标停留位置

    this.moveDirection = 1;
    this.moveTimer = 0;
    this.attackTimer = 0;
    this.spiralAngle = 0;
    this.phaseTimer = 0;
    this.phase = 0;
    this.teleportCooldown = 0;

    this.isActive = true;
    this.visible = true;
    this.isEntering = true; // 正在入场

    // 设置爆炸动画
    this.initExplosionAnimation();
  }

  // 预定义爆炸的帧动画
  initExplosionAnimation() {
    const EXPLO_FRAME_COUNT = 19;
    const frames = Array.from(
      { length: EXPLO_FRAME_COUNT },
      (_, i) => `${EXPLO_IMG_PREFIX}${i + 1}.png`
    );
    this.initFrames(frames);
  }

  // 受到伤害
  takeDamage(damage = 1) {
    this.hp -= damage;
    if (this.hp <= 0) {
      this.hp = 0;
      return true; // 已死亡
    }
    return false;
  }

  // 渲染Boss
  render(ctx) {
    if (!this.visible) return;

    const centerX = this.x + this.width / 2;
    const centerY = this.y + this.height / 2;

    ctx.save();

    // 外发光效果
    ctx.shadowColor = this.bossType.glowColor;
    ctx.shadowBlur = 30;

    // 绘制Boss主体（六边形）
    this.drawBossBody(ctx, centerX, centerY);

    // 绘制Boss核心
    this.drawBossCore(ctx, centerX, centerY);

    // 绘制Boss装饰
    this.drawBossDecorations(ctx, centerX, centerY);

    ctx.restore();

    // 绘制Boss名称
    this.drawBossName(ctx, centerX);
  }

  // 绘制Boss主体
  drawBossBody(ctx, centerX, centerY) {
    const radius = this.width / 2;
    const sides = 6 + Math.floor(this.bossType.id / 3); // 边数随Boss等级增加

    ctx.beginPath();
    for (let i = 0; i < sides; i++) {
      const angle = (Math.PI * 2 / sides) * i - Math.PI / 2 + this.moveTimer * 0.02;
      const x = centerX + Math.cos(angle) * radius;
      const y = centerY + Math.sin(angle) * radius;
      if (i === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    }
    ctx.closePath();

    // 渐变填充
    const gradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, radius);
    gradient.addColorStop(0, this.bossType.glowColor);
    gradient.addColorStop(0.7, this.bossType.color);
    gradient.addColorStop(1, '#000');
    ctx.fillStyle = gradient;
    ctx.fill();

    // 边框
    ctx.strokeStyle = this.bossType.glowColor;
    ctx.lineWidth = 3;
    ctx.stroke();
  }

  // 绘制Boss核心
  drawBossCore(ctx, centerX, centerY) {
    const coreRadius = this.width / 5;
    
    // 脉动效果
    const pulse = 1 + Math.sin(this.moveTimer * 0.1) * 0.1;

    ctx.beginPath();
    ctx.arc(centerX, centerY, coreRadius * pulse, 0, Math.PI * 2);
    ctx.fillStyle = '#fff';
    ctx.fill();

    // 内核
    ctx.beginPath();
    ctx.arc(centerX, centerY, coreRadius * 0.5 * pulse, 0, Math.PI * 2);
    ctx.fillStyle = this.bossType.color;
    ctx.fill();
  }

  // 绘制Boss装饰
  drawBossDecorations(ctx, centerX, centerY) {
    const decorCount = Math.min(this.bossType.id, 8);
    const decorRadius = this.width / 2 - 15;

    for (let i = 0; i < decorCount; i++) {
      const angle = (Math.PI * 2 / decorCount) * i + this.moveTimer * 0.03;
      const x = centerX + Math.cos(angle) * decorRadius;
      const y = centerY + Math.sin(angle) * decorRadius;

      ctx.beginPath();
      ctx.arc(x, y, 8, 0, Math.PI * 2);
      ctx.fillStyle = this.bossType.glowColor;
      ctx.fill();
    }
  }

  // 绘制Boss名称
  drawBossName(ctx, centerX) {
    ctx.fillStyle = this.bossType.glowColor;
    ctx.font = 'bold 14px Arial';
    ctx.textAlign = 'center';
    ctx.fillText(this.bossType.name, centerX, this.y - 10);
    ctx.textAlign = 'left';
  }

  // 更新Boss
  update(playerX, playerY) {
    if (GameGlobal.databus.isGameOver || !this.isActive) {
      return;
    }

    this.moveTimer++;
    this.phaseTimer++;

    // 入场动画
    if (this.isEntering) {
      this.y += 2;
      if (this.y >= this.targetY) {
        this.y = this.targetY;
        this.isEntering = false;
      }
      return;
    }

    // 更新移动
    this.updateMovement(playerX, playerY);

    // 更新攻击
    this.attackTimer++;
    if (this.attackTimer >= this.bossType.attackInterval) {
      this.attackTimer = 0;
      this.performAttack(playerX, playerY);
    }

    // 更新瞬移冷却
    if (this.teleportCooldown > 0) {
      this.teleportCooldown--;
    }
  }

  // 更新移动模式
  updateMovement(playerX, playerY) {
    const pattern = this.bossType.movePattern;

    switch (pattern) {
      case 'horizontal':
        this.moveHorizontal();
        break;
      case 'zigzag':
        this.moveZigzag();
        break;
      case 'circular':
        this.moveCircular();
        break;
      case 'chase':
        this.moveChase(playerX);
        break;
      case 'figure8':
        this.moveFigure8();
        break;
      case 'random':
        this.moveRandom();
        break;
      case 'teleport':
        this.moveTeleport();
        break;
      case 'aggressive':
        this.moveAggressive(playerX, playerY);
        break;
      case 'ultimate':
        this.moveUltimate(playerX);
        break;
      default:
        this.moveHorizontal();
    }

    // 限制在屏幕内
    this.x = Math.max(0, Math.min(this.x, SCREEN_WIDTH - this.width));
    this.y = Math.max(30, Math.min(this.y, SCREEN_HEIGHT / 2 - this.height / 2));
  }

  // 水平移动
  moveHorizontal() {
    this.x += this.speed * this.moveDirection;
    if (this.x <= 0 || this.x >= SCREEN_WIDTH - this.width) {
      this.moveDirection *= -1;
    }
  }

  // Z字形移动
  moveZigzag() {
    this.x += this.speed * this.moveDirection;
    this.y += Math.sin(this.moveTimer * 0.1) * 2;
    if (this.x <= 0 || this.x >= SCREEN_WIDTH - this.width) {
      this.moveDirection *= -1;
    }
  }

  // 圆形移动
  moveCircular() {
    const centerX = SCREEN_WIDTH / 2 - this.width / 2;
    const centerY = 120;
    const radius = 100;
    this.x = centerX + Math.cos(this.moveTimer * 0.02) * radius;
    this.y = centerY + Math.sin(this.moveTimer * 0.02) * radius * 0.5;
  }

  // 追逐玩家
  moveChase(playerX) {
    const targetX = playerX - this.width / 2;
    const dx = targetX - this.x;
    this.x += Math.sign(dx) * Math.min(Math.abs(dx) * 0.05, this.speed);
  }

  // 8字形移动
  moveFigure8() {
    const centerX = SCREEN_WIDTH / 2 - this.width / 2;
    const t = this.moveTimer * 0.015;
    this.x = centerX + Math.sin(t) * 120;
    this.y = 100 + Math.sin(t * 2) * 40;
  }

  // 随机移动
  moveRandom() {
    if (this.moveTimer % 60 === 0) {
      this.targetX = Math.random() * (SCREEN_WIDTH - this.width);
      this.targetY = 50 + Math.random() * 100;
    }
    this.x += (this.targetX - this.x) * 0.05;
    this.y += (this.targetY - this.y) * 0.05;
  }

  // 瞬移
  moveTeleport() {
    this.moveHorizontal();
    if (this.teleportCooldown <= 0 && Math.random() < 0.01) {
      this.x = Math.random() * (SCREEN_WIDTH - this.width);
      this.teleportCooldown = 120;
    }
  }

  // 激进移动
  moveAggressive(playerX, playerY) {
    // 快速接近玩家然后返回
    if (this.phase === 0) {
      this.moveChase(playerX);
      if (this.phaseTimer > 120) {
        this.phase = 1;
        this.phaseTimer = 0;
      }
    } else {
      // 返回顶部
      this.y += (100 - this.y) * 0.05;
      if (this.phaseTimer > 60) {
        this.phase = 0;
        this.phaseTimer = 0;
      }
    }
  }

  // 终极移动模式
  moveUltimate(playerX) {
    // 组合多种移动模式
    const phase = Math.floor(this.moveTimer / 180) % 4;
    switch (phase) {
      case 0:
        this.moveCircular();
        break;
      case 1:
        this.moveChase(playerX);
        break;
      case 2:
        this.moveFigure8();
        break;
      case 3:
        if (this.teleportCooldown <= 0) {
          this.x = Math.random() * (SCREEN_WIDTH - this.width);
          this.teleportCooldown = 60;
        }
        break;
    }
  }

  // 执行攻击
  performAttack(playerX, playerY) {
    const pattern = this.bossType.attackPattern;
    const bullets = [];
    const centerX = this.x + this.width / 2;
    const centerY = this.y + this.height;

    switch (pattern) {
      case 'single':
        bullets.push(this.createBullet(centerX, centerY, 0, this.bossType.bulletSpeed));
        break;

      case 'double':
        bullets.push(this.createBullet(centerX - 20, centerY, 0, this.bossType.bulletSpeed));
        bullets.push(this.createBullet(centerX + 20, centerY, 0, this.bossType.bulletSpeed));
        break;

      case 'spread3':
        for (let i = -1; i <= 1; i++) {
          bullets.push(this.createBullet(centerX, centerY, i * 2, this.bossType.bulletSpeed));
        }
        break;

      case 'spread5':
        for (let i = -2; i <= 2; i++) {
          bullets.push(this.createBullet(centerX, centerY, i * 1.5, this.bossType.bulletSpeed));
        }
        break;

      case 'targeted':
        const dx = playerX - centerX;
        const dy = playerY - centerY;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const vx = (dx / dist) * this.bossType.bulletSpeed;
        const vy = (dy / dist) * this.bossType.bulletSpeed;
        bullets.push({ x: centerX, y: centerY, vx, vy, targeted: true });
        break;

      case 'spiral':
        this.spiralAngle += 0.3;
        const sx = Math.cos(this.spiralAngle) * this.bossType.bulletSpeed;
        const sy = Math.sin(this.spiralAngle) * this.bossType.bulletSpeed;
        bullets.push({ x: centerX, y: centerY, vx: sx, vy: Math.abs(sy) + 2, targeted: true });
        break;

      case 'burst':
        for (let i = 0; i < this.bossType.bulletCount; i++) {
          const angle = (Math.PI * 2 / this.bossType.bulletCount) * i;
          const bvx = Math.cos(angle) * this.bossType.bulletSpeed;
          const bvy = Math.sin(angle) * this.bossType.bulletSpeed;
          bullets.push({ x: centerX, y: centerY, vx: bvx, vy: bvy, targeted: true });
        }
        break;

      case 'wave':
        for (let i = 0; i < this.bossType.bulletCount; i++) {
          const offset = (i - 2) * 30;
          const waveOffset = Math.sin(this.moveTimer * 0.1 + i) * 2;
          bullets.push(this.createBullet(centerX + offset, centerY, waveOffset, this.bossType.bulletSpeed));
        }
        break;

      case 'multi':
        // 组合多种攻击
        const multiPhase = Math.floor(this.moveTimer / 100) % 3;
        if (multiPhase === 0) {
          for (let i = -2; i <= 2; i++) {
            bullets.push(this.createBullet(centerX, centerY, i * 1.5, this.bossType.bulletSpeed));
          }
        } else if (multiPhase === 1) {
          const mdx = playerX - centerX;
          const mdy = playerY - centerY;
          const mdist = Math.sqrt(mdx * mdx + mdy * mdy);
          bullets.push({ x: centerX, y: centerY, vx: (mdx / mdist) * this.bossType.bulletSpeed, vy: (mdy / mdist) * this.bossType.bulletSpeed, targeted: true });
        } else {
          for (let i = 0; i < 8; i++) {
            const angle = (Math.PI * 2 / 8) * i + this.spiralAngle;
            bullets.push({ x: centerX, y: centerY, vx: Math.cos(angle) * this.bossType.bulletSpeed, vy: Math.sin(angle) * this.bossType.bulletSpeed, targeted: true });
          }
          this.spiralAngle += 0.2;
        }
        break;

      case 'ultimate':
        // 终极弹幕 - 多层环形 + 追踪
        for (let i = 0; i < 8; i++) {
          const angle = (Math.PI * 2 / 8) * i + this.spiralAngle;
          bullets.push({ x: centerX, y: centerY, vx: Math.cos(angle) * this.bossType.bulletSpeed, vy: Math.sin(angle) * this.bossType.bulletSpeed, targeted: true });
        }
        for (let i = 0; i < 8; i++) {
          const angle = (Math.PI * 2 / 8) * i + this.spiralAngle + Math.PI / 8;
          bullets.push({ x: centerX, y: centerY, vx: Math.cos(angle) * (this.bossType.bulletSpeed * 0.7), vy: Math.sin(angle) * (this.bossType.bulletSpeed * 0.7), targeted: true });
        }
        this.spiralAngle += 0.15;
        break;

      default:
        bullets.push(this.createBullet(centerX, centerY, 0, this.bossType.bulletSpeed));
    }

    // 将子弹添加到游戏中
    bullets.forEach(bullet => {
      GameGlobal.databus.addBossBullet(bullet);
    });
  }

  // 创建简单子弹数据
  createBullet(x, y, vx, vy) {
    return { x, y, vx, vy, targeted: false };
  }

  destroy() {
    this.isActive = false;
    this.playAnimation();
    GameGlobal.musicManager.playExplosion();
    // 连续震动表示Boss被击败
    wx.vibrateShort({ type: 'heavy' });
    setTimeout(() => wx.vibrateShort({ type: 'heavy' }), 100);
    setTimeout(() => wx.vibrateShort({ type: 'heavy' }), 200);
    this.on('stopAnimation', () => this.remove.bind(this));
  }

  remove() {
    this.isActive = false;
    this.visible = false;
    GameGlobal.databus.removeBoss();
  }
}

