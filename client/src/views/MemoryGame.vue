<template>
  <div class="game-container">
    <header class="game-header">
      <div class="header-left">
        <button @click="$router.push('/')" class="back-btn"><i class="fa-solid fa-arrow-left"></i> Dashboard</button>
      </div>
      <h1>Memory Game</h1>
      <div class="header-right">
        <div class="timer" v-if="isPlaying || isGameOver">
           <i class="fa-solid fa-stopwatch"></i> {{ formattedTime }}
        </div>
      </div>
    </header>

    <!-- Config Screen -->
    <div v-if="!isPlaying && !isGameOver" class="config-panel">
      <h2>New Game</h2>
      <div class="form-group">
        <label>Number of Tiles: {{ tileCount }} ({{ tileCount / 2 }} pairs)</label>
        <input 
          type="range" 
          v-model.number="tileCount" 
          min="16" 
          max="64" 
          step="2"
          class="slider"
        />
      </div>
      <button @click="startGame" class="start-btn">Start Game</button>
    </div>

    <!-- Game Board -->
    <div v-if="isPlaying || isGameOver" class="game-board-wrapper">
      <div class="game-board" :style="gridStyle">
        <div 
          v-for="(card, index) in cards" 
          :key="card.id" 
          class="card" 
          :class="{ flipped: card.flipped || card.matched }"
          @click="handleCardClick(index)"
        >
          <div class="card-inner">
            <div class="card-front">
              <i class="fa-solid fa-question"></i>
            </div>
            <div class="card-back" :style="{ backgroundColor: card.color }">
              <i :class="card.icon"></i>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Game Over / Leaderboard -->
    <div v-if="isGameOver" class="game-over-modal">
        <div class="modal-content">
            <h2>🎉 Game Over!</h2>
            <p>Time: {{ formattedTime }}</p>
            <button @click="resetGame" class="reset-btn">Play Again</button>
        </div>
    </div>

    <div class="leaderboard-section">
        <h3>Top 10 Scores ({{ tileCount }} tiles)</h3>
        <div class="leaderboard-list">
            <div v-for="(score, idx) in leaderboard" :key="score.id" class="leaderboard-item">
                <span class="rank">#{{ idx + 1 }}</span>
                <span class="user">{{ score.User?.username || score.email }}</span>
                <span class="time">{{ formatTime(score.timeInSeconds) }}</span>
                <span class="date">{{ new Date(score.completedAt).toLocaleDateString() }}</span>
            </div>
            <div v-if="leaderboard.length === 0" class="no-scores">No scores yet. Be the first!</div>
        </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue';
import api from '../api';

// Icons library
const ICONS = [
  'fa-solid fa-cat', 'fa-solid fa-dog', 'fa-solid fa-fish', 'fa-solid fa-bug', 'fa-solid fa-hippo', 'fa-solid fa-otter', 'fa-solid fa-crow', 'fa-solid fa-frog',
  'fa-solid fa-horse', 'fa-solid fa-spider', 'fa-solid fa-kiwi-bird', 'fa-solid fa-worm', 'fa-solid fa-locust', 'fa-solid fa-mosquito', 'fa-solid fa-anchor', 'fa-solid fa-heart',
  'fa-solid fa-star', 'fa-solid fa-bomb', 'fa-solid fa-bolt', 'fa-solid fa-cloud', 'fa-solid fa-moon', 'fa-solid fa-sun', 'fa-solid fa-snowflake', 'fa-solid fa-umbrella',
  'fa-solid fa-fire', 'fa-solid fa-droplet', 'fa-solid fa-leaf', 'fa-solid fa-tree', 'fa-solid fa-seedling', 'fa-solid fa-lemon', 'fa-solid fa-carrot', 'fa-solid fa-pepper-hot'
];

const PASTEL_COLORS = [
    '#FFB3BA', // Red
    '#FFDFBA', // Orange
    '#FFFFBA', // Yellow
    '#BAFFC9', // Green
    '#BAE1FF', // Blue
    '#E6E6FA', // Lavender
    '#FFC3A0', // Peach
    '#D5AAFF'  // Purple
];

const tileCount = ref(16);
const cards = ref([]);
const isPlaying = ref(false);
const isGameOver = ref(false);
const timer = ref(0);
let timerInterval = null;
const leaderboard = ref([]);

const formattedTime = computed(() => {
    return formatTime(timer.value);
});

