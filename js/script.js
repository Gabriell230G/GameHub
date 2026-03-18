const GAMES = {
    ttt:    { title: 'Tic Tac Toe',    src: 'ttt.html' },
    memory: { title: 'Jogo da Memória',src: 'memory.html' },
    snake:  { title: 'Snake',          src: 'snake.html' },
    '2048': { title: '2048',           src: '2048.html' },
    tetris: { title: 'Tetris',         src: 'tetris.html' },
    pong:   { title: 'Pong',           src: 'pong.html' },
    sudoku: { title: 'Sudoku',         src: 'sudoku.html' },
  };

  function openGame(id) {
    const game = GAMES[id];
    document.getElementById('menu').style.display = 'none';
    document.getElementById('menu-footer').style.display = 'none';
    document.getElementById('game-view').classList.add('visible');
    document.getElementById('nav-back').classList.add('visible');
    document.getElementById('nav-game-title').textContent = game.title;
    document.getElementById('game-frame').src = game.src;
  }

  function goMenu() {
    document.getElementById('menu').style.display = '';
    document.getElementById('menu-footer').style.display = '';
    document.getElementById('game-view').classList.remove('visible');
    document.getElementById('nav-back').classList.remove('visible');
    document.getElementById('nav-game-title').textContent = '';
    document.getElementById('game-frame').src = '';
  }