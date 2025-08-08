# Sound Files for Tic-Tac-Toe Game

## About the Error

If you're seeing an error like "The element has no supported sources" in the browser console, it's because the game is trying to play sound effects but can't find the sound files.

## Required Sound Files

The game needs the following sound files:

1. **move.mp3** - Played when a move is made by the AI
2. **win.mp3** - Played when a player wins (triggers confetti animation)
3. **draw.mp3** - Played when the game ends in a draw
4. **pop.mp3** - Played when a player clicks on a cell to make a move

## How to Fix

### Option 1: Add Sound Files

1. Download free sound effects from websites like:
   - https://freesound.org/
   - https://mixkit.co/free-sound-effects/
   - https://www.zapsplat.com/

2. Rename the files to match the required names (move.mp3, win.mp3, draw.mp3)

3. Place the files in this directory:
   ```
   /TicTacToeGame/frontend/public/sounds/
   ```

### Option 2: Disable Sound in the Code

If you don't want to use sound effects, you can modify the code to disable them:

1. Open `/TicTacToeGame/frontend/src/pages/GameRoom.jsx`
2. Find this line:
   ```javascript
   const [soundEnabled, setSoundEnabled] = useState(true);
   ```
3. Change it to:
   ```javascript
   const [soundEnabled, setSoundEnabled] = useState(false);
   ```

### Option 3: Use the Test Client

The simple HTML test client (`test_client.html`) doesn't use sound effects, so you can use it to test the game without encountering this error.

## Note

The error doesn't affect the functionality of the game - it will still work correctly even if the sound files are missing.