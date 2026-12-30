#!/usr/bin/env python3
"""Pack the land Bloodshot exports (one .glb: the ground as one mesh,
then every part a node) into the land model's regions (docs/plan.md
D109): the land cut into a grid of tiles, each a .glb holding its piece
of the ground and the parts standing on it. The ground's points are
stored small (KHR_mesh_quantization: positions as 16-bit integers with
a uniform scale, normals as bytes, colors as bytes, 16-bit indices),
the texture coordinates (the land has no textures) are left out, and
the copies of a part are one instanced mesh (EXT_mesh_gpu_instancing).
Writes OUT/land-ROW-COL.glb and prints a line a tile.
    scripts/land-pack.py WHOLE.glb OUT [--cols 4 --rows 2 --wide 1600 --deep 1000]
"""
import argparse
import json
import math
import pathlib
import struct

FLOAT, SHORT, USHORT, BYTE, UBYTE, UINT = 5126, 5122, 5123, 5120, 5121, 5125
SIZE = {FLOAT: 4, SHORT: 2, USHORT: 2, BYTE: 1, UBYTE: 1, UINT: 4}
FMT = {FLOAT: "f", SHORT: "h", USHORT: "H", BYTE: "b", UBYTE: "B", UINT: "I"}
WIDTH = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4, "MAT4": 16}


def read_glb(path):
    data = path.read_bytes()
    n = struct.unpack_from("<I", data, 12)[0]
    doc = json.loads(data[20:20 + n])
    m = struct.unpack_from("<I", data, 20 + n)[0]
    return doc, data[28 + n:28 + n + m]


def accessor(doc, blob, i):
    a = doc["accessors"][i]
    v = doc["bufferViews"][a["bufferView"]]
    w, t = WIDTH[a["type"]], a["componentType"]
    start = v.get("byteOffset", 0) + a.get("byteOffset", 0)
    stride = v.get("byteStride", w * SIZE[t])
    out = []
    for k in range(a["count"]):
        out.append(struct.unpack_from("<" + FMT[t] * w, blob, start + k * stride))
    return out


class Writer:
    """A .glb being written: its buffer, views and accessors."""

    def __init__(self):
        self.blob = bytearray()
        self.doc = {"asset": {"version": "2.0", "generator": "bloodshot, packed by evolving-game's land-pack.py"},
                    "scene": 0, "scenes": [{"nodes": []}], "nodes": [], "meshes": [], "materials": [],
                    "accessors": [], "bufferViews": [], "buffers": [],
                    "extensionsUsed": ["KHR_mesh_quantization", "EXT_mesh_gpu_instancing"],
                    "extensionsRequired": ["KHR_mesh_quantization"]}

    def add(self, rows, t, kind, normalized=False, target=None, bounds=False):
        while len(self.blob) % 4:
            self.blob.append(0)
        w = WIDTH[kind]
        start = len(self.blob)
        fmt = "<" + FMT[t] * w
        for r in rows:
            self.blob += struct.pack(fmt, *r)
            while target == 34962 and (len(self.blob) - start) % 4:
                self.blob.append(0)
        stride = len(self.blob) - start
        stride = stride // len(rows) if rows else 0
        view = {"buffer": 0, "byteOffset": start, "byteLength": len(self.blob) - start}
        if stride != w * SIZE[t]:
            view["byteStride"] = stride
        if target:
            view["target"] = target
        self.doc["bufferViews"].append(view)
        a = {"bufferView": len(self.doc["bufferViews"]) - 1, "componentType": t, "count": len(rows), "type": kind}
        if normalized:
            a["normalized"] = True
        if bounds:
            a["min"] = [min(r[j] for r in rows) for j in range(w)]
            a["max"] = [max(r[j] for r in rows) for j in range(w)]
        self.doc["accessors"].append(a)
        return len(self.doc["accessors"]) - 1

    def node(self, node):
        self.doc["nodes"].append(node)
        self.doc["scenes"][0]["nodes"].append(len(self.doc["nodes"]) - 1)

    def bytes(self):
        while len(self.blob) % 4:
            self.blob.append(0)
        self.doc["buffers"] = [{"byteLength": len(self.blob)}]
        text = json.dumps(self.doc, separators=(",", ":")).encode()
        text += b" " * (-len(text) % 4)
        total = 12 + 8 + len(text) + 8 + len(self.blob)
        return (struct.pack("<III", 0x46546C67, 2, total) + struct.pack("<II", len(text), 0x4E4F534A) + text
                + struct.pack("<II", len(self.blob), 0x004E4942) + bytes(self.blob))


