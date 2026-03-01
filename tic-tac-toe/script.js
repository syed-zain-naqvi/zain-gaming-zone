/**
 * Zain Gaming Zone - Tic Tac Toe
 * Lightweight & Fast Game Logic
 */

(function() {
    'use strict';

    // Game State
    const state = {
        board: ['', '', '', '', '', '', '', '', ''],
        currentPlayer: 'X',
        gameActive: true,
        scores: { X: 0, O: 0, tie: 0 }
    };

    // Winning Combinations
    const WIN_PATTERNS = [
        [0, 1, 2], [3, 4, 5], [6, 7, 8], // Rows
        [0, 3, 6], [1, 4, 7], [2, 5, 8], // Columns
        [0, 4, 8], [2, 4, 6]             // Diagonals
    ];

    // DOM Elements
    const cells = document.querySelectorAll('.cell');
    const turnDisplay = document.getElementById('turnDisplay');
    const statusMessage = document.getElementById('statusMessage').querySelector('p') || createStatusP();
    const scoreX = document.getElementById('scoreX');
    const scoreO = document.getElementById('scoreO');
    const scoreTie = document.getElementById('scoreTie');
    const restartBtn = document.getElementById('restartBtn');
    const resetScoreBtn = document.getElementById('resetScoreBtn');

    // Create status paragraph if not exists
    function createStatusP() {
        const p = document.createElement('p');
        p.className = 'text-xl font-bold text-white opacity-0';
        document.getElementById('statusMessage').appendChild(p);
        return p;
    }

    // Initialize Game
    function init() {
        loadScores();
        bindEvents();
        updateTurnDisplay();
    }

    // Bind Events
    function bindEvents() {
        cells.forEach(cell => {
            cell.addEventListener('click', handleCellClick);
        });
        restartBtn.addEventListener('click', restartGame);
        resetScoreBtn.addEventListener('click', resetScores);
    }

    // Handle Cell Click
    function handleCellClick(e) {
        const cell = e.target;
        const index = parseInt(cell.dataset.index);

        if (state.board[index] !== '' || !state.gameActive) return;

        // Make Move
        state.board[index] = state.currentPlayer;
        cell.textContent = state.currentPlayer;
        cell.classList.add(state.currentPlayer.toLowerCase(), 'taken', 'pop');

        // Check Result
        const result = checkWinner();

        if (result.winner) {
            handleWin(result.winner, result.pattern);
        } else if (result.tie) {
            handleTie();
        } else {
            switchPlayer();
        }
    }

    // Check Winner
    function checkWinner() {
        for (const pattern of WIN_PATTERNS) {
            const [a, b, c] = pattern;
            if (state.board[a] && 
                state.board[a] === state.board[b] && 
                state.board[a] === state.board[c]) {
                return { winner: state.board[a], pattern };
            }
        }

        if (!state.board.includes('')) {
            return { tie: true };
        }

        return {};
    }

    // Handle Win
    function handleWin(winner, pattern) {
        state.gameActive = false;
        state.scores[winner]++;
        saveScores();
        updateScoreDisplay();

        // Highlight winning cells
        pattern.forEach(index => {
            cells[index].classList.add('winner');
        });

        showStatus(`${winner} WINS! 🎉`, 'win-message');
    }

    // Handle Tie
    function handleTie() {
        state.gameActive = false;
        state.scores.tie++;
        saveScores();
        updateScoreDisplay();
        showStatus("IT'S A TIE! 🤝", 'tie-message');
    }

    // Switch Player
    function switchPlayer() {
        state.currentPlayer = state.currentPlayer === 'X' ? 'O' : 'X';
        updateTurnDisplay();
    }

    // Update Turn Display
    function updateTurnDisplay() {
        turnDisplay.textContent = state.currentPlayer;
        turnDisplay.className = state.currentPlayer === 'X' 
            ? 'text-3xl font-black mt-1 x-turn' 
            : 'text-3xl font-black mt-1 o-turn';
    }

    // Show Status Message
    function showStatus(message, className) {
        statusMessage.textContent = message;
        statusMessage.className = `text-xl font-bold show ${className}`;
    }

    // Hide Status
    function hideStatus() {
        statusMessage.classList.remove('show');
        statusMessage.className = 'text-xl font-bold text-white opacity-0';
    }

    // Update Score Display
    function updateScoreDisplay() {
        scoreX.textContent = state.scores.X;
        scoreO.textContent = state.scores.O;
        scoreTie.textContent = state.scores.tie;
    }

    // Restart Game
    function restartGame() {
        state.board = ['', '', '', '', '', '', '', '', ''];
        state.currentPlayer = 'X';
        state.gameActive = true;

        cells.forEach(cell => {
            cell.textContent = '';
            cell.className = 'cell';
        });

        hideStatus();
        updateTurnDisplay();
    }

    // Reset Scores
    function resetScores() {
        state.scores = { X: 0, O: 0, tie: 0 };
        localStorage.removeItem('zainTTTScores');
        updateScoreDisplay();
        restartGame();
    }

    // Save Scores to LocalStorage
    function saveScores() {
        localStorage.setItem('zainTTTScores', JSON.stringify(state.scores));
    }

    // Load Scores from LocalStorage
    function loadScores() {
        const saved = localStorage.getItem('zainTTTScores');
        if (saved) {
            state.scores = JSON.parse(saved);
            updateScoreDisplay();
        }
    }

    // Keyboard Support
    document.addEventListener('keydown', (e) => {
        if (e.key === 'r' || e.key === 'R') {
            restartGame();
        }
        // Number keys 1-9 for cell selection
        const num = parseInt(e.key);
        if (num >= 1 && num <= 9 && state.gameActive) {
            const index = num - 1;
            if (state.board[index] === '') {
                cells[index].click();
            }
        }
    });

    // Initialize on DOM Load
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

})();
