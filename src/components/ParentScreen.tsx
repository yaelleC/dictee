import { useState, useEffect } from 'react'
import { type VoiceType, speakWithVoice } from '../utils/voiceUtils'
import './ParentScreen.css'

interface ParentScreenProps {
  onStartGame: (words: string[], theme: string) => void
  onBack: () => void
  voiceType: VoiceType
  onVoiceChange: (voice: VoiceType) => void
}

const ParentScreen = ({ onStartGame, onBack, voiceType, onVoiceChange }: ParentScreenProps) => {
  const [words, setWords] = useState<string[]>([''])
  const [savedWords, setSavedWords] = useState<string[]>([])
  const [theme, setTheme] = useState<string>('Mozart')

  // Load saved words and theme from localStorage on mount
  useEffect(() => {
    // First try to load draft (most recent), then saved list
    const draft = localStorage.getItem('dictee-words-draft')
    const saved = localStorage.getItem('dictee-words')
    const savedTheme = localStorage.getItem('dictee-theme')
    
    let wordsToLoad: string[] | null = null
    
    if (draft) {
      try {
        const parsed = JSON.parse(draft)
        if (Array.isArray(parsed) && parsed.length > 0) {
          wordsToLoad = parsed
        }
      } catch (e) {
        // Invalid data, ignore
      }
    }
    
    if (!wordsToLoad && saved) {
      try {
        const parsed = JSON.parse(saved)
        if (Array.isArray(parsed) && parsed.length > 0) {
          wordsToLoad = parsed
        }
      } catch (e) {
        // Invalid data, ignore
      }
    }
    
    if (wordsToLoad) {
      setSavedWords(wordsToLoad)
      setWords([...wordsToLoad, ''])
    }
    
    if (savedTheme) {
      setTheme(savedTheme)
    }
  }, [])

  // Auto-save draft function
  const autoSaveDraft = (wordsToSave: string[]) => {
    const validWords = wordsToSave.filter((word) => word.trim() !== '')
    if (validWords.length > 0) {
      // Save as draft
      localStorage.setItem('dictee-words-draft', JSON.stringify(validWords))
      // Also update the main saved list if it's the same
      const currentSaved = localStorage.getItem('dictee-words')
      if (currentSaved) {
        try {
          const parsed = JSON.parse(currentSaved)
          if (JSON.stringify(parsed) === JSON.stringify(validWords)) {
            // Same as saved, update savedWords state
            setSavedWords(validWords)
          }
        } catch (e) {
          // Ignore
        }
      }
    } else {
      // If empty, remove draft
      localStorage.removeItem('dictee-words-draft')
    }
  }

  const handleWordChange = (index: number, value: string) => {
    const newWords = [...words]
    newWords[index] = value
    setWords(newWords)
    // Auto-save draft to localStorage
    autoSaveDraft(newWords)
  }

  const handleAddWord = () => {
    const newWords = [...words, '']
    setWords(newWords)
    autoSaveDraft(newWords)
  }

  const handleRemoveWord = (index: number) => {
    if (words.length > 1) {
      const newWords = words.filter((_, i) => i !== index)
      setWords(newWords)
      autoSaveDraft(newWords)
    }
  }

  const handleSave = () => {
    const validWords = words.filter((word) => word.trim() !== '')
    if (validWords.length === 0) {
      alert('Veuillez ajouter au moins un mot.')
      return
    }
    localStorage.setItem('dictee-words', JSON.stringify(validWords))
    localStorage.setItem('dictee-words-draft', JSON.stringify(validWords))
    setSavedWords(validWords)
    alert('Liste de mots sauvegardée!')
  }

  const handleStart = () => {
    const validWords = words.filter((word) => word.trim() !== '')
    if (validWords.length === 0) {
      alert('Veuillez ajouter au moins un mot avant de commencer.')
      return
    }
    const trimmedTheme = theme.trim() || 'Mozart'
    if (!trimmedTheme) {
      alert('Veuillez entrer un thème pour les phrases.')
      return
    }
    // Auto-save when starting the game
    localStorage.setItem('dictee-words', JSON.stringify(validWords))
    localStorage.setItem('dictee-words-draft', JSON.stringify(validWords))
    localStorage.setItem('dictee-theme', trimmedTheme)
    setSavedWords(validWords)
    onStartGame(validWords, trimmedTheme)
  }

  const handleClear = () => {
    if (confirm('Êtes-vous sûr de vouloir effacer tous les mots?')) {
      setWords([''])
      localStorage.removeItem('dictee-words')
      localStorage.removeItem('dictee-words-draft')
      setSavedWords([])
    }
  }

  const handleLoadSaved = () => {
    if (savedWords.length > 0) {
      setWords([...savedWords, ''])
    }
  }

  const handleTestVoice = () => {
    // Test with a simple French word
    speakWithVoice('bonjour', voiceType)
  }

  return (
    <div className="parent-container">
      <div className="parent-content">
        <h1>Mode Parent</h1>
        <p className="parent-subtitle">
          Ajoutez les mots que votre enfant doit apprendre aujourd'hui
        </p>

        <div className="theme-input-section">
          <label className="theme-label">Thème pour les phrases:</label>
          <input
            type="text"
            value={theme}
            onChange={(e) => {
              setTheme(e.target.value)
              localStorage.setItem('dictee-theme', e.target.value.trim() || 'Mozart')
            }}
            placeholder="Ex: Mozart, Nature, Animaux..."
            className="theme-input"
            autoComplete="off"
          />
          <p className="theme-hint">
            Les phrases du niveau 2 utiliseront tous les mots de la liste et seront sur ce thème.
          </p>
        </div>

        <div className="voice-selection-parent">
          <label className="voice-label-parent">Voix:</label>
          <div className="voice-options-parent">
            <button
              className={`voice-button-parent ${voiceType === 'man' ? 'active' : ''}`}
              onClick={() => onVoiceChange('man')}
              type="button"
            >
              👨 Homme
            </button>
            <button
              className={`voice-button-parent ${voiceType === 'woman' ? 'active' : ''}`}
              onClick={() => onVoiceChange('woman')}
              type="button"
            >
              👩 Femme
            </button>
            <button
              className={`voice-button-parent ${voiceType === 'child' ? 'active' : ''}`}
              onClick={() => onVoiceChange('child')}
              type="button"
            >
              👶 Enfant
            </button>
          </div>
          <button
            type="button"
            className="test-voice-button-parent"
            onClick={handleTestVoice}
          >
            🔊 Tester la voix (bonjour)
          </button>
        </div>

        {savedWords.length > 0 && (
          <div className="saved-words-info">
            <p>Liste sauvegardée: {savedWords.length} mot(s)</p>
            <button
              type="button"
              className="load-button"
              onClick={handleLoadSaved}
            >
              Charger la liste sauvegardée
            </button>
          </div>
        )}

        <div className="words-list">
          {words.map((word, index) => (
            <div key={index} className="word-input-row">
              <input
                type="text"
                value={word}
                onChange={(e) => handleWordChange(index, e.target.value)}
                placeholder={`Mot ${index + 1}`}
                className="word-input-field"
                autoComplete="off"
                spellCheck="false"
              />
              {words.length > 1 && (
                <button
                  type="button"
                  className="remove-button"
                  onClick={() => handleRemoveWord(index)}
                  aria-label="Supprimer"
                >
                  ✕
                </button>
              )}
            </div>
          ))}
        </div>

        <button
          type="button"
          className="add-word-button"
          onClick={handleAddWord}
        >
          + Ajouter un mot
        </button>

        <div className="parent-actions">
          <button
            type="button"
            className="save-button"
            onClick={handleSave}
          >
            💾 Sauvegarder
          </button>
          <button
            type="button"
            className="clear-button"
            onClick={handleClear}
          >
            🗑️ Effacer
          </button>
        </div>

        <div className="start-game-section">
          <button
            type="button"
            className="start-game-button"
            onClick={handleStart}
          >
            Commencer la dictée
          </button>
          <button
            type="button"
            className="back-button"
            onClick={onBack}
          >
            Retour au menu
          </button>
        </div>
      </div>
    </div>
  )
}

export default ParentScreen

