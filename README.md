# ISL Translation System

A production-ready real-time Indian Sign Language (ISL) translation system that achieves 25-30 FPS live translation on GPU.

## Overview

This system provides:
- Real-time ISL word-by-word and sentence-level translation
- LSTM-GRU hybrid neural network with attention mechanism
- MediaPipe-based landmark extraction (300-dimensional features)
- Optimized for NVIDIA RTX 5000 Ada (32GB VRAM) with CUDA 12.9
- Training on CISLR dataset (7,050 videos, ~4,765 unique ISL words)

## Performance Targets

- **Training**: 1-2 hours (50 epochs, batch size 8)
- **Inference**: 40-75ms latency end-to-end
- **Real-time**: 25-30 FPS live translation
- **Accuracy**: 85%+ on word recognition
- **Memory**: 15-20GB GPU usage

## System Architecture

### Phase 1: Data Pipeline
- Downloads CISLR dataset from Hugging Face
- Extracts 300-dimensional landmark vectors (168 hand + 132 pose)
- Caches landmarks for fast training iterations

### Phase 2: Model Training
- LSTM (2 layers, bidirectional) → GRU (1 layer) → Attention → FC layers
- 50 epochs with PyTorch Lightning
- Cross-entropy loss with label smoothing

### Phase 3: Real-Time System
- Non-blocking frame capture (threading)
- Streaming landmark extraction (circular buffer)
- Real-time inference (40-75ms latency)
- Word boundary detection (repetition-based)
- Sentence construction with ISL grammar

## Installation

### Prerequisites

- Python 3.12+
- NVIDIA GPU with CUDA 12.9 (recommended: RTX 5000 Ada or similar)
- Webcam for real-time translation

### Install Dependencies

```bash
# Install PyTorch with CUDA support
pip install torch==2.3.1 torchvision==0.18.1 torchaudio==2.3.1 --index-url https://download.pytorch.org/whl/cu121

# Install other requirements
pip install -r requirements.txt
```

## Quick Start

### 1. Download Dataset

```bash
python scripts/02_download_dataset.py
```

Downloads the CISLR dataset from Hugging Face and creates data manifests.

### 2. Preprocess Data

```bash
python scripts/03_preprocess_data.py
```

Extracts landmarks from videos using MediaPipe and caches them to disk.

### 3. Train Model

```bash
python scripts/04_train_model.py
```

Trains the LSTM-GRU model with attention mechanism. Monitor training with TensorBoard:

```bash
tensorboard --logdir logs/isl_training
```

### 4. Run Real-Time Translation

```bash
python scripts/06_run_realtime.py
```

Starts real-time translation from webcam feed.

**Controls:**
- `q`: Quit
- `c`: Clear sentence
- `s`: Toggle landmark visualization

## Project Structure

```
SignScribe/
├── src/
│   ├── utils/
│   │   ├── config.py              # Configuration management
│   │   └── metrics.py             # Custom metrics (optional)
│   ├── landmark_extraction.py     # MediaPipe landmark extraction
│   ├── data_pipeline.py           # Dataset loading and PyTorch datasets
│   ├── model_architecture.py      # LSTM-GRU hybrid model
│   ├── training.py                # PyTorch Lightning training
│   └── streaming/
│       ├── video_capture.py       # Non-blocking video capture
│       ├── landmark_streamer.py   # Real-time landmark extraction
│       ├── word_detector.py       # Word boundary detection
│       ├── inference_engine.py    # Real-time inference
│       └── sentence_builder.py    # Sentence construction
├── scripts/
│   ├── 02_download_dataset.py     # Download CISLR dataset
│   ├── 03_preprocess_data.py      # Extract and cache landmarks
│   ├── 04_train_model.py          # Train model
│   └── 06_run_realtime.py         # Real-time translation
├── configs/
│   └── default.yaml               # Default configuration
├── data/                          # Dataset and processed data
├── checkpoints/                   # Model checkpoints
├── logs/                          # Training logs
├── requirements.txt               # Python dependencies
└── README.md
```

## Configuration

Edit `configs/default.yaml` to customize:

### Data Settings
- `dataset_name`: Hugging Face dataset name
- `sequence_length`: Number of frames per sequence (default: 30)
- `train_split`, `val_split`, `test_split`: Data split ratios

### Model Settings
- `hidden_dim`: Hidden dimension for LSTM/GRU (default: 256)
- `num_layers`: Number of LSTM layers (default: 2)
- `dropout`: Dropout rate (default: 0.3)
- `attention_heads`: Number of attention heads (default: 8)

