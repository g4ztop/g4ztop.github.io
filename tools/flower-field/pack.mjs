// The source is split at UV seams. Keep one exact position + normal per point,
// plus each corner's original UV and point ID. No re-quantization or decimation.
import {MeshoptDecoder} from '../../media/flower-field/vendor/meshopt_decoder.js';
import assert from 'node:assert/strict';

export async function packMesh(level, input) {
  await MeshoptDecoder.ready;
  const chunks = [];
  let offset = 0;
  const models = level.models.map(m => {
    const raw = Buffer.alloc(16 * m.vertices);
    MeshoptDecoder.decodeVertexBuffer(raw, m.vertices, 16,
      input.subarray(m.vertexOffset, m.vertexOffset + m.vertexBytes));
    const points = new Map(), corners = Buffer.alloc(m.vertices * 6);
    for (let i = 0; i < m.vertices; i++) {
      const key = raw.toString('hex', 16*i, 16*i + 12);
      if (!points.has(key)) points.set(key, points.size);
      corners.writeUInt16LE(points.get(key), 6*i);
      raw.copy(corners, 6*i + 2, 16*i + 12, 16*i + 16);
    }
    assert(points.size <= 65536);
    const table = Buffer.from([...points.keys()].join(''), 'hex');
    const vertexBytes = table.length + corners.length;
    const indices = input.subarray(m.indexOffset, m.indexOffset + m.indexBytes);
    const descriptor = {...m, pointCount: points.size, vertexOffset: offset,
      vertexBytes, indexOffset: offset + vertexBytes};
    chunks.push(table, corners, indices);
    offset += vertexBytes + indices.length;
    return descriptor;
  });
  return {models, bytes: Buffer.concat(chunks)};
}
