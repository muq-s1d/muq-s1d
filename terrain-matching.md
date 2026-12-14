# Terrain matching

Working out a position from the shape of the ground alone. Take a small patch of measured heights, compare it with a stored elevation map, and find where it fits.

This page covers the method and the results. The code is private.

## How it works

1. **Encode.** A two-branch network turns a patch of 100 × 100 heights into a feature map. One branch is convolutional and reads local detail, the other is a Swin Transformer and reads the wider shape.
2. **Train.** The network rebuilds its input (an autoencoder) while a contrastive loss pulls a patch and its disturbed copy together.
3. **Match.** The measured patch is compared with every position in a search window of 10,201 candidates. A match counts as correct within 3 grid cells.

Every test adds 10 m of sensor noise and up to 10° of rotation. The test area is kept out of training.

## Results

The second version, on 150 independent locations:

| ground | correct matches |
|---|---|
| flattest third | 6.2% |
| middle third | 31.5% |
| most rugged third | 58.3% |
| **all** | **32.0%** |

The third version set out to fix flat ground, with a pass mark of 18% written down before the test. **It scored 2.1% and missed.**

To find out why, I ran a plain correlation matcher on the same flat ground:

| matcher | correct matches |
|---|---|
| plain correlation on raw heights | 100.0% |
| plain correlation on exactly what the network sees | 97.9% |
| the trained network | 2.1% |

The position survives every step before the network and is lost inside it. The network averaged its feature map into a single vector, and that average barely changes when the patch moves by one cell. It could not tell neighbouring positions apart.

## Where it stands

The averaging step is gone and the feature map is now compared whole. Short training runs have not yet beaten an untrained network (320 correct out of 1,080, against 317), so finding out why is the next step.

An earlier measurement of the second version gave 52%. It turned out to reuse the same 25 locations, so I measured again on 150 separate ones and kept the lower number.

Built with PyTorch. The architecture follows Jiang et al., *Drones* 2026, 10(5), 339 ([doi:10.3390/drones10050339](https://doi.org/10.3390/drones10050339)).
