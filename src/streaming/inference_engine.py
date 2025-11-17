"""
Real-time inference engine for ISL recognition.

Provides fast inference with smoothing and latency tracking.
"""

import time
import torch
import numpy as np
from collections import deque
from typing import Tuple, Optional
from scipy import interpolate


class RealtimeInferenceEngine:
    """
    Real-time inference engine with prediction smoothing.

    Performs efficient inference on landmark sequences and applies
    temporal smoothing for more stable predictions.
    """

    def __init__(
        self,
        model,
        device: str = 'cuda',
        sequence_length: int = 30,
        smoothing_window: int = 5
    ):
        """
        Initialize inference engine.

        Args:
            model: PyTorch model for inference
            device: Device to run inference on ('cuda' or 'cpu')
            sequence_length: Expected sequence length
            smoothing_window: Window size for prediction smoothing
        """
        self.device = torch.device(device)
        self.sequence_length = sequence_length
        self.smoothing_window = smoothing_window

        # Load model
        self.model = model.to(self.device)
        self.model.eval()

        # Prediction history for smoothing
        self.prediction_history = deque(maxlen=smoothing_window)

        # Latency tracking
        self.inference_times = deque(maxlen=100)

        # Statistics
        self.total_inferences = 0

    def _resize_sequence(self, sequence: np.ndarray, target_length: int) -> np.ndarray:
        """
        Resize sequence to target length.

        Args:
            sequence: Input sequence of shape (seq_len, feature_dim)
            target_length: Target sequence length

        Returns:
            Resized sequence
        """
        current_length = sequence.shape[0]

        if current_length == target_length:
            return sequence

        elif current_length > target_length:
            # Interpolate to reduce length
            indices = np.linspace(0, current_length - 1, target_length)
            interpolated = np.array([
                np.interp(indices, np.arange(current_length), sequence[:, i])
                for i in range(sequence.shape[1])
            ]).T
            return interpolated

        else:
            # Pad by repeating last frame
            last_frame = sequence[-1:].repeat(target_length - current_length, axis=0)
            return np.vstack([sequence, last_frame])

    def predict(self, landmarks: np.ndarray) -> Tuple[int, float]:
        """
        Predict label from landmark sequence.

        Args:
            landmarks: Landmark sequence of shape (seq_len, 300)

        Returns:
            Tuple of (predicted_label, confidence)
        """
        start_time = time.time()

        # Ensure correct sequence length
        if landmarks.shape[0] != self.sequence_length:
            landmarks = self._resize_sequence(landmarks, self.sequence_length)

        # Ensure correct shape
        if landmarks.shape[1] != 300:
            raise ValueError(f"Expected 300 features, got {landmarks.shape[1]}")

        # Convert to tensor
        landmarks_tensor = torch.FloatTensor(landmarks).unsqueeze(0).to(self.device)
        # Shape: (1, seq_len, 300)

        # Inference
        with torch.no_grad():
            logits = self.model(landmarks_tensor)
            # Shape: (1, num_classes)

            # Apply softmax
            probs = torch.softmax(logits, dim=1)

            # Get prediction and confidence
            confidence, predicted = torch.max(probs, dim=1)

            predicted_label = predicted.item()
            confidence_value = confidence.item()

        # Track inference time
        inference_time = (time.time() - start_time) * 1000  # Convert to ms
        self.inference_times.append(inference_time)
        self.total_inferences += 1

        # Add to prediction history
        self.prediction_history.append({
            'label': predicted_label,
            'confidence': confidence_value
        })

        # Apply smoothing
        smoothed_label, smoothed_confidence = self._smooth_predictions()

        return smoothed_label, smoothed_confidence

    def _smooth_predictions(self) -> Tuple[int, float]:
        """
        Smooth predictions using majority voting.

        Returns:
            Tuple of (smoothed_label, average_confidence)
        """
        if len(self.prediction_history) == 0:
            return 0, 0.0

        # Get recent predictions
        recent_predictions = list(self.prediction_history)

        # Count label occurrences
        label_counts = {}
        label_confidences = {}

        for pred in recent_predictions:
            label = pred['label']
            confidence = pred['confidence']

            if label not in label_counts:
                label_counts[label] = 0
                label_confidences[label] = []

            label_counts[label] += 1
            label_confidences[label].append(confidence)

        # Find most common label
        most_common_label = max(label_counts, key=label_counts.get)

        # Calculate average confidence for most common label
        avg_confidence = sum(label_confidences[most_common_label]) / len(label_confidences[most_common_label])

        return most_common_label, avg_confidence

    def get_avg_latency_ms(self) -> float:
        """
        Get average inference latency in milliseconds.

        Returns:
            Average latency in ms
        """
        if len(self.inference_times) > 0:
            return sum(self.inference_times) / len(self.inference_times)
        return 0.0

    def get_throughput(self) -> float:
        """
        Get inference throughput in FPS.

        Returns:
            Throughput in FPS
        """
        avg_latency = self.get_avg_latency_ms()
        if avg_latency > 0:
            return 1000.0 / avg_latency
        return 0.0

    def get_statistics(self) -> dict:
        """
        Get inference statistics.

        Returns:
            Dictionary with statistics
        """
        return {
            'total_inferences': self.total_inferences,
            'avg_latency_ms': self.get_avg_latency_ms(),
            'throughput_fps': self.get_throughput(),
            'smoothing_window': self.smoothing_window,
            'device': str(self.device)
        }

    def reset(self):
        """Reset prediction history and statistics."""
        self.prediction_history.clear()
        self.inference_times.clear()
        self.total_inferences = 0

    def clear_smoothing(self):
        """Clear prediction history (useful for new sequence)."""
        self.prediction_history.clear()


