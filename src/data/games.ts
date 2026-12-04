/** The free browser games: shared by the arcade (pages/public/home/Games.tsx), the /games pages and server SEO. */
export interface GameInfo {
  id: string
  name: string
  blurb: string
  how: string
  /** A short, plain description for search results and the game's own page. */
  about: string
  genre: string
}

export const games: GameInfo[] = [
  { id: 'farm', name: 'Farm Stand', genre: 'Simulation', blurb: 'Pick, sell and grow your farm', how: 'Move with the arrow keys or drag. Your farm is saved.', about: 'A free farming game in your browser: pick crops, stock your stall, serve customers and grow your farm with upgrades and helpers. No download, and your farm is saved on your device.' },
  { id: 'memory', name: 'Memory Match', genre: 'Puzzle', blurb: 'Pair the app logos', how: 'Turn over two cards at a time. Fewer moves is better.', about: 'A free memory card game: flip two cards at a time and pair every logo in as few moves as you can. Plays on phone or computer with no sign-up.' },
  { id: 'wordsearch', name: 'Word Search', genre: 'Word', blurb: 'Find the hidden words', how: 'Drag across letters to mark a word. Beat your time.', about: 'A free online word search: drag across the letters to find every hidden word and beat your best time. No download, no account.' },
  { id: 'bubbles', name: 'Bubble Shooter', genre: 'Arcade', blurb: 'Match three to pop', how: 'Aim and tap to shoot. Clear the board before it reaches the line.', about: 'A free bubble shooter in your browser: aim, match three of a colour to pop them and clear the board before it reaches the line.' },
  { id: 'snake', name: 'Snake', genre: 'Arcade', blurb: 'Eat, grow, don’t crash', how: 'Arrow keys or swipe. It speeds up as it grows. Space pauses.', about: 'The classic Snake game, free online: eat, grow longer and avoid crashing as it speeds up. Swipe on a phone or use the arrow keys.' },
  { id: 'colorsort', name: 'Color Sort', genre: 'Puzzle', blurb: 'One colour per tube', how: 'Tap a tube, then another, to pour. One colour per tube.', about: 'A free colour sort puzzle (water sort): pour between tubes until every tube holds one colour, in as few moves as you can.' },
  { id: 'blocks', name: 'Block Puzzle', genre: 'Puzzle', blurb: 'Fill rows, clear lines', how: 'Drag pieces onto the board. Full rows and columns clear.', about: 'A free block puzzle game: drag pieces onto the board and clear full rows and columns for a high score. No download needed.' },
]

export const gameById = (id: string | undefined) => games.find((g) => g.id === id)
