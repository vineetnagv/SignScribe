"""
Landmark extraction module using MediaPipe.

Extracts hand and pose landmarks from videos and caches them for training.
"""

import os
import cv2
import numpy as np
import mediapipe as mp
from pathlib import Path
from typing import Dict, List, Optional, Tuple
from tqdm import tqdm
import hashlib
import pickle


class LandmarkExtractor:
    """Extract hand and pose landmarks from videos using MediaPipe."""

    def __init__(
        self,
        min_detection_confidence: float = 0.7,
        min_tracking_confidence: float = 0.7,
        model_complexity: int = 1,
        cache_dir: Optional[str] = None
    ):
        """
        Initialize MediaPipe hands and pose detectors.

        Args:
            min_detection_confidence: Minimum confidence for detection
            min_tracking_confidence: Minimum confidence for tracking
            model_complexity: Pose model complexity (0, 1, or 2)
            cache_dir: Directory for caching landmarks
        """
        # Initialize MediaPipe
        self.mp_hands = mp.solutions.hands
        self.mp_pose = mp.solutions.pose

        # Create hands detector (detect both hands)
        self.hands = self.mp_hands.Hands(
            static_image_mode=False,
            max_num_hands=2,
            min_detection_confidence=min_detection_confidence,
            min_tracking_confidence=min_tracking_confidence
        )

        # Create pose detector
        self.pose = self.mp_pose.Pose(
            static_image_mode=False,
            model_complexity=model_complexity,
            min_detection_confidence=min_detection_confidence,
            min_tracking_confidence=min_tracking_confidence
        )

        # Setup cache directory
        self.cache_dir = Path(cache_dir) if cache_dir else Path('./data/processed')
        self.cache_dir.mkdir(parents=True, exist_ok=True)

        # Dimensions
        self.hand_dim = 168  # 21 landmarks × 2 hands × 4 coords (x, y, z, visibility)
        self.pose_dim = 132  # 33 landmarks × 4 coords
        self.total_dim = 300  # hand_dim + pose_dim

    def extract_hand_landmarks(self, hand_results) -> np.ndarray:
        """
        Extract hand landmarks from MediaPipe results.

        Args:
            hand_results: MediaPipe hands detection results

        Returns:
            168-dimensional array (21 landmarks × 2 hands × 4 coords)
        """
        landmarks = np.zeros(self.hand_dim, dtype=np.float32)

        if hand_results.multi_hand_landmarks:
            for hand_idx, hand_landmarks in enumerate(hand_results.multi_hand_landmarks):
                if hand_idx >= 2:  # Max 2 hands
                    break

                for lm_idx, landmark in enumerate(hand_landmarks.landmark):
                    # Base index for this hand and landmark
                    base_idx = (hand_idx * 21 + lm_idx) * 4

                    landmarks[base_idx] = landmark.x
                    landmarks[base_idx + 1] = landmark.y
                    landmarks[base_idx + 2] = landmark.z
                    landmarks[base_idx + 3] = landmark.visibility if hasattr(landmark, 'visibility') else 1.0

        return landmarks

    def extract_pose_landmarks(self, pose_results) -> np.ndarray:
        """
        Extract pose landmarks from MediaPipe results.

        Args:
            pose_results: MediaPipe pose detection results

        Returns:
            132-dimensional array (33 landmarks × 4 coords)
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

    def process_frame(self, frame: np.ndarray) -> np.ndarray:
        """
        Process a single frame and extract landmarks.

        Args:
            frame: BGR image from OpenCV

        Returns:
            300-dimensional landmark array
        """
        # Convert BGR to RGB
        rgb_frame = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)

        # Process with MediaPipe
        hand_results = self.hands.process(rgb_frame)
        pose_results = self.pose.process(rgb_frame)

        # Extract landmarks
        hand_landmarks = self.extract_hand_landmarks(hand_results)
        pose_landmarks = self.extract_pose_landmarks(pose_results)

        # Concatenate
        full_landmarks = np.concatenate([hand_landmarks, pose_landmarks])

        return full_landmarks

    def process_video(self, video_path: str) -> Optional[np.ndarray]:
        """
        Process entire video and extract landmarks for all frames.

        Args:
            video_path: Path to video file

        Returns:
            Array of shape (num_frames, 300) or None if failed
        """
        if not os.path.exists(video_path):
            print(f"Video not found: {video_path}")
            return None

        cap = cv2.VideoCapture(video_path)
        if not cap.isOpened():
            print(f"Failed to open video: {video_path}")
            return None

        landmarks_list = []

        try:
            while True:
                ret, frame = cap.read()
                if not ret:
                    break

                landmarks = self.process_frame(frame)
                landmarks_list.append(landmarks)

        finally:
            cap.release()

        if len(landmarks_list) == 0:
            return None

        return np.array(landmarks_list, dtype=np.float32)

    def _get_cache_key(self, video_path: str) -> str:
        """
        Generate cache key for video.

        Args:
            video_path: Path to video file

        Returns:
            MD5 hash of video path
        """
        return hashlib.md5(video_path.encode()).hexdigest()

    def _get_cache_path(self, cache_key: str) -> Path:
        """
        Get cache file path for given key.

        Args:
            cache_key: Cache key (MD5 hash)

        Returns:
            Path to cache file
        """
        return self.cache_dir / f"{cache_key}.npy"

    def process_video_cached(
        self,
        video_path: str,
        cache_key: Optional[str] = None
    ) -> Optional[np.ndarray]:
        """
        Process video with caching support.

        Args:
            video_path: Path to video file
            cache_key: Optional cache key (generated from path if not provided)

        Returns:
            Array of shape (num_frames, 300) or None if failed
        """
        # Generate cache key if not provided
        if cache_key is None:
            cache_key = self._get_cache_key(video_path)

        cache_path = self._get_cache_path(cache_key)

        # Check cache
        if cache_path.exists():
            try:
                return np.load(cache_path)
            except Exception as e:
                print(f"Failed to load cache for {video_path}: {e}")

        # Process video
        landmarks = self.process_video(video_path)

        # Save to cache
        if landmarks is not None:
            try:
                np.save(cache_path, landmarks)
            except Exception as e:
                print(f"Failed to save cache for {video_path}: {e}")

        return landmarks

    def batch_process_dataset(
        self,
        manifest_df,
        use_cache: bool = True
    ) -> Tuple[Dict[int, np.ndarray], List[int]]:
        """
        Process all videos in dataset manifest.

        Args:
            manifest_df: DataFrame with columns ['idx', 'label', 'label_id', 'video_path', 'split']
            use_cache: Whether to use caching

        Returns:
            Tuple of (landmark_cache dict, failed_indices list)
        """
        landmark_cache = {}
        failed_indices = []

        print(f"\nProcessing {len(manifest_df)} videos...")

        for _, row in tqdm(manifest_df.iterrows(), total=len(manifest_df), desc="Extracting landmarks"):
            idx = row['idx']
            video_path = row.get('video_path', None)

            if video_path is None or not os.path.exists(video_path):
                # For datasets without direct video paths, skip or handle differently
                failed_indices.append(idx)
                continue

            # Process video
            if use_cache:
                landmarks = self.process_video_cached(video_path, cache_key=str(idx))
            else:
                landmarks = self.process_video(video_path)

            if landmarks is None:
                failed_indices.append(idx)
            else:
                landmark_cache[idx] = landmarks

        success_rate = (len(manifest_df) - len(failed_indices)) / len(manifest_df) * 100
        print(f"\nProcessed {len(landmark_cache)}/{len(manifest_df)} videos ({success_rate:.1f}% success)")
        print(f"Failed: {len(failed_indices)} videos")

        return landmark_cache, failed_indices

    def save_cache_metadata(self, metadata: Dict, filename: str = 'cache_metadata.pkl') -> None:
        """
        Save cache metadata to disk.

        Args:
            metadata: Dictionary with cache metadata
            filename: Filename for metadata
        """
        metadata_path = self.cache_dir / filename
        with open(metadata_path, 'wb') as f:
            pickle.dump(metadata, f)

    def load_cache_metadata(self, filename: str = 'cache_metadata.pkl') -> Optional[Dict]:
        """
        Load cache metadata from disk.

        Args:
            filename: Filename for metadata

        Returns:
            Metadata dictionary or None if not found
        """
        metadata_path = self.cache_dir / filename
        if not metadata_path.exists():
            return None

        with open(metadata_path, 'rb') as f:
            return pickle.load(f)

    def __del__(self):
        """Cleanup MediaPipe resources."""
        if hasattr(self, 'hands'):
            self.hands.close()
        if hasattr(self, 'pose'):
            self.pose.close()