def quantized_ground(w, positions, normals, colors, faces, material):
    """The tile's ground: its own points, quantized, and its triangles."""
    used = sorted({v for f in faces for v in f})
    index = {v: k for k, v in enumerate(used)}
    pts = [positions[v] for v in used]
    lo = [min(p[j] for p in pts) for j in range(3)]
    scale = max(max(p[j] for p in pts) - lo[j] for j in range(3)) / 65535.0 or 1.0
    q = [tuple(round((p[j] - lo[j]) / scale) for j in range(3)) for p in pts]
    nq = []
    for v in used:
        n = normals[v]
        length = math.sqrt(sum(c * c for c in n)) or 1.0
        nq.append(tuple(max(-127, min(127, round(127 * c / length))) for c in n))
    cq = [tuple(max(0, min(255, round(255 * c))) for c in colors[v][:3]) for v in used]
    attrs = {"POSITION": w.add(q, USHORT, "VEC3", bounds=True, target=34962),
             "NORMAL": w.add(nq, BYTE, "VEC3", normalized=True, target=34962),
             "COLOR_0": w.add(cq, UBYTE, "VEC3", normalized=True, target=34962)}
    tri = [(index[a],) for f in faces for a in f]
    idx = w.add(tri, USHORT, "SCALAR", target=34963)
    w.doc["materials"].append(material)
    w.doc["meshes"].append({"name": "ground", "primitives": [{"attributes": attrs, "indices": idx,
                                                              "material": len(w.doc["materials"]) - 1}]})
    w.node({"name": "ground", "mesh": len(w.doc["meshes"]) - 1,
            "matrix": [scale, 0, 0, 0, 0, scale, 0, 0, 0, 0, scale, 0, lo[0], lo[1], lo[2], 1]})


def decompose(m):
    """A column-major matrix as translation, rotation (quaternion) and scale."""
    cols = [m[0:3], m[4:8][:3], m[8:11]]
    s = [math.sqrt(sum(c * c for c in col)) or 1.0 for col in cols]
    r = [[cols[j][i] / s[j] for j in range(3)] for i in range(3)]
    tr = r[0][0] + r[1][1] + r[2][2]
    if tr > 0:
        k = math.sqrt(tr + 1.0) * 2
        q = ((r[2][1] - r[1][2]) / k, (r[0][2] - r[2][0]) / k, (r[1][0] - r[0][1]) / k, 0.25 * k)
    elif r[0][0] > r[1][1] and r[0][0] > r[2][2]:
        k = math.sqrt(1.0 + r[0][0] - r[1][1] - r[2][2]) * 2
        q = (0.25 * k, (r[0][1] + r[1][0]) / k, (r[0][2] + r[2][0]) / k, (r[2][1] - r[1][2]) / k)
    elif r[1][1] > r[2][2]:
        k = math.sqrt(1.0 + r[1][1] - r[0][0] - r[2][2]) * 2
        q = ((r[0][1] + r[1][0]) / k, 0.25 * k, (r[1][2] + r[2][1]) / k, (r[0][2] - r[2][0]) / k)
    else:
        k = math.sqrt(1.0 + r[2][2] - r[0][0] - r[1][1]) * 2
        q = ((r[0][2] + r[2][0]) / k, (r[1][2] + r[2][1]) / k, 0.25 * k, (r[1][0] - r[0][1]) / k)
    return tuple(m[12:15]), q, tuple(s)


