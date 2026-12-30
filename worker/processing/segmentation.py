from __future__ import annotations

from dataclasses import dataclass
from pathlib import Path
from typing import List, Tuple

import numpy as np
from scipy.ndimage import distance_transform_edt
from skimage import filters, io, measure, morphology, segmentation, util


SMOOTHING_SIGMA = 1.0
MIN_OBJECT_PIXELS = 30
MIN_PEAK_HEIGHT = 1.0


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
    """Separate bright cells from background, then split touching cells.

    Labels are 0 for background and 1..N for cells.
    """
    smoothed = filters.gaussian(image.astype(np.float32), sigma=SMOOTHING_SIGMA)
    if np.ptp(smoothed) < 1e-6:
        # A blank frame has no foreground, and Otsu is undefined for it.
        empty = np.zeros(image.shape, dtype=np.int32)
        return SegmentationResult(
            mask=empty.astype(np.uint8), distance=empty.astype(float), labeled=empty
        )

    foreground = smoothed > filters.threshold_otsu(smoothed)
    regions = measure.label(foreground)
    sizes = np.bincount(regions.ravel())
    keep = sizes >= MIN_OBJECT_PIXELS
    keep[0] = False
    foreground = keep[regions]

    distance = distance_transform_edt(foreground)
    # One marker per cell centre; small bumps in the distance map are ignored so
    # that a single cell is not split into fragments.
    markers = measure.label(morphology.h_maxima(distance, MIN_PEAK_HEIGHT))
    labeled = segmentation.watershed(-distance, markers, mask=foreground)
    return SegmentationResult(
        mask=foreground.astype(np.uint8), distance=distance, labeled=labeled
    )


def process_stack(images: List[np.ndarray]) -> Tuple[List[SegmentationResult], np.ndarray]:
    results: List[SegmentationResult] = []
    stacked = np.stack(images, axis=0)
    for image in images:
        results.append(segment_image(image))
    return results, stacked
