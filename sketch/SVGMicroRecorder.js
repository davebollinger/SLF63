/**
 * A VERY _VERY_ __VERY__ ___VERY___ basic SVG recorder.
 * There are a zillion p5js features that it doesn't support.
 * Those that it does support have very little error handling.
 * Plus, the jsdocs are completely unsatisfactory.
 * Not intended for general use, provided as-is, use with caution.
 */
class SVGMicroRecorder {

  constructor(p5inst) {
    this.p5inst = p5inst;
    this.isHooked = false;
    this.isRecording = false;
  }

  begin() {
    if (this.isRecording) return;
    this.texts = [
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${this.p5inst.width} ${this.p5inst.height}">`,
      '  <g fill="none" stroke="#000" stroke-join="round">',
    ];
    this._hook();
    this.isRecording = true;
  }

  end(filename="unnamed") {
    if (!this.isRecording) return;
    this._unhook();
    this.texts.push('  </g>');
    this.texts.push('</svg>');
    this._save(filename.split(".")[0]);
    this.isRecording = false;
  }

  _hook() {
    if (this.isHooked) return;
    this.hooks = {};

    this._override("beginShape", (...args) => {
      this.verts = [];
      this._callhook("beginShape", ...args);
    });
    
    this._override("vertex", (...args) => {
      this.verts.push([args[0],args[1]]);
      this._callhook("vertex", ...args);
    });

    const fmt = (n) => Number(n.toFixed(3));

    this._override("endShape", (...args) => {
      let pts = this.verts.map(pt => `${fmt(pt[0])},${fmt(pt[1])}`).join(" ");
      this.texts.push(`    <polyline points="${pts}" />`);
      this._callhook("endShape", ...args);
    });

    this.isHooked = true;
  }

  _unhook() {
    if (!this.isHooked) return;
    this._underride("beginShape");
    this._underride("vertex");
    this._underride("endShape");
    this.isHooked = false;
  }

  _save(filename) {
    this.p5inst.saveStrings(this.texts, filename, "svg");
  }

  _override(fname, fimpl) {
    let fdesc = Object.getOwnPropertyDescriptor(this.p5inst, fname);
    this.hooks[fname] = { fname, fdesc };;
    let fprop = { value:fimpl, writable:true, configurable:true, enumerable:true };
    Object.defineProperty(this.p5inst, fname, fprop);
  }
  
  _callhook(fname, ...args) {
    this.hooks[fname].fdesc.value(...args);
  }

  _underride(fname) {
    let fdesc = this.hooks[fname].fdesc;
    Object.defineProperty(this.p5inst, fname, fdesc);
  }  

}
