"""Optional offline source for the four raster textures in app/src/art."""

import argparse
from math import cos, pi, sin
from pathlib import Path
import random

import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy.ndimage import gaussian_filter, map_coordinates


def firmament(source):
    """Denoise the stratified ray samples without losing silver linings."""
    with Image.open(source) as sky:
        median = sky.filter(ImageFilter.MedianFilter(3))
        smooth = Image.blend(sky, median, 0.68).filter(ImageFilter.GaussianBlur(0.38))
        return smooth.filter(ImageFilter.UnsharpMask(radius=4, percent=60, threshold=4))


def weather():
    """Pack three seamless, independently advected turbulence fields in RGB."""
    rng = np.random.RandomState(826)
    size = 768
    y, x = np.mgrid[:size, :size] / float(size)

    def noise(frequency, u, v):
        points = rng.randn(frequency, frequency)
        return map_coordinates(points, [v * frequency, u * frequency], mode="grid-wrap")

    def fractal(freq, falloff=0.56, u=x, v=y):
        return sum(noise(freq * 2**i, u, v) * falloff**i for i in range(8))

    a, b = fractal(4), fractal(6)
    warped = fractal(8, 0.59, x + 0.018 * b, y - 0.018 * a)
    rgb = np.stack([a * 33 + 126, b * 35 + 126, warped * 36 + 127], axis=-1)
    return Image.fromarray(np.clip(rgb, 0, 255).astype(np.uint8))


def foil():
    """Greyscale grain shared by the wordmark and the primary action."""
    rng = np.random.default_rng(4709)
    grain = rng.normal(size=(216, 1280))

    def layer(size):
        noise = gaussian_filter(rng.normal(size=grain.shape), size)
        return noise / noise.std()

    # Keep the speckles on the same random stream as the original foil study.
    rng.normal(size=grain.shape)
    flecks = np.maximum(layer(0.7) * 0.7 + grain * 0.3 + layer(25) * 0.19 - 1.32, 0)
    value = 201 + grain * 9 + layer(2) * 7 + layer(21) * 14 - flecks * 88
    return Image.fromarray(np.clip(value, 0, 255).astype(np.uint8))


def trees():
    """Draw the oak and pine as an alpha atlas. Fields.js lights both in 3D."""
    rng = random.Random(4044)
    uniform = rng.uniform
    size = 1152
    atlas = Image.new("RGBA", (2 * size, size))
    oak = Image.new("RGBA", (size + 180, size))
    draw = ImageDraw.Draw(oak)

    def tint(brightness):
        value = int(min(245, max(5, brightness)))
        return value, value, value, 255

    def branch(x, y, length, angle, width, level):
        for k in range(4):
            angle += uniform(-0.26, 0.27)
            dx = cos(angle) * length / 4
            dy = sin(angle) * length / 4
            draw.line(
                [(x, y), (x + dx, y + dy)], tint(uniform(24, 58)),
                max(1, int(width * (1 - k * 0.085))),
            )
            x, y = x + dx, y + dy
            if level <= 1 and rng.random() > 0.18:
                for _ in range(53):
                    a, r = uniform(0, 6.28), uniform(1, 47)
                    u, v = x + cos(a) * r * 1.13, y + sin(a) * r * 0.77
                    d = uniform(1.35, 6)
                    value = 70 + 60 * max(0, (x - 560) / 530) + uniform(-32, 57)
                    draw.ellipse((u - d, v - d * 0.77, u + d, v + d * 0.77), fill=tint(value))
        if not level:
            return
        branch(x, y, length * uniform(0.59, 0.79), angle + uniform(-0.23, 0.32), width * 0.61, level - 1)
        branch(x, y, length * uniform(0.49, 0.71), angle + uniform(0.36, 0.86), width * 0.5, level - 1)
        if level > 1 or rng.random() < 0.56:
            branch(x, y, length * uniform(0.48, 0.76), angle - uniform(0.4, 0.88), width * 0.51, level - 1)

    draw.polygon([(556, 1152), (564, 807), (596, 772), (590, 1125), (604, 1152)], fill=tint(35))
    for _ in range(11):
        branch(576, uniform(758, 913), uniform(148, 213), -1.57 + uniform(-1, 1), uniform(18, 35), 5)
    atlas.paste(oak.crop(oak.getbbox()).resize((size - 20, size - 12)), (10, 12))

    pine = Image.new("RGBA", (size, size))
    draw = ImageDraw.Draw(pine)
    draw.line([(0.5 * size, size), (0.49 * size, 91)], tint(39), 22)
    for i in range(328):
        t = uniform(0.075, 0.87)
        x, y = (0.49 + t * 0.01) * size, t * size
        length = (1 if i % 2 else -1) * t**0.85 * uniform(108, 521)
        for j in range(12):
            u = x + length * j / 12
            v = y + t * 69 * sin(j * 0.24) + uniform(-24, 24)
            value = uniform(38, 89) + (10 if i % 2 else 0)
            draw.line([(x, y), (u, v)], tint(value), 5)
            for _ in range(16):
                a, r, width = uniform(0, 2 * pi), uniform(2, 22), uniform(2, 10)
                sx, sy = u + cos(a) * r * 2, v + sin(a) * r * 0.85
                tip = sx + uniform(-9, 9), sy + uniform(-30, 2)
                draw.line([(sx, sy), tip], tint(value + uniform(-20, 40)), int(width))
    atlas.paste(pine, (size, 0))
    return atlas.resize((1280, 640), Image.Resampling.LANCZOS)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--sky", type=Path, help="Also process the PPM rendered by clouds.cpp")
    parser.add_argument("--output", type=Path, default=Path(__file__).resolve().parents[2] / "app/src/art")
    args = parser.parse_args()
    args.output.mkdir(parents=True, exist_ok=True)
    if args.sky:
        firmament(args.sky).save(args.output / "firmament.webp", quality=93, method=6)
    weather().save(args.output / "weather.png", optimize=True)
    trees().save(args.output / "trees.webp", quality=85, method=6)
    foil().save(args.output / "foil.webp", quality=86)
