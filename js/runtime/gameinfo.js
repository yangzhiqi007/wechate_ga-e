import Emitter from '../libs/tinyemitter';
import { SCREEN_WIDTH, SCREEN_HEIGHT } from '../render';

const atlas = wx.createImage();
atlas.src = 'images/Common.png';

export default class GameInfo extends Emitter {
  constructor() {
    super();

    this.btnArea = {
      startX: SCREEN_WIDTH / 2 - 40,
      startY: SCREEN_HEIGHT / 2 - 100 + 180,
      endX: SCREEN_WIDTH / 2 + 50,
      endY: SCREEN_HEIGHT / 2 - 100 + 255,
    };

    // 绑定触摸事件
    wx.onTouchStart(this.touchEventHandler.bind(this));
  }

  setFont(ctx, size = 20) {
    ctx.fillStyle = '#ffffff';
    ctx.font = `${size}px Arial`;
  }

  render(ctx) {
    this.renderGameScore(ctx, GameGlobal.databus.score); // 绘制当前分数
    this.renderPowerLevel(ctx); // 绘制威力等级
    this.renderLevel(ctx); // 绘制关卡信息
    this.renderProgress(ctx); // 绘制关卡进度

    // Boss警告
    if (GameGlobal.databus.showBossWarning) {
      this.renderBossWarning(ctx);
    }

    // Boss血条
    if (GameGlobal.databus.boss && GameGlobal.databus.boss.isActive) {
      this.renderBossHealth(ctx);
    }

    // 游戏结束时显示游戏结束画面
    if (GameGlobal.databus.isGameOver) {
      this.renderGameOver(ctx, GameGlobal.databus.score);
    }
  }

  renderGameScore(ctx, score) {
    this.setFont(ctx);
    ctx.fillText(`分数: ${score}`, 10, 30);
  }

  // 绘制威力等级
  renderPowerLevel(ctx) {
    const powerLevel = GameGlobal.databus.powerLevel;
    const maxPower = GameGlobal.databus.maxPowerLevel;

    const barX = 10;
    const barY = 50;
    const barWidth = 120;
    const barHeight = 20;

    // 背景
    ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
    ctx.fillRect(barX, barY, barWidth, barHeight);

    // 威力条
    const powerPercent = powerLevel / maxPower;
    const gradient = ctx.createLinearGradient(barX, barY, barX + barWidth * powerPercent, barY);
    gradient.addColorStop(0, '#ff6600');
    gradient.addColorStop(1, '#ffcc00');
    ctx.fillStyle = gradient;
    ctx.fillRect(barX, barY, barWidth * powerPercent, barHeight);

    // 边框
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 1;
    ctx.strokeRect(barX, barY, barWidth, barHeight);

    // 威力文字
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 14px Arial';
    ctx.textAlign = 'center';
    ctx.fillText(`威力 x${powerLevel}`, barX + barWidth / 2, barY + 15);
    ctx.textAlign = 'left';

    // 满级显示MAX
    if (powerLevel >= maxPower) {
      ctx.fillStyle = '#ffff00';
      ctx.font = 'bold 12px Arial';
      ctx.fillText('MAX!', barX + barWidth + 5, barY + 15);
    }
  }

  // 绘制关卡信息
  renderLevel(ctx) {
    const level = GameGlobal.databus.level;
    ctx.fillStyle = '#00ffff';
    ctx.font = 'bold 16px Arial';
    ctx.textAlign = 'right';
    ctx.fillText(`第 ${level} 关`, SCREEN_WIDTH - 10, 30);
    ctx.textAlign = 'left';
  }

  // 绘制关卡进度（击杀进度）
  renderProgress(ctx) {
    // Boss战时不显示进度条
    if (GameGlobal.databus.isBossFight || GameGlobal.databus.showBossWarning) {
      return;
    }

    const killed = GameGlobal.databus.enemiesKilled;
    const total = GameGlobal.databus.enemiesPerLevel;
    const progress = Math.min(killed / total, 1);

    const barX = SCREEN_WIDTH - 130;
    const barY = 45;
    const barWidth = 120;
    const barHeight = 12;

    // 背景
    ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
    ctx.fillRect(barX, barY, barWidth, barHeight);

    // 进度条
    const gradient = ctx.createLinearGradient(barX, barY, barX + barWidth * progress, barY);
    gradient.addColorStop(0, '#00ff88');
    gradient.addColorStop(1, '#88ffcc');
    ctx.fillStyle = gradient;
    ctx.fillRect(barX, barY, barWidth * progress, barHeight);

    // 边框
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 1;
    ctx.strokeRect(barX, barY, barWidth, barHeight);

    // 进度文字
    ctx.fillStyle = '#fff';
    ctx.font = '10px Arial';
    ctx.textAlign = 'center';
    ctx.fillText(`${killed}/${total}`, barX + barWidth / 2, barY + 10);
    ctx.textAlign = 'left';
  }

