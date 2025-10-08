from __future__ import annotations

from dataclasses import dataclass
from pathlib import Path
from typing import List

import numpy as np
import pandas as pd
from skimage import filters, measure, morphology

from .segmentation import SegmentationResult


@dataclass
class ChannelMetrics:
    name: str
    mean_intensity: float
    max_intensity: float


@dataclass
class DendriteMetrics:
    total_length_um: float
    branch_count: int
    mean_thickness_um: float


@dataclass
class MetricSummary:
    channels: List[ChannelMetrics]
    dendrite: DendriteMetrics


PIXEL_SIZE_UM = 0.2


def compute_channel_metrics(stack: np.ndarray) -> List[ChannelMetrics]:
    metrics: List[ChannelMetrics] = []
    if stack.ndim == 4:
        channel_axis = stack.shape[-1]
        for idx in range(channel_axis):
            channel = stack[..., idx]
            metrics.append(
                ChannelMetrics(
                    name=f'Channel {idx + 1}',
                    mean_intensity=float(np.mean(channel)),
                    max_intensity=float(np.max(channel))
                )
            )
    else:
        metrics.append(
            ChannelMetrics(
                name='Channel 1',
                mean_intensity=float(np.mean(stack)),
                max_intensity=float(np.max(stack))
            )
        )
    return metrics


def compute_dendrite_metrics(results: List[SegmentationResult], stack: np.ndarray) -> DendriteMetrics:
    frangi_stack = filters.frangi(stack.mean(axis=0))
    skeleton = morphology.skeletonize(frangi_stack > np.percentile(frangi_stack, 75))
    labeled = measure.label(skeleton)
    props = measure.regionprops(labeled)
    lengths = [prop.perimeter for prop in props]
    branch_count = len(props)
    total_length = float(np.sum(lengths) * PIXEL_SIZE_UM)
    thickness = [np.mean(result.distance[result.mask > 0]) for result in results if result.mask.any()]
    mean_thickness = float(np.mean(thickness) * PIXEL_SIZE_UM) if thickness else 0.0
    return DendriteMetrics(
        total_length_um=total_length,
        branch_count=branch_count,
        mean_thickness_um=mean_thickness
    )


def export_metrics_csv(metrics: MetricSummary, output_path: Path) -> None:
    rows = [
        {
            'metric': 'total_length_um',
            'value': metrics.dendrite.total_length_um
        },
        {
            'metric': 'branch_count',
            'value': metrics.dendrite.branch_count
        },
        {
            'metric': 'mean_thickness_um',
            'value': metrics.dendrite.mean_thickness_um
        }
    ]
    for channel in metrics.channels:
        rows.append({'metric': f'{channel.name}_mean', 'value': channel.mean_intensity})
        rows.append({'metric': f'{channel.name}_max', 'value': channel.max_intensity})
    frame = pd.DataFrame(rows)
    frame.to_csv(output_path, index=False)
