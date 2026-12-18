"""Build, DEX (Google D8), Package (AOSP AXML + ARSC), ZipAlign, v2/v3 Sign & Verify
GharSathi Android APK directly on Android ARM64.
"""

from __future__ import annotations

import math
import shutil
import struct
import subprocess
import zlib
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
WORKSPACE = ROOT.parent
TOOLCHAIN = WORKSPACE / ".android_toolchain"
BUILD_DIR = ROOT / ".apk_build"
RELEASE_DIR = ROOT / "release"
WEB_DIST = ROOT / "dist"

ANDROID_NS = "http://schemas.android.com/apk/res/android"
ATTR_IDS: dict[str, int] = {
    "theme": 0x01010000,
    "label": 0x01010001,
    "icon": 0x01010002,
    "name": 0x01010003,
    "exported": 0x01010010,
    "configChanges": 0x0101001F,
    "minSdkVersion": 0x0101020C,
    "versionCode": 0x0101021B,
    "versionName": 0x0101021C,
    "windowSoftInputMode": 0x0101022B,
    "targetSdkVersion": 0x01010270,
    "allowBackup": 0x01010280,
    "usesCleartextTraffic": 0x010104EC,
}


def _png_chunk(ctype: bytes, payload: bytes) -> bytes:
    crc = zlib.crc32(ctype + payload) & 0xFFFFFFFF
    return struct.pack(">I", len(payload)) + ctype + payload + struct.pack(">I", crc)


def generate_icon_png(size: int = 192) -> bytes:
    rows = bytearray()
    cx = cy = (size - 1) / 2.0
    r_corner = size * 0.24
    pad = size * 0.04
    inner_half = size / 2.0 - pad
    for y in range(size):
        rows.append(0)
        dy = y - cy
        for x in range(size):
            dx = x - cx
            qx = abs(dx) - (inner_half - r_corner)
            qy = abs(dy) - (inner_half - r_corner)
            sd_box = math.hypot(max(qx, 0.0), max(qy, 0.0)) + min(max(qx, qy), 0.0) - r_corner
            if sd_box > 1.0:
                rows.extend((0, 0, 0, 0))
                continue
            # Deep Himalayan Teal (#0F766E)
            r, g, b, a = 15, 118, 110, 255
            # Warm Alabaster roof + house frame
            in_roof = (dy >= -size * 0.24 and dy <= -size * 0.04 and abs(dx) <= (dy + size * 0.26) * 1.25)
            in_body = (-size * 0.04 <= dy <= size * 0.22 and abs(dx) <= size * 0.20)
            in_heart = ((dx / (size * 0.09)) ** 2 + ((dy - size * 0.08) / (size * 0.08)) ** 2) <= 1.0
            if in_roof or in_body:
                r, g, b = 250, 249, 246
            if in_heart:
                # Warm Marigold (#D97706)
                r, g, b = 217, 119, 6
            if sd_box > 0.0:
                a = max(0, min(255, int(255 * (1.0 - sd_box))))
            rows.extend((r, g, b, a))
    ihdr = struct.pack(">IIBBBBB", size, size, 8, 6, 0, 0, 0)
    idat = zlib.compress(bytes(rows), 9)
    return b"\x89PNG\r\n\x1a\n" + _png_chunk(b"IHDR", ihdr) + _png_chunk(b"IDAT", idat) + _png_chunk(b"IEND", b"")


def build_string_pool_utf16(strings: list[str]) -> bytes:
    n = len(strings)
    offsets: list[int] = []
    blob = bytearray()
    for s in strings:
        offsets.append(len(blob))
        u16 = s.encode("utf-16le")
        char_len = len(u16) // 2
        if char_len > 0x7FFF:
            blob += struct.pack("<HH", 0x8000 | (char_len >> 16), char_len & 0xFFFF)
        else:
            blob += struct.pack("<H", char_len)
        blob += u16 + b"\x00\x00"
    while len(blob) % 4 != 0:
        blob.append(0)
    strings_start = 28 + 4 * n
    chunk_size = strings_start + len(blob)
    hdr = struct.pack("<HHIIIIII", 0x0001, 28, chunk_size, n, 0, 0, strings_start, 0)
    return hdr + b"".join(struct.pack("<I", o) for o in offsets) + bytes(blob)


