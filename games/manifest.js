window.GAME_MANIFEST = [
  // classic
  { id: 'tic-tac-toe', title: 'Tic Tac Toe', desc: 'Beat the computer at the oldest three-in-a-row game.', cat: 'classic', glyph: 'TT' },
  { id: 'rock-paper-scissors', title: 'Rock Paper Scissors', desc: 'Best of five against a machine that always seems smug.', cat: 'classic', glyph: 'RP' },
  { id: 'connect-four', title: 'Connect Four', desc: 'Drop discs and line up four before the CPU does.', cat: 'classic', glyph: 'C4' },
  { id: 'number-guess', title: 'Guess the Number', desc: 'Find the secret number from 1 to 100 in as few tries as you can.', cat: 'classic', glyph: '42' },
  { id: 'nim', title: 'Nim', desc: 'Take stones from three piles. Whoever takes the last one wins.', cat: 'classic', glyph: 'NM' },
  { id: 'dots-boxes', title: 'Dots and Boxes', desc: 'Draw lines, close boxes, and keep your turn.', cat: 'classic', glyph: 'DB' },
  // arcade
  { id: 'snake', title: 'Snake', desc: 'Eat, grow, and never bite your own tail.', cat: 'arcade', glyph: 'SN' },
  { id: 'breakout', title: 'Breakout', desc: 'Bounce the ball and clear every brick.', cat: 'arcade', glyph: 'BR' },
  { id: 'flappy', title: 'Flappy', desc: 'Tap to stay in the air. Mind the pipes.', cat: 'arcade', glyph: 'FL' },
  { id: 'pong', title: 'Pong', desc: 'First to five points against a steady CPU paddle.', cat: 'arcade', glyph: 'PO' },
  { id: 'invaders', title: 'Space Invaders', desc: 'Shoot the marching aliens before they land.', cat: 'arcade', glyph: 'SI' },
  { id: 'tower-stack', title: 'Tower Stack', desc: 'Drop each block with care. Miss the edge and it is over.', cat: 'arcade', glyph: 'TS' },
  // puzzle
  { id: 'game-2048', title: '2048', desc: 'Slide and merge tiles to reach 2048.', cat: 'puzzle', glyph: '2K' },
  { id: 'minesweeper', title: 'Minesweeper', desc: 'Clear the field without opening a mine.', cat: 'puzzle', glyph: 'MS' },
  { id: 'maze', title: 'Maze Escape', desc: 'Find the way out of a new maze every time.', cat: 'puzzle', glyph: 'MZ' },
  { id: 'lights-out', title: 'Lights Out', desc: 'Turn off every light, one cross at a time.', cat: 'puzzle', glyph: 'LO' },
  { id: 'sliding-puzzle', title: 'Sliding Puzzle', desc: 'Slide the tiles back into order, 1 through 8.', cat: 'puzzle', glyph: 'SP' },
  { id: 'sudoku-4', title: 'Mini Sudoku', desc: 'Fill the 4x4 grid so every row, column and box holds 1 to 4.', cat: 'puzzle', glyph: 'SD' },
  // reflex
  { id: 'reaction-time', title: 'Reaction Time', desc: 'Wait for green, then click as fast as you can.', cat: 'reflex', glyph: 'RT' },
  { id: 'whack-a-mole', title: 'Whack-a-Mole', desc: 'Tap each mole as soon as it pops up.', cat: 'reflex', glyph: 'WM' },
  { id: 'speed-clicker', title: 'Speed Clicker', desc: 'Twenty clicks. One clock. Go.', cat: 'reflex', glyph: 'SC' },
  { id: 'odd-one-out', title: 'Odd One Out', desc: 'Spot the tile with a slightly different shade.', cat: 'reflex', glyph: 'OD' },
  { id: 'color-match', title: 'Color Match', desc: 'Pick the ink color, not the word it spells.', cat: 'reflex', glyph: 'CM' },
  { id: 'aim-trainer', title: 'Aim Trainer', desc: 'Hit as many targets as you can in twenty seconds.', cat: 'reflex', glyph: 'AT' },
  // words
  { id: 'wordle', title: 'Wordle', desc: 'Guess the five-letter word in six tries.', cat: 'words', glyph: 'WD' },
  { id: 'hangman', title: 'Hangman', desc: 'Guess the hidden word before the drawing is done.', cat: 'words', glyph: 'HG' },
  { id: 'typing-speed', title: 'Typing Speed', desc: 'Type the sentence and see your words per minute.', cat: 'words', glyph: 'TY' },
  { id: 'word-scramble', title: 'Word Scramble', desc: 'Put the mixed-up letters back in order.', cat: 'words', glyph: 'WS' },
  { id: 'alphabet-rush', title: 'Alphabet Rush', desc: 'Click the letters in order, A to P, as fast as you can.', cat: 'words', glyph: 'AP' },
  // cards
  { id: 'memory-match', title: 'Memory Match', desc: 'Flip cards and find all eight pairs in few moves.', cat: 'cards', glyph: 'MM' },
  { id: 'higher-lower', title: 'Higher or Lower', desc: 'Guess if the next card is higher or lower.', cat: 'cards', glyph: 'HL' },
  { id: 'blackjack', title: 'Blackjack', desc: 'Get closer to 21 than the dealer without going over.', cat: 'cards', glyph: 'BJ' },
  { id: 'war', title: 'War', desc: 'Flip cards and win the whole deck.', cat: 'cards', glyph: 'WR' },
  { id: 'snap', title: 'Snap', desc: 'Snap when the two cards share a rank. Beat the CPU.', cat: 'cards', glyph: 'S!' }
];

window.GAME_CATS = [
  { id: 'classic', name: 'Classic' },
  { id: 'arcade', name: 'Arcade' },
  { id: 'puzzle', name: 'Puzzle' },
  { id: 'reflex', name: 'Reflex' },
  { id: 'words', name: 'Words' },
  { id: 'cards', name: 'Cards' }
];
