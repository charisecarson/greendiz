#!/usr/bin/env python3
"""Конвертер CorelDRAW-SVG в формат доски: viewBox 0 0 60000 72000, фигуры с inline-цветом.
Использование: normalize_corel.py SRC DST [shift_px]
Цвета сохраняются как нарисованы, ничего не измеряется и по оси не сверяется.
Файл с соотношением сторон viewBox не 5:6 (допуск 0,5%) отклоняется: артборд должен быть 600×720 мм.
Порядок слоёв сохраняется; metadata/style убираются; rect с заливкой (коврик) сохраняется как контур, rect без заливки (рамка артборда) убирается; координаты округляются до 0,1.
Контуры целиком за пределами холста удаляются (после сдвига и масштаба).
Отклоняются файлы с опасным содержимым (script, image, text, filter, mask, clipPath,
foreignObject, use, on*-атрибуты, внешние ссылки): SVG встраивается в публикуемую страницу."""
import re, sys
import xml.etree.ElementTree as ET

NS = "{http://www.w3.org/2000/svg}"
ASPECT_TOL = 0.005
BAD_TAGS = r"<\s*(script|image|text|filter|mask|clipPath|foreignObject|use|iframe|object|embed|animate|set)\b"
D_OK = re.compile(r"[MmLlHhVvCcSsQqTtZz0-9eE.,\s+-]*")

def round_d(d):
    if re.search(r"[Aa]", d):
        return d
    return re.sub(r"-?\d*\.?\d+(?:[eE][-+]?\d+)?", lambda m: ("%.1f" % float(m.group())).rstrip("0").rstrip("."), d)

ARGS = {"M": 2, "L": 2, "T": 2, "H": 1, "V": 1, "C": 6, "S": 4, "Q": 4, "Z": 0}

def path_bbox(d):
    xs, ys = [], []
    x = y = sx0 = sy0 = 0.0
    for cmd, body in re.findall(r"([MmLlHhVvCcSsQqTtZz])([^MmLlHhVvCcSsQqTtZz]*)", d):
        nums = [float(n) for n in re.findall(r"-?\d*\.?\d+(?:[eE][-+]?\d+)?", body)]
        up, rel = cmd.upper(), cmd.islower()
        n = ARGS[up]
        if up == "Z":
            x, y = sx0, sy0
            continue
        if not nums or len(nums) % n:
            raise ValueError("контур не разобран")
        for i in range(0, len(nums), n):
            a = nums[i:i + n]
            if up == "H":
                x = x + a[0] if rel else a[0]
                xs.append(x); ys.append(y)
            elif up == "V":
                y = y + a[0] if rel else a[0]
                xs.append(x); ys.append(y)
            else:
                px = [x + v if rel else v for v in a[0::2]]
                py = [y + v if rel else v for v in a[1::2]]
                xs += px; ys += py
                x, y = px[-1], py[-1]
                if up == "M":
                    sx0, sy0 = x, y
                    up = "L"
    return min(xs), max(xs), min(ys), max(ys)

def rect_d(e):
    x, y = float(e.get("x", 0)), float(e.get("y", 0))
    w, h = float(e.get("width", 0)), float(e.get("height", 0))
    a, b, c, d, tx, ty = 1, 0, 0, 1, 0, 0
    tr = e.get("transform")
    if tr:
        m = re.fullmatch(r"\s*matrix\(([^)]*)\)\s*", tr)
        if not m:
            sys.exit("ОШИБКА: у rect допустим только transform=matrix(...)")
        a, b, c, d, tx, ty = [float(v) for v in re.split(r"[\s,]+", m.group(1).strip())]
    pts = [(x, y), (x + w, y), (x + w, y + h), (x, y + h)]
    pts = [(a * px + c * py + tx, b * px + d * py + ty) for px, py in pts]
    return "M" + " L".join("%.1f %.1f" % p for p in pts) + "Z"

def main(src, dst, shift=0.0):
    text = open(src, encoding="utf-8").read()
    if re.search(BAD_TAGS, text, re.I) or re.search(r"\son\w+\s*=", text, re.I) or re.search(r"(href|url\()\s*[=(]?\s*[\"']?\s*(https?:|data:|javascript:)", text, re.I):
        sys.exit("ОШИБКА: в файле недопустимое содержимое")
    root = ET.fromstring(re.sub(r"<!DOCTYPE[^>]*>", "", text))
    vb = [float(v) for v in root.get("viewBox", "").split()]
    if len(vb) != 4 or vb[0] != 0 or vb[1] != 0:
        sys.exit("ОШИБКА: ожидался viewBox вида 0 0 W H")
    if vb[2] <= 0 or vb[3] <= 0 or abs((vb[2] / vb[3]) / (60000.0 / 72000.0) - 1) > ASPECT_TOL:
        sys.exit("ОШИБКА: соотношение сторон viewBox %gx%g не 5:6 (допуск %.1f%%): кадр нарисован на другом артборде, фигуру растянет" % (vb[2], vb[3], ASPECT_TOL * 100))
    sx, sy = 60000.0 / vb[2], 72000.0 / vb[3]
    fills = {}
    for m in re.finditer(r"\.(fil\d+)\s*\{([^}]*)\}", text):
        f = re.search(r"fill:\s*(#[0-9A-Fa-f]{6})", m.group(2))
        if f: fills[m.group(1)] = f.group(1).upper()
    paths = []
    for e in root.iter():
        if e.tag == NS + "rect":
            if e.get("class") in fills and float(e.get("width", 0)) > 0 and float(e.get("height", 0)) > 0:
                paths.append((fills[e.get("class")], round_d(rect_d(e))))
            continue
        if e.tag != NS + "path":
            continue
        cls = e.get("class")
        d = e.get("d")
        if cls not in fills or not d:
            continue
        if not D_OK.fullmatch(d) and not re.fullmatch(r"[MmLlHhVvCcSsQqTtAaZz0-9eE.,\s+-]*", d):
            sys.exit("ОШИБКА: недопустимые символы в контуре")
        paths.append((fills[cls], round_d(d)))
    if not paths:
        sys.exit("ОШИБКА: не найдено ни одного контура с заливкой")
    tx = round(shift * 100, 3)
    kept = []
    for c, d in paths:
        try:
            x0, x1, y0, y1 = path_bbox(d)
        except ValueError:
            sys.exit("ОШИБКА: контур не разобран")
        if x1 * sx + tx < 0 or x0 * sx + tx > 60000 or y1 * sy < 0 or y0 * sy > 72000:
            continue
        kept.append((c, d))
    removed = len(paths) - len(kept)
    paths = kept
    if not paths:
        sys.exit("ОШИБКА: на холсте не осталось контуров")
    used = sorted({c for c, _ in paths})
    tr = "translate(%g 0)" % tx
    if abs(sx - 1) > 1e-9 or abs(sy - 1) > 1e-9:
        tr += " scale(%.6f %.6f)" % (sx, sy)
    out = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60000 72000">', '<g transform="%s">' % tr]
    out += ['<path fill="%s" fill-rule="nonzero" d="%s"/>' % (c, d) for c, d in paths]
    out += ["</g>", "</svg>", ""]
    open(dst, "w", encoding="utf-8").write("\n".join(out))
    print("%s -> %s  путей=%d цветов=%d сдвиг=%+.1f px удалено вне холста=%d" % (src, dst, len(paths), len(used), shift, removed))

if __name__ == "__main__":
    if len(sys.argv) < 3: sys.exit(__doc__)
    main(sys.argv[1], sys.argv[2], float(sys.argv[3]) if len(sys.argv) > 3 else 0.0)
