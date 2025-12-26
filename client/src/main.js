import { createApp } from 'vue';
import { createPinia } from 'pinia'; // 1. Import Pinia
import App from './App.vue';
import router from './router'; // This points to your src/router/ folder
import './assets/style.css';

const app = createApp(App);
const pinia = createPinia(); // 2. Create Pinia instance

app.use(pinia); // 3. Use Pinia
app.use(router);
app.mount('#app');