def build_resources_arsc(app_name: str, icon_path: str, package_name: str) -> bytes:
    global_pool = build_string_pool_utf16([app_name, icon_path])
    type_pool = build_string_pool_utf16(["string", "mipmap"])
    key_pool = build_string_pool_utf16(["app_name", "ic_launcher"])

    def make_type(type_id: int, entries: list[tuple[int, int]]) -> bytes:
        n = len(entries)
        type_spec = struct.pack("<HHIBBHI", 0x0202, 16, 16 + 4 * n, type_id, 0, 0, n) + (b"\x00\x00\x00\x00" * n)
        config = struct.pack("<I", 64) + b"\x00" * 60
        entries_start = 84 + 4 * n
        offsets_blob = bytearray()
        data_blob = bytearray()
        for key_idx, global_str_idx in entries:
            offsets_blob += struct.pack("<I", len(data_blob))
            data_blob += struct.pack("<HHIHBBI", 8, 0, key_idx, 8, 0, 0x03, global_str_idx)
        type_hdr = struct.pack("<HHIBBHII", 0x0201, 84, entries_start + len(data_blob), type_id, 0, 0, n, entries_start) + config
        return type_spec + type_hdr + bytes(offsets_blob) + bytes(data_blob)

    t_string = make_type(1, [(0, 0)])
    t_mipmap = make_type(2, [(1, 1)])
    pkg_name_u16 = package_name.encode("utf-16le")
    pkg_name_field = pkg_name_u16 + b"\x00" * (256 - len(pkg_name_u16))
    type_strings_off = 288
    key_strings_off = type_strings_off + len(type_pool)
    pkg_body = type_pool + key_pool + t_string + t_mipmap
    pkg_size = 288 + len(pkg_body)
    pkg_hdr = (
        struct.pack("<HHI", 0x0200, 288, pkg_size)
        + struct.pack("<I", 0x7F)
        + pkg_name_field
        + struct.pack("<IIIII", type_strings_off, 2, key_strings_off, 2, 0)
    )
    table_size = 12 + len(global_pool) + pkg_size
    return struct.pack("<HHI", 0x0002, 12, table_size) + struct.pack("<I", 1) + global_pool + pkg_hdr + pkg_body


