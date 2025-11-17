"""
Model architecture for ISL recognition.

Implements LSTM-GRU hybrid with multi-head attention mechanism.
"""

import torch
import torch.nn as nn
from typing import Optional


class ISLRecognitionModel(nn.Module):
    """
    Hybrid LSTM-GRU model with attention for ISL recognition.

    Architecture:
        Input -> BatchNorm -> LSTM (bidirectional) -> GRU (bidirectional) ->
        Attention -> Global Average Pooling -> FC layers -> Output
    """

    def __init__(
        self,
        input_dim: int = 300,
        hidden_dim: int = 256,
        num_layers: int = 2,
        num_classes: int = 100,
        dropout: float = 0.3,
        bidirectional: bool = True,
        attention_heads: int = 8
    ):
        """
        Initialize ISL recognition model.

        Args:
            input_dim: Input feature dimension (default: 300)
            hidden_dim: Hidden dimension for LSTM/GRU
            num_layers: Number of LSTM layers
            num_classes: Number of output classes
            dropout: Dropout rate
            bidirectional: Whether to use bidirectional LSTM/GRU
            attention_heads: Number of attention heads
        """
        super(ISLRecognitionModel, self).__init__()

        self.input_dim = input_dim
        self.hidden_dim = hidden_dim
        self.num_layers = num_layers
        self.num_classes = num_classes
        self.dropout = dropout
        self.bidirectional = bidirectional
        self.attention_heads = attention_heads

        # Calculate dimensions
        self.direction_factor = 2 if bidirectional else 1
        self.lstm_output_dim = hidden_dim * self.direction_factor
        self.gru_output_dim = hidden_dim * self.direction_factor

        # Input batch normalization
        self.batch_norm = nn.BatchNorm1d(input_dim)

        # LSTM layers
        self.lstm = nn.LSTM(
            input_size=input_dim,
            hidden_size=hidden_dim,
            num_layers=num_layers,
            batch_first=True,
            dropout=dropout if num_layers > 1 else 0,
            bidirectional=bidirectional
        )

        # GRU layer
        self.gru = nn.GRU(
            input_size=self.lstm_output_dim,
            hidden_size=hidden_dim,
            num_layers=1,
            batch_first=True,
            bidirectional=bidirectional
        )

        # Multi-head attention
        self.attention = nn.MultiheadAttention(
            embed_dim=self.gru_output_dim,
            num_heads=attention_heads,
            dropout=dropout,
            batch_first=True
        )

        # Fully connected layers
        self.fc1 = nn.Linear(self.gru_output_dim, 512)
        self.fc2 = nn.Linear(512, 256)
        self.fc3 = nn.Linear(256, num_classes)

        # Activation and regularization
        self.relu = nn.ReLU()
        self.dropout_layer = nn.Dropout(dropout)

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        """
        Forward pass.

        Args:
            x: Input tensor of shape (batch_size, seq_len, input_dim)

        Returns:
            Output logits of shape (batch_size, num_classes)
        """
        batch_size, seq_len, input_dim = x.shape

        # Batch normalization (apply to each time step)
        # Reshape to (batch_size * seq_len, input_dim)
        x_reshaped = x.reshape(-1, input_dim)
        x_normed = self.batch_norm(x_reshaped)
        x_normed = x_normed.reshape(batch_size, seq_len, input_dim)

        # LSTM
        lstm_out, _ = self.lstm(x_normed)
        # lstm_out: (batch_size, seq_len, lstm_output_dim)

        # GRU
        gru_out, _ = self.gru(lstm_out)
        # gru_out: (batch_size, seq_len, gru_output_dim)

        # Multi-head attention
        attn_out, _ = self.attention(gru_out, gru_out, gru_out)
        # attn_out: (batch_size, seq_len, gru_output_dim)

        # Global average pooling over time dimension
        pooled = torch.mean(attn_out, dim=1)
        # pooled: (batch_size, gru_output_dim)

        # Fully connected layers
        x = self.fc1(pooled)
        x = self.relu(x)
        x = self.dropout_layer(x)

        x = self.fc2(x)
        x = self.relu(x)
        x = self.dropout_layer(x)

        x = self.fc3(x)
        # x: (batch_size, num_classes)

        return x