function formatTime(seconds) {
    const m = Math.floor(seconds / 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
}

const gridStyle = computed(() => {
    // Calculate optimal grid columns based on tile count
    // sqrt(16) = 4, sqrt(64) = 8
    const cols = Math.ceil(Math.sqrt(tileCount.value));
    return {
        gridTemplateColumns: `repeat(${cols}, 1fr)`
    };
});

const fetchLeaderboard = async () => {
    try {
        const res = await api.get(`/memory/leaderboard?tileCount=${tileCount.value}`);
        leaderboard.value = res.data;
    } catch (e) {
        console.error('Failed to fetch leaderboard', e);
    }
};

watch(tileCount, fetchLeaderboard);

const startGame = () => {
    // Generate Cards
    const pairCount = tileCount.value / 2;
    const selectedIcons = ICONS.slice(0, Math.min(pairCount, ICONS.length));
    
    // If we need more icons than we have unique ones, reuse (unlikely with 64 max / 2 = 32 required, we have 32)
    while (selectedIcons.length < pairCount) {
        selectedIcons.push(ICONS[Math.floor(Math.random() * ICONS.length)]);
    }

    const deck = [];
    selectedIcons.forEach((icon, index) => {
        const id1 = Math.random().toString(36).substr(2, 9);
        const id2 = Math.random().toString(36).substr(2, 9);
        // Cycle through pastel colors
        const color = PASTEL_COLORS[index % PASTEL_COLORS.length];

        deck.push({ id: id1, icon, color, flipped: false, matched: false });
        deck.push({ id: id2, icon, color, flipped: false, matched: false });
    });

    // Shuffle
    for (let i = deck.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [deck[i], deck[j]] = [deck[j], deck[i]];
    }

    cards.value = deck;
    isPlaying.value = true;
    isGameOver.value = false;
    timer.value = 0;
    
    if (timerInterval) clearInterval(timerInterval);
    timerInterval = setInterval(() => {
        timer.value++;
    }, 1000);
};

const handleCardClick = (index) => {
    const card = cards.value[index];
    
    // Ignore if already flipped, matched, or if we have 2 flipped already
    if (card.flipped || card.matched) return;
    
    const flippedCount = cards.value.filter(c => c.flipped && !c.matched).length;
    if (flippedCount >= 2) return;

    // Flip It
    card.flipped = true;

    // Check Match
    const currentFlipped = cards.value.filter(c => c.flipped && !c.matched);
    if (currentFlipped.length === 2) {
        const [c1, c2] = currentFlipped;
        if (c1.icon === c2.icon) {
            // Match!
            c1.matched = true;
            c2.matched = true;
            checkGameOver();
        } else {
            // No Match - unflip after delay
            setTimeout(() => {
                c1.flipped = false;
                c2.flipped = false;
            }, 1000);
        }
    }
};

const checkGameOver = async () => {
    if (cards.value.every(c => c.matched)) {
        clearInterval(timerInterval);
        isPlaying.value = false;
        isGameOver.value = true;
        
        // Save Score
        try {
            await api.post('/memory/score', {
                timeInSeconds: timer.value,
                tileCount: tileCount.value
            });
            fetchLeaderboard();
        } catch (e) {
            console.error('Failed to save score', e);
        }
    }
};

const resetGame = () => {
    isGameOver.value = false;
    // Don't auto start, let user config again? Or just restart? 
    // "user can refresh and start new game" -> Let's show config again
    isPlaying.value = false;
};

onMounted(fetchLeaderboard);
</script>

<style scoped>
.game-container {
    max-width: 800px;
    margin: 2rem auto;
    padding: 1rem;
    display: flex;
    flex-direction: column;
    gap: 2rem;
}

.game-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.back-btn {
    background: transparent;
    border: 1px solid var(--border);
    color: var(--text-light);
}
.back-btn:hover {
    background: var(--bg);
}

.timer {
    font-size: 1.5rem;
    font-weight: bold;
    color: var(--primary);
}

/* Config Config */
.config-panel {
    text-align: center;
    background: var(--surface);
    padding: 2rem;
    border-radius: var(--radius);
    box-shadow: var(--shadow);
}

.slider {
    width: 100%;
    max-width: 300px;
    margin: 1rem 0;
}

.start-btn {
    padding: 0.75rem 2rem;
    font-size: 1.25rem;
}

/* Board */
.game-board {
    display: grid;
    gap: 1rem;
    justify-content: center;
    perspective: 1000px;
}

.card {
    aspect-ratio: 1;
    background-color: transparent;
    cursor: pointer;
    perspective: 1000px;
}

.card-inner {
    position: relative;
    width: 100%;
    height: 100%;
    text-align: center;
    transition: transform 0.6s;
    transform-style: preserve-3d;
    box-shadow: var(--shadow);
    border-radius: var(--radius);
}

.card.flipped .card-inner {
    transform: rotateY(180deg);
}

.card-front, .card-back {
    position: absolute;
    width: 100%;
    height: 100%;
    backface-visibility: hidden;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 2rem;
    border-radius: var(--radius);
}

.card-front {
    background-color: var(--surface);
    color: var(--text-light);
    border: 1px solid var(--border);
}

.card-back {
    /* Background color set inline */
    color: #1f2937; /* Always dark for contrast with pastel */
    transform: rotateY(180deg);
}

.card-back i {
    font-size: 6rem; /* Target ~96px */
    max-width: 80%;
    max-height: 80%;
    /* Ensure it scales down if tile is small */
    font-size: clamp(2rem, 10cqw, 6rem); 
}

/* Leaderboard */
.leaderboard-section {
    background: var(--surface);
    padding: 1.5rem;
    border-radius: var(--radius);
}

.leaderboard-list {
    margin-top: 1rem;
}

.leaderboard-item {
    display: flex;
    justify-content: space-between;
    padding: 0.5rem;
    border-bottom: 1px solid var(--border);
}

.rank { width: 30px; font-weight: bold; }
.user { flex: 1; margin-left: 1rem; }
.time { font-family: monospace; }
.date { font-size: 0.8rem; color: var(--text-light); margin-left: 1rem; }

/* Modal */
.game-over-modal {
    position: fixed;
    top: 0; left: 0; right: 0; bottom: 0;
    background: rgba(0,0,0,0.5);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 100;
}

.modal-content {
    background: var(--surface);
    padding: 3rem;
    border-radius: var(--radius);
    text-align: center;
}
</style>
