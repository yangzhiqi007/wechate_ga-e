import Animation from '../base/animation';
import { SCREEN_WIDTH, SCREEN_HEIGHT } from '../render';
import Bullet from './bullet';

// 玩家相关常量设置
const PLAYER_IMG_SRC = 'images/hero.png';
const PLAYER_WIDTH = 80;
const PLAYER_HEIGHT = 80;
const EXPLO_IMG_PREFIX = 'images/explosion';
const PLAYER_SHOOT_INTERVAL = 20;

export default class Player extends Animation {
  constructor() {
    super(PLAYER_IMG_SRC, PLAYER_WIDTH, PLAYER_HEIGHT);

    // 初始化坐标
    this.init();

    // 初始化事件监听
    this.initEvent();
  }

  init() {
    // 玩家默认处于屏幕底部居中位置
    this.x = SCREEN_WIDTH / 2 - this.width / 2;
    this.y = SCREEN_HEIGHT - this.height - 30;

    // 用于在手指移动的时候标识手指是否已经在飞机上了
    this.touched = false;

    this.isActive = true;
    this.visible = true;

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

  /**
   * 判断手指是否在飞机上
   * @param {Number} x: 手指的X轴坐标
   * @param {Number} y: 手指的Y轴坐标
   * @return {Boolean}: 用于标识手指是否在飞机上的布尔值
   */
  checkIsFingerOnAir(x, y) {
    const deviation = 30;
    return (
      x >= this.x - deviation &&
      y >= this.y - deviation &&
      x <= this.x + this.width + deviation &&
      y <= this.y + this.height + deviation
    );
  }

  /**
   * 根据手指的位置设置飞机的位置
   * 保证手指处于飞机中间
   * 同时限定飞机的活动范围限制在屏幕中
   */
  setAirPosAcrossFingerPosZ(x, y) {
    const disX = Math.max(
      0,
      Math.min(x - this.width / 2, SCREEN_WIDTH - this.width)
    );
    const disY = Math.max(
      0,
      Math.min(y - this.height / 2, SCREEN_HEIGHT - this.height)
    );

    this.x = disX;
    this.y = disY;
  }

  /**
   * 玩家响应手指的触摸事件
   * 改变战机的位置
   */
  initEvent() {
    wx.onTouchStart((e) => {
      const { clientX: x, clientY: y } = e.touches[0];

      if (GameGlobal.databus.isGameOver) {
        return;
      }
      if (this.checkIsFingerOnAir(x, y)) {
        this.touched = true;
        this.setAirPosAcrossFingerPosZ(x, y);
      }
    });

    wx.onTouchMove((e) => {
      const { clientX: x, clientY: y } = e.touches[0];

      if (GameGlobal.databus.isGameOver) {
        return;
      }
      if (this.touched) {
        this.setAirPosAcrossFingerPosZ(x, y);
      }
    });

    wx.onTouchEnd((e) => {
      this.touched = false;
    });

    wx.onTouchCancel((e) => {
      this.touched = false;
    });
  }

  /**
   * 创建单颗子弹
   * @param {Number} x - 子弹X坐标
   * @param {Number} y - 子弹Y坐标
   * @param {Number} speed - 子弹速度
   * @param {Number} offsetX - X方向偏移速度（用于斜向发射）
   */
  createBullet(x, y, speed, offsetX = 0) {
    const bullet = GameGlobal.databus.pool.getItemByClass('bullet', Bullet);
    bullet.init(x, y, speed, offsetX);
    GameGlobal.databus.bullets.push(bullet);
  }

  /**
   * 玩家射击操作
   * 根据威力等级决定发射的子弹数量和模式
   */
  shoot() {
    const powerLevel = GameGlobal.databus.powerLevel;
    const bulletSpeed = 10;
    const centerX = this.x + this.width / 2;
    const bulletY = this.y - 10;

    switch (powerLevel) {
      case 1:
        // 等级1: 单发子弹
        this.createBullet(centerX - 8, bulletY, bulletSpeed);
        break;

      case 2:
        // 等级2: 双发平行子弹
        this.createBullet(centerX - 20, bulletY, bulletSpeed);
        this.createBullet(centerX + 4, bulletY, bulletSpeed);
        break;

      case 3:
        // 等级3: 三发扇形子弹
        this.createBullet(centerX - 8, bulletY, bulletSpeed); // 中间
        this.createBullet(centerX - 25, bulletY + 10, bulletSpeed, -1.5); // 左侧斜向
        this.createBullet(centerX + 10, bulletY + 10, bulletSpeed, 1.5); // 右侧斜向
        break;

      case 4:
        // 等级4: 四发子弹（两发直线+两发斜向）
        this.createBullet(centerX - 15, bulletY, bulletSpeed);
        this.createBullet(centerX + 0, bulletY, bulletSpeed);
        this.createBullet(centerX - 35, bulletY + 10, bulletSpeed, -2);
        this.createBullet(centerX + 20, bulletY + 10, bulletSpeed, 2);
        break;

      case 5:
        // 等级5: 五发强力子弹（三发直线+两发大角度斜向）
        this.createBullet(centerX - 8, bulletY, bulletSpeed); // 中间
        this.createBullet(centerX - 25, bulletY, bulletSpeed); // 左
        this.createBullet(centerX + 10, bulletY, bulletSpeed); // 右
        this.createBullet(centerX - 40, bulletY + 15, bulletSpeed, -2.5); // 左斜
        this.createBullet(centerX + 25, bulletY + 15, bulletSpeed, 2.5); // 右斜
        break;

      default:
        this.createBullet(centerX - 8, bulletY, bulletSpeed);
    }

    GameGlobal.musicManager.playShoot(); // 播放射击音效
  }

  update() {
    if (GameGlobal.databus.isGameOver) {
      return;
    }

    // 每20帧让玩家射击一次
    if (GameGlobal.databus.frame % PLAYER_SHOOT_INTERVAL === 0) {
      this.shoot(); // 玩家射击
    }
  }

  destroy() {
    this.isActive = false;
    this.playAnimation();
    GameGlobal.musicManager.playExplosion(); // 播放爆炸音效
    wx.vibrateShort({
      type: 'medium'
    }); // 震动
  }
}
