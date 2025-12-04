
import React, { useState, useRef } from "react";

export default function VoiceButton({ onVoice }) {
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef(null);

  const startListening = () => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert("Your browser does not support voice input");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.lang = "en-US";

    recognitionRef.current = recognition;
    setIsListening(true);
    recognition.start();

    recognition.onresult = (e) => {
      const transcript = e.results[0][0].transcript;
      onVoice(transcript);
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.onerror = (err) => {
      console.error(err);
      setIsListening(false);
    };
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
    setIsListening(false);
  };

  return (
    <div style={{ display: "flex", gap: "10px" }}>
      <button
        onClick={startListening}
        disabled={isListening}
        style={{
          padding: "10px 20px",
          backgroundColor: isListening ? "#ff6b6b" : "#4CAF50",
          color: "white",
          border: "none",
          borderRadius: "5px",
          cursor: isListening ? "not-allowed" : "pointer"
        }}
      >
        {isListening ? "🎤 Listening..." : "🎤 Voice Task"}
      </button>
      {isListening && (
        <button
          onClick={stopListening}
          style={{
            padding: "10px 20px",
            backgroundColor: "#f44336",
            color: "white",
            border: "none",
            borderRadius: "5px",
            cursor: "pointer"
          }}
        >
          ⏹️ Stop
        </button>
      )}
    </div>
  );
}
