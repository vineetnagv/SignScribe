#!/usr/bin/env python3
"""
Script to train ISL recognition model.

Trains the LSTM-GRU model with attention mechanism on CISLR dataset.
"""

import sys
import os
import pandas as pd
import pickle
import numpy as np
from pathlib import Path

# Add parent directory to path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from src.utils.config import load_config
from src.data_pipeline import create_dataloaders
from src.training import ISLLightningModule, ISLTrainer
import torch


def load_cached_landmarks(processed_path: Path) -> dict:
    """
    Load cached landmarks from disk.

    Args:
        processed_path: Path to processed data directory

    Returns:
        Dictionary mapping idx to landmarks
    """
    landmark_cache = {}

    # Load all .npy files
    for npy_file in processed_path.glob('*.npy'):
        # Extract index from filename
        try:
            idx = int(npy_file.stem)
            landmarks = np.load(npy_file)
            landmark_cache[idx] = landmarks
        except (ValueError, Exception):
            # Skip non-numeric filenames
            continue

    return landmark_cache


def main():
    """Train ISL recognition model."""
    print("\n" + "="*70)
    print(" "*15 + "ISL TRANSLATION SYSTEM")
    print(" "*15 + "Model Training")
    print("="*70 + "\n")

    try:
        # Load configuration
        print("Loading configuration...")
        config = load_config('configs/default.yaml')

        # Print GPU info
        gpu_info = config.get_gpu_info()
        print("\n" + "="*70)
        print("DEVICE INFORMATION")
        print("="*70)
        for key, value in gpu_info.items():
            if isinstance(value, float):
                print(f"{key}: {value:.2f}")
            else:
                print(f"{key}: {value}")
        print("="*70 + "\n")

        # Load data
        processed_path = Path(config.get('data.processed_path'))
        manifest_path = processed_path / 'manifest.csv'
        label_mapping_path = processed_path / 'label_mapping.pkl'

        # Check if files exist
        if not manifest_path.exists():
            print(f"\nError: Manifest not found at {manifest_path}")
            print("Please run 'python scripts/02_download_dataset.py' first")
            sys.exit(1)

        if not label_mapping_path.exists():
            print(f"\nError: Label mapping not found at {label_mapping_path}")
            print("Please run 'python scripts/02_download_dataset.py' first")
            sys.exit(1)

        # Load manifest
        print("Loading data manifest...")
        manifest_df = pd.read_csv(manifest_path)
        print(f"Loaded {len(manifest_df)} entries")

        # Load label mapping
        print("Loading label mapping...")
        with open(label_mapping_path, 'rb') as f:
            label_mapping = pickle.load(f)
        label_to_id = label_mapping['label_to_id']
        id_to_label = label_mapping['id_to_label']
        print(f"Loaded mapping with {len(label_to_id)} labels")

        # Update config with actual number of classes
        config.set('model.num_classes', len(label_to_id))

        # Load cached landmarks
        print("\nLoading cached landmarks...")
        landmark_cache = load_cached_landmarks(processed_path)
        print(f"Loaded {len(landmark_cache)} cached landmark sequences")

        if len(landmark_cache) == 0:
            print("\nError: No cached landmarks found")
            print("Please run 'python scripts/03_preprocess_data.py' first")
            sys.exit(1)

        # Create dataloaders
        print("\nCreating dataloaders...")
        train_loader, val_loader, test_loader = create_dataloaders(
            manifest_df,
            landmark_cache,
            config
        )

        print(f"Train batches: {len(train_loader)}")
        print(f"Val batches: {len(val_loader)}")
        print(f"Test batches: {len(test_loader)}")

        # Create model
        print("\n" + "="*70)
        print("CREATING MODEL")
        print("="*70)

        model = ISLLightningModule(
            input_dim=config.get('model.input_dim'),
            hidden_dim=config.get('model.hidden_dim'),
            num_layers=config.get('model.num_layers'),
            num_classes=config.get('model.num_classes'),
            dropout=config.get('model.dropout'),
            bidirectional=config.get('model.bidirectional'),
            attention_heads=config.get('model.attention_heads'),
            learning_rate=config.get('training.learning_rate'),
            weight_decay=config.get('training.weight_decay'),
            label_smoothing=config.get('training.label_smoothing')
        )

        print(f"Model created with {sum(p.numel() for p in model.parameters()):,} parameters")
        print("="*70 + "\n")

        # Create trainer
        print("Creating trainer...")
        trainer_wrapper = ISLTrainer(config)

        # Train model
        print("\n" + "="*70)
        print("STARTING TRAINING")
        print("="*70)
        print(f"Epochs: {config.get('training.epochs')}")
        print(f"Batch size: {config.get('training.batch_size')}")
        print(f"Learning rate: {config.get('training.learning_rate')}")
        print(f"Device: {config.get('training.device')}")
        print("="*70 + "\n")

        trainer = trainer_wrapper.train(
            model,
            train_loader,
            val_loader,
            test_loader
        )

        # Save final checkpoint
        checkpoint_dir = Path(config.get('paths.checkpoints'))
        checkpoint_dir.mkdir(parents=True, exist_ok=True)

        final_checkpoint_path = checkpoint_dir / 'final_model.ckpt'
        trainer.save_checkpoint(final_checkpoint_path)

        print("\n" + "="*70)
        print("TRAINING COMPLETE")
        print("="*70)
        print(f"Final checkpoint saved to: {final_checkpoint_path}")
        print(f"TensorBoard logs: {config.get('paths.logs')}/isl_training")
        print("="*70 + "\n")

        print("\n✓ Training successful!")
        print("\nTo view training logs, run:")
        print(f"  tensorboard --logdir {config.get('paths.logs')}")
        print("\nNext step: Run 'python scripts/06_run_realtime.py' for real-time translation")

    except KeyboardInterrupt:
        print("\n\nTraining interrupted by user")
        sys.exit(1)

    except Exception as e:
        print(f"\n\nError during training: {e}")
        import traceback
        traceback.print_exc()
        sys.exit(1)


if __name__ == "__main__":
    main()
