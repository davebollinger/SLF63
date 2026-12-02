
/**
 * A class for handling Single-Line Font data in SLF63 format
 */
class SLF63 {
  static BLANK_GLYPH = { strokes: [], xspan:[0,6] };

  
  constructor(fontjson) {
    Object.assign(this, fontjson); // just a decorator
  }


  /**
   * Converts a string of text into an array of polylines using the font's glyphs.
   * Low-level - primarily for internal use.
   * Think of this as the "layout engine" that other routines would then "render" its results.
   * @param txt {string} - The text string to convert
   * @param x {number} - The x-coordinate for the left of the rendered text
   * @param y {number} - The y-coordinate for the top of the rendered text
   * @param capHeight {number} - The font size in output units (default: 10)
   * @param options {object} - An optional dictionary of various styling options:
   *   @param options.alignX {string} - x-alignment: left (default), center, right
   *   @param options.alignY {string} - y-alignment: top (default), middle (of cap height), center (of full height), baseline, bottom
   *   @param options.bold {boolean} - if true doubles polylines to mimic bold, if false (default) does not double polylines
   *   @param options.boldOffset {number} - the x-offset to use when doubling polylines for bold (default: 0.5)
   *   @param options.italic {boolean} - if true shears polylines to mimic italic, if false (default) does not shear polylines
   *   @param options.italicShear {number} - the degree of shear when italic is used, 0:no shear, 1:45-degree shear, -1:-45-degree shear (default: 0.3)
   *   @param options.letterSpacing {number} - the spacing between letters (default: fontsize/6*2) in output units
   *   @param options.proportional {boolean} - if true (default) uses proportional glyph widths, if false uses full glyph widths
   *   @param options.scaleX {number} - additional x-coordinate scaling (default: 1.0)
   *   @param options.scaleY {number} - additional y-coordinate scaling (default: 1.0)
   * @returns {array} - Array of polylines in output units
   */
  textToPolylines(txt, x, y, capHeight=10, options={}) {
    if (!txt || txt.length === 0) return [];
    // normalize internal-grid-size to output-font-size
    let unitScale = capHeight / this.capheight;
    
    // retrieve options:
    let alignX = options.alignX !== undefined ? options.alignX : "left";
    let alignY = options.alignY != undefined ? options.alignY : "top";
    let bold = options.bold != undefined ? options.bold : false;
    let boldOffset = options.boldOffset !== undefined ? options.boldOffset : 0.5;
    let italic = options.italic != undefined ? options.italic : false;
    let italicShear = options.italicShear !== undefined ? options.italicShear : 0.3;
    let letterSpacing = options.letterSpacing !== undefined ? options.letterSpacing : unitScale * 2.0;
    let proportional = options.proportional !== undefined ? options.proportional : true;
    let scaleX = options.scaleX != undefined ? options.scaleX : 1;
    let scaleY = options.scaleY != undefined ? options.scaleY : 1;

    // precalc metrics
    let cursorX = x;
    let totalSpanRows = this.rows-1;
    if (alignY=="middle") y-=(this.capheight/2)*unitScale*scaleY;
    else if (alignY=="center") y-=(totalSpanRows/2)*unitScale*scaleY;
    else if (alignY=="baseline") y-=(this.capheight)*unitScale*scaleY;
    else if (alignY=="bottom") y-=totalSpanRows*unitScale*scaleY;
    let baselineY = y + this.baserow * unitScale * scaleY;
    let stepAdvance = letterSpacing * scaleX;
    let boldAdvance = bold ? boldOffset : 0;

    // actual processing:
    let lines = [];
    for (let i = 0; i < txt.length; i++) {
      let ch = txt[i];
      let glyph = this.glyphs[ch] || SLF63.BLANK_GLYPH;
      let strokes = glyph.strokes || [];
      let gMinX = proportional ? glyph.xspan[0] : 0;
      let gMaxX = proportional ? glyph.xspan[1] : (this.cols - 1);
      let gWidth = Math.max(0, gMaxX - gMinX);
      for (let line of strokes) {
        if (line.length < 2) continue;
        let pts = line.map(pt => {
          let shearOffset = italic ? (this.baserow - pt[1]) * italicShear * unitScale * scaleY : 0;
          return [
            cursorX + (pt[0] - gMinX) * unitScale * scaleX + shearOffset,
            baselineY + (pt[1] - this.baserow) * unitScale * scaleY
          ];
        });
        lines.push({ points: pts, char: ch });
        if (bold) {
          let opts = pts.map(pt => ([ pt[0]+boldOffset, pt[1] ]));
          lines.push({ points: opts, char: ch });
        }
      }
      cursorX += gWidth * unitScale * scaleX + boldAdvance + stepAdvance;
    }

    // horizontal alignment is post-processing
    if (alignX === "center" || alignX === "right") {
      let totalWidth = Math.max(0, cursorX - stepAdvance - x);
      let shiftX = alignX === "center" ? -totalWidth / 2 : -totalWidth;
      for (let line of lines) {
        for (let pt of line.points) {
          pt[0] += shiftX;
        }
      }
    }
    
    return lines;
  } // textToPolylines()

  /*
   * THAT'S ABOUT IT FOR THE ACTUAL FONT ITSELF
   * THE REST BELOW IS JUST OPTIONAL "HELPERS"
   */
  
  /**
   * Renders an array of polylines (with p5js).
   * @param lines {array} - Array of polylines to render
   */
  drawPolylines(lines) {
    // or w/o p5js:  ctx.beginPath, ctx.moveTo, ctx.lineTo..., ctx.stroke
    for (let line of lines) {
      beginShape();
      for (let pt of line.points) {
        vertex(pt[0], pt[1]);
      }
      endShape();
    }
  }

  /**
   * Renders a string of text as polylines using the font's glyphs.
   * @param txt {string} - The text string to convert
   * @param x {number} - The x-coordinate for the left of the rendered text
   * @param y {number} - The y-coordinate for the top of the rendered text
   * @param capHeight {number} - The font size in output units (default: 10)
   * @param options {object} - An optional dictionary of various styling options
   *   @see textToPolylines()
   */
  text(txt, x, y, capHeight=10, options={}) {
    let lines = this.textToPolylines(txt, x, y, capHeight, options);
    this.drawPolylines(lines);
  }

}
