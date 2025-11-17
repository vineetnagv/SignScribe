"""
Sentence builder for ISL translation.

Constructs sentences from detected words with ISL grammar support.
"""

import time
from collections import deque
from typing import List, Dict, Optional, Any


class ISLSentenceBuilder:
    """
    Build sentences from detected ISL words.

    Maintains a buffer of detected words and constructs sentences
    with proper ISL grammar (Subject-Object-Verb order).
    """

    def __init__(
        self,
        id_to_label: Dict[int, str],
        max_words: int = 50,
        sentence_threshold: int = 3
    ):
        """
        Initialize sentence builder.

        Args:
            id_to_label: Mapping from word ID to gloss string
            max_words: Maximum words to keep in buffer
            sentence_threshold: Minimum words needed to form sentence
        """
        self.id_to_label = id_to_label
        self.max_words = max_words
        self.sentence_threshold = sentence_threshold

        # Word buffer: list of (word_id, confidence, timestamp)
        self.word_buffer = deque(maxlen=max_words)

        # Statistics
        self.total_words_added = 0

    def add_word(self, word_id: int, confidence: float, timestamp: Optional[float] = None):
        """
        Add detected word to buffer.

        Args:
            word_id: Word ID
            confidence: Detection confidence
            timestamp: Timestamp (uses current time if None)
        """
        if timestamp is None:
            timestamp = time.time()

        self.word_buffer.append({
            'word_id': word_id,
            'confidence': confidence,
            'timestamp': timestamp,
            'gloss': self._word_id_to_gloss(word_id)
        })

        self.total_words_added += 1

    def get_sentence(self) -> str:
        """
        Get current sentence from word buffer.

        Returns:
            Sentence string (space-separated words)
        """
        if len(self.word_buffer) < self.sentence_threshold:
            return ""

        # Get words
        words = [word['gloss'] for word in self.word_buffer]

        # Apply ISL grammar (SOV reordering)
        words = self._apply_isl_grammar(words)

        # Join with spaces
        sentence = " ".join(words)

        return sentence

    def get_words_list(self) -> List[str]:
        """
        Get list of words in buffer.

        Returns:
            List of word glosses
        """
        return [word['gloss'] for word in self.word_buffer]

    def get_confidence(self) -> float:
        """
        Get average confidence of words in buffer.

        Returns:
            Average confidence
        """
        if len(self.word_buffer) == 0:
            return 0.0

        total_confidence = sum(word['confidence'] for word in self.word_buffer)
        return total_confidence / len(self.word_buffer)

    def clear(self):
        """Clear word buffer."""
        self.word_buffer.clear()

    def get_word_count(self) -> int:
        """
        Get number of words in buffer.

        Returns:
            Word count
        """
        return len(self.word_buffer)

    def _word_id_to_gloss(self, word_id: int) -> str:
        """
        Convert word ID to gloss string.

        Args:
            word_id: Word ID

        Returns:
            Gloss string
        """
        return self.id_to_label.get(word_id, f"UNKNOWN_{word_id}")

    def _apply_isl_grammar(self, words: List[str]) -> List[str]:
        """
        Apply ISL grammar rules to word list.

        ISL typically follows Subject-Object-Verb (SOV) order,
        but this is a simplified implementation. In practice,
        ISL grammar is more complex and would require NLP models.

        Args:
            words: List of words

        Returns:
            Reordered words according to ISL grammar
        """
        # Simple implementation: just return words as-is
        # In a real system, you would:
        # 1. Identify parts of speech (subject, object, verb)
        # 2. Reorder according to ISL grammar rules
        # 3. Handle special cases (questions, negations, etc.)

        # For now, return words unchanged
        # You can extend this with NLP-based grammar rules
        return words

    def get_statistics(self) -> Dict[str, Any]:
        """
        Get sentence builder statistics.

        Returns:
            Dictionary with statistics
        """
        return {
            'words_in_buffer': len(self.word_buffer),
            'total_words_added': self.total_words_added,
            'avg_confidence': self.get_confidence(),
            'sentence_length': len(self.get_sentence().split())
        }

    def get_recent_words(self, n: int = 5) -> List[Dict[str, Any]]:
        """
        Get N most recent words.

        Args:
            n: Number of recent words to get

        Returns:
            List of word dictionaries
        """
        recent = list(self.word_buffer)[-n:]
        return recent

    def remove_last_word(self):
        """Remove last word from buffer."""
        if len(self.word_buffer) > 0:
            self.word_buffer.pop()

    def get_full_sentence_with_metadata(self) -> Dict[str, Any]:
        """
        Get sentence with full metadata.

        Returns:
            Dictionary with sentence and metadata
        """
        return {
            'sentence': self.get_sentence(),
            'word_count': len(self.word_buffer),
            'avg_confidence': self.get_confidence(),
            'words': self.get_words_list(),
            'timestamps': [word['timestamp'] for word in self.word_buffer]
        }


