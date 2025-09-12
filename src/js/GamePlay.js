export default class GamePlay {
  constructor() {
    this.boardSize = 4;
    this.container = null;
    this.boardEl = null;
    this.cells = [];
    this.cellClickListeners = [];
    this.scoreEl = null;
    this.modalEl = null;
    this.modalElHidden = true;
  }

  // Привязка игрового поля к DOM-элементу
  bindToDOM(container) {
    if (!(container instanceof HTMLElement)) {
      throw new Error('container is not HTMLElement');
    }
    this.container = container;
  }

  // Проверка, привязан ли объект к DOM
  checkBinding() {
    if (this.container === null) {
      throw new Error('GamePlay not bind to DOM');
    }
  }

  drawScore() {
    this.scoreEl = document.createElement('div');
    this.scoreEl.classList.add('score');
    this.scoreEl.textContent = 'Hit: 0 | Miss: 0';
    this.container.append(this.scoreEl);
  }

  // Отрисовка поля
  drawField() {
    this.checkBinding();

    const boardContainer = document.createElement('div');
    boardContainer.classList.add('board-container');
    
    this.boardEl = document.createElement('div');
    this.boardEl.classList.add('board');
    
    boardContainer.append(this.boardEl);
    this.container.append(boardContainer);

    for (let i = 0; i < this.boardSize ** 2; i+= 1) {
      const cellEl = document.createElement('div');
      cellEl.classList.add('cell');
      this.boardEl.append(cellEl);
    }

    this.boardEl.addEventListener('click', event => this.onCellClick(event));

    this.cells = Array.from(this.boardEl.children);
  }

  // Перерисовки гоблина на указанной позиции
  redrawPosition(index) {
    if (index < 0 || index >= this.cells.length) return;

    for (const cell of this.cells) {
      cell.innerHTML = ''; 
    }

    const cellEl = this.cells[index];
    const goblinEl = document.createElement('div');
    goblinEl.classList.add('goblin');

    cellEl.append(goblinEl);

    // Анимация появления
    setTimeout(() => {
      goblinEl.style.transform = 'scale(1)';
      goblinEl.style.opacity = '1';
    }, 100);
  }

  updateScore(hit, miss) {
    if (this.scoreEl) {
      this.scoreEl.textContent = `Hit: ${hit} | Miss: ${miss}`;
    }
  }

  createModal() {
    if (this.modalEl) return;

    this.modalEl = document.createElement('div');
    this.modalEl.classList.add('modal');
    this.modalEl.classList.add('hidden');

    const modalBox = document.createElement('div');
    modalBox.classList.add('modal-box');

    const content = document.createElement('div');
    content.classList.add('modal-content');

    const closeBtn = document.createElement('button');
    closeBtn.classList.add('modal-close');

    this.modalEl.append(modalBox);
    modalBox.append(content);
    modalBox.append(closeBtn);

    this.container.append(this.modalEl);

    closeBtn.addEventListener('click', () => {
      this.modalEl.classList.add('hidden');
      this.modalElHidden = true;
    });

    // Закрытие по клику на фоне 
    this.modalEl.addEventListener('click', (e) => {
      if(e.target === this.modalEl) {
        this.modalEl.classList.add('hidden');
        this.modalElHidden = true;
      }
    });
  }

  showMessage(message) {
    const content = this.modalEl.querySelector('.modal-content');
    content.textContent = message;

    this.modalEl.classList.remove('hidden');
    this.modalElHidden = false;
  }

  addCellClickListener(callback) {
    this.cellClickListeners.push(callback);
  }

  onCellClick(event) {
    const cell = event.target.closest('.cell');
    const index = this.cells.indexOf(cell);
    this.cellClickListeners.forEach((cb) => cb(index));
  }
}