"""
Data pipeline for ISL Translation System.

Handles dataset downloading, manifest creation, and PyTorch dataset/dataloader creation.
"""

import os
import pickle
import numpy as np
import pandas as pd
from pathlib import Path
from typing import Dict, List, Tuple, Optional
from datasets import load_dataset
import torch
from torch.utils.data import Dataset, DataLoader
from scipy import interpolate

from src.utils.config import get_config


class DataPipeline:
    """Pipeline for downloading and preparing CISLR dataset."""

    def __init__(self, config=None):
        """
        Initialize data pipeline.

        Args:
            config: Configuration object (uses global config if None)
        """
        self.config = config if config is not None else get_config()

        self.dataset_name = self.config.get('data.dataset_name')
        self.dataset_path = Path(self.config.get('data.dataset_path'))
        self.processed_path = Path(self.config.get('data.processed_path'))

        # Create directories
        self.dataset_path.mkdir(parents=True, exist_ok=True)
        self.processed_path.mkdir(parents=True, exist_ok=True)

    def download_dataset(self):
        """
        Download CISLR dataset from Hugging Face.

        Returns:
            Dataset object
        """
        print(f"\nDownloading dataset: {self.dataset_name}")
        print("This may take a while...")

        try:
            dataset = load_dataset(self.dataset_name, cache_dir=str(self.dataset_path))
            print(f"Dataset downloaded successfully!")
            print(f"Dataset info: {dataset}")
            return dataset
        except Exception as e:
            print(f"Error downloading dataset: {e}")
            raise

    def extract_metadata(self, dataset) -> Dict:
        """
        Extract metadata from dataset.

        Args:
            dataset: Hugging Face dataset object

        Returns:
            Dictionary with metadata
        """
        metadata = {}

        # Get splits
        if hasattr(dataset, 'keys'):
            metadata['splits'] = list(dataset.keys())
        else:
            metadata['splits'] = ['train']

        # Get sample from first split
        first_split = metadata['splits'][0]
        sample = dataset[first_split][0]

        metadata['features'] = list(sample.keys())
        metadata['num_samples'] = {split: len(dataset[split]) for split in metadata['splits']}

        # Try to determine number of classes
        if 'label' in sample:
            all_labels = set()
            for split in metadata['splits']:
                labels = [item['label'] if isinstance(item['label'], str) else item['label']
                         for item in dataset[split]]
                all_labels.update(labels)
            metadata['num_classes'] = len(all_labels)
        else:
            metadata['num_classes'] = None

        # Feature dimensions
        metadata['hand_dim'] = 168
        metadata['pose_dim'] = 132
        metadata['total_dim'] = 300

        print(f"\nDataset Metadata:")
        print(f"  Splits: {metadata['splits']}")
        print(f"  Features: {metadata['features']}")
        print(f"  Samples per split: {metadata['num_samples']}")
        print(f"  Number of classes: {metadata['num_classes']}")

        # Save metadata
        metadata_path = self.processed_path / 'metadata.pkl'
        with open(metadata_path, 'wb') as f:
            pickle.dump(metadata, f)

        return metadata

    def get_label_mapping(self, dataset) -> Tuple[Dict[str, int], Dict[int, str]]:
        """
        Create label to ID mapping.

        Args:
            dataset: Hugging Face dataset object

        Returns:
            Tuple of (label_to_id, id_to_label) dictionaries
        """
        print("\nCreating label mappings...")

        all_labels = set()

        # Collect all unique labels
        splits = list(dataset.keys()) if hasattr(dataset, 'keys') else ['train']
        for split in splits:
            for item in dataset[split]:
                label = item.get('label', item.get('gloss', None))
                if label is not None:
                    all_labels.add(str(label))

        # Sort labels for consistent mapping
        sorted_labels = sorted(list(all_labels))

        # Create mappings
        label_to_id = {label: idx for idx, label in enumerate(sorted_labels)}
        id_to_label = {idx: label for label, idx in label_to_id.items()}

        print(f"Created mappings for {len(label_to_id)} unique labels")

        # Save mappings
        mapping_path = self.processed_path / 'label_mapping.pkl'
        with open(mapping_path, 'wb') as f:
            pickle.dump({'label_to_id': label_to_id, 'id_to_label': id_to_label}, f)

        return label_to_id, id_to_label

    def create_data_manifest(
        self,
        dataset,
        label_to_id: Dict[str, int]
    ) -> pd.DataFrame:
        """
        Create data manifest DataFrame.

        Args:
            dataset: Hugging Face dataset object
            label_to_id: Label to ID mapping

        Returns:
            DataFrame with columns: split, idx, label, label_id, video_path
        """
        print("\nCreating data manifest...")

        manifest_data = []
        global_idx = 0

        splits = list(dataset.keys()) if hasattr(dataset, 'keys') else ['train']

        for split in splits:
            for item in dataset[split]:
                # Get label
                label = item.get('label', item.get('gloss', None))
                if label is None:
                    continue

                label_str = str(label)
                label_id = label_to_id.get(label_str)

                if label_id is None:
                    print(f"Warning: Label '{label_str}' not in mapping")
                    continue

                # Get video path if available
                video_path = item.get('video', item.get('path', None))
                if video_path and hasattr(video_path, 'path'):
                    video_path = video_path.path

                manifest_data.append({
                    'split': split,
                    'idx': global_idx,
                    'label': label_str,
                    'label_id': label_id,
                    'video_path': str(video_path) if video_path else None
                })

                global_idx += 1

        manifest_df = pd.DataFrame(manifest_data)

        print(f"Created manifest with {len(manifest_df)} entries")
        print(f"Split distribution:")
        print(manifest_df['split'].value_counts())

        # Save manifest
        manifest_path = self.processed_path / 'manifest.csv'
        manifest_df.to_csv(manifest_path, index=False)

        return manifest_df

    def prepare_dataset(self) -> Tuple[pd.DataFrame, Dict[str, int], Dict[int, str]]:
        """
        Execute full pipeline to prepare dataset.

        Returns:
            Tuple of (manifest_df, label_to_id, id_to_label)
        """
        print("\n" + "="*60)
        print("PREPARING DATASET")
        print("="*60)

        # Download dataset
        dataset = self.download_dataset()

        # Extract metadata
        metadata = self.extract_metadata(dataset)

        # Create label mappings
        label_to_id, id_to_label = self.get_label_mapping(dataset)

        # Create manifest
        manifest_df = self.create_data_manifest(dataset, label_to_id)

        print("\n" + "="*60)
        print("DATASET PREPARATION COMPLETE")
        print("="*60)

        return manifest_df, label_to_id, id_to_label


