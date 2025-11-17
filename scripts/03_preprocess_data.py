#!/usr/bin/env python3
"""
Script to preprocess CISLR dataset.

Extracts landmarks from videos and caches them for training.
"""

import sys
import os
import pandas as pd
import pickle

# Add parent directory to path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from src.utils.config import load_config
from src.landmark_extraction import LandmarkExtractor
from pathlib import Path


def main():
    """Preprocess dataset by extracting landmarks."""
    print("\n" + "="*70)
    print(" "*15 + "ISL TRANSLATION SYSTEM")
    print(" "*15 + "Data Preprocessing")
    print("="*70 + "\n")

    try:
        # Load configuration
        print("Loading configuration...")
        config = load_config('configs/default.yaml')

        processed_path = Path(config.get('data.processed_path'))
        manifest_path = processed_path / 'manifest.csv'

        # Check if manifest exists
        if not manifest_path.exists():
            print(f"\nError: Manifest not found at {manifest_path}")
            print("Please run 'python scripts/02_download_dataset.py' first")
            sys.exit(1)

        # Load manifest
        print(f"Loading manifest from {manifest_path}...")
        manifest_df = pd.read_csv(manifest_path)
        print(f"Loaded {len(manifest_df)} entries")

        # Load label mapping
        label_mapping_path = processed_path / 'label_mapping.pkl'
        if label_mapping_path.exists():
            with open(label_mapping_path, 'rb') as f:
                label_mapping = pickle.load(f)
            print(f"Loaded label mapping with {len(label_mapping['label_to_id'])} labels")
        else:
            print("Warning: Label mapping not found")

        # Create landmark extractor
        print("\nInitializing MediaPipe landmark extractor...")
        extractor = LandmarkExtractor(
            min_detection_confidence=0.7,
            min_tracking_confidence=0.7,
            model_complexity=1,
            cache_dir=str(processed_path)
        )

        print(f"Landmark dimensions:")
        print(f"  Hand: {extractor.hand_dim}")
        print(f"  Pose: {extractor.pose_dim}")
        print(f"  Total: {extractor.total_dim}")

        # Process dataset
        print("\n" + "="*70)
        print("EXTRACTING LANDMARKS")
        print("="*70)
        print("Note: This may take a while for large datasets...")
        print("Landmarks will be cached to speed up future runs\n")

        landmark_cache, failed_indices = extractor.batch_process_dataset(
            manifest_df,
            use_cache=True
        )

        # Save cache metadata
        cache_metadata = {
            'total_samples': len(manifest_df),
            'successful': len(landmark_cache),
            'failed': len(failed_indices),
            'failed_indices': failed_indices,
            'feature_dim': extractor.total_dim
        }

        extractor.save_cache_metadata(cache_metadata)

        # Print summary
        print("\n" + "="*70)
        print("PREPROCESSING COMPLETE")
        print("="*70)
        print(f"Total samples: {len(manifest_df)}")
        print(f"Successfully processed: {len(landmark_cache)}")
        print(f"Failed: {len(failed_indices)}")
        print(f"Success rate: {len(landmark_cache)/len(manifest_df)*100:.1f}%")
        print(f"Landmarks cached to: {processed_path}")
        print("="*70 + "\n")

        if len(failed_indices) > 0:
            print(f"Warning: {len(failed_indices)} samples failed to process")
            print("This is normal for datasets without direct video access")

        print("\n✓ Preprocessing successful!")
        print("\nNext step: Run 'python scripts/04_train_model.py' to train the model")

    except KeyboardInterrupt:
        print("\n\nPreprocessing interrupted by user")
        sys.exit(1)

    except Exception as e:
        print(f"\n\nError during preprocessing: {e}")
        import traceback
        traceback.print_exc()
        sys.exit(1)


if __name__ == "__main__":
    main()
