// SLF63
// Single-Line Font code/data for pen-plotter text output.
// (c) 2026 David Bollinger
// MIT License (you should have received a copy of LICENSE.TXT)
//
// NB:  this sketch must be run from a server, even a local
// server (e.g. node), for loadJSON() to function correctly

let fonts = {};
let fontsansi18n;
let svgrec;

async function setup() {
  createCanvas(1000, 550);
  pixelDensity(2);
  fonts = {
    "SANS" : new SLF63(await loadJSON("SLF63_SANS.json")),
    "SMCAP": new SLF63(await loadJSON("SLF63_SMCAP.json")),
    "SERIF": new SLF63(await loadJSON("SLF63_SERIF.json")),
    "OCRY" : new SLF63(await loadJSON("SLF63_OCRY.json")),
    "COMIC": new SLF63(await loadJSON("SLF63_COMIC.json")),
    "HANDY": new SLF63(await loadJSON("SLF63_HANDY.json")),
    "CURVY": new SLF63(await loadJSON("SLF63_CURVY.json")),
    "GEOMY": new SLF63(await loadJSON("SLF63_GEOMY.json")),
    "EUROY": new SLF63(await loadJSON("SLF63_EUROY.json")),
  }; // end of "real" fonts

  // patch a version of SANS with sample unicode diacriticals
  fontsansi18n = new SLF63(await loadJSON("SLF63_SANS.json")); // base
  let jsoni18n = await loadJSON("SLF63_SANSi18n.json"); // patch
  Object.assign(fontsansi18n.glyphs, jsoni18n.glyphs); // base-patched

  // optionally, experimentally:
  //SLF63X.applyJitterPatch();

  svgrec = new SVGMicroRecorder(window);
  noLoop();
}


function draw() {
  background(250);
  stroke(0);
  noFill();

  // sample lines of text:
  let charsSLF = "SLF63";
  let charsHW = "Hello World!";
  let charsUpr = String.fromCharCode(...Array.from({length:26},(_,i)=>i+65));
  let charsLwr = String.fromCharCode(...Array.from({length:26},(_,i)=>i+97));
  let charsFox = "The quick brown fox jumps over the lazy dog.";
  let chars32 = String.fromCharCode(...Array.from({length:32},(_,i)=>i+32));
  let chars64 = String.fromCharCode(...Array.from({length:32},(_,i)=>i+64));
  let chars96 = String.fromCharCode(...Array.from({length:31},(_,i)=>i+96));

  let sans = fonts["SANS"]; // this one is static
  let font = sans; // this one will vary
  let textx=20, texty=20, fontsize=30;

  svgrec.begin();
  
  // LOW-LEVEL
  // think of this as the "layout engine" converting text to polylines using the font glyphs...
  let polylines = font.textToPolylines(charsSLF, textx, texty, fontsize);
  // ...but then once you have the output polylines, what you do with them is up to you
  // ...for example this helper:
  font.drawPolylines(polylines);

  // HIGH-LEVEL
  // where .text() is just a wrapper around
  // .textToPolylines() and .drawPolylines() as above
  texty+=fontsize*1.25; fontsize=20;
  font.text(charsHW, textx, texty, fontsize);
  texty+=fontsize*1.25;

  fontsize = 9;
  for (const [key, font] of Object.entries(fonts)) {
    texty+=fontsize*1.5;
    sans.text(key+":", textx, texty, fontsize);
    font.text(chars32, textx+70, texty, fontsize);
    texty+=fontsize*1.5;
    sans.text(key+":", textx, texty, fontsize);
    font.text(chars64, textx+70, texty, fontsize);
    texty+=fontsize*1.5;
    sans.text(key+":", textx, texty, fontsize);
    font.text(chars96, textx+70, texty, fontsize);
    texty+=fontsize*1;
  }

  font = sans;
  textx=500; texty = 20;
  font.text("STYLING:", textx, texty, fontsize, {bold:true});
  texty+=fontsize*2;
  font.text("I: "+charsFox, textx, texty, fontsize, {italic:true});
  texty+=fontsize*2;
  font.text("B: "+charsFox, textx, texty, fontsize, {bold:true});
  texty+=fontsize*2;
  font.text("BI: "+charsFox, textx, texty, fontsize, {bold:true, italic:true});
  texty+=fontsize*2;
  font.text("Monospaced: 1313 .O.O lLlL !?!? MiMi", textx, texty, fontsize, {proportional:false});
  texty+=fontsize*2;
  font.text("Expanded: AaBbCcDdEe", textx, texty, fontsize, {scaleX:1.5});
  texty+=fontsize*2;
  font.text("Condensed: AaBbCcDdEe", textx, texty, fontsize, {scaleX:0.75, letterSpacing:3});
  texty+=fontsize*2;
  font.text("Slightly Expanded Bold Italic", textx, texty, fontsize, {scaleX:1.25, bold:true, italic:true});
  texty+=fontsize*2;
  font.text("I!Y^: "+charsFox, textx, texty, fontsize, {scaleY:2, italic:true, italicShear:1, letterSpacing:3});
  texty+=fontsize*2;

  texty+=fontsize*3;
  font.text("SIZING:", textx, texty, fontsize, {bold:true});
  texty+=fontsize*2;
  for (let i=12; i>=4; i--) {
    fontsize=i;
    font.text(i+": "+charsUpr, textx, texty, fontsize);
    texty+=fontsize*2;
  }
  fontsize=4;
  font.text("(4 is about the practical limit of legibility.)", textx, texty, fontsize, { letterSpacing:2 });
  texty+=fontsize*2;

  fontsize=9;
  texty+=fontsize*2;
  fontsansi18n.text("Unicode i18n: áåâàäãåčçéêèëğíîïñóôòōõöšßúûùüżž", textx, texty, fontsize);

  fontsize=8;
  textx=500; texty=450;
  font.text("alignX:", textx, texty-20, fontsize, {bold:true});
  textx = 650;
  // draw a reference line() the hard way, because of recorder limitations:
  beginShape(); vertex(textx,texty-20); vertex(textx,texty+10); endShape();
  font.text("left", textx, texty-15, fontsize, {alignX:"left", alignY:"center"});
  font.text("center", textx, texty-5, fontsize, {alignX:"center", alignY:"center"});
  font.text("right", textx, texty+5, fontsize, {alignX:"right", alignY:"center"});
  
  fontsize=8;
  textx=500; texty=500;
  font.text("alignY:", textx, texty-20, fontsize, {bold:true});
  // draw a reference line() the hard way, because of recorder limitations:
  beginShape(); vertex(textx,texty); vertex(textx+455,texty); endShape();
  font.text("top:Yy", textx, texty, fontsize, {alignY:"top"});
  font.text("middle:Yy", textx+90, texty, fontsize, {alignY:"middle" });
  font.text("center:Yy", textx+180, texty, fontsize, {alignY:"center" });
  font.text("baseline:Yy", textx+270, texty, fontsize, {alignY:"baseline" });
  font.text("bottom:Yy", textx+380, texty, fontsize, {alignY:"bottom" });

  svgrec.end("SLF63_example.svg");
  save("SLF63_example.png");
}





