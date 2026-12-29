"""
app.py — Flask Application Server & JSON API for SmartTalk.

Keeps HTTP routing, request validation, and error handling completely separate
from the rule-based response engine defined in chatbot.py and rules.py.
"""

from flask import Flask, jsonify, render_template, request
from werkzeug.exceptions import HTTPException

from chatbot import SmartTalkEngine

app = Flask(__name__)
engine = SmartTalkEngine()

MAX_MESSAGE_LENGTH = 500


@app.route("/", methods=["GET"])
def index():
    """Render the main SmartTalk single-page application."""
    return render_template("index.html")


@app.route("/api/health", methods=["GET"])
def health_check():
    """Health check endpoint confirming the Flask backend and engine are online."""
    return jsonify({
        "status": "online",
        "service": "SmartTalk Rule-Based Chatbot",
        "engine": "Python Regex & Rule Engine",
    }), 200


@app.route("/api/chat", methods=["POST"])
def chat():
    """
    Receive a user message as JSON (`{"message": "..."}`), validate it,
    process it through SmartTalkEngine, and return a structured JSON response.
    """
    if not request.is_json:
        return jsonify({
            "status": "error",
            "error": "Invalid request format. Expected application/json.",
        }), 400

    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return jsonify({
            "status": "error",
            "error": "Malformed JSON payload.",
        }), 400

    raw_message = data.get("message")
    if not isinstance(raw_message, str):
        return jsonify({
            "status": "error",
            "error": "The 'message' field must be a text string.",
        }), 400

    cleaned_message = raw_message.strip()
    if not cleaned_message:
        return jsonify({
            "status": "error",
            "error": "Please enter a message before sending.",
        }), 400

    if len(cleaned_message) > MAX_MESSAGE_LENGTH:
        return jsonify({
            "status": "error",
            "error": f"Message exceeds the {MAX_MESSAGE_LENGTH}-character limit.",
        }), 400

    try:
        result = engine.get_response(cleaned_message)
        return jsonify(result), 200
    except ValueError as exc:
        return jsonify({"status": "error", "error": str(exc)}), 400
    except Exception:
        return jsonify({
            "status": "error",
            "error": "An unexpected server error occurred while evaluating your message.",
        }), 500


@app.errorhandler(HTTPException)
def handle_http_exception(error: HTTPException):
    """Return friendly JSON errors for API routes or standard status responses."""
    if request.path.startswith("/api/"):
        return jsonify({
            "status": "error",
            "error": error.description or "HTTP error occurred.",
        }), error.code
    return render_template("index.html"), error.code


@app.errorhandler(Exception)
def handle_unexpected_error(_error: Exception):
    """Catch-all handler to prevent unhandled 500 tracebacks from leaking."""
    if request.path.startswith("/api/"):
        return jsonify({
            "status": "error",
            "error": "Internal server error. Please try again.",
        }), 500
    return render_template("index.html"), 500


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000, debug=False)
