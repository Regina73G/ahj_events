/**
 * @jest-environment jsdom
 */

import GamePlay from "../GamePlay";
import GameController from "../GameController";

jest.useFakeTimers(); 

let gamePlay;
let controller;

beforeEach(() => {
  gamePlay = new GamePlay();
  const container = document.createElement('div');
  document.body.append(container);
  gamePlay.bindToDOM(container);
  gamePlay.drawScore();
  gamePlay.drawField();

  controller = new GameController(gamePlay);
});

afterEach(() => {
  document.body.innerHTML = '';
});

test('init вызывает drawField и redrawPosition', () => {
  const redrawSpy = jest.spyOn(gamePlay, 'redrawPosition');
  
  controller.init();

  expect(redrawSpy).toHaveBeenCalledTimes(1);
  expect(redrawSpy).toHaveBeenCalledWith(controller.position);
});

test('start запускает интервал и перемещает гоблина', () => {
  const redrawSpy = jest.spyOn(gamePlay, 'redrawPosition');

  controller.start();

  // Симулируем проход одного интервала
  jest.advanceTimersByTime(1000);

  expect(redrawSpy).toHaveBeenCalled();
  expect(controller.position).not.toBeNull();
});

test('stop очищает интервал', () => {
  controller.start();
  expect(controller.intervalId).not.toBeNull();

  controller.stop();
  expect(controller.intervalId).toBeNull();
});

test('generatePosition возвращает валидный индекс, не меньше 0 и не больше чем клеток на поле', () => {
  const boardSize = gamePlay.boardSize;
  const pos = controller.generatePosition(boardSize);

  expect(pos).toBeGreaterThanOrEqual(0);
  expect(pos).toBeLessThan(boardSize ** 2);
});

test('newGame сбрасывает hit и miss', () => {
  controller.hit = 5;
  controller.miss = 3;

  controller.newGame();

  expect(controller.hit).toBe(0);
  expect(controller.miss).toBe(0);
  expect(gamePlay.scoreEl.textContent).toBe('Hit: 0 | Miss: 0');
});

test('checkEndGame вызывает loss при 5 miss', () => {
  controller.loss = jest.fn(); // подменили метод мок-функцией
  controller.miss = 5;

  controller.checkEndGame();
  jest.advanceTimersByTime(200);

  expect(controller.loss).toHaveBeenCalled();
});

test('checkEndGame вызывает victory при 10 hit', () => {
  controller.victory = jest.fn(); // подменили метод мок-функцией
  controller.hit = 10;

  controller.checkEndGame();
  jest.advanceTimersByTime(200);

  expect(controller.victory).toHaveBeenCalled();
});

test('onCellClick увеличивает hit при клике на гоблина', () => {
  controller.init();
  const index = controller.position;

  controller.onCellClick(index);

  expect(controller.hit).toBe(1);
  expect(controller.miss).toBe(0);
});

test('onCellClick увеличивает miss при клике мимо гоблина', () => {
  controller.init();
  let wrongIndex = (controller.position + 1) % (gamePlay.boardSize ** 2);

  controller.onCellClick(wrongIndex);

  expect(controller.hit).toBe(0);
  expect(controller.miss).toBe(1);
});

test('loss вызывает stop и showMessage с правильным текстом', () => {
  const stopSpy = jest.spyOn(controller, 'stop').mockImplementation(() => {});
  const messageSpy = jest.spyOn(gamePlay, 'showMessage').mockImplementation(() => {});

  controller.loss();

  expect(stopSpy).toHaveBeenCalled();
  expect(messageSpy).toHaveBeenCalledWith('Вы проиграли \u{1F641}');
});

test('victory вызывает stop и showMessage с правильным текстом', () => {
  const stopSpy = jest.spyOn(controller, 'stop').mockImplementation(() => {});
  const messageSpy = jest.spyOn(gamePlay, 'showMessage').mockImplementation(() => {});

  controller.victory();

  expect(stopSpy).toHaveBeenCalled();
  expect(messageSpy).toHaveBeenCalledWith('Вы победили! \u{270C}');
});

test('waitForModalClose должен ждать, пока modalElHidden станет true', async () => {
    gamePlay.modalElHidden = false;
    const waitPromise = controller.waitForModalClose();

    // Проверяем, что промис ещё не завершился
    let resolved = false;
    waitPromise.then(() => {
      resolved = true;
    });

    // Двигаем таймер на 500 мс — промис не должен завершиться
    jest.advanceTimersByTime(500);
    expect(resolved).toBe(false);

    gamePlay.modalElHidden = true;

    // Двигаем таймер ещё на 200 мс, чтобы setInterval успел сработать
    jest.advanceTimersByTime(200);

    // Теперь промис должен завершиться
    await waitPromise;
    expect(resolved).toBe(true);
  });