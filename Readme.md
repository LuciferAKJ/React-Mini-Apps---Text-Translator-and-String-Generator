# React Mini Apps

A React-based web application that combines two beginner-friendly projects:

1. **Text Translator App** – Translate English text into multiple languages using RapidAPI.
2. **Random String Generator** – Generate random strings with customizable options using React Hooks.

## Features

### Text Translator

* Translate English text into different languages
* Powered by RapidAPI
* Copy translated text
* Loading and error handling
* Clean and responsive UI with Tailwind CSS

### Random String Generator

* Generate random strings instantly
* Customize string length
* Include uppercase letters, lowercase letters, numbers, and symbols
* Uses React Hooks:

  * useState
  * useCallback
  * useEffect
* Copy generated string

### Routing

* Client-side routing with React Router DOM
* Home Page
* Translator Page
* String Generator Page

---

## Tech Stack

* React.js
* Tailwind CSS
* React Router DOM
* RapidAPI
* JavaScript (ES6+)

---

## Project Structure

```bash
src/
│
├── pages/
│   ├── Home.jsx
│   ├── Translator.jsx
│   └── StringGenerator.jsx
│
├── hooks/
│   └── useRandomString.js
│
├── App.js
├── index.js
└── index.css
```

---

## Deployment

This project is deployed using Vercel.

## React Hooks Used

### useState

Used for:

* Managing input values
* Storing translated text
* Managing generated strings
* UI states

### useCallback

Used for:

* Optimizing string generation functions
* Preventing unnecessary re-renders

### useEffect

Used for:

* Initial string generation
* Side effects and cleanup operations

---

## Learning Outcomes

* React Components
* React Hooks
* API Integration
* Tailwind CSS Styling
* Client-Side Routing
* Environment Variables
* Git & GitHub
* Vercel Deployment

---

## Author

Your Name

GitHub: https://github.com/LuciferAKJ

---

## License

This project is created for educational and internship purposes.