def build_manifest_axml() -> bytes:
    pool_list: list[str] = []
    pool_map: dict[str, int] = {}
    res_map_ids: list[int] = []

    def intern(s: str) -> int:
        if s not in pool_map:
            pool_map[s] = len(pool_list)
            pool_list.append(s)
        return pool_map[s]

    for attr_name, res_id in ATTR_IDS.items():
        intern(attr_name)
        res_map_ids.append(res_id)

    ns_prefix = intern("android")
    ns_uri = intern(ANDROID_NS)
    T_STR, T_DEC, T_BOOL, T_REF = 0x03, 0x10, 0x12, 0x01

    xml_chunks = bytearray()
    line_no = 1
    xml_chunks.extend(struct.pack("<HHIIIII", 0x0100, 16, 24, line_no, 0xFFFFFFFF, ns_prefix, ns_uri))

    def start_elem(name: str, attrs: list[tuple[str, str, str, int, int]]) -> None:
        nonlocal line_no
        line_no += 1
        name_idx = intern(name)
        attr_blob = bytearray()
        for a_ns, a_name, raw_s, val_type, val_data in attrs:
            a_ns_idx = intern(a_ns) if a_ns else 0xFFFFFFFF
            a_name_idx = intern(a_name)
            if val_type == T_STR:
                raw_idx = intern(raw_s)
                val_data = raw_idx
            else:
                raw_idx = 0xFFFFFFFF
            attr_blob.extend(struct.pack("<IIIIHHBBi", a_ns_idx, a_name_idx, raw_idx, val_type << 24 | 8, 8, 0, val_type, 0, val_data) if False else b"")
            attr_blob.extend(struct.pack("<IIIIHBBi", a_ns_idx, a_name_idx, raw_idx, 8, 0, val_type, 0, val_data))
        chunk_size = 36 + len(attr_blob)
        xml_chunks.extend(
            struct.pack("<HHIIIIIHHHHHH", 0x0102, 16, chunk_size, line_no, 0xFFFFFFFF, 0xFFFFFFFF, name_idx, 20, 20, len(attrs), 0, 0, 0)
            + attr_blob
        )

    def end_elem(name: str) -> None:
        nonlocal line_no
        line_no += 1
        xml_chunks.extend(struct.pack("<HHIIIII", 0x0103, 16, 24, line_no, 0xFFFFFFFF, 0xFFFFFFFF, intern(name)))

    start_elem("manifest", [
        ("", "package", "com.gharsathi.nepal", T_STR, 0),
        (ANDROID_NS, "versionCode", "", T_DEC, 1),
        (ANDROID_NS, "versionName", "1.0.0", T_STR, 0),
    ])
    start_elem("uses-sdk", [
        (ANDROID_NS, "minSdkVersion", "", T_DEC, 26),
        (ANDROID_NS, "targetSdkVersion", "", T_DEC, 35),
    ])
    end_elem("uses-sdk")

    start_elem("uses-permission", [(ANDROID_NS, "name", "android.permission.INTERNET", T_STR, 0)])
    end_elem("uses-permission")

    start_elem("application", [
        (ANDROID_NS, "label", "GharSathi", T_STR, 0),
        (ANDROID_NS, "icon", "", T_REF, 0x7F020000),
        (ANDROID_NS, "allowBackup", "", T_BOOL, -1),
        (ANDROID_NS, "usesCleartextTraffic", "", T_BOOL, -1),
        (ANDROID_NS, "theme", "", T_REF, 0x0103022F),
    ])
    start_elem("activity", [
        (ANDROID_NS, "name", "com.gharsathi.nepal.MainActivity", T_STR, 0),
        (ANDROID_NS, "exported", "", T_BOOL, -1),
        (ANDROID_NS, "configChanges", "", T_DEC, 0x0480),
        (ANDROID_NS, "windowSoftInputMode", "", T_DEC, 0x10),
    ])
    start_elem("intent-filter", [])
    start_elem("action", [(ANDROID_NS, "name", "android.intent.action.MAIN", T_STR, 0)])
    end_elem("action")
    start_elem("category", [(ANDROID_NS, "name", "android.intent.category.LAUNCHER", T_STR, 0)])
    end_elem("category")
    end_elem("intent-filter")
    end_elem("activity")
    end_elem("application")
    end_elem("manifest")

    line_no += 1
    xml_chunks.extend(struct.pack("<HHIIIII", 0x0101, 16, 24, line_no, 0xFFFFFFFF, ns_prefix, ns_uri))
    str_pool = build_string_pool_utf16(pool_list)
    res_map = struct.pack("<HHI", 0x0180, 8, 8 + 4 * len(res_map_ids)) + b"".join(struct.pack("<I", r) for r in res_map_ids)
    total = 8 + len(str_pool) + len(res_map) + len(xml_chunks)
    return struct.pack("<HHI", 0x0003, 8, total) + str_pool + res_map + bytes(xml_chunks)


def write_aligned_apk(out_path: Path, entries: list[tuple[str, bytes, bool]]) -> None:
    buf = bytearray()
    central = bytearray()
    for name, data, store in entries:
        name_b = name.encode("utf-8")
        crc = zlib.crc32(data) & 0xFFFFFFFF
        if store:
            method, comp = 0, data
            pad_len = (-(len(buf) + 30 + len(name_b))) % 4
            extra = b"\x00" * pad_len
        else:
            method = 8
            co = zlib.compressobj(9, zlib.DEFLATED, -15)
            comp = co.compress(data) + co.flush()
            extra = b""
        local_off = len(buf)
        buf += struct.pack("<IHHHHHIIIHH", 0x04034B50, 20, 0, method, 0, 0, crc, len(comp), len(data), len(name_b), len(extra))
        buf += name_b + extra + comp
        central += struct.pack("<IHHHHHHIIIHHHHHII", 0x02014B50, 20, 20, 0, method, 0, 0, crc, len(comp), len(data), len(name_b), 0, 0, 0, 0, 0, local_off)
        central += name_b
    cd_off = len(buf)
    buf += central
    buf += struct.pack("<IHHHHIIH", 0x06054B50, 0, 0, len(entries), len(entries), len(central), cd_off, 0)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_bytes(bytes(buf))


