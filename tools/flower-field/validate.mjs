import assert from 'node:assert/strict';

// Integer UVs allow exact comparisons even for very small petal triangles.
const side = (a,b,p) => (b[0]-a[0])*(p[1]-a[1]) - (b[1]-a[1])*(p[0]-a[0]);

function separated(a,b) {
  // Both triangles wind counterclockwise. Sharing an edge or point is fine.
  return a.some((p,i) => b.every(q => side(p,a[(i+1)%3],q) <= 0));
}

export function validateFlowers(levels) {
  assert.equal(levels.length,4);
  for (const level of levels) assert.equal(new Set(level.models.map(m=>m.variant)).size,8);
  const atlases = new Map();
  for (const {models,bytes} of levels) for (const m of models) {
    const name = m.name + ' LOD ' + m.lod;
    assert.equal(m.bakedUv,m.lod!==0, name+' has the wrong atlas');
    const key = m.variant + (m.bakedUv ? ' field' : ' close');
    if (!atlases.has(key)) atlases.set(key, []);
    const triangles = atlases.get(key);
    const ids = new Uint16Array(m.index);
    const uv = new Uint16Array(m.uv);
    const edges = new Set();
    // Collapse UV splits back to the geometric point for the edge check.
    const offset = m.vertexOffset + 12*m.pointCount;
    const points = Array.from({length:m.vertices}, (_,i)=>bytes.readUInt16LE(offset + 6*i));
    for (let i=0; i<ids.length; i+=3) {
      const tri = [];
      for (let j=0; j<3; j++) {
        const corner = ids[i+j], a = points[corner], b = points[ids[i+(j+1)%3]];
        assert(a!==b && a!==undefined && b!==undefined, name+' has a collapsed edge');
        const edge = a*65536+b;
        assert(!edges.has(edge), name+' has a duplicate oriented edge');
        edges.add(edge);
        const u = uv[corner*2], v = uv[corner*2+1];
        assert(u>0 && u<65535 && v>0 && v<65535, name+' lacks a UV border');
        tri.push([u,v]);
      }
      const area = side(...tri);
      assert(area!==0, name+' has a collapsed UV triangle');
      if (area<0) tri.reverse();
      const x = tri.map(p=>p[0]), y = tri.map(p=>p[1]);
      triangles.push({tri,left:Math.min(...x),right:Math.max(...x),bottom:Math.min(...y),top:Math.max(...y)});
    }
    for (const edge of edges) {
      assert(edges.has((edge%65536)*65536+Math.floor(edge/65536)), name+' has an open seam');
    }
  }
  // Check the entire shared atlas, including faces from different levels.
  for (const [key,faces] of atlases) {
    faces.sort((a,b)=>a.left-b.left);
    for (const [i,a] of faces.entries()) {
      for (let j=i+1; j<faces.length && faces[j].left<a.right; j++) {
        const b = faces[j];
        if (b.bottom>=a.top || a.bottom>=b.top) continue;
        assert(separated(a.tri,b.tri)||separated(b.tri,a.tri), key+' has overlapping UVs');
      }
    }
  }
}
