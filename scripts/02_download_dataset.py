#!/usr/bin/env python3
"""
Script to download CISLR dataset from Hugging Face.

This script downloads the CISLR dataset and prepares the initial
data manifest for processing.
"""

import sys
import os

# Add parent directory to path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from src.utils.config import load_config
from src.data_pipeline import DataPipeline


def main():
    """Download CISLR dataset."""
    print("\n" + "="*70)
    print(" "*15 + "ISL TRANSLATION SYSTEM")
    print(" "*15 + "Dataset Download")
    print("="*70 + "\n")

    try:
        # Load configuration
        print("Loading configuration...")
        config = load_config('configs/default.yaml')
        config.print_config()

        # Create data pipeline
        print("\nInitializing data pipeline...")
        pipeline = DataPipeline(config)

        # Download dataset
        print("\nDownloading CISLR dataset...")
        print("This may take several minutes depending on your internet connection...")
        dataset = pipeline.download_dataset()

        # Extract metadata
        print("\nExtracting dataset metadata...")
        metadata = pipeline.extract_metadata(dataset)

        # Create label mappings
        print("\nCreating label mappings...")
        label_to_id, id_to_label = pipeline.get_label_mapping(dataset)

        # Create data manifest
        print("\nCreating data manifest...")
        manifest_df = pipeline.create_data_manifest(dataset, label_to_id)

        # Print summary
        print("\n" + "="*70)
        print("DATASET DOWNLOAD COMPLETE")
        print("="*70)
        print(f"Total samples: {len(manifest_df)}")
        print(f"Unique labels: {len(label_to_id)}")
        print(f"Manifest saved to: {pipeline.processed_path / 'manifest.csv'}")
        print(f"Label mapping saved to: {pipeline.processed_path / 'label_mapping.pkl'}")
        print("="*70 + "\n")

        # Update config with actual number of classes
        config.set('model.num_classes', len(label_to_id))
        config.save_to_yaml('configs/default.yaml')
        print(f"Updated config with {len(label_to_id)} classes")

        print("\n✓ Dataset download successful!")
        print("\nNext step: Run 'python scripts/03_preprocess_data.py' to extract landmarks")

    except KeyboardInterrupt:
        print("\n\nDownload interrupted by user")
        sys.exit(1)

    except Exception as e:
        print(f"\n\nError during dataset download: {e}")
        import traceback
        traceback.print_exc()
        sys.exit(1)


if __name__ == "__main__":
    main()
