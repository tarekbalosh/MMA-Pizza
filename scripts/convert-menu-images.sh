#!/bin/bash
# convert-menu-images.sh
# Converts source images from assets/images/ to optimized WebP in public/images/menu/
# Uses macOS sips for conversion. Preserves aspect ratio, max width 800px.

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
PROJECT_DIR="$(dirname "$SCRIPT_DIR")"
SRC_DIR="$PROJECT_DIR/assets/images"
OUT_DIR="$PROJECT_DIR/public/images/menu"
TMP_DIR="$PROJECT_DIR/scripts/.tmp-convert"
MAX_WIDTH=800

mkdir -p "$OUT_DIR" "$TMP_DIR"

# Counters
converted=0
skipped=0
failed=0
total_src_bytes=0
total_out_bytes=0

convert_image() {
  local src_file="$1"
  local out_name="$2"
  local out_file="$OUT_DIR/$out_name"
  local tmp_file="$TMP_DIR/tmp_resize.jpg"

  if [ ! -f "$src_file" ]; then
    echo "  MISS  Source not found: $(basename "$src_file") -> $out_name"
    skipped=$((skipped + 1))
    return 0
  fi

  local src_size
  src_size=$(stat -f%z "$src_file")
  total_src_bytes=$((total_src_bytes + src_size))

  # Get dimensions
  local w h
  w=$(sips -g pixelWidth "$src_file" 2>/dev/null | awk '/pixelWidth/{print $2}')
  h=$(sips -g pixelHeight "$src_file" 2>/dev/null | awk '/pixelHeight/{print $2}')

  if [ -z "$w" ] || [ -z "$h" ]; then
    echo "  FAIL  Cannot read dimensions: $(basename "$src_file")"
    failed=$((failed + 1))
    return 1
  fi

  # Calculate new dimensions (max width 800, preserve aspect ratio)
  local new_w new_h
  if [ "$w" -gt "$MAX_WIDTH" ]; then
    new_w=$MAX_WIDTH
    new_h=$(( (h * MAX_WIDTH) / w ))
  else
    new_w=$w
    new_h=$h
  fi

  # Step 1: Resize using sips (output as JPEG first for intermediate)
  cp "$src_file" "$tmp_file"
  sips --resampleWidth "$new_w" "$tmp_file" >/dev/null 2>&1

  # Step 2: Convert to WebP
  sips -s format org.webmproject.webp "$tmp_file" --out "$out_file" >/dev/null 2>&1

  if [ -f "$out_file" ]; then
    local out_size
    out_size=$(stat -f%z "$out_file")
    total_out_bytes=$((total_out_bytes + out_size))
    local savings=$(( (src_size - out_size) * 100 / src_size ))
    echo "  OK    $(basename "$src_file") -> $out_name (${new_w}x${new_h}, ${out_size} bytes, -${savings}%)"
    converted=$((converted + 1))
  else
    echo "  FAIL  $(basename "$src_file") -> $out_name"
    failed=$((failed + 1))
  fi

  rm -f "$tmp_file"
}

echo "=== Converting Menu Images to WebP ==="
echo "Source: $SRC_DIR"
echo "Output: $OUT_DIR"
echo ""

# ============================================================
# MAPPING: Arabic source filename -> WebP output filename
# ============================================================

# --- Salads & Appetizers ---
convert_image "$SRC_DIR/سلطة عربية.jpg" "arabic-salad.webp"
convert_image "$SRC_DIR/فتوش.jpg" "fattoush.webp"
convert_image "$SRC_DIR/صحن بطاطا.jpg" "french-fries-plate.webp"
convert_image "$SRC_DIR/صحن بطاطا بروستد.png" "fried-potatos-plate.webp"
convert_image "$SRC_DIR/حمص.jpg" "hummus.webp"
convert_image "$SRC_DIR/حمص ب شاورما الدجاج.png" "chicken-shawarma-hummus.webp"
convert_image "$SRC_DIR/حمص ب شاورما اللحم.jpg" "beef-shawarma-hummus.webp"

# --- Chicken Shawarma ---
convert_image "$SRC_DIR/شاورما دجاج ساندويتش.jpg" "shawarma-sandwich.webp"
convert_image "$SRC_DIR/ساندويتش صمون دجاج.jpg" "sandwich-berkat-madinah.webp"
convert_image "$SRC_DIR/عربي جمبو دجاج.jpg" "arabi-jumbo.webp"
convert_image "$SRC_DIR/عربي صمون.jpg" "arabi-berkat-madinah.webp"
convert_image "$SRC_DIR/شاورما دجاج عربي دبل.jpg" "double-arabi.webp"
convert_image "$SRC_DIR/شرائح شاورما دجاج مع أرز.jpg" "slices-rice-fries.webp"

# --- Shawarma by Dozen ---
convert_image "$SRC_DIR/شاورما دجاج نصف درزن.jpg" "half-dozen.webp"
convert_image "$SRC_DIR/شاورما دجاج درزن.jpg" "one-dozen.webp"

