"""
Streaming landmark extraction for real-time processing.

Maintains a circular buffer of landmarks for sequence processing.
"""

import cv2
import numpy as np
import mediapipe as mp
from collections import deque
from typing import Tuple, Optional


class StreamingLandmarkExtractor:
    """
    Real-time landmark extractor with circular buffer.

    Extracts hand and pose landmarks from frames and maintains
    a rolling buffer for sequence-based inference.
    """

    def __init__(
        self,
        sequence_length: int = 30,
        min_detection_confidence: float = 0.7,
        min_tracking_confidence: float = 0.7,
        model_complexity: int = 1
    ):
        """
        Initialize streaming landmark extractor.

        Args:
            sequence_length: Length of landmark buffer (number of frames)
            min_detection_confidence: Minimum detection confidence
            min_tracking_confidence: Minimum tracking confidence
            model_complexity: Pose model complexity (0, 1, or 2)
        """
        self.sequence_length = sequence_length

        # Initialize MediaPipe
        self.mp_hands = mp.solutions.hands
        self.mp_pose = mp.solutions.pose
        self.mp_drawing = mp.solutions.drawing_utils

        # Create detectors
        self.hands = self.mp_hands.Hands(
            static_image_mode=False,
            max_num_hands=2,
            min_detection_confidence=min_detection_confidence,
            min_tracking_confidence=min_tracking_confidence
        )

        self.pose = self.mp_pose.Pose(
            static_image_mode=False,
            model_complexity=model_complexity,
            min_detection_confidence=min_detection_confidence,
            min_tracking_confidence=min_tracking_confidence
        )

        # Circular buffer for landmarks
        self.landmark_buffer = deque(maxlen=sequence_length)

        # Dimensions
        self.hand_dim = 168  # 21 landmarks × 2 hands × 4 coords
        self.pose_dim = 132  # 33 landmarks × 4 coords
        self.total_dim = 300

    def _extract_hand_landmarks(self, hand_results) -> np.ndarray:
        """
        Extract hand landmarks from MediaPipe results.

        Args:
            hand_results: MediaPipe hands detection results

        Returns:
            168-dimensional array
        """
        landmarks = np.zeros(self.hand_dim, dtype=np.float32)

        if hand_results.multi_hand_landmarks:
            for hand_idx, hand_landmarks in enumerate(hand_results.multi_hand_landmarks):
                if hand_idx >= 2:
                    break

                for lm_idx, landmark in enumerate(hand_landmarks.landmark):
                    base_idx = (hand_idx * 21 + lm_idx) * 4

                    landmarks[base_idx] = landmark.x
                    landmarks[base_idx + 1] = landmark.y
                    landmarks[base_idx + 2] = landmark.z
                    landmarks[base_idx + 3] = landmark.visibility if hasattr(landmark, 'visibility') else 1.0

        return landmarks

    def _extract_pose_landmarks(self, pose_results) -> np.ndarray:
        """
        Extract pose landmarks from MediaPipe results.

        Args:
            pose_results: MediaPipe pose detection results

        Returns:
            132-dimensional array
        """
        landmarks = np.zeros(self.pose_dim, dtype=np.float32)

        if pose_results.pose_landmarks:
            for lm_idx, landmark in enumerate(pose_results.pose_landmarks.landmark):
                base_idx = lm_idx * 4

                landmarks[base_idx] = landmark.x
                landmarks[base_idx + 1] = landmark.y
                landmarks[base_idx + 2] = landmark.z
                landmarks[base_idx + 3] = landmark.visibility

        return landmarks

    def process_frame(self, frame: np.ndarray) -> Tuple[np.ndarray, float]:
        """
        Process frame and add landmarks to buffer.

        Args:
            frame: BGR image from OpenCV

        Returns:
            Tuple of (landmark_array, fill_ratio)
            - landmark_array: Current buffer as array (seq_len, 300)
            - fill_ratio: Ratio of buffer filled (0.0 to 1.0)
        """
        # Convert BGR to RGB
        rgb_frame = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)

        # Process with MediaPipe
        hand_results = self.hands.process(rgb_frame)
        pose_results = self.pose.process(rgb_frame)

        # Extract landmarks
        hand_landmarks = self._extract_hand_landmarks(hand_results)
        pose_landmarks = self._extract_pose_landmarks(pose_results)

        # Concatenate
        full_landmarks = np.concatenate([hand_landmarks, pose_landmarks])

        # Add to buffer
        self.landmark_buffer.append(full_landmarks)

        # Calculate fill ratio
        fill_ratio = len(self.landmark_buffer) / self.sequence_length

        # Get buffer as array
        if len(self.landmark_buffer) > 0:
            buffer_array = np.array(list(self.landmark_buffer), dtype=np.float32)
        else:
            buffer_array = np.zeros((0, self.total_dim), dtype=np.float32)

        return buffer_array, fill_ratio

    def draw_landmarks(self, frame: np.ndarray, hand_results=None, pose_results=None) -> np.ndarray:
        """
        Draw landmarks on frame for visualization.

        Args:
            frame: BGR image from OpenCV
            hand_results: MediaPipe hands results (optional, will process if None)
            pose_results: MediaPipe pose results (optional, will process if None)

        Returns:
            Frame with landmarks drawn
        """
        # Process frame if results not provided
        if hand_results is None or pose_results is None:
            rgb_frame = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
            if hand_results is None:
                hand_results = self.hands.process(rgb_frame)
            if pose_results is None:
                pose_results = self.pose.process(rgb_frame)

        # Draw hand landmarks
        if hand_results.multi_hand_landmarks:
            for hand_landmarks in hand_results.multi_hand_landmarks:
                self.mp_drawing.draw_landmarks(
                    frame,
                    hand_landmarks,
                    self.mp_hands.HAND_CONNECTIONS,
                    self.mp_drawing.DrawingSpec(color=(0, 255, 0), thickness=2, circle_radius=2),
                    self.mp_drawing.DrawingSpec(color=(0, 0, 255), thickness=2)
                )

        # Draw pose landmarks
        if pose_results.pose_landmarks:
            self.mp_drawing.draw_landmarks(
                frame,
                pose_results.pose_landmarks,
                self.mp_pose.POSE_CONNECTIONS,
                self.mp_drawing.DrawingSpec(color=(255, 0, 0), thickness=2, circle_radius=2),
                self.mp_drawing.DrawingSpec(color=(255, 255, 0), thickness=2)
            )

        return frame

    def get_buffer(self) -> np.ndarray:
        """
        Get current landmark buffer.

        Returns:
            Array of shape (current_length, 300)
        """
        if len(self.landmark_buffer) > 0:
            return np.array(list(self.landmark_buffer), dtype=np.float32)
        else:
            return np.zeros((0, self.total_dim), dtype=np.float32)

    def clear_buffer(self):
        """Clear landmark buffer."""
        self.landmark_buffer.clear()

    def get_fill_ratio(self) -> float:
        """
        Get buffer fill ratio.

        Returns:
            Fill ratio (0.0 to 1.0)
        """
        return len(self.landmark_buffer) / self.sequence_length

    def is_ready(self) -> bool:
        """
        Check if buffer is ready for inference.

        Returns:
            True if buffer has at least 50% of target length
        """
        return self.get_fill_ratio() >= 0.5

    def __del__(self):
        """Cleanup MediaPipe resources."""
        if hasattr(self, 'hands'):
            self.hands.close()
        if hasattr(self, 'pose'):
            self.pose.close()


if __name__ == "__main__":
    # Test streaming landmark extractor
    print("Testing Streaming Landmark Extractor...")
    print("Press 'q' to quit\n")

    try:
        # Initialize extractor
        extractor = StreamingLandmarkExtractor(sequence_length=30)

        # Open webcam
        cap = cv2.VideoCapture(0)

        if not cap.isOpened():
            print("Failed to open webcam")
            exit(1)

        frame_count = 0

        while True:
            ret, frame = cap.read()
            if not ret:
                break

            # Process frame
            landmarks, fill_ratio = extractor.process_frame(frame)

            # Draw landmarks
            rgb_frame = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
            hand_results = extractor.hands.process(rgb_frame)
            pose_results = extractor.pose.process(rgb_frame)
            frame = extractor.draw_landmarks(frame, hand_results, pose_results)

            # Display info
            cv2.putText(
                frame,
                f"Buffer: {len(extractor.landmark_buffer)}/{extractor.sequence_length} ({fill_ratio*100:.0f}%)",
                (10, 30),
                cv2.FONT_HERSHEY_SIMPLEX,
                0.7,
                (0, 255, 0),
                2
            )

            cv2.putText(
                frame,
                f"Shape: {landmarks.shape}",
                (10, 60),
                cv2.FONT_HERSHEY_SIMPLEX,
                0.7,
                (0, 255, 0),
                2
            )

            cv2.putText(
                frame,
                "Ready" if extractor.is_ready() else "Not Ready",
                (10, 90),
                cv2.FONT_HERSHEY_SIMPLEX,
                0.7,
                (0, 255, 0) if extractor.is_ready() else (0, 0, 255),
                2
            )

            cv2.imshow('Streaming Landmark Extractor', frame)

            frame_count += 1

            # Check for quit
            if cv2.waitKey(1) & 0xFF == ord('q'):
                break

        cap.release()
        cv2.destroyAllWindows()

        print(f"\nProcessed {frame_count} frames")
        print("Test completed!")

    except Exception as e:
        print(f"Error: {e}")
        import traceback
        traceback.print_exc()
