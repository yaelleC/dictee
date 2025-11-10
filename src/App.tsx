import { useState, useEffect } from 'react'
import Game from './components/Game'
import ParentScreen from './components/ParentScreen'
import { type VoiceType, speakWithVoice, getAvailableFrenchVoices } from './utils/voiceUtils'
import './App.css'

type Screen = 'menu' | 'game' | 'parent'

function App() {
  const [currentScreen, setCurrentScreen] = useState<Screen>('menu')
  const [customWords, setCustomWords] = useState<string[] | null>(null)
  const [theme, setTheme] = useState<string>('Mozart')
  const [voiceType, setVoiceType] = useState<VoiceType>('woman')

  // Load voice preference from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('dictee-voice')
    if (saved && (saved === 'man' || saved === 'woman' || saved === 'child')) {
      setVoiceType(saved)
    }
  }, [])

  const handleVoiceChange = (newVoice: VoiceType) => {
    setVoiceType(newVoice)
    localStorage.setItem('dictee-voice', newVoice)
  }

  const handleTestVoice = () => {
    // Test with a simple French word
    speakWithVoice('bonjour', voiceType)
  }

  // Check available French voices on mount
  useEffect(() => {
    const checkVoices = () => {
      const frenchVoices = getAvailableFrenchVoices()
      if (frenchVoices.length === 0) {
        console.warn('No French voices detected. The app may not pronounce words correctly.')
        console.log('Available voices:', window.speechSynthesis.getVoices().map(v => `${v.name} (${v.lang})`))
      } else {
        console.log('French voices found:', frenchVoices.map(v => `${v.name} (${v.lang})`))
      }
    }
    
    // Wait a bit for voices to load
    setTimeout(checkVoices, 500)
    if (window.speechSynthesis.onvoiceschanged) {
      window.speechSynthesis.onvoiceschanged = checkVoices
    }
  }, [])

  const handleStartGame = (words: string[], theme: string) => {
    setCustomWords(words)
    setTheme(theme)
    setCurrentScreen('game')
  }

  const handleBackToMenu = () => {
    setCurrentScreen('menu')
    setCustomWords(null)
    setTheme('Mozart')
  }

  if (currentScreen === 'parent') {
    return (
      <div className="app">
        <ParentScreen
          onStartGame={handleStartGame}
          onBack={handleBackToMenu}
          voiceType={voiceType}
          onVoiceChange={handleVoiceChange}
        />
      </div>
    )
  }

  if (currentScreen === 'game') {
    return (
      <div className="app">
        <Game
          customWords={customWords}
          theme={theme}
          onBackToMenu={handleBackToMenu}
          voiceType={voiceType}
        />
      </div>
    )
  }

  // Menu screen
  return (
    <div className="app">
      <div className="menu-container">
        <div className="menu-content">
          <h1>Dictée Française</h1>
          <p className="menu-subtitle">Pratiquez votre orthographe en français</p>
          
          <div className="voice-selection">
            <label className="voice-label">Voix:</label>
            <div className="voice-options">
              <button
                className={`voice-button ${voiceType === 'man' ? 'active' : ''}`}
                onClick={() => handleVoiceChange('man')}
                type="button"
              >
                👨 Homme
              </button>
              <button
                className={`voice-button ${voiceType === 'woman' ? 'active' : ''}`}
                onClick={() => handleVoiceChange('woman')}
                type="button"
              >
                👩 Femme
              </button>
              <button
                className={`voice-button ${voiceType === 'child' ? 'active' : ''}`}
                onClick={() => handleVoiceChange('child')}
                type="button"
              >
                👶 Enfant
              </button>
            </div>
            <button
              className="test-voice-button"
              onClick={handleTestVoice}
              type="button"
            >
              🔊 Tester la voix (bonjour)
            </button>
          </div>

          <div className="menu-buttons">
            <button
              className="menu-button primary"
              onClick={() => {
                // Load theme from localStorage or use default
                const savedTheme = localStorage.getItem('dictee-theme') || 'Mozart'
                setTheme(savedTheme)
                setCurrentScreen('game')
              }}
            >
              🎮 Jouer avec la liste par défaut
            </button>
            <button
              className="menu-button secondary"
              onClick={() => setCurrentScreen('parent')}
            >
              👨‍👩‍👧 Mode Parent
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default App

