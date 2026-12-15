import { createRoot } from 'react-dom/client'
import './styles.css'
import App from './App.jsx'

// 说明：训练营不启用 StrictMode，避免开发模式下 Effect 双跑干扰“执行次数”观察
createRoot(document.getElementById('root')).render(<App />)
