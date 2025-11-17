#!/usr/bin/env python3
"""
Script to run real-time ISL translation.

Performs real-time sign language translation from webcam feed.
"""

import sys
import os
import cv2
import time
import pickle
from pathlib import Path

# Add parent directory to path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from src.utils.config import load_config
from src.training import ISLLightningModule
from src.streaming.video_capture import RealtimeVideoCapture
from src.streaming.landmark_streamer import StreamingLandmarkExtractor
from src.streaming.word_detector import WordBoundaryDetector
from src.streaming.inference_engine import RealtimeInferenceEngine
from src.streaming.sentence_builder import ISLSentenceBuilder


def main():
    """Run real-time ISL translation."""
    print("\n" + "="*70)
    print(" "*15 + "ISL TRANSLATION SYSTEM")
    print(" "*15 + "Real-Time Translation")
    print("="*70 + "\n")

    try:
        # Load configuration
        print("Loading configuration...")
        config = load_config('configs/default.yaml')

        # Check for checkpoint
        checkpoint_dir = Path(config.get('paths.checkpoints'))
        checkpoint_path = checkpoint_dir / 'final_model.ckpt'

        if not checkpoint_path.exists():
            # Try to find latest checkpoint
            checkpoints = list(checkpoint_dir.glob('*.ckpt'))
            if len(checkpoints) > 0:
                checkpoint_path = checkpoints[-1]
                print(f"Using checkpoint: {checkpoint_path}")
            else:
                print(f"\nError: No checkpoint found in {checkpoint_dir}")
                print("Please train a model first using 'python scripts/04_train_model.py'")
                sys.exit(1)
        else:
            print(f"Loading checkpoint: {checkpoint_path}")

        # Load label mapping
        processed_path = Path(config.get('data.processed_path'))
        label_mapping_path = processed_path / 'label_mapping.pkl'

        if not label_mapping_path.exists():
            print(f"\nError: Label mapping not found at {label_mapping_path}")
            print("Please run dataset preparation scripts first")
            sys.exit(1)

        with open(label_mapping_path, 'rb') as f:
            label_mapping = pickle.load(f)
        id_to_label = label_mapping['id_to_label']
        print(f"Loaded label mapping with {len(id_to_label)} labels")

        # Load model
        print("\nLoading model...")
        model = ISLLightningModule.load_from_checkpoint(checkpoint_path)
        model.eval()

        device = config.get('training.device', 'cuda')
        print(f"Using device: {device}")

        # Initialize components
        print("\nInitializing real-time components...")

        # Video capture
        camera_id = config.get('streaming.camera_id', 0)
        fps_target = config.get('streaming.fps_target', 30)
        video_capture = RealtimeVideoCapture(
            source=camera_id,
            buffer_size=config.get('streaming.buffer_size', 2),
            fps_target=fps_target
        )
        print(f"✓ Video capture initialized (camera {camera_id})")

        # Landmark extractor
        sequence_length = config.get('data.sequence_length', 30)
        landmark_extractor = StreamingLandmarkExtractor(
            sequence_length=sequence_length,
            min_detection_confidence=0.7,
            min_tracking_confidence=0.7
        )
        print(f"✓ Landmark extractor initialized (sequence length: {sequence_length})")

        # Inference engine
        inference_engine = RealtimeInferenceEngine(
            model=model,
            device=device,
            sequence_length=sequence_length,
            smoothing_window=config.get('inference.smoothing_window', 5)
        )
        print(f"✓ Inference engine initialized")

        # Word detector
        word_detector = WordBoundaryDetector(
            min_repetitions=config.get('inference.min_repetitions', 6),
            confidence_threshold=config.get('inference.confidence_threshold', 0.6)
        )
        print(f"✓ Word boundary detector initialized")

        # Sentence builder
        sentence_builder = ISLSentenceBuilder(
            id_to_label=id_to_label,
            max_words=50,
            sentence_threshold=3
        )
        print(f"✓ Sentence builder initialized")

        # Main loop
        print("\n" + "="*70)
        print("STARTING REAL-TIME TRANSLATION")
        print("="*70)
        print("Press 'q' to quit")
        print("Press 'c' to clear sentence")
        print("Press 's' to show/hide landmarks")
        print("="*70 + "\n")

        frame_count = 0
        words_detected = 0
        show_landmarks = True
        start_time = time.time()

        while True:
            # Read frame
            ret, frame = video_capture.read()
            if not ret:
                print("Failed to read frame")
                break

            frame_count += 1

            # Process frame and extract landmarks
            landmarks, fill_ratio = landmark_extractor.process_frame(frame)

            # Draw landmarks if enabled
            if show_landmarks:
                rgb_frame = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
                hand_results = landmark_extractor.hands.process(rgb_frame)
                pose_results = landmark_extractor.pose.process(rgb_frame)
                frame = landmark_extractor.draw_landmarks(frame, hand_results, pose_results)

            # Perform inference if buffer is ready
            current_word = ""
            current_confidence = 0.0

            if landmark_extractor.is_ready():
                # Predict
                label_id, confidence = inference_engine.predict(landmarks)

                # Add to word detector
                word_detector.add_prediction(label_id, confidence)

                # Check for word boundary
                detected_word = word_detector.detect_word_boundary()

                if detected_word:
                    words_detected += 1
                    # Add to sentence builder
                    sentence_builder.add_word(
                        detected_word['label'],
                        detected_word['confidence']
                    )

                current_word = id_to_label.get(label_id, f"ID_{label_id}")
                current_confidence = confidence

            # Get current sentence
            sentence = sentence_builder.get_sentence()

            # Display information on frame
            # Background overlay for text
            overlay = frame.copy()
            cv2.rectangle(overlay, (0, 0), (frame.shape[1], 180), (0, 0, 0), -1)
            cv2.addWeighted(overlay, 0.6, frame, 0.4, 0, frame)

            # Current prediction
            cv2.putText(
                frame,
                f"Current: {current_word}",
                (10, 30),
                cv2.FONT_HERSHEY_SIMPLEX,
                0.8,
                (0, 255, 255),
                2
            )

            # Confidence
            cv2.putText(
                frame,
                f"Confidence: {current_confidence:.2f}",
                (10, 60),
                cv2.FONT_HERSHEY_SIMPLEX,
                0.6,
                (0, 255, 0),
                2
            )

            # Words detected
            cv2.putText(
                frame,
                f"Words: {sentence_builder.get_word_count()}",
                (10, 90),
                cv2.FONT_HERSHEY_SIMPLEX,
                0.6,
                (255, 255, 0),
                2
            )

            # Sentence
            sentence_text = sentence if sentence else "(no sentence yet)"
            cv2.putText(
                frame,
                f"Sentence: {sentence_text[:60]}",
                (10, 120),
                cv2.FONT_HERSHEY_SIMPLEX,
                0.7,
                (255, 255, 255),
                2
            )

            # Performance metrics
            avg_latency = inference_engine.get_avg_latency_ms()
            current_fps = video_capture.get_fps()

            cv2.putText(
                frame,
                f"FPS: {current_fps:.1f} | Latency: {avg_latency:.1f}ms",
                (10, 150),
                cv2.FONT_HERSHEY_SIMPLEX,
                0.6,
                (0, 255, 0),
                2
            )

            # Show frame
            cv2.imshow('ISL Real-Time Translation', frame)

            # Print metrics every 30 frames
            if frame_count % 30 == 0:
                elapsed = time.time() - start_time
                print(f"[{elapsed:.1f}s] FPS: {current_fps:.1f} | "
                      f"Latency: {avg_latency:.1f}ms | "
                      f"Words: {sentence_builder.get_word_count()} | "
                      f"Sentence: {sentence[:40]}")

            # Handle key presses
            key = cv2.waitKey(1) & 0xFF
            if key == ord('q'):
                print("\nQuitting...")
                break
            elif key == ord('c'):
                print("\nClearing sentence...")
                sentence_builder.clear()
                word_detector.clear()
            elif key == ord('s'):
                show_landmarks = not show_landmarks
                print(f"\nLandmarks: {'ON' if show_landmarks else 'OFF'}")

        # Cleanup
        video_capture.release()
        cv2.destroyAllWindows()

        # Print final statistics
        elapsed = time.time() - start_time
        print("\n" + "="*70)
        print("FINAL STATISTICS")
        print("="*70)
        print(f"Total frames: {frame_count}")
        print(f"Total words detected: {words_detected}")
        print(f"Average FPS: {frame_count/elapsed:.1f}")
        print(f"Average latency: {inference_engine.get_avg_latency_ms():.1f}ms")
        print(f"Final sentence: {sentence_builder.get_sentence()}")
        print("="*70 + "\n")

        print("\n✓ Real-time translation completed!")

    except KeyboardInterrupt:
        print("\n\nTranslation interrupted by user")
        cv2.destroyAllWindows()
        sys.exit(0)

    except Exception as e:
        print(f"\n\nError during real-time translation: {e}")
        import traceback
        traceback.print_exc()
        cv2.destroyAllWindows()
        sys.exit(1)


if __name__ == "__main__":
    main()
