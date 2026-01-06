import './render'; // 初始化Canvas
import Player from './player/index'; // 导入玩家类
import Enemy, { ENEMY_TYPES } from './npc/enemy'; // 导入敌机类
import Boss, { getBossForLevel } from './npc/boss'; // 导入Boss类
import PowerUp, { POWERUP_TYPES } from './npc/powerup'; // 导入道具类
import BackGround from './runtime/background'; // 导入背景类
import GameInfo from './runtime/gameinfo'; // 导入游戏UI类
import Music from './runtime/music'; // 导入音乐类
import DataBus from './databus'; // 导入数据类，用于管理游戏状态和数据

const ENEMY_GENERATE_INTERVAL = 30;
const ctx = canvas.getContext('2d'); // 获取canvas的2D绘图上下文;

GameGlobal.databus = new DataBus(); // 全局数据管理，用于管理游戏状态和数据
GameGlobal.musicManager = new Music(); // 全局音乐管理实例

/**
 * 游戏主函数
 */
export default class Main {
  aniId = 0; // 用于存储动画帧的ID
  bg = new BackGround(); // 创建背景
  player = new Player(); // 创建玩家
  gameInfo = new GameInfo(); // 创建游戏UI显示

  constructor() {
    // 当开始游戏被点击时，重新开始游戏
    this.gameInfo.on('restart', this.start.bind(this));

    // 开始游戏
    this.start();
  }

  /**
   * 开始或重启游戏
   */
  start() {
    GameGlobal.databus.reset(); // 重置数据
    this.player.init(); // 重置玩家状态
    cancelAnimationFrame(this.aniId); // 清除上一局的动画
    this.aniId = requestAnimationFrame(this.loop.bind(this)); // 开始新的动画循环
  }

  /**
   * 根据当前关卡获取敌人类型配置
   * 不同关卡有不同的敌人出现概率
   */
  getEnemyTypeForLevel(level) {
    const random = Math.random() * 100;

    // 道具怪固定概率出现（5%-10%根据关卡）
    const powerUpChance = Math.min(5 + level, 12);
    if (random < powerUpChance) {
      return ENEMY_TYPES.POWERUP;
    }

    // 根据关卡调整敌人类型
    if (level <= 2) {
      // 第1-2关：主要是普通怪，少量快速怪
      if (random < 80) return ENEMY_TYPES.NORMAL;
      return ENEMY_TYPES.FAST;
    } else if (level <= 4) {
      // 第3-4关：增加坦克怪
      if (random < 50) return ENEMY_TYPES.NORMAL;
      if (random < 75) return ENEMY_TYPES.FAST;
      return ENEMY_TYPES.TANK;
    } else if (level <= 6) {
      // 第5-6关：增加精英怪
      if (random < 35) return ENEMY_TYPES.NORMAL;
      if (random < 55) return ENEMY_TYPES.FAST;
      if (random < 80) return ENEMY_TYPES.TANK;
      return ENEMY_TYPES.ELITE;
    } else {
      // 第7关及以后：全类型，高难度配置
      if (random < 25) return ENEMY_TYPES.NORMAL;
      if (random < 45) return ENEMY_TYPES.FAST;
      if (random < 70) return ENEMY_TYPES.TANK;
      return ENEMY_TYPES.ELITE;
    }
  }

  /**
   * 根据关卡调整敌人生成频率
   */
  getEnemyGenerateInterval() {
    const level = GameGlobal.databus.level;
    // 随着关卡提升，生成间隔缩短（最低15帧）
    return Math.max(15, ENEMY_GENERATE_INTERVAL - (level - 1) * 2);
  }

  /**
   * 随着帧数变化的敌机生成逻辑
   * Boss战时不生成敌机
   */
  enemyGenerate() {
    // Boss战或显示警告时不生成敌人
    if (GameGlobal.databus.isBossFight || GameGlobal.databus.showBossWarning) {
      return;
    }

    const interval = this.getEnemyGenerateInterval();

    // 按照间隔生成敌机
    if (GameGlobal.databus.frame % interval === 0) {
      const level = GameGlobal.databus.level;
      const enemyType = this.getEnemyTypeForLevel(level);

      const enemy = GameGlobal.databus.pool.getItemByClass('enemy', Enemy);
      enemy.init(enemyType);
      GameGlobal.databus.enemys.push(enemy);
    }
  }

  /**
   * 生成Boss
   */
  spawnBoss() {
    const level = GameGlobal.databus.level;
    const bossType = getBossForLevel(level);

    const boss = new Boss();
    boss.init(bossType);
    GameGlobal.databus.boss = boss;
    GameGlobal.databus.startBossFight();

    console.log(`Boss出现: ${bossType.name}`);
  }

  /**
   * 在敌人位置生成道具
   */
  spawnPowerUp(x, y) {
    const powerUp = GameGlobal.databus.pool.getItemByClass('powerup', PowerUp);
    powerUp.init(x, y, POWERUP_TYPES.POWER);
    GameGlobal.databus.powerUps.push(powerUp);
  }

