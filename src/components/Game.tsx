import { useState, useEffect, useRef } from 'react'
import { FRENCH_WORDS } from '../data/words'
import { speakWithVoice, type VoiceType } from '../utils/voiceUtils'
import { generateSentences } from '../utils/sentenceGenerator'
import './Game.css'

interface GameProps {
  customWords?: string[] | null
  theme?: string
  onBackToMenu?: () => void
  voiceType?: VoiceType
}

interface Mistake {
  word: string
  incorrectAnswer: string
}

// Fisher-Yates shuffle algorithm
const shuffleArray = <T,>(array: T[]): T[] => {
  const shuffled = [...array]
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
  }
  return shuffled
}

type GameMode = 'words' | 'transition' | 'sentences' | 'finished'

const Game = ({ customWords, theme = 'Mozart', onBackToMenu, voiceType = 'woman' }: GameProps) => {
  const [gameMode, setGameMode] = useState<GameMode>('words')
  const [currentWordIndex, setCurrentWordIndex] = useState(0)
  const [currentSentenceIndex, setCurrentSentenceIndex] = useState(0)
  const [input, setInput] = useState('')
  const [score, setScore] = useState(0)
  const [level1Score, setLevel1Score] = useState(0)
  const [level1Errors, setLevel1Errors] = useState(0)
  const [level1Time, setLevel1Time] = useState(0)
  const [errors, setErrors] = useState(0)
  const [mistakes, setMistakes] = useState<Mistake[]>([])
  const [level1Mistakes, setLevel1Mistakes] = useState<Mistake[]>([])
  const [timeElapsed, setTimeElapsed] = useState(0)
  const [isGameActive, setIsGameActive] = useState(true)
  const [isError, setIsError] = useState(false)
  const [hasStarted, setHasStarted] = useState(false)
  const [shuffledWords, setShuffledWords] = useState<string[]>([])
  const [sentences, setSentences] = useState<string[]>([])
  const inputRef = useRef<HTMLInputElement>(null)
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null)

  const baseWords = customWords && customWords.length > 0 ? customWords : FRENCH_WORDS
  const words = shuffledWords.length > 0 ? shuffledWords : baseWords
  const currentWord = gameMode === 'words' ? words[currentWordIndex] : ''
  const currentSentence = gameMode === 'sentences' ? sentences[currentSentenceIndex] : ''
  const trimmedCurrentWord = currentWord.trim()
  const trimmedCurrentSentence = currentSentence.trim()
  const trimmedInput = input.trim()

  // Timer
  useEffect(() => {
    if (!hasStarted || !isGameActive || gameMode === 'transition') return

    const interval = setInterval(() => {
      setTimeElapsed((prev) => prev + 1)
    }, 1000)

    return () => clearInterval(interval)
  }, [hasStarted, isGameActive, gameMode])

  // Load voices when component mounts
  useEffect(() => {
    // Some browsers need voices to be loaded
    const loadVoices = () => {
      window.speechSynthesis.getVoices()
    }
    loadVoices()
    if (window.speechSynthesis.onvoiceschanged !== undefined) {
      window.speechSynthesis.onvoiceschanged = loadVoices
    }
  }, [])

  // Speak the word/sentence when it changes
  useEffect(() => {
    if (!hasStarted || gameMode === 'finished') return

    // Cancel any ongoing speech
    if (utteranceRef.current) {
      window.speechSynthesis.cancel()
    }

    // Small delay before speaking to ensure voices are loaded
    const timeout = setTimeout(() => {
      const textToSpeak = gameMode === 'words' ? currentWord : currentSentence
      if (textToSpeak) {
        const utterance = speakWithVoice(textToSpeak, voiceType)
        utteranceRef.current = utterance
      }
    }, 300)

    return () => {
      clearTimeout(timeout)
      window.speechSynthesis.cancel()
    }
  }, [currentWordIndex, currentSentenceIndex, currentWord, currentSentence, hasStarted, voiceType, gameMode])

  // Focus input when word/sentence changes
  useEffect(() => {
    if (hasStarted && inputRef.current) {
      inputRef.current.focus()
    }
  }, [currentWordIndex, currentSentenceIndex, hasStarted, gameMode])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const value = e.target.value
    setInput(value)
    setIsError(false)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (!hasStarted) {
      // Shuffle words when starting the game
      const shuffled = shuffleArray(baseWords)
      setShuffledWords(shuffled)
      setHasStarted(true)
      return
    }

    if (gameMode === 'words') {
      // Case-sensitive comparison for words (only trim whitespace)
      if (trimmedInput === trimmedCurrentWord) {
        // Correct answer
        setScore((prev) => prev + 1)
        setInput('')
        setIsError(false)
        
        // Move to next word
        if (currentWordIndex < words.length - 1) {
          setCurrentWordIndex((prev) => prev + 1)
        } else {
          // Words completed, save level 1 stats and show transition screen
          setLevel1Score(score)
          setLevel1Errors(errors)
          setLevel1Time(timeElapsed)
          setLevel1Mistakes([...mistakes])
          setIsGameActive(false) // Pause game for transition
          setGameMode('transition')
          setInput('')
        }
      } else {
        // Incorrect answer
        setIsError(true)
        setErrors((prev) => prev + 1)
        // Track the mistake
        setMistakes((prev) => {
          // Check if we already have a mistake for this word
          const existingMistake = prev.find((m) => m.word === currentWord)
          if (existingMistake) {
            // Update the incorrect answer if different
            if (existingMistake.incorrectAnswer !== trimmedInput) {
              return prev.map((m) =>
                m.word === currentWord
                  ? { ...m, incorrectAnswer: trimmedInput }
                  : m
              )
            }
            return prev
          }
          // Add new mistake
          return [...prev, { word: currentWord, incorrectAnswer: trimmedInput }]
        })
        // Don't clear input, let them try again
      }
    } else if (gameMode === 'sentences') {
      // Case-sensitive comparison for sentences (only trim whitespace)
      if (trimmedInput === trimmedCurrentSentence) {
        // Correct answer
        setScore((prev) => prev + 1)
        setInput('')
        setIsError(false)
        
        // Move to next sentence
        if (currentSentenceIndex < sentences.length - 1) {
          setCurrentSentenceIndex((prev) => prev + 1)
        } else {
          // All sentences completed, game finished
          setGameMode('finished')
          setIsGameActive(false)
        }
      } else {
        // Incorrect answer
        setIsError(true)
        setErrors((prev) => prev + 1)
        // Track the mistake
        setMistakes((prev) => {
          // Check if we already have a mistake for this sentence
          const existingMistake = prev.find((m) => m.word === currentSentence)
          if (existingMistake) {
            // Update the incorrect answer if different
            if (existingMistake.incorrectAnswer !== trimmedInput) {
              return prev.map((m) =>
                m.word === currentSentence
                  ? { ...m, incorrectAnswer: trimmedInput }
                  : m
              )
            }
            return prev
          }
          // Add new mistake
          return [...prev, { word: currentSentence, incorrectAnswer: trimmedInput }]
        })
        // Don't clear input, let them try again
      }
    }
  }

  const handleReplay = () => {
    if (utteranceRef.current) {
      window.speechSynthesis.cancel()
    }
    const textToSpeak = gameMode === 'words' ? currentWord : currentSentence
    if (textToSpeak) {
      const utterance = speakWithVoice(textToSpeak, voiceType)
      utteranceRef.current = utterance
    }
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  if (!hasStarted) {
    return (
      <div className="game-container">
        <div className="start-screen">
          <h1>Dictée Française</h1>
          <p className="subtitle">Pratiquez votre orthographe en français</p>
          <p className="instructions">
            Écoutez le mot prononcé et écrivez-le correctement.
            <br />
            Vous gagnez un point pour chaque mot correct.
            <br />
            Après les mots, vous écrirez des phrases sur le thème de Mozart.
            <br />
            {customWords && (
              <span style={{ color: '#667eea', fontWeight: 600 }}>
                Liste personnalisée: {baseWords.length} mot(s)
              </span>
            )}
          </p>
          <form onSubmit={handleSubmit}>
            <button type="submit" className="start-button">
              Commencer
            </button>
          </form>
          {onBackToMenu && (
            <button
              type="button"
              className="back-to-menu-button"
              onClick={onBackToMenu}
            >
              Retour au menu
            </button>
          )}
        </div>
      </div>
    )
  }

  const handleContinueToSentences = () => {
    // Reset score and errors for level 2, but keep timer going
    setScore(0)
    setErrors(0)
    setMistakes([])
    // Generate sentences using all words from the list with the theme
    const generatedSentences = generateSentences(baseWords, theme)
    setSentences(generatedSentences)
    setGameMode('sentences')
    setCurrentSentenceIndex(0)
    setInput('')
    setIsGameActive(true) // Resume game
  }

  if (gameMode === 'transition') {
    return (
      <div className="game-container">
        <div className="transition-screen">
          <h1>Niveau 1 Terminé!</h1>
          <p className="transition-subtitle">Résultats du niveau des mots</p>
          
          <div className="level-stats">
            <div className="level-stat">
              <div className="level-stat-value">{level1Score}</div>
              <div className="level-stat-label">Mots corrects</div>
            </div>
            <div className="level-stat">
              <div className="level-stat-value" style={{ color: '#d32f2f' }}>{level1Errors}</div>
              <div className="level-stat-label">Erreurs</div>
            </div>
            <div className="level-stat">
              <div className="level-stat-value">{formatTime(level1Time)}</div>
              <div className="level-stat-label">Temps</div>
            </div>
          </div>

          {level1Mistakes.length > 0 && (
            <div className="level-mistakes-preview">
              <p className="level-mistakes-title">Mots avec erreurs: {level1Mistakes.length}</p>
            </div>
          )}

          <p className="transition-message">
            Prêt pour le niveau 2?<br />
            Vous allez maintenant écrire des phrases sur le thème de <strong>{theme}</strong>.<br />
            Tous les mots de la liste seront utilisés dans les phrases.
          </p>

          <div className="transition-actions">
            <button
              className="continue-button"
              onClick={handleContinueToSentences}
            >
              Continuer vers le niveau 2
            </button>
            {onBackToMenu && (
              <button
                className="back-to-menu-button"
                onClick={onBackToMenu}
              >
                Retour au menu
              </button>
            )}
          </div>
        </div>
      </div>
    )
  }

  if (!isGameActive || gameMode === 'finished') {
    return (
      <div className="game-container">
        <div className="end-screen">
          <h1>Félicitations!</h1>
          <div className="stats">
            <div className="stat">
              <div className="stat-value">{score}</div>
              <div className="stat-label">Mots corrects</div>
            </div>
            <div className="stat">
              <div className="stat-value" style={{ color: '#d32f2f' }}>{errors}</div>
              <div className="stat-label">Erreurs</div>
            </div>
            <div className="stat">
              <div className="stat-value">{formatTime(timeElapsed)}</div>
              <div className="stat-label">Temps</div>
            </div>
          </div>

          {mistakes.length > 0 && (
            <div className="mistakes-list">
              <h2 className="mistakes-title">Mots avec erreurs:</h2>
              <div className="mistakes-container">
                {mistakes.map((mistake, index) => (
                  <div key={index} className="mistake-item">
                    <div className="mistake-word">
                      <strong>Mot:</strong> {mistake.word}
                    </div>
                    <div className="mistake-answer">
                      <strong>Votre réponse:</strong> {mistake.incorrectAnswer || '(vide)'}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="end-actions">
            <button
              className="restart-button"
              onClick={() => {
                // Reshuffle words for new game
                const shuffled = shuffleArray(baseWords)
                setShuffledWords(shuffled)
                setGameMode('words')
                setCurrentWordIndex(0)
                setCurrentSentenceIndex(0)
                setInput('')
                setScore(0)
                setErrors(0)
                setMistakes([])
                setLevel1Score(0)
                setLevel1Errors(0)
                setLevel1Time(0)
                setLevel1Mistakes([])
                setTimeElapsed(0)
                setIsGameActive(true)
                setHasStarted(false)
                setIsError(false)
                setSentences([])
              }}
            >
              Rejouer
            </button>
            {onBackToMenu && (
              <button
                className="back-to-menu-button"
                onClick={onBackToMenu}
              >
                Retour au menu
              </button>
            )}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className={`game-container ${isError ? 'error' : ''}`}>
      <div className="game-header">
        <div className="score">Score: {score}</div>
        <div className="errors">Erreurs: {errors}</div>
        <div className="timer">{formatTime(timeElapsed)}</div>
        {onBackToMenu && (
          <button
            type="button"
            className="back-button-small"
            onClick={onBackToMenu}
            title="Retour au menu"
          >
            ← Menu
          </button>
        )}
      </div>

      <div className="game-content">
        {gameMode === 'words' && (
          <>
            <div className="word-info">
              <p className="word-number">
                Mot {currentWordIndex + 1} sur {words.length}
              </p>
            </div>
            <button className="replay-button" onClick={handleReplay} type="button">
              🔊 Réécouter
            </button>
            <form onSubmit={handleSubmit} className="input-form">
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={handleInputChange}
                placeholder="Tapez le mot ici..."
                className="word-input"
                autoFocus
                autoComplete="off"
                spellCheck="false"
              />
              <button type="submit" className="submit-button">
                Vérifier
              </button>
            </form>
          </>
        )}

        {gameMode === 'sentences' && (
          <>
            <div className="word-info">
              <p className="word-number">
                Phrase {currentSentenceIndex + 1} sur {sentences.length}
              </p>
              <p className="sentence-theme">Thème: {theme}</p>
            </div>
            <button className="replay-button" onClick={handleReplay} type="button">
              🔊 Réécouter
            </button>
            <form onSubmit={handleSubmit} className="input-form">
              <textarea
                ref={inputRef as any}
                value={input}
                onChange={handleInputChange}
                placeholder="Tapez la phrase ici..."
                className="sentence-input"
                autoFocus
                autoComplete="off"
                spellCheck="false"
                rows={3}
              />
              <button type="submit" className="submit-button">
                Vérifier
              </button>
            </form>
          </>
        )}

        {isError && (
          <div className="error-message">
            ❌ Incorrect. Essayez encore!
          </div>
        )}
      </div>
    </div>
  )
}

export default Game

