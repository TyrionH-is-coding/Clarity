// Low-resolution, single-pass title mist. No external textures or frame history.
(() => {
  'use strict';
  const vertex = `
    attribute vec2 position;
    varying vec2 uv;
    void main(){
      uv = position * 0.5 + 0.5;
      gl_Position = vec4(position, 0.0, 1.0);
    }`;

  const fragment = `
    precision highp float;
    varying vec2 uv;
    uniform sampler2D field;
    uniform float clock;
    uniform float aspect;
    vec3 noise3d(vec2 p) {
      vec2 f = fract(p);
      f = f*f*(3.0-2.0*f);
      return texture2D(field, (floor(p)+f+0.5)/256.0).rgb - 0.5;
    }
    float fall(float x) { return exp2(-x*x); }
    vec2 swirl(vec2 p, vec2 c, float scale, float strength) {
      vec2 d = p-c;
      float a = strength*exp2(-dot(d,d)*scale);
      float s = sin(a), b = cos(a);
      return c + mat2(b,s,-s,b)*d;
    }
    void main(){
      vec2 screen = uv-0.5;
      float span = clamp(aspect,0.9,2.2);
      vec2 p = screen * vec2(span, 1.);
      float t = clock;
      vec2 drift = vec2(0.036,0.045)*t;
      vec2 flow = p-drift;
      vec2 broad = noise3d(flow*3.6 + vec2(45.,13.)).rg;
      vec2 sub = p - drift*0.69;
      vec2 detail = noise3d(sub*7.8 + broad*1.7+10.0).rg;
      vec2 q = p + broad*0.16 + detail*0.059;
      q += 0.017*noise3d(sub*17.0 + 2.6*detail).rg;
      q += 0.004*noise3d(sub*39.0 + 1.3*detail).rg;
      vec2 v = sub*vec2(5.1,5.9)+broad*0.7;
      vec2 tr = fract(v)-0.5;
      float a = (0.7+0.24*t)*(1.0-smoothstep(0.0,0.16,dot(tr,tr)))
              * sin(floor(v.x)*12.3+floor(v.y)*4.);
      q += (mat2(cos(a),sin(a),-sin(a),cos(a))*tr-tr)*0.21;
      // Vortices roll long, fine density bands into translucent sheets.
      vec2 core = vec2(0.29*span,0.054)+drift*0.54;
      q = swirl(q, core, 27., 3.75 + 0.58*t);
      q = swirl(q, core + vec2(-0.09,0.20), 81., -2.35 - 0.42*t);
      q = swirl(q, vec2(-0.31*span,-0.26)+drift*0.42, 44., -3.34 - 0.53*t);
      q -= drift*0.66;
      q += 0.128*noise3d(q*5.1 + flow*0.31 + vec2(33.,7.)).rg;
      q += 0.046*noise3d(q*10.9 + flow*0.7 + vec2(12.,61.)).gr;
      q += 0.012*noise3d(q*23.6 + vec2(91.,-t*0.25)).rg;
      q += 0.003*noise3d(q*55.7 + vec2(7.,t*0.32)).gr;
      float y = q.y - 0.43*q.x + 0.114;
      vec2 fil = vec2(q.x*3.3,y*42.0);
      vec3 ribbon = noise3d(fil + vec2(t*0.15,4.7))*0.68
                  + noise3d(fil*2.2+18.2)*0.37
                  + noise3d(fil*4.4+92.1)*0.19
                  + noise3d(fil*9.3+15.9)*0.09;
      float body = fall(y*7.7) * (0.31+0.27*ribbon.x+0.14*ribbon.y);
      float silk = fall((y+0.029)*31.) * (0.36+0.50*ribbon.y)
                 + fall((y-0.034)*70.) * (0.26+0.35*ribbon.z)
                 + fall((y+0.12)*29.) * (0.13+0.34*ribbon.x);
      float wisp = fall((y-0.148)*11.) * (0.13+0.31*ribbon.x)
                 + fall((y+0.185)*11.) * (0.08+0.17*ribbon.z);
      float d = max(body+silk+wisp,0.0);
      // A second, slower sheet crosses the first at a different depth.
      vec2 p2 = p+0.34*broad+0.07*detail;
      p2 = swirl(p2,core+vec2(-0.11,0.03),33.,-2.9-t*0.57);
      p2 = swirl(p2,vec2(-0.22*span,-0.27)+drift*0.3,30.,2.2+t*0.66);
      p2 += 0.083*noise3d(p2*10.0-t*0.3).rg;
      p2 += 0.026*noise3d(p2*21.0-t*0.4).rg;
      float y2 = p2.y-p2.x*0.47+0.067-t*0.012;
      float f2 = noise3d(vec2(p2.x*8.,y2*81.)).x;
      float b2 = fall(y2*6.8)*(0.22+f2*0.18)+fall((y2+0.08)*42.)*(0.16+0.16*f2);
      d = d*0.64+b2;
      vec2 back = p - drift*0.25;
      vec3 clouds = noise3d(back*3.1 + 31.2) + 0.52*noise3d(back*6.2 + 79.1)
                   + 0.18*noise3d(back*14.1+1.5);
      float veil = fall((back.y - back.x*0.35 + 0.10 + 0.2*clouds.z)*3.95);
      float light = 1.0 + 0.60*clouds.x + 0.57*clouds.y;
      float focus = smoothstep(0.11,0.33,abs(screen.x)+0.48*abs(screen.y));
      float halo = exp2(-dot(screen,screen)*4.8);
      vec3 col = mix(vec3(0.006,0.044,0.039),vec3(0.019,0.129,0.099),halo);
      col += vec3(0.035,0.131,0.073)*light*(0.35*halo+veil*0.7);
      float mist = d*light*(1.02+0.47*noise3d(sub*10.+detail*2.).z)*(0.10+0.90*focus);
      col += mix(vec3(0.31,0.65,0.46),vec3(0.84,0.98,0.88),smoothstep(0.21,0.84,mist))*mist;
      col *= (0.69+0.31*halo);
      gl_FragColor = vec4(col,1.);
    }`;

  // Some school computers and embedded web views disable WebGL entirely.
  // Use fewer moving eddies and a small software surface in those cases.
  function softwareMist(canvas) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return () => {};
    const {sin,cos,exp,min,max,abs,sqrt} = Math;
    let frame, last=-100, img, span;
    const start=performance.now();
    function draw(time) {
      frame=requestAnimationFrame(draw);
      if(time-last<47) return;
      last=time;
      const ratio=(canvas.clientWidth||innerWidth)/(canvas.clientHeight||innerHeight);
      const w=Math.round(sqrt(23500*ratio)), h=Math.round(sqrt(23500/ratio));
      if(!img || img.width!==w || img.height!==h){
        canvas.width=w; canvas.height=h;
        img=ctx.createImageData(w,h);
        span=max(0.90,min(2.2,ratio));
      }
      const t=(time-start)/1000, data=img.data;
      for(let j=0,i=0;j<h;j++){
        const y=0.5-j/h;
        for(let k=0;k<w;k++){
          const u=k/w-0.5, x=u*span;
          const bend=sin(x*12+y*8-t*0.7)+sin(x*3-y*14+t*0.38);
          const cx=(x<0?-0.31:0.29)*span+t*0.017, cy=(x<0?-0.25:0.078)+t*0.021;
          const dx=x-cx+0.018*bend, dy=y-cy+0.023*sin(9*x+4*y-t+0.8*bend);
          const rot=(x<0?-3.5:3.8)*(1+t*0.14)*exp(-23*(dx*dx+dy*dy))*min(1,abs(x)*9);
          const a=cx+dx*cos(rot)-dy*sin(rot), b=cy+dy*cos(rot)+dx*sin(rot);
          const v=b-a*0.43+0.103+0.052*sin(14*a+8*b-t+0.75*bend)+0.011*sin(33*a-29*b+t);
          const fog=exp(-38*v*v)*(0.25+0.07*bend+0.09*sin(v*94+6*a+t)+0.051*cos(v*129+4*a));
          const mist=fog+0.28*exp(-960*(v+0.04)*(v+0.04))+0.16*exp(-600*(v-0.07)*(v-0.07));
          const halo=exp(-5*(u*u+y*y));
          const light=mist*min(1,max(0.12,abs(u)*3.2+abs(y)*1.5-0.35));
          data[i++]=3+6*halo+137*light;
          data[i++]=11+42*halo+212*light;
          data[i++]=9+29*halo+164*light;
          data[i++]=255;
        }
      }
      ctx.putImageData(img,0,0);
    }
    draw(start);
    return ()=>cancelAnimationFrame(frame);
  }

  function startMist(canvas) {
    let gl;
    try {
      gl = canvas.getContext('webgl', { alpha:false, antialias:false, depth:false, stencil:false });
    } catch (_) { /* CSS backdrop remains available */ }
    if (!gl) return softwareMist(canvas);
    let buffer, texture, program, frame = 0, stopped = false;
    const shaders = [];
    function dispose(){
      if (stopped) return;
      stopped = true;
      cancelAnimationFrame(frame);
      canvas.removeEventListener('webglcontextlost', dispose);
      if (gl.isContextLost()) return;
      gl.useProgram(null);
      if (buffer) gl.deleteBuffer(buffer);
      if (texture) gl.deleteTexture(texture);
      if (program) gl.deleteProgram(program);
      shaders.forEach(s => gl.deleteShader(s));
    }
    try {
      program = gl.createProgram();
      for (const [type, source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]) {
        const shader = gl.createShader(type);
        shaders.push(shader);
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        gl.attachShader(program, shader);
      }
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
      gl.useProgram(program);
      const pos = gl.getAttribLocation(program, 'position');
      const clock = gl.getUniformLocation(program, 'clock');
      const aspect = gl.getUniformLocation(program, 'aspect');
      buffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
      gl.enableVertexAttribArray(pos);
      gl.vertexAttribPointer(pos,2,gl.FLOAT,false,0,0);

      texture = gl.createTexture();
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D,texture);
      // Deterministic, seamless vector noise for every replay.
      const bytes = new Uint8Array(256*256*4);
      let seed = 2143;
      for(let i=0;i<bytes.length;i++){
        seed = (Math.imul(1664525,seed)+1013904223)>>>0;
        bytes[i] = seed>>>24;
      }
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,256,256,0,gl.RGBA,gl.UNSIGNED_BYTE,bytes);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
      gl.uniform1i(gl.getUniformLocation(program,'field'),0);
      const begin = performance.now();
      let last = -100, pixels = 720000, slow = 0;
      function draw(now) {
        if (stopped) return;
        frame = requestAnimationFrame(draw);
        if (now - last < 21) return;
        if (now - last > 53 && ++slow >= 4 && pixels > 220000) {
          pixels *= 0.58;
          slow = 0;
        }
        last = now;
        const w = canvas.clientWidth || innerWidth;
        const h = canvas.clientHeight || innerHeight;
        const scale = Math.min(1.35, Math.sqrt(pixels/(w*h)));
        const width = Math.max(1,Math.round(w*scale));
        const height = Math.max(1,Math.round(h*scale));
        if (canvas.width !== width || canvas.height !== height) {
          canvas.width=width;
          canvas.height=height;
        }
        gl.viewport(0,0,width,height);
        gl.uniform1f(aspect,w/h);
        gl.uniform1f(clock,Math.max(0,(now-begin)*0.001));
        gl.drawArrays(gl.TRIANGLES,0,3);
      }
      canvas.addEventListener('webglcontextlost', dispose);
      draw(begin);
      canvas.style.visibility='';
    } catch (_) {
      dispose();
      canvas.style.visibility='hidden';
    }
    return dispose;
  }
  window.startMist = startMist;
})();
