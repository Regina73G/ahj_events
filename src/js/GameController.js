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
    this.gamePlay.createModal();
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

  async checkEndGame() {
    if(this.miss === 5) {
      this.loss();
      this.stop();
      await this.waitForModalClose();;
      this.newGame();
      return true;
    } else if(this.hit === 10) {
      this.victory();
      this.stop();
      await this.waitForModalClose();
      this.newGame();
      return true;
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

  async onCellClick(index) {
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

    await this.checkEndGame();

    this._spawnGoblin();
    this.start();
  }

  waitForModalClose() {
    return new Promise(resolve => {
        const interval = setInterval(() => {
            if (this.gamePlay.modalElHidden === true) {
                clearInterval(interval);
                resolve();
            }
        }, 100);
    });
  }
}