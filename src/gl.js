const VS=`attribute vec3 p,n,k;uniform vec3 T,S,C,A;uniform float ry,cy,cp,asp,sun;varying vec3 col;varying float fog;
void main(){vec3 a=p*S;float s=sin(ry),c=cos(ry);vec3 w=vec3(a.x*c+a.z*s,a.y,a.z*c-a.x*s)+T;vec3 v=w-C;
float x=v.z*sin(cy)-v.x*cos(cy),d=v.x*sin(cy)+v.z*cos(cy);float z=d*cos(cp)-v.y*sin(cp),y=v.y*cos(cp)+d*sin(cp);
vec3 m=vec3(n.x*c+n.z*s,n.y,n.z*c-n.x*s);col=k*A*(.35+.65*max(dot(m,normalize(vec3(.4,.8,.3))),0.))*sun;
fog=clamp((z-60.)/160.,0.,1.);gl_Position=vec4(x*1.5/asp,y*1.5,z*1.002-.6,z);}`;
const FS=`precision mediump float;varying vec3 col;varying float fog;uniform vec3 sky;void main(){gl_FragColor=vec4(mix(col,sky,fog),1.);}`;
export function cube(out,x,y,z,w,h,d,c){for(let a=0;a<3;a++)for(const s of[-1,1]){const n=[0,0,0];n[a]=s;const u=(a+1)%3,v=(a+2)%3;
for(const[i,j]of[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]]){const q=[0,0,0];q[a]=s/2;q[u]=i/2;q[v]=j/2;out.push(x+q[0]*w,y+q[1]*h,z+q[2]*d,...n,...c);}}}
export function setup(canvas){const g=canvas.getContext('webgl',{powerPreference:'low-power'});if(!g)return null;
const P=g.createProgram();for(const[t,src]of[[g.VERTEX_SHADER,VS],[g.FRAGMENT_SHADER,FS]]){const s=g.createShader(t);g.shaderSource(s,src);g.compileShader(s);g.attachShader(P,s);}
g.linkProgram(P);g.useProgram(P);g.enable(g.DEPTH_TEST);
const U={};for(const n of['T','S','C','A','ry','cy','cp','asp','sun','sky'])U[n]=g.getUniformLocation(P,n);
const loc=['p','n','k'].map(n=>g.getAttribLocation(P,n));
const mesh=a=>{const b=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,b);g.bufferData(g.ARRAY_BUFFER,new Float32Array(a),g.STATIC_DRAW);return{b,n:a.length/9}};
const draw=(m,T=[0,0,0],ry=0,S=[1,1,1],A=[1,1,1])=>{g.bindBuffer(g.ARRAY_BUFFER,m.b);loc.forEach((l,i)=>{g.enableVertexAttribArray(l);g.vertexAttribPointer(l,3,g.FLOAT,false,36,i*12)});g.uniform3fv(U.T,T);g.uniform3fv(U.S,S);g.uniform3fv(U.A,A);g.uniform1f(U.ry,ry);g.drawArrays(g.TRIANGLES,0,m.n)};
return{g,U,mesh,draw};}
