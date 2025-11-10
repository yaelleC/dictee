// Generate sentences that incorporate all words from the list with a given theme
export const generateSentences = (words: string[], theme: string): string[] => {
  if (words.length === 0) {
    return []
  }

  const sentences: string[] = []
  const wordsCopy = [...words]
  
  // Shuffle words to distribute them across sentences
  for (let i = wordsCopy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [wordsCopy[i], wordsCopy[j]] = [wordsCopy[j], wordsCopy[i]]
  }

  // Create 3-5 sentences depending on word count
  const numSentences = Math.min(Math.max(3, Math.ceil(words.length / 4)), 5)
  
  let wordIndex = 0
  
  for (let i = 0; i < numSentences && wordIndex < wordsCopy.length; i++) {
    const sentenceWords: string[] = []
    
    // Distribute words evenly across sentences
    const remainingSentences = numSentences - i
    const remainingWords = wordsCopy.length - wordIndex
    const wordsPerSentence = Math.ceil(remainingWords / remainingSentences)
    
    for (let j = 0; j < wordsPerSentence && wordIndex < wordsCopy.length; j++) {
      sentenceWords.push(wordsCopy[wordIndex])
      wordIndex++
    }
    
    // Create a sentence using these words with the theme
    const sentence = createSentenceWithWords(sentenceWords, theme, i)
    sentences.push(sentence)
  }
  
  return sentences
}

// Create a sentence using words with a theme
const createSentenceWithWords = (words: string[], theme: string, sentenceIndex: number): string => {
  if (words.length === 0) {
    return `Le thème ${theme} est intéressant.`
  }
  
  // Different sentence structures for variety
  const structures = [
    // Structure 1: "X, Y et Z sont liés à [theme]."
    (w: string[]) => {
      if (w.length === 1) return `${w[0]} est lié à ${theme}.`
      if (w.length === 2) return `${w[0]} et ${w[1]} sont liés à ${theme}.`
      const first = w.slice(0, -1).join(', ')
      const last = w[w.length - 1]
      return `${first} et ${last} sont liés à ${theme}.`
    },
    // Structure 2: "Dans le contexte de [theme], on trouve X, Y et Z."
    (w: string[]) => {
      if (w.length === 1) return `Dans le contexte de ${theme}, on trouve ${w[0]}.`
      if (w.length === 2) return `Dans le contexte de ${theme}, on trouve ${w[0]} et ${w[1]}.`
      const first = w.slice(0, -1).join(', ')
      const last = w[w.length - 1]
      return `Dans le contexte de ${theme}, on trouve ${first} et ${last}.`
    },
    // Structure 3: "[Theme] comprend X, Y et Z."
    (w: string[]) => {
      if (w.length === 1) return `${theme} comprend ${w[0]}.`
      if (w.length === 2) return `${theme} comprend ${w[0]} et ${w[1]}.`
      const first = w.slice(0, -1).join(', ')
      const last = w[w.length - 1]
      return `${theme} comprend ${first} et ${last}.`
    },
    // Structure 4: "On associe X, Y et Z à [theme]."
    (w: string[]) => {
      if (w.length === 1) return `On associe ${w[0]} à ${theme}.`
      if (w.length === 2) return `On associe ${w[0]} et ${w[1]} à ${theme}.`
      const first = w.slice(0, -1).join(', ')
      const last = w[w.length - 1]
      return `On associe ${first} et ${last} à ${theme}.`
    },
  ]
  
  // Use different structures for variety
  const structureIndex = sentenceIndex % structures.length
  return structures[structureIndex](words)
}

// Legacy function for backward compatibility
export const getMozartSentences = (words?: string[]): string[] => {
  if (words && words.length > 0) {
    return generateSentences(words, 'Mozart')
  }
  // Fallback if no words provided
  return [
    'Mozart compose une belle musique.',
    'La musique de Mozart est magnifique.',
    'Mozart joue du piano avec talent.',
  ]
}