class ISLGrammarEngine:
    """
    Advanced ISL grammar engine (placeholder for future NLP integration).

    This is a placeholder for more sophisticated grammar handling
    that could include:
    - Part-of-speech tagging
    - SOV reordering
    - Question formation
    - Negation handling
    - Temporal markers
    """

    def __init__(self):
        """Initialize grammar engine."""
        # Placeholder for grammar rules
        self.grammar_rules = {
            'word_order': 'SOV',  # Subject-Object-Verb
            'question_markers': ['WHAT', 'WHERE', 'WHEN', 'WHO', 'WHY', 'HOW'],
            'negation_markers': ['NOT', 'NO', 'NEVER'],
        }

    def apply_grammar(self, words: List[str]) -> List[str]:
        """
        Apply ISL grammar rules to words.

        Args:
            words: List of words

        Returns:
            Grammatically correct word order
        """
        # Placeholder implementation
        # In a real system, this would use NLP models
        return words


if __name__ == "__main__":
    # Test sentence builder
    print("Testing ISL Sentence Builder...\n")

    # Create sample label mapping
    id_to_label = {
        0: "HELLO",
        1: "THANK",
        2: "YOU",
        3: "PLEASE",
        4: "GOOD",
        5: "MORNING",
        6: "I",
        7: "LOVE",
        8: "SIGN",
        9: "LANGUAGE"
    }

    # Create sentence builder
    builder = ISLSentenceBuilder(
        id_to_label=id_to_label,
        max_words=50,
        sentence_threshold=3
    )

    # Add words
    print("Adding words to buffer...")
    words_to_add = [
        (6, 0.9, "I"),
        (7, 0.85, "LOVE"),
        (8, 0.88, "SIGN"),
        (9, 0.92, "LANGUAGE")
    ]

    for word_id, confidence, gloss in words_to_add:
        builder.add_word(word_id, confidence)
        print(f"Added: {gloss} (confidence: {confidence})")

    # Get sentence
    print(f"\nCurrent sentence: '{builder.get_sentence()}'")
    print(f"Word count: {builder.get_word_count()}")
    print(f"Average confidence: {builder.get_confidence():.3f}")

    # Add more words
    print("\nAdding more words...")
    builder.add_word(0, 0.9)  # HELLO
    builder.add_word(1, 0.87)  # THANK
    builder.add_word(2, 0.91)  # YOU

    print(f"Current sentence: '{builder.get_sentence()}'")

    # Get statistics
    print("\nStatistics:")
    stats = builder.get_statistics()
    for key, value in stats.items():
        if isinstance(value, float):
            print(f"  {key}: {value:.3f}")
        else:
            print(f"  {key}: {value}")

    # Get recent words
    print("\nRecent words:")
    recent = builder.get_recent_words(3)
    for word in recent:
        print(f"  {word['gloss']} (confidence: {word['confidence']:.3f})")

    # Get full metadata
    print("\nFull sentence metadata:")
    metadata = builder.get_full_sentence_with_metadata()
    print(f"  Sentence: {metadata['sentence']}")
    print(f"  Words: {metadata['words']}")
    print(f"  Word count: {metadata['word_count']}")
    print(f"  Avg confidence: {metadata['avg_confidence']:.3f}")

    # Clear buffer
    print("\nClearing buffer...")
    builder.clear()
    print(f"Word count after clear: {builder.get_word_count()}")
    print(f"Sentence after clear: '{builder.get_sentence()}'")

    print("\nTest completed!")