### Training Settings
- `batch_size`: Batch size (default: 8)
- `learning_rate`: Learning rate (default: 0.001)
- `epochs`: Number of epochs (default: 50)
- `device`: Device to use ('cuda' or 'cpu', auto-detected)

### Inference Settings
- `confidence_threshold`: Minimum confidence for word detection (default: 0.6)
- `min_repetitions`: Minimum consecutive frames for word (default: 6)
- `smoothing_window`: Prediction smoothing window (default: 5)

### Streaming Settings
- `camera_id`: Camera index (default: 0)
- `fps_target`: Target FPS for capture (default: 30)

## Model Architecture

### Input Layer
- Shape: (batch_size, 30, 300)
- Batch normalization

### LSTM Layer
- 2 layers, bidirectional
- Hidden dimension: 256
- Dropout: 0.3

### GRU Layer
- 1 layer, bidirectional
- Hidden dimension: 256

### Multi-Head Attention
- 8 attention heads
- Embed dimension: 512

### Fully Connected Layers
- 512 → ReLU → Dropout → 256 → ReLU → Dropout → num_classes
- Cross-entropy loss with label smoothing (0.1)

### Total Parameters
~5-10M trainable parameters (depending on number of classes)

## Feature Extraction

### Hand Landmarks (168 dimensions)
- 21 landmarks per hand × 2 hands × 4 coordinates (x, y, z, visibility)

### Pose Landmarks (132 dimensions)
- 33 body landmarks × 4 coordinates (x, y, z, visibility)

### Total: 300-dimensional feature vector per frame

## Real-Time Pipeline

1. **Video Capture** (non-blocking)
   - Background thread continuously reads frames
   - Queue with buffer size 2 to avoid stale frames

2. **Landmark Extraction**
   - MediaPipe hands (2 hands max)
   - MediaPipe pose (model complexity 1)
   - Circular buffer (30 frames)

3. **Inference**
   - Forward pass with torch.no_grad()
   - Prediction smoothing (5-frame window)
   - Majority voting

4. **Word Detection**
   - 6+ consecutive frames with same label
   - Confidence threshold: 0.6
   - 1-second cooldown between detections

5. **Sentence Building**
   - Word buffer (max 50 words)
   - ISL grammar support (SOV ordering)
   - Average confidence tracking

## Performance Optimization

### For Faster Training
- Increase `batch_size` (if GPU memory allows)
- Reduce `sequence_length` to 20 frames
- Use mixed precision training (FP16)

### For Faster Inference
- Reduce `sequence_length` to 20 frames
- Disable landmark visualization (`s` key)
- Export model to ONNX for CPU inference
- Use TensorRT for GPU optimization

### For Better Accuracy
- Increase `epochs` to 100+
- Add more data augmentation
- Fine-tune learning rate schedule
- Increase `hidden_dim` to 512

## Troubleshooting

### CUDA Out of Memory
- Reduce `batch_size` in config
- Reduce `sequence_length` to 20
- Clear GPU cache: `torch.cuda.empty_cache()`

### Low Real-Time FPS
- Reduce `sequence_length` to 20
- Disable landmark visualization
- Check GPU utilization: `nvidia-smi`

### Poor Accuracy
- Train for more epochs
- Check data quality and preprocessing
- Increase model capacity
- Add data augmentation

### MediaPipe Detection Issues
- Ensure good lighting
- Position hands and body clearly in frame
- Adjust `min_detection_confidence` in config

## Dataset

### CISLR (Continuous Indian Sign Language Recognition)
- Source: Hugging Face (Exploration-Lab/CISLR)
- Videos: 7,050
- Unique words: ~4,765
- Language: Indian Sign Language (ISL)

## Citation

If you use this system in your research, please cite:

```bibtex
@software{isl_translation_system,
  title = {Real-Time Indian Sign Language Translation System},
  author = {Your Name},
  year = {2025},
  url = {https://github.com/yourusername/isl-translator}
}
```

## License

This project is licensed under the MIT License.

## Acknowledgments

- CISLR dataset from Exploration Lab
- MediaPipe by Google
- PyTorch and PyTorch Lightning teams

## Contributing

Contributions are welcome! Please:
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## Future Enhancements

- [ ] Sentence-level grammar correction with NLP models
- [ ] Support for continuous sign language (not just word-level)
- [ ] Multi-language support (ASL, BSL, etc.)
- [ ] Mobile deployment with TensorFlow Lite
- [ ] Web-based interface with ONNX.js
- [ ] Gesture recognition for non-manual markers
- [ ] Real-time translation to speech (TTS)
- [ ] Fine-tuning with transfer learning

## Contact

For questions or issues, please open an issue on GitHub.

---

Built with PyTorch, MediaPipe, and PyTorch Lightning
