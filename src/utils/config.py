"""
Configuration management system for ISL Translation System.

Provides a singleton Config class with YAML loading, dot-notation access,
and auto-detection of CUDA availability.
"""

import os
import yaml
import torch
from typing import Any, Dict, Optional
from pathlib import Path


class Config:
    """Singleton configuration class with YAML loading and dot-notation access."""

    _instance = None
    _config_data = None

    def __new__(cls):
        if cls._instance is None:
            cls._instance = super(Config, cls).__new__(cls)
        return cls._instance

    def __init__(self):
        """Initialize config with default values if not already loaded."""
        if self._config_data is None:
            self._config_data = self._get_default_config()

    @staticmethod
    def _get_default_config() -> Dict[str, Any]:
        """Get default configuration values."""
        # Auto-detect CUDA availability
        cuda_available = torch.cuda.is_available()
        device = "cuda" if cuda_available else "cpu"

        return {
            'data': {
                'dataset_name': 'Exploration-Lab/CISLR',
                'dataset_path': './data/cislr_dataset',
                'processed_path': './data/processed',
                'sequence_length': 30,
                'train_split': 0.8,
                'val_split': 0.1,
                'test_split': 0.1,
            },
            'model': {
                'input_dim': 300,
                'hidden_dim': 256,
                'num_layers': 2,
                'num_classes': 100,  # Updated after loading data
                'dropout': 0.3,
                'bidirectional': True,
                'attention_heads': 8,
            },
            'training': {
                'batch_size': 8,
                'learning_rate': 0.001,
                'epochs': 50,
                'weight_decay': 1e-5,
                'num_workers': 4,
                'device': device,
                'gradient_clip_val': 1.0,
                'label_smoothing': 0.1,
            },
            'inference': {
                'confidence_threshold': 0.6,
                'min_repetitions': 6,
                'smoothing_window': 5,
            },
            'streaming': {
                'camera_id': 0,
                'fps_target': 30,
                'buffer_size': 2,
            },
            'paths': {
                'checkpoints': './checkpoints',
                'logs': './logs',
            }
        }

    def load_from_yaml(self, yaml_path: str) -> None:
        """
        Load configuration from YAML file.

        Args:
            yaml_path: Path to YAML configuration file
        """
        yaml_path = Path(yaml_path)
        if not yaml_path.exists():
            raise FileNotFoundError(f"Config file not found: {yaml_path}")

        with open(yaml_path, 'r') as f:
            loaded_config = yaml.safe_load(f)

        # Merge with defaults (loaded config overrides defaults)
        self._config_data = self._deep_merge(self._config_data, loaded_config)

        # Auto-detect device if not specified
        if 'training' in self._config_data:
            if 'device' not in self._config_data['training']:
                cuda_available = torch.cuda.is_available()
                self._config_data['training']['device'] = "cuda" if cuda_available else "cpu"

    def save_to_yaml(self, yaml_path: str) -> None:
        """
        Save current configuration to YAML file.

        Args:
            yaml_path: Path where to save YAML configuration
        """
        yaml_path = Path(yaml_path)
        yaml_path.parent.mkdir(parents=True, exist_ok=True)

        with open(yaml_path, 'w') as f:
            yaml.dump(self._config_data, f, default_flow_style=False, indent=2)

    def get(self, key_path: str, default: Any = None) -> Any:
        """
        Get configuration value using dot notation.

        Args:
            key_path: Dot-separated path to config value (e.g., 'training.batch_size')
            default: Default value if key not found

        Returns:
            Configuration value or default
        """
        keys = key_path.split('.')
        value = self._config_data

        try:
            for key in keys:
                value = value[key]
            return value
        except (KeyError, TypeError):
            return default

    def set(self, key_path: str, value: Any) -> None:
        """
        Set configuration value using dot notation.

        Args:
            key_path: Dot-separated path to config value (e.g., 'training.batch_size')
            value: Value to set
        """
        keys = key_path.split('.')
        config = self._config_data

        # Navigate to the parent dict
        for key in keys[:-1]:
            if key not in config:
                config[key] = {}
            config = config[key]

        # Set the value
        config[keys[-1]] = value

    def get_all(self) -> Dict[str, Any]:
        """Get entire configuration dictionary."""
        return self._config_data.copy()

    def update(self, updates: Dict[str, Any]) -> None:
        """
        Update configuration with dictionary of values.

        Args:
            updates: Dictionary with configuration updates
        """
        self._config_data = self._deep_merge(self._config_data, updates)

    @staticmethod
    def _deep_merge(base: Dict, updates: Dict) -> Dict:
        """
        Deep merge two dictionaries.

        Args:
            base: Base dictionary
            updates: Dictionary with updates

        Returns:
            Merged dictionary
        """
        result = base.copy()

        for key, value in updates.items():
            if key in result and isinstance(result[key], dict) and isinstance(value, dict):
                result[key] = Config._deep_merge(result[key], value)
            else:
                result[key] = value

        return result

    def print_config(self) -> None:
        """Print current configuration in a readable format."""
        print("\n" + "="*60)
        print("ISL Translation System Configuration")
        print("="*60)
        self._print_dict(self._config_data)
        print("="*60 + "\n")

    def _print_dict(self, d: Dict, indent: int = 0) -> None:
        """Recursively print dictionary with indentation."""
        for key, value in d.items():
            if isinstance(value, dict):
                print("  " * indent + f"{key}:")
                self._print_dict(value, indent + 1)
            else:
                print("  " * indent + f"{key}: {value}")

    def get_device(self) -> torch.device:
        """
        Get PyTorch device object.

        Returns:
            torch.device object
        """
        device_str = self.get('training.device', 'cpu')
        return torch.device(device_str)

    def get_gpu_info(self) -> Dict[str, Any]:
        """
        Get GPU information if CUDA is available.

        Returns:
            Dictionary with GPU information
        """
        info = {
            'cuda_available': torch.cuda.is_available(),
            'device': self.get('training.device', 'cpu'),
        }

        if info['cuda_available']:
            info.update({
                'gpu_name': torch.cuda.get_device_name(0),
                'gpu_count': torch.cuda.device_count(),
                'cuda_version': torch.version.cuda,
                'memory_allocated_gb': torch.cuda.memory_allocated(0) / 1e9,
                'memory_reserved_gb': torch.cuda.memory_reserved(0) / 1e9,
                'memory_total_gb': torch.cuda.get_device_properties(0).total_memory / 1e9,
            })

        return info


# Global config instance
config = Config()


def load_config(yaml_path: Optional[str] = None) -> Config:
    """
    Load and return global config instance.

    Args:
        yaml_path: Optional path to YAML config file

    Returns:
        Config instance
    """
    global config

    if yaml_path is not None:
        config.load_from_yaml(yaml_path)

    return config


def get_config() -> Config:
    """
    Get global config instance.

    Returns:
        Config instance
    """
    return config
