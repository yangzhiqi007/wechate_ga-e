import Pool from './base/pool';

let instance;

// 最大威力倍数
const MAX_POWER_LEVEL = 5;
// 每关需要击杀的敌人数量才会出现Boss
const ENEMIES_PER_LEVEL = 30;

/**
 * 全局状态管理器
 * 负责管理游戏的状态，包括帧数、分数、子弹、敌人和动画等
 */
export default class DataBus {
  // 直接在类中定义实例属性
  enemys = []; // 存储敌人
  bullets = []; // 存储子弹
  powerUps = []; // 存储道具
  bossBullets = []; // 存储Boss子弹
  animations = []; // 存储动画
  frame = 0; // 当前帧数
  score = 0; // 当前分数
  isGameOver = false; // 游戏是否结束
  pool = new Pool(); // 初始化对象池

  // 威力系统
  powerLevel = 1; // 当前威力等级 (1-5)
  maxPowerLevel = MAX_POWER_LEVEL; // 最大威力等级

  // 关卡系统
  level = 1; // 当前关卡
  enemiesKilled = 0; // 当前关卡击杀的敌人数量
  enemiesPerLevel = ENEMIES_PER_LEVEL; // 每关需要击杀的敌人数

  // Boss系统
  boss = null; // 当前Boss
  isBossFight = false; // 是否正在Boss战
  bossDefeated = false; // Boss是否被击败
  showBossWarning = false; // 显示Boss警告
  bossWarningTimer = 0; // Boss警告计时器

  constructor() {
    // 确保单例模式
    if (instance) return instance;

    instance = this;
  }

  // 重置游戏状态
  reset() {
    this.frame = 0;
    this.score = 0;
    this.bullets = [];
    this.enemys = [];
    this.powerUps = [];
    this.bossBullets = [];
    this.animations = [];
    this.isGameOver = false;
    this.powerLevel = 1;
    this.level = 1;
    this.enemiesKilled = 0;
    this.boss = null;
    this.isBossFight = false;
    this.bossDefeated = false;
    this.showBossWarning = false;
    this.bossWarningTimer = 0;
  }

  // 游戏结束
  gameOver() {
    this.isGameOver = true;
  }

  /**
   * 增加威力等级
   * 最大增加到5倍
   */
  increasePower() {
    if (this.powerLevel < this.maxPowerLevel) {
      this.powerLevel++;
      console.log(`威力提升! 当前威力等级: ${this.powerLevel}`);
    } else {
      this.score += 10;
      console.log('威力已满级! 获得额外分数奖励');
    }
  }

  /**
   * 敌人被击杀时调用
   * 返回是否应该生成Boss
   */
  onEnemyKilled() {
    this.enemiesKilled++;

    // 检查是否达到Boss战条件
    if (this.enemiesKilled >= this.enemiesPerLevel && !this.isBossFight && !this.showBossWarning) {
      this.showBossWarning = true;
      this.bossWarningTimer = 120; // 显示警告2秒
      return true;
    }
    return false;
  }

  /**
   * 开始Boss战
   */
  startBossFight() {
    this.isBossFight = true;
    this.showBossWarning = false;
    // 清除所有普通敌人
    this.enemys.forEach(enemy => {
      enemy.visible = false;
      enemy.isActive = false;
    });
    this.enemys = [];
  }

  /**
   * Boss被击败
   */
  onBossDefeated() {
    this.bossDefeated = true;
    this.isBossFight = false;
    this.boss = null;
    // 清除所有Boss子弹
    this.bossBullets = [];
    // 进入下一关
    this.level++;
    this.enemiesKilled = 0;
    this.bossDefeated = false;
    console.log(`恭喜! 进入第 ${this.level} 关!`);
  }

  /**
   * 添加Boss子弹
   */
  addBossBullet(bulletData) {
    const BossBullet = require('./npc/bossBullet').default;
    const bullet = this.pool.getItemByClass('bossBullet', BossBullet);
    bullet.init(bulletData);
    this.bossBullets.push(bullet);
  }

  /**
   * 回收敌人，进入对象池
   */
  removeEnemy(enemy) {
    const index = this.enemys.indexOf(enemy);
    if (index > -1) {
      const temp = this.enemys.splice(index, 1);
      if (temp.length) {
        this.pool.recover('enemy', enemy);
      }
    }
  }

  /**
   * 回收子弹，进入对象池
   */
  removeBullets(bullet) {
    const index = this.bullets.indexOf(bullet);
    if (index > -1) {
      const temp = this.bullets.splice(index, 1);
      if (temp.length) {
        this.pool.recover('bullet', bullet);
      }
    }
  }

  /**
   * 回收道具，进入对象池
   */
  removePowerUp(powerUp) {
    const index = this.powerUps.indexOf(powerUp);
    if (index > -1) {
      const temp = this.powerUps.splice(index, 1);
      if (temp.length) {
        this.pool.recover('powerup', powerUp);
      }
    }
  }

  /**
   * 回收Boss子弹，进入对象池
   */
  removeBossBullet(bullet) {
    const index = this.bossBullets.indexOf(bullet);
    if (index > -1) {
      const temp = this.bossBullets.splice(index, 1);
      if (temp.length) {
        this.pool.recover('bossBullet', bullet);
      }
    }
  }

  /**
   * 移除Boss
   */
  removeBoss() {
    this.boss = null;
  }
}
