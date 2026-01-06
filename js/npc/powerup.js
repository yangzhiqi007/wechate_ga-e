import Sprite from '../base/sprite';
import { SCREEN_WIDTH, SCREEN_HEIGHT } from '../render';

const POWERUP_WIDTH = 40;
const POWERUP_HEIGHT = 40;

// 道具类型
export const POWERUP_TYPES = {
  // 威力提升道具
  POWER: {
    type: 'power',
    color: '#ff6600',
    innerColor: '#ffcc00',
    symbol: 'P',
    effect: 'power',
  },
};

export default class PowerUp extends Sprite {
  speed = 2;
  powerUpType = POWERUP_TYPES.POWER;
  animOffset = 0; // 用于浮动动画

  constructor() {
    // 道具不使用图片，使用绘制
    super('', POWERUP_WIDTH, POWERUP_HEIGHT);
  }

  init(x, y, type = POWERUP_TYPES.POWER) {
    this.x = x;
    this.y = y;
    this.powerUpType = type;
    this.width = POWERUP_WIDTH;
    this.height = POWERUP_HEIGHT;
    this.speed = 2;
    this.animOffset = 0;
    this.isActive = true;
    this.visible = true;
  }

  // 自定义渲染道具
  render(ctx) {
    if (!this.visible) return;

    const centerX = this.x + this.width / 2;
    const centerY = this.y + this.height / 2;
    const radius = this.width / 2;

    // 浮动动画
    const floatOffset = Math.sin(this.animOffset) * 3;

    ctx.save();

    // 外发光效果
    ctx.shadowColor = this.powerUpType.color;
    ctx.shadowBlur = 20;

    // 绘制外圈
    ctx.beginPath();
    ctx.arc(centerX, centerY + floatOffset, radius, 0, Math.PI * 2);
    ctx.fillStyle = this.powerUpType.color;
    ctx.fill();

    // 绘制内圈
    ctx.beginPath();
    ctx.arc(centerX, centerY + floatOffset, radius * 0.7, 0, Math.PI * 2);
    ctx.fillStyle = this.powerUpType.innerColor;
    ctx.fill();

    // 绘制符号
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 20px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(this.powerUpType.symbol, centerX, centerY + floatOffset);

    // 绘制旋转光环
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    const startAngle = this.animOffset * 2;
    ctx.arc(centerX, centerY + floatOffset, radius + 3, startAngle, startAngle + Math.PI);
    ctx.stroke();

    ctx.restore();
  }

  update() {
    if (GameGlobal.databus.isGameOver) {
      return;
    }

    // 缓慢下落
    this.y += this.speed;

    // 浮动动画
    this.animOffset += 0.1;

    // 超出屏幕销毁
    if (this.y > SCREEN_HEIGHT + this.height) {
      this.remove();
    }
  }

  // 被玩家拾取时触发
  collect() {
    this.isActive = false;
    this.visible = false;

    // 增加玩家威力
    if (this.powerUpType.effect === 'power') {
      GameGlobal.databus.increasePower();
    }

    // 播放拾取音效（如果有的话）
    wx.vibrateShort({
      type: 'light'
    });

    this.remove();
  }

  remove() {
    this.isActive = false;
    this.visible = false;
    GameGlobal.databus.removePowerUp(this);
  }
}

