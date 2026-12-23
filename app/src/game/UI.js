export class UI {
  constructor() {
    this.powerFill = document.getElementById('power-fill');
    this.powerText = document.getElementById('power-text');
    this.sizeLabel = document.getElementById('size-label');
    this.scoreLabel = document.getElementById('score-label');
    this.gameOver = document.getElementById('gameover');
    this.finalScore = document.getElementById('final-score');
    this.hint = document.getElementById('hint');
  }

  update(tornado, debrisCount) {
    const pct = Math.max(0, Math.min(100, tornado.power));
    this.powerFill.style.transform = `scaleX(${pct / 100})`;
    this.powerText.textContent = `${Math.round(pct)}%`;
    this.powerFill.classList.toggle('low', pct < 28);
    this.sizeLabel.textContent = tornado.efRating();
    this.scoreLabel.textContent = `Debris ${debrisCount}`;
  }

  showGameOver(debrisCount) {
    this.gameOver.classList.remove('hidden');
    this.finalScore.textContent = `You swept up ${debrisCount} debris before the funnel starved.`;
  }

  hideGameOver() {
    this.gameOver.classList.add('hidden');
  }
}
