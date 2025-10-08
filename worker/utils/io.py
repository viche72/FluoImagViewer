from __future__ import annotations

from pathlib import Path
from typing import Iterable

import numpy as np
from skimage import img_as_uint, io


def save_masks(masks: Iterable[np.ndarray], output_dir: Path) -> None:
    output_dir.mkdir(parents=True, exist_ok=True)
    for idx, mask in enumerate(masks, start=1):
        # Save as TIFF with proper scaling
        mask_uint16 = img_as_uint(mask.astype(float))
        io.imsave(output_dir / f'mask_{idx:03d}.tif', mask_uint16)
        
        # Also save as PNG with better visibility
        mask_uint8 = (mask.astype(float) * 255).astype(np.uint8)
        io.imsave(output_dir / f'mask_{idx:03d}.png', mask_uint8)


def save_overlay(image: np.ndarray, mask: np.ndarray, output_path: Path) -> None:
    overlay = np.dstack([image, mask.astype(float), np.zeros_like(image)])
    io.imsave(output_path, img_as_uint(overlay / np.max(overlay)))
