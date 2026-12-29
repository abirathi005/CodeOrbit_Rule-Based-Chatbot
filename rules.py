"""
rules.py — Predefined Rules, Keyword Patterns, and Response Banks for SmartTalk.

Each rule category is documented with:
- Exact intent / rule ID
- Regular expression patterns (using word boundaries `\b` to prevent
  unrelated substrings like "hi" inside "history" or "java" inside
  "javascript" from triggering the wrong rule)
- Predefined responses or curated random response pools (quotes, jokes, facts)
"""

# ---------------------------------------------------------------------------
# Curated Random Response Pools (Section 7: Random quotes, jokes, and facts)
# ---------------------------------------------------------------------------

MOTIVATIONAL_QUOTES = [
    "\"Success is the sum of small efforts, repeated day in and day out.\" — Robert Collier",
    "\"The secret of getting ahead is getting started.\" — Mark Twain",
    "\"Don't watch the clock; do what it does. Keep going.\" — Sam Levenson",
    "\"It always seems impossible until it's done.\" — Nelson Mandela",
    "\"Consistency beats intensity. Twenty focused minutes today is better than zero.\"",
    "\"Every expert programmer once wrote their very first 'Hello, World!' and got stuck on a typo. Keep building!\"",
    "\"Discipline is choosing between what you want now and what you want most.\"",
]

JOKES = [
    "Why do programmers prefer dark mode? Because light attracts bugs!",
    "A SQL query walks into a bar, walks up to two tables, and asks: 'Can I join you?'",
    "Why did the developer go broke? Because he used up all his cache!",
    "How many programmers does it take to change a light bulb? None — that's a hardware problem.",
    "Why was the JavaScript developer sad? Because he didn't Node how to Express himself.",
    "There are only 10 types of people in the world: those who understand binary, and those who don't.",
    "What is a programmer's favorite hangout place? The Foo Bar!",
]

FUN_FACTS = [
    "Fun Fact: The very first computer 'bug' was an actual moth found stuck inside a Harvard Mark II computer relay in 1947!",
    "Fun Fact: Python was named after the British comedy group 'Monty Python's Flying Circus', not the snake.",
    "Fun Fact: The first website ever created (info.cern.ch) went live in August 1991 and is still online today.",
    "Fun Fact: Around 90% of the world's currency exists only digitally on computer servers, not as physical cash.",
    "Fun Fact: Honey never spoils — archaeologists have found 3,000-year-old jars of honey in Egyptian tombs that are still edible.",
    "Fun Fact: Octopuses have three hearts, nine brains (one central and one in each arm), and blue blood.",
    "Fun Fact: The QWERTY keyboard layout was designed in the 1870s to slow typists down slightly so mechanical typewriter arms wouldn't jam.",
]

INTERESTING_STATEMENTS = [
    "Here's something interesting: The Apollo 11 guidance computer that landed astronauts on the Moon had less processing power than a modern USB-C charger!",
    "Interesting thought: Every 60 seconds on the internet, millions of search queries, messages, and code commits happen simultaneously across undersea fiber-optic cables.",
    "Did you know? The word 'algorithm' comes from the 9th-century Persian mathematician Muhammad ibn Musa al-Khwarizmi.",
    "Interesting fact: Modern rule-based chatbots like SmartTalk can process thousands of pattern checks per second on a single CPU without needing any GPU or cloud AI.",
]

# ---------------------------------------------------------------------------
# Predefined Static Responses by Category
# ---------------------------------------------------------------------------

RESPONSES = {
    # A. Greetings
    "greeting_morning": (
        "Good morning! Welcome to SmartTalk. I hope your day is off to a great start. "
        "How can I help you today?"
    ),
    "greeting_afternoon": (
        "Good afternoon! Great to see you on SmartTalk. "
        "Ask me about programming, study tips, or just ask for a joke!"
    ),
    "greeting_evening": (
        "Good evening! Welcome to SmartTalk. "
        "Whether you're studying, coding, or relaxing, I'm here to help."
    ),
    "greeting_general": (
        "Hello! Welcome to SmartTalk. I'm your rule-based assistant powered by Python. "
        "What would you like to explore today?"
    ),

    # B. Introduction
    "intro_who": (
        "I am SmartTalk, a rule-based intelligent assistant built with Python, Flask, and "
        "regular-expression pattern matching. Unlike external AI models, every answer I give "
        "comes from transparent, predefined rules."
    ),
    "intro_name": (
        "My name is SmartTalk! I'm a deterministic, rule-driven chatbot designed to answer "
        "questions on programming, education, productivity, time & date, and fun facts."
    ),
    "intro_about": (
        "Here's a quick look at me: I'm SmartTalk, built with a Python Flask backend and a "
        "custom HTML/CSS/JavaScript interface. I preprocess your text, scan for keyword and "
        "regex patterns using if-else rules, and deliver fast, reliable responses — completely offline "
        "without external AI APIs."
    ),

    # C. General Questions
    "general_how_are_you": (
        "I'm running smoothly at 100% uptime and ready to help! How are you doing today?"
    ),
    "general_capabilities": (
        "Here is what I can help you with:\n"
        "• Programming basics (Python, Java, HTML, CSS, JavaScript)\n"
        "• Study tips, exam prep, communication skills & learning to code\n"
        "• Current date and live local time\n"
        "• Motivation, encouragement, and inspiring quotes\n"
        "• Clean tech jokes and fun facts!"
    ),
    "general_how_it_works": (
        "I work through a clean 6-step rule pipeline:\n"
        "1. Receive your message via the Flask API\n"
        "2. Preprocess text (trim spaces, lowercase, normalize punctuation)\n"
        "3. Run regex and keyword matching with word boundaries\n"
        "4. Identify the best matching rule using if-elif conditions\n"
        "5. Select a predefined or curated response\n"
        "6. Send the JSON reply back to your screen instantly!"
    ),
    "general_what_is_chatbot": (
        "A chatbot is a software application designed to simulate conversation with human users. "
        "Rule-based chatbots like SmartTalk use predefined patterns, keywords, and decision logic "
        "to deliver accurate, predictable responses without relying on external AI APIs."
    ),

    # D. Programming
    "prog_python": (
        "Python is a high-level, interpreted programming language known for its clean, readable syntax. "
        "It is widely used in web development (Flask, Django), data science, automation, scripting, "
        "and building rule-based systems like SmartTalk!"
    ),
    "prog_java": (
        "Java is a strongly typed, object-oriented programming language famous for its 'Write Once, Run Anywhere' "
        "philosophy via the Java Virtual Machine (JVM). It powers enterprise backends, Android apps, and large-scale systems."
    ),
    "prog_html": (
        "HTML (HyperText Markup Language) is the foundational skeleton of every web page. "
        "It uses semantic tags like <header>, <main>, <section>, and <button> to structure content on the web."
    ),
    "prog_css": (
        "CSS (Cascading Style Sheets) controls the visual presentation of HTML elements — including "
        "layouts (Flexbox & Grid), colors, typography, glassmorphism effects, animations, and responsive design."
    ),
    "prog_javascript": (
        "JavaScript is the programming language of the web browser. It makes websites interactive by "
        "handling user events, updating the DOM dynamically, calling backend APIs with fetch(), and managing LocalStorage."
    ),
    "prog_general": (
        "Programming is the art and science of writing step-by-step instructions (code) that a computer "
        "can execute to solve problems, automate tasks, and build applications — from websites to embedded devices."
    ),

    # E. Education
    "edu_study_tips": (
        "Top 5 Proven Study Tips:\n"
        "1. Use the Pomodoro Technique: 25 minutes of deep focus + 5-minute break.\n"
        "2. Practice Active Recall: test yourself instead of only re-reading notes.\n"
        "3. Teach a concept aloud (Feynman Technique) to spot knowledge gaps.\n"
        "4. Eliminate phone distractions during study blocks.\n"
        "5. Review material with spaced repetition over multiple days."
    ),
    "edu_exam_prep": (
        "Smart Exam Preparation Strategy:\n"
        "• Start by listing all syllabus topics and prioritizing weak areas.\n"
        "• Solve past papers under timed conditions to build speed and confidence.\n"
        "• Create concise one-page summary sheets for quick revision.\n"
        "• Get 7–8 hours of sleep before exam day — memory consolidation happens during sleep!"
    ),
    "edu_communication": (
        "How to Improve Communication Skills:\n"
        "• Practice active listening — focus on understanding before replying.\n"
        "• Structure thoughts clearly (Point → Reason → Example).\n"
        "• Read daily and summarize articles in your own words.\n"
        "• Record short 1-minute explanations to refine clarity, pacing, and confidence."
    ),
    "edu_learn_coding": (
        "How to Learn Coding Effectively:\n"
        "1. Pick one beginner-friendly language (Python or JavaScript) and master the basics: variables, loops, conditionals, and functions.\n"
        "2. Build tiny real projects immediately (calculators, to-do lists, rule-based chatbots).\n"
        "3. Read error messages carefully — debugging is where real learning happens.\n"
        "4. Code consistently for 30–60 minutes every day."
    ),

    # F. Motivation (non-quote variants; quotes pull from MOTIVATIONAL_QUOTES)
    "motiv_lazy": (
        "Feeling sluggish happens to everyone! Try the '2-Minute Rule': commit to working on just ONE tiny "
        "task for two minutes. Starting is the hardest part — once momentum kicks in, it gets much easier. You've got this!"
    ),
    "motiv_encourage": (
        "Remember: progress does not have to be loud or fast to count. Every line of code you write, "
        "every page you read, and every question you ask moves you forward. Keep going — you are doing better than you think!"
    ),

    # I. Farewell & Gratitude
    "farewell_thanks": (
        "You're very welcome! I'm always happy to help. Let me know if you have another question!"
    ),
    "farewell_bye": (
        "Goodbye! Thanks for chatting with SmartTalk. Wishing you a productive and awesome day — see you soon!"
    ),
}

# ---------------------------------------------------------------------------
# Fallback Suggestions (Section J)
# ---------------------------------------------------------------------------

FALLBACK_SUGGESTIONS = [
    "Who are you?",
    "What is Python?",
    "Give me study tips",
    "What time is it?",
    "Tell me a joke",
    "Motivate me",
]

# ---------------------------------------------------------------------------
# Regex Pattern Definitions
# Every pattern uses word boundaries (\b) or exact phrase anchors so unrelated
# words never cause false matches.
# ---------------------------------------------------------------------------

RULE_PATTERNS = {
    # G. Time & Date (checked carefully so "what time is it" or "today's date" match cleanly)
    "time_and_date_both": [
        r"\b(date and time|time and date)\b",
    ],
    "time_now": [
        r"\bwhat time is it\b",
        r"\bwhat('s| is) the (current )?time\b",
        r"\bcurrent time\b",
        r"\btell me the time\b",
        r"^time\??$",
    ],
    "date_today": [
        r"\bwhat is today('?s)? date\b",
        r"\bwhat('s| is) the date( today)?\b",
        r"\btoday('?s)? date\b",
        r"\bcurrent date\b",
        r"\bwhat day is (it|today)\b",
        r"^date\??$",
    ],

    # D. Programming (JavaScript MUST be checked before Java!)
    "prog_javascript": [
        r"\bjavascript\b",
        r"\bwhat is js\b",
    ],
    "prog_python": [
        r"\bpython\b",
    ],
    "prog_java": [
        r"\bjava\b",
    ],
    "prog_html": [
        r"\bhtml\b",
    ],
    "prog_css": [
        r"\bcss\b",
    ],
    "prog_general": [
        r"\bwhat is programming\b",
        r"\bdefine programming\b",
        r"\bexplain programming\b",
        r"\babout programming\b",
        r"\bwhat is coding\b",
    ],

    # E. Education
    "edu_learn_coding": [
        r"\bhow to learn (coding|programming)\b",
        r"\blearn (to )?(code|coding|programming)\b",
        r"\bstart (coding|programming)\b",
    ],
    "edu_study_tips": [
        r"\bstudy tips\b",
        r"\bhow to study\b",
        r"\btips for studying\b",
        r"\bbetter at studying\b",
    ],
    "edu_exam_prep": [
        r"\bprepare for exams?\b",
        r"\bexam preparation\b",
        r"\bstudy for (an |my )?exams?\b",
        r"\bexam tips\b",
    ],
    "edu_communication": [
        r"\bcommunication skills\b",
        r"\bimprove (my )?communication\b",
        r"\bbetter communicator\b",
    ],

    # B. Introduction
    "intro_who": [
        r"\bwho are you\b",
        r"\bwhat are you\b",
        r"\bwho built you\b",
        r"\bwho created you\b",
    ],
    "intro_name": [
        r"\bwhat is your name\b",
        r"\bwhat's your name\b",
        r"\byour name\b",
    ],
    "intro_about": [
        r"\btell me about yourself\b",
        r"\bintroduce yourself\b",
        r"\babout yourself\b",
        r"\babout smarttalk\b",
    ],

    # C. General Questions
    "general_how_are_you": [
        r"\bhow are you\b",
        r"\bhow are you doing\b",
        r"\bhow's it going\b",
        r"\bhow do you do\b",
    ],
    "general_capabilities": [
        r"\bwhat can you do\b",
        r"\bwhat do you do\b",
        r"\byour capabilities\b",
        r"\bhow can you help\b",
        r"^help\b",
    ],
    "general_how_it_works": [
        r"\bhow do you work\b",
        r"\bhow does (this|smarttalk) work\b",
        r"\bexplain how you work\b",
    ],
    "general_what_is_chatbot": [
        r"\bwhat is a chatbot\b",
        r"\bdefine chatbot\b",
        r"\bwhat are chatbots\b",
    ],

    # F. Motivation
    "motiv_lazy": [
        r"\bi feel lazy\b",
        r"\bfeeling lazy\b",
        r"\bi am lazy\b",
        r"\bprocrastinating\b",
    ],
    "motiv_quote": [
        r"\bmotivational quote\b",
        r"\bgive me a quote\b",
        r"\binspiring quote\b",
        r"\bquote of the day\b",
        r"\banother quote\b",
    ],
    "motiv_encourage": [
        r"\bi need encouragement\b",
        r"\bencourage me\b",
        r"\bi feel discouraged\b",
        r"\bi feel down\b",
    ],
    "motiv_general": [
        r"\bmotivate me\b",
        r"\bi need motivation\b",
        r"\bgive me motivation\b",
        r"\bmotivation\b",
    ],

    # H. Fun Conversations
    "fun_joke": [
        r"\btell me a joke\b",
        r"\banother joke\b",
        r"\bmake me laugh\b",
        r"\bfunny joke\b",
        r"\bjoke\b",
    ],
    "fun_fact": [
        r"\bfun fact\b",
        r"\bgive me a fact\b",
        r"\btell me a fact\b",
        r"\banother fact\b",
    ],
    "fun_interesting": [
        r"\bsay something interesting\b",
        r"\btell me something interesting\b",
        r"\bsomething interesting\b",
    ],

    # I. Farewell & Gratitude (checked carefully so "good morning" isn't "goodbye")
    "farewell_bye": [
        r"\bgoodbye\b",
        r"\bbye\b",
        r"\bsee you later\b",
        r"\bsee you soon\b",
        r"\bsee ya\b",
        r"\btake care\b",
    ],
    "farewell_thanks": [
        r"\bthank you\b",
        r"\bthanks\b",
        r"\bthx\b",
        r"\bappreciate it\b",
    ],

    # A. Greetings
    "greeting_morning": [
        r"\bgood morning\b",
    ],
    "greeting_afternoon": [
        r"\bgood afternoon\b",
    ],
    "greeting_evening": [
        r"\bgood evening\b",
    ],
    "greeting_general": [
        r"\bhello\b",
        r"\bhi\b",
        r"\bhey\b",
        r"\bgreetings\b",
        r"\bhowdy\b",
    ],
}

# Quick-reply chips shown in the UI after specific categories
CATEGORY_QUICK_REPLIES = {
    "Greeting": ["What can you do?", "What is Python?", "Tell me a joke", "Motivate me"],
    "Introduction": ["How do you work?", "What can you do?", "What is a chatbot?"],
    "General": ["What is Python?", "Give me study tips", "What time is it?"],
    "Programming": ["What is JavaScript?", "What is HTML?", "How to learn coding?"],
    "Education": ["How to prepare for exams?", "How to learn coding?", "Motivate me"],
    "Motivation": ["Give me a motivational quote", "Give me study tips", "Tell me a joke"],
    "Time & Date": ["What time is it?", "What is today's date?", "Give me a fun fact"],
    "Fun": ["Tell me a joke", "Give me a fun fact", "Say something interesting"],
    "Farewell": ["Hello", "What can you do?", "Give me a motivational quote"],
    "Fallback": FALLBACK_SUGGESTIONS,
}
