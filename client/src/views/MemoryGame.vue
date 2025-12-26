<template>
  <div class="max-w-5xl mx-auto p-4 sm:p-6 min-h-screen">
    <!-- Header -->
    <header class="flex flex-col sm:flex-row justify-between items-center mb-8 gap-4">
      <div class="flex-1 w-full sm:w-auto">
        <button 
          @click="$router.push('/')" 
          class="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors text-sm font-medium"
        >
          <i class="fa-solid fa-arrow-left"></i> Dashboard
        </button>
      </div>
      
      <h1 class="text-2xl font-bold text-gray-800 order-first sm:order-none">Memory Game</h1>
      
      <div class="flex-1 flex justify-end w-full sm:w-auto">
        <div v-if="isPlaying || isGameOver" class="flex items-center gap-2 px-4 py-2 bg-indigo-50 text-indigo-700 rounded-full font-mono font-bold border border-indigo-100">
           <i class="fa-solid fa-stopwatch"></i> {{ formattedTime }}
        </div>
      </div>
    </header>

    <!-- Config Screen -->
    <div v-if="!isPlaying && !isGameOver" class="max-w-md mx-auto bg-white p-8 rounded-2xl shadow-xl border border-gray-100 text-center">
      <h2 class="text-xl font-bold text-gray-800 mb-6">New Game</h2>
      <div class="mb-8">
        <label class="block text-gray-600 mb-4 font-medium">
          Number of Tiles: <span class="text-blue-600">{{ tileCount }}</span> 
          <span class="text-sm text-gray-400">({{ tileCount / 2 }} pairs)</span>
        </label>
        <select v-model="tileCount" class="w-full p-2 border border-gray-200 rounded-lg mb-4">
          <option v-for="count in [16,20,24,28,32,36,40,44,48,52,56,60,64]" :key="count" :value="count">
            {{ count }}
          </option>
        </select>
        <!-- <input 
          type="range" 
          v-model.number="tileCount" 
          min="16" 
          max="64" 
          step="2"
          class="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
        /> -->
      </div>
      <button 
        @click="startGame" 
        class="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl transition-all shadow-lg shadow-blue-200 active:scale-95"
      >
        Start Game
      </button>
    </div>

    <!-- Game Board -->
    <div v-if="isPlaying || isGameOver" class="flex justify-center mb-12">
      <div 
        class="grid gap-2 sm:gap-4 w-full max-w-4xl" 
        :style="gridStyle"
      >
        <div 
          v-for="(card, index) in cards" 
          :key="card.id" 
          class="aspect-square cursor-pointer [perspective:1000px]" 
          @click="handleCardClick(index)"
        >
          <div 
            class="relative w-full h-full transition-transform duration-500 [transform-style:preserve-3d]"
            :class="{ '[transform:rotateY(180deg)]': card.flipped || card.matched }"
          >
            <!-- Card Front (Hidden) -->
            <div class="absolute inset-0 bg-white border-2 border-gray-200 rounded-lg sm:rounded-xl flex items-center justify-center text-gray-300 text-xl sm:text-2xl [backface-visibility:hidden] shadow-sm">
              <i class="fa-solid fa-question"></i>
            </div>
            <!-- Card Back (Shown) -->
            <div 
              class="absolute inset-0 rounded-lg sm:rounded-xl flex items-center justify-center text-white text-xl sm:text-2xl [backface-visibility:hidden] [transform:rotateY(180deg)] shadow-md"
              :style="{ backgroundColor: card.color }"
            >
              <i :class="card.icon"></i>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Game Over Modal -->
    <div v-if="isGameOver" class="fixed inset-0 bg-gray-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
        <div class="bg-white rounded-2xl p-8 max-w-sm w-full text-center shadow-2xl">
            <h2 class="text-3xl font-black text-gray-800 mb-2">🎉 Game Over!</h2>
            <p class="text-gray-600 mb-8 text-lg">Completed in <span class="font-bold text-blue-600">{{ formattedTime }}</span></p>
            <button 
              @click="resetGame" 
              class="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl transition-colors shadow-lg shadow-blue-100"
            >
              Play Again
            </button>
        </div>
    </div>

    <!-- Leaderboard Section -->
    <div class="mt-8 bg-gray-50 rounded-2xl p-6 border border-gray-100">
        <h3 class="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
          <i class="fa-solid fa-trophy text-yellow-500"></i>
          Top 10 Scores ({{ tileCount }} tiles)
        </h3>
        <div class="space-y-2">
            <div 
              v-for="(score, idx) in leaderboard" 
              :key="score.id" 
              class="flex items-center justify-between p-3 bg-white rounded-xl border border-gray-100 shadow-sm"
            >
                <div class="flex items-center gap-3">
                  <span class="w-6 text-sm font-bold text-gray-400">#{{ idx + 1 }}</span>
                  <span class="font-medium text-gray-700">{{ score.email }}</span>
                </div>
                <div class="flex items-center gap-4 text-sm">
                  <span class="font-mono font-bold text-indigo-600 bg-indigo-50 px-2 py-1 rounded">{{ formatTime(score.timeInSeconds) }}</span>
                  <span class="text-gray-400 hidden sm:inline">{{ new Date(score.completedAt).toLocaleDateString() }}</span>
                </div>
            </div>
            <div v-if="leaderboard.length === 0" class="text-center py-8 text-gray-400 italic bg-white rounded-xl border border-dashed border-gray-200">
              No scores yet. Be the first!
            </div>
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