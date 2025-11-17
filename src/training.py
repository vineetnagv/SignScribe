"""
PyTorch Lightning training module for ISL recognition.

Provides training, validation, and testing logic with metrics tracking.
"""

import torch
import torch.nn as nn
import torch.nn.functional as F
import pytorch_lightning as pl
from torchmetrics import Accuracy, F1Score
from typing import Dict, Any

from src.model_architecture import ISLRecognitionModel


class ISLLightningModule(pl.LightningModule):
    """PyTorch Lightning module for ISL recognition training."""

    def __init__(
        self,
        input_dim: int = 300,
        hidden_dim: int = 256,
        num_layers: int = 2,
        num_classes: int = 100,
        dropout: float = 0.3,
        bidirectional: bool = True,
        attention_heads: int = 8,
        learning_rate: float = 0.001,
        weight_decay: float = 1e-5,
        label_smoothing: float = 0.1
    ):
        """
        Initialize Lightning module.

        Args:
            input_dim: Input feature dimension
            hidden_dim: Hidden dimension for LSTM/GRU
            num_layers: Number of LSTM layers
            num_classes: Number of output classes
            dropout: Dropout rate
            bidirectional: Whether to use bidirectional LSTM/GRU
            attention_heads: Number of attention heads
            learning_rate: Learning rate for optimizer
            weight_decay: Weight decay for optimizer
            label_smoothing: Label smoothing factor
        """
        super(ISLLightningModule, self).__init__()

        # Save hyperparameters
        self.save_hyperparameters()

        # Create model
        self.model = ISLRecognitionModel(
            input_dim=input_dim,
            hidden_dim=hidden_dim,
            num_layers=num_layers,
            num_classes=num_classes,
            dropout=dropout,
            bidirectional=bidirectional,
            attention_heads=attention_heads
        )

        # Loss function with label smoothing
        self.criterion = nn.CrossEntropyLoss(label_smoothing=label_smoothing)

        # Metrics
        self.train_accuracy = Accuracy(task='multiclass', num_classes=num_classes)
        self.val_accuracy = Accuracy(task='multiclass', num_classes=num_classes)
        self.test_accuracy = Accuracy(task='multiclass', num_classes=num_classes)

        self.train_f1 = F1Score(task='multiclass', num_classes=num_classes, average='weighted')
        self.val_f1 = F1Score(task='multiclass', num_classes=num_classes, average='weighted')
        self.test_f1 = F1Score(task='multiclass', num_classes=num_classes, average='weighted')

        # Store hyperparameters
        self.learning_rate = learning_rate
        self.weight_decay = weight_decay

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        """
        Forward pass.

        Args:
            x: Input tensor of shape (batch_size, seq_len, input_dim)

        Returns:
            Output logits of shape (batch_size, num_classes)
        """
        return self.model(x)

    def training_step(self, batch, batch_idx) -> torch.Tensor:
        """
        Training step.

        Args:
            batch: Batch of data (landmarks, labels)
            batch_idx: Batch index

        Returns:
            Loss tensor
        """
        landmarks, labels = batch

        # Forward pass
        logits = self(landmarks)

        # Compute loss
        loss = self.criterion(logits, labels)

        # Compute predictions
        preds = torch.argmax(logits, dim=1)

        # Update metrics
        self.train_accuracy(preds, labels)
        self.train_f1(preds, labels)

        # Log metrics
        self.log('train_loss', loss, on_step=False, on_epoch=True, prog_bar=True)
        self.log('train_acc', self.train_accuracy, on_step=False, on_epoch=True, prog_bar=True)
        self.log('train_f1', self.train_f1, on_step=False, on_epoch=True, prog_bar=False)

        return loss

    def validation_step(self, batch, batch_idx) -> torch.Tensor:
        """
        Validation step.

        Args:
            batch: Batch of data (landmarks, labels)
            batch_idx: Batch index

        Returns:
            Loss tensor
        """
        landmarks, labels = batch

        # Forward pass
        logits = self(landmarks)

        # Compute loss
        loss = self.criterion(logits, labels)

        # Compute predictions
        preds = torch.argmax(logits, dim=1)

        # Update metrics
        self.val_accuracy(preds, labels)
        self.val_f1(preds, labels)

        # Log metrics
        self.log('val_loss', loss, on_step=False, on_epoch=True, prog_bar=True)
        self.log('val_acc', self.val_accuracy, on_step=False, on_epoch=True, prog_bar=True)
        self.log('val_f1', self.val_f1, on_step=False, on_epoch=True, prog_bar=False)

        return loss

    def test_step(self, batch, batch_idx) -> torch.Tensor:
        """
        Test step.

        Args:
            batch: Batch of data (landmarks, labels)
            batch_idx: Batch index

        Returns:
            Loss tensor
        """
        landmarks, labels = batch

        # Forward pass
        logits = self(landmarks)

        # Compute loss
        loss = self.criterion(logits, labels)

        # Compute predictions
        preds = torch.argmax(logits, dim=1)

        # Update metrics
        self.test_accuracy(preds, labels)
        self.test_f1(preds, labels)

        # Log metrics
        self.log('test_loss', loss, on_step=False, on_epoch=True, prog_bar=True)
        self.log('test_acc', self.test_accuracy, on_step=False, on_epoch=True, prog_bar=True)
        self.log('test_f1', self.test_f1, on_step=False, on_epoch=True, prog_bar=False)

        return loss

    def configure_optimizers(self) -> Dict[str, Any]:
        """
        Configure optimizers and learning rate schedulers.

        Returns:
            Dictionary with optimizer and scheduler configuration
        """
        # AdamW optimizer
        optimizer = torch.optim.AdamW(
            self.parameters(),
            lr=self.learning_rate,
            weight_decay=self.weight_decay
        )

        # ReduceLROnPlateau scheduler
        scheduler = torch.optim.lr_scheduler.ReduceLROnPlateau(
            optimizer,
            mode='min',
            factor=0.5,
            patience=5,
            verbose=True
        )

        return {
            'optimizer': optimizer,
            'lr_scheduler': {
                'scheduler': scheduler,
                'monitor': 'val_loss',
                'interval': 'epoch',
                'frequency': 1
            }
        }

    def predict_step(self, batch, batch_idx) -> torch.Tensor:
        """
        Prediction step.

        Args:
            batch: Batch of data
            batch_idx: Batch index

        Returns:
            Predicted class indices
        """
        landmarks, _ = batch
        logits = self(landmarks)
        preds = torch.argmax(logits, dim=1)
        return preds


