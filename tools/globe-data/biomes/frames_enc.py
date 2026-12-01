import base64, struct
def enc(coords):
    if coords[0][0] > 180: coords = [(x - 360, y) for x, y in coords]
    raw = []
    for (x0, y0), (x1, y1) in zip(coords[:-1], coords[1:]):
        n = max(1, int(max(abs(x1 - x0), abs(y1 - y0)) // 2) + 1)
        raw += [(x0 + (x1 - x0) * t / n, y0 + (y1 - y0) * t / n) for t in range(n)]
    b = bytearray(); px = py = 0
    for i, (x, y) in enumerate((round(x * 100), round(y * 100)) for x, y in raw):
        dx, dy = (x, y) if i == 0 else (x - px, y - py)
        b += struct.pack('<hh', dx, dy); px, py = x, y
    return base64.b64encode(bytes(b)).decode()