  /**
   * 全局碰撞检测
   */
  collisionDetection() {
    // 检测子弹与敌机的碰撞
    GameGlobal.databus.bullets.forEach((bullet) => {
      for (let i = 0, il = GameGlobal.databus.enemys.length; i < il; i++) {
        const enemy = GameGlobal.databus.enemys[i];

        if (enemy.isCollideWith(bullet)) {
          bullet.destroy();

          const isDead = enemy.takeDamage(1);

          if (isDead) {
            if (enemy.dropsPowerUp) {
              this.spawnPowerUp(
                enemy.x + enemy.width / 2 - 20,
                enemy.y + enemy.height / 2
              );
            }

            enemy.destroy();
            GameGlobal.databus.score += enemy.enemyType.score;

            // 检查是否应该生成Boss
            GameGlobal.databus.onEnemyKilled();
          }
          break;
        }
      }
    });

    // 检测子弹与Boss的碰撞
    if (GameGlobal.databus.boss && GameGlobal.databus.boss.isActive && !GameGlobal.databus.boss.isEntering) {
      GameGlobal.databus.bullets.forEach((bullet) => {
        if (GameGlobal.databus.boss && GameGlobal.databus.boss.isCollideWith(bullet)) {
          bullet.destroy();

          const isDead = GameGlobal.databus.boss.takeDamage(1);

          if (isDead) {
            // Boss被击败，掉落3个威力道具
            const bossX = GameGlobal.databus.boss.x + GameGlobal.databus.boss.width / 2;
            const bossY = GameGlobal.databus.boss.y + GameGlobal.databus.boss.height / 2;
            this.spawnPowerUp(bossX - 50, bossY);
            this.spawnPowerUp(bossX, bossY);
            this.spawnPowerUp(bossX + 50, bossY);

            GameGlobal.databus.score += GameGlobal.databus.boss.bossType.score;
            GameGlobal.databus.boss.destroy();
            GameGlobal.databus.onBossDefeated();
          }
        }
      });
    }

    // 检测玩家与道具的碰撞（拾取道具）
    for (let i = GameGlobal.databus.powerUps.length - 1; i >= 0; i--) {
      const powerUp = GameGlobal.databus.powerUps[i];

      if (powerUp.isActive && this.player.isCollideWith(powerUp)) {
        powerUp.collect();
      }
    }

    // 检测玩家与敌机的碰撞
    for (let i = 0, il = GameGlobal.databus.enemys.length; i < il; i++) {
      const enemy = GameGlobal.databus.enemys[i];

      if (this.player.isCollideWith(enemy)) {
        this.player.destroy();
        GameGlobal.databus.gameOver();
        break;
      }
    }

    // 检测玩家与Boss的碰撞
    if (GameGlobal.databus.boss && GameGlobal.databus.boss.isActive) {
      if (this.player.isCollideWith(GameGlobal.databus.boss)) {
        this.player.destroy();
        GameGlobal.databus.gameOver();
      }
    }

    // 检测玩家与Boss子弹的碰撞
    for (let i = 0, il = GameGlobal.databus.bossBullets.length; i < il; i++) {
      const bullet = GameGlobal.databus.bossBullets[i];

      if (bullet.isActive && this.player.isCollideWith(bullet)) {
        this.player.destroy();
        GameGlobal.databus.gameOver();
        break;
      }
    }
  }

  /**
   * canvas重绘函数
   * 每一帧重新绘制所有的需要展示的元素
   */
  render() {
    ctx.clearRect(0, 0, canvas.width, canvas.height); // 清空画布

    this.bg.render(ctx); // 绘制背景
    this.player.render(ctx); // 绘制玩家飞机
    GameGlobal.databus.bullets.forEach((item) => item.render(ctx)); // 绘制所有子弹
    GameGlobal.databus.enemys.forEach((item) => item.render(ctx)); // 绘制所有敌机
    GameGlobal.databus.powerUps.forEach((item) => item.render(ctx)); // 绘制所有道具
    GameGlobal.databus.bossBullets.forEach((item) => item.render(ctx)); // 绘制Boss子弹

    // 绘制Boss
    if (GameGlobal.databus.boss && GameGlobal.databus.boss.visible) {
      GameGlobal.databus.boss.render(ctx);
    }

    this.gameInfo.render(ctx); // 绘制游戏UI

    GameGlobal.databus.animations.forEach((ani) => {
      if (ani.isPlaying) {
        ani.aniRender(ctx);
      }
    }); // 绘制所有动画
  }

  // 游戏逻辑更新主函数
  update() {
    GameGlobal.databus.frame++; // 增加帧数

    if (GameGlobal.databus.isGameOver) {
      return;
    }

    // 更新Boss警告计时器
    if (GameGlobal.databus.showBossWarning) {
      GameGlobal.databus.bossWarningTimer--;
      if (GameGlobal.databus.bossWarningTimer <= 0) {
        this.spawnBoss();
      }
      // 警告期间清除敌人
      GameGlobal.databus.enemys.forEach(enemy => {
        enemy.remove();
      });
      return;
    }

    this.bg.update(); // 更新背景
    this.player.update(); // 更新玩家

    // 更新所有子弹
    GameGlobal.databus.bullets.forEach((item) => item.update());
    // 更新所有敌机
    GameGlobal.databus.enemys.forEach((item) => item.update());
    // 更新所有道具
    GameGlobal.databus.powerUps.forEach((item) => item.update());
    // 更新Boss子弹
    GameGlobal.databus.bossBullets.forEach((item) => item.update());

    // 更新Boss
    if (GameGlobal.databus.boss && GameGlobal.databus.boss.isActive) {
      GameGlobal.databus.boss.update(
        this.player.x + this.player.width / 2,
        this.player.y + this.player.height / 2
      );
    }

    this.enemyGenerate(); // 生成敌机
    this.collisionDetection(); // 检测碰撞
  }

  // 实现游戏帧循环
  loop() {
    this.update(); // 更新游戏逻辑
    this.render(); // 渲染游戏画面

    // 请求下一帧动画
    this.aniId = requestAnimationFrame(this.loop.bind(this));
  }
}
