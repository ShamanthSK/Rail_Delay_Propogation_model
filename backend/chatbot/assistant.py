TRANSLATIONS = {
    "english": {
        "greeting": "RailPulse assistant is ready.",
        "delay": "The delay is being monitored and alternate routes are available.",
        "route": "The best route balances travel time, crowd levels, and transfer risk.",
    },
    "kannada": {
        "greeting": "RailPulse ಸಹಾಯಕ ಸಿದ್ಧವಾಗಿದೆ.",
        "delay": "ವಿಳಂಬವನ್ನು ಗಮನಿಸಲಾಗುತ್ತಿದೆ ಮತ್ತು ಪರ್ಯಾಯ ಮಾರ್ಗಗಳು ಲಭ್ಯವಿವೆ.",
        "route": "ಉತ್ತಮ ಮಾರ್ಗವು ಪ್ರಯಾಣ ಸಮಯ, ಜನಸಂದಣಿ ಮತ್ತು ಬದಲಾವಣೆ ಅಪಾಯವನ್ನು ಸಮತೋಲನಗೊಳಿಸುತ್ತದೆ.",
    },
    "hindi": {
        "greeting": "RailPulse सहायक तैयार है.",
        "delay": "देरी की निगरानी की जा रही है और वैकल्पिक मार्ग उपलब्ध हैं.",
        "route": "सबसे अच्छा मार्ग यात्रा समय, भीड़ और ट्रांसफर जोखिम को संतुलित करता है.",
    },
}


def build_chat_response(message: str, language: str) -> dict:
    lexicon = TRANSLATIONS.get(language, TRANSLATIONS["english"])
    normalized = message.lower()
    if "delay" in normalized or "late" in normalized or "ವಿಳಂಬ" in normalized:
        answer = lexicon["delay"]
    elif "route" in normalized or "best" in normalized or "ಮಾರ್ಗ" in normalized:
        answer = lexicon["route"]
    else:
        answer = lexicon["greeting"]

    return {
        "language": language,
        "message": message,
        "response": answer,
        "engine": "Ollama-ready stub",
    }
