/**
 * SLF63X
 * where the "X" means:  eXtra eXample eXperimental eXploratory eXtensions .. and such
 * i.e. TOTALLLY OPTIONAL "patches" to SLF63
 *      to demonstrate various "tweaks" that might(?) be of interest
 */
class SLF63X {

  
  /**
   * Patches SLF63.text() with a per-vertex sine-based "jitter" (i.e. a semi-random offset)
   * High-frequency sine is "comparable" to random (e.g.: compare freq=1.0 versus freq=0.0001)
   *   but with benefit of being easily repeatable, so that same coords in produce same jitter
   *   offset out (which is useful for connecting ligatures in the CURVY font e.g.)
   *   (raised to **3 to weight distribution toward zero.  optional, per preference)
   * @param freq {number} - The overall sine frequency (default 1)
   * @param ampl {number} - The overall offset amplitude, in output units (default 0.5)
   * @param phasx {number} - The phase of x-offset sine (default 0)
   * @param phasy {number} - The phase of y-offset sine (default 0)
   * @usage:
   *   In setup() add a line like the following (using whatever parameters you wish):
   *   SLF63X.applyJitterPatch();
   *   Jitter will thereafter apply by default to all subsequent calls to .text()
   *   To selectively DIS-able the jitter, pass {jitter:false} as options to .text()
   */
  static applyJitterPatch(freq=1, ampl=0.5, phasx=0, phasy=0) {
    SLF63.prototype.jitterPolylines = function(lines) { // NB: in-place
      for (let line of lines) {
        for (let pt of line.points) {
          let dx = Math.sin((pt[0]*123.456+pt[1]*765.432+phasx)**3*freq)*ampl,
              dy = Math.sin((pt[0]*987.654+pt[1]*345.678+phasy)**3*freq)*ampl;
          pt[0] += dx;
          pt[1] += dy;
        }
      }
    }
    SLF63.prototype._text = SLF63.prototype.text; // save a ref to the original version jic
    SLF63.prototype.text = function(txt, x, y, capHeight=10, options={}) {
      let lines = this.textToPolylines(txt, x, y, capHeight, options);
      if (options.jitter!==false) this.jitterPolylines(lines);
      this.drawPolylines(lines);
    }
  }

  
}
