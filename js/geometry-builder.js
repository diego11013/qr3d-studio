/**
 * QR3D Studio - High-End Watertight 3D Geometry Builder (v3.4.0)
 * Pure JavaScript manifold geometry (zero external CSG dependencies):
 * - Raised (classic single-extruder M600) & Flush Face-Down PEI (0.0 mm, 2-3 layers)
 * - Internal NFC cavity (Ø 25.5 mm × 0.8 mm) via inward-winding cylindrical void shell
 * - 7 Formats: Stand (support-free 68° easel with 45° chamfers), Keychain, Plaque,
 *   Magnetic, Countersunk, Gridfinity (42 mm 1U), Multiboard / Skådis
 * - Unified plate text (top or bottom, max 22 chars) embedded in the QR color body
 * - Purge-optimized 2-3 layer color depth in multicolor .3MF exports
 */
(function(window) {
  'use strict';

  // 5x7 Dot-Matrix Font with Spanish & international characters
  const FONT_5X7 = {
    ' ': [0x00,0x00,0x00,0x00,0x00],
    '!': [0x00,0x00,0x5F,0x00,0x00],
    '¡': [0x00,0x00,0x7D,0x00,0x00],
    '"': [0x00,0x07,0x00,0x07,0x00],
    '#': [0x14,0x7F,0x14,0x7F,0x14],
    '$': [0x24,0x2A,0x7F,0x2A,0x12],
    '%': [0x23,0x13,0x08,0x64,0x62],
    '&': [0x36,0x49,0x55,0x22,0x50],
    "'": [0x00,0x05,0x03,0x00,0x00],
    '(': [0x00,0x1C,0x22,0x41,0x00],
    ')': [0x00,0x41,0x22,0x1C,0x00],
    '*': [0x14,0x08,0x3E,0x08,0x14],
    '+': [0x08,0x08,0x3E,0x08,0x08],
    ',': [0x00,0x50,0x30,0x00,0x00],
    '-': [0x08,0x08,0x08,0x08,0x08],
    '.': [0x00,0x60,0x60,0x00,0x00],
    '/': [0x20,0x10,0x08,0x04,0x02],
    '0': [0x3E,0x51,0x49,0x45,0x3E],
    '1': [0x00,0x42,0x7F,0x40,0x00],
    '2': [0x42,0x61,0x51,0x49,0x46],
    '3': [0x21,0x41,0x45,0x4B,0x31],
    '4': [0x18,0x14,0x12,0x7F,0x10],
    '5': [0x27,0x45,0x45,0x45,0x39],
    '6': [0x3C,0x4A,0x49,0x49,0x30],
    '7': [0x01,0x71,0x09,0x05,0x03],
    '8': [0x36,0x49,0x49,0x49,0x36],
    '9': [0x06,0x49,0x49,0x29,0x1E],
    ':': [0x00,0x36,0x36,0x00,0x00],
    '?': [0x02,0x01,0x51,0x09,0x06],
    '¿': [0x30,0x48,0x45,0x40,0x20],
    '@': [0x32,0x49,0x79,0x41,0x3E],
    'A': [0x7E,0x11,0x11,0x11,0x7E],
    'Á': [0x7E,0x11,0x13,0x11,0x7E],
    'B': [0x7F,0x49,0x49,0x49,0x36],
    'C': [0x3E,0x41,0x41,0x41,0x22],
    'D': [0x7F,0x41,0x41,0x22,0x1C],
    'E': [0x7F,0x49,0x49,0x49,0x41],
    'É': [0x7F,0x49,0x4B,0x49,0x41],
    'F': [0x7F,0x09,0x09,0x09,0x01],
    'G': [0x3E,0x41,0x49,0x49,0x7A],
    'H': [0x7F,0x08,0x08,0x08,0x7F],
    'I': [0x00,0x41,0x7F,0x41,0x00],
    'Í': [0x00,0x41,0x7F,0x43,0x00],
    'J': [0x20,0x40,0x41,0x3F,0x01],
    'K': [0x7F,0x08,0x14,0x22,0x41],
    'L': [0x7F,0x40,0x40,0x40,0x40],
    'M': [0x7F,0x02,0x0C,0x02,0x7F],
    'N': [0x7F,0x04,0x08,0x10,0x7F],
    'Ñ': [0x7F,0x05,0x0A,0x10,0x7F],
    'O': [0x3E,0x41,0x41,0x41,0x3E],
    'Ó': [0x3E,0x41,0x43,0x41,0x3E],
    'P': [0x7F,0x09,0x09,0x09,0x06],
    'Q': [0x3E,0x41,0x51,0x21,0x5E],
    'R': [0x7F,0x09,0x19,0x29,0x46],
    'S': [0x46,0x49,0x49,0x49,0x31],
    'T': [0x01,0x01,0x7F,0x01,0x01],
    'U': [0x3F,0x40,0x40,0x40,0x3F],
    'Ú': [0x3F,0x40,0x42,0x40,0x3F],
    'Ü': [0x3D,0x40,0x40,0x40,0x3D],
    'V': [0x1F,0x20,0x40,0x20,0x1F],
    'W': [0x3F,0x40,0x38,0x40,0x3F],
    'X': [0x63,0x14,0x08,0x14,0x63],
    'Y': [0x07,0x08,0x70,0x08,0x07],
    'Z': [0x61,0x51,0x49,0x45,0x43],
    '★': [0x38,0x3C,0x7F,0x3C,0x38]
  };

  function q3(val) {
    return Math.round(val * 1000) / 1000;
  }

  class MeshBuilder {
    constructor() {
      this.vertices = [];
      this.triangles = [];
    }

    addVertex(x, y, z) {
      this.vertices.push([q3(x), q3(y), q3(z)]);
      return this.vertices.length - 1;
    }

    addTriangle(i1, i2, i3) {
      this.triangles.push([i1, i2, i3]);
    }

    addQuad(i0, i1, i2, i3) {
      this.addTriangle(i0, i1, i2);
      this.addTriangle(i0, i2, i3);
    }

    /**
     * Adds an axis-aligned closed solid box
     */
    addBox(xMin, xMax, yMin, yMax, zMin, zMax) {
      if (xMin >= xMax || yMin >= yMax || zMin >= zMax) return;
      const v0 = this.addVertex(xMin, yMin, zMin);
      const v1 = this.addVertex(xMax, yMin, zMin);
      const v2 = this.addVertex(xMax, yMax, zMin);
      const v3 = this.addVertex(xMin, yMax, zMin);

      const v4 = this.addVertex(xMin, yMin, zMax);
      const v5 = this.addVertex(xMax, yMin, zMax);
      const v6 = this.addVertex(xMax, yMax, zMax);
      const v7 = this.addVertex(xMin, yMax, zMax);

      this.addQuad(v0, v3, v2, v1); // -Z
      this.addQuad(v4, v5, v6, v7); // +Z
      this.addQuad(v0, v1, v5, v4); // -Y
      this.addQuad(v2, v3, v7, v6); // +Y
      this.addQuad(v3, v0, v4, v7); // -X
      this.addQuad(v1, v2, v6, v5); // +X
    }

    /**
     * Adds an 8-sided chamfered / rounded rectangular prism
     */
    addRoundedBox(xMin, xMax, yMin, yMax, chamfer, zMin, zMax) {
      const c = Math.min(chamfer, (xMax - xMin) * 0.25, (yMax - yMin) * 0.25);
      if (c <= 0.05) {
        this.addBox(xMin, xMax, yMin, yMax, zMin, zMax);
        return;
      }
      const x0 = xMin + c, x1 = xMax - c;
      const y0 = yMin + c, y1 = yMax - c;

      const b0 = this.addVertex(x0, yMin, zMin);
      const b1 = this.addVertex(x1, yMin, zMin);
      const b2 = this.addVertex(xMax, y0, zMin);
      const b3 = this.addVertex(xMax, y1, zMin);
      const b4 = this.addVertex(x1, yMax, zMin);
      const b5 = this.addVertex(x0, yMax, zMin);
      const b6 = this.addVertex(xMin, y1, zMin);
      const b7 = this.addVertex(xMin, y0, zMin);

      const t0 = this.addVertex(x0, yMin, zMax);
      const t1 = this.addVertex(x1, yMin, zMax);
      const t2 = this.addVertex(xMax, y0, zMax);
      const t3 = this.addVertex(xMax, y1, zMax);
      const t4 = this.addVertex(x1, yMax, zMax);
      const t5 = this.addVertex(x0, yMax, zMax);
      const t6 = this.addVertex(xMin, y1, zMax);
      const t7 = this.addVertex(xMin, y0, zMax);

      const bCenter = this.addVertex((xMin + xMax) / 2, (yMin + yMax) / 2, zMin);
      this.addTriangle(bCenter, b1, b0);
      this.addTriangle(bCenter, b2, b1);
      this.addTriangle(bCenter, b3, b2);
      this.addTriangle(bCenter, b4, b3);
      this.addTriangle(bCenter, b5, b4);
      this.addTriangle(bCenter, b6, b5);
      this.addTriangle(bCenter, b7, b6);
      this.addTriangle(bCenter, b0, b7);

      const tCenter = this.addVertex((xMin + xMax) / 2, (yMin + yMax) / 2, zMax);
      this.addTriangle(tCenter, t0, t1);
      this.addTriangle(tCenter, t1, t2);
      this.addTriangle(tCenter, t2, t3);
      this.addTriangle(tCenter, t3, t4);
      this.addTriangle(tCenter, t4, t5);
      this.addTriangle(tCenter, t5, t6);
      this.addTriangle(tCenter, t6, t7);
      this.addTriangle(tCenter, t7, t0);

      this.addQuad(b0, b1, t1, t0);
      this.addQuad(b1, b2, t2, t1);
      this.addQuad(b2, b3, t3, t2);
      this.addQuad(b3, b4, t4, t3);
      this.addQuad(b4, b5, t5, t4);
      this.addQuad(b5, b6, t6, t5);
      this.addQuad(b6, b7, t7, t6);
      this.addQuad(b7, b0, t0, t7);
    }

    /**
     * Adds a closed cylinder along Z axis (outward normals)
     */
    addCylinder(cx, cy, r, zMin, zMax, segments = 16) {
      if (r <= 0 || zMin >= zMax) return;
      const botCenter = this.addVertex(cx, cy, zMin);
      const topCenter = this.addVertex(cx, cy, zMax);
      const botRing = [], topRing = [];

      for (let i = 0; i < segments; i++) {
        const theta = (i / segments) * Math.PI * 2;
        const x = cx + Math.cos(theta) * r;
        const y = cy + Math.sin(theta) * r;
        botRing.push(this.addVertex(x, y, zMin));
        topRing.push(this.addVertex(x, y, zMax));
      }

      for (let i = 0; i < segments; i++) {
        const next = (i + 1) % segments;
        this.addTriangle(botCenter, botRing[next], botRing[i]);
        this.addTriangle(topCenter, topRing[i], topRing[next]);
        this.addQuad(botRing[i], botRing[next], topRing[next], topRing[i]);
      }
    }

    /**
     * Adds a closed internal cylindrical void shell (inward-pointing normals).
     * When strictly enclosed inside a solid plate, slicers carve a sealed internal pocket
     * (bottom lid + annular ring with Ø hole + top lid) with zero CSG overhead.
     */
    addInternalCavityCylinder(cx, cy, r, zMin, zMax, segments = 36) {
      if (r <= 0 || zMin >= zMax) return;
      const botCenter = this.addVertex(cx, cy, zMin);
      const topCenter = this.addVertex(cx, cy, zMax);
      const botRing = [], topRing = [];

      for (let i = 0; i < segments; i++) {
        const theta = (i / segments) * Math.PI * 2;
        const x = cx + Math.cos(theta) * r;
        const y = cy + Math.sin(theta) * r;
        botRing.push(this.addVertex(x, y, zMin));
        topRing.push(this.addVertex(x, y, zMax));
      }

      for (let i = 0; i < segments; i++) {
        const next = (i + 1) % segments;
        // Reverse winding of addCylinder so normals point strictly into the void
        this.addTriangle(botCenter, botRing[i], botRing[next]);       // +Z (up into cavity)
        this.addTriangle(topCenter, topRing[next], topRing[i]);       // -Z (down into cavity)
        this.addQuad(botRing[next], botRing[i], topRing[i], topRing[next]); // radially inward
      }
    }

    /**
     * Adds a closed annular ring (cylinder with central hole)
     */
    addHollowCylinder(cx, cy, rOuter, rInner, zMin, zMax, segments = 24) {
      if (rOuter <= rInner || rInner <= 0 || zMin >= zMax) return;
      const botOut = [], botIn = [];
      const topOut = [], topIn = [];

      for (let i = 0; i < segments; i++) {
        const theta = (i / segments) * Math.PI * 2;
        const cos = Math.cos(theta), sin = Math.sin(theta);
        botOut.push(this.addVertex(cx + cos * rOuter, cy + sin * rOuter, zMin));
        botIn.push(this.addVertex(cx + cos * rInner, cy + sin * rInner, zMin));
        topOut.push(this.addVertex(cx + cos * rOuter, cy + sin * rOuter, zMax));
        topIn.push(this.addVertex(cx + cos * rInner, cy + sin * rInner, zMax));
      }

      for (let i = 0; i < segments; i++) {
        const next = (i + 1) % segments;
        this.addQuad(botOut[next], botOut[i], botIn[i], botIn[next]);
        this.addQuad(topOut[i], topOut[next], topIn[next], topIn[i]);
        this.addQuad(botOut[i], botOut[next], topOut[next], topOut[i]);
        this.addQuad(botIn[next], botIn[i], topIn[i], topIn[next]);
      }
    }

    /**
     * Adds a closed watertight Allen Hex Socket Screw Head (outer ring + inner closed hex prism)
     */
    addScrewHead(cx, cy, rOuter, rHex, zMin, zMax) {
      const bezelZ = zMax + 0.35;
      const recessZ = Math.max(zMin + 0.25, zMax - 0.7);
      this.addHollowCylinder(cx, cy, rOuter, rHex, zMin, bezelZ, 20);
      // Closed hex core so there are zero boundary edges (strict 2-manifold)
      this.addCylinder(cx, cy, rHex, zMin, recessZ, 6);
    }

    /**
     * Adds a single closed rounded-corner solid base plate shell (zero internal seams)
     */
    addRoundedPlate(w, h, r, zMin, zMax, cornerSegments = 8) {
      const cr = Math.min(r, w * 0.25, h * 0.25);
      const x0 = cr, x1 = w - cr;
      const y0 = cr, y1 = h - cr;

      const corners = [
        { cx: x0, cy: y0, startAngle: Math.PI, endAngle: Math.PI * 1.5 },
        { cx: x1, cy: y0, startAngle: Math.PI * 1.5, endAngle: Math.PI * 2 },
        { cx: x1, cy: y1, startAngle: 0, endAngle: Math.PI * 0.5 },
        { cx: x0, cy: y1, startAngle: Math.PI * 0.5, endAngle: Math.PI }
      ];

      const botRing = [];
      const topRing = [];
      for (const c of corners) {
        for (let i = 0; i <= cornerSegments; i++) {
          const theta = c.startAngle + (i / cornerSegments) * (c.endAngle - c.startAngle);
          const x = c.cx + Math.cos(theta) * cr;
          const y = c.cy + Math.sin(theta) * cr;
          botRing.push(this.addVertex(x, y, zMin));
          topRing.push(this.addVertex(x, y, zMax));
        }
      }

      const n = botRing.length;
      const botCenter = this.addVertex(w / 2, h / 2, zMin);
      const topCenter = this.addVertex(w / 2, h / 2, zMax);

      for (let i = 0; i < n; i++) {
        const next = (i + 1) % n;
        this.addTriangle(botCenter, botRing[next], botRing[i]);
        this.addTriangle(topCenter, topRing[i], topRing[next]);
        this.addQuad(botRing[i], botRing[next], topRing[next], topRing[i]);
      }
    }

    /**
     * Extrudes a strictly convex CCW polygon in the (y, z) plane along X.
     * xPairs can be [xMin, xMax] or per-vertex [[xL_i, xR_i], ...] for 45° side tapers.
     */
    addExtrudedPolygonYZ(ptsYZ, xPairs) {
      const n = ptsYZ.length;
      if (n < 3) return;
      const perVertex = Array.isArray(xPairs[0]);

      const left = [];
      const right = [];
      let sumXL = 0, sumXR = 0, sumY = 0, sumZ = 0;

      for (let i = 0; i < n; i++) {
        const y = ptsYZ[i][0];
        const z = ptsYZ[i][1];
        const xL = perVertex ? xPairs[i][0] : xPairs[0];
        const xR = perVertex ? xPairs[i][1] : xPairs[1];
        left.push(this.addVertex(xL, y, z));
        right.push(this.addVertex(xR, y, z));
        sumXL += xL;
        sumXR += xR;
        sumY += y;
        sumZ += z;
      }

      if (n === 3) {
        // Triangles are always strictly planar even with tapered X widths
        this.addTriangle(right[0], right[1], right[2]);
        this.addTriangle(left[0], left[2], left[1]);
      } else {
        const rCenter = this.addVertex(sumXR / n, sumY / n, sumZ / n);
        const lCenter = this.addVertex(sumXL / n, sumY / n, sumZ / n);
        for (let i = 0; i < n; i++) {
          const next = (i + 1) % n;
          this.addTriangle(rCenter, right[i], right[next]);
          this.addTriangle(lCenter, left[next], left[i]);
        }
      }

      for (let i = 0; i < n; i++) {
        const next = (i + 1) % n;
        this.addQuad(left[i], left[next], right[next], right[i]);
      }
    }

    /**
     * Adds an extruded 3D faceted 5-pointed star (flat coplanar top when flatTop=true)
     */
    addStar(cx, cy, rOuter, rInner, zMin, zMax, flatTop = false) {
      const points = 5;
      const botVerts = [], topVerts = [];

      for (let i = 0; i < points * 2; i++) {
        const r = (i % 2 === 0) ? rOuter : rInner;
        const angle = (i / (points * 2)) * Math.PI * 2 - Math.PI / 2;
        const x = cx + Math.cos(angle) * r;
        const y = cy + Math.sin(angle) * r;
        botVerts.push(this.addVertex(x, y, zMin));
        topVerts.push(this.addVertex(x, y, zMax));
      }

      const botCenter = this.addVertex(cx, cy, zMin);
      const topApex = this.addVertex(cx, cy, flatTop ? zMax : zMax + 0.35);
      const n = points * 2;

      for (let i = 0; i < n; i++) {
        const next = (i + 1) % n;
        this.addTriangle(botCenter, botVerts[next], botVerts[i]);
        this.addTriangle(topApex, topVerts[i], topVerts[next]);
        this.addQuad(botVerts[i], botVerts[next], topVerts[next], topVerts[i]);
      }
    }

    /**
     * Adds high-detail restaurant cutlery emblem (Tenedor + Cuchillo)
     */
    addCutleryIcon(cx, cy, scale, zMin, zMax) {
      const s = scale;
      // Tenedor (Left)
      const fx = cx - 3.2 * s;
      this.addBox(fx - 0.45 * s, fx + 0.45 * s, cy - 4.5 * s, cy + 0.2 * s, zMin, zMax);
      this.addBox(fx - 1.3 * s, fx + 1.3 * s, cy + 0.2 * s, cy + 1.4 * s, zMin, zMax);
      this.addBox(fx - 1.3 * s, fx - 0.7 * s, cy + 1.4 * s, cy + 4.5 * s, zMin, zMax);
      this.addBox(fx - 0.3 * s, fx + 0.3 * s, cy + 1.4 * s, cy + 4.5 * s, zMin, zMax);
      this.addBox(fx + 0.7 * s, fx + 1.3 * s, cy + 1.4 * s, cy + 4.5 * s, zMin, zMax);

      // Cuchillo (Right)
      const kx = cx + 3.2 * s;
      this.addBox(kx - 0.45 * s, kx + 0.45 * s, cy - 4.5 * s, cy + 0.2 * s, zMin, zMax);
      this.addBox(kx - 0.45 * s, kx + 0.95 * s, cy + 0.2 * s, cy + 4.5 * s, zMin, zMax);
      this.addBox(kx - 0.95 * s, kx - 0.45 * s, cy + 0.8 * s, cy + 3.8 * s, zMin, zMax);
    }

    /**
     * Extrudes text using 5x7 dot-matrix font into closed 3D pixel boxes
     */
    addText(text, startX, startY, pixelSize, zMin, zMax) {
      const upper = (text || '').toUpperCase();
      let curX = startX;
      for (let i = 0; i < upper.length; i++) {
        const ch = upper[i];
        const cols = FONT_5X7[ch] || FONT_5X7[' '];
        for (let colIdx = 0; colIdx < 5; colIdx++) {
          const colByte = cols[colIdx] || 0;
          for (let rowIdx = 0; rowIdx < 7; rowIdx++) {
            if ((colByte & (1 << rowIdx)) !== 0) {
              const px = curX + colIdx * pixelSize;
              const py = startY - rowIdx * pixelSize;
              this.addBox(px, px + pixelSize * 0.92, py, py + pixelSize * 0.92, zMin, zMax);
            }
          }
        }
        curX += 6 * pixelSize;
      }
    }
  }

  /**
   * Pure rigid orientation-preserving transform (det = +1) returning a cloned mesh
   */
  function transformMesh(mesh, mapVertex) {
    const newVerts = new Array(mesh.vertices.length);
    for (let i = 0; i < mesh.vertices.length; i++) {
      const v = mesh.vertices[i];
      const out = mapVertex(v[0], v[1], v[2]);
      newVerts[i] = [q3(out[0]), q3(out[1]), q3(out[2])];
    }
    const newTris = new Array(mesh.triangles.length);
    for (let i = 0; i < mesh.triangles.length; i++) {
      const t = mesh.triangles[i];
      newTris[i] = [t[0], t[1], t[2]];
    }
    return { vertices: newVerts, triangles: newTris };
  }

  function getMinZ(meshA, meshB) {
    let minZ = Infinity;
    for (let i = 0; i < meshA.vertices.length; i++) {
      if (meshA.vertices[i][2] < minZ) minZ = meshA.vertices[i][2];
    }
    for (let i = 0; i < meshB.vertices.length; i++) {
      if (meshB.vertices[i][2] < minZ) minZ = meshB.vertices[i][2];
    }
    return minZ === Infinity ? 0 : minZ;
  }

  function splitIntoLines(text, maxCharsPerLine) {
    if (text.includes('\n')) {
      return text.split('\n').map(s => s.trim()).filter(Boolean);
    }
    const words = text.split(/\s+/);
    if (words.length <= 1) return [text];

    const lines = [];
    let currentLine = words[0];
    for (let i = 1; i < words.length; i++) {
      const word = words[i];
      if ((currentLine + ' ' + word).length <= maxCharsPerLine) {
        currentLine += ' ' + word;
      } else {
        lines.push(currentLine);
        currentLine = word;
      }
    }
    lines.push(currentLine);
    return lines;
  }

  function getFittedTextLayout(text, plateW, availableHeight, userScale = 1.0) {
    const raw = (text || '').trim();
    if (!raw) return null;

    const marginX = plateW <= 44 ? 3.5 : 5.0;
    const maxW = plateW - marginX * 2;
    const maxCharsPerLine = plateW <= 44 ? 10 : Math.max(10, Math.ceil(raw.length / 2) + 2);
    const lines = raw.length <= (plateW <= 44 ? 9 : 13) && !raw.includes('\n')
      ? [raw]
      : splitIntoLines(raw, maxCharsPerLine);

    let maxCols = 0;
    for (const l of lines) maxCols = Math.max(maxCols, l.length * 6 - 1);
    maxCols = Math.max(1, maxCols);

    const lineCount = lines.length;
    const autoSize = Math.min(maxW / maxCols, availableHeight / (lineCount * 8.2), plateW <= 44 ? 0.68 : 0.92);

    let scaledSize = autoSize * (userScale || 1.0);
    scaledSize = Math.min(scaledSize, maxW / maxCols, availableHeight / (lineCount * 7.8));
    scaledSize = Math.max(0.32, scaledSize);

    return {
      lines: lines,
      pixelSize: scaledSize
    };
  }

  function renderTextBlock(mesh, text, plateW, areaMinY, areaMaxY, zMin, zMax, userScale) {
    const availableH = Math.max(6, areaMaxY - areaMinY);
    const layout = getFittedTextLayout(text, plateW, availableH, userScale);
    if (!layout || !layout.lines || layout.lines.length === 0) return;

    const pSize = layout.pixelSize;
    const lCount = layout.lines.length;
    const lSpacing = 8.2 * pSize;
    const totalH = 7 * pSize + (lCount - 1) * lSpacing;
    const centerY = (areaMinY + areaMaxY) / 2;
    let lineTopY = centerY + totalH / 2 - pSize;

    for (let i = 0; i < lCount; i++) {
      const line = layout.lines[i];
      const lineWidth = (line.length * 6 - 1) * pSize;
      const startX = (plateW - lineWidth) / 2;
      mesh.addText(line, startX, lineTopY, pSize, zMin, zMax);
      lineTopY -= lSpacing;
    }
  }

  const GeometryBuilder = {
    /**
     * Builds canonical preview meshes (baseMesh, reliefMesh) plus bed-grounded
     * export meshes (exportBaseMesh, exportReliefMesh) and exact NFC pause metadata.
     */
    build3DModel: function(options) {
      const format = options.objectFormat || 'stand';
      const printStyle = options.printStyle === 'flush' ? 'flush' : 'raised';
      const isFlush = (printStyle === 'flush');
      const flushDepth = Math.max(0.4, Math.min(0.8, options.flushDepth !== undefined ? parseFloat(options.flushDepth) : 0.6));
      const nfcEnabled = Boolean(options.nfcEnabled);

      const rawBaseThickness = Math.max(1.6, Math.min(4.8, options.baseThickness !== undefined ? parseFloat(options.baseThickness) : 2.4));
      // Internal NFC slot: 1.0 mm front wall + 0.8 mm cavity + >= 0.8 mm back wall => >= 2.6 mm
      const effectiveBaseThickness = nfcEnabled ? Math.max(2.6, rawBaseThickness) : rawBaseThickness;
      const reliefHeight = isFlush
        ? 0.0
        : Math.max(0.6, Math.min(2.4, options.reliefHeight !== undefined ? parseFloat(options.reliefHeight) : 1.4));

      const reliefZMin = isFlush ? q3(effectiveBaseThickness - flushDepth) : q3(effectiveBaseThickness);
      const reliefZMax = isFlush ? q3(effectiveBaseThickness) : q3(effectiveBaseThickness + reliefHeight);
      const totalZ = reliefZMax;

      const shape = options.moduleShape || 'square';
      const textScale = options.textScale !== undefined ? options.textScale : 1.0;

      // Unified Plate Text (max 22 chars, Top or Bottom) with backward-compatible fallback
      let topText = '';
      let bottomText = '';
      if (options.plateText !== undefined) {
        const cleanPlateText = String(options.plateText || '').trim().slice(0, 22);
        const pos = options.plateTextPos === 'top' ? 'top' : 'bottom';
        if (cleanPlateText) {
          if (pos === 'top') topText = cleanPlateText;
          else bottomText = cleanPlateText;
        }
      } else {
        topText = String(options.topText || '').trim();
        bottomText = String(options.bottomText || '').trim();
      }

      const hasTopText = topText.length > 0;
      const hasBottomText = bottomText.length > 0;

      // Zero wasted space when text is empty
      let plateW = 76;
      let qrAreaSize = 56;
      let qrMarginX = 10;
      let bottomMarginY = hasBottomText ? 20 : 10;
      let topMarginY = hasTopText ? 20 : 10;
      let cornerRadius = 4.5;

      if (format === 'keychain') {
        plateW = 50;
        qrAreaSize = 36;
        qrMarginX = 7;
        bottomMarginY = hasBottomText ? 15 : 7;
        topMarginY = hasTopText ? 15 : 7;
        cornerRadius = 3.5;
      } else if (format === 'gridfinity') {
        plateW = 42;
        qrAreaSize = 32;
        qrMarginX = 5;
        bottomMarginY = hasBottomText ? 14 : 5;
        topMarginY = hasTopText ? 14 : 5;
        cornerRadius = 3.0;
      }

      const plateH = qrAreaSize + bottomMarginY + topMarginY;
      const qrMarginY = bottomMarginY;

      const baseMesh = new MeshBuilder();
      const reliefMesh = new MeshBuilder();

      // 1. Primary Single-Shell Rounded Base Plate (0 internal seams)
      baseMesh.addRoundedPlate(plateW, plateH, cornerRadius, 0, effectiveBaseThickness, 8);

      // 2. Optional Sealed Internal NFC Cavity (NTAG213 / NTAG215: Ø 25.5 mm × 0.8 mm)
      const nfcRadius = 12.75;
      const nfcHeight = 0.8;
      const nfcFrontWall = 1.0;
      const nfcCenterX = qrMarginX + qrAreaSize / 2;
      const nfcCenterY = qrMarginY + qrAreaSize / 2;
      const cavityZMax = q3(effectiveBaseThickness - nfcFrontWall);
      const cavityZMin = q3(cavityZMax - nfcHeight);

      if (nfcEnabled) {
        baseMesh.addInternalCavityCylinder(nfcCenterX, nfcCenterY, nfcRadius, cavityZMin, cavityZMax, 36);
      }

      // 3. Format-Specific Functional Mounts (Support-Free & Manifold)
      const deg68 = (68 * Math.PI) / 180;
      const cos68 = Math.cos(deg68);
      const sin68 = Math.sin(deg68);
      const cot68 = cos68 / sin68; // ~0.404026

      if (format === 'keychain') {
        const ringCenterX = plateW / 2;
        const ringCenterY = plateH + 7;
        baseMesh.addHollowCylinder(ringCenterX, ringCenterY, 7.5, 3.8, 0, effectiveBaseThickness, 24);
        baseMesh.addBox(ringCenterX - 7.5, ringCenterX + 7.5, plateH - 2, plateH + 2, 0, effectiveBaseThickness);
      } else if (format === 'stand') {
        // Redesigned Support-Free 68° Inclined Easel Stand with 45° back slope & tapered sides
        const footDepth = 26.0;
        const yHeel = footDepth * cot68; // ~10.505 mm
        const yTop = yHeel + footDepth + 0.35; // exact 45° back slope ending inside plate

        // Rear wedge anchored strictly inside plate (z = 0.35) to eliminate shared knife-edges
        baseMesh.addExtrudedPolygonYZ(
          [
            [0.4, 0.35],
            [yHeel, -footDepth],
            [yTop, 0.35]
          ],
          [
            [7, plateW - 7],
            [13, plateW - 13],
            [7, plateW - 7]
          ]
        );

        // Coplanar bottom-front foot bevel so front edge & rear heel rest flat on z' = 0 at 68°
        baseMesh.addExtrudedPolygonYZ(
          [
            [0, 0],
            [0.35, 0],
            [0.35, effectiveBaseThickness],
            [0, effectiveBaseThickness],
            [-effectiveBaseThickness * cot68, effectiveBaseThickness]
          ],
          [7, plateW - 7]
        );

        if (!isFlush) {
          reliefMesh.addScrewHead(4.8, 4.8, 2.5, 1.15, reliefZMin, reliefZMax);
          reliefMesh.addScrewHead(plateW - 4.8, 4.8, 2.5, 1.15, reliefZMin, reliefZMax);
          reliefMesh.addScrewHead(4.8, plateH - 4.8, 2.5, 1.15, reliefZMin, reliefZMax);
          reliefMesh.addScrewHead(plateW - 4.8, plateH - 4.8, 2.5, 1.15, reliefZMin, reliefZMax);
        }
      } else if (format === 'gridfinity') {
        // 42 mm (1U) Gridfinity front label with support-free 45° rear dovetail clip + stabilizer
        const yClip = Math.max(18, Math.min(plateH - 12, plateH * 0.60));
        baseMesh.addExtrudedPolygonYZ(
          [
            [yClip - 5.5, 0],
            [yClip - 8.1, -2.6],
            [yClip + 8.1, -2.6],
            [yClip + 5.5, 0]
          ],
          [5, plateW - 5]
        );

        const yStab = 8.0;
        baseMesh.addExtrudedPolygonYZ(
          [
            [yStab - 2.0, 0],
            [yStab - 4.0, -2.6],
            [yStab + 4.0, -2.6],
            [yStab + 2.0, 0]
          ],
          [6, plateW - 6]
        );
      } else if (format === 'multiboard') {
        // Standard 40 mm pitch Multiboard / Skådis tool-free rear locking hooks + anti-tilt pads
        const hookCenters = [plateW / 2 - 20, plateW / 2 + 20];
        const hookHalfW = 2.3; // 4.6 mm wide peg
        const yTop = plateH - 15;
        const yPad = 14;

        for (const hx of hookCenters) {
          // Standoff stem with 45° upper gusset
          baseMesh.addExtrudedPolygonYZ(
            [
              [yTop - 5.0, 0],
              [yTop - 5.0, -5.6],
              [yTop, -5.6],
              [yTop + 4.0, 0]
            ],
            [hx - hookHalfW, hx + hookHalfW]
          );
          // Downward locking hook with 45° insertion bevel (overlaps stem by 0.4 mm — zero shared edge)
          baseMesh.addExtrudedPolygonYZ(
            [
              [yTop - 11.0, -5.2],
              [yTop - 8.5, -8.1],
              [yTop, -8.1],
              [yTop, -5.2]
            ],
            [hx - hookHalfW, hx + hookHalfW]
          );
          // Lower 45°-chamfered anti-tilt standoff pad
          baseMesh.addExtrudedPolygonYZ(
            [
              [yPad - 3.0, 0],
              [yPad - 5.0, -5.6],
              [yPad + 5.0, -5.6],
              [yPad + 3.0, 0]
            ],
            [hx - 3.5, hx + 3.5]
          );
        }
      } else if (format === 'magnetic') {
        if (!isFlush) {
          reliefMesh.addScrewHead(4.8, 4.8, 2.5, 1.15, reliefZMin, reliefZMax);
          reliefMesh.addScrewHead(plateW - 4.8, 4.8, 2.5, 1.15, reliefZMin, reliefZMax);
          reliefMesh.addScrewHead(4.8, plateH - 4.8, 2.5, 1.15, reliefZMin, reliefZMax);
          reliefMesh.addScrewHead(plateW - 4.8, plateH - 4.8, 2.5, 1.15, reliefZMin, reliefZMax);
        }
        const is10mm = (options.magnetSize === '10x2');
        const magR = is10mm ? 5.3 : 3.3;
        const magMargin = is10mm ? 12 : 9;
        baseMesh.addHollowCylinder(magMargin, magMargin, magR + 1.2, magR, -1.8, 0, 20);
        baseMesh.addHollowCylinder(plateW - magMargin, magMargin, magR + 1.2, magR, -1.8, 0, 20);
        baseMesh.addHollowCylinder(magMargin, plateH - magMargin, magR + 1.2, magR, -1.8, 0, 20);
        baseMesh.addHollowCylinder(plateW - magMargin, plateH - magMargin, magR + 1.2, magR, -1.8, 0, 20);
      } else if (format === 'countersunk') {
        const holeR = 2.1;
        const chamferR = 3.6;
        const screwMargin = 5.2;
        if (isFlush) {
          // Coplanar corner marker rings in QR color body (0.0 mm protrusion)
          reliefMesh.addHollowCylinder(screwMargin, screwMargin, chamferR, holeR, reliefZMin, reliefZMax, 18);
          reliefMesh.addHollowCylinder(plateW - screwMargin, screwMargin, chamferR, holeR, reliefZMin, reliefZMax, 18);
          reliefMesh.addHollowCylinder(screwMargin, plateH - screwMargin, chamferR, holeR, reliefZMin, reliefZMax, 18);
          reliefMesh.addHollowCylinder(plateW - screwMargin, plateH - screwMargin, chamferR, holeR, reliefZMin, reliefZMax, 18);
        } else {
          // Raised base-colored collars keep filament swaps to 1 in single-extruder mode
          baseMesh.addHollowCylinder(screwMargin, screwMargin, chamferR, holeR, effectiveBaseThickness, effectiveBaseThickness + 0.45, 18);
          baseMesh.addHollowCylinder(plateW - screwMargin, screwMargin, chamferR, holeR, effectiveBaseThickness, effectiveBaseThickness + 0.45, 18);
          baseMesh.addHollowCylinder(screwMargin, plateH - screwMargin, chamferR, holeR, effectiveBaseThickness, effectiveBaseThickness + 0.45, 18);
          baseMesh.addHollowCylinder(plateW - screwMargin, plateH - screwMargin, chamferR, holeR, effectiveBaseThickness, effectiveBaseThickness + 0.45, 18);
        }
      } else {
        // Standard Wall Plaque
        if (!isFlush) {
          reliefMesh.addScrewHead(4.8, 4.8, 2.5, 1.15, reliefZMin, reliefZMax);
          reliefMesh.addScrewHead(plateW - 4.8, 4.8, 2.5, 1.15, reliefZMin, reliefZMax);
          reliefMesh.addScrewHead(4.8, plateH - 4.8, 2.5, 1.15, reliefZMin, reliefZMax);
          reliefMesh.addScrewHead(plateW - 4.8, plateH - 4.8, 2.5, 1.15, reliefZMin, reliefZMax);
        }
      }

      // 4. QR Modules (ISO/IEC 18004 Scannable, purge-optimized depth [reliefZMin, reliefZMax])
      const matrixObj = options.matrixObj || window.QRGenerator.generateMatrix(options.text, options.centerEmoji ? 'H' : 'Q');
      const matrix = matrixObj.matrix;
      const count = matrixObj.size;
      const moduleSize = qrAreaSize / count;

      const hasCenter = Boolean(options.centerEmoji && options.centerEmoji.trim().length > 0);
      const centerReserve = hasCenter ? Math.floor(count * 0.24) : 0;
      const centerStart = Math.floor((count - centerReserve) / 2);
      const centerEnd = centerStart + centerReserve;

      function isFinder(r, c) {
        if (r <= 6 && c <= 6) return true;
        if (r <= 6 && c >= count - 7) return true;
        if (r >= count - 7 && c <= 6) return true;
        return false;
      }

      for (let r = 0; r < count; r++) {
        for (let c = 0; c < count; c++) {
          if (!matrix[r][c]) continue;
          if (centerReserve > 0 && r >= centerStart && r < centerEnd && c >= centerStart && c < centerEnd) {
            continue;
          }

          const mx = qrMarginX + c * moduleSize;
          const my = qrMarginY + (count - 1 - r) * moduleSize;

          if (isFinder(r, c)) {
            const ov = 0.008;
            reliefMesh.addBox(mx - ov, mx + moduleSize + ov, my - ov, my + moduleSize + ov, reliefZMin, reliefZMax);
          } else if (shape === 'rounded' || shape === 'dots') {
            const gap = moduleSize * 0.015;
            const chamfer = moduleSize * 0.22;
            reliefMesh.addRoundedBox(mx + gap, mx + moduleSize - gap, my + gap, my + moduleSize - gap, chamfer, reliefZMin, reliefZMax);
          } else {
            const gap = moduleSize * 0.02;
            reliefMesh.addBox(mx + gap, mx + moduleSize - gap, my + gap, my + moduleSize - gap, reliefZMin, reliefZMax);
          }
        }
      }

      // 5. Center Emblem (strictly in reliefMesh — zero extra baseMesh layers above base!)
      if (hasCenter) {
        const qrCenterX = qrMarginX + qrAreaSize / 2;
        const qrCenterY = qrMarginY + qrAreaSize / 2;
        const badgeRadius = (centerReserve * moduleSize) * 0.52;
        const emoji = options.centerEmoji.trim();
        const iconZMax = isFlush ? reliefZMax : q3(reliefZMax + 0.2);

        reliefMesh.addHollowCylinder(qrCenterX, qrCenterY, badgeRadius, badgeRadius - Math.min(1.0, badgeRadius * 0.2), reliefZMin, isFlush ? reliefZMax : q3(reliefZMax + 0.15), 28);

        if (emoji === '🍽️') {
          reliefMesh.addCutleryIcon(qrCenterX, qrCenterY, badgeRadius / 8.5, reliefZMin, iconZMax);
        } else if (emoji === '⭐') {
          reliefMesh.addStar(qrCenterX, qrCenterY, badgeRadius * 0.68, badgeRadius * 0.30, reliefZMin, iconZMax, isFlush);
        } else if (emoji === '📶') {
          const iconR = badgeRadius * 0.65;
          reliefMesh.addCylinder(qrCenterX, qrCenterY - iconR * 0.4, iconR * 0.18, reliefZMin, iconZMax, 14);
          reliefMesh.addHollowCylinder(qrCenterX, qrCenterY - iconR * 0.4, iconR * 0.52, iconR * 0.36, reliefZMin, iconZMax, 18);
          reliefMesh.addHollowCylinder(qrCenterX, qrCenterY - iconR * 0.4, iconR * 0.88, iconR * 0.72, reliefZMin, iconZMax, 20);
        } else if (emoji === '☕') {
          const s = badgeRadius / 8.0;
          reliefMesh.addBox(qrCenterX - 3.8 * s, qrCenterX + 2.5 * s, qrCenterY - 3.8 * s, qrCenterY + 2.5 * s, reliefZMin, iconZMax);
          reliefMesh.addHollowCylinder(qrCenterX + 2.5 * s, qrCenterY - 0.6 * s, 2.4 * s, 1.4 * s, reliefZMin, iconZMax, 16);
          reliefMesh.addBox(qrCenterX - 2.2 * s, qrCenterX - 1.2 * s, qrCenterY + 3.2 * s, qrCenterY + 5.2 * s, reliefZMin, iconZMax);
          reliefMesh.addBox(qrCenterX + 0.2 * s, qrCenterX + 1.2 * s, qrCenterY + 3.2 * s, qrCenterY + 5.2 * s, reliefZMin, iconZMax);
        } else if (emoji === '📷') {
          const s = badgeRadius / 8.0;
          reliefMesh.addRoundedBox(qrCenterX - 4.5 * s, qrCenterX + 4.5 * s, qrCenterY - 3.5 * s, qrCenterY + 3.5 * s, 1.2 * s, reliefZMin, iconZMax);
          reliefMesh.addHollowCylinder(qrCenterX, qrCenterY, 2.6 * s, 1.6 * s, reliefZMin, iconZMax, 20);
          reliefMesh.addCylinder(qrCenterX, qrCenterY, 0.9 * s, reliefZMin, iconZMax, 12);
        } else if (emoji === '📍') {
          const s = badgeRadius / 8.0;
          reliefMesh.addHollowCylinder(qrCenterX, qrCenterY + 1.2 * s, 3.8 * s, 1.6 * s, reliefZMin, iconZMax, 20);
          reliefMesh.addBox(qrCenterX - 1.4 * s, qrCenterX + 1.4 * s, qrCenterY - 4.5 * s, qrCenterY - 1.0 * s, reliefZMin, iconZMax);
        } else if (emoji === '🛍️') {
          const s = badgeRadius / 8.0;
          reliefMesh.addRoundedBox(qrCenterX - 4.0 * s, qrCenterX + 4.0 * s, qrCenterY - 4.2 * s, qrCenterY + 2.0 * s, 1.0 * s, reliefZMin, iconZMax);
          reliefMesh.addHollowCylinder(qrCenterX, qrCenterY + 2.0 * s, 2.4 * s, 1.4 * s, reliefZMin, iconZMax, 16);
        } else if (emoji === '🔗') {
          const s = badgeRadius / 8.0;
          reliefMesh.addHollowCylinder(qrCenterX - 1.8 * s, qrCenterY, 3.0 * s, 1.8 * s, reliefZMin, iconZMax, 18);
          reliefMesh.addHollowCylinder(qrCenterX + 1.8 * s, qrCenterY, 3.0 * s, 1.8 * s, reliefZMin, iconZMax, 18);
        } else {
          reliefMesh.addStar(qrCenterX, qrCenterY, badgeRadius * 0.65, badgeRadius * 0.28, reliefZMin, iconZMax, isFlush);
        }
      }

      // 6. Unified Custom Plate Text (embedded in the QR color body!)
      if (hasTopText) {
        const topMinY = qrMarginY + qrAreaSize + 2;
        const topMaxY = plateH - (format === 'keychain' ? 2 : 3);
        renderTextBlock(reliefMesh, topText, plateW, topMinY, topMaxY, reliefZMin, reliefZMax, textScale);
      }
      if (hasBottomText) {
        const areaMinY = (format === 'keychain' || format === 'gridfinity') ? 2 : 3;
        const areaMaxY = qrMarginY - 2;
        renderTextBlock(reliefMesh, bottomText, plateW, areaMinY, areaMaxY, reliefZMin, reliefZMax, textScale);
      }

      // 7. Build Bed-Grounded Export Meshes & Compute Exact NFC Pause Z
      let exportBaseMesh;
      let exportReliefMesh;
      let nfcPauseZ = null;

      if (isFlush) {
        // Flip 180° around X so front coplanar QR face sits directly on Z = 0.000 (textured PEI bed!)
        const flipFn = (x, y, z) => [x, plateH - y, effectiveBaseThickness - z];
        exportBaseMesh = transformMesh(baseMesh, flipFn);
        exportReliefMesh = transformMesh(reliefMesh, flipFn);
        if (nfcEnabled) {
          nfcPauseZ = q3(nfcFrontWall + nfcHeight); // 1.80 mm (Layer 10 @ 0.2 mm)
        }
      } else if (format === 'stand') {
        // Rotate +68° around X so rear easel wedge & front bevel sit flat on Z = 0.000 (support-free!)
        const rot68 = (x, y, z) => [x, y * cos68 - z * sin68, y * sin68 + z * cos68];
        const tmpBase = transformMesh(baseMesh, rot68);
        const tmpRelief = transformMesh(reliefMesh, rot68);
        const minZ = getMinZ(tmpBase, tmpRelief);
        const shiftFn = (x, y, z) => [x, y, z - minZ];
        exportBaseMesh = transformMesh(tmpBase, shiftFn);
        exportReliefMesh = transformMesh(tmpRelief, shiftFn);

        if (nfcEnabled) {
          // Exact highest Z of the rotated internal cylindrical cavity
          const maxCavZ = Math.max(
            (nfcCenterY + nfcRadius) * sin68 + cavityZMax * cos68,
            (nfcCenterY + nfcRadius) * sin68 + cavityZMin * cos68
          );
          nfcPauseZ = q3(maxCavZ - minZ);
        }
      } else {
        // All other formats in Raised mode sit flat on Z = 0.000 shifted by -minZ
        const minZ = getMinZ(baseMesh, reliefMesh);
        const shiftFn = (x, y, z) => [x, y, z - minZ];
        exportBaseMesh = transformMesh(baseMesh, shiftFn);
        exportReliefMesh = transformMesh(reliefMesh, shiftFn);

        if (nfcEnabled) {
          nfcPauseZ = q3(cavityZMax - minZ);
        }
      }

      const nfcPauseLayer = nfcEnabled && nfcPauseZ !== null ? (Math.round(nfcPauseZ / 0.2) + 1) : null;
      const colorChanges = isFlush ? Math.max(2, Math.round(flushDepth / 0.2)) : 1;

      return {
        baseMesh: { vertices: baseMesh.vertices, triangles: baseMesh.triangles },
        reliefMesh: { vertices: reliefMesh.vertices, triangles: reliefMesh.triangles },
        exportBaseMesh: exportBaseMesh,
        exportReliefMesh: exportReliefMesh,
        printStyle: printStyle,
        flushDepth: isFlush ? flushDepth : 0,
        nfcEnabled: nfcEnabled,
        nfcPauseZ: nfcPauseZ,
        nfcPauseLayer: nfcPauseLayer,
        colorChanges: colorChanges,
        dimensions: {
          width: plateW,
          height: plateH,
          baseZ: effectiveBaseThickness,
          reliefZ: reliefHeight,
          totalZ: totalZ
        }
      };
    }
  };

  window.GeometryBuilder = GeometryBuilder;
})(window);
