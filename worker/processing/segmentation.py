from __future__ import annotations

from dataclasses import dataclass
from pathlib import Path
from typing import List, Tuple

import cv2
import numpy as np
from scipy.ndimage import distance_transform_edt
from skimage import exposure, filters, io, morphology, segmentation, util


@dataclass
class SegmentationResult:
    mask: np.ndarray
    distance: np.ndarray
    labeled: np.ndarray


def load_stack(input_dir: Path) -> List[np.ndarray]:
    images: List[np.ndarray] = []
    for path in sorted(input_dir.glob('*')):
        if path.suffix.lower() not in {'.tif', '.tiff', '.jpg', '.jpeg', '.png'}:
            continue
        image = io.imread(path.as_posix())
        if image.ndim == 3 and image.shape[-1] > 1:
            # convert to grayscale using mean to simplify segmentation
            image = image.mean(axis=-1)
        # Ensure proper normalization to [0,1] range
        image = util.img_as_float(image)
        if image.max() > 1.0:
            image = image / image.max()
        images.append(image)
    if not images:
        raise FileNotFoundError('No supported images in input directory.')
    return images


def segment_image(image: np.ndarray) -> SegmentationResult:
    blurred = cv2.GaussianBlur(image.astype(np.float32), (5, 5), 0)
    equalized = exposure.equalize_adapthist(blurred)
    gradient = filters.sobel(equalized)
    markers = morphology.label(equalized > equalized.mean())
    labeled = segmentation.watershed(gradient, markers)
    distance = distance_transform_edt(labeled > 0)
    mask = labeled > 0
    return SegmentationResult(mask=mask.astype(np.uint8), distance=distance, labeled=labeled)


def process_stack(images: List[np.ndarray]) -> Tuple[List[SegmentationResult], np.ndarray]:
    results: List[SegmentationResult] = []
    stacked = np.stack(images, axis=0)
    for image in images:
        results.append(segment_image(image))
    return results, stacked
