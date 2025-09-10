export default class GamePlay {
  constructor() {
    this.boardSize = 4;
    this.container = null;
    this.boardEl = null;
    this.cells = [];
    this.cellClickListeners = [];
    this.scoreEl = null;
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
    this.container.appendChild(this.scoreEl);
  }

  // Отрисовка поля
  drawField() {
    this.checkBinding();

    const boardContainer = document.createElement('div');
    boardContainer.classList.add('board-container');
    
    this.boardEl = document.createElement('div');
    this.boardEl.classList.add('board');
    
    boardContainer.appendChild(this.boardEl);
    this.container.appendChild(boardContainer);

    for (let i = 0; i < this.boardSize ** 2; i+= 1) {
      const cellEl = document.createElement('div');
      cellEl.classList.add('cell');
      this.boardEl.appendChild(cellEl);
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

    cellEl.appendChild(goblinEl);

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

  showMessage(message) {
    alert(message);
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