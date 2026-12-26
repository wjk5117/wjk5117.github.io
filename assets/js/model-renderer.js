// Small, on-demand WebGL renderer for the studio illustrations. Meshes use one
// orthographic camera, solid materials and three movable groups. Vertex data
// stays on the GPU between frames. Nothing is rendered while the view is idle.
const rad = Math.PI / 180;
const scale = (xyz, n) => xyz.map((v) => v * n);

// The exporter stores one copy of each distinct shape followed by its rigid
// transforms and finishes. Expanding these once takes two draws per frame.
async function readMesh(url, signal) {
  const response = await fetch(url, { signal });
  if (!response.ok) throw Error("Unable to load illustration");
  const stream = response.body.pipeThrough(new DecompressionStream("gzip"));
  const data = await new Response(stream).arrayBuffer();
  const input = new DataView(data);
  if (input.getUint32(0) !== 0x4a573032) throw Error("Invalid illustration");
  const [x, y, z, azimuth, elevation, width] = new Float32Array(data, 8, 6);
  const count = input.getUint32(4, true);
  let at = 32,
    nv = 4,
    ni = 6;
  const parts = [];
  for (let k = 0; k < count; k++) {
    const n = input.getUint32(at, true),
      v = input.getUint32(at + 4, true),
      t = input.getUint32(at + 8, true);
    const vertices = at + 12,
      indices = vertices + v * 10,
      instances = indices + t * 2;
    parts.push({ n, v, t, vertices, indices, instances });
    at = instances + n * 56;
    nv += n * v;
    ni += n * t;
  }
  if (at !== data.byteLength || nv > 600000 || ni > 2000000) throw Error("Incomplete illustration");
  // XYZ floats, signed unit normal and group, sRGB color, metalness, roughness and emission.
  const storage = new ArrayBuffer(nv * 24);
  const xyz = new Float32Array(storage);
  const bytes = new Uint8Array(storage);
  const src = new Uint8Array(data);
  const tris = new Uint32Array(ni);
  let hasBust = false;
  let vi = 0,
    ti = 0;
  for (const { n, v, t, vertices, indices, instances } of parts) {
    const template = new Uint16Array(data, indices, t);
    for (let instance = 0; instance < n; instance++) {
      const off = instances + 56 * instance;
      const m = Array.from({ length: 12 }, (_, i) => input.getFloat32(off + i * 4, true));
      const inverse = 1 / Math.hypot(m[0], m[1], m[2]);
      if (src[off + 54] === 4) hasBust = true;
      const finish = src.subarray(off + 48, off + 54);
      for (let i = 0; i < t; i++) tris[ti++] = vi + template[i];
      for (let k = 0; k < v; k++, vi++) {
        const a = vertices + k * 10;
        const x = input.getInt16(a, true) / 4096,
          y = input.getInt16(a + 2, true) / 4096,
          z = input.getInt16(a + 4, true) / 4096;
        const nx = input.getInt8(a + 6),
          ny = input.getInt8(a + 7),
          nz = input.getInt8(a + 8);
        for (let j = 0; j < 3; j++) {
          const r = j * 4;
          xyz[vi * 6 + j] = m[r] * x + m[r + 1] * y + m[r + 2] * z + m[r + 3];
          bytes[vi * 24 + 12 + j] = Math.round((m[r] * nx + m[r + 1] * ny + m[r + 2] * nz) * inverse);
        }
        bytes[vi * 24 + 15] = src[off + 54];
        bytes.set(finish, vi * 24 + 16);
      }
    }
  }
  // The floor receives the shadows but is not a shadow caster.
  for (const [i, j] of [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ]) {
    xyz[vi * 6] = i * 50;
    xyz[vi * 6 + 1] = j * 50;
    bytes[vi * 24 + 14] = 127;
    vi++;
  }
  tris.set([vi - 4, vi - 3, vi - 2, vi - 2, vi - 1, vi - 4], ti);
  return { camera: { target: [x, y, z], azimuth, elevation, width }, tris, bytes, hasBust };
}