class ISLTrainer:
    """Wrapper class for training ISL models."""

    def __init__(self, config=None):
        """
        Initialize trainer.

        Args:
            config: Configuration object
        """
        from src.utils.config import get_config
        self.config = config if config is not None else get_config()

    def create_callbacks(self):
        """
        Create training callbacks.

        Returns:
            List of callbacks
        """
        from pytorch_lightning.callbacks import ModelCheckpoint, EarlyStopping

        callbacks = []

        # Model checkpoint callback
        checkpoint_callback = ModelCheckpoint(
            dirpath=self.config.get('paths.checkpoints', './checkpoints'),
            filename='isl_model_{epoch:02d}_{val_loss:.3f}_{val_acc:.3f}',
            monitor='val_loss',
            mode='min',
            save_top_k=3,
            save_last=True,
            verbose=True
        )
        callbacks.append(checkpoint_callback)

        # Early stopping callback
        early_stopping = EarlyStopping(
            monitor='val_loss',
            mode='min',
            patience=10,
            verbose=True
        )
        callbacks.append(early_stopping)

        return callbacks

    def create_logger(self):
        """
        Create TensorBoard logger.

        Returns:
            Logger instance
        """
        from pytorch_lightning.loggers import TensorBoardLogger

        logger = TensorBoardLogger(
            save_dir=self.config.get('paths.logs', './logs'),
            name='isl_training'
        )

        return logger

    def train(
        self,
        model: ISLLightningModule,
        train_loader,
        val_loader,
        test_loader=None
    ):
        """
        Train model.

        Args:
            model: Lightning module
            train_loader: Training data loader
            val_loader: Validation data loader
            test_loader: Test data loader (optional)

        Returns:
            Trainer instance
        """
        # Create callbacks and logger
        callbacks = self.create_callbacks()
        logger = self.create_logger()

        # Determine accelerator
        device = self.config.get('training.device', 'cpu')
        accelerator = 'gpu' if device == 'cuda' else 'cpu'

        # Create trainer
        trainer = pl.Trainer(
            max_epochs=self.config.get('training.epochs', 50),
            accelerator=accelerator,
            devices=1,
            callbacks=callbacks,
            logger=logger,
            gradient_clip_val=self.config.get('training.gradient_clip_val', 1.0),
            log_every_n_steps=10,
            enable_progress_bar=True,
            enable_model_summary=True
        )

        # Train
        print("\n" + "="*60)
        print("TRAINING MODEL")
        print("="*60)
        trainer.fit(model, train_loader, val_loader)

        # Test if test loader provided
        if test_loader is not None:
            print("\n" + "="*60)
            print("TESTING MODEL")
            print("="*60)
            trainer.test(model, test_loader)

        return trainer


if __name__ == "__main__":
    # Test Lightning module
    print("Testing ISL Lightning Module...")

    model = ISLLightningModule(
        input_dim=300,
        hidden_dim=256,
        num_layers=2,
        num_classes=100,
        dropout=0.3,
        learning_rate=0.001
    )

    # Test forward pass
    batch_size = 4
    seq_len = 30
    input_dim = 300

    x = torch.randn(batch_size, seq_len, input_dim)
    labels = torch.randint(0, 100, (batch_size,))

    output = model(x)
    print(f"Input shape: {x.shape}")
    print(f"Output shape: {output.shape}")

    # Test training step
    batch = (x, labels)
    loss = model.training_step(batch, 0)
    print(f"Loss: {loss.item():.4f}")

    print("\nLightning module test passed!")
