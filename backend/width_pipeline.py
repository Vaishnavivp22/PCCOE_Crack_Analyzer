import numpy as np
import cv2
from skimage.morphology import skeletonize
import math

DISTANCE_MM = 300           # 30 cm fixed distance
HORIZONTAL_FOV = 70         # Assumed smartphone main camera

REAL_WIDTH_MM = 2 * DISTANCE_MM * math.tan(math.radians(HORIZONTAL_FOV / 2))

def extract_points(result):
    predictions = result[0]["predictions"]["predictions"]
    if len(predictions) == 0:
        return None

    # Filter by confidence threshold
    confident = [p for p in predictions if p["confidence"] >= 0.60]
    if len(confident) == 0:
        return None

    points = confident[0]["points"]
    polygon = [(int(p["x"]), int(p["y"])) for p in points]
    return polygon

def polygon_to_mask(image_width, image_height, polygon):
    mask = np.zeros((image_height, image_width), dtype=np.uint8)
    pts = np.array(polygon, dtype=np.int32)
    cv2.fillPoly(mask, [pts], 255)
    return mask

def get_skeleton(mask):
    mask_bool = mask > 0
    skeleton = skeletonize(mask_bool).astype(np.uint8) * 255
    return skeleton

def measure_width(mask, skeleton):
    ys, xs = np.where(skeleton == 255)
    widths = []

    for x, y in zip(xs, ys):
        left = x
        right = x

        while left > 0 and mask[y, left] > 0:
            left -= 1

        while right < mask.shape[1] - 1 and mask[y, right] > 0:
            right += 1

        widths.append(right - left)

    if len(widths) == 0:
        return 0, 0, 0

    return float(np.mean(widths)), float(np.min(widths)), float(np.max(widths))

def compute_crack_width(result):

    polygon = extract_points(result)
    if polygon is None:
        return {"error": "No crack detected"}

    image_width = result[0]["predictions"]["image"]["width"]
    image_height = result[0]["predictions"]["image"]["height"]

    # 🔥 Calculate mm per pixel dynamically
    mm_per_pixel = REAL_WIDTH_MM / image_width

    mask = polygon_to_mask(image_width, image_height, polygon)
    skeleton = get_skeleton(mask)

    avg_w, min_w, max_w = measure_width(mask, skeleton)

    # Convert to mm
    avg_w_mm = avg_w * mm_per_pixel
    min_w_mm = min_w * mm_per_pixel
    max_w_mm = max_w * mm_per_pixel

    return {
        "avg_width_px": round(avg_w, 2),
        "min_width_px": round(min_w, 2),
        "max_width_px": round(max_w, 2),
        "avg_width_mm": round(avg_w_mm, 2),
        "min_width_mm": round(min_w_mm, 2),
        "max_width_mm": round(max_w_mm, 2)
    }