def build_apk() -> Path:
    android_jar = TOOLCHAIN / "android-35.jar"
    r8_jar = TOOLCHAIN / "r8.jar"
    apksig_jar = TOOLCHAIN / "apksig.jar"

    if BUILD_DIR.exists():
        shutil.rmtree(BUILD_DIR)
    classes_dir = BUILD_DIR / "classes"
    dex_dir = BUILD_DIR / "dex"
    signer_dir = BUILD_DIR / "signer"
    classes_dir.mkdir(parents=True)
    dex_dir.mkdir(parents=True)
    signer_dir.mkdir(parents=True)

    java_srcs = sorted(str(p) for p in (ROOT / "android-app/src").rglob("*.java"))
    print(f"[1/5] Compiling {len(java_srcs)} Java files...", flush=True)
    subprocess.run(
        ["javac", "--release", "17", "-cp", str(android_jar), "-d", str(classes_dir), *java_srcs],
        check=True,
    )

    print("[2/5] Running Google D8...", flush=True)
    class_files = sorted(str(p) for p in classes_dir.rglob("*.class"))
    subprocess.run(
        [
            "java", "-Xmx512m", "-cp", str(r8_jar),
            "com.android.tools.r8.D8",
            "--release", "--min-api", "26",
            "--lib", str(android_jar),
            "--output", str(dex_dir),
            *class_files,
        ],
        check=True,
    )

    print("[3/5] Packaging AndroidManifest.xml, resources.arsc, icon & web dist/...", flush=True)
    apk_entries: list[tuple[str, bytes, bool]] = [
        ("resources.arsc", build_resources_arsc("GharSathi", "res/mipmap-xxxhdpi/ic_launcher.png", "com.gharsathi.nepal"), True),
        ("res/mipmap-xxxhdpi/ic_launcher.png", generate_icon_png(192), True),
        ("AndroidManifest.xml", build_manifest_axml(), False),
    ]
    for df in sorted(dex_dir.glob("classes*.dex")):
        apk_entries.append((df.name, df.read_bytes(), False))
    for wf in sorted(WEB_DIST.rglob("*")):
        if wf.is_file():
            rel = wf.relative_to(WEB_DIST).as_posix()
            apk_entries.append((f"assets/www/{rel}", wf.read_bytes(), False))

    unsigned_apk = BUILD_DIR / "GharSathi-unsigned.apk"
    write_aligned_apk(unsigned_apk, apk_entries)

    ks_path = BUILD_DIR / "gharsathi-release.keystore"
    subprocess.run(
        [
            "keytool", "-genkeypair", "-v",
            "-keystore", str(ks_path),
            "-storetype", "PKCS12",
            "-storepass", "gharsathi2026",
            "-alias", "gharsathi_app",
            "-keyalg", "RSA", "-keysize", "2048", "-validity", "10000",
            "-dname", "CN=GharSathi Nepal, OU=Mobile, O=GharSathi, L=Kathmandu, ST=Bagmati, C=NP",
        ],
        check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
    )
    subprocess.run(["javac", "-cp", str(apksig_jar), "-d", str(signer_dir), str(WORKSPACE / "tools/ApkSignAndVerify.java")], check=True)

    RELEASE_DIR.mkdir(parents=True, exist_ok=True)
    signed_apk = RELEASE_DIR / "GharSathi-v1.0.0.apk"
    print("[4/5] Signing with Google apksig (v2 + v3) & verifying...", flush=True)
    res = subprocess.run(
        ["java", "-cp", f"{signer_dir}:{apksig_jar}", "ApkSignAndVerify", str(unsigned_apk), str(signed_apk), str(ks_path), "gharsathi2026", "gharsathi_app"],
        check=True, capture_output=True, text=True,
    )
    print("     ", res.stdout.strip(), flush=True)

    dl = Path("/sdcard/Download")
    if dl.is_dir():
        shutil.copy2(signed_apk, dl / signed_apk.name)
        print(f"[5/5] Copied to {dl / signed_apk.name}", flush=True)
    print(f"SUCCESS: {signed_apk} ({signed_apk.stat().st_size / 1024:.1f} KB)", flush=True)
    return signed_apk


if __name__ == "__main__":
    build_apk()