if __name__ == "__main__":
    # Test inference engine
    print("Testing Real-time Inference Engine...\n")

    # Create dummy model
    from src.model_architecture import ISLRecognitionModel

    print("Creating model...")
    model = ISLRecognitionModel(
        input_dim=300,
        hidden_dim=256,
        num_layers=2,
        num_classes=100,
        dropout=0.3,
        bidirectional=True,
        attention_heads=8
    )

    # Create inference engine
    device = 'cuda' if torch.cuda.is_available() else 'cpu'
    print(f"Using device: {device}")

    engine = RealtimeInferenceEngine(
        model=model,
        device=device,
        sequence_length=30,
        smoothing_window=5
    )

    print("\nRunning inference tests...")

    # Test with random landmarks
    num_tests = 100
    latencies = []

    for i in range(num_tests):
        # Generate random landmarks
        landmarks = np.random.randn(30, 300).astype(np.float32)

        # Predict
        start = time.time()
        label, confidence = engine.predict(landmarks)
        latency = (time.time() - start) * 1000

        latencies.append(latency)

        if i % 20 == 0:
            print(f"Test {i}: label={label}, confidence={confidence:.3f}, latency={latency:.2f}ms")

    # Print statistics
    print("\n" + "="*60)
    print("INFERENCE STATISTICS")
    print("="*60)
    stats = engine.get_statistics()
    for key, value in stats.items():
        if isinstance(value, float):
            print(f"{key}: {value:.2f}")
        else:
            print(f"{key}: {value}")

    print(f"\nMin latency: {min(latencies):.2f}ms")
    print(f"Max latency: {max(latencies):.2f}ms")
    print(f"Avg latency: {sum(latencies)/len(latencies):.2f}ms")
    print("="*60)

    # Test with different sequence lengths
    print("\nTesting automatic sequence resizing...")

    for seq_len in [15, 30, 45]:
        landmarks = np.random.randn(seq_len, 300).astype(np.float32)
        label, confidence = engine.predict(landmarks)
        print(f"Sequence length {seq_len}: label={label}, confidence={confidence:.3f}")

    print("\nTest completed!")