  // 绘制Boss警告
  renderBossWarning(ctx) {
    const timer = GameGlobal.databus.bossWarningTimer;
    const flash = Math.floor(timer / 10) % 2 === 0;

    // 全屏红色遮罩
    ctx.fillStyle = `rgba(255, 0, 0, ${flash ? 0.3 : 0.1})`;
    ctx.fillRect(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT);

    // 警告文字
    ctx.save();
    ctx.fillStyle = flash ? '#ff0000' : '#ff6600';
    ctx.font = 'bold 40px Arial';
    ctx.textAlign = 'center';
    ctx.shadowColor = '#ff0000';
    ctx.shadowBlur = 20;

    ctx.fillText('⚠️ WARNING ⚠️', SCREEN_WIDTH / 2, SCREEN_HEIGHT / 2 - 50);

    ctx.font = 'bold 30px Arial';
    ctx.fillStyle = '#ffffff';
    ctx.fillText('BOSS 即将出现!', SCREEN_WIDTH / 2, SCREEN_HEIGHT / 2 + 10);

    const level = GameGlobal.databus.level;
    ctx.font = 'bold 24px Arial';
    ctx.fillStyle = '#ffff00';
    ctx.fillText(`第 ${level} 关 BOSS`, SCREEN_WIDTH / 2, SCREEN_HEIGHT / 2 + 50);

    ctx.textAlign = 'left';
    ctx.restore();
  }

  // 绘制Boss血条
  renderBossHealth(ctx) {
    const boss = GameGlobal.databus.boss;
    if (!boss) return;

    const barX = 50;
    const barY = SCREEN_HEIGHT - 40;
    const barWidth = SCREEN_WIDTH - 100;
    const barHeight = 25;

    // 血条背景
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.fillRect(barX - 5, barY - 5, barWidth + 10, barHeight + 10);

    // 血条边框
    ctx.strokeStyle = boss.bossType.glowColor;
    ctx.lineWidth = 2;
    ctx.strokeRect(barX - 5, barY - 5, barWidth + 10, barHeight + 10);

    // 血量
    const hpPercent = boss.hp / boss.maxHp;
    const gradient = ctx.createLinearGradient(barX, barY, barX + barWidth * hpPercent, barY);
    gradient.addColorStop(0, boss.bossType.color);
    gradient.addColorStop(1, boss.bossType.glowColor);
    ctx.fillStyle = gradient;
    ctx.fillRect(barX, barY, barWidth * hpPercent, barHeight);

    // 血条分隔线
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.lineWidth = 1;
    for (let i = 1; i < 10; i++) {
      const x = barX + (barWidth / 10) * i;
      ctx.beginPath();
      ctx.moveTo(x, barY);
      ctx.lineTo(x, barY + barHeight);
      ctx.stroke();
    }

    // Boss名称
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 14px Arial';
    ctx.textAlign = 'center';
    ctx.fillText(boss.bossType.name, SCREEN_WIDTH / 2, barY + 17);

    // HP数值
    ctx.font = '12px Arial';
    ctx.textAlign = 'right';
    ctx.fillText(`${boss.hp} / ${boss.maxHp}`, barX + barWidth - 5, barY + 17);

    ctx.textAlign = 'left';
  }

  renderGameOver(ctx, score) {
    this.drawGameOverImage(ctx);
    this.drawGameOverText(ctx, score);
    this.drawRestartButton(ctx);
  }

  drawGameOverImage(ctx) {
    ctx.drawImage(
      atlas,
      0,
      0,
      119,
      108,
      SCREEN_WIDTH / 2 - 150,
      SCREEN_HEIGHT / 2 - 100,
      300,
      300
    );
  }

  drawGameOverText(ctx, score) {
    this.setFont(ctx);
    ctx.textAlign = 'center';

    ctx.fillText(
      '游戏结束',
      SCREEN_WIDTH / 2,
      SCREEN_HEIGHT / 2 - 100 + 50
    );
    ctx.fillText(
      `得分: ${score}`,
      SCREEN_WIDTH / 2,
      SCREEN_HEIGHT / 2 - 100 + 80
    );
    ctx.fillText(
      `最高关卡: 第 ${GameGlobal.databus.level} 关`,
      SCREEN_WIDTH / 2,
      SCREEN_HEIGHT / 2 - 100 + 110
    );
    ctx.fillText(
      `最终威力: x${GameGlobal.databus.powerLevel}`,
      SCREEN_WIDTH / 2,
      SCREEN_HEIGHT / 2 - 100 + 140
    );

    ctx.textAlign = 'left';
  }

  drawRestartButton(ctx) {
    ctx.drawImage(
      atlas,
      120,
      6,
      39,
      24,
      SCREEN_WIDTH / 2 - 60,
      SCREEN_HEIGHT / 2 - 100 + 180,
      120,
      40
    );
    ctx.textAlign = 'center';
    ctx.fillText(
      '重新开始',
      SCREEN_WIDTH / 2,
      SCREEN_HEIGHT / 2 - 100 + 205
    );
    ctx.textAlign = 'left';
  }

  touchEventHandler(event) {
    const { clientX, clientY } = event.touches[0];

    if (GameGlobal.databus.isGameOver) {
      if (
        clientX >= this.btnArea.startX &&
        clientX <= this.btnArea.endX &&
        clientY >= this.btnArea.startY &&
        clientY <= this.btnArea.endY
      ) {
        this.emit('restart');
      }
    }
  }
}