# --- Meat Shawarma ---
convert_image "$SRC_DIR/ساندويتش شاورما لحم.jpg" "meat-shawarma-sandwich.webp"
convert_image "$SRC_DIR/ساندويتش صمون لحم.jpg" "meat-sandwich-berkat-madinah.webp"
convert_image "$SRC_DIR/عربي صمون لحم.jpg" "meat-arabi-berkat-madinah.webp"
convert_image "$SRC_DIR/عربي لحم دبل.jpg" "meat-double-arabi.webp"
convert_image "$SRC_DIR/عربي جمبو لحم.jpg" "meat-arabi-jumbo.webp"
convert_image "$SRC_DIR/شرائح شاورما لحم مع أرز.jpg" "meat-slices-rice-fries.webp"
convert_image "$SRC_DIR/ساندويتش صمون لحم (1).jpg" "meat-large-sandwich.webp"
convert_image "$SRC_DIR/عربي جمبو لحم (1).jpg" "meat-arabi.webp"
convert_image "$SRC_DIR/شرائح شاورما لحم مع بطاطا.jpg" "meat-slices-250g.webp"
convert_image "$SRC_DIR/شرائح شاورما لحم مع بطاطا (1).jpg" "meat-slices-500g.webp"
convert_image "$SRC_DIR/شرائح شاورما لحم مع بطاطا (2).jpg" "meat-slices-1kg.webp"

# --- Chicken Shawarma by Weight ---
convert_image "$SRC_DIR/عربي جمبو (1).jpg" "arabi.webp"
convert_image "$SRC_DIR/شرائح شاورما دجاج مع بطاطا.jpg" "slices-250g.webp"
convert_image "$SRC_DIR/شرائح شاورما دجاج مع بطاطا (1).jpg" "slices-500g.webp"
convert_image "$SRC_DIR/شرائح شاورما دجاج مع أرز (1).jpg" "slices-1kg.webp"

# --- Roasted Chicken ---
convert_image "$SRC_DIR/ربع دجاج مع بطاطا.jpg" "quarter-chicken-fries-rice.webp"
convert_image "$SRC_DIR/نصف دجاج مع بطاطا.jpg" "half-chicken-fries-rice.webp"
convert_image "$SRC_DIR/دجاج مشوي مع بطاطا.jpg" "whole-chicken-fries-rice.webp"
convert_image "$SRC_DIR/مشوي سادة.jpg" "half-roasted.webp"
convert_image "$SRC_DIR/سادة كامل.jpg" "whole-roasted.webp"

# --- Fried Chicken ---
convert_image "$SRC_DIR/نصف دجاج بروستد مع بطاطا.jpg" "fried-half-chicken-fries.webp"
convert_image "$SRC_DIR/دجاج بروستد مع بطاطا.jpg" "fried-whole-chicken-fries.webp"

# --- Crispy Chicken ---
convert_image "$SRC_DIR/ساندويتش كريسبي.jpg" "crispy-sandwich.webp"
convert_image "$SRC_DIR/كريسبي ساندويتش وجبة.jpg" "crispy-sandwich-meal.webp"
convert_image "$SRC_DIR/كريسبي وجبة.jpg" "crispy-meal.webp"
convert_image "$SRC_DIR/ساندويتش بطاطا.jpg" "french-fries-sandwich.webp"

# --- Pizza ---
convert_image "$SRC_DIR/بيتزا فصول أربعة.jpg" "pizza-four-seasons.webp"
convert_image "$SRC_DIR/بيتزا بيبروني.jpg" "pizza-pepperoni.webp"
convert_image "$SRC_DIR/بيتزا مارغريتا.jpg" "pizza-margarita.webp"
convert_image "$SRC_DIR/بيتزا شاورما دجاج.jpg" "pizza-chicken-shawarma.webp"
convert_image "$SRC_DIR/بيتزا شاورما لحم.jpg" "pizza-beef-shawarma.webp"
convert_image "$SRC_DIR/بيتزا خضار.jpg" "pizza-vegetables.webp"

# --- Turkish Fatayer ---
convert_image "$SRC_DIR/تركي مشكل.jpg" "turkish-mixed.webp"
convert_image "$SRC_DIR/تركي جبن.jpg" "turkish-cheese.webp"
convert_image "$SRC_DIR/تركي لحم وجبن.jpg" "turkish-cheesy-beef.webp"
convert_image "$SRC_DIR/تركي لحم.jpg" "turkish-beef.webp"
convert_image "$SRC_DIR/تركي لبنة وزعتر.jpg" "turkish-labneh-thyme.webp"

# --- Syrian Fatayer ---
convert_image "$SRC_DIR/تركي جبن (2)_1.jpg" "syrian-cheese.webp"
convert_image "$SRC_DIR/فطاير زعتر.jpg" "syrian-thyme.webp"
convert_image "$SRC_DIR/محمرة بالجبن.jpg" "syrian-muhammara-cheese.webp"
convert_image "$SRC_DIR/محمرة.jpg" "syrian-muhammara.webp"
convert_image "$SRC_DIR/لبنة.jpg" "syrian-labneh.webp"
convert_image "$SRC_DIR/صفيحة_لحم_3.jpg" "syrian-safeeha-beef.webp"

# --- Bread ---
convert_image "$SRC_DIR/خبز حوراني.jpg" "horani-bread.webp"
convert_image "$SRC_DIR/خبز عربي.jpg" "arabic-bread.webp"

# --- Drinks ---
convert_image "$SRC_DIR/Ayran.JPG" "ayran.webp"

echo ""
echo "=== Summary ==="
echo "Converted: $converted"
echo "Skipped (no source): $skipped"
echo "Failed: $failed"
echo "Source bytes processed: $total_src_bytes"
echo "Output bytes total: $total_out_bytes"
if [ "$total_src_bytes" -gt 0 ]; then
  savings=$(( (total_src_bytes - total_out_bytes) * 100 / total_src_bytes ))
  echo "Savings: ${savings}%"
fi

# Cleanup
rm -rf "$TMP_DIR"

echo ""
echo "Done!"
