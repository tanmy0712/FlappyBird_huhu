import Matter from 'matter-js';
import SoundManager from '../utils/SoundManager';
import { SCREEN_WIDTH, SCREEN_HEIGHT } from '../constants';

const Physics = (entities, { events, dispatch }) => {
  const engine = entities.physics.engine;
  const bird = entities.bird.body;

  // ← Chưa tap: giữ chim đứng yên tại chỗ
  if (!entities.started) {
    Matter.Body.setVelocity(bird, { x: 0, y: 0 });
    Matter.Body.setPosition(bird, {
      x: SCREEN_WIDTH / 4, // cần import SCREEN_WIDTH
      y: SCREEN_HEIGHT / 2,
    });
    Matter.Engine.update(engine, 1000 / 60);
    return entities;
  }

  if (events.length > 0) {
    events.forEach(e => {
      if (e.type === 'tap') {
        Matter.Body.setVelocity(bird, { x: 0, y: -11 });
        SoundManager.playJump();
      }
    });
  }

  Matter.Engine.update(engine, 1000 / 60);
  return entities;
};

export default Physics;