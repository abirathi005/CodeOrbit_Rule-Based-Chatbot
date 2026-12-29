"""
chatbot.py — Rule-Based Response Engine for SmartTalk.

Pipeline:
1. Input validation & sanitization (reject empty/whitespace-only inputs).
2. Text preprocessing (strip extra spaces, lowercase, normalize smart quotes/punctuation).
3. Regex & keyword rule matching using explicit if-elif priority conditions.
4. Dynamic resolution for date/time and random response banks (quotes, jokes, facts).
5. Friendly fallback with example prompts when no rule matches.
"""

from datetime import datetime
import random
import re
from typing import Any, Dict, List, Optional, Tuple

from rules import (
    CATEGORY_QUICK_REPLIES,
    FALLBACK_SUGGESTIONS,
    FUN_FACTS,
    INTERESTING_STATEMENTS,
    JOKES,
    MOTIVATIONAL_QUOTES,
    RESPONSES,
    RULE_PATTERNS,
)


class SmartTalkEngine:
    """Pure Python rule-based chatbot engine using regex and if-elif decision logic."""

    def __init__(self) -> None:
        # Pre-compile all regex patterns once for fast, reliable matching.
        self._compiled_patterns: Dict[str, List[re.Pattern]] = {
            rule_id: [re.compile(pattern, re.IGNORECASE) for pattern in patterns]
            for rule_id, patterns in RULE_PATTERNS.items()
        }

    @staticmethod
    def preprocess_text(raw_text: str) -> str:
        """
        Normalize user input before rule evaluation:
        - Trim leading/trailing whitespace
        - Collapse multiple spaces/tabs/newlines into a single space
        - Convert smart apostrophes to straight apostrophes
        - Lowercase everything for case-insensitive matching
        """
        cleaned = raw_text.replace("\u2019", "'").replace("\u2018", "'")
        cleaned = re.sub(r"\s+", " ", cleaned.strip())
        return cleaned.lower()

    @staticmethod
    def tokenize(preprocessed_text: str) -> List[str]:
        """Extract clean word tokens for inspection and rule-pipeline display."""
        return re.findall(r"[a-z0-9']+", preprocessed_text)

    def _matches_rule(self, rule_id: str, text: str) -> Optional[str]:
        """Return the matched substring if any pattern in `rule_id` matches `text`."""
        for pattern in self._compiled_patterns.get(rule_id, []):
            match = pattern.search(text)
            if match:
                return match.group(0)
        return None

    def _evaluate_rules(self, text: str) -> Tuple[str, str, str, Optional[str]]:
        """
        Evaluate rules in deterministic priority order using explicit if-elif logic.

        Returns:
            (rule_id, category, reply_text, matched_phrase)
        """
        # ------------------------------------------------------------------
        # G. Time and Date Rules
        # Checked early so questions like "What is today's date?" or
        # "What time is it?" get live formatted local date/time.
        # ------------------------------------------------------------------
        now = datetime.now()

        if matched := self._matches_rule("time_and_date_both", text):
            reply = (
                f"Today is {now.strftime('%A, %B %d, %Y')}, and the current time is "
                f"{now.strftime('%I:%M %p')}."
            )
            return "time_and_date_both", "Time & Date", reply, matched

        elif matched := self._matches_rule("time_now", text):
            reply = f"The current time is {now.strftime('%I:%M:%S %p')} ({now.strftime('%H:%M')})."
            return "time_now", "Time & Date", reply, matched

        elif matched := self._matches_rule("date_today", text):
            reply = f"Today's date is {now.strftime('%A, %B %d, %Y')}."
            return "date_today", "Time & Date", reply, matched

        # ------------------------------------------------------------------
        # E. Education Rules (checked before general Programming so
        # "How to learn coding?" triggers the study roadmap, not "What is coding?")
        # ------------------------------------------------------------------
        elif matched := self._matches_rule("edu_learn_coding", text):
            return "edu_learn_coding", "Education", RESPONSES["edu_learn_coding"], matched

        elif matched := self._matches_rule("edu_study_tips", text):
            return "edu_study_tips", "Education", RESPONSES["edu_study_tips"], matched

        elif matched := self._matches_rule("edu_exam_prep", text):
            return "edu_exam_prep", "Education", RESPONSES["edu_exam_prep"], matched

        elif matched := self._matches_rule("edu_communication", text):
            return "edu_communication", "Education", RESPONSES["edu_communication"], matched

        # ------------------------------------------------------------------
        # D. Programming Rules
        # IMPORTANT: `prog_javascript` is checked BEFORE `prog_java` so the word
        # "JavaScript" never mistakenly hits a Java rule.
        # ------------------------------------------------------------------
        elif matched := self._matches_rule("prog_javascript", text):
            return "prog_javascript", "Programming", RESPONSES["prog_javascript"], matched

        elif matched := self._matches_rule("prog_python", text):
            return "prog_python", "Programming", RESPONSES["prog_python"], matched

        elif matched := self._matches_rule("prog_java", text):
            return "prog_java", "Programming", RESPONSES["prog_java"], matched

        elif matched := self._matches_rule("prog_html", text):
            return "prog_html", "Programming", RESPONSES["prog_html"], matched

        elif matched := self._matches_rule("prog_css", text):
            return "prog_css", "Programming", RESPONSES["prog_css"], matched

        elif matched := self._matches_rule("prog_general", text):
            return "prog_general", "Programming", RESPONSES["prog_general"], matched

        # ------------------------------------------------------------------
        # B. Introduction Rules
        # ------------------------------------------------------------------
        elif matched := self._matches_rule("intro_who", text):
            return "intro_who", "Introduction", RESPONSES["intro_who"], matched

        elif matched := self._matches_rule("intro_name", text):
            return "intro_name", "Introduction", RESPONSES["intro_name"], matched

        elif matched := self._matches_rule("intro_about", text):
            return "intro_about", "Introduction", RESPONSES["intro_about"], matched

        # ------------------------------------------------------------------
        # C. General Questions
        # ------------------------------------------------------------------
        elif matched := self._matches_rule("general_how_are_you", text):
            return "general_how_are_you", "General", RESPONSES["general_how_are_you"], matched

        elif matched := self._matches_rule("general_capabilities", text):
            return "general_capabilities", "General", RESPONSES["general_capabilities"], matched

        elif matched := self._matches_rule("general_how_it_works", text):
            return "general_how_it_works", "General", RESPONSES["general_how_it_works"], matched

        elif matched := self._matches_rule("general_what_is_chatbot", text):
            return "general_what_is_chatbot", "General", RESPONSES["general_what_is_chatbot"], matched

        # ------------------------------------------------------------------
        # F. Motivation Rules
        # ------------------------------------------------------------------
        elif matched := self._matches_rule("motiv_lazy", text):
            return "motiv_lazy", "Motivation", RESPONSES["motiv_lazy"], matched

        elif matched := self._matches_rule("motiv_quote", text):
            quote = random.choice(MOTIVATIONAL_QUOTES)
            return "motiv_quote", "Motivation", f"Here is a motivational quote for you:\n{quote}", matched

        elif matched := self._matches_rule("motiv_encourage", text):
            return "motiv_encourage", "Motivation", RESPONSES["motiv_encourage"], matched

        elif matched := self._matches_rule("motiv_general", text):
            quote = random.choice(MOTIVATIONAL_QUOTES)
            reply = (
                "Keep pushing forward — every small step compounds over time!\n\n"
                f"Quote for you: {quote}"
            )
            return "motiv_general", "Motivation", reply, matched

        # ------------------------------------------------------------------
        # H. Fun Conversations (Random Jokes, Facts, Interesting Thoughts)
        # ------------------------------------------------------------------
        elif matched := self._matches_rule("fun_joke", text):
            return "fun_joke", "Fun", random.choice(JOKES), matched

        elif matched := self._matches_rule("fun_fact", text):
            return "fun_fact", "Fun", random.choice(FUN_FACTS), matched

        elif matched := self._matches_rule("fun_interesting", text):
            return "fun_interesting", "Fun", random.choice(INTERESTING_STATEMENTS), matched

        # ------------------------------------------------------------------
        # I. Farewell & Gratitude Rules
        # ------------------------------------------------------------------
        elif matched := self._matches_rule("farewell_bye", text):
            return "farewell_bye", "Farewell", RESPONSES["farewell_bye"], matched

        elif matched := self._matches_rule("farewell_thanks", text):
            return "farewell_thanks", "Farewell", RESPONSES["farewell_thanks"], matched

        # ------------------------------------------------------------------
        # A. Greetings (checked after specific questions so "Hi, what is Python?"
        # answers the Python question instead of stopping at "Hi"!)
        # ------------------------------------------------------------------
        elif matched := self._matches_rule("greeting_morning", text):
            return "greeting_morning", "Greeting", RESPONSES["greeting_morning"], matched

        elif matched := self._matches_rule("greeting_afternoon", text):
            return "greeting_afternoon", "Greeting", RESPONSES["greeting_afternoon"], matched

        elif matched := self._matches_rule("greeting_evening", text):
            return "greeting_evening", "Greeting", RESPONSES["greeting_evening"], matched

        elif matched := self._matches_rule("greeting_general", text):
            return "greeting_general", "Greeting", RESPONSES["greeting_general"], matched

        # ------------------------------------------------------------------
        # J. Unknown Questions (Friendly Fallback)
        # ------------------------------------------------------------------
        else:
            suggestions_text = "\n".join(f"• {q}" for q in FALLBACK_SUGGESTIONS)
            fallback_reply = (
                "I'm not sure how to answer that yet because I'm a rule-based chatbot and "
                "no predefined rule matched your message.\n\n"
                "Try asking one of these example questions:\n"
                f"{suggestions_text}"
            )
            return "fallback_unknown", "Fallback", fallback_reply, None

    def get_response(self, user_message: str) -> Dict[str, Any]:
        """
        Process a user message through the complete SmartTalk rule pipeline
        and return a structured JSON-serializable response dictionary.
        """
        if not isinstance(user_message, str) or not user_message.strip():
            raise ValueError("Message cannot be empty.")

        preprocessed = self.preprocess_text(user_message)
        tokens = self.tokenize(preprocessed)
        rule_id, category, reply, matched_phrase = self._evaluate_rules(preprocessed)

        suggestions = CATEGORY_QUICK_REPLIES.get(category, FALLBACK_SUGGESTIONS)

        return {
            "status": "success",
            "reply": reply,
            "category": category,
            "rule_id": rule_id,
            "matched_phrase": matched_phrase,
            "suggestions": suggestions,
            "timestamp": datetime.now().strftime("%I:%M %p"),
            "pipeline": {
                "raw_input": user_message,
                "preprocessed_text": preprocessed,
                "tokens": tokens,
                "matched_rule": rule_id,
                "matched_phrase": matched_phrase or "None (Fallback triggered)",
                "category": category,
            },
        }
