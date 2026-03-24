const { GoogleGenerativeAI } = require('@google/generative-ai')
const dotenv = require('dotenv')
dotenv.config()

async function checkModels() {
  const key = process.env.GEMINI_API_KEY
  if (!key) {
    console.error('Missing GEMINI_API_KEY')
    return
  }
  const genAI = new GoogleGenerativeAI(key)
  try {
    // There is no listModels in the standard SDK easily, 
    // but we can try to generate content with a common model.
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' })
    const result = await model.generateContent('Hello')
    console.log('Success with gemini-1.5-flash:', result.response.text())
  } catch (err) {
    console.error('Error with gemini-1.5-flash:', err.message)
  }

  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' })
    const result = await model.generateContent('Hello')
    console.log('Success with gemini-2.0-flash:', result.response.text())
  } catch (err) {
    console.error('Error with gemini-2.0-flash:', err.message)
  }
}

checkModels()