class ISLDataset(Dataset):
    """PyTorch dataset for ISL landmark sequences."""

    def __init__(
        self,
        manifest_df: pd.DataFrame,
        landmark_cache: Dict[int, np.ndarray],
        sequence_length: int = 30,
        augment: bool = False
    ):
        """
        Initialize ISL dataset.

        Args:
            manifest_df: DataFrame with data manifest
            landmark_cache: Dictionary mapping idx to landmark arrays
            sequence_length: Target sequence length
            augment: Whether to apply data augmentation
        """
        self.manifest_df = manifest_df.reset_index(drop=True)
        self.landmark_cache = landmark_cache
        self.sequence_length = sequence_length
        self.augment = augment

        # Filter to only samples with landmarks
        self.valid_indices = [
            i for i in range(len(self.manifest_df))
            if self.manifest_df.iloc[i]['idx'] in self.landmark_cache
        ]

        print(f"Dataset initialized with {len(self.valid_indices)}/{len(self.manifest_df)} valid samples")

    def __len__(self) -> int:
        return len(self.valid_indices)

    def __getitem__(self, idx: int) -> Tuple[torch.Tensor, torch.Tensor]:
        """
        Get item from dataset.

        Args:
            idx: Index

        Returns:
            Tuple of (landmarks_tensor, label_tensor)
        """
        valid_idx = self.valid_indices[idx]
        row = self.manifest_df.iloc[valid_idx]

        # Get landmarks
        sample_idx = row['idx']
        landmarks = self.landmark_cache[sample_idx]

        # Resize to target sequence length
        landmarks = self._resize_sequence(landmarks, self.sequence_length)

        # Apply augmentation if enabled
        if self.augment:
            landmarks = self._augment(landmarks)

        # Get label
        label_id = row['label_id']

        # Convert to tensors
        landmarks_tensor = torch.FloatTensor(landmarks)
        label_tensor = torch.LongTensor([label_id])[0]

        return landmarks_tensor, label_tensor

    def _resize_sequence(self, sequence: np.ndarray, target_length: int) -> np.ndarray:
        """
        Resize sequence to target length using interpolation or padding.

        Args:
            sequence: Input sequence of shape (seq_len, feature_dim)
            target_length: Target sequence length

        Returns:
            Resized sequence of shape (target_length, feature_dim)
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
            # Pad with zeros or repeat last frame
            padding = np.zeros((target_length - current_length, sequence.shape[1]), dtype=sequence.dtype)
            # Option 1: Pad with zeros
            # return np.vstack([sequence, padding])
            # Option 2: Repeat last frame
            last_frame = sequence[-1:].repeat(target_length - current_length, axis=0)
            return np.vstack([sequence, last_frame])

    def _augment(self, landmarks: np.ndarray) -> np.ndarray:
        """
        Apply data augmentation to landmarks.

        Args:
            landmarks: Landmark sequence

        Returns:
            Augmented landmarks
        """
        # Simple augmentation: add small random noise
        noise = np.random.normal(0, 0.01, landmarks.shape).astype(np.float32)
        augmented = landmarks + noise

        # Random temporal scaling (speed up/slow down slightly)
        if np.random.rand() < 0.3:
            scale_factor = np.random.uniform(0.9, 1.1)
            new_length = int(len(landmarks) * scale_factor)
            new_length = max(10, min(50, new_length))  # Clamp to reasonable range

            # Interpolate
            indices = np.linspace(0, len(landmarks) - 1, new_length)
            augmented = np.array([
                np.interp(indices, np.arange(len(landmarks)), augmented[:, i])
                for i in range(augmented.shape[1])
            ]).T

            # Resize back to target length
            augmented = self._resize_sequence(augmented, self.sequence_length)

        return augmented


def create_dataloaders(
    manifest_df: pd.DataFrame,
    landmark_cache: Dict[int, np.ndarray],
    config=None
) -> Tuple[DataLoader, DataLoader, DataLoader]:
    """
    Create train, validation, and test dataloaders.

    Args:
        manifest_df: DataFrame with data manifest
        landmark_cache: Dictionary mapping idx to landmarks
        config: Configuration object

    Returns:
        Tuple of (train_loader, val_loader, test_loader)
    """
    if config is None:
        config = get_config()

    batch_size = config.get('training.batch_size', 8)
    num_workers = config.get('training.num_workers', 4)
    sequence_length = config.get('data.sequence_length', 30)

    # Split by 'split' column if available, otherwise use ratios
    if 'split' in manifest_df.columns:
        train_df = manifest_df[manifest_df['split'] == 'train']
        val_df = manifest_df[manifest_df['split'] == 'validation']
        test_df = manifest_df[manifest_df['split'] == 'test']

        # If validation or test sets are empty, create them from train
        if len(val_df) == 0 or len(test_df) == 0:
            print("Warning: Validation or test set is empty, splitting from train set")
            train_df, val_df, test_df = _split_dataframe(
                manifest_df,
                config.get('data.train_split', 0.8),
                config.get('data.val_split', 0.1),
                config.get('data.test_split', 0.1)
            )
    else:
        train_df, val_df, test_df = _split_dataframe(
            manifest_df,
            config.get('data.train_split', 0.8),
            config.get('data.val_split', 0.1),
            config.get('data.test_split', 0.1)
        )

    print(f"\nDataset splits:")
    print(f"  Train: {len(train_df)} samples")
    print(f"  Val:   {len(val_df)} samples")
    print(f"  Test:  {len(test_df)} samples")

    # Create datasets
    train_dataset = ISLDataset(train_df, landmark_cache, sequence_length, augment=True)
    val_dataset = ISLDataset(val_df, landmark_cache, sequence_length, augment=False)
    test_dataset = ISLDataset(test_df, landmark_cache, sequence_length, augment=False)

    # Create dataloaders
    train_loader = DataLoader(
        train_dataset,
        batch_size=batch_size,
        shuffle=True,
        num_workers=num_workers,
        pin_memory=True
    )

    val_loader = DataLoader(
        val_dataset,
        batch_size=batch_size,
        shuffle=False,
        num_workers=num_workers,
        pin_memory=True
    )

    test_loader = DataLoader(
        test_dataset,
        batch_size=batch_size,
        shuffle=False,
        num_workers=num_workers,
        pin_memory=True
    )

    return train_loader, val_loader, test_loader


def _split_dataframe(
    df: pd.DataFrame,
    train_ratio: float,
    val_ratio: float,
    test_ratio: float
) -> Tuple[pd.DataFrame, pd.DataFrame, pd.DataFrame]:
    """
    Split dataframe into train, validation, and test sets.

    Args:
        df: Input dataframe
        train_ratio: Training set ratio
        val_ratio: Validation set ratio
        test_ratio: Test set ratio

    Returns:
        Tuple of (train_df, val_df, test_df)
    """
    # Shuffle
    df = df.sample(frac=1, random_state=42).reset_index(drop=True)

    n = len(df)
    train_end = int(n * train_ratio)
    val_end = train_end + int(n * val_ratio)

    train_df = df[:train_end]
    val_df = df[train_end:val_end]
    test_df = df[val_end:]

    return train_df, val_df, test_df
