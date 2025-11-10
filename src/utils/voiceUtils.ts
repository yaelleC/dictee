export type VoiceType = 'man' | 'woman' | 'child'

// Common French voice names across different browsers/OS
const FRENCH_FEMALE_VOICES = [
  'amélie',
  'aurelie',
  'marie',
  'sophie',
  'claire',
  'celine',
  'victoria',
  'zira',
  'samantha',
  'audrey',
  'helene',
]

const FRENCH_MALE_VOICES = [
  'thomas',
  'nicolas',
  'david',
  'alex',
  'jean',
  'pierre',
  'michel',
  'alexandre',
]

export const getVoiceSettings = (voiceType: VoiceType) => {
  const voices = window.speechSynthesis.getVoices()
  
  // Filter for French voices - be more strict
  const frenchVoices = voices.filter((voice) => {
    const lang = voice.lang.toLowerCase()
    // Accept fr-FR, fr-CA, fr-BE, fr-CH, etc.
    return lang.startsWith('fr')
  })

  if (frenchVoices.length === 0) {
    console.warn('No French voices found. Available voices:', voices.map(v => `${v.name} (${v.lang})`))
  }

  let selectedVoice: SpeechSynthesisVoice | null = null
  let pitch = 1
  let rate = 0.8

  // Always prioritize French voices - never fall back to non-French
  const availableVoices = frenchVoices.length > 0 ? frenchVoices : []

  if (availableVoices.length === 0) {
    // If no French voices, return null and we'll rely on lang setting
    return {
      voice: null,
      pitch,
      rate,
    }
  }

  switch (voiceType) {
    case 'child':
      // Higher pitch for child voice
      pitch = 1.4
      rate = 0.9
      // Try to find a child-specific voice
      selectedVoice =
        availableVoices.find((v) => {
          const name = v.name.toLowerCase()
          return name.includes('child') || name.includes('kid') || name.includes('enfant')
        }) ||
        // Fallback to first available French voice
        availableVoices[0] ||
        null
      break

    case 'woman':
      pitch = 1.15
      rate = 0.8
      // Try to find a female French voice by name
      selectedVoice =
        availableVoices.find((v) => {
          const name = v.name.toLowerCase()
          return FRENCH_FEMALE_VOICES.some(fv => name.includes(fv))
        }) ||
        // Try to exclude known male names
        availableVoices.find((v) => {
          const name = v.name.toLowerCase()
          return !FRENCH_MALE_VOICES.some(mv => name.includes(mv)) &&
                 !name.includes('homme') &&
                 !name.includes('male') &&
                 !name.includes('man')
        }) ||
        // Last resort: use first French voice
        availableVoices[0] ||
        null
      break

    case 'man':
    default:
      pitch = 0.85
      rate = 0.8
      // Try to find a male French voice by name
      selectedVoice =
        availableVoices.find((v) => {
          const name = v.name.toLowerCase()
          return FRENCH_MALE_VOICES.some(mv => name.includes(mv)) ||
                 name.includes('homme') ||
                 name.includes('male') ||
                 name.includes('man')
        }) ||
        // Fallback to first available French voice
        availableVoices[0] ||
        null
      break
  }

  return {
    voice: selectedVoice,
    pitch,
    rate,
  }
}

export const speakWithVoice = (
  text: string,
  voiceType: VoiceType = 'woman'
) => {
  const { voice, pitch, rate } = getVoiceSettings(voiceType)
  const utterance = new SpeechSynthesisUtterance(text)
  
  // Force French language
  utterance.lang = 'fr-FR'
  utterance.rate = rate
  utterance.pitch = pitch

  // Always set the voice if available (this ensures proper French pronunciation)
  if (voice) {
    utterance.voice = voice
    // Also ensure the language matches
    utterance.lang = voice.lang
  } else {
    // If no voice found, still force French language
    utterance.lang = 'fr-FR'
  }

  window.speechSynthesis.speak(utterance)
  return utterance
}

// Get available French voices for debugging/preview
export const getAvailableFrenchVoices = () => {
  const voices = window.speechSynthesis.getVoices()
  return voices.filter((voice) => voice.lang.toLowerCase().startsWith('fr'))
}

