import { T } from './engine.js';
// A short screen-space occlusion pass puts contact shadows under kerbs, cornices,
// rail sleepers and feet. Two half-resolution filters spread only the highlights.
export function optics(renderer) {
  const quadScene = new T.Scene(),
    orth = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1),
    quad = new T.Mesh(new T.PlaneGeometry(2, 2));
  quadScene.add(quad);
  const float = renderer.extensions.has('EXT_color_buffer_float'),
    targetType = float ? T.HalfFloatType : T.UnsignedByteType;
  const frame = new T.WebGLRenderTarget(1, 1, {
    type: targetType,
    samples: Math.min(renderer.capabilities.maxSamples, 4),
  });
  frame.depthTexture = new T.DepthTexture(1, 1, T.UnsignedIntType);
  frame.depthTexture.format = T.DepthFormat;
  const opts = { type: targetType, depthBuffer: false },
    blurA = new T.WebGLRenderTarget(1, 1, opts),
    blurB = new T.WebGLRenderTarget(1, 1, opts);
  const vert = 'varying vec2 v; void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
  const shader = (uniforms, fragment) =>
    new T.ShaderMaterial({
      uniforms,
      vertexShader: vert,
      fragmentShader: fragment,
      depthTest: false,
      depthWrite: false,
    });
  const blur = shader(
    { src: { value: null }, delta: { value: new T.Vector2() }, extract: { value: 0 } },
    `
 varying vec2 v;uniform sampler2D src;uniform vec2 delta;uniform float extract;
 vec3 tap(vec2 uv){vec3 x=texture2D(src,uv).rgb;float l=max(x.r,max(x.g,x.b));return x*mix(1.,smoothstep(.52,1.65,l),extract);}
 void main(){vec3 x=tap(v)*.227027;x+=(tap(v+delta*1.384615)+tap(v-delta*1.384615))*.316216;
 x+=(tap(v+delta*3.230769)+tap(v-delta*3.230769))*.07027;gl_FragColor=vec4(x,1.);}`,
  );
  const finish = shader(
    {
      src: { value: frame.texture },
      depthTex: { value: frame.depthTexture },
      bloom: { value: blurB.texture },
      aspect: { value: 1 },
      nearFar: { value: new T.Vector2(0.1, 260) },
    },
    `
 varying vec2 v;uniform sampler2D src,depthTex,bloom;uniform float aspect;uniform vec2 nearFar;
 float depth(vec2 uv){float d=texture2D(depthTex,uv).x;return nearFar.x*nearFar.y/(nearFar.y-d*(nearFar.y-nearFar.x));}
 vec3 pos(vec2 uv){float d=depth(uv);return vec3((2.*uv-1.)*vec2(aspect,1.)*0.26794919*d,-d);}
 void main(){
 vec4 base=texture2D(src,v);vec3 p=pos(v);vec3 n=normalize(cross(dFdx(p),dFdy(p)));
 float occ=0.;float ra=.93;float proj=ra/(.5358984*max(1.,-p.z));
 if(base.a>.2){for(int i=0;i<16;i++){float f=float(i)+.5;float a=f*2.39996;
 vec2 q=v+vec2(cos(a)/aspect,sin(a))*proj*sqrt(f/16.);
 vec3 diff=pos(q)-p;float len=length(diff);occ+=max(0.,dot(n,diff)/max(.002,len)-.07)*(1.-smoothstep(.035,ra*1.4,len));}}
 vec3 hdr=base.rgb*(1.-clamp(occ*.129,0.,.56));vec3 light=texture2D(bloom,v).rgb*.26;hdr+=light;
 gl_FragColor=vec4(hdr,clamp(base.a+max(light.r,max(light.g,light.b))*.28,0.,1.));
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`,
  );
  function pass(mat, target) {
    quad.material = mat;
    renderer.setRenderTarget(target);
    renderer.render(quadScene, orth);
  }
  return {
    resize(w, h) {
      const dpr = renderer.getPixelRatio();
      frame.setSize(Math.round(w * dpr), Math.round(h * dpr));
      blurA.setSize(Math.max(1, Math.round((w * dpr) / 4)), Math.max(1, Math.round((h * dpr) / 4)));
      blurB.setSize(blurA.width, blurA.height);
      finish.uniforms.aspect.value = w / h;
    },
    draw(scene, camera) {
      renderer.setRenderTarget(frame);
      renderer.render(scene, camera);
      blur.uniforms.src.value = frame.texture;
      blur.uniforms.delta.value.set(1.7 / blurA.width, 0);
      blur.uniforms.extract.value = 1;
      pass(blur, blurA);
      blur.uniforms.src.value = blurA.texture;
      blur.uniforms.delta.value.set(0, 1.7 / blurA.height);
      blur.uniforms.extract.value = 0;
      pass(blur, blurB);
      pass(finish, null);
    },
  };
}
