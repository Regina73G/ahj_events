/**
 * @jest-environment jsdom
 */

import GamePlay from "../GamePlay";

let gamePlay;
let container;

beforeEach(() => {
  gamePlay = new GamePlay();
  container = document.createElement('div');
  document.body.append(container);
});

afterEach(() => {
  document.body.innerHTML = '';
});

test('bindToDOM выбрасывает ошибку при неправильном контейнере', () => {
  expect(() => gamePlay.bindToDOM(null)).toThrow('container is not HTMLElement');
});

test('checkBinding должна выдать ошибку, если контейнер имеет значение null', () => {
  expect(() => gamePlay.checkBinding()).toThrow('GamePlay not bind to DOM');
});

test('drawScore создаёт счётчик с 0', () => {
  gamePlay.bindToDOM(container);
  gamePlay.drawScore();

  const scoreEl = container.querySelector('.score');
  expect(scoreEl).not.toBeNull();
  expect(scoreEl.textContent).toBe('Hit: 0 | Miss: 0');
});

test('drawField создаёт поле и ячейки', () => {
  gamePlay.bindToDOM(container);
  gamePlay.drawField();

  const board = container.querySelector('.board');
  const cells = container.querySelectorAll('.cell');

  expect(board).not.toBeNull();
  expect(cells.length).toBe(16);
  expect(gamePlay.cells.length).toBe(16);
});

test('drawField должен вызывать onCellClick при клике по ячейке', () => {
  gamePlay.bindToDOM(container);
  gamePlay.drawField();

  const onCellClickSpy = jest.spyOn(gamePlay, 'onCellClick');
  const firstCell = container.querySelector('.cell');
  firstCell.dispatchEvent(new MouseEvent('click', { bubbles: true }));

  expect(onCellClickSpy).toHaveBeenCalledTimes(1);
  expect(onCellClickSpy).toHaveBeenCalledWith(expect.any(MouseEvent));
});

test('redrawPosition добавляет гоблина в указанную клетку', () => {
  gamePlay.bindToDOM(container);
  gamePlay.drawField();

  const index = 5;
  gamePlay.redrawPosition(index);

  gamePlay.cells.forEach((cell, i) => {
    const goblin = cell.querySelector('.goblin');
    if (i === index) {
      expect(goblin).not.toBeNull();
    } else {
      expect(goblin).toBeNull();
    }
  });
});

test('redrawPosition не изменяет клетки при некорректном индексе', () => {
  const initialHTML = gamePlay.cells.map(cell => cell.innerHTML);

  gamePlay.redrawPosition(-1);
  gamePlay.redrawPosition(1000);

  gamePlay.cells.forEach((cell, i) => {
    expect(cell.innerHTML).toBe(initialHTML[i]);
  });
});

test('updateScore обновляет текст счётчика, если scoreEl существует', () => {
  gamePlay.bindToDOM(container);
  gamePlay.drawScore();
  gamePlay.drawField();

  gamePlay.updateScore(3, 2);
  expect(container.querySelector('.score').textContent).toBe('Hit: 3 | Miss: 2');
});

test('updateScore не падает, если scoreEl отсутствует', () => {
  gamePlay.bindToDOM(container);
  
  expect(() => gamePlay.updateScore(5, 2)).not.toThrow();
});

test('showMessage должен вставлять сообщение в .modal-content и должен убирать класс hidden у модалки', () => {
  gamePlay.bindToDOM(container);
  gamePlay.createModal();

  gamePlay.showMessage('Привет!');
  const content = gamePlay.modalEl.querySelector('.modal-content');
  expect(content.textContent).toBe('Привет!');
  expect(gamePlay.modalEl.classList.contains('hidden')).toBe(false);
  expect(gamePlay.modalElHidden).toBe(false);
});

test('onCellClick вызывает все callbacks с индексом ячейки', () => {
  gamePlay.bindToDOM(container);
  gamePlay.drawField();

  const callback = jest.fn();
  gamePlay.addCellClickListener(callback);

  const firstCell = gamePlay.cells[0];
  const event = { target: firstCell };

  gamePlay.onCellClick(event);

  expect(callback).toHaveBeenCalledWith(0);
});

test('createModal клик по фону скрывает модалку', () => {
  gamePlay.bindToDOM(container);

  gamePlay.createModal();

  gamePlay.modalEl.classList.remove('hidden');
  gamePlay.modalElHidden = false;

  // эмулируем клик именно по фону (target === modalEl)
  gamePlay.modalEl.dispatchEvent(new MouseEvent('click', { bubbles: true }));

  expect(gamePlay.modalEl.classList.contains('hidden')).toBe(true);
  expect(gamePlay.modalElHidden).toBe(true);
});

test('createModal клик по крестику скрывает модалку', () => {
  gamePlay.bindToDOM(container);

  gamePlay.createModal();
  const closeBtn = container.querySelector('.modal-close');

  gamePlay.modalEl.classList.remove('hidden');
  gamePlay.modalElHidden = false;

  closeBtn.dispatchEvent(new MouseEvent('click', { bubbles: true }));

  expect(gamePlay.modalEl.classList.contains('hidden')).toBe(true);
  expect(gamePlay.modalElHidden).toBe(true);
});

test('createModal клик по внутреннему элементу не закрывает модалку', () => {
  gamePlay.bindToDOM(container);

  gamePlay.createModal();
  const modalBox = container.querySelector('.modal-box');

  gamePlay.modalEl.classList.remove('hidden');
  gamePlay.modalElHidden = false;

  // эмулируем клик по содержимому (target !== modalEl)
  modalBox.dispatchEvent(new MouseEvent('click', { bubbles: true }));

  expect(gamePlay.modalEl.classList.contains('hidden')).toBe(false);
  expect(gamePlay.modalElHidden).toBe(false);
});