def part_mesh(w, doc, blob, mesh, done):
    """A part's mesh in the tile (once), its points as floats, no texture coordinates."""
    if mesh in done:
        return done[mesh]
    prims = []
    for p in doc["meshes"][mesh]["primitives"]:
        attrs = {k: w.add(accessor(doc, blob, i), FLOAT, "VEC3", bounds=(k == "POSITION"), target=34962)
                 for k, i in p["attributes"].items() if k in ("POSITION", "NORMAL")}
        ix = accessor(doc, blob, p["indices"])
        idx = w.add(ix, USHORT if max(i[0] for i in ix) < 65536 else UINT, "SCALAR", target=34963)
        w.doc["materials"].append(doc["materials"][p["material"]])
        prims.append({"attributes": attrs, "indices": idx, "material": len(w.doc["materials"]) - 1})
    w.doc["meshes"].append({"name": doc["meshes"][mesh].get("name", f"mesh_{mesh}"), "primitives": prims})
    done[mesh] = len(w.doc["meshes"]) - 1
    return done[mesh]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("whole", type=pathlib.Path)
    ap.add_argument("out", type=pathlib.Path)
    ap.add_argument("--cols", type=int, default=4)
    ap.add_argument("--rows", type=int, default=2)
    ap.add_argument("--wide", type=float, default=1600.0)
    ap.add_argument("--deep", type=float, default=1000.0)
    a = ap.parse_args()
    doc, blob = read_glb(a.whole)
    ground = next(n for n in doc["nodes"] if n.get("mesh") == 0)
    prim = doc["meshes"][ground["mesh"]]["primitives"][0]
    positions = accessor(doc, blob, prim["attributes"]["POSITION"])
    normals = accessor(doc, blob, prim["attributes"]["NORMAL"])
    colors = accessor(doc, blob, prim["attributes"]["COLOR_0"])
    flat = [i[0] for i in accessor(doc, blob, prim["indices"])]
    faces = [tuple(flat[k:k + 3]) for k in range(0, len(flat), 3)]
    tw, td = a.wide / a.cols, a.deep / a.rows

    def tile(x, z):
        return (min(a.rows - 1, max(0, int(z // td))), min(a.cols - 1, max(0, int(x // tw))))

    by_tile = {}
    for f in faces:
        cx = sum(positions[v][0] for v in f) / 3
        cz = sum(positions[v][2] for v in f) / 3
        by_tile.setdefault(tile(cx, cz), {"faces": [], "parts": {}})["faces"].append(f)
    for n in doc["nodes"]:
        if n is ground or "mesh" not in n:
            continue
        t, q, s = decompose(n["matrix"])
        by_tile.setdefault(tile(t[0], t[2]), {"faces": [], "parts": {}})["parts"].setdefault(n["mesh"], []).append((t, q, s))
    a.out.mkdir(parents=True, exist_ok=True)
    material = doc["materials"][prim["material"]]
    for (r, c), held in sorted(by_tile.items()):
        w = Writer()
        quantized_ground(w, positions, normals, colors, held["faces"], material)
        done = {}
        for mesh, copies in sorted(held["parts"].items()):
            m = part_mesh(w, doc, blob, mesh, done)
            ext = {"attributes": {"TRANSLATION": w.add([k[0] for k in copies], FLOAT, "VEC3"),
                                  "ROTATION": w.add([k[1] for k in copies], FLOAT, "VEC4"),
                                  "SCALE": w.add([k[2] for k in copies], FLOAT, "VEC3")}}
            w.node({"name": f"parts-{mesh}", "mesh": m, "extensions": {"EXT_mesh_gpu_instancing": ext}})
        path = a.out / f"land-{r + 1}-{c + 1}.glb"
        data = w.bytes()
        path.write_bytes(data)
        parts = sum(len(v) for v in held["parts"].values())
        print(f"{path.name}: {len(data)} bytes, {len(held['faces'])} ground triangles, {parts} parts")


if __name__ == "__main__":
    main()