class SimpleLSTMModel(nn.Module):
    """
    Simpler LSTM-based model without attention (for comparison/debugging).

    Architecture:
        Input -> LSTM (bidirectional) -> Last frame -> FC layers -> Output
    """

    def __init__(
        self,
        input_dim: int = 300,
        hidden_dim: int = 256,
        num_layers: int = 2,
        num_classes: int = 100,
        dropout: float = 0.3,
        bidirectional: bool = True
    ):
        """
        Initialize simple LSTM model.

        Args:
            input_dim: Input feature dimension
            hidden_dim: Hidden dimension for LSTM
            num_layers: Number of LSTM layers
            num_classes: Number of output classes
            dropout: Dropout rate
            bidirectional: Whether to use bidirectional LSTM
        """
        super(SimpleLSTMModel, self).__init__()

        self.input_dim = input_dim
        self.hidden_dim = hidden_dim
        self.num_layers = num_layers
        self.num_classes = num_classes
        self.dropout = dropout
        self.bidirectional = bidirectional

        # Calculate dimensions
        self.direction_factor = 2 if bidirectional else 1
        self.lstm_output_dim = hidden_dim * self.direction_factor

        # LSTM layers
        self.lstm = nn.LSTM(
            input_size=input_dim,
            hidden_size=hidden_dim,
            num_layers=num_layers,
            batch_first=True,
            dropout=dropout if num_layers > 1 else 0,
            bidirectional=bidirectional
        )

        # Fully connected layers
        self.fc1 = nn.Linear(self.lstm_output_dim, 256)
        self.fc2 = nn.Linear(256, num_classes)

        # Activation and regularization
        self.relu = nn.ReLU()
        self.dropout_layer = nn.Dropout(dropout)

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        """
        Forward pass.

        Args:
            x: Input tensor of shape (batch_size, seq_len, input_dim)

        Returns:
            Output logits of shape (batch_size, num_classes)
        """
        # LSTM
        lstm_out, _ = self.lstm(x)
        # lstm_out: (batch_size, seq_len, lstm_output_dim)

        # Take last time step
        last_output = lstm_out[:, -1, :]
        # last_output: (batch_size, lstm_output_dim)

        # Fully connected layers
        x = self.fc1(last_output)
        x = self.relu(x)
        x = self.dropout_layer(x)

        x = self.fc2(x)
        # x: (batch_size, num_classes)

        return x


def count_parameters(model: nn.Module) -> int:
    """
    Count trainable parameters in model.

    Args:
        model: PyTorch model

    Returns:
        Number of trainable parameters
    """
    return sum(p.numel() for p in model.parameters() if p.requires_grad)


def print_model_summary(model: nn.Module) -> None:
    """
    Print model summary.

    Args:
        model: PyTorch model
    """
    print("\n" + "="*60)
    print("MODEL SUMMARY")
    print("="*60)
    print(model)
    print("="*60)
    print(f"Total trainable parameters: {count_parameters(model):,}")
    print("="*60 + "\n")


if __name__ == "__main__":
    # Test model
    print("Testing ISL Recognition Model...")

    # Create model
    model = ISLRecognitionModel(
        input_dim=300,
        hidden_dim=256,
        num_layers=2,
        num_classes=100,
        dropout=0.3,
        bidirectional=True,
        attention_heads=8
    )

    print_model_summary(model)

    # Test forward pass
    batch_size = 4
    seq_len = 30
    input_dim = 300

    x = torch.randn(batch_size, seq_len, input_dim)
    output = model(x)

    print(f"Input shape: {x.shape}")
    print(f"Output shape: {output.shape}")
    print(f"Expected output shape: ({batch_size}, 100)")

    assert output.shape == (batch_size, 100), "Output shape mismatch!"
    print("\nModel test passed!")

    # Test simple model
    print("\n" + "="*60)
    print("Testing Simple LSTM Model...")
    simple_model = SimpleLSTMModel(
        input_dim=300,
        hidden_dim=256,
        num_layers=2,
        num_classes=100,
        dropout=0.3,
        bidirectional=True
    )

    print_model_summary(simple_model)

    output_simple = simple_model(x)
    print(f"Input shape: {x.shape}")
    print(f"Output shape: {output_simple.shape}")

    assert output_simple.shape == (batch_size, 100), "Output shape mismatch!"
    print("\nSimple model test passed!")
