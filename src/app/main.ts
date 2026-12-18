import { createApp } from 'vue'

import App from './App.vue'
import router from './router'
import './style.css'
import {createAppPinia} from "@/app/providers";

const app = createApp(App)

app.use(createAppPinia())
app.use(router)

app.mount('#app')
