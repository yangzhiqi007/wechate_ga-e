import Sprite from '../base/sprite';
import { SCREEN_WIDTH, SCREEN_HEIGHT } from '../render';

const BULLET_WIDTH = 12;
const BULLET_HEIGHT = 12;

export default class BossBullet extends Sprite {
  vx = 0; // X方向速度
  vy = 5; // Y方向速度
  targeted = false; // 是否是追踪型子弹

  constructor() {
    super('', BULLET_WIDTH, BULLET_HEIGHT);
  }

  init(bulletData) {
    this.x = bulletData.x - BULLET_WIDTH / 2;
    this.y = bulletData.y;
    this.vx = bulletData.vx || 0;
    this.vy = bulletData.vy || 5;
    this.targeted = bulletData.targeted || false;
    this.isActive = true;
    this.visible = true;
  }

  // 自定义渲染子弹
  render(ctx) {
    if (!this.visible) return;

    const centerX = this.x + this.width / 2;
    const centerY = this.y + this.height / 2;

    ctx.save();

    // 发光效果
    ctx.shadowColor = this.targeted ? '#ff0000' : '#ff8800';
    ctx.shadowBlur = 10;

    // 绘制子弹主体
    ctx.beginPath();
    ctx.arc(centerX, centerY, this.width / 2, 0, Math.PI * 2);
    
    // 渐变填充
    const gradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, this.width / 2);
    if (this.targeted) {
      gradient.addColorStop(0, '#ffffff');
      gradient.addColorStop(0.5, '#ff4444');
      gradient.addColorStop(1, '#880000');
    } else {
      gradient.addColorStop(0, '#ffffff');
      gradient.addColorStop(0.5, '#ffaa00');
      gradient.addColorStop(1, '#884400');
    }
    ctx.fillStyle = gradient;
    ctx.fill();

    ctx.restore();
  }

  update() {
    if (GameGlobal.databus.isGameOver) {
      return;
    }

    this.x += this.vx;
    this.y += this.vy;

    // 超出屏幕销毁
    if (
      this.x < -this.width ||
      this.x > SCREEN_WIDTH + this.width ||
      this.y < -this.height ||
      this.y > SCREEN_HEIGHT + this.height
    ) {
      this.destroy();
    }
  }

  destroy() {
    this.isActive = false;
    this.remove();
  }

  remove() {
    this.isActive = false;
    this.visible = false;
    GameGlobal.databus.removeBossBullet(this);
  }
}

