import Animation from '../base/animation';
import { SCREEN_WIDTH, SCREEN_HEIGHT } from '../render';

const ENEMY_IMG_SRC = 'images/enemy.png';
const EXPLO_IMG_PREFIX = 'images/explosion';

// 敌人类型配置
export const ENEMY_TYPES = {
  // 普通敌人 - 基础敌人
  NORMAL: {
    type: 'normal',
    width: 60,
    height: 60,
    speedMin: 3,
    speedMax: 6,
    hp: 1,
    score: 1,
    color: null, // 使用原始图片
  },
  // 快速敌人 - 速度快但血量少
  FAST: {
    type: 'fast',
    width: 45,
    height: 45,
    speedMin: 7,
    speedMax: 12,
    hp: 1,
    score: 2,
    color: '#00ff00', // 绿色光晕
  },
  // 坦克敌人 - 血量厚移动慢
  TANK: {
    type: 'tank',
    width: 80,
    height: 80,
    speedMin: 1,
    speedMax: 3,
    hp: 3,
    score: 5,
    color: '#ff0000', // 红色光晕
  },
  // 精英敌人 - 更强大
  ELITE: {
    type: 'elite',
    width: 70,
    height: 70,
    speedMin: 4,
    speedMax: 7,
    hp: 5,
    score: 10,
    color: '#ff00ff', // 紫色光晕
  },
  // 道具掉落怪 - 击杀后掉落威力提升道具
  POWERUP: {
    type: 'powerup',
    width: 55,
    height: 55,
    speedMin: 2,
    speedMax: 4,
    hp: 2,
    score: 3,
    color: '#ffff00', // 金色光晕
    dropsPowerUp: true,
  },
};

export default class Enemy extends Animation {
  speed = 3;
  hp = 1;
  maxHp = 1;
  enemyType = ENEMY_TYPES.NORMAL;
  dropsPowerUp = false;

  constructor() {
    super(ENEMY_IMG_SRC, 60, 60);
  }

  init(type = ENEMY_TYPES.NORMAL) {
    this.enemyType = type;
    this.width = type.width;
    this.height = type.height;
    this.speed = Math.random() * (type.speedMax - type.speedMin) + type.speedMin;
    this.hp = type.hp;
    this.maxHp = type.hp;
    this.dropsPowerUp = type.dropsPowerUp || false;

    this.x = this.getRandomX();
    this.y = -this.height;

    this.isActive = true;
    this.visible = true;
    // 设置爆炸动画
    this.initExplosionAnimation();
  }

  // 生成随机 X 坐标
  getRandomX() {
    return Math.floor(Math.random() * (SCREEN_WIDTH - this.width));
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
      return true; // 已死亡
    }
    return false; // 还活着
  }

  // 渲染敌人
  render(ctx) {
    if (!this.visible) return;

    // 绘制类型光晕效果
    if (this.enemyType.color) {
      ctx.save();
      ctx.shadowColor = this.enemyType.color;
      ctx.shadowBlur = 15;
      ctx.drawImage(this.img, this.x, this.y, this.width, this.height);
      ctx.restore();
    } else {
      ctx.drawImage(this.img, this.x, this.y, this.width, this.height);
    }

    // 如果血量大于1，显示血条
    if (this.maxHp > 1) {
      this.renderHealthBar(ctx);
    }
  }

  // 绘制血条
  renderHealthBar(ctx) {
    const barWidth = this.width;
    const barHeight = 5;
    const barX = this.x;
    const barY = this.y - 10;

    // 背景
    ctx.fillStyle = '#333';
    ctx.fillRect(barX, barY, barWidth, barHeight);

    // 血量
    const hpPercent = this.hp / this.maxHp;
    ctx.fillStyle = hpPercent > 0.5 ? '#00ff00' : hpPercent > 0.25 ? '#ffff00' : '#ff0000';
    ctx.fillRect(barX, barY, barWidth * hpPercent, barHeight);
  }

  // 每一帧更新敌人位置
  update() {
    if (GameGlobal.databus.isGameOver) {
      return;
    }

    this.y += this.speed;

    // 对象回收
    if (this.y > SCREEN_HEIGHT + this.height) {
      this.remove();
    }
  }

  destroy() {
    this.isActive = false;
    // 播放销毁动画后移除
    this.playAnimation();
    GameGlobal.musicManager.playExplosion(); // 播放爆炸音效
    wx.vibrateShort({
      type: 'light'
    }); // 轻微震动
    this.on('stopAnimation', () => this.remove.bind(this));
  }

  remove() {
    this.isActive = false;
    this.visible = false;
    GameGlobal.databus.removeEnemy(this);
  }
}
