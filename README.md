# SmartTalk — Rule-Based Chatbot

A Python & Flask rule-based chatbot web application powered by regular expressions, keyword matching, and deterministic `if-elif` decision logic — with zero external AI APIs.

## Features

- **Rule-Based Python Engine**: Handles Greetings, Introduction, General Questions, Programming (Python, Java, HTML, CSS, JavaScript), Education, Motivation, Live Time & Date, Jokes/Facts, Farewell, and Friendly Fallback.
- **6-Page Interactive UI**: Home Dashboard, Chat Interface, Chat History, How It Works (with Live Rule Pipeline Tester), About SmartTalk, and Settings.
- **Browser LocalStorage**: Persists chat conversations, theme (Dark/Light), sound notifications, and typing animation preferences.
- **Chat Utilities**: Quick replies, conversation search, TXT export, copy-to-clipboard, character counter, and input/error validation.

## Project Structure

```text
├── app.py
├── chatbot.py
├── rules.py
├── requirements.txt
├── templates/
│   └── index.html
└── static/
    ├── css/
    │   └── style.css
    ├── js/
    │   └── script.js
    └── images/
        └── smarttalk-logo.svg
```

## Run Locally

```bash
pip install -r requirements.txt
python app.py
```

Then open `http://127.0.0.1:5000` in your browser.
