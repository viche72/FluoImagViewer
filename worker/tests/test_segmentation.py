import unittest

import numpy as np

from worker.processing.segmentation import segment_image


def cells(centres, radius=14, size=160, noise=0.04):
    y, x = np.mgrid[:size, :size]
    truth = np.zeros((size, size), dtype=bool)
    for cy, cx in centres:
        truth |= (y - cy) ** 2 + (x - cx) ** 2 <= radius ** 2
    rng = np.random.default_rng(0)
    image = np.clip(0.1 + 0.6 * truth + rng.normal(0, noise, truth.shape), 0, 1)
    return image, truth


class SegmentImageTest(unittest.TestCase):
    def test_mask_matches_cells_and_excludes_background(self):
        image, truth = cells([(40, 40), (110, 110)])
        result = segment_image(image)
        mask = result.mask.astype(bool)
        dice = 2 * (mask & truth).sum() / (mask.sum() + truth.sum())
        self.assertGreater(dice, 0.95)
        self.assertEqual(result.labeled.max(), 2)
        self.assertTrue((result.distance[~mask] == 0).all())

    def test_touching_cells_are_split(self):
        image, _ = cells([(80, 66), (80, 90)])
        self.assertEqual(segment_image(image).labeled.max(), 2)

    def test_blank_image_has_no_cells(self):
        result = segment_image(np.full((64, 64), 0.3))
        self.assertEqual(result.mask.sum(), 0)
        self.assertEqual(result.labeled.max(), 0)


if __name__ == '__main__':
    unittest.main()
