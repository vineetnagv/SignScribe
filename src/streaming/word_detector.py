"""
Word boundary detection for real-time ISL translation.

Detects word boundaries based on repetition and confidence thresholds.
"""

import time
from collections import deque
from typing import Optional, Dict, Any


class WordBoundaryDetector:
    """
    Detect word boundaries in real-time sign language stream.

    Uses repetition-based detection: a word is detected when the same
    label appears consecutively for a minimum number of frames with
    sufficient confidence.
    """

    def __init__(
        self,
        min_repetitions: int = 6,
        confidence_threshold: float = 0.6,
        max_history: int = 30
    ):
        """
        Initialize word boundary detector.

        Args:
            min_repetitions: Minimum consecutive frames for word detection
            confidence_threshold: Minimum confidence for valid predictions
            max_history: Maximum prediction history to maintain
        """
        self.min_repetitions = min_repetitions
        self.confidence_threshold = confidence_threshold
        self.max_history = max_history

        # Prediction history: list of (label, confidence, timestamp)
        self.history = deque(maxlen=max_history)

        # Last detected word
        self.last_detected_word = None
        self.last_detection_time = 0

        # Statistics
        self.total_detections = 0

    def add_prediction(self, label: int, confidence: float, timestamp: Optional[float] = None):
        """
        Add a prediction to history.

        Args:
            label: Predicted label ID
            confidence: Prediction confidence
            timestamp: Timestamp (uses current time if None)
        """
        if timestamp is None:
            timestamp = time.time()

        self.history.append({
            'label': label,
            'confidence': confidence,
            'timestamp': timestamp
        })

    def detect_word_boundary(self) -> Optional[Dict[str, Any]]:
        """
        Detect word boundary based on prediction history.

        Returns:
            Dictionary with word info if detected, None otherwise:
            {
                'label': int,
                'confidence': float,
                'timestamp': float,
                'repetitions': int
            }
        """
        if len(self.history) < self.min_repetitions:
            return None

        # Filter predictions by confidence threshold
        valid_predictions = [
            p for p in self.history
            if p['confidence'] >= self.confidence_threshold
        ]

        if len(valid_predictions) < self.min_repetitions:
            return None

        # Get last N predictions
        recent_predictions = list(self.history)[-self.min_repetitions:]

        # Check if all recent predictions have same label and meet confidence threshold
        labels = [p['label'] for p in recent_predictions if p['confidence'] >= self.confidence_threshold]

        if len(labels) < self.min_repetitions:
            return None

        # Check if all labels are the same
        if len(set(labels)) != 1:
            return None

        detected_label = labels[0]

        # Avoid detecting same word multiple times
        if detected_label == self.last_detected_word:
            # Check if enough time has passed since last detection
            current_time = time.time()
            if current_time - self.last_detection_time < 1.0:  # 1 second cooldown
                return None

        # Calculate average confidence
        avg_confidence = sum(p['confidence'] for p in recent_predictions) / len(recent_predictions)

        # Update last detected word
        self.last_detected_word = detected_label
        self.last_detection_time = time.time()
        self.total_detections += 1

        return {
            'label': detected_label,
            'confidence': avg_confidence,
            'timestamp': self.last_detection_time,
            'repetitions': len(recent_predictions)
        }

    def clear(self):
        """Clear prediction history and reset detector."""
        self.history.clear()
        self.last_detected_word = None
        self.last_detection_time = 0

    def get_current_prediction(self) -> Optional[Dict[str, Any]]:
        """
        Get most recent prediction.

        Returns:
            Most recent prediction or None
        """
        if len(self.history) > 0:
            return self.history[-1]
        return None

    def get_history_length(self) -> int:
        """
        Get length of prediction history.

        Returns:
            History length
        """
        return len(self.history)

    def get_statistics(self) -> Dict[str, Any]:
        """
        Get detector statistics.

        Returns:
            Dictionary with statistics
        """
        return {
            'total_detections': self.total_detections,
            'history_length': len(self.history),
            'last_detected_word': self.last_detected_word,
            'last_detection_time': self.last_detection_time
        }


if __name__ == "__main__":
    # Test word boundary detector
    print("Testing Word Boundary Detector...\n")

    detector = WordBoundaryDetector(
        min_repetitions=6,
        confidence_threshold=0.6
    )

    # Simulate predictions
    print("Simulating predictions for word 42...")

    # Add predictions for word 42 (should detect)
    for i in range(10):
        detector.add_prediction(label=42, confidence=0.8)
        word = detector.detect_word_boundary()
        if word:
            print(f"Frame {i}: Word detected! {word}")
        else:
            print(f"Frame {i}: No detection")

    print("\nSimulating mixed predictions (should not detect)...")

    # Clear and add mixed predictions (should not detect)
    detector.clear()
    for i in range(10):
        label = 42 if i % 2 == 0 else 17
        detector.add_prediction(label=label, confidence=0.8)
        word = detector.detect_word_boundary()
        if word:
            print(f"Frame {i}: Word detected! {word}")
        else:
            print(f"Frame {i}: No detection (label={label})")

    print("\nSimulating low confidence predictions (should not detect)...")

    # Clear and add low confidence predictions (should not detect)
    detector.clear()
    for i in range(10):
        detector.add_prediction(label=42, confidence=0.4)
        word = detector.detect_word_boundary()
        if word:
            print(f"Frame {i}: Word detected! {word}")
        else:
            print(f"Frame {i}: No detection (low confidence)")

    print("\nSimulating sequential words...")

    # Clear and add predictions for sequential words
    detector.clear()

    # Word 1
    for i in range(7):
        detector.add_prediction(label=10, confidence=0.9)
        word = detector.detect_word_boundary()
        if word:
            print(f"Frame {i}: Word 10 detected! {word}")

    # Pause
    for i in range(3):
        detector.add_prediction(label=0, confidence=0.3)

    # Word 2
    for i in range(7):
        detector.add_prediction(label=20, confidence=0.85)
        word = detector.detect_word_boundary()
        if word:
            print(f"Frame {i}: Word 20 detected! {word}")

    print("\nStatistics:")
    stats = detector.get_statistics()
    for key, value in stats.items():
        print(f"  {key}: {value}")

    print("\nTest completed!")
