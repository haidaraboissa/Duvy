// رسم الحيوان بالأبعاد الثلاثة (WebGL) من أشكال ناعمة: كرات ومخاريط وحلقات، بلا ملفات خارجية
const PET3D = (()=>{
  // ===== المصفوفات (عمود أولاً) =====
  const identity = () => [1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1];
  const mul = (a,b) => { const o = new Array(16); for (let c=0;c<4;c++) for (let r=0;r<4;r++) o[c*4+r] = a[r]*b[c*4] + a[4+r]*b[c*4+1] + a[8+r]*b[c*4+2] + a[12+r]*b[c*4+3]; return o; };
  const move = (x,y,z) => [1,0,0,0, 0,1,0,0, 0,0,1,0, x,y,z,1];
  const size = (x,y,z) => [x,0,0,0, 0,y,0,0, 0,0,z,0, 0,0,0,1];
  const rx = a => [1,0,0,0, 0,Math.cos(a),Math.sin(a),0, 0,-Math.sin(a),Math.cos(a),0, 0,0,0,1];
  const ry = a => [Math.cos(a),0,-Math.sin(a),0, 0,1,0,0, Math.sin(a),0,Math.cos(a),0, 0,0,0,1];
  const rz = a => [Math.cos(a),Math.sin(a),0,0, -Math.sin(a),Math.cos(a),0,0, 0,0,1,0, 0,0,0,1];
  const chain = (...m) => m.reduce(mul, identity());
  // مصفوفة النواظم: مقلوب منقول الجزء 3×3
  const normals = m => {
    const [a,b,c,,d,e,f,,g,h,i] = m;
    const A = e*i-f*h, B = f*g-d*i, C = d*h-e*g, det = a*A+b*B+c*C || 1;
    return [A,B,C, c*h-b*i, a*i-c*g, b*g-a*h, b*f-c*e, c*d-a*f, a*e-b*d].map(v => v/det);
  };

  // ===== الأشكال =====
  function grid(across, down, point){
    const pos = [], nor = [], idx = [];
    for (let j=0;j<=down;j++) for (let i=0;i<=across;i++){ const [p,n] = point(i/across, j/down); pos.push(...p); nor.push(...n); }
    for (let j=0;j<down;j++) for (let i=0;i<across;i++){ const a = j*(across+1)+i, b = a+across+1; idx.push(a,b,a+1, a+1,b,b+1); }
    return {pos,nor,idx};
  }
  const sphere = () => grid(36, 26, (u,v) => { const a = u*2*Math.PI, b = v*Math.PI, p = [Math.sin(b)*Math.cos(a), Math.cos(b), Math.sin(b)*Math.sin(a)]; return [p,p]; });
  // مخروط برأس مدوّر قليلاً
  const cone = () => grid(28, 10, (u,v) => { const a = u*2*Math.PI, r = v<.12 ? v*1.1 : .132+(v-.12)*.986, y = 1-v;
    return [[r*Math.cos(a), y, r*Math.sin(a)], [Math.cos(a)*.75, .66, Math.sin(a)*.75]]; });
  const torus = (arc, thick) => grid(36, 10, (u,v) => { const a = u*arc, b = v*2*Math.PI;
    return [[(1+thick*Math.cos(b))*Math.cos(a), (1+thick*Math.cos(b))*Math.sin(a), thick*Math.sin(b)], [Math.cos(b)*Math.cos(a), Math.cos(b)*Math.sin(a), Math.sin(b)]]; });

  // ===== أجزاء كل حيوان =====
  const part = (mesh, p, s, color, extra={}) => ({mesh, p, s: typeof s==="number" ? [s,s,s] : s, color, r:[0,0,0], g:[], shine:.18, ...extra});
  const ball = (p,s,c,e) => part("sphere",p,s,c,e);
  const both = fn => [...fn(-1), ...fn(1)];
  const INK = "#241a20", PINK = "#ff8fab", WHITE = "#ffffff";

  // عيون كبيرة لامعة: سر الشكل الكيوت
  const eyes = (x,y,z,k,g) => both(side => [
    ball([side*x,y,z], [.17*k,.21*k,.1*k], INK, {g, eye:y, shine:.9}),
    ball([side*x-.05*k,y+.08*k,z+.09*k], .058*k, WHITE, {g, eye:y, flat:1}),
    ball([side*x+.05*k,y-.07*k,z+.09*k], .028*k, WHITE, {g, eye:y, flat:1})
  ]);
  const cheeks = (x,y,z,g) => both(side => [ball([side*x,y,z], [.14,.085,.06], PINK, {g, r:[0,side*.65,0], shine:0})]);
  const mouth = (y,z,g) => part("arc",[0,y,z],[.11,.085,.1],INK,{g, mouth:true});

  function mammal(kind){
    const fur = {cat:"#ffb45c", dog:"#d99a5b", rabbit:"#fbf3f1"}[kind], soft = {cat:"#fff0d6", dog:"#fbe8cc", rabbit:"#ffffff"}[kind];
    const dark = {cat:"#e8892f", dog:"#8a5530", rabbit:"#efe0e0"}[kind], h = ["head"];
    const out = [
      ball([0,-.72,-.02],[.72,.68,.62],fur,{body:true}), ball([0,-.78,.38],[.45,.48,.27],soft),
      ...both(s => [ball([s*.6,-1.08,.02],[.3,.36,.42],fur), ball([s*.34,-1.31,.5],[.24,.16,.3],soft), ball([s*.26,-.78,.55],[.15,.34,.16],fur,{r:[0,0,s*-.12]})]),
      ball([0,.36,.08],[.94,.82,.8],fur,{g:h, body:true}),
      ...eyes(.35,.43,.78,1,h), ...cheeks(.6,.14,.68,h)
    ];
    if (kind==="cat") out.push(
      ...both(s => [
        part("cone",[s*.52,.82,.02],[.33,.62,.22],fur,{g:["head", s<0?"earL":"earR"], r:[0,0,s*-.38]}),
        part("cone",[s*.52,.85,.13],[.19,.43,.13],PINK,{g:["head", s<0?"earL":"earR"], r:[0,0,s*-.38]}),
        ball([s*.15,.12,.82],[.2,.15,.13],soft,{g:h}),
        ...[-.04,.07].map(d => ball([s*.62,.12+d,.74],[.27,.009,.009],"#7a4a2a",{g:h, r:[0,s*.35,s*d*2.5]})),
      ]),
      ...[-.2,0,.2].map(x => ball([x,.98,.55],[.045,.17,.06],dark,{g:h, r:[-.6,0,-x]})),
      ball([0,.22,.94],[.085,.058,.05],PINK,{g:h, shine:.7}), mouth(.06,.93,h),
      ...Array.from({length:11},(_,i) => { const a = i/10; return ball([.6+Math.sin(a*2.4)*.55, -1.15+a*1.05, -.3], .17-a*.035, i>8?soft:fur, {g:["tail"]}); }));
    if (kind==="dog") out.push(
      ...both(s => [ball([s*.9,.32,.02],[.25,.58,.2],dark,{g:["head", s<0?"earL":"earR"], r:[0,0,s*.38]})]),
      ball([-.36,.46,.7],[.3,.33,.14],dark,{g:h, r:[0,-.4,0]}),
      ball([0,.07,.74],[.4,.28,.34],soft,{g:h}), ball([0,.23,1.07],[.14,.1,.08],INK,{g:h, shine:.8}),
      mouth(.04,1.08,h), ball([0,-.15,.99],[.11,.15,.05],"#ff6f8f",{g:h, tongue:true}),
      ...Array.from({length:12},(_,i) => ball([.62+i*.052,-.95+i*.075,-.35], .17-i*.007, i>8?soft:fur, {g:["tail"]})));
    if (kind==="rabbit") out.push(
      ...both(s => [
        ball([s*.36,1.5,-.05],[.21,.72,.14],fur,{g:["head", s<0?"earL":"earR"], r:[0,0,s*-.17]}),
        ball([s*.36,1.5,.07],[.11,.55,.05],PINK,{g:["head", s<0?"earL":"earR"], r:[0,0,s*-.17], shine:0}),
        ball([s*.15,.11,.82],[.19,.15,.12],soft,{g:h}),
        ball([s*.058,-.08,.9],[.052,.085,.03],WHITE,{g:h, shine:.5})
      ]),
      ball([0,.22,.93],[.09,.065,.05],PINK,{g:h, shine:.7}), mouth(.07,.93,h),
      ball([0,-.85,-.68],.28,WHITE,{g:["tail"]}));
    return out;
  }

  function bird(){
    const h = ["head"], wing = s => ["head", s<0?"wingL":"wingR"];
    return [
      ball([0,-.12,0],[.96,1.02,.86],"#ffd23f",{g:h, body:true}), ball([0,-.45,.46],[.62,.55,.46],"#fff2b8",{g:h}),
      ...eyes(.36,.27,.8,1,h), ...cheeks(.62,-.01,.68,h),
      part("cone",[0,.05,.8],[.19,.36,.13],"#ff8c1a",{g:h, r:[Math.PI/2,0,0], shine:.6}),
      ball([0,-.05,.88],[.11,.06,.12],"#f26b0f",{g:h}),
      ...both(s => [
        ball([s*.95,-.2,-.02],[.19,.5,.4],"#ffb200",{g:wing(s), r:[0,0,s*.3]}),
        ball([s*.3,-1.2,.12],[.055,.24,.055],"#ff8c1a"),
        ...[-.12,0,.12].map(d => ball([s*.3+d,-1.38,.28],[.055,.045,.19],"#ff8c1a",{r:[0,d*2.5,0]}))
      ]),
      ...[-1,0,1].map(i => part("cone",[i*.1,.78,.05],[.09,.42-Math.abs(i)*.1,.09],"#ffb200",{g:h, r:[0,0,-i*.55]})),
      ...[-1,0,1].map(i => ball([i*.17,-.55,-.92],[.12,.07,.42],"#ff9f1c",{g:["tail"], r:[.35,-i*.35,0]}))
    ];
  }

  function fish(){
    const h = ["head"], orange = "#ff7a2f";
    return [
      ball([0,0,-.05],[.78,.76,1],orange,{g:h, body:true, shine:.5}),
      ball([0,0,-.13],[.79,.77,.13],WHITE,{g:h, shine:.5}), ball([0,0,-.63],[.655,.64,.1],WHITE,{g:h, shine:.5}),
      ...eyes(.38,.2,.8,1.12,h),
      ...both(s => [ball([s*.35,.2,.74],[.27,.3,.13],WHITE,{g:h, r:[0,s*.4,0]})]),
      ...cheeks(.55,-.13,.7,h),
      part("ring",[0,-.24,.93],[.1,.08,.1],"#e8456b",{g:h, shine:.6}),
      ball([0,.78,-.2],[.05,.34,.45],"#ffa24c",{g:h, r:[-.4,0,0]}),
      ...both(s => [ball([s*.8,-.3,.05],[.3,.055,.22],"#ffa24c",{g:["head", s<0?"wingL":"wingR"], r:[0,0,s*-.55]})]),
      ...both(s => [ball([0,s*.3,-1.32],[.055,.4,.34],"#ffa24c",{g:["head","tail"], r:[s*.65,0,0]})]),
      ball([0,0,-1.03],[.2,.26,.25],orange,{g:["head","tail"]})
    ];
  }

  // مكان الإكسسوارات على رأس كل حيوان: أعلى الرأس، والعينان
  const SPOTS = {cat:{top:1.13,x:.35,y:.43,z:.92}, dog:{top:1.15,x:.35,y:.43,z:.95}, rabbit:{top:1.14,x:.35,y:.43,z:.92},
    bird:{top:.9,x:.36,y:.27,z:.94}, fish:{top:.74,x:.38,y:.2,z:.99}};
  function accessory(wear, kind){
    const s = SPOTS[kind], g = ["head"];
    if (wear==="bow") return [
      ...both(d => [part("cone",[.46+d*.34,s.top-.12,.45],[.18,.34,.12],"#e0245e",{g, r:[0,0,d*Math.PI/2], shine:.5})]),
      ball([.46,s.top-.12,.47],.1,"#ff5c8a",{g, shine:.6})];
    if (wear==="hat") return [part("cone",[0,s.top-.1,.05],[.4,.8,.4],"#6c5ce7",{g, shine:.4}), ball([0,s.top+.72,.05],.12,"#ffd23f",{g}),
      part("ring",[0,s.top-.07,.05],[.38,.38,.38],"#ffd23f",{g, r:[Math.PI/2,0,0]})];
    if (wear==="glasses") return [...both(d => [part("ring",[d*s.x,s.y,s.z+.1],[.24,.24,.18],"#3b2c85",{g, shine:.8})]), ball([0,s.y+.03,s.z+.1],[.13,.025,.025],"#3b2c85",{g})];
    if (wear==="crown") return [part("ring",[0,s.top-.02,.08],[.36,.36,.55],"#ffcc33",{g, r:[Math.PI/2,0,0], shine:.9}),
      ...Array.from({length:6},(_,i) => { const a = i/6*2*Math.PI + .5; return part("cone",[Math.cos(a)*.36,s.top-.02,.08+Math.sin(a)*.36],[.11,.36,.11],"#ffcc33",{g, shine:.9}); }),
      ball([0,s.top+.03,.5],.075,"#e0245e",{g, shine:.9})];
    return [];
  }
  const build = kind => kind==="bird" ? bird() : kind==="fish" ? fish() : mammal(kind);
  // بقع الوسخ على الجسم
  const mud = kind => (kind==="fish" ? [[-.55,.32,.4],[.62,-.2,.15],[.35,.55,.2]] : [[-.5,.72,.66],[.62,-.6,.38],[-.3,-.95,.55]])
    .map(p => ball(p,[.15,.11,.07],"#8a6a45",{g:["head"], shine:0}));

  const PIVOT = {head:[0,-.35,0], earL:[-.5,.9,0], earR:[.5,.9,0], tail:[.55,-1.05,-.35], wingL:[-.8,.12,0], wingR:[.8,.12,0]};

  const hex = c => [1,3,5].map(i => parseInt(c.slice(i,i+2),16)/255);

  function create(canvas, kind){
    const gl = canvas.getContext("webgl", {antialias:true, premultipliedAlpha:false});
    if (!gl) return null;
    const compile = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const prog = gl.createProgram();
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, `attribute vec3 a_p; attribute vec3 a_n; uniform mat4 u_m, u_vp; uniform mat3 u_nm; varying vec3 v_n, v_w;
      void main(){ vec4 w = u_m*vec4(a_p,1.0); v_w = w.xyz; v_n = u_nm*a_n; gl_Position = u_vp*w; }`));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, `precision mediump float; varying vec3 v_n, v_w; uniform vec3 u_c; uniform float u_shine, u_flat, u_alpha;
      void main(){
        vec3 n = normalize(v_n), v = normalize(vec3(0.0,0.5,7.0)-v_w), l = normalize(vec3(-0.45,0.75,0.65));
        float d = clamp((dot(n,l)+0.55)/1.55, 0.0, 1.0);
        vec3 c = u_c*(mix(vec3(0.5,0.38,0.45), vec3(0.66,0.68,0.76), n.y*0.5+0.5) + d*d*0.55);
        c += vec3(1.0)*pow(max(dot(n,normalize(l+v)),0.0), 48.0)*u_shine;
        c += vec3(1.0,0.86,0.8)*pow(1.0-max(dot(n,v),0.0), 3.0)*0.28;
        gl_FragColor = vec4(mix(c,u_c,u_flat), u_alpha);
      }`));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
    gl.useProgram(prog);
    const loc = n => gl.getUniformLocation(prog, n);
    const U = {m:loc("u_m"), vp:loc("u_vp"), nm:loc("u_nm"), c:loc("u_c"), shine:loc("u_shine"), flat:loc("u_flat"), alpha:loc("u_alpha")};
    const aP = gl.getAttribLocation(prog,"a_p"), aN = gl.getAttribLocation(prog,"a_n");
    gl.enableVertexAttribArray(aP); gl.enableVertexAttribArray(aN);
    const buffer = (type, data) => { const b = gl.createBuffer(); gl.bindBuffer(type, b); gl.bufferData(type, data, gl.STATIC_DRAW); return b; };
    const meshes = {};
    Object.entries({sphere:sphere(), cone:cone(), ring:torus(2*Math.PI,.14), arc:torus(Math.PI,.2)}).forEach(([k,m]) => meshes[k] = {
      p:buffer(gl.ARRAY_BUFFER, new Float32Array(m.pos)), n:buffer(gl.ARRAY_BUFFER, new Float32Array(m.nor)),
      i:buffer(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(m.idx)), count:m.idx.length });
    gl.enable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.clearColor(0,0,0,0);

    const f = 1/Math.tan(.5*.56), aspect = canvas.width/canvas.height;
    const projection = [f/aspect,0,0,0, 0,f,0,0, 0,0,-1.1,-1, 0,0,-2.1,0];
    gl.uniformMatrix4fv(U.vp, false, new Float32Array(mul(projection, chain(move(0,-.27,-7.6), rx(.07)))));

    const base = build(kind), state = {sad:false, dirty:false, asleep:false, wear:"", age:1};
    let yaw = 0, turn = 0, joy = 0, nod = 0, frame = 0;

    function paint(p, root, moves, blink){
      let m = root;
      p.g.forEach(name => { const o = PIVOT[name]; m = chain(m, move(...o), moves[name] || identity(), move(-o[0],-o[1],-o[2])); });
      const pos = [...p.p], s = [...p.s]; let rot = p.r;
      if (p.eye!==undefined && blink<1){ pos[1] = p.eye + (pos[1]-p.eye)*blink; s[1] *= blink; }
      if (p.mouth){ rot = [0,0, state.sad ? 0 : Math.PI]; if (state.sad) pos[1] -= .05; }
      m = chain(m, move(...pos), rz(rot[2]), ry(rot[1]), rx(rot[0]), size(...s));
      const mesh = meshes[p.mesh];
      gl.bindBuffer(gl.ARRAY_BUFFER, mesh.p); gl.vertexAttribPointer(aP,3,gl.FLOAT,false,0,0);
      gl.bindBuffer(gl.ARRAY_BUFFER, mesh.n); gl.vertexAttribPointer(aN,3,gl.FLOAT,false,0,0);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, mesh.i);
      gl.uniformMatrix4fv(U.m, false, new Float32Array(m));
      gl.uniformMatrix3fv(U.nm, false, new Float32Array(normals(m)));
      gl.uniform3fv(U.c, hex(p.color)); gl.uniform1f(U.shine, p.shine); gl.uniform1f(U.flat, p.flat||0); gl.uniform1f(U.alpha, p.alpha===undefined ? 1 : p.alpha);
      gl.drawElements(gl.TRIANGLES, mesh.count, gl.UNSIGNED_SHORT, 0);
    }

    function render(t){
      const calm = state.asleep || state.sad, speed = state.asleep ? 1.1 : 2.4;
      const breathe = Math.sin(t*speed)*.018, hop = joy>0 ? Math.abs(Math.sin(joy*9))*.28*Math.min(1,joy) : 0;
      const blink = state.asleep ? .1 : (t%3.7 < .13 || (t%9.1 > 8.85)) ? .12 : 1;
      const swim = kind==="fish" ? Math.sin(t*1.7)*.12 : 0;
      yaw += (turn - yaw)*.15;
      const root = chain(move(0, hop+swim, 0), ry(yaw + (kind==="fish" ? 1.05 : 0) + Math.sin(t*.55)*.07), size(state.age*(1-breathe*.5), state.age*(1+breathe), state.age));
      const wag = Math.sin(t*(joy>0?14:calm?1.2:4))*(calm?.08:.28), flap = kind==="fish" ? Math.sin(t*5)*.3 : joy>0 ? Math.abs(Math.sin(t*16))*.9 : Math.sin(t*2)*.08;
      const droop = state.asleep ? .22 : state.sad ? .15 : 0, ears = state.sad||state.asleep ? .35 : (t%5.3<.25 ? Math.sin(t*40)*.12 : 0);
      const moves = {
        head: chain(rz(state.asleep ? .12 : Math.sin(t*.8)*.045), rx(droop + (nod>0 ? Math.abs(Math.sin(nod*11))*.22 : 0))),
        earL: rz(ears), earR: rz(-ears),
        tail: kind==="fish" ? ry(Math.sin(t*6)*.35) : rz(wag),
        wingL: rz(-flap), wingR: rz(flap)
      };
      gl.viewport(0,0,canvas.width,canvas.height); gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      // ظل على الأرض
      gl.depthMask(false);
      if (kind!=="fish") paint(ball([0,-1.5,.1],[1.05-hop*.7,.02,.7-hop*.4],"#3a1a22",{flat:1, alpha:.2}), identity(), {}, 1);
      gl.depthMask(true);
      [...base, ...accessory(state.wear, kind), ...(state.dirty ? mud(kind) : [])]
        .forEach(p => { if (!(p.tongue && (state.sad||state.asleep))) paint(p, root, moves, blink); });
    }

    let last = 0;
    function loop(now){
      if (!canvas.isConnected){ const lose = gl.getExtension("WEBGL_lose_context"); if (lose) lose.loseContext(); return; }
      frame = requestAnimationFrame(loop);
      if (document.hidden || now-last < 30) return;
      const dt = Math.min(.1, (now-last)/1000); last = now;
      joy = Math.max(0, joy-dt); nod = Math.max(0, nod-dt);
      render(now/1000);
    }
    // ننتظر إضافة اللوحة إلى الصفحة قبل بدء الحركة
    frame = requestAnimationFrame(loop);

    return {
      set: changes => Object.assign(state, changes),
      turn: delta => { turn += delta; },
      cheer: () => { joy = 1.4; },
      eat: () => { nod = 1.4; }
    };
  }
  return {create};
})();
