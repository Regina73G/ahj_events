// Логика игры
export default class GameController {
  constructor(gamePlay) {
    this.gamePlay = gamePlay;
    this.position = null;
    this.intervalId = null;
    this.miss = 0;
    this.hit = 0;
    this.wasClicked = false; // Клик за раунд
  }

  init() {
    this.gamePlay.drawScore();
    this.gamePlay.drawField();
    this.gamePlay.addCellClickListener(this.onCellClick.bind(this));

    this._spawnGoblin();
    this.start();
  }

  start() {
    this.stop();

    this.intervalId = setInterval(() => {
      // если прошлый гоблин был не сбит → это промах
      if(!this.wasClicked && this.position !== null) {
        this.miss++
        this.gamePlay.updateScore(this.hit, this.miss);
        this.checkEndGame();
      }

      this._spawnGoblin();
    }, 1000);
  }

  stop() {
    if (this.intervalId !== null) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }

  newGame() {
    this.miss = 0;
    this.hit = 0;
    this.gamePlay.updateScore(this.hit, this.miss);
    this.start();
  }

  checkEndGame() {
    if(this.miss === 5) {
      setTimeout(() => { // Чтобы счетчик на странице успевал обновится
        this.loss();
        this.newGame();
      }, 100);
    } else if(this.hit === 10) {
      setTimeout(() => {
        this.victory();
        this.newGame();
      }, 100);
    }
  }

  loss() {
    this.stop();
    this.gamePlay.showMessage('Вы проиграли \u{1F641}');
  }

  victory() {
    this.stop();
    this.gamePlay.showMessage('Вы победили! \u{270C}');
  }

  // Метод генерации случайной позиции на поле
  generatePosition(boardSize) {
    return Math.floor(Math.random() * (boardSize ** 2));
  }

  // Спавн гоблин
  _spawnGoblin() {
    const boardSize = this.gamePlay.boardSize;

    let newPos;
    do {
      newPos = this.generatePosition(boardSize);
    } while (newPos === this.position);

    this.position = newPos;
    this.wasClicked = false;
    this.gamePlay.redrawPosition(this.position);
  }

  onCellClick(index) {
    this.wasClicked = true;

    const cell = this.gamePlay.cells[index];
    const goblin = cell.querySelector('.goblin');

    if(goblin) {
      this.hit++

      // Анимация исчезания
      goblin.style.transform = 'scale(0)';
      goblin.style.opacity = '0';
      setTimeout(() => goblin.remove(), 100);
    } else {
      this.miss++
    }

    this.gamePlay.updateScore(this.hit, this.miss);
    this.checkEndGame();

    this._spawnGoblin();
    this.start();
  }
}