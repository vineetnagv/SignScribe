"""
Real-time video capture with non-blocking threading.

Provides efficient frame capture for real-time processing.
"""

import cv2
import time
import threading
from queue import Queue, Empty
from typing import Optional, Tuple
import numpy as np


class RealtimeVideoCapture:
    """
    Non-blocking video capture using threading.

    Continuously reads frames in a background thread and provides
    the latest frame via a queue to avoid stale frames.
    """

    def __init__(
        self,
        source: int = 0,
        buffer_size: int = 2,
        fps_target: int = 30
    ):
        """
        Initialize real-time video capture.

        Args:
            source: Video source (0 for default webcam, or video file path)
            buffer_size: Maximum queue size (lower = more recent frames)
            fps_target: Target FPS for capture
        """
        self.source = source
        self.buffer_size = buffer_size
        self.fps_target = fps_target

        # Open video capture
        self.cap = cv2.VideoCapture(source)

        if not self.cap.isOpened():
            raise RuntimeError(f"Failed to open video source: {source}")

        # Set buffer size to 1 to avoid stale frames
        self.cap.set(cv2.CAP_PROP_BUFFERSIZE, 1)

        # Frame queue
        self.frame_queue = Queue(maxsize=buffer_size)

        # Threading
        self.thread = None
        self.stopped = False
        self.lock = threading.Lock()

        # Statistics
        self.frame_count = 0
        self.start_time = time.time()
        self.last_frame_time = time.time()

        # Start background thread
        self.start()

    def start(self):
        """Start background frame capture thread."""
        self.stopped = False
        self.thread = threading.Thread(target=self._update, daemon=True)
        self.thread.start()
        return self

    def _update(self):
        """
        Continuously read frames in background thread.

        This method runs in a separate thread and keeps the queue updated
        with the latest frames.
        """
        frame_delay = 1.0 / self.fps_target

        while not self.stopped:
            loop_start = time.time()

            # Read frame
            ret, frame = self.cap.read()

            if not ret:
                print("Failed to read frame, stopping capture")
                self.stopped = True
                break

            # Update statistics
            with self.lock:
                self.frame_count += 1
                self.last_frame_time = time.time()

            # Add to queue (drop old frame if queue is full)
            if self.frame_queue.full():
                try:
                    self.frame_queue.get_nowait()
                except Empty:
                    pass

            try:
                self.frame_queue.put(frame, block=False)
            except:
                pass

            # Maintain target FPS
            elapsed = time.time() - loop_start
            sleep_time = max(0, frame_delay - elapsed)
            if sleep_time > 0:
                time.sleep(sleep_time)

    def read(self, timeout: float = 1.0) -> Tuple[bool, Optional[np.ndarray]]:
        """
        Read the latest frame from queue.

        Args:
            timeout: Maximum time to wait for frame (seconds)

        Returns:
            Tuple of (success, frame)
        """
        if self.stopped:
            return False, None

        try:
            frame = self.frame_queue.get(timeout=timeout)
            return True, frame
        except Empty:
            return False, None

    def release(self):
        """Stop capture and release resources."""
        self.stopped = True

        # Wait for thread to finish
        if self.thread is not None and self.thread.is_alive():
            self.thread.join(timeout=2.0)

        # Release capture
        if self.cap is not None:
            self.cap.release()

    def get_fps(self) -> float:
        """
        Get current capture FPS.

        Returns:
            Current FPS
        """
        with self.lock:
            elapsed = time.time() - self.start_time
            if elapsed > 0:
                return self.frame_count / elapsed
            return 0.0

    def get_frame_count(self) -> int:
        """
        Get total frames captured.

        Returns:
            Frame count
        """
        with self.lock:
            return self.frame_count

    def is_opened(self) -> bool:
        """
        Check if capture is active.

        Returns:
            True if capture is active
        """
        return not self.stopped and self.cap.isOpened()

    def get_resolution(self) -> Tuple[int, int]:
        """
        Get frame resolution.

        Returns:
            Tuple of (width, height)
        """
        width = int(self.cap.get(cv2.CAP_PROP_FRAME_WIDTH))
        height = int(self.cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
        return width, height

    def __del__(self):
        """Cleanup on deletion."""
        self.release()

    def __enter__(self):
        """Context manager entry."""
        return self

    def __exit__(self, exc_type, exc_val, exc_tb):
        """Context manager exit."""
        self.release()


if __name__ == "__main__":
    # Test video capture
    print("Testing Real-time Video Capture...")
    print("Press 'q' to quit\n")

    try:
        with RealtimeVideoCapture(source=0, buffer_size=2, fps_target=30) as cap:
            print(f"Resolution: {cap.get_resolution()}")

            frame_times = []
            last_time = time.time()

            while True:
                # Read frame
                ret, frame = cap.read()

                if not ret:
                    print("No frame received")
                    break

                # Calculate FPS
                current_time = time.time()
                frame_time = current_time - last_time
                frame_times.append(frame_time)
                last_time = current_time

                # Keep last 30 frame times
                if len(frame_times) > 30:
                    frame_times.pop(0)

                # Calculate average FPS
                avg_fps = 1.0 / (sum(frame_times) / len(frame_times)) if frame_times else 0

                # Display frame with FPS
                display_frame = frame.copy()
                cv2.putText(
                    display_frame,
                    f"FPS: {avg_fps:.1f}",
                    (10, 30),
                    cv2.FONT_HERSHEY_SIMPLEX,
                    1,
                    (0, 255, 0),
                    2
                )

                cv2.putText(
                    display_frame,
                    f"Frames: {cap.get_frame_count()}",
                    (10, 60),
                    cv2.FONT_HERSHEY_SIMPLEX,
                    0.7,
                    (0, 255, 0),
                    2
                )

                cv2.imshow('Real-time Video Capture', display_frame)

                # Check for quit
                if cv2.waitKey(1) & 0xFF == ord('q'):
                    break

    except KeyboardInterrupt:
        print("\nInterrupted by user")
    except Exception as e:
        print(f"Error: {e}")
    finally:
        cv2.destroyAllWindows()

    print("\nCapture test completed!")
