// Логика игры
export default class GameController {
  constructor(gamePlay) {
    this.gamePlay = gamePlay;
    this.position = null;
    this.intervalId = null;
    this.miss = 0;
    this.hit = 0;
  }

  init() {
    this.gamePlay.drawScore();
    this.gamePlay.drawField();

    const boardSize = this.gamePlay.boardSize;
    this.position = this.generatePosition(boardSize);
    this.gamePlay.redrawPosition(this.position);

    this.gamePlay.addCellClickListener(this.onCellClick.bind(this));
    this.start();
  }

  start() {
    const boardSize = this.gamePlay.boardSize;
    this.stop();

    this.intervalId = setInterval(() => {
      let newPos;
      // Генерирует новую позицию, чтобы она не совпадала с текущей
      do {
        newPos = this.generatePosition(boardSize);
      } while (newPos === this.position);

      this.position = newPos;
      this.gamePlay.redrawPosition(this.position);
    }, 1000);
  }

  stop() {
    if (this.intervalId !== null) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }

  newGame() {
    // const result = confirm('Start a new game!');
    // if(!result) {
    //   this.stop();
    //   return
    // }

    this.stop();
    this.miss = 0;
    this.hit = 0;
    this.gamePlay.updateScore(this.hit, this.miss);
    this.gamePlay.redrawPosition(this.generatePosition(this.gamePlay.boardSize));
    this.start();
  }

  checkEndGame() {
    /**
     * если miss = 5, то loss()
     * если hit = 10, то victory()
     * счетчик очков, если клик на ячейке .goblin, то hit+1
     * если .goblin нету, то miss+1
     */
    if(this.miss === 5) {
      setTimeout(() => {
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

  onCellClick(index) {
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
  }
}