const vertex = `#version 300 es
layout(location=0) in vec3 position;
layout(location=1) in vec3 normal;
layout(location=2) in float part;
layout(location=3) in vec4 paint;
layout(location=4) in vec2 finish;
uniform vec3 offsets[4];
uniform bool portrait;
uniform mat4 view, sun;
out vec3 N, P, shadow;
out vec4 surface;
out vec2 gloss;
flat out int layer;
void main() {
  layer=int(part);
  // The neutral display bust stays in place when the device comes apart.
  P=position+offsets[layer==4?0:layer];
  N=normal;
  shadow=(sun*vec4(P,1.)).xyz*.5+.5;
  surface=paint;
  gloss=finish;
  // A seamless backdrop fills the orthographic camera behind the bust.
  gl_Position=portrait && layer==0 ? vec4(sign(P.xy),.9999,1.) : view*vec4(P,1.);
}`;
const fragment = `#version 300 es
precision highp float;
precision highp sampler2DShadow;
uniform sampler2DShadow depth;
uniform highp sampler2D viewDepth;
uniform vec2 screenSize,worldSize;
uniform bool settled, portrait;
uniform vec3 eye, key, floorTint, rightDir;
uniform int focus;
in vec3 N,P,shadow;
in vec4 surface;
in vec2 gloss;
flat in int layer;
out vec4 pixel;
float visibility(float alignment) {
  if(any(lessThan(shadow,vec3(0.)))||any(greaterThan(shadow,vec3(1.))))return 1.;
  vec3 q=shadow-vec3(0.,0.,.00037+.0011*(1.-alignment));
  // A soft, compact penumbra keeps the table contact shadow free of grid lines.
  float spread=layer==0||layer==4?.0066:.0027;
  const mat2 circle=mat2(-.73737,.67549,-.67549,-.73737);
  vec2 ray=vec2(0.,spread*.29);
  float lit=0.;
  for(int i=0;i<12;i++){
    lit+=texture(depth,q+vec3(ray*sqrt(float(i)+.42),0.));
    ray=circle*ray;
  }
  return lit/12.;
}
// At rest, use nearby surfaces in the camera depth map to ground small
// objects. Orthographic projection makes pixel offsets linear in world units.
float contact(vec3 n) {
  if(!settled)return 1.;
  vec3 normal=vec3(dot(n,rightDir),dot(n,cross(eye,rightDir)),dot(n,eye));
  vec2 uv=gl_FragCoord.xy/screenSize;
  vec2 dsize=vec2(textureSize(viewDepth,0));
  float radius=min(.32,.043*worldSize.x);
  vec2 ray=vec2(.81,.59);
  const mat2 spin=mat2(-.73737,.67549,-.67549,-.73737);
  float ao=0.;
  for(int i=0;i<24;i++){
    float t=(float(i)+.5)/24.;
    vec2 pixel=clamp(floor((uv+ray*(radius*(.06+.94*t*t))/worldSize)*dsize),vec2(0.),dsize-1.);
    vec2 delta=((pixel+.5)/dsize-uv)*worldSize;
    float dz=(gl_FragCoord.z-texelFetch(viewDepth,ivec2(pixel),0).r)*30.;
    vec3 toPoint=vec3(delta,dz);
    float distance=max(length(toPoint),.001);
    float horizon=max(dot(normal,toPoint)/distance-.065,0.);
    ao+=horizon*(1.-smoothstep(.25*radius,1.4*radius,distance));
    ray=spin*ray;
  }
  return 1.-min(.43,1.40*ao/24.);
}
float shine(vec3 n,vec3 l, float p) {
  return pow(max(0.,dot(n,normalize(l+eye))),p);
}
void main() {
  if(portrait && layer==0) {
    vec2 u=gl_FragCoord.xy/screenSize;
    float edge=distance(u,vec2(.62,.37));
    vec3 wash=floorTint*(1.04-.18*smoothstep(.20,.85,edge));
    pixel=vec4(wash+vec3(.08,.09,.11)*(1.-u.y),1.);
    return;
  }
  vec3 n=normalize(N);
  float incidence=max(dot(n,key),0.);
  float lit=visibility(incidence);
  float occlusion=contact(n);
  if(layer==0) {
    float dist=length(P.xy);
    float shade=(.8+.28*smoothstep(.3,4.2,dist))*(.73+.27*lit);
    vec2 corner=(gl_FragCoord.xy/screenSize-.5)*vec2(1.1,1.);
    float softbox=.995+.09*corner.y-.19*dot(corner,corner);
    vec3 floorColor=floorTint*shade*softbox;
    floorColor+=vec3(.07,.085,.10)*(.45+.55*dot(normalize(P.xy+vec2(.01)),rightDir.xy))*smoothstep(1.,5.,dist);
    pixel=vec4(floorColor*occlusion,1.);
    return;
  }
  vec3 albedo=pow(surface.rgb,vec3(2.2));
  float metal=surface.a;
  float rough=gloss.x;
  float facing=max(dot(n,eye),0.);
  vec3 rim=normalize(-.77*eye+.68*rightDir+vec3(0.,0.,1.09));
  vec3 fill=normalize(eye+rightDir*1.35+vec3(0.,0.,.16));
  float power=6.+218.*pow(1.-rough,2.);
  vec3 ambient=mix(vec3(.115,.138,.155),vec3(.365,.39,.45),.5+.5*n.z);
  float bounce=mix(.54,1.,smoothstep(-.10,.60,P.z));
  vec3 diffuse=ambient*bounce+vec3(1.12,1.04,.95)*incidence*lit+.32*max(0.,dot(n,fill))+.33*max(0.,dot(n,rim));
  vec3 spec=mix(vec3(.043),albedo,metal);
  vec3 light=albedo*diffuse*(1.-.37*metal);
  light+=spec*((.84+power*.017)*shine(n,key,power)*lit+.59*shine(n,fill,power*.42)+1.23*shine(n,rim,power*.72));
  vec3 reflected=reflect(-eye,n);
  float band=smoothstep(.67,.75,reflected.z)-smoothstep(.84,.90,reflected.z);
  // Two broad studio reflections give rounded edges and brushed parts
  // highlights that travel with the view, without a remote environment map.
  float strip=abs(dot(reflected,rightDir)+.51*reflected.z-.26);
  float side=1.-smoothstep(.05,.12+rough*.20,strip);
  float top=smoothstep(.15,.45,reflected.z)*(1.-smoothstep(.78,.98,reflected.z));
  float sparkle=(side*top+band*.46)*pow(1.-rough,1.25);
  light+=spec*(1.63*sparkle+.08*(1.+reflected.z));
  light+=vec3(.042,.054,.068)*pow(1.-facing,3.)*side;
  light*=.96+.04*clamp(P.z/2.,0.,1.);
  light+=mix(vec3(.14,.19,.25),spec,metal)*pow(1.-facing,3.)*(.57+.72*max(n.z,0.));
  light+=albedo*(gloss.y*4.75);
  // Give the matte display head and hand broad, soft fill. Hard shadows
  // from the frames would otherwise compete with the miniature electronics.
  if(portrait && (layer==4 || (layer==3 && metal<.02 && rough>.50))) {
    vec3 soft=normalize(.93*eye-.69*rightDir+vec3(0.,0.,.91));
    float shade=max(0.,dot(n,soft));
    float bounceLight=max(0.,dot(n,rim));
    light=albedo*(vec3(.43,.45,.5)+.58*shade+.08*facing)*(.82+.18*lit);
    light+=floorTint*.35*bounceLight+vec3(.08,.08,.09)*pow(1.-facing,3.);
    occlusion=mix(1.,occlusion,.62);
  }
  if(focus>0 && layer!=focus) light=mix(light,vec3(dot(light,vec3(.24,.66,.1))),.46)*.59;
  if(focus>0 && layer==focus) light+=vec3(.08,.22,.23)*pow(1.-facing,2.);
  vec3 rgb=pow(max(light,vec3(0.)),vec3(1./2.2));
  rgb=min(rgb,vec3(.78))+.22*(1.-exp(-max(rgb-.78,vec3(0.))*4.54));
  pixel=vec4(rgb*mix(occlusion,1.,clamp(1.6*gloss.y,0.,.65)),1.);
}`;
const shadowFragment = `#version 300 es
precision highp float;
void main(){}`;

// A single offscreen pixel identifies the visible layer under a tap. This pass
// runs only on a click, never on pointer movement or for an idle illustration.
const selectionFragment = `#version 300 es
precision highp float;
flat in int layer;
out vec4 pixel;
void main(){pixel=vec4(float(layer==4?0:layer)/255.,0.,0.,1.);}`;

function selectionBuffer(gl, count) {
  const pass = program(gl, selectionFragment);
  const target = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, target);
  const buffers = [gl.RGBA8, gl.DEPTH_COMPONENT16].map((format, i) => {
    const buffer = gl.createRenderbuffer();
    gl.bindRenderbuffer(gl.RENDERBUFFER, buffer);
    gl.renderbufferStorage(gl.RENDERBUFFER, format, 1, 1);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, i === 0 ? gl.COLOR_ATTACHMENT0 : gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, buffer);
    return buffer;
  });
  gl.bindRenderbuffer(gl.RENDERBUFFER, null);
  const complete = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  const result = new Uint8Array(4);
  function read(x, y, { view, offsets, w, h }) {
    if (!complete || gl.isContextLost()) return 0;
    gl.bindFramebuffer(gl.FRAMEBUFFER, target);
    gl.viewport(-Math.floor(x * w), -Math.floor((1 - y) * h), w, h);
    gl.disable(gl.DITHER);
    gl.clearColor(0, 0, 0, 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.useProgram(pass.p);
    gl.uniformMatrix4fv(pass.view, false, view);
    gl.uniform3fv(pass.offsets, offsets);
    gl.drawElements(gl.TRIANGLES, count - 6, gl.UNSIGNED_INT, 0);
    gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, result);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, w, h);
    gl.enable(gl.DITHER);
    return result[0];
  }
  function dispose() {
    gl.deleteFramebuffer(target);
    buffers.forEach((b) => gl.deleteRenderbuffer(b));
    gl.deleteProgram(pass.p);
  }
  return { read, dispose };
}

// Blender's Z-up basis. An orthographic view keeps relative dimensions stable.
function frame(az, elev, w, h, center, pan = [0, 0]) {
  const a = az * rad,
    b = elev * rad;
  const r = [Math.cos(a), Math.sin(a), 0];
  const d = [Math.sin(a) * Math.cos(b), -Math.cos(a) * Math.cos(b), Math.sin(b)];
  const u = [-Math.sin(a) * Math.sin(b), Math.cos(a) * Math.sin(b), Math.cos(b)];
  const axes = [scale(r, 2 / w), scale(u, 2 / h), scale(d, -1 / 15)];
  const shift = axes.map((c) => -c.reduce((n, v, i) => n + v * center[i], 0));
  shift[0] += pan[0] * 2;
  shift[1] -= pan[1] * 2;
  const mat = [];
  for (let i = 0; i < 3; i++) mat.push(axes[0][i], axes[1][i], axes[2][i], 0);
  mat.push(...shift, 1);
  return { mat, r, d };
}
function program(gl, source) {
  const p = gl.createProgram();
  for (const [type, code] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, source],
  ]) {
    const s = gl.createShader(type);
    gl.shaderSource(s, code);
    gl.compileShader(s);
    gl.attachShader(p, s);
    gl.deleteShader(s);
  }
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p));
  const uniforms = {};
  for (const name of [
    "view",
    "sun",
    "offsets",
    "floorTint",
    "eye",
    "key",
    "rightDir",
    "focus",
    "viewDepth",
    "screenSize",
    "worldSize",
    "settled",
    "portrait",
  ]) {
    uniforms[name] = gl.getUniformLocation(p, name);
  }
  return { p, ...uniforms };
}
export async function createRenderer(canvas, url, signal) {
  const gl = canvas.getContext("webgl2", { alpha: false, antialias: true, powerPreference: "low-power" });
  if (!gl || typeof DecompressionStream === "undefined") throw Error("Static view");
  const { bytes, tris, camera, hasBust } = await readMesh(url, signal);
  signal.throwIfAborted();
  const primary = program(gl, fragment),
    light = program(gl, shadowFragment);
  gl.enable(gl.DEPTH_TEST);
  gl.depthFunc(gl.LEQUAL);
  const buffers = [];
  for (const [kind, source] of [
    [gl.ARRAY_BUFFER, bytes],
    [gl.ELEMENT_ARRAY_BUFFER, tris],
  ]) {
    const buffer = gl.createBuffer();
    buffers.push(buffer);
    gl.bindBuffer(kind, buffer);
    gl.bufferData(kind, source, gl.STATIC_DRAW);
  }
  const layout = [
    [3, gl.FLOAT, false, 0],
    [3, gl.BYTE, true, 12],
    [1, gl.UNSIGNED_BYTE, false, 15],
    [4, gl.UNSIGNED_BYTE, true, 16],
    [2, gl.UNSIGNED_BYTE, true, 20],
  ];
  layout.forEach(([n, type, normalize, offset], i) => {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i, n, type, normalize, 24, offset);
  });
  const pixels = 1024;
  function depthBuffer(unit, compare) {
    const depth = gl.createTexture(),
      map = gl.createFramebuffer();
    gl.activeTexture(unit);
    gl.bindTexture(gl.TEXTURE_2D, depth);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, pixels, pixels);
    for (const key of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, key, gl.CLAMP_TO_EDGE);
    for (const key of [gl.TEXTURE_MAG_FILTER, gl.TEXTURE_MIN_FILTER]) gl.texParameteri(gl.TEXTURE_2D, key, compare ? gl.LINEAR : gl.NEAREST);
    if (compare) gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL);
    gl.bindFramebuffer(gl.FRAMEBUFFER, map);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, depth, 0);
    gl.drawBuffers([gl.NONE]);
    gl.readBuffer(gl.NONE);
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw Error("Static view");
    return { map, depth };
  }
  const viewDepth = depthBuffer(gl.TEXTURE1, false);
  const shadow = depthBuffer(gl.TEXTURE0, true);
  const count = tris.length;
  let lastFrame, selector;
  function pick(x, y) {
    if (!lastFrame || signal.aborted || x < 0 || x >= 1 || y <= 0 || y > 1) return 0;
    selector ??= selectionBuffer(gl, count);
    return selector.read(x, y, lastFrame);
  }
  function draw({ azimuth, elevation, center, pan, zoom, offsets, floor, focus, fast }) {
    const ratio = canvas.clientWidth / Math.max(canvas.clientHeight, 1);
    if (!ratio || signal.aborted) return;
    const maxPixels = fast ? 850 : 1840;
    const w = Math.max(1, Math.round(Math.min(canvas.clientWidth * (fast ? 1 : Math.max(1.36, devicePixelRatio)), maxPixels)));
    const h = Math.round(w / ratio);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    const span = (camera.width * Math.max(1, ratio / 1.5)) / zoom;
    const cam = frame(azimuth, elevation, span, span / ratio, center, pan);
    lastFrame = { view: cam.mat, offsets, w, h };
    const sun = frame(azimuth - 53, 57, 11.6, 11.6, [0, 0, hasBust ? 3.6 : 1.5]);
    gl.bindFramebuffer(gl.FRAMEBUFFER, shadow.map);
    gl.viewport(0, 0, pixels, pixels);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.useProgram(light.p);
    gl.uniformMatrix4fv(light.view, false, sun.mat);
    gl.uniform3fv(light.offsets, offsets);
    gl.enable(gl.POLYGON_OFFSET_FILL);
    gl.polygonOffset(1.05, 1);
    gl.drawElements(gl.TRIANGLES, count - 6, gl.UNSIGNED_INT, 0);
    gl.disable(gl.POLYGON_OFFSET_FILL);
    if (!fast) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, viewDepth.map);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.uniformMatrix4fv(light.view, false, cam.mat);
      gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_INT, 0);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, w, h);
    gl.clearColor(...floor, 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.useProgram(primary.p);
    gl.uniformMatrix4fv(primary.view, false, cam.mat);
    gl.uniformMatrix4fv(primary.sun, false, sun.mat);
    gl.uniform3fv(primary.offsets, offsets);
    gl.uniform3fv(primary.eye, cam.d);
    gl.uniform3fv(primary.rightDir, cam.r);
    gl.uniform3fv(primary.key, sun.d);
    gl.uniform3fv(primary.floorTint, floor);
    gl.uniform1i(primary.focus, focus);
    gl.uniform1i(primary.portrait, Number(hasBust));
    gl.uniform1i(primary.viewDepth, 1);
    gl.uniform2f(primary.screenSize, w, h);
    gl.uniform2f(primary.worldSize, span, span / ratio);
    gl.uniform1i(primary.settled, Number(!fast));
    gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_INT, 0);
  }
  signal.addEventListener(
    "abort",
    () => {
      selector?.dispose();
      for (const { map, depth } of [viewDepth, shadow]) {
        gl.deleteFramebuffer(map);
        gl.deleteTexture(depth);
      }
      buffers.forEach((v) => gl.deleteBuffer(v));
      gl.deleteProgram(primary.p);
      gl.deleteProgram(light.p);
    },
    { once: true }
  );
  return { draw, camera, pick };
}
