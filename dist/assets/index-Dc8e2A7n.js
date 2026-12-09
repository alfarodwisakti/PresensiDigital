import{c as zu,g as Av,a as Rv}from"./index-CSOzw-XN.js";function Nv(r,a){for(var n=0;n<a.length;n++){const e=a[n];if(typeof e!="string"&&!Array.isArray(e)){for(const t in e)if(t!=="default"&&!(t in r)){const o=Object.getOwnPropertyDescriptor(e,t);o&&Object.defineProperty(r,t,o.get?o:{enumerable:!0,get:()=>e[t]})}}}return Object.freeze(Object.defineProperty(r,Symbol.toStringTag,{value:"Module"}))}var rs={},an={},ts={},Uu;function sr(){return Uu||(Uu=1,(function(r){/**
 * @license
 * Copyright 2017 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(r,"__esModule",{value:!0});var a="tfjsflags",n=(function(){function s(f){this.global=f,this.flags={},this.flagRegistry={},this.urlFlags={},this.populateURLFlags()}return s.prototype.setPlatform=function(f,c){this.platform!=null&&console.warn("Platform "+this.platformName+" has already been set. "+("Overwriting the platform with "+c+".")),this.platformName=f,this.platform=c},s.prototype.registerFlag=function(f,c,i){if(this.flagRegistry[f]={evaluationFn:c,setHook:i},this.urlFlags[f]!=null){var u=this.urlFlags[f];console.warn("Setting feature override from URL "+f+": "+u+"."),this.set(f,u)}},s.prototype.get=function(f){return f in this.flags?this.flags[f]:(this.flags[f]=this.evaluateFlag(f),this.flags[f])},s.prototype.getNumber=function(f){return this.get(f)},s.prototype.getBool=function(f){return this.get(f)},s.prototype.getFlags=function(){return this.flags},Object.defineProperty(s.prototype,"features",{get:function(){return this.flags},enumerable:!0,configurable:!0}),s.prototype.set=function(f,c){if(this.flagRegistry[f]==null)throw new Error("Cannot set flag "+f+" as it has not been registered.");this.flags[f]=c,this.flagRegistry[f].setHook!=null&&this.flagRegistry[f].setHook(c)},s.prototype.evaluateFlag=function(f){if(this.flagRegistry[f]==null)throw new Error("Cannot evaluate flag '"+f+"': no evaluation function found.");return this.flagRegistry[f].evaluationFn()},s.prototype.setFlags=function(f){this.flags=Object.assign({},f)},s.prototype.reset=function(){this.flags={},this.urlFlags={},this.populateURLFlags()},s.prototype.populateURLFlags=function(){var f=this;if(!(typeof this.global>"u"||typeof this.global.location>"u"||typeof this.global.location.search>"u")){var c=e(this.global.location.search);if(a in c){var i=c[a].split(",");i.forEach(function(u){var b=u.split(":"),v=b[0],g=b[1];f.urlFlags[v]=o(v,g)})}}},s})();r.Environment=n;function e(s){var f={};return s.replace(/[?&]([^=?&]+)(?:=([^&]*))?/g,function(c){for(var i=[],u=1;u<arguments.length;u++)i[u-1]=arguments[u];return t(f,i[0],i[1]),i.join("=")}),f}r.getQueryParams=e;function t(s,f,c){s[decodeURIComponent(f)]=decodeURIComponent(c||"")}function o(s,f){if(f=f.toLowerCase(),f==="true"||f==="false")return f==="true";if(""+ +f===f)return+f;throw new Error("Could not parse value flag value "+f+" for flag "+s+".")}function d(){return r.ENV}r.env=d,r.ENV=null;function l(s){r.ENV=s}r.setEnvironmentGlobal=l})(ts)),ts}var et={},Vu;function Wn(){if(Vu)return et;Vu=1;/**
 * @license
 * Copyright 2019 Google LLC. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(et,"__esModule",{value:!0});var r=new Map,a=new Map;function n(c,i){var u=f(c,i);return r.get(u)}et.getKernel=n;function e(c){return a.get(c)}et.getGradient=e;function t(c){for(var i=r.entries(),u=[];;){var b=i.next(),v=b.done,g=b.value;if(v)break;var m=g[0],y=g[1],h=m.split("_")[0];h===c&&u.push(y)}return u}et.getKernelsForBackend=t;function o(c){var i=c.kernelName,u=c.backendName,b=f(i,u);if(r.has(b))throw new Error("The kernel '"+i+"' for backend "+("'"+u+"' is already registered"));r.set(b,c)}et.registerKernel=o;function d(c){var i=c.kernelName;a.has(i)&&console.warn("Overriding the gradient for '"+i+"'"),a.set(i,c)}et.registerGradient=d;function l(c,i){var u=f(c,i);if(!r.has(u))throw new Error("The kernel '"+c+"' for backend "+("'"+i+"' is not registered"));r.delete(u)}et.unregisterKernel=l;function s(c){if(!a.has(c))throw new Error("The gradient '"+c+"' for backend is not registered");a.delete(c)}et.unregisterGradient=s;function f(c,i){return i+"_"+c}return et}var xn={},Be={},Hu;function Pe(){if(Hu)return Be;Hu=1;/**
 * @license
 * Copyright 2017 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(Be,"__esModule",{value:!0});var r=sr();function a(q){for(var X=q.length,Z=0,ie=0;X>0;)ie=Math.random()*X|0,X--,Z=q[X],q[X]=q[ie],q[ie]=Z}Be.shuffle=a;function n(q,X,Z){return Math.max(q,Math.min(X,Z))}Be.clamp=n;function e(q){return q%2===0?q:q+1}Be.nearestLargerEven=e;function t(q){for(var X=0,Z=0;Z<q.length;Z++)X+=q[Z];return X}Be.sum=t;function o(q,X){var Z=Math.random();return X*Z+(1-Z)*q}Be.randUniform=o;function d(q,X){for(var Z=0,ie=0;ie<q.length;ie++){var ue=Number(q[ie])-Number(X[ie]);Z+=ue*ue}return Z}Be.distSquared=d;function l(q,X){if(!q)throw new Error(typeof X=="string"?X:X())}Be.assert=l;function s(q,X,Z){Z===void 0&&(Z=""),l(b(q,X),function(){return Z+(" Shapes "+q+" and "+X+" must match")})}Be.assertShapesMatch=s;function f(q){l(q!=null,function(){return"The input to the tensor constructor must be a non-null value."})}Be.assertNonNull=f;function c(q,X,Z){if(X===void 0&&(X=[]),Z===void 0&&(Z=!1),X==null&&(X=[]),Array.isArray(q)||W(q)&&!Z)for(var ie=0;ie<q.length;++ie)c(q[ie],X,Z);else X.push(q);return X}Be.flatten=c;function i(q){if(q.length===0)return 1;for(var X=q[0],Z=1;Z<q.length;Z++)X*=q[Z];return X}Be.sizeFromShape=i;function u(q){return q.length===0}Be.isScalarShape=u;function b(q,X){if(q===X)return!0;if(q==null||X==null||q.length!==X.length)return!1;for(var Z=0;Z<q.length;Z++)if(q[Z]!==X[Z])return!1;return!0}Be.arraysEqual=b;function v(q){return q%1===0}Be.isInt=v;function g(q){if(Math.tanh!=null)return Math.tanh(q);if(q===1/0)return 1;if(q===-1/0)return-1;var X=Math.exp(2*q);return(X-1)/(X+1)}Be.tanh=g;function m(q){var X=Math.ceil(Math.sqrt(q));return[X,Math.ceil(q/X)]}Be.sizeToSquarishShape=m;function y(q){for(var X=new Uint32Array(q),Z=0;Z<q;++Z)X[Z]=Z;return a(X),X}Be.createShuffledIndices=y;function h(q,X){return X<=q.length?q:q+" ".repeat(X-q.length)}Be.rightPad=h;function _(q,X,Z){return X===void 0&&(X=function(ie){return 0}),new Promise(function(ie,ue){var pe=0,G=function(){if(q()){ie();return}pe++;var te=X(pe);if(Z!=null&&pe>=Z){ue();return}setTimeout(G,te)};G()})}Be.repeatedTry=_;function p(q,X){for(var Z=1,ie=-1,ue=0;ue<q.length;++ue)if(q[ue]>=0)Z*=q[ue];else if(q[ue]===-1){if(ie!==-1)throw Error("Shapes can only have 1 implicit size. "+("Found -1 at dim "+ie+" and dim "+ue));ie=ue}else if(q[ue]<0)throw Error("Shapes can not be < 0. Found "+q[ue]+" at dim "+ue);if(ie===-1){if(X>0&&X!==Z)throw Error("Size("+X+") must match the product of shape "+q);return q}if(Z===0)throw Error("Cannot infer the missing size in ["+q+"] when there are 0 elements");if(X%Z!==0)throw Error("The implicit shape can't be a fractional number. "+("Got "+X+" / "+Z));var pe=q.slice();return pe[ie]=X/Z,pe}Be.inferFromImplicitShape=p;function x(q,X){var Z=X.length;return q=q==null?X.map(function(ie,ue){return ue}):[].concat(q),l(q.every(function(ie){return ie>=-Z&&ie<Z}),function(){return"All values in axis param must be in range [-"+Z+", "+Z+") but "+("got axis "+q)}),l(q.every(function(ie){return v(ie)}),function(){return"All values in axis param must be integers but "+("got axis "+q)}),q.map(function(ie){return ie<0?Z+ie:ie})}Be.parseAxisParam=x;function w(q,X){for(var Z=[],ie=[],ue=X!=null&&Array.isArray(X)&&X.length===0,pe=X==null||ue?null:x(X,q).sort(),G=0,te=0;te<q.length;++te){if(pe!=null){if(pe[G]===te&&q[te]!==1)throw new Error("Can't squeeze axis "+te+" since its dim '"+q[te]+"' is not 1");(pe[G]==null||pe[G]>te)&&q[te]===1&&(Z.push(q[te]),ie.push(te)),pe[G]<=te&&G++}q[te]!==1&&(Z.push(q[te]),ie.push(te))}return{newShape:Z,keptDims:ie}}Be.squeezeShape=w;function S(q,X){var Z=null;if(q==null||q==="float32")Z=new Float32Array(X);else if(q==="int32")Z=new Int32Array(X);else if(q==="bool")Z=new Uint8Array(X);else throw new Error("Unknown data type "+q);return Z}Be.getTypedArrayFromDType=S;function T(q,X){var Z=null;if(q==null||q==="float32")Z=new Float32Array(X);else if(q==="int32")Z=new Int32Array(X);else if(q==="bool")Z=new Uint8Array(X);else if(q==="string")Z=new Array(X);else throw new Error("Unknown data type "+q);return Z}Be.getArrayFromDType=T;function C(q,X){for(var Z=0;Z<q.length;Z++){var ie=q[Z];if(isNaN(ie)||!isFinite(ie))throw Error("A tensor of type "+X+" being uploaded contains "+ie+".")}}Be.checkConversionForErrors=C;function R(q){return q==="bool"||q==="complex64"||q==="float32"||q==="int32"||q==="string"}Be.isValidDtype=R;function N(q,X){return!(X==="complex64"||X==="float32"&&q!=="complex64"||X==="int32"&&q!=="float32"&&q!=="complex64"||X==="bool"&&q==="bool")}Be.hasEncodingLoss=N;function W(q){return q instanceof Float32Array||q instanceof Int32Array||q instanceof Uint8Array}Be.isTypedArray=W;function j(q){if(q==="float32"||q==="int32")return 4;if(q==="complex64")return 8;if(q==="bool")return 1;throw new Error("Unknown dtype "+q)}Be.bytesPerElement=j;function ee(q){if(q==null)return 0;var X=0;return q.forEach(function(Z){return X+=Z.length}),X}Be.bytesFromStringArray=ee;function U(q){return typeof q=="string"||q instanceof String}Be.isString=U;function oe(q){return typeof q=="boolean"}Be.isBoolean=oe;function se(q){return typeof q=="number"}Be.isNumber=se;function ne(q){return Array.isArray(q)?ne(q[0]):q instanceof Float32Array?"float32":q instanceof Int32Array||q instanceof Uint8Array?"int32":se(q)?"float32":U(q)?"string":oe(q)?"bool":"float32"}Be.inferDtype=ne;function V(q){return!!(q&&q.constructor&&q.call&&q.apply)}Be.isFunction=V;function E(q,X){for(var Z=X;Z<q;++Z)if(q%Z===0)return Z;return q}Be.nearestDivisor=E;function A(q){var X=q.length;if(X<2)return[];var Z=new Array(X-1);Z[X-2]=q[X-1];for(var ie=X-3;ie>=0;--ie)Z[ie]=Z[ie+1]*q[ie+1];return Z}Be.computeStrides=A;function D(q,X,Z){if(X==="string")throw new Error("Cannot convert a string[] to a TypedArray");if(Array.isArray(q)&&(q=c(q)),Z&&C(q,X),I(q,X))return q;if(X==null||X==="float32"||X==="complex64")return new Float32Array(q);if(X==="int32")return new Int32Array(q);if(X==="bool"){for(var ie=new Uint8Array(q.length),ue=0;ue<ie.length;++ue)Math.round(q[ue])!==0&&(ie[ue]=1);return ie}else throw new Error("Unknown data type "+X)}Be.toTypedArray=D;function k(q,X,Z){var ie=new Array;if(X.length===1)for(var ue=X[0],pe=0;pe<ue;pe++)ie[pe]=Z[q+pe];else for(var ue=X[0],G=X.slice(1),te=G.reduce(function(de,ge){return de*ge}),pe=0;pe<ue;pe++)ie[pe]=k(q+pe*te,G,Z);return ie}function B(q,X){if(q.length===0)return X[0];var Z=q.reduce(function(ie,ue){return ie*ue});if(Z===0)return[];if(Z!==X.length)throw new Error("["+q+"] does not match the input size.");return k(0,q,X)}Be.toNestedArray=B;function I(q,X){return q instanceof Float32Array&&X==="float32"||q instanceof Int32Array&&X==="int32"||q instanceof Uint8Array&&X==="bool"}function O(q,X){for(var Z=M(q,X),ie=0;ie<Z.length;ie++)Z[ie]=1;return Z}Be.makeOnesTypedArray=O;function M(q,X){if(X==null||X==="float32"||X==="complex64")return new Float32Array(q);if(X==="int32")return new Int32Array(q);if(X==="bool")return new Uint8Array(q);throw new Error("Unknown data type "+X)}Be.makeZerosTypedArray=M;function L(){return r.env().platform.now()}Be.now=L;function K(q){q.forEach(function(X){l(Number.isInteger(X)&&X>=0,function(){return"Tensor must have a shape comprised of positive integers but got "+("shape ["+q+"].")})})}Be.assertNonNegativeIntegerDimensions=K;function Y(q,X){return r.env().platform.fetch(q,X)}Be.fetch=Y;function ae(q,X){return X===void 0&&(X="utf-8"),X=X||"utf-8",r.env().platform.encode(q,X)}Be.encodeString=ae;function z(q,X){return X===void 0&&(X="utf-8"),X=X||"utf-8",r.env().platform.decode(q,X)}Be.decodeString=z;function $(q,X,Z){if(X===0)return 0;if(X===1)return q[0];for(var ie=q[q.length-1],ue=0;ue<q.length-1;++ue)ie+=Z[ue]*q[ue];return ie}Be.locToIndex=$;function Q(q,X,Z){if(X===0)return[];if(X===1)return[q];for(var ie=new Array(X),ue=0;ue<ie.length-1;++ue)ie[ue]=Math.floor(q/Z[ue]),q-=ie[ue]*Z[ue];return ie[ie.length-1]=q,ie}return Be.indexToLoc=Q,Be}var $u;function Ov(){if($u)return xn;$u=1;/**
 * @license
 * Copyright 2018 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(xn,"__esModule",{value:!0});var r=Pe(),a=(function(){function t(o,d){this.backendTimer=o,this.logger=d,d==null&&(this.logger=new e)}return t.prototype.profileKernel=function(o,d,l){var s=this,f,c=function(){f=l()},i=this.backendTimer.time(c);return f.forEach(function(u){u.data().then(function(b){n(b,u.dtype,o),i.then(function(v){var g="";v.getExtraProfileInfo!=null&&(g=v.getExtraProfileInfo()),s.logger.logKernelProfile(o,u,b,v.kernelMs,d,g)})})}),f},t})();xn.Profiler=a;function n(t,o,d){if(o!=="float32")return!1;for(var l=0;l<t.length;l++){var s=t[l];if(isNaN(s)||!isFinite(s))return console.warn("Found "+s+" in the result of '"+d+"'"),!0}return!1}xn.checkComputationForErrors=n;var e=(function(){function t(){}return t.prototype.logKernelProfile=function(o,d,l,s,f,c){var i=typeof s=="number"?r.rightPad(s+"ms",9):s.error,u=r.rightPad(o,25),b=d.rank,v=d.size,g=r.rightPad(d.shape.toString(),14),m="";for(var y in f){var h=f[y],_=h.shape||d.shape,p=_.length;m+=y+": "+p+"D "+(p>0?_:"")+" "}console.log("%c"+u+"	%c"+i+"	%c"+b+"D "+g+"	%c"+v+"	%c"+m+"	%c"+c,"font-weight:bold","color:red","color:blue","color: orange","color: green","color: steelblue")},t})();return xn.Logger=e,xn}var Yn={},ju;function Fv(){if(ju)return Yn;ju=1;/**
 * @license
 * Copyright 2017 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(Yn,"__esModule",{value:!0});var r=Pe();function a(e,t,o){for(var d={},l={},s=0;s<t.length;s++)d[t[s].id]=!0;for(var s=0;s<e.length;s++){var f=e[s],c=f.inputs;for(var i in c){for(var u=c[i],b=!1,v=0;v<t.length;v++)if(d[u.id]){f.outputs.forEach(function(w){return d[w.id]=!0}),b=!0,l[f.id]=!0;break}if(b)break}}var g={};g[o.id]=!0;for(var m={},s=e.length-1;s>=0;s--)for(var f=e[s],c=f.inputs,v=0;v<f.outputs.length;v++)if(g[f.outputs[v].id]){for(var i in c)g[c[i].id]=!0,m[f.id]=!0;break}for(var y=[],s=0;s<e.length;s++){var f=e[s];if(l[f.id]&&m[f.id]){var h={};for(var i in f.inputs){var _=f.inputs[i];d[_.id]&&(h[i]=_)}var p=Object.assign({},f);p.inputs=h,p.outputs=f.outputs,y.push(p)}}return y}Yn.getFilteredNodesXToY=a;function n(e,t,o){for(var d=function(s){var f=t[s],c=[];if(f.outputs.forEach(function(v){var g=e[v.id];g!=null?c.push(g):c.push(null)}),f.gradient==null)throw new Error("Cannot compute gradient: gradient function not found "+("for "+f.kernelName+"."));var i=f.gradient(c),u=function(v){if(!(v in i))throw new Error("Cannot backprop through input "+v+". "+("Available gradients found: "+Object.keys(i)+"."));var g=o(function(){return i[v]()});if(g.dtype!=="float32")throw new Error("Error in gradient for op "+f.kernelName+". The gradient of input "+(v+" must have 'float32' dtype, but has '"+g.dtype+"'"));var m=f.inputs[v];if(!r.arraysEqual(g.shape,m.shape))throw new Error("Error in gradient for op "+f.kernelName+". The gradient of input "+("'"+v+"' has shape '"+g.shape+"', which does not match ")+("the shape of the input '"+m.shape+"'"));if(e[m.id]==null)e[m.id]=g;else{var y=e[m.id];e[m.id]=y.add(g),y.dispose()}};for(var b in f.inputs)u(b)},l=t.length-1;l>=0;l--)d(l)}return Yn.backpropagateGradients=n,Yn}var Rr={},Aa={},Ku;function Mv(){if(Ku)return Aa;Ku=1;/**
 * @license
 * Copyright 2018 Google LLC. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(Aa,"__esModule",{value:!0});var r=Pe(),a=20,n=3,e=7;function t(c,i,u,b){var v=r.computeStrides(i),g=o(c,i,u,v),m=i.length,y=s(c,i,u,v,g),h=["Tensor"];return b&&(h.push("  dtype: "+u),h.push("  rank: "+m),h.push("  shape: ["+i+"]"),h.push("  values:")),h.push(y.map(function(_){return"    "+_}).join(`
`)),h.join(`
`)}Aa.tensorToString=t;function o(c,i,u,b){var v=r.sizeFromShape(i),g=b[b.length-1],m=new Array(g).fill(0),y=i.length,h=u==="complex64"?f(c):c;if(y>1)for(var _=0;_<v/g;_++)for(var p=_*g,x=0;x<g;x++)m[x]=Math.max(m[x],d(h[p+x],0,u).length);return m}function d(c,i,u){var b;return Array.isArray(c)?b=parseFloat(c[0].toFixed(e))+" + "+(parseFloat(c[1].toFixed(e))+"j"):r.isString(c)?b="'"+c+"'":u==="bool"?b=l(c):b=parseFloat(c.toFixed(e)).toString(),r.rightPad(b,i)}function l(c){return c===0?"false":"true"}function s(c,i,u,b,v,g){g===void 0&&(g=!0);var m=u==="complex64"?2:1,y=i[0],h=i.length;if(h===0){if(u==="complex64"){var _=f(c);return[d(_[0],0,u)]}return u==="bool"?[l(c[0])]:[c[0].toString()]}if(h===1){if(y>a){var p=n*m,x=Array.from(c.slice(0,p)),w=Array.from(c.slice((y-n)*m,y*m));return u==="complex64"&&(x=f(x),w=f(w)),["["+x.map(function(se,ne){return d(se,v[ne],u)}).join(", ")+", ..., "+w.map(function(se,ne){return d(se,v[y-n+ne],u)}).join(", ")+"]"]}var S=u==="complex64"?f(c):Array.from(c);return["["+S.map(function(se,ne){return d(se,v[ne],u)}).join(", ")+"]"]}var T=i.slice(1),C=b.slice(1),R=b[0]*m,N=[];if(y>a){for(var W=0;W<n;W++){var j=W*R,ee=j+R;N.push.apply(N,s(c.slice(j,ee),T,u,C,v,!1))}N.push("...");for(var W=y-n;W<y;W++){var j=W*R,ee=j+R;N.push.apply(N,s(c.slice(j,ee),T,u,C,v,W===y-1))}}else for(var W=0;W<y;W++){var j=W*R,ee=j+R;N.push.apply(N,s(c.slice(j,ee),T,u,C,v,W===y-1))}var U=h===2?",":"";N[0]="["+N[0]+U;for(var W=1;W<N.length-1;W++)N[W]=" "+N[W]+U;for(var oe=`,
`,W=2;W<h;W++)oe+=`
`;return N[N.length-1]=" "+N[N.length-1]+"]"+(g?"":oe),N}function f(c){for(var i=[],u=0;u<c.length;u+=2)i.push([c[u],c[u+1]]);return i}return Aa}var Xu;function qr(){if(Xu)return Rr;Xu=1;/**
 * @license
 * Copyright 2017 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */var r=Rr&&Rr.__extends||(function(){var g=function(m,y){return g=Object.setPrototypeOf||{__proto__:[]}instanceof Array&&function(h,_){h.__proto__=_}||function(h,_){for(var p in _)_.hasOwnProperty(p)&&(h[p]=_[p])},g(m,y)};return function(m,y){g(m,y);function h(){this.constructor=m}m.prototype=y===null?Object.create(y):(h.prototype=y.prototype,new h)}})(),a=Rr&&Rr.__awaiter||function(g,m,y,h){return new(y||(y=Promise))(function(_,p){function x(T){try{S(h.next(T))}catch(C){p(C)}}function w(T){try{S(h.throw(T))}catch(C){p(C)}}function S(T){T.done?_(T.value):new y(function(C){C(T.value)}).then(x,w)}S((h=h.apply(g,m||[])).next())})},n=Rr&&Rr.__generator||function(g,m){var y={label:0,sent:function(){if(p[0]&1)throw p[1];return p[1]},trys:[],ops:[]},h,_,p,x;return x={next:w(0),throw:w(1),return:w(2)},typeof Symbol=="function"&&(x[Symbol.iterator]=function(){return this}),x;function w(T){return function(C){return S([T,C])}}function S(T){if(h)throw new TypeError("Generator is already executing.");for(;y;)try{if(h=1,_&&(p=T[0]&2?_.return:T[0]?_.throw||((p=_.return)&&p.call(_),0):_.next)&&!(p=p.call(_,T[1])).done)return p;switch(_=0,p&&(T=[T[0]&2,p.value]),T[0]){case 0:case 1:p=T;break;case 4:return y.label++,{value:T[1],done:!1};case 5:y.label++,_=T[1],T=[0];continue;case 7:T=y.ops.pop(),y.trys.pop();continue;default:if(p=y.trys,!(p=p.length>0&&p[p.length-1])&&(T[0]===6||T[0]===2)){y=0;continue}if(T[0]===3&&(!p||T[1]>p[0]&&T[1]<p[3])){y.label=T[1];break}if(T[0]===6&&y.label<p[1]){y.label=p[1],p=T;break}if(p&&y.label<p[2]){y.label=p[2],y.ops.push(T);break}p[2]&&y.ops.pop(),y.trys.pop();continue}T=m.call(g,y)}catch(C){T=[6,C],_=0}finally{h=p=0}if(T[0]&5)throw T[1];return{value:T[0]?T[1]:void 0,done:!0}}};Object.defineProperty(Rr,"__esModule",{value:!0});var e=Mv(),t=Pe(),o=Pe(),d=(function(){function g(m,y,h){var _=this;if(this.dtype=y,this.shape=m.slice(),this.size=t.sizeFromShape(m),h!=null){var p=h.length;t.assert(p===this.size,function(){return"Length of values '"+p+"' does not match the size "+("inferred by the shape '"+_.size+"'.")})}if(y==="complex64")throw new Error("complex64 dtype TensorBuffers are not supported. Please create a TensorBuffer for the real and imaginary parts separately and call tf.complex(real, imag).");this.values=h||t.getArrayFromDType(y,this.size),this.strides=o.computeStrides(m)}return g.prototype.set=function(m){for(var y=this,h=[],_=1;_<arguments.length;_++)h[_-1]=arguments[_];h.length===0&&(h=[0]),t.assert(h.length===this.rank,function(){return"The number of provided coordinates ("+h.length+") must "+("match the rank ("+y.rank+")")});var p=this.locToIndex(h);this.values[p]=m},g.prototype.get=function(){for(var m=[],y=0;y<arguments.length;y++)m[y]=arguments[y];m.length===0&&(m=[0]);for(var h=0,_=0,p=m;_<p.length;_++){var x=p[_];if(x<0||x>=this.shape[h]){var w="Requested out of range element at "+m+". "+("  Buffer shape="+this.shape);throw new Error(w)}h++}for(var S=m[m.length-1],T=0;T<m.length-1;++T)S+=this.strides[T]*m[T];return this.values[S]},g.prototype.locToIndex=function(m){if(this.rank===0)return 0;if(this.rank===1)return m[0];for(var y=m[m.length-1],h=0;h<m.length-1;++h)y+=this.strides[h]*m[h];return y},g.prototype.indexToLoc=function(m){if(this.rank===0)return[];if(this.rank===1)return[m];for(var y=new Array(this.shape.length),h=0;h<y.length-1;++h)y[h]=Math.floor(m/this.strides[h]),m-=y[h]*this.strides[h];return y[y.length-1]=m,y},Object.defineProperty(g.prototype,"rank",{get:function(){return this.shape.length},enumerable:!0,configurable:!0}),g.prototype.toTensor=function(){return l().makeTensor(this.values,this.shape,this.dtype)},g})();Rr.TensorBuffer=d;var l=null,s=null,f=null;function c(g){l=g}Rr.setTensorTracker=c;function i(g){s=g}Rr.setOpHandler=i;function u(g){f=g}Rr.setDeprecationWarningFn=u;var b=(function(){function g(m,y,h,_){this.kept=!1,this.isDisposedInternal=!1,this.shape=m.slice(),this.dtype=y||"float32",this.size=t.sizeFromShape(m),this.strides=o.computeStrides(m),this.dataId=h,this.id=_,this.rankType=this.rank<5?this.rank.toString():"higher"}return g.prototype.flatten=function(){return this.throwIfDisposed(),this.as1D()},g.prototype.asScalar=function(){return this.throwIfDisposed(),t.assert(this.size===1,function(){return"The array must have only 1 element."}),this.reshape([])},g.prototype.as1D=function(){return this.throwIfDisposed(),this.reshape([this.size])},g.prototype.as2D=function(m,y){return this.throwIfDisposed(),this.reshape([m,y])},g.prototype.as3D=function(m,y,h){return this.throwIfDisposed(),this.reshape([m,y,h])},g.prototype.as4D=function(m,y,h,_){return this.throwIfDisposed(),this.reshape([m,y,h,_])},g.prototype.as5D=function(m,y,h,_,p){return this.throwIfDisposed(),this.reshape([m,y,h,_,p])},g.prototype.asType=function(m){return this.throwIfDisposed(),s.cast(this,m)},Object.defineProperty(g.prototype,"rank",{get:function(){return this.shape.length},enumerable:!0,configurable:!0}),g.prototype.buffer=function(){return a(this,void 0,void 0,function(){var m;return n(this,function(y){switch(y.label){case 0:return[4,this.data()];case 1:return m=y.sent(),[2,s.buffer(this.shape,this.dtype,m)]}})})},g.prototype.bufferSync=function(){return s.buffer(this.shape,this.dtype,this.dataSync())},g.prototype.array=function(){return a(this,void 0,void 0,function(){var m;return n(this,function(y){switch(y.label){case 0:return[4,this.data()];case 1:return m=y.sent(),[2,o.toNestedArray(this.shape,m)]}})})},g.prototype.arraySync=function(){return o.toNestedArray(this.shape,this.dataSync())},g.prototype.data=function(){return a(this,void 0,void 0,function(){var m,y;return n(this,function(h){switch(h.label){case 0:return this.throwIfDisposed(),m=l().read(this.dataId),this.dtype!=="string"?[3,2]:[4,m];case 1:y=h.sent();try{return[2,y.map(function(_){return t.decodeString(_)})]}catch{throw new Error("Failed to decode the string bytes into utf-8. To get the original bytes, call tensor.bytes().")}h.label=2;case 2:return[2,m]}})})},g.prototype.dataSync=function(){this.throwIfDisposed();var m=l().readSync(this.dataId);if(this.dtype==="string")try{return m.map(function(y){return t.decodeString(y)})}catch{throw new Error("Failed to decode the string bytes into utf-8. To get the original bytes, call tensor.bytes().")}return m},g.prototype.bytes=function(){return a(this,void 0,void 0,function(){var m;return n(this,function(y){switch(y.label){case 0:return this.throwIfDisposed(),[4,l().read(this.dataId)];case 1:return m=y.sent(),this.dtype==="string"?[2,m]:[2,new Uint8Array(m.buffer)]}})})},g.prototype.dispose=function(){this.isDisposed||(l().disposeTensor(this),this.isDisposedInternal=!0)},Object.defineProperty(g.prototype,"isDisposed",{get:function(){return this.isDisposedInternal},enumerable:!0,configurable:!0}),g.prototype.throwIfDisposed=function(){if(this.isDisposed)throw new Error("Tensor is disposed.")},g.prototype.toFloat=function(){return this.asType("float32")},g.prototype.toInt=function(){return this.asType("int32")},g.prototype.toBool=function(){return this.asType("bool")},g.prototype.print=function(m){return m===void 0&&(m=!1),s.print(this,m)},g.prototype.reshape=function(m){return this.throwIfDisposed(),s.reshape(this,m)},g.prototype.reshapeAs=function(m){return this.throwIfDisposed(),this.reshape(m.shape)},g.prototype.expandDims=function(m){return m===void 0&&(m=0),s.expandDims(this,m)},g.prototype.cumsum=function(m,y,h){return m===void 0&&(m=0),y===void 0&&(y=!1),h===void 0&&(h=!1),s.cumsum(this,m,y,h)},g.prototype.squeeze=function(m){return this.throwIfDisposed(),s.squeeze(this,m)},g.prototype.clone=function(){return this.throwIfDisposed(),s.clone(this)},g.prototype.oneHot=function(m,y,h){return this.throwIfDisposed(),s.oneHot(this,m,y,h)},g.prototype.toString=function(m){m===void 0&&(m=!1);var y=this.dataSync();return e.tensorToString(y,this.shape,this.dtype,m)},g.prototype.tile=function(m){return this.throwIfDisposed(),s.tile(this,m)},g.prototype.gather=function(m,y){return y===void 0&&(y=0),this.throwIfDisposed(),s.gather(this,m,y)},g.prototype.matMul=function(m,y,h){return y===void 0&&(y=!1),h===void 0&&(h=!1),this.throwIfDisposed(),s.matMul(this,m,y,h)},g.prototype.dot=function(m){return this.throwIfDisposed(),s.dot(this,m)},g.prototype.norm=function(m,y,h){return m===void 0&&(m="euclidean"),y===void 0&&(y=null),h===void 0&&(h=!1),this.throwIfDisposed(),s.norm(this,m,y,h)},g.prototype.slice=function(m,y){return this.throwIfDisposed(),s.slice(this,m,y)},g.prototype.reverse=function(m){return this.throwIfDisposed(),s.reverse(this,m)},g.prototype.concat=function(m,y){return y===void 0&&(y=0),this.throwIfDisposed(),m instanceof g&&(m=[m]),s.concat([this].concat(m),y)},g.prototype.split=function(m,y){return y===void 0&&(y=0),this.throwIfDisposed(),s.split(this,m,y)},g.prototype.stack=function(m,y){return y===void 0&&(y=0),s.stack([this,m],y)},g.prototype.unstack=function(m){return m===void 0&&(m=0),s.unstack(this,m)},g.prototype.pad=function(m,y){return y===void 0&&(y=0),s.pad(this,m,y)},g.prototype.batchNormalization=function(m,y,h,_,p){return h===void 0&&(h=.001),f("tf.batchNormalization() is going away. Use tf.batchNorm() instead, and note the positional argument change of scale, offset, and varianceEpsilon"),this.batchNorm(m,y,p,_,h)},g.prototype.batchNorm=function(m,y,h,_,p){return p===void 0&&(p=.001),this.throwIfDisposed(),s.batchNorm(this,m,y,h,_,p)},g.prototype.all=function(m,y){return m===void 0&&(m=null),y===void 0&&(y=!1),this.throwIfDisposed(),s.all(this,m,y)},g.prototype.any=function(m,y){return m===void 0&&(m=null),y===void 0&&(y=!1),this.throwIfDisposed(),s.any(this,m,y)},g.prototype.logSumExp=function(m,y){return m===void 0&&(m=null),y===void 0&&(y=!1),this.throwIfDisposed(),s.logSumExp(this,m,y)},g.prototype.sum=function(m,y){return m===void 0&&(m=null),y===void 0&&(y=!1),this.throwIfDisposed(),s.sum(this,m,y)},g.prototype.prod=function(m,y){return m===void 0&&(m=null),y===void 0&&(y=!1),this.throwIfDisposed(),s.prod(this,m,y)},g.prototype.mean=function(m,y){return m===void 0&&(m=null),y===void 0&&(y=!1),this.throwIfDisposed(),s.mean(this,m,y)},g.prototype.min=function(m,y){return m===void 0&&(m=null),y===void 0&&(y=!1),this.throwIfDisposed(),s.min(this,m,y)},g.prototype.max=function(m,y){return m===void 0&&(m=null),y===void 0&&(y=!1),this.throwIfDisposed(),s.max(this,m,y)},g.prototype.argMin=function(m){return m===void 0&&(m=null),this.throwIfDisposed(),s.argMin(this,m)},g.prototype.argMax=function(m){return m===void 0&&(m=null),this.throwIfDisposed(),s.argMax(this,m)},g.prototype.cast=function(m){return this.throwIfDisposed(),s.cast(this,m)},g.prototype.add=function(m){return this.throwIfDisposed(),s.add(this,m)},g.prototype.addStrict=function(m){return this.throwIfDisposed(),s.addStrict(this,m)},g.prototype.atan2=function(m){return this.throwIfDisposed(),s.atan2(this,m)},g.prototype.sub=function(m){return this.throwIfDisposed(),s.sub(this,m)},g.prototype.subStrict=function(m){return this.throwIfDisposed(),s.subStrict(this,m)},g.prototype.pow=function(m){return this.throwIfDisposed(),s.pow(this,m)},g.prototype.powStrict=function(m){return this.throwIfDisposed(),s.powStrict(this,m)},g.prototype.mul=function(m){return this.throwIfDisposed(),s.mul(this,m)},g.prototype.mulStrict=function(m){return this.throwIfDisposed(),s.mulStrict(this,m)},g.prototype.div=function(m){return this.throwIfDisposed(),s.div(this,m)},g.prototype.divNoNan=function(m){return this.throwIfDisposed(),s.divNoNan(this,m)},g.prototype.floorDiv=function(m){return this.throwIfDisposed(),s.floorDiv(this,m)},g.prototype.divStrict=function(m){return this.throwIfDisposed(),s.divStrict(this,m)},g.prototype.minimum=function(m){return this.throwIfDisposed(),s.minimum(this,m)},g.prototype.minimumStrict=function(m){return this.throwIfDisposed(),s.minimumStrict(this,m)},g.prototype.maximum=function(m){return this.throwIfDisposed(),s.maximum(this,m)},g.prototype.maximumStrict=function(m){return this.throwIfDisposed(),s.maximumStrict(this,m)},g.prototype.mod=function(m){return this.throwIfDisposed(),s.mod(this,m)},g.prototype.modStrict=function(m){return this.throwIfDisposed(),s.modStrict(this,m)},g.prototype.squaredDifferenceStrict=function(m){return this.throwIfDisposed(),s.squaredDifferenceStrict(this,m)},g.prototype.transpose=function(m){return this.throwIfDisposed(),s.transpose(this,m)},g.prototype.notEqual=function(m){return this.throwIfDisposed(),s.notEqual(this,m)},g.prototype.notEqualStrict=function(m){return this.throwIfDisposed(),s.notEqualStrict(this,m)},g.prototype.less=function(m){return this.throwIfDisposed(),s.less(this,m)},g.prototype.lessStrict=function(m){return this.throwIfDisposed(),s.lessStrict(this,m)},g.prototype.equal=function(m){return this.throwIfDisposed(),s.equal(this,m)},g.prototype.equalStrict=function(m){return this.throwIfDisposed(),s.equalStrict(this,m)},g.prototype.lessEqual=function(m){return this.throwIfDisposed(),s.lessEqual(this,m)},g.prototype.lessEqualStrict=function(m){return this.throwIfDisposed(),s.lessEqualStrict(this,m)},g.prototype.greater=function(m){return this.throwIfDisposed(),s.greater(this,m)},g.prototype.greaterStrict=function(m){return this.throwIfDisposed(),s.greaterStrict(this,m)},g.prototype.greaterEqual=function(m){return this.throwIfDisposed(),s.greaterEqual(this,m)},g.prototype.greaterEqualStrict=function(m){return this.throwIfDisposed(),s.greaterEqualStrict(this,m)},g.prototype.logicalAnd=function(m){return this.throwIfDisposed(),s.logicalAnd(this,m)},g.prototype.logicalOr=function(m){return this.throwIfDisposed(),s.logicalOr(this,m)},g.prototype.logicalNot=function(){return this.throwIfDisposed(),s.logicalNot(this)},g.prototype.logicalXor=function(m){return this.throwIfDisposed(),s.logicalXor(this,m)},g.prototype.where=function(m,y){return this.throwIfDisposed(),s.where(m,this,y)},g.prototype.neg=function(){return this.throwIfDisposed(),s.neg(this)},g.prototype.ceil=function(){return this.throwIfDisposed(),s.ceil(this)},g.prototype.floor=function(){return this.throwIfDisposed(),s.floor(this)},g.prototype.sign=function(){return this.throwIfDisposed(),s.sign(this)},g.prototype.isNaN=function(){return this.throwIfDisposed(),s.isNaN(this)},g.prototype.isInf=function(){return this.throwIfDisposed(),s.isInf(this)},g.prototype.isFinite=function(){return this.throwIfDisposed(),s.isFinite(this)},g.prototype.exp=function(){return this.throwIfDisposed(),s.exp(this)},g.prototype.expm1=function(){return this.throwIfDisposed(),s.expm1(this)},g.prototype.log=function(){return this.throwIfDisposed(),s.log(this)},g.prototype.log1p=function(){return this.throwIfDisposed(),s.log1p(this)},g.prototype.sqrt=function(){return this.throwIfDisposed(),s.sqrt(this)},g.prototype.rsqrt=function(){return this.throwIfDisposed(),s.rsqrt(this)},g.prototype.square=function(){return this.throwIfDisposed(),s.square(this)},g.prototype.reciprocal=function(){return this.throwIfDisposed(),s.reciprocal(this)},g.prototype.abs=function(){return this.throwIfDisposed(),s.abs(this)},g.prototype.clipByValue=function(m,y){return this.throwIfDisposed(),s.clipByValue(this,m,y)},g.prototype.relu=function(){return this.throwIfDisposed(),s.relu(this)},g.prototype.relu6=function(){return this.throwIfDisposed(),s.relu6(this)},g.prototype.elu=function(){return this.throwIfDisposed(),s.elu(this)},g.prototype.selu=function(){return this.throwIfDisposed(),s.selu(this)},g.prototype.leakyRelu=function(m){return m===void 0&&(m=.2),this.throwIfDisposed(),s.leakyRelu(this,m)},g.prototype.prelu=function(m){return this.throwIfDisposed(),s.prelu(this,m)},g.prototype.sigmoid=function(){return this.throwIfDisposed(),s.sigmoid(this)},g.prototype.logSigmoid=function(){return this.throwIfDisposed(),s.logSigmoid(this)},g.prototype.softplus=function(){return this.throwIfDisposed(),s.softplus(this)},g.prototype.zerosLike=function(){return this.throwIfDisposed(),s.zerosLike(this)},g.prototype.onesLike=function(){return this.throwIfDisposed(),s.onesLike(this)},g.prototype.sin=function(){return this.throwIfDisposed(),s.sin(this)},g.prototype.cos=function(){return this.throwIfDisposed(),s.cos(this)},g.prototype.tan=function(){return this.throwIfDisposed(),s.tan(this)},g.prototype.asin=function(){return this.throwIfDisposed(),s.asin(this)},g.prototype.acos=function(){return this.throwIfDisposed(),s.acos(this)},g.prototype.atan=function(){return this.throwIfDisposed(),s.atan(this)},g.prototype.sinh=function(){return this.throwIfDisposed(),s.sinh(this)},g.prototype.cosh=function(){return this.throwIfDisposed(),s.cosh(this)},g.prototype.tanh=function(){return this.throwIfDisposed(),s.tanh(this)},g.prototype.asinh=function(){return this.throwIfDisposed(),s.asinh(this)},g.prototype.acosh=function(){return this.throwIfDisposed(),s.acosh(this)},g.prototype.atanh=function(){return this.throwIfDisposed(),s.atanh(this)},g.prototype.erf=function(){return this.throwIfDisposed(),s.erf(this)},g.prototype.round=function(){return this.throwIfDisposed(),s.round(this)},g.prototype.step=function(m){return m===void 0&&(m=0),this.throwIfDisposed(),s.step(this,m)},g.prototype.softmax=function(m){return m===void 0&&(m=-1),this.throwIfDisposed(),s.softmax(this,m)},g.prototype.logSoftmax=function(m){return m===void 0&&(m=-1),this.throwIfDisposed(),s.logSoftmax(this,m)},g.prototype.resizeBilinear=function(m,y){return y===void 0&&(y=!1),this.throwIfDisposed(),s.image.resizeBilinear(this,m,y)},g.prototype.resizeNearestNeighbor=function(m,y){return y===void 0&&(y=!1),this.throwIfDisposed(),s.image.resizeNearestNeighbor(this,m,y)},g.prototype.conv1d=function(m,y,h,_,p,x){return _===void 0&&(_="NWC"),p===void 0&&(p=1),this.throwIfDisposed(),s.conv1d(this,m,y,h,_,p,x)},g.prototype.conv2d=function(m,y,h,_,p,x){return _===void 0&&(_="NHWC"),p===void 0&&(p=[1,1]),this.throwIfDisposed(),s.conv2d(this,m,y,h,_,p,x)},g.prototype.conv2dTranspose=function(m,y,h,_,p){return this.throwIfDisposed(),s.conv2dTranspose(this,m,y,h,_,p)},g.prototype.depthwiseConv2D=function(m,y,h,_,p,x){return _===void 0&&(_="NHWC"),p===void 0&&(p=[1,1]),this.throwIfDisposed(),s.depthwiseConv2d(this,m,y,h,_,p,x)},g.prototype.separableConv2d=function(m,y,h,_,p,x){return p===void 0&&(p=[1,1]),x===void 0&&(x="NHWC"),this.throwIfDisposed(),s.separableConv2d(this,m,y,h,_,p,x)},g.prototype.avgPool=function(m,y,h,_){return this.throwIfDisposed(),s.avgPool(this,m,y,h,_)},g.prototype.maxPool=function(m,y,h,_){return this.throwIfDisposed(),s.maxPool(this,m,y,h,_)},g.prototype.localResponseNormalization=function(m,y,h,_){return m===void 0&&(m=5),y===void 0&&(y=1),h===void 0&&(h=1),_===void 0&&(_=.5),s.localResponseNormalization(this,m,y,h,_)},g.prototype.pool=function(m,y,h,_,p){return this.throwIfDisposed(),s.pool(this,m,y,h,_,p)},g.prototype.variable=function(m,y,h){return m===void 0&&(m=!0),this.throwIfDisposed(),l().makeVariable(this,m,y,h)},g.prototype.unsortedSegmentSum=function(m,y){return this.throwIfDisposed(),s.unsortedSegmentSum(this,m,y)},g.prototype.batchToSpaceND=function(m,y){return this.throwIfDisposed(),s.batchToSpaceND(this,m,y)},g.prototype.spaceToBatchND=function(m,y){return this.throwIfDisposed(),s.spaceToBatchND(this,m,y)},g.prototype.topk=function(m,y){return m===void 0&&(m=1),y===void 0&&(y=!0),this.throwIfDisposed(),s.topk(this,m,y)},g.prototype.stridedSlice=function(m,y,h,_,p,x,w,S){return _===void 0&&(_=0),p===void 0&&(p=0),x===void 0&&(x=0),w===void 0&&(w=0),S===void 0&&(S=0),this.throwIfDisposed(),s.stridedSlice(this,m,y,h,_,p,x,w,S)},g.prototype.depthToSpace=function(m,y){return this.throwIfDisposed(),s.depthToSpace(this,m,y)},g.prototype.fft=function(){return this.throwIfDisposed(),s.spectral.fft(this)},g.prototype.ifft=function(){return this.throwIfDisposed(),s.spectral.ifft(this)},g.prototype.rfft=function(){return this.throwIfDisposed(),s.spectral.rfft(this)},g.prototype.irfft=function(){return this.throwIfDisposed(),s.spectral.irfft(this)},g})();Rr.Tensor=b,Object.defineProperty(b,Symbol.hasInstance,{value:function(g){return!!g&&g.dataId!=null&&g.shape!=null&&g.dtype!=null}});var v=(function(g){r(m,g);function m(y,h,_,p){var x=g.call(this,y.shape,y.dtype,y.dataId,p)||this;return x.trainable=h,x.name=_,x}return m.prototype.assign=function(y){if(y.dtype!==this.dtype)throw new Error("dtype of the new value ("+y.dtype+") and "+("previous value ("+this.dtype+") must match"));if(!t.arraysEqual(y.shape,this.shape))throw new Error("shape of the new value ("+y.shape+") and "+("previous value ("+this.shape+") must match"));l().disposeTensor(this),this.dataId=y.dataId,l().incRef(this,null)},m.prototype.dispose=function(){l().disposeVariable(this),this.isDisposedInternal=!0},m})(b);return Rr.Variable=v,Object.defineProperty(v,Symbol.hasInstance,{value:function(g){return g instanceof b&&g.assign!=null&&g.assign instanceof Function}}),Rr}var on={},ns={},Yu;function _a(){return Yu||(Yu=1,(function(r){/**
 * @license
 * Copyright 2017 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(r,"__esModule",{value:!0}),(function(s){s.R0="R0",s.R1="R1",s.R2="R2",s.R3="R3",s.R4="R4",s.R5="R5",s.R6="R6"})(r.Rank||(r.Rank={}));var a;(function(s){s.float32="float32",s.int32="int32",s.bool="int32",s.complex64="complex64"})(a||(a={}));var n;(function(s){s.float32="float32",s.int32="int32",s.bool="bool",s.complex64="complex64"})(n||(n={}));var e;(function(s){s.float32="float32",s.int32="float32",s.bool="float32",s.complex64="complex64"})(e||(e={}));var t;(function(s){s.float32="complex64",s.int32="complex64",s.bool="complex64",s.complex64="complex64"})(t||(t={}));var o={float32:e,int32:a,bool:n,complex64:t};function d(s,f){if(s==="string"||f==="string"){if(s==="string"&&f==="string")return"string";throw new Error("Can not upcast "+s+" with "+f)}return o[s][f]}r.upcastType=d;function l(s){return d(s,"int32")}r.sumOutType=l})(ns)),ns}var Qu;function Ot(){if(Qu)return on;Qu=1;/**
 * @license
 * Copyright 2018 Google LLC. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(on,"__esModule",{value:!0});var r=qr(),a=_a(),n=Pe();function e(f,c){if(f.dtype===c.dtype)return[f,c];var i=a.upcastType(f.dtype,c.dtype);return[f.cast(i),c.cast(i)]}on.makeTypesMatch=e;function t(f,c){n.assert(f.dtype===c.dtype,function(){return"The dtypes of the first("+f.dtype+") and"+(" second("+c.dtype+") input must match")})}on.assertTypesMatch=t;function o(f,c){return c.some(function(i){return i.id===f.id})}on.isTensorInList=o;function d(f){var c=[],i=new Set;return l(f,c,i),c}on.getTensorsInContainer=d;function l(f,c,i){if(f!=null){if(f instanceof r.Tensor){c.push(f);return}if(s(f)){var u=f;for(var b in u){var v=u[b];i.has(v)||(i.add(v),l(v,c,i))}}}}function s(f){return Array.isArray(f)||typeof f=="object"}return on}var Ju;function Le(){return Ju||(Ju=1,(function(r){/**
 * @license
 * Copyright 2018 Google LLC. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */var a=an&&an.__awaiter||function(y,h,_,p){return new(_||(_=Promise))(function(x,w){function S(R){try{C(p.next(R))}catch(N){w(N)}}function T(R){try{C(p.throw(R))}catch(N){w(N)}}function C(R){R.done?x(R.value):new _(function(N){N(R.value)}).then(S,T)}C((p=p.apply(y,h||[])).next())})},n=an&&an.__generator||function(y,h){var _={label:0,sent:function(){if(w[0]&1)throw w[1];return w[1]},trys:[],ops:[]},p,x,w,S;return S={next:T(0),throw:T(1),return:T(2)},typeof Symbol=="function"&&(S[Symbol.iterator]=function(){return this}),S;function T(R){return function(N){return C([R,N])}}function C(R){if(p)throw new TypeError("Generator is already executing.");for(;_;)try{if(p=1,x&&(w=R[0]&2?x.return:R[0]?x.throw||((w=x.return)&&w.call(x),0):x.next)&&!(w=w.call(x,R[1])).done)return w;switch(x=0,w&&(R=[R[0]&2,w.value]),R[0]){case 0:case 1:w=R;break;case 4:return _.label++,{value:R[1],done:!1};case 5:_.label++,x=R[1],R=[0];continue;case 7:R=_.ops.pop(),_.trys.pop();continue;default:if(w=_.trys,!(w=w.length>0&&w[w.length-1])&&(R[0]===6||R[0]===2)){_=0;continue}if(R[0]===3&&(!w||R[1]>w[0]&&R[1]<w[3])){_.label=R[1];break}if(R[0]===6&&_.label<w[1]){_.label=w[1],w=R;break}if(w&&_.label<w[2]){_.label=w[2],_.ops.push(R);break}w[2]&&_.ops.pop(),_.trys.pop();continue}R=h.call(y,_)}catch(N){R=[6,N],x=0}finally{p=w=0}if(R[0]&5)throw R[1];return{value:R[0]?R[1]:void 0,done:!0}}};Object.defineProperty(r,"__esModule",{value:!0});var e=sr(),t=Wn(),o=Ov(),d=Fv(),l=qr(),s=Ot(),f=Pe(),c=Pe(),i=(function(){function y(){this.registeredVariables={},this.nextTapeNodeId=0,this.numBytes=0,this.numTensors=0,this.numStringTensors=0,this.numDataBuffers=0,this.gradientDepth=0,this.kernelDepth=0,this.scopeStack=[],this.numDataMovesStack=[],this.nextScopeId=0,this.tensorInfo=new WeakMap,this.profiling=!1,this.activeProfile={newBytes:0,newTensors:0,peakBytes:0,kernels:[],result:null}}return y.prototype.dispose=function(){for(var h in this.registeredVariables)this.registeredVariables[h].dispose()},y})(),u=(function(){function y(h){this.ENV=h,this.registry={},this.registryFactory={},this.pendingBackendInitId=0,this.state=new i}return y.prototype.ready=function(){return a(this,void 0,void 0,function(){var h,_,p,x;return n(this,function(w){switch(w.label){case 0:if(this.pendingBackendInit!=null)return[2,this.pendingBackendInit.then(function(){})];if(this.backendInstance!=null)return[2];h=this.getSortedBackends(),_=0,w.label=1;case 1:return _<h.length?(p=h[_],[4,this.initializeBackend(p).success]):[3,5];case 2:return x=w.sent(),x?[4,this.setBackend(p)]:[3,4];case 3:return w.sent(),[2];case 4:return _++,[3,1];case 5:throw new Error("Could not initialize any backends, all backend initializations failed.")}})})},Object.defineProperty(y.prototype,"backend",{get:function(){if(this.pendingBackendInit!=null)throw new Error("Backend '"+this.backendName+"' has not yet been initialized. Make sure to await tf.ready() or await tf.setBackend() before calling other methods");if(this.backendInstance==null){var h=this.initializeBackendsAndReturnBest(),_=h.name,p=h.asyncInit;if(p)throw new Error("The highest priority backend '"+_+"' has not yet been initialized. Make sure to await tf.ready() or await tf.setBackend() before calling other methods");this.setBackend(_)}return this.backendInstance},enumerable:!0,configurable:!0}),y.prototype.backendNames=function(){return Object.keys(this.registryFactory)},y.prototype.findBackend=function(h){if(!(h in this.registry))if(h in this.registryFactory){var _=this.initializeBackend(h).asyncInit;if(_)return null}else return null;return this.registry[h]},y.prototype.findBackendFactory=function(h){return h in this.registryFactory?this.registryFactory[h].factory:null},y.prototype.registerBackend=function(h,_,p){return p===void 0&&(p=1),h in this.registryFactory?(console.warn(h+" backend was already registered. Reusing existing backend factory."),!1):(this.registryFactory[h]={factory:_,priority:p},!0)},y.prototype.setBackend=function(h){return a(this,void 0,void 0,function(){var _,p,x,w,S;return n(this,function(T){switch(T.label){case 0:if(this.registryFactory[h]==null)throw new Error("Backend name '"+h+"' not found in registry");return this.backendName=h,this.registry[h]!=null?[3,4]:(this.backendInstance=null,_=this.initializeBackend(h),p=_.success,x=_.asyncInit,x?[4,p]:[3,2]);case 1:return S=T.sent(),[3,3];case 2:S=p,T.label=3;case 3:if(w=S,!w)return[2,!1];T.label=4;case 4:return this.backendInstance=this.registry[h],this.setupRegisteredKernels(),this.profiler=new o.Profiler(this.backendInstance),[2,!0]}})})},y.prototype.setupRegisteredKernels=function(){var h=this,_=t.getKernelsForBackend(this.backendName);_.forEach(function(p){p.setupFunc!=null&&p.setupFunc(h.backendInstance)})},y.prototype.disposeRegisteredKernels=function(h){var _=this,p=t.getKernelsForBackend(h);p.forEach(function(x){x.disposeFunc!=null&&x.disposeFunc(_.registry[h])})},y.prototype.initializeBackend=function(h){var _=this,p=this.registryFactory[h];if(p==null)throw new Error("Cannot initialize backend "+h+", no registration found.");try{var x=p.factory();if(Promise.resolve(x)===x){var w=++this.pendingBackendInitId,S=x.then(function(T){return w<_.pendingBackendInitId?!1:(_.registry[h]=T,_.pendingBackendInit=null,!0)}).catch(function(T){return w<_.pendingBackendInitId||(_.pendingBackendInit=null,console.warn("Initialization of backend "+h+" failed"),console.warn(T.stack||T.message)),!1});return this.pendingBackendInit=S,{success:S,asyncInit:!0}}else return this.registry[h]=x,{success:!0,asyncInit:!1}}catch(T){return console.warn("Initialization of backend "+h+" failed"),console.warn(T.stack||T.message),{success:!1,asyncInit:!1}}},y.prototype.removeBackend=function(h){if(!(h in this.registryFactory))throw new Error(h+" backend not found in registry");this.backendName===h&&this.pendingBackendInit!=null&&this.pendingBackendInitId++,h in this.registry&&(this.disposeRegisteredKernels(h),this.registry[h].dispose(),delete this.registry[h]),delete this.registryFactory[h],this.backendName===h&&(this.pendingBackendInit=null,this.backendName=null,this.backendInstance=null)},y.prototype.getSortedBackends=function(){var h=this;if(Object.keys(this.registryFactory).length===0)throw new Error("No backend found in registry.");return Object.keys(this.registryFactory).sort(function(_,p){return h.registryFactory[p].priority-h.registryFactory[_].priority})},y.prototype.initializeBackendsAndReturnBest=function(){for(var h=this.getSortedBackends(),_=0;_<h.length;_++){var p=h[_],x=this.initializeBackend(p),w=x.success,S=x.asyncInit;if(S||w)return{name:p,asyncInit:S}}throw new Error("Could not initialize any backends, all backend initializations failed.")},y.prototype.moveData=function(h,_){var p=this.state.tensorInfo.get(_),x=p.backend,w=this.readSync(_);x.disposeData(_),p.backend=h,h.move(_,w,p.shape,p.dtype),this.shouldCheckForMemLeaks()&&this.state.numDataMovesStack[this.state.numDataMovesStack.length-1]++},y.prototype.tidy=function(h,_){var p=this,x=null;if(_==null){if(typeof h!="function")throw new Error("Please provide a function to tidy()");_=h}else{if(typeof h!="string"&&!(h instanceof String))throw new Error("When calling with two arguments, the first argument to tidy() must be a string");if(typeof _!="function")throw new Error("When calling with two arguments, the 2nd argument to tidy() must be a function");x=h}var w;return this.scopedRun(function(){return p.startScope(x)},function(){return p.endScope(w)},function(){return w=_(),w instanceof Promise&&console.error("Cannot return a Promise inside of tidy."),w})},y.prototype.scopedRun=function(h,_,p){h();try{var x=p();return _(),x}catch(w){throw _(),w}},y.prototype.nextTensorId=function(){return y.nextTensorId++},y.prototype.nextVariableId=function(){return y.nextVariableId++},y.prototype.clone=function(h){var _=this.makeTensorFromDataId(h.dataId,h.shape,h.dtype),p={x:h},x=function(S){return{x:function(){return S.toFloat()}}},w=[];return this.addTapeNode(this.state.activeScope.name,p,[_],x,w),_},y.prototype.runKernel=function(h,_,p,x,w){var S=null,T=null;return this.runKernelFunc(S,_,T,h,p,x,w)},y.prototype.shouldCheckForMemLeaks=function(){return this.ENV.getBool("IS_TEST")},y.prototype.checkKernelForMemLeak=function(h,_,p){var x=this.backend.numDataIds(),w=0;p.forEach(function(C){w+=C.dtype==="complex64"?3:1});var S=this.state.numDataMovesStack[this.state.numDataMovesStack.length-1],T=x-_-w-S;if(T>0)throw new Error("Backend '"+this.backendName+"' has an internal memory leak "+("("+T+" data ids) after running '"+h+"'"))},y.prototype.runKernelFunc=function(h,_,p,x,w,S,T){var C=this;S===void 0&&(S=[]),T===void 0&&(T=[]);var R,N=[],W=this.isTapeOn();x==null&&(x=this.state.activeScope!=null?this.state.activeScope.name:"");var j=function(V){W&&(N=V.map(function(E){return C.keep(C.clone(E))}))},ee=this.state.numBytes,U=this.state.numTensors;this.shouldCheckForMemLeaks()&&this.state.numDataMovesStack.push(0);var oe,se=t.getKernel(x,this.backendName),ne;return se!=null?oe=function(){var V=C.backend.numDataIds();ne=se.kernelFunc({inputs:_,attrs:w,backend:C.backend});var E=Array.isArray(ne)?ne:[ne];C.shouldCheckForMemLeaks()&&C.checkKernelForMemLeak(x,V,E);var A=E.map(function(k){var B=k.dataId,I=k.shape,O=k.dtype;return C.makeTensorFromDataId(B,I,O)}),D=A.filter(function(k,B){return T[B]});return j((S||[]).slice().concat(D)),A}:oe=function(){var V=C.backend.numDataIds();ne=C.tidy(function(){return h(C.backend,j)});var E=Array.isArray(ne)?ne:[ne];return C.shouldCheckForMemLeaks()&&C.checkKernelForMemLeak(x,V,E),E},this.scopedRun(function(){return C.state.kernelDepth++},function(){return C.state.kernelDepth--},function(){C.ENV.getBool("DEBUG")?R=C.profiler.profileKernel(x,_,function(){return oe()}):R=oe()}),W&&this.addTapeNode(x,_,R,p,N),this.state.profiling&&this.state.activeProfile.kernels.push({name:x,bytesAdded:this.state.numBytes-ee,totalBytesSnapshot:this.state.numBytes,tensorsAdded:this.state.numTensors-U,totalTensorsSnapshot:this.state.numTensors,inputShapes:Object.keys(_).map(function(V){return _[V].shape}),outputShapes:R.map(function(V){return V.shape})}),Array.isArray(ne)?R:R[0]},y.prototype.makeTensor=function(h,_,p,x){if(h==null)throw new Error("Values passed to engine.makeTensor() are null");p=p||"float32",x=x||this.backend;var w=h;p==="string"&&f.isString(h[0])&&(w=h.map(function(N){return f.encodeString(N)}));var S=x.write(w,_,p),T=new l.Tensor(_,p,S,this.nextTensorId());if(this.incRef(T,x),p==="string"){var C=this.state.tensorInfo.get(S),R=c.bytesFromStringArray(w);this.state.numBytes+=R-C.bytes,C.bytes=R}return T},y.prototype.makeTensorFromDataId=function(h,_,p,x){p=p||"float32";var w=new l.Tensor(_,p,h,this.nextTensorId());return this.incRef(w,x),w},y.prototype.makeVariable=function(h,_,p,x){_===void 0&&(_=!0),p=p||this.nextVariableId().toString(),x!=null&&x!==h.dtype&&(h=h.asType(x));var w=new l.Variable(h,_,p,this.nextTensorId());if(this.state.registeredVariables[w.name]!=null)throw new Error("Variable with name "+w.name+" was already registered");return this.state.registeredVariables[w.name]=w,this.incRef(w,this.backend),w},y.prototype.incRef=function(h,_){var p=this.state.tensorInfo.has(h.dataId)?this.state.tensorInfo.get(h.dataId).refCount:0;if(this.state.numTensors++,h.dtype==="string"&&this.state.numStringTensors++,p===0){this.state.numDataBuffers++;var x=0;h.dtype!=="complex64"&&h.dtype!=="string"&&(x=h.size*f.bytesPerElement(h.dtype)),this.state.tensorInfo.set(h.dataId,{backend:_||this.backend,dtype:h.dtype,shape:h.shape,bytes:x,refCount:0}),this.state.numBytes+=x}this.state.tensorInfo.get(h.dataId).refCount++,h instanceof l.Variable||this.track(h)},y.prototype.disposeTensor=function(h){if(this.state.tensorInfo.has(h.dataId)){this.state.numTensors--,h.dtype==="string"&&this.state.numStringTensors--;var _=this.state.tensorInfo.get(h.dataId),p=_.refCount;p<=1?(h.dtype!=="complex64"&&(this.state.numBytes-=_.bytes),this.state.numDataBuffers--,_.backend.disposeData(h.dataId),this.state.tensorInfo.delete(h.dataId)):this.state.tensorInfo.get(h.dataId).refCount--}},y.prototype.disposeVariables=function(){for(var h in this.state.registeredVariables){var _=this.state.registeredVariables[h];this.disposeVariable(_)}},y.prototype.disposeVariable=function(h){this.disposeTensor(h),this.state.registeredVariables[h.name]!=null&&delete this.state.registeredVariables[h.name]},y.prototype.memory=function(){var h=this.backend.memory();return h.numTensors=this.state.numTensors,h.numDataBuffers=this.state.numDataBuffers,h.numBytes=this.state.numBytes,this.state.numStringTensors>0&&(h.unreliable=!0,h.reasons==null&&(h.reasons=[]),h.reasons.push("Memory usage by string tensors is approximate (2 bytes per character)")),h},y.prototype.profile=function(h){return a(this,void 0,void 0,function(){var _,p;return n(this,function(x){return this.state.profiling=!0,_=this.state.numBytes,p=this.state.numTensors,this.state.activeProfile.kernels=[],this.state.activeProfile.result=h(),this.state.profiling=!1,this.state.activeProfile.peakBytes=Math.max.apply(Math,this.state.activeProfile.kernels.map(function(w){return w.totalBytesSnapshot})),this.state.activeProfile.newBytes=this.state.numBytes-_,this.state.activeProfile.newTensors=this.state.numTensors-p,[2,this.state.activeProfile]})})},y.prototype.isTapeOn=function(){return this.state.gradientDepth>0&&this.state.kernelDepth===0},y.prototype.addTapeNode=function(h,_,p,x,w){var S=this,T={id:this.state.nextTapeNodeId++,kernelName:h,inputs:_,outputs:p,saved:w},C=t.getGradient(h);C!=null&&(x=C.gradFunc),x!=null&&(T.gradient=function(R){return R=R.map(function(N,W){if(N==null){var j=p[W],ee=f.makeZerosTypedArray(j.size,j.dtype);return S.makeTensor(ee,j.shape,j.dtype)}return N}),x(R.length>1?R:R[0],w)}),this.state.activeTape.push(T)},y.prototype.keep=function(h){return h.kept=!0,h},y.prototype.startTape=function(){this.state.gradientDepth===0&&(this.state.activeTape=[]),this.state.gradientDepth++},y.prototype.endTape=function(){this.state.gradientDepth--},y.prototype.startScope=function(h){var _={track:[],name:"unnamed scope",id:this.state.nextScopeId++};h&&(_.name=h),this.state.scopeStack.push(_),this.state.activeScope=_},y.prototype.endScope=function(h){for(var _=this,p=s.getTensorsInContainer(h),x=new Set(p.map(function(C){return C.id})),w=0;w<this.state.activeScope.track.length;w++){var S=this.state.activeScope.track[w];!S.kept&&!x.has(S.id)&&S.dispose()}var T=this.state.scopeStack.pop();this.state.activeScope=this.state.scopeStack.length===0?null:this.state.scopeStack[this.state.scopeStack.length-1],p.forEach(function(C){!C.kept&&C.scopeId===T.id&&_.track(C)})},y.prototype.gradients=function(h,_,p,x){var w=this;if(x===void 0&&(x=!1),f.assert(_.length>0,function(){return"gradients() received an empty list of xs."}),p!=null&&p.dtype!=="float32")throw new Error("dy must have 'float32' dtype, but has '"+p.dtype+"'");var S=this.scopedRun(function(){return w.startTape()},function(){return w.endTape()},function(){return w.tidy("forward",h)});f.assert(S instanceof l.Tensor,function(){return"The result y returned by f() must be a tensor."});var T=d.getFilteredNodesXToY(this.state.activeTape,_,S);if(!x&&T.length===0&&_.length>0)throw new Error("Cannot compute gradient of y=f(x) with respect to x. Make sure that the f you passed encloses all operations that lead from x to y.");return this.tidy("backward",function(){var C={};C[S.id]=p??b(S.shape),d.backpropagateGradients(C,T,function(N){return w.tidy(N)});var R=_.map(function(N){return C[N.id]});return w.state.gradientDepth===0&&(w.state.activeTape.forEach(function(N){for(var W=0,j=N.saved;W<j.length;W++){var ee=j[W];ee.dispose()}}),w.state.activeTape=null),{value:S,grads:R}})},y.prototype.customGrad=function(h){var _=this;return f.assert(f.isFunction(h),function(){return"The f passed in customGrad(f) must be a function."}),function(){for(var p=[],x=0;x<arguments.length;x++)p[x]=arguments[x];f.assert(p.every(function(T){return T instanceof l.Tensor}),function(){return"The args passed in customGrad(f)(x1, x2,...) must all be tensors"});var w,S={};return p.forEach(function(T,C){S[C]=T}),_.runKernelFunc(function(T,C){return w=h.apply(void 0,p.concat([C])),f.assert(w.value instanceof l.Tensor,function(){return"The function f passed in customGrad(f) must return an object where `obj.value` is a tensor"}),f.assert(f.isFunction(w.gradFunc),function(){return"The function f passed in customGrad(f) must return an object where `obj.gradFunc` is a function."}),w.value},S,function(T,C){var R=w.gradFunc(T,C),N=Array.isArray(R)?R:[R];f.assert(N.length===p.length,function(){return"The function f passed in customGrad(f) must return an object where `obj.gradFunc` is a function that returns the same number of tensors as inputs passed to f(...)."}),f.assert(N.every(function(j){return j instanceof l.Tensor}),function(){return"The function f passed in customGrad(f) must return an object where `obj.gradFunc` is a function that returns a list of only tensors."});var W={};return N.forEach(function(j,ee){W[ee]=function(){return j}}),W})}},y.prototype.readSync=function(h){var _=this.state.tensorInfo.get(h);return _.backend.readSync(h)},y.prototype.read=function(h){var _=this.state.tensorInfo.get(h);return _.backend.read(h)},y.prototype.time=function(h){return a(this,void 0,void 0,function(){var _,p;return n(this,function(x){switch(x.label){case 0:return _=c.now(),[4,this.backend.time(h)];case 1:return p=x.sent(),p.wallMs=c.now()-_,[2,p]}})})},y.prototype.track=function(h){return this.state.activeScope!=null&&(h.scopeId=this.state.activeScope.id,this.state.activeScope.track.push(h)),h},Object.defineProperty(y.prototype,"registeredVariables",{get:function(){return this.state.registeredVariables},enumerable:!0,configurable:!0}),y.prototype.reset=function(){this.pendingBackendInitId++,this.state.dispose(),this.ENV.reset(),this.state=new i;for(var h in this.registry)this.disposeRegisteredKernels(h),this.registry[h].dispose(),delete this.registry[h];this.backendName=null,this.backendInstance=null,this.pendingBackendInit=null},y.nextTensorId=0,y.nextVariableId=0,y})();r.Engine=u;function b(y){var h=c.makeOnesTypedArray(c.sizeFromShape(y),"float32");return r.ENGINE.makeTensor(h,y,"float32")}var v;function g(){if(v==null){var y=void 0;if(typeof window<"u")y=window;else if(typeof zu<"u")y=zu;else if(typeof process<"u")y=process;else if(typeof self<"u")y=self;else throw new Error("Could not find a global object");v=y}return v}function m(){var y=g();if(y._tfengine==null){var h=new e.Environment(y);y._tfengine=new u(h)}return e.setEnvironmentGlobal(y._tfengine.ENV),l.setTensorTracker(function(){return y._tfengine}),y._tfengine}r.ENGINE=m()})(an)),an}var as={},Qn={},Zu;function Vs(){if(Zu)return Qn;Zu=1;/**
 * @license
 * Copyright 2017 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(Qn,"__esModule",{value:!0});function r(){var n=navigator.userAgent||navigator.vendor||window.opera;return/(android|bb\d+|meego).+mobile|avantgo|bada\/|blackberry|blazer|compal|elaine|fennec|hiptop|iemobile|ip(hone|od)|iris|kindle|lge |maemo|midp|mmp|mobile.+firefox|netfront|opera m(ob|in)i|palm( os)?|phone|p(ixi|re)\/|plucker|pocket|psp|series(4|6)0|symbian|treo|up\.(browser|link)|vodafone|wap|windows ce|xda|xiino/i.test(n)||/1207|6310|6590|3gso|4thp|50[1-6]i|770s|802s|a wa|abac|ac(er|oo|s\-)|ai(ko|rn)|al(av|ca|co)|amoi|an(ex|ny|yw)|aptu|ar(ch|go)|as(te|us)|attw|au(di|\-m|r |s )|avan|be(ck|ll|nq)|bi(lb|rd)|bl(ac|az)|br(e|v)w|bumb|bw\-(n|u)|c55\/|capi|ccwa|cdm\-|cell|chtm|cldc|cmd\-|co(mp|nd)|craw|da(it|ll|ng)|dbte|dc\-s|devi|dica|dmob|do(c|p)o|ds(12|\-d)|el(49|ai)|em(l2|ul)|er(ic|k0)|esl8|ez([4-7]0|os|wa|ze)|fetc|fly(\-|_)|g1 u|g560|gene|gf\-5|g\-mo|go(\.w|od)|gr(ad|un)|haie|hcit|hd\-(m|p|t)|hei\-|hi(pt|ta)|hp( i|ip)|hs\-c|ht(c(\-| |_|a|g|p|s|t)|tp)|hu(aw|tc)|i\-(20|go|ma)|i230|iac( |\-|\/)|ibro|idea|ig01|ikom|im1k|inno|ipaq|iris|ja(t|v)a|jbro|jemu|jigs|kddi|keji|kgt( |\/)|klon|kpt |kwc\-|kyo(c|k)|le(no|xi)|lg( g|\/(k|l|u)|50|54|\-[a-w])|libw|lynx|m1\-w|m3ga|m50\/|ma(te|ui|xo)|mc(01|21|ca)|m\-cr|me(rc|ri)|mi(o8|oa|ts)|mmef|mo(01|02|bi|de|do|t(\-| |o|v)|zz)|mt(50|p1|v )|mwbp|mywa|n10[0-2]|n20[2-3]|n30(0|2)|n50(0|2|5)|n7(0(0|1)|10)|ne((c|m)\-|on|tf|wf|wg|wt)|nok(6|i)|nzph|o2im|op(ti|wv)|oran|owg1|p800|pan(a|d|t)|pdxg|pg(13|\-([1-8]|c))|phil|pire|pl(ay|uc)|pn\-2|po(ck|rt|se)|prox|psio|pt\-g|qa\-a|qc(07|12|21|32|60|\-[2-7]|i\-)|qtek|r380|r600|raks|rim9|ro(ve|zo)|s55\/|sa(ge|ma|mm|ms|ny|va)|sc(01|h\-|oo|p\-)|sdk\/|se(c(\-|0|1)|47|mc|nd|ri)|sgh\-|shar|sie(\-|m)|sk\-0|sl(45|id)|sm(al|ar|b3|it|t5)|so(ft|ny)|sp(01|h\-|v\-|v )|sy(01|mb)|t2(18|50)|t6(00|10|18)|ta(gt|lk)|tcl\-|tdg\-|tel(i|m)|tim\-|t\-mo|to(pl|sh)|ts(70|m\-|m3|m5)|tx\-9|up(\.b|g1|si)|utst|v400|v750|veri|vi(rg|te)|vk(40|5[0-3]|\-v)|vm40|voda|vulc|vx(52|53|60|61|70|80|81|83|85|98)|w3c(\-| )|webc|whit|wi(g |nc|nw)|wmlb|wonu|x700|yas\-|your|zeto|zte\-/i.test(n.substr(0,4))}Qn.isMobile=r;function a(){return typeof window<"u"&&window.document!=null||typeof WorkerGlobalScope<"u"}return Qn.isBrowser=a,Qn}var ec;function Iv(){if(ec)return as;ec=1,Object.defineProperty(as,"__esModule",{value:!0});/**
 * @license
 * Copyright 2019 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */var r=Vs(),a=sr(),n=a.env();return n.registerFlag("DEBUG",function(){return!1},function(e){e&&console.warn("Debugging mode is ON. The output of every math call will be downloaded to CPU and checked for NaNs. This significantly impacts performance.")}),n.registerFlag("IS_BROWSER",function(){return r.isBrowser()}),n.registerFlag("IS_NODE",function(){return typeof process<"u"&&typeof process.versions<"u"&&typeof process.versions.node<"u"}),n.registerFlag("IS_CHROME",function(){return typeof navigator<"u"&&navigator!=null&&navigator.userAgent!=null&&/Chrome/.test(navigator.userAgent)&&/Google Inc/.test(navigator.vendor)}),n.registerFlag("PROD",function(){return!1}),n.registerFlag("TENSORLIKE_CHECK_SHAPE_CONSISTENCY",function(){return n.getBool("DEBUG")}),n.registerFlag("DEPRECATION_WARNINGS_ENABLED",function(){return!0}),n.registerFlag("IS_TEST",function(){return!1}),as}var wt={},os={},Ue={},Jn={},rc;function Li(){if(rc)return Jn;rc=1;/**
 * @license
 * Copyright 2018 Google LLC. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(Jn,"__esModule",{value:!0});var r={},a={alpha:!1,antialias:!1,premultipliedAlpha:!1,preserveDrawingBuffer:!1,depth:!1,stencil:!1,failIfMajorPerformanceCaveat:!0};function n(d,l){r[d]=l}Jn.setWebGLContext=n;function e(d){d in r||(r[d]=o(d));var l=r[d];return l.isContextLost()?(delete r[d],e(d)):(l.disable(l.DEPTH_TEST),l.disable(l.STENCIL_TEST),l.disable(l.BLEND),l.disable(l.DITHER),l.disable(l.POLYGON_OFFSET_FILL),l.disable(l.SAMPLE_COVERAGE),l.enable(l.SCISSOR_TEST),l.enable(l.CULL_FACE),l.cullFace(l.BACK),r[d])}Jn.getWebGLContext=e;function t(d){if(typeof OffscreenCanvas<"u"&&d===2)return new OffscreenCanvas(300,150);if(typeof document<"u")return document.createElement("canvas");throw new Error("Cannot create a canvas in this context")}function o(d){if(d!==1&&d!==2)throw new Error("Cannot get WebGL rendering context, WebGL is disabled.");var l=t(d);return l.addEventListener("webglcontextlost",function(s){s.preventDefault(),delete r[d]},!1),d===1?l.getContext("webgl",a)||l.getContext("experimental-webgl",a):l.getContext("webgl2",a)}return Jn}var is={},tc;function Jr(){return tc||(tc=1,(function(r){/**
 * @license
 * Copyright 2017 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(r,"__esModule",{value:!0});var a=sr(),n=Pe();(function(u){u[u.DENSE=0]="DENSE",u[u.SHARED_BATCH=1]="SHARED_BATCH"})(r.PackingScheme||(r.PackingScheme={})),(function(u){u[u.RENDER=0]="RENDER",u[u.UPLOAD=1]="UPLOAD",u[u.PIXELS=2]="PIXELS",u[u.DOWNLOAD=3]="DOWNLOAD"})(r.TextureUsage||(r.TextureUsage={})),(function(u){u[u.UNPACKED_FLOAT16=0]="UNPACKED_FLOAT16",u[u.UNPACKED_FLOAT32=1]="UNPACKED_FLOAT32",u[u.PACKED_4X1_UNSIGNED_BYTE=2]="PACKED_4X1_UNSIGNED_BYTE",u[u.PACKED_2X2_FLOAT32=3]="PACKED_2X2_FLOAT32",u[u.PACKED_2X2_FLOAT16=4]="PACKED_2X2_FLOAT16"})(r.PhysicalTextureType||(r.PhysicalTextureType={}));function e(u,b){return[b,u]}r.getUnpackedMatrixTextureShapeWidthHeight=e;function t(u,b){return u*b}r.getUnpackedArraySizeFromMatrixSize=t;function o(u,b){return[b*4,u]}r.getColorMatrixTextureShapeWidthHeight=o;function d(u){var b=n.sizeFromShape(u),v=Math.ceil(b/4);return n.sizeToSquarishShape(v)}r.getDenseTexShape=d;function l(u,b){if(u%b!==0)throw new Error("unpackedSize ("+u+") must be a multiple of "+(""+b));return u/b}r.getMatrixSizeFromUnpackedArraySize=l;function s(u,b,v){var g=u.length*v/4;if(b.length<g)throw new Error("matrix length ("+b.length+") must be >= "+g);for(var m=0,y=0;y<u.length;y+=4)for(var h=0;h<v;h++)b[m++]=u[y+h]}r.decodeMatrixFromUnpackedColorRGBAArray=s;function f(u,b){return[Math.max(1,Math.ceil(b/2)),Math.max(1,Math.ceil(u/2))]}r.getPackedMatrixTextureShapeWidthHeight=f;function c(u,b){var v=f(u,b),g=v[0],m=v[1];return g*m*4}r.getPackedRGBAArraySizeFromMatrixShape=c;function i(u,b){var v=u,g,m,y,h,_,p,x,w,S,T;return a.env().getNumber("WEBGL_VERSION")===2?(g=v.R32F,m=v.R16F,y=v.RGBA16F,h=v.RGBA32F,_=v.RED,x=4,w=1,S=v.HALF_FLOAT,T=v.FLOAT):(g=u.RGBA,m=u.RGBA,y=u.RGBA,h=v.RGBA,_=u.RGBA,x=4,w=4,S=b!=null?b.HALF_FLOAT_OES:null,T=u.FLOAT),p=u.RGBA,{internalFormatFloat:g,internalFormatHalfFloat:m,internalFormatPackedHalfFloat:y,internalFormatPackedFloat:h,textureFormatFloat:_,downloadTextureFormat:p,downloadUnpackNumChannels:x,defaultNumChannels:w,textureTypeHalfFloat:S,textureTypeFloat:T}}r.getTextureConfig=i})(is)),is}var nc;function ba(){if(nc)return Ue;nc=1;/**
 * @license
 * Copyright 2017 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(Ue,"__esModule",{value:!0});var r=sr(),a=Pe(),n=Li(),e=Jr();function t(G,te,le){var de=le();return te&&o(G),de}Ue.callAndCheck=t;function o(G){var te=G.getError();if(te!==G.NO_ERROR)throw new Error("WebGL Error: "+f(G,te))}var d=596e-10,l=65504;function s(G){return!!(r.env().getBool("WEBGL_RENDER_FLOAT32_ENABLED")||G===0||d<Math.abs(G)&&Math.abs(G)<l)}Ue.canBeRepresented=s;function f(G,te){switch(te){case G.NO_ERROR:return"NO_ERROR";case G.INVALID_ENUM:return"INVALID_ENUM";case G.INVALID_VALUE:return"INVALID_VALUE";case G.INVALID_OPERATION:return"INVALID_OPERATION";case G.INVALID_FRAMEBUFFER_OPERATION:return"INVALID_FRAMEBUFFER_OPERATION";case G.OUT_OF_MEMORY:return"OUT_OF_MEMORY";case G.CONTEXT_LOST_WEBGL:return"CONTEXT_LOST_WEBGL";default:return"Unknown error code "+te}}Ue.getWebGLErrorMessage=f;function c(G,te,le){return V(G,te,function(){return G.getExtension(le)},'Extension "'+le+'" not supported on this browser.')}Ue.getExtensionOrThrow=c;function i(G,te,le){var de=V(G,te,function(){return G.createShader(G.VERTEX_SHADER)},"Unable to create vertex WebGLShader.");if(t(G,te,function(){return G.shaderSource(de,le)}),t(G,te,function(){return G.compileShader(de)}),G.getShaderParameter(de,G.COMPILE_STATUS)===!1)throw console.log(G.getShaderInfoLog(de)),new Error("Failed to compile vertex shader.");return de}Ue.createVertexShader=i;function u(G,te,le){var de=V(G,te,function(){return G.createShader(G.FRAGMENT_SHADER)},"Unable to create fragment WebGLShader.");if(t(G,te,function(){return G.shaderSource(de,le)}),t(G,te,function(){return G.compileShader(de)}),G.getShaderParameter(de,G.COMPILE_STATUS)===!1)throw v(le,G.getShaderInfoLog(de)),new Error("Failed to compile fragment shader.");return de}Ue.createFragmentShader=u;var b=/ERROR: [0-9]+:([0-9]+):/g;function v(G,te){var le=b.exec(te);if(le==null){console.log("Couldn't parse line number in error: "+te),console.log(G);return}for(var de=+le[1],ge=G.split(`
`),ye=ge.length.toString().length+2,be=ge.map(function(Ce,Ne){return a.rightPad((Ne+1).toString(),ye)+Ce}),we=0,Ee=0;Ee<be.length;Ee++)we=Math.max(be[Ee].length,we);var De=be.slice(0,de-1),Te=be.slice(de-1,de),xe=be.slice(de);console.log(De.join(`
`)),console.log(te.split(`
`)[0]),console.log("%c "+a.rightPad(Te[0],we),"border:1px solid red; background-color:#e3d2d2; color:#a61717"),console.log(xe.join(`
`))}function g(G,te){return V(G,te,function(){return G.createProgram()},"Unable to create WebGLProgram.")}Ue.createProgram=g;function m(G,te,le){if(t(G,te,function(){return G.linkProgram(le)}),G.getProgramParameter(le,G.LINK_STATUS)===!1)throw console.log(G.getProgramInfoLog(le)),new Error("Failed to link vertex and fragment shaders.")}Ue.linkProgram=m;function y(G,te,le){if(t(G,te,function(){return G.validateProgram(le)}),G.getProgramParameter(le,G.VALIDATE_STATUS)===!1)throw console.log(G.getProgramInfoLog(le)),new Error("Shader program validation failed.")}Ue.validateProgram=y;function h(G,te,le){var de=V(G,te,function(){return G.createBuffer()},"Unable to create WebGLBuffer");return t(G,te,function(){return G.bindBuffer(G.ARRAY_BUFFER,de)}),t(G,te,function(){return G.bufferData(G.ARRAY_BUFFER,le,G.STATIC_DRAW)}),de}Ue.createStaticVertexBuffer=h;function _(G,te,le){var de=V(G,te,function(){return G.createBuffer()},"Unable to create WebGLBuffer");return t(G,te,function(){return G.bindBuffer(G.ELEMENT_ARRAY_BUFFER,de)}),t(G,te,function(){return G.bufferData(G.ELEMENT_ARRAY_BUFFER,le,G.STATIC_DRAW)}),de}Ue.createStaticIndexBuffer=_;function p(){return r.env().getNumber("WEBGL_VERSION")===2?1:4}Ue.getNumChannels=p;function x(G,te){return V(G,te,function(){return G.createTexture()},"Unable to create WebGLTexture.")}Ue.createTexture=x;function w(G,te){var le=r.env().getNumber("WEBGL_MAX_TEXTURE_SIZE");if(G<=0||te<=0){var de="["+G+"x"+te+"]";throw new Error("Requested texture size "+de+" is invalid.")}if(G>le||te>le){var de="["+G+"x"+te+"]",ge="["+le+"x"+le+"]";throw new Error("Requested texture size "+de+" greater than WebGL maximum on this browser / GPU "+ge+".")}}Ue.validateTextureSize=w;function S(G,te){return V(G,te,function(){return G.createFramebuffer()},"Unable to create WebGLFramebuffer.")}Ue.createFramebuffer=S;function T(G,te,le,de,ge,ye,be,we){var Ee=G.getAttribLocation(le,de);return Ee===-1?!1:(t(G,te,function(){return G.bindBuffer(G.ARRAY_BUFFER,ge)}),t(G,te,function(){return G.vertexAttribPointer(Ee,ye,G.FLOAT,!1,be,we)}),t(G,te,function(){return G.enableVertexAttribArray(Ee)}),!0)}Ue.bindVertexBufferToProgramAttribute=T;function C(G,te,le,de){E(G,de),t(G,te,function(){return G.activeTexture(G.TEXTURE0+de)}),t(G,te,function(){return G.bindTexture(G.TEXTURE_2D,le)})}Ue.bindTextureUnit=C;function R(G,te,le){E(G,le),t(G,te,function(){return G.activeTexture(G.TEXTURE0+le)}),t(G,te,function(){return G.bindTexture(G.TEXTURE_2D,null)})}Ue.unbindTextureUnit=R;function N(G,te,le,de){return V(G,te,function(){return G.getUniformLocation(le,de)},'uniform "'+de+'" not present in program.')}Ue.getProgramUniformLocationOrThrow=N;function W(G,te,le){return G.getUniformLocation(te,le)}Ue.getProgramUniformLocation=W;function j(G,te,le,de,ge,ye){t(G,te,function(){return C(G,te,de,ye)}),t(G,te,function(){return G.uniform1i(ge,ye)})}Ue.bindTextureToProgramUniformSampler=j;function ee(G,te){t(G,te,function(){return G.bindFramebuffer(G.FRAMEBUFFER,null)}),t(G,te,function(){return G.viewport(0,0,G.canvas.width,G.canvas.height)}),t(G,te,function(){return G.scissor(0,0,G.canvas.width,G.canvas.height)})}Ue.bindCanvasToFramebuffer=ee;function U(G,te,le,de){t(G,te,function(){return G.bindFramebuffer(G.FRAMEBUFFER,de)}),t(G,te,function(){return G.framebufferTexture2D(G.FRAMEBUFFER,G.COLOR_ATTACHMENT0,G.TEXTURE_2D,le,0)})}Ue.bindColorTextureToFramebuffer=U;function oe(G,te,le){t(G,te,function(){return G.bindFramebuffer(G.FRAMEBUFFER,le)}),t(G,te,function(){return G.framebufferTexture2D(G.FRAMEBUFFER,G.COLOR_ATTACHMENT0,G.TEXTURE_2D,null,0)})}Ue.unbindColorTextureFromFramebuffer=oe;function se(G){var te=G.checkFramebufferStatus(G.FRAMEBUFFER);if(te!==G.FRAMEBUFFER_COMPLETE)throw new Error("Error binding framebuffer: "+ne(G,te))}Ue.validateFramebuffer=se;function ne(G,te){switch(te){case G.FRAMEBUFFER_INCOMPLETE_ATTACHMENT:return"FRAMEBUFFER_INCOMPLETE_ATTACHMENT";case G.FRAMEBUFFER_INCOMPLETE_MISSING_ATTACHMENT:return"FRAMEBUFFER_INCOMPLETE_MISSING_ATTACHMENT";case G.FRAMEBUFFER_INCOMPLETE_DIMENSIONS:return"FRAMEBUFFER_INCOMPLETE_DIMENSIONS";case G.FRAMEBUFFER_UNSUPPORTED:return"FRAMEBUFFER_UNSUPPORTED";default:return"unknown error "+te}}Ue.getFramebufferErrorMessage=ne;function V(G,te,le,de){var ge=t(G,te,function(){return le()});if(ge==null)throw new Error(de);return ge}function E(G,te){var le=G.MAX_COMBINED_TEXTURE_IMAGE_UNITS-1,de=te+G.TEXTURE0;if(de<G.TEXTURE0||de>le){var ge="[gl.TEXTURE0, gl.TEXTURE"+le+"]";throw new Error("textureUnit must be in "+ge+".")}}function A(G,te){return te===void 0&&(te=2),a.sizeFromShape(G.slice(0,G.length-te))}Ue.getBatchDim=A;function D(G){if(G.length===0)throw Error("Cannot get rows and columns of an empty shape array.");return[G.length>1?G[G.length-2]:1,G[G.length-1]]}Ue.getRowsCols=D;function k(G){var te=[1,1,1],le=G.length===0||G.length===1&&G[0]===1;return le||(te=[A(G)].concat(D(G))),te}Ue.getShapeAs3D=k;function B(G,te){var le;te===void 0&&(te=!1);var de=r.env().getNumber("WEBGL_MAX_TEXTURE_SIZE");if(te&&(de=de*2,G=G.map(function(De,Te){return Te>=G.length-2?a.nearestLargerEven(G[Te]):G[Te]}),G.length===1&&(G=[2,G[0]])),G.length!==2){var ge=a.squeezeShape(G);G=ge.newShape}var ye=a.sizeFromShape(G);if(G.length<=1&&ye<=de)return[1,ye];if(G.length===2&&G[0]<=de&&G[1]<=de)return G;if(G.length===3&&G[0]*G[1]<=de&&G[2]<=de)return[G[0]*G[1],G[2]];if(G.length===3&&G[0]<=de&&G[1]*G[2]<=de)return[G[0],G[1]*G[2]];if(G.length===4&&G[0]*G[1]*G[2]<=de&&G[3]<=de)return[G[0]*G[1]*G[2],G[3]];if(G.length===4&&G[0]<=de&&G[1]*G[2]*G[3]<=de)return[G[0],G[1]*G[2]*G[3]];if(te){var be=A(G),we=2,Ee=2;return G.length&&(le=D(G),we=le[0],Ee=le[1]),ye=be*(we/2)*(Ee/2),a.sizeToSquarishShape(ye).map(function(De){return De*2})}return a.sizeToSquarishShape(ye)}Ue.getTextureShapeFromLogicalShape=B;function I(G){return G%2===0}function O(G,te){if(G=G.slice(-2),te=te.slice(-2),a.arraysEqual(G,te)||!G.length||!te.length||G[0]===0||G[1]===0||te[0]===0||te[1]===0)return!0;if(G.length!==te.length){var le=G.slice(-1)[0],de=te.slice(-1)[0];if(le===de||I(le)&&I(de)&&(G[0]===1||te[0]===1))return!0}return G[1]===te[1]&&I(G[0])&&I(te[0])}Ue.isReshapeFree=O;var M,L;function K(G){if(M==null){var te=n.getWebGLContext(G);M=te.getParameter(te.MAX_TEXTURE_SIZE)}return M}Ue.getWebGLMaxTextureSize=K;function Y(){M=null}Ue.resetMaxTextureSize=Y;function ae(){L=null}Ue.resetMaxTexturesInShader=ae;function z(G){if(L==null){var te=n.getWebGLContext(G);L=te.getParameter(te.MAX_TEXTURE_IMAGE_UNITS)}return Math.min(16,L)}Ue.getMaxTexturesInShader=z;function $(G){if(G===0)return 0;var te,le=n.getWebGLContext(G);return Q(le,"EXT_disjoint_timer_query_webgl2")&&G===2?te=2:Q(le,"EXT_disjoint_timer_query")?te=1:te=0,te}Ue.getWebGLDisjointQueryTimerVersion=$;function Q(G,te){var le=G.getExtension(te);return le!=null}Ue.hasExtension=Q;function q(G){try{var te=n.getWebGLContext(G);if(te!=null)return!0}catch{return!1}return!1}Ue.isWebGLVersionEnabled=q;function X(G){if(G===0)return!1;var te=n.getWebGLContext(G);if(G===1){if(!Q(te,"OES_texture_float"))return!1}else if(!Q(te,"EXT_color_buffer_float"))return!1;var le=ie(te);return le}Ue.isCapableOfRenderingToFloatTexture=X;function Z(G){if(G===0)return!1;var te=n.getWebGLContext(G);if(G===1){if(!Q(te,"OES_texture_float")||!Q(te,"WEBGL_color_buffer_float"))return!1}else{if(Q(te,"EXT_color_buffer_float"))return ie(te);var le="EXT_color_buffer_half_float";if(Q(te,le)){var de=te.getExtension(le);return ue(te,de)}return!1}var ge=ie(te);return ge}Ue.isDownloadFloatTextureEnabled=Z;function ie(G){var te=e.getTextureConfig(G),le=G.createTexture();G.bindTexture(G.TEXTURE_2D,le);var de=1,ge=1;G.texImage2D(G.TEXTURE_2D,0,te.internalFormatFloat,de,ge,0,te.textureFormatFloat,te.textureTypeFloat,null);var ye=G.createFramebuffer();G.bindFramebuffer(G.FRAMEBUFFER,ye),G.framebufferTexture2D(G.FRAMEBUFFER,G.COLOR_ATTACHMENT0,G.TEXTURE_2D,le,0);var be=G.checkFramebufferStatus(G.FRAMEBUFFER)===G.FRAMEBUFFER_COMPLETE;return G.bindTexture(G.TEXTURE_2D,null),G.bindFramebuffer(G.FRAMEBUFFER,null),G.deleteTexture(le),G.deleteFramebuffer(ye),be}function ue(G,te){var le=e.getTextureConfig(G,te),de=G.createTexture();G.bindTexture(G.TEXTURE_2D,de);var ge=1,ye=1;G.texImage2D(G.TEXTURE_2D,0,le.internalFormatHalfFloat,ge,ye,0,le.textureFormatFloat,le.textureTypeHalfFloat,null);var be=G.createFramebuffer();G.bindFramebuffer(G.FRAMEBUFFER,be),G.framebufferTexture2D(G.FRAMEBUFFER,G.COLOR_ATTACHMENT0,G.TEXTURE_2D,de,0);var we=G.checkFramebufferStatus(G.FRAMEBUFFER)===G.FRAMEBUFFER_COMPLETE;return G.bindTexture(G.TEXTURE_2D,null),G.bindFramebuffer(G.FRAMEBUFFER,null),G.deleteTexture(de),G.deleteFramebuffer(be),we}function pe(G){if(G!==2)return!1;var te=n.getWebGLContext(G),le=te.fenceSync!=null;return le}return Ue.isWebGLFenceEnabled=pe,Ue}var ac;function Bv(){if(ac)return os;ac=1;/**
 * @license
 * Copyright 2019 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(os,"__esModule",{value:!0});var r=Vs(),a=sr(),n=ba(),e=a.env();return e.registerFlag("HAS_WEBGL",function(){return e.getNumber("WEBGL_VERSION")>0}),e.registerFlag("WEBGL_VERSION",function(){return n.isWebGLVersionEnabled(2)?2:n.isWebGLVersionEnabled(1)?1:0}),e.registerFlag("WEBGL_BUFFER_SUPPORTED",function(){return e.get("WEBGL_VERSION")===2}),e.registerFlag("WEBGL_CPU_FORWARD",function(){return!0}),e.registerFlag("WEBGL_FORCE_F16_TEXTURES",function(){return!1}),e.registerFlag("WEBGL_PACK",function(){return e.getBool("HAS_WEBGL")}),e.registerFlag("WEBGL_PACK_NORMALIZATION",function(){return e.getBool("WEBGL_PACK")}),e.registerFlag("WEBGL_PACK_CLIP",function(){return e.getBool("WEBGL_PACK")}),e.registerFlag("WEBGL_PACK_DEPTHWISECONV",function(){return!1}),e.registerFlag("WEBGL_PACK_BINARY_OPERATIONS",function(){return e.getBool("WEBGL_PACK")}),e.registerFlag("WEBGL_PACK_UNARY_OPERATIONS",function(){return e.getBool("WEBGL_PACK")}),e.registerFlag("WEBGL_PACK_ARRAY_OPERATIONS",function(){return e.getBool("WEBGL_PACK")}),e.registerFlag("WEBGL_PACK_IMAGE_OPERATIONS",function(){return e.getBool("WEBGL_PACK")}),e.registerFlag("WEBGL_PACK_REDUCE",function(){return e.getBool("WEBGL_PACK")}),e.registerFlag("WEBGL_LAZILY_UNPACK",function(){return e.getBool("WEBGL_PACK")}),e.registerFlag("WEBGL_CONV_IM2COL",function(){return e.getBool("WEBGL_PACK")}),e.registerFlag("WEBGL_MAX_TEXTURE_SIZE",function(){return n.getWebGLMaxTextureSize(e.getNumber("WEBGL_VERSION"))}),e.registerFlag("WEBGL_MAX_TEXTURES_IN_SHADER",function(){return n.getMaxTexturesInShader(e.getNumber("WEBGL_VERSION"))}),e.registerFlag("WEBGL_DISJOINT_QUERY_TIMER_EXTENSION_VERSION",function(){var t=e.getNumber("WEBGL_VERSION");return t===0?0:n.getWebGLDisjointQueryTimerVersion(t)}),e.registerFlag("WEBGL_DISJOINT_QUERY_TIMER_EXTENSION_RELIABLE",function(){return e.getNumber("WEBGL_DISJOINT_QUERY_TIMER_EXTENSION_VERSION")>0&&!r.isMobile()}),e.registerFlag("WEBGL_RENDER_FLOAT32_CAPABLE",function(){return n.isCapableOfRenderingToFloatTexture(e.getNumber("WEBGL_VERSION"))}),e.registerFlag("WEBGL_RENDER_FLOAT32_ENABLED",function(){return e.getBool("WEBGL_FORCE_F16_TEXTURES")?!1:e.getBool("WEBGL_RENDER_FLOAT32_CAPABLE")}),e.registerFlag("WEBGL_DOWNLOAD_FLOAT_ENABLED",function(){return n.isDownloadFloatTextureEnabled(e.getNumber("WEBGL_VERSION"))}),e.registerFlag("WEBGL_FENCE_API_ENABLED",function(){return n.isWebGLFenceEnabled(e.getNumber("WEBGL_VERSION"))}),e.registerFlag("WEBGL_SIZE_UPLOAD_UNIFORM",function(){var t=e.getBool("WEBGL_RENDER_FLOAT32_ENABLED");return t?4:0}),os}var lr={},oc;function Ur(){if(oc)return lr;oc=1;/**
 * @license
 * Copyright 2018 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(lr,"__esModule",{value:!0});var r=Le(),a=sr(),n=qr(),e=Ot();function t(){a.env().set("PROD",!0)}lr.enableProdMode=t;function o(){a.env().set("DEBUG",!0)}lr.enableDebugMode=o;function d(){a.env().set("DEPRECATION_WARNINGS_ENABLED",!1),console.warn("TensorFlow.js deprecation warnings have been disabled.")}lr.disableDeprecationWarnings=d;function l(C){a.env().getBool("DEPRECATION_WARNINGS_ENABLED")&&console.warn(C+" You can disable deprecation warnings with tf.disableDeprecationWarnings().")}lr.deprecationWarn=l,n.setDeprecationWarningFn(l);function s(){r.ENGINE.disposeVariables()}lr.disposeVariables=s;function f(){return r.ENGINE}lr.engine=f;function c(){return r.ENGINE.memory()}lr.memory=c;function i(C){return r.ENGINE.profile(C)}lr.profile=i;function u(C,R){return r.ENGINE.tidy(C,R)}lr.tidy=u;function b(C){var R=e.getTensorsInContainer(C);R.forEach(function(N){return N.dispose()})}lr.dispose=b;function v(C){return r.ENGINE.keep(C)}lr.keep=v;function g(C){return r.ENGINE.time(C)}lr.time=g;function m(C){return r.ENGINE.setBackend(C)}lr.setBackend=m;function y(){return r.ENGINE.ready()}lr.ready=y;function h(){return r.ENGINE.backendName}lr.getBackend=h;function _(C){r.ENGINE.removeBackend(C)}lr.removeBackend=_;function p(C){return r.ENGINE.findBackend(C)}lr.findBackend=p;function x(C){return r.ENGINE.findBackendFactory(C)}lr.findBackendFactory=x;function w(C,R,N){return N===void 0&&(N=1),r.ENGINE.registerBackend(C,R,N)}lr.registerBackend=w;function S(){return r.ENGINE.backend}lr.backend=S;function T(C,R){a.env().setPlatform(C,R)}return lr.setPlatform=T,lr}var Zn={},ic;function Hs(){if(ic)return Zn;ic=1;/**
 * @license
 * Copyright 2018 Google LLC. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(Zn,"__esModule",{value:!0});var r=sr();function a(){for(var e=[],t=0;t<arguments.length;t++)e[t]=arguments[t];r.env().getBool("IS_TEST")||console.warn.apply(console,e)}Zn.warn=a;function n(){for(var e=[],t=0;t<arguments.length;t++)e[t]=arguments[t];r.env().getBool("IS_TEST")||console.log.apply(console,e)}return Zn.log=n,Zn}var sn={},wn={},sc;function Ve(){if(sc)return wn;sc=1;/**
 * @license
 * Copyright 2018 Google LLC. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(wn,"__esModule",{value:!0});var r=Le(),a=sr(),n=qr(),e=Pe();function t(f,c){var i=f;if(e.isTypedArray(f))return c==="string"?[]:[f.length];if(!Array.isArray(f))return[];for(var u=[];Array.isArray(i)||e.isTypedArray(i)&&c!=="string";)u.push(i.length),i=i[0];return Array.isArray(f)&&a.env().getBool("TENSORLIKE_CHECK_SHAPE_CONSISTENCY")&&o(f,u,[]),u}wn.inferShape=t;function o(f,c,i){if(i=i||[],!Array.isArray(f)&&!e.isTypedArray(f)){e.assert(c.length===0,function(){return"Element arr["+i.join("][")+"] is a primitive, "+("but should be an array/TypedArray of "+c[0]+" elements")});return}e.assert(c.length>0,function(){return"Element arr["+i.join("][")+"] should be a primitive, "+("but is an array of "+f.length+" elements")}),e.assert(f.length===c[0],function(){return"Element arr["+i.join("][")+"] should have "+c[0]+" "+("elements, but has "+f.length+" elements")});for(var u=c.slice(1),b=0;b<f.length;++b)o(f[b],u,i.concat(b))}function d(f,c,i,u){if(f!=null&&(f!=="numeric"&&f!==c||f==="numeric"&&c==="string"))throw new Error("Argument '"+i+"' passed to '"+u+"' must "+("be "+f+" tensor, but got "+c+" tensor"))}function l(f,c,i,u){if(u===void 0&&(u="numeric"),f instanceof n.Tensor)return d(u,f.dtype,c,i),f;var b=e.inferDtype(f);if(b!=="string"&&["bool","int32","float32"].indexOf(u)>=0&&(b=u),d(u,b,c,i),f==null||!e.isTypedArray(f)&&!Array.isArray(f)&&typeof f!="number"&&typeof f!="boolean"&&typeof f!="string"){var v=f==null?"null":f.constructor.name;throw new Error("Argument '"+c+"' passed to '"+i+"' must be a "+("Tensor or TensorLike, but got '"+v+"'"))}var g=t(f,b);!e.isTypedArray(f)&&!Array.isArray(f)&&(f=[f]);var m=!0,y=b!=="string"?e.toTypedArray(f,b,a.env().getBool("DEBUG")):e.flatten(f,[],m);return r.ENGINE.makeTensor(y,g,b)}wn.convertToTensor=l;function s(f,c,i,u){if(u===void 0&&(u="numeric"),!Array.isArray(f))throw new Error("Argument "+c+" passed to "+i+" must be a `Tensor[]` or `TensorLike[]`");var b=f;return b.map(function(v,g){return l(v,c+"["+g+"]",i)},u)}return wn.convertToTensorArray=s,wn}var jr={},uc;function Ft(){if(uc)return jr;uc=1;/**
 * @license
 * Copyright 2017 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(jr,"__esModule",{value:!0});var r=Pe();function a(f,c){for(var i=0;i<f.length;++i)if(f[f.length-i-1]!==c-1-i)return!1;return!0}jr.axesAreInnerMostDims=a;function n(f,c,i){for(var u=f.length+c.length,b=[],v=0,g=0,m=0;m<u;m++)i.indexOf(m)===-1?b.push(f[v++]):b.push(c[g++]);return b}jr.combineLocations=n;function e(f,c){for(var i=[],u=f.length,b=0;b<u;b++)c.indexOf(b)===-1&&i.push(f[b]);var v=c.map(function(g){return f[g]});return[i,v]}jr.computeOutAndReduceShapes=e;function t(f,c){var i=c.map(function(u){return 1});return n(f,i,c)}jr.expandShapeToKeepDim=t;function o(f,c,i){r.assert(a(c,i),function(){return f+" supports only inner-most axes for now. "+("Got axes "+c+" and rank-"+i+" input.")})}jr.assertAxesAreInnerMostDims=o;function d(f,c){if(a(f,c))return null;for(var i=[],u=0;u<c;++u)f.indexOf(u)===-1&&i.push(u);return f.forEach(function(b){return i.push(b)}),i}jr.getAxesPermutation=d;function l(f){return f.map(function(c,i){return[i,c]}).sort(function(c,i){return c[1]-i[1]}).map(function(c){return c[0]})}jr.getUndoAxesPermutation=l;function s(f,c){for(var i=[],u=c-f;u<c;++u)i.push(u);return i}return jr.getInnerMostAxes=s,jr}var ss={},ea={},cc;function Gn(){if(cc)return ea;cc=1;/**
 * @license
 * Copyright 2017 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(ea,"__esModule",{value:!0});var r=Pe();function a(e,t){var o=e[0].length;e.forEach(function(l,s){r.assert(l.length===o,function(){return"Error in concat"+o+"D: rank of tensors["+s+"] must be the same "+("as the rank of the rest ("+o+")")})}),r.assert(t>=0&&t<o,function(){return"Error in concat"+o+"D: axis must be between 0 and "+(o-1)+"."});var d=e[0];e.forEach(function(l,s){for(var f=0;f<o;f++)r.assert(f===t||l[f]===d[f],function(){return"Error in concat"+o+"D: Shape of tensors["+s+"] ("+l+") "+("does not match the shape of the rest ("+d+") ")+("along the non-concatenated axis "+s+".")})})}ea.assertParamsConsistent=a;function n(e,t){for(var o=e[0].slice(),d=1;d<e.length;d++)o[t]+=e[d][t];return o}return ea.computeOutShape=n,ea}var Ra={},lc;function $e(){if(lc)return Ra;lc=1,Object.defineProperty(Ra,"__esModule",{value:!0});/**
 * @license
 * Copyright 2018 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */var r=Le();function a(n){var e=Object.keys(n);if(e.length!==1)throw new Error("Please provide an object with a single key (operation name) mapping to a function. Got an object with "+(e.length+" keys."));var t=e[0],o=n[t];t.endsWith("_")&&(t=t.substring(0,t.length-1));var d=function(){for(var l=[],s=0;s<arguments.length;s++)l[s]=arguments[s];r.ENGINE.startScope(t);try{var f=o.apply(void 0,l);return f instanceof Promise&&console.error("Cannot return a Promise inside of tidy."),r.ENGINE.endScope(f),f}catch(c){throw r.ENGINE.endScope(null),c}};return Object.defineProperty(d,"name",{value:t,configurable:!0}),d}return Ra.op=a,Ra}var us={},En={},fc;function xa(){if(fc)return En;fc=1,Object.defineProperty(En,"__esModule",{value:!0});/**
 * @license
 * Copyright 2018 Google LLC. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */var r=Le(),a=Ve(),n=Pe(),e=$e();function t(l,s){var f=a.convertToTensor(l,"real","complex"),c=a.convertToTensor(s,"imag","complex");return n.assertShapesMatch(f.shape,c.shape,"real and imag shapes, "+f.shape+" and "+c.shape+", must match in call to tf.complex()."),r.ENGINE.runKernelFunc(function(i){return i.complex(f,c)},{$real:f,$imag:c})}function o(l){var s=a.convertToTensor(l,"input","real");return r.ENGINE.runKernelFunc(function(f){return f.real(s)},{$input:s})}function d(l){var s=a.convertToTensor(l,"input","imag");return r.ENGINE.runKernelFunc(function(f){return f.imag(s)},{$input:s})}return En.complex=e.op({complex_:t}),En.real=e.op({real_:o}),En.imag=e.op({imag_:d}),En}var dc;function ur(){return dc||(dc=1,(function(r){/**
 * @license
 * Copyright 2018 Google LLC. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(r,"__esModule",{value:!0});var a=Le(),n=sr(),e=Ve(),t=Pe(),o=xa(),d=$e();function l(T,C,R){var N=e.inferShape(T,R);return s(T,C,N,R)}r.tensor=l;function s(T,C,R,N){if(N==null&&(N=t.inferDtype(T)),N==="complex64")throw new Error("Cannot construct a complex64 tensor directly. Please use tf.complex(real, imag).");if(!t.isTypedArray(T)&&!Array.isArray(T)&&typeof T!="number"&&typeof T!="boolean"&&typeof T!="string")throw new Error("values passed to tensor(values) must be a number/boolean/string or an array of numbers/booleans/strings, or a TypedArray");if(C!=null){t.assertNonNegativeIntegerDimensions(C);var W=t.sizeFromShape(C),j=t.sizeFromShape(R);t.assert(W===j,function(){return"Based on the provided shape, ["+C+"], the tensor should have "+(W+" values but has "+j)});for(var ee=0;ee<R.length;++ee){var U=R[ee],oe=ee===R.length-1?U!==t.sizeFromShape(C.slice(ee)):!0;t.assert(R[ee]===C[ee]||!oe,function(){return"Error creating a new Tensor. Inferred shape "+("("+R+") does not match the provided ")+("shape ("+C+"). ")})}}return!t.isTypedArray(T)&&!Array.isArray(T)&&(T=[T]),C=C||R,T=N!=="string"?t.toTypedArray(T,N,n.env().getBool("DEBUG")):t.flatten(T,[],!0),a.ENGINE.makeTensor(T,C,N)}function f(T,C){if((t.isTypedArray(T)&&C!=="string"||Array.isArray(T))&&C!=="complex64")throw new Error("Error creating a new Scalar: value must be a primitive (number|boolean|string)");if(C==="string"&&t.isTypedArray(T)&&!(T instanceof Uint8Array))throw new Error("When making a scalar from encoded string, the value must be `Uint8Array`.");var R=[],N=[];return s(T,R,N,C)}r.scalar=f;function c(T,C){t.assertNonNull(T);var R=e.inferShape(T,C);if(R.length!==1)throw new Error("tensor1d() requires values to be a flat/TypedArray");var N=null;return s(T,N,R,C)}r.tensor1d=c;function i(T,C,R){if(t.assertNonNull(T),C!=null&&C.length!==2)throw new Error("tensor2d() requires shape to have two numbers");var N=e.inferShape(T,R);if(N.length!==2&&N.length!==1)throw new Error("tensor2d() requires values to be number[][] or flat/TypedArray");if(N.length===1&&C==null)throw new Error("tensor2d() requires shape to be provided when `values` are a flat/TypedArray");return s(T,C,N,R)}r.tensor2d=i;function u(T,C,R){if(t.assertNonNull(T),C!=null&&C.length!==3)throw new Error("tensor3d() requires shape to have three numbers");var N=e.inferShape(T,R);if(N.length!==3&&N.length!==1)throw new Error("tensor3d() requires values to be number[][][] or flat/TypedArray");if(N.length===1&&C==null)throw new Error("tensor3d() requires shape to be provided when `values` are a flat array");return s(T,C,N,R)}r.tensor3d=u;function b(T,C,R){if(t.assertNonNull(T),C!=null&&C.length!==4)throw new Error("tensor4d() requires shape to have four numbers");var N=e.inferShape(T,R);if(N.length!==4&&N.length!==1)throw new Error("tensor4d() requires values to be number[][][][] or flat/TypedArray");if(N.length===1&&C==null)throw new Error("tensor4d() requires shape to be provided when `values` are a flat array");return s(T,C,N,R)}r.tensor4d=b;function v(T,C,R){if(t.assertNonNull(T),C!=null&&C.length!==5)throw new Error("tensor5d() requires shape to have five numbers");var N=e.inferShape(T,R);if(N.length!==5&&N.length!==1)throw new Error("tensor5d() requires values to be number[][][][][] or flat/TypedArray");if(N.length===1&&C==null)throw new Error("tensor5d() requires shape to be provided when `values` are a flat array");return s(T,C,N,R)}r.tensor5d=v;function g(T,C,R){if(t.assertNonNull(T),C!=null&&C.length!==6)throw new Error("tensor6d() requires shape to have six numbers");var N=e.inferShape(T,R);if(N.length!==6&&N.length!==1)throw new Error("tensor6d() requires values to be number[][][][][][] or flat/TypedArray");if(N.length===1&&C==null)throw new Error("tensor6d() requires shape to be provided when `values` are a flat array");return C=C||N,s(T,C,N,R)}r.tensor6d=g;function m(T,C,R,N){return C===void 0&&(C=!0),a.ENGINE.makeVariable(T,C,R,N)}r.variable=m;function y(T,C){if(C===void 0&&(C="float32"),C==="complex64"){var R=y(T,"float32"),N=h(T,"float32");return o.complex(R,N)}var W=t.makeOnesTypedArray(t.sizeFromShape(T),C);return a.ENGINE.makeTensor(W,T,C)}r.ones=y;function h(T,C){if(C===void 0&&(C="float32"),C==="complex64"){var R=h(T,"float32"),N=h(T,"float32");return o.complex(R,N)}var W=t.makeZerosTypedArray(t.sizeFromShape(T),C);return a.ENGINE.makeTensor(W,T,C)}r.zeros=h;function _(T,C,R){return a.ENGINE.runKernelFunc(function(N){return N.fill(T,C,R)},{})}r.fill=_;function p(T){var C=e.convertToTensor(T,"x","onesLike");if(C.dtype==="complex64"){var R=r.onesLike(o.real(C)),N=r.zerosLike(o.imag(C));return o.complex(R,N)}var W=function(j,ee){return{$x:function(){return r.zerosLike(j)}}};return a.ENGINE.runKernelFunc(function(j){return j.onesLike(C)},{$x:C},W)}function x(T){var C=e.convertToTensor(T,"x","zerosLike"),R=function(N,W){return{$x:function(){return r.zerosLike(N)}}};return a.ENGINE.runKernelFunc(function(N){return N.zerosLike(C)},{$x:C},R)}function w(T,C,R){if(R<=0)throw new Error("The number of values should be positive.");return a.ENGINE.runKernelFunc(function(N){return N.linspace(T,C,R)},{})}r.linspace=w;function S(T,C,R,N){if(R===void 0&&(R=1),N===void 0&&(N="float32"),R===0)throw new Error("Cannot have a step of zero");var W=T===C,j=T<C&&R<0,ee=C<T&&R>1;if(W||j||ee)return h([0],N);var U=Math.abs(Math.ceil((C-T)/R)),oe=t.makeZerosTypedArray(U,N);C<T&&R===1&&(R=-1),oe[0]=T;for(var se=1;se<oe.length;se++)oe[se]=oe[se-1]+R;return c(oe,N)}r.range=S,r.onesLike=d.op({onesLike_:p}),r.zerosLike=d.op({zerosLike_:x})})(us)),us}var hc;function Wi(){return hc||(hc=1,(function(r){/**
 * @license
 * Copyright 2018 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(r,"__esModule",{value:!0});var a=Le(),n=Ve(),e=Pe(),t=Pe(),o=Gn(),d=$e(),l=ur();function s(v){return r.concat(v,0)}function f(v,g){return r.concat(v,g)}function c(v,g){return r.concat(v,g)}function i(v,g){return r.concat(v,g)}function u(v,g){g===void 0&&(g=0),e.assert(v.length>=1,function(){return"Pass at least one tensor to concat"});var m=n.convertToTensorArray(v,"tensors","concat");m[0].dtype==="complex64"&&m.forEach(function(w){if(w.dtype!=="complex64")throw new Error(`Cannot concatenate complex64 tensors with a tensor
          with dtype `+w.dtype+". ")}),g=t.parseAxisParam(g,m[0].shape)[0];var y=o.computeOutShape(m.map(function(w){return w.shape}),g);if(e.sizeFromShape(y)===0)return l.tensor([],y);if(m=m.filter(function(w){return w.size>0}),m.length===1)return m[0];var h=m.map(function(w){return w.shape});o.assertParamsConsistent(h,g);var _=function(w){var S=h.map(function(C){return C[g]}),T=r.split(w,S,g);return T.map(function(C){return function(){return C}})},p=m,x={axis:g};return a.ENGINE.runKernelFunc(function(w){return w.concat(m,g)},p,_,"Concat",x)}function b(v,g,m){m===void 0&&(m=0);var y=n.convertToTensor(v,"x","split");m=t.parseAxisParam(m,y.shape)[0];var h;typeof g=="number"?(e.assert(y.shape[m]%g===0,function(){return"Number of splits must evenly divide the axis."}),h=new Array(g).fill(y.shape[m]/g)):(e.assert(y.shape[m]===g.reduce(function(p,x){return p+x}),function(){return"The sum of sizes must match the size of the axis dimension."}),h=g);var _=function(p){return{$x:function(){return r.concat(p,m)}}};return a.ENGINE.runKernelFunc(function(p){return p.split(y,h,m)},{$x:y},_)}r.concat=d.op({concat_:u}),r.concat1d=d.op({concat1d_:s}),r.concat2d=d.op({concat2d_:f}),r.concat3d=d.op({concat3d_:c}),r.concat4d=d.op({concat4d_:i}),r.split=d.op({split_:b})})(ss)),ss}var Tn={},ki={exports:{}},Lv=ki.exports,vc;function Wv(){return vc||(vc=1,(function(r){(function(a,n,e){function t(s){var f=this,c=l();f.next=function(){var i=2091639*f.s0+f.c*23283064365386963e-26;return f.s0=f.s1,f.s1=f.s2,f.s2=i-(f.c=i|0)},f.c=1,f.s0=c(" "),f.s1=c(" "),f.s2=c(" "),f.s0-=c(s),f.s0<0&&(f.s0+=1),f.s1-=c(s),f.s1<0&&(f.s1+=1),f.s2-=c(s),f.s2<0&&(f.s2+=1),c=null}function o(s,f){return f.c=s.c,f.s0=s.s0,f.s1=s.s1,f.s2=s.s2,f}function d(s,f){var c=new t(s),i=f&&f.state,u=c.next;return u.int32=function(){return c.next()*4294967296|0},u.double=function(){return u()+(u()*2097152|0)*11102230246251565e-32},u.quick=u,i&&(typeof i=="object"&&o(i,c),u.state=function(){return o(c,{})}),u}function l(){var s=4022871197,f=function(c){c=c.toString();for(var i=0;i<c.length;i++){s+=c.charCodeAt(i);var u=.02519603282416938*s;s=u>>>0,u-=s,u*=s,s=u>>>0,u-=s,s+=u*4294967296}return(s>>>0)*23283064365386963e-26};return f}n&&n.exports?n.exports=d:this.alea=d})(Lv,r)})(ki)),ki.exports}var Ai={exports:{}},Gv=Ai.exports,pc;function qv(){return pc||(pc=1,(function(r){(function(a,n,e){function t(l){var s=this,f="";s.x=0,s.y=0,s.z=0,s.w=0,s.next=function(){var i=s.x^s.x<<11;return s.x=s.y,s.y=s.z,s.z=s.w,s.w^=s.w>>>19^i^i>>>8},l===(l|0)?s.x=l:f+=l;for(var c=0;c<f.length+64;c++)s.x^=f.charCodeAt(c)|0,s.next()}function o(l,s){return s.x=l.x,s.y=l.y,s.z=l.z,s.w=l.w,s}function d(l,s){var f=new t(l),c=s&&s.state,i=function(){return(f.next()>>>0)/4294967296};return i.double=function(){do var u=f.next()>>>11,b=(f.next()>>>0)/4294967296,v=(u+b)/(1<<21);while(v===0);return v},i.int32=f.next,i.quick=i,c&&(typeof c=="object"&&o(c,f),i.state=function(){return o(f,{})}),i}n&&n.exports?n.exports=d:this.xor128=d})(Gv,r)})(Ai)),Ai.exports}var Ri={exports:{}},zv=Ri.exports,mc;function Uv(){return mc||(mc=1,(function(r){(function(a,n,e){function t(l){var s=this,f="";s.next=function(){var i=s.x^s.x>>>2;return s.x=s.y,s.y=s.z,s.z=s.w,s.w=s.v,(s.d=s.d+362437|0)+(s.v=s.v^s.v<<4^(i^i<<1))|0},s.x=0,s.y=0,s.z=0,s.w=0,s.v=0,l===(l|0)?s.x=l:f+=l;for(var c=0;c<f.length+64;c++)s.x^=f.charCodeAt(c)|0,c==f.length&&(s.d=s.x<<10^s.x>>>4),s.next()}function o(l,s){return s.x=l.x,s.y=l.y,s.z=l.z,s.w=l.w,s.v=l.v,s.d=l.d,s}function d(l,s){var f=new t(l),c=s&&s.state,i=function(){return(f.next()>>>0)/4294967296};return i.double=function(){do var u=f.next()>>>11,b=(f.next()>>>0)/4294967296,v=(u+b)/(1<<21);while(v===0);return v},i.int32=f.next,i.quick=i,c&&(typeof c=="object"&&o(c,f),i.state=function(){return o(f,{})}),i}n&&n.exports?n.exports=d:this.xorwow=d})(zv,r)})(Ri)),Ri.exports}var Ni={exports:{}},Vv=Ni.exports,gc;function Hv(){return gc||(gc=1,(function(r){(function(a,n,e){function t(l){var s=this;s.next=function(){var c=s.x,i=s.i,u,b;return u=c[i],u^=u>>>7,b=u^u<<24,u=c[i+1&7],b^=u^u>>>10,u=c[i+3&7],b^=u^u>>>3,u=c[i+4&7],b^=u^u<<7,u=c[i+7&7],u=u^u<<13,b^=u^u<<9,c[i]=b,s.i=i+1&7,b};function f(c,i){var u,b=[];if(i===(i|0))b[0]=i;else for(i=""+i,u=0;u<i.length;++u)b[u&7]=b[u&7]<<15^i.charCodeAt(u)+b[u+1&7]<<13;for(;b.length<8;)b.push(0);for(u=0;u<8&&b[u]===0;++u);for(u==8?b[7]=-1:b[u],c.x=b,c.i=0,u=256;u>0;--u)c.next()}f(s,l)}function o(l,s){return s.x=l.x.slice(),s.i=l.i,s}function d(l,s){l==null&&(l=+new Date);var f=new t(l),c=s&&s.state,i=function(){return(f.next()>>>0)/4294967296};return i.double=function(){do var u=f.next()>>>11,b=(f.next()>>>0)/4294967296,v=(u+b)/(1<<21);while(v===0);return v},i.int32=f.next,i.quick=i,c&&(c.x&&o(c,f),i.state=function(){return o(f,{})}),i}n&&n.exports?n.exports=d:this.xorshift7=d})(Vv,r)})(Ni)),Ni.exports}var Oi={exports:{}},$v=Oi.exports,yc;function jv(){return yc||(yc=1,(function(r){(function(a,n,e){function t(l){var s=this;s.next=function(){var c=s.w,i=s.X,u=s.i,b,v;return s.w=c=c+1640531527|0,v=i[u+34&127],b=i[u=u+1&127],v^=v<<13,b^=b<<17,v^=v>>>15,b^=b>>>12,v=i[u]=v^b,s.i=u,v+(c^c>>>16)|0};function f(c,i){var u,b,v,g,m,y=[],h=128;for(i===(i|0)?(b=i,i=null):(i=i+"\0",b=0,h=Math.max(h,i.length)),v=0,g=-32;g<h;++g)i&&(b^=i.charCodeAt((g+32)%i.length)),g===0&&(m=b),b^=b<<10,b^=b>>>15,b^=b<<4,b^=b>>>13,g>=0&&(m=m+1640531527|0,u=y[g&127]^=b+m,v=u==0?v+1:0);for(v>=128&&(y[(i&&i.length||0)&127]=-1),v=127,g=512;g>0;--g)b=y[v+34&127],u=y[v=v+1&127],b^=b<<13,u^=u<<17,b^=b>>>15,u^=u>>>12,y[v]=b^u;c.w=m,c.X=y,c.i=v}f(s,l)}function o(l,s){return s.i=l.i,s.w=l.w,s.X=l.X.slice(),s}function d(l,s){l==null&&(l=+new Date);var f=new t(l),c=s&&s.state,i=function(){return(f.next()>>>0)/4294967296};return i.double=function(){do var u=f.next()>>>11,b=(f.next()>>>0)/4294967296,v=(u+b)/(1<<21);while(v===0);return v},i.int32=f.next,i.quick=i,c&&(c.X&&o(c,f),i.state=function(){return o(f,{})}),i}n&&n.exports?n.exports=d:this.xor4096=d})($v,r)})(Oi)),Oi.exports}var Fi={exports:{}},Kv=Fi.exports,_c;function Xv(){return _c||(_c=1,(function(r){(function(a,n,e){function t(l){var s=this,f="";s.next=function(){var i=s.b,u=s.c,b=s.d,v=s.a;return i=i<<25^i>>>7^u,u=u-b|0,b=b<<24^b>>>8^v,v=v-i|0,s.b=i=i<<20^i>>>12^u,s.c=u=u-b|0,s.d=b<<16^u>>>16^v,s.a=v-i|0},s.a=0,s.b=0,s.c=-1640531527,s.d=1367130551,l===Math.floor(l)?(s.a=l/4294967296|0,s.b=l|0):f+=l;for(var c=0;c<f.length+20;c++)s.b^=f.charCodeAt(c)|0,s.next()}function o(l,s){return s.a=l.a,s.b=l.b,s.c=l.c,s.d=l.d,s}function d(l,s){var f=new t(l),c=s&&s.state,i=function(){return(f.next()>>>0)/4294967296};return i.double=function(){do var u=f.next()>>>11,b=(f.next()>>>0)/4294967296,v=(u+b)/(1<<21);while(v===0);return v},i.int32=f.next,i.quick=i,c&&(typeof c=="object"&&o(c,f),i.state=function(){return o(f,{})}),i}n&&n.exports?n.exports=d:this.tychei=d})(Kv,r)})(Fi)),Fi.exports}var cs={exports:{}};const Yv={},Qv=Object.freeze(Object.defineProperty({__proto__:null,default:Yv},Symbol.toStringTag,{value:"Module"})),Os=Av(Qv);var bc;function Jv(){return bc||(bc=1,(function(r){(function(a,n){var e=this,t=256,o=6,d=52,l="random",s=n.pow(t,o),f=n.pow(2,d),c=f*2,i=t-1,u;function b(p,x,w){var S=[];x=x==!0?{entropy:!0}:x||{};var T=y(m(x.entropy?[p,_(a)]:p??h(),3),S),C=new v(S),R=function(){for(var N=C.g(o),W=s,j=0;N<f;)N=(N+j)*t,W*=t,j=C.g(1);for(;N>=c;)N/=2,W/=2,j>>>=1;return(N+j)/W};return R.int32=function(){return C.g(4)|0},R.quick=function(){return C.g(4)/4294967296},R.double=R,y(_(C.S),a),(x.pass||w||function(N,W,j,ee){return ee&&(ee.S&&g(ee,C),N.state=function(){return g(C,{})}),j?(n[l]=N,W):N})(R,T,"global"in x?x.global:this==n,x.state)}n["seed"+l]=b;function v(p){var x,w=p.length,S=this,T=0,C=S.i=S.j=0,R=S.S=[];for(w||(p=[w++]);T<t;)R[T]=T++;for(T=0;T<t;T++)R[T]=R[C=i&C+p[T%w]+(x=R[T])],R[C]=x;(S.g=function(N){for(var W,j=0,ee=S.i,U=S.j,oe=S.S;N--;)W=oe[ee=i&ee+1],j=j*t+oe[i&(oe[ee]=oe[U=i&U+W])+(oe[U]=W)];return S.i=ee,S.j=U,j})(t)}function g(p,x){return x.i=p.i,x.j=p.j,x.S=p.S.slice(),x}function m(p,x){var w=[],S=typeof p,T;if(x&&S=="object")for(T in p)try{w.push(m(p[T],x-1))}catch{}return w.length?w:S=="string"?p:p+"\0"}function y(p,x){for(var w=p+"",S,T=0;T<w.length;)x[i&T]=i&(S^=x[i&T]*19)+w.charCodeAt(T++);return _(x)}function h(){try{var p;return u&&(p=u.randomBytes)?p=p(t):(p=new Uint8Array(t),(e.crypto||e.msCrypto).getRandomValues(p)),_(p)}catch{var x=e.navigator,w=x&&x.plugins;return[+new Date,e,w,e.screen,_(a)]}}function _(p){return String.fromCharCode.apply(0,p)}if(y(n.random(),a),r.exports){r.exports=b;try{u=Os}catch{}}})([],Math)})(cs)),cs.exports}var ls,xc;function sh(){if(xc)return ls;xc=1;var r=Wv(),a=qv(),n=Uv(),e=Hv(),t=jv(),o=Xv(),d=Jv();return d.alea=r,d.xor128=a,d.xorwow=n,d.xorshift7=e,d.xor4096=t,d.tychei=o,ls=d,ls}var wc;function Zv(){if(wc)return Tn;wc=1;/**
 * @license
 * Copyright 2017 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(Tn,"__esModule",{value:!0});var r=sh(),a=(function(){function t(o,d,l,s,f){this.mean=o,this.stdDev=d,this.dtype=l,this.nextVal=NaN,this.truncated=s,this.truncated&&(this.upper=this.mean+this.stdDev*2,this.lower=this.mean-this.stdDev*2);var c=f||Math.random();this.random=r.alea(c.toString())}return t.prototype.nextValue=function(){if(!isNaN(this.nextVal)){var o=this.nextVal;return this.nextVal=NaN,o}for(var d,l,s=!1;!s;){var f=void 0,c=void 0,i=void 0;do f=2*this.random()-1,c=2*this.random()-1,i=f*f+c*c;while(i>=1||i===0);var u=Math.sqrt(-2*Math.log(i)/i);d=this.mean+this.stdDev*f*u,l=this.mean+this.stdDev*c*u,(!this.truncated||this.isValidTruncated(d))&&(s=!0)}return(!this.truncated||this.isValidTruncated(l))&&(this.nextVal=this.convertValue(l)),this.convertValue(d)},t.prototype.convertValue=function(o){return this.dtype==null||this.dtype==="float32"?o:Math.round(o)},t.prototype.isValidTruncated=function(o){return o<=this.upper&&o>=this.lower},t})();Tn.MPRandGauss=a;var n=(function(){function t(o,d,l,s){this.alpha=o,this.beta=1/d,this.dtype=l;var f=s||Math.random();this.randu=r.alea(f.toString()),this.randn=new a(0,1,l,!1,this.randu()),o<1?this.d=o+2/3:this.d=o-1/3,this.c=1/Math.sqrt(9*this.d)}return t.prototype.nextValue=function(){for(var o,d,l,s,f,c;;){do s=this.randn.nextValue(),c=1+this.c*s;while(c<=0);if(c*=c*c,o=s*s,d=1-.331*o*o,l=.5*o+this.d*(1-c+Math.log(c)),f=this.randu(),f<d||Math.log(f)<l)break}return c=1/this.beta*this.d*c,this.alpha<1&&(c*=Math.pow(this.randu(),1/this.alpha)),this.convertValue(c)},t.prototype.convertValue=function(o){return this.dtype==="float32"?o:Math.round(o)},t})();Tn.RandGamma=n;var e=(function(){function t(o,d,l,s){var f=this;if(o===void 0&&(o=0),d===void 0&&(d=1),this.canReturnFloat=function(){return f.dtype==null||f.dtype==="float32"},this.min=o,this.range=d-o,this.dtype=l,s==null&&(s=Math.random()),typeof s=="number"&&(s=s.toString()),!this.canReturnFloat()&&this.range<=1)throw new Error("The difference between "+o+" - "+d+" <= 1 and dtype is not float");this.random=r.alea(s)}return t.prototype.convertValue=function(o){return this.canReturnFloat()?o:Math.round(o)},t.prototype.nextValue=function(){return this.convertValue(this.min+this.range*this.random())},t})();return Tn.UniformRandom=e,Tn}var Ec;function gt(){return Ec||(Ec=1,(function(r){/**
 * @license
 * Copyright 2018 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */var a=sn&&sn.__awaiter||function(I,O,M,L){return new(M||(M=Promise))(function(K,Y){function ae(Q){try{$(L.next(Q))}catch(q){Y(q)}}function z(Q){try{$(L.throw(Q))}catch(q){Y(q)}}function $(Q){Q.done?K(Q.value):new M(function(q){q(Q.value)}).then(ae,z)}$((L=L.apply(I,O||[])).next())})},n=sn&&sn.__generator||function(I,O){var M={label:0,sent:function(){if(Y[0]&1)throw Y[1];return Y[1]},trys:[],ops:[]},L,K,Y,ae;return ae={next:z(0),throw:z(1),return:z(2)},typeof Symbol=="function"&&(ae[Symbol.iterator]=function(){return this}),ae;function z(Q){return function(q){return $([Q,q])}}function $(Q){if(L)throw new TypeError("Generator is already executing.");for(;M;)try{if(L=1,K&&(Y=Q[0]&2?K.return:Q[0]?K.throw||((Y=K.return)&&Y.call(K),0):K.next)&&!(Y=Y.call(K,Q[1])).done)return Y;switch(K=0,Y&&(Q=[Q[0]&2,Y.value]),Q[0]){case 0:case 1:Y=Q;break;case 4:return M.label++,{value:Q[1],done:!1};case 5:M.label++,K=Q[1],Q=[0];continue;case 7:Q=M.ops.pop(),M.trys.pop();continue;default:if(Y=M.trys,!(Y=Y.length>0&&Y[Y.length-1])&&(Q[0]===6||Q[0]===2)){M=0;continue}if(Q[0]===3&&(!Y||Q[1]>Y[0]&&Q[1]<Y[3])){M.label=Q[1];break}if(Q[0]===6&&M.label<Y[1]){M.label=Y[1],Y=Q;break}if(Y&&M.label<Y[2]){M.label=Y[2],M.ops.push(Q);break}Y[2]&&M.ops.pop(),M.trys.pop();continue}Q=O.call(I,M)}catch(q){Q=[6,q],K=0}finally{L=Y=0}if(Q[0]&5)throw Q[1];return{value:Q[0]?Q[1]:void 0,done:!0}}};Object.defineProperty(r,"__esModule",{value:!0});var e=Le(),t=qr(),o=Ve(),d=Pe(),l=Ft(),s=Wi(),f=$e(),c=Zv(),i=ur();function u(I,O){var M=o.convertToTensor(I,"broadcastTo","x"),L=M.shape;if(O.some(function($){return!($>0)||$%1!==0}))throw new Error("broadcastTo(): Invalid broadcast shape ["+O+"].");if(O.length<M.rank)throw new Error("broadcastTo(): shape.length="+O.length+" < input.rank="+M.rank+".");if(O.length>M.rank){for(var K=M.shape.slice();K.length<O.length;)K.unshift(1);M=M.reshape(K)}for(var Y=Array.from(O),ae=O.length-1;ae>=0;ae--)if(M.shape[ae]===O[ae])Y[ae]=1;else if(M.shape[ae]!==1)throw new Error("broadcastTo(): ["+L+"] cannot be broadcast to ["+O+"].");var z=Y.map(function($,Q){return $>1?Q:-1}).filter(function($){return $>=0});return z.length===0?M.clone():e.ENGINE.runKernelFunc(function($){return $.tile(M,Y)},{input:M},function($){return{input:function(){return $.sum(z,!0)}}})}function b(I){var O=o.convertToTensor(I,"x","clone",null),M=function(L){return{$x:function(){return L.toFloat()}}};return e.ENGINE.runKernelFunc(function(){return e.ENGINE.makeTensorFromDataId(O.dataId,O.shape,O.dtype)},{$x:O},M)}function v(I,O,M,L){L===void 0&&(L="float32"),O==null&&(O=I);for(var K=k([I,O],L),Y=I<=O?I:O,ae=0;ae<Y;++ae)K.set(1,ae,ae);var z=K.toTensor().as2D(I,O);if(M==null)return z;if(M.length===1)return r.tile(r.expandDims(z,0),[M[0],1,1]);if(M.length===2)return r.tile(r.expandDims(r.expandDims(z,0),0),[M[0],M[1],1,1]);if(M.length===3)return r.tile(r.expandDims(r.expandDims(r.expandDims(z,0),0),0),[M[0],M[1],M[2],1,1]);throw new Error("eye() currently supports only 1D and 2D "+("batchShapes, but received "+M.length+"D."))}function g(I,O,M,L,K){if(O===void 0&&(O=0),M===void 0&&(M=1),L!=null&&L==="bool")throw new Error("Unsupported data type "+L);for(var Y=new c.MPRandGauss(O,M,L,!1,K),ae=k(I,L),z=0;z<ae.values.length;z++)ae.values[z]=Y.nextValue();return ae.toTensor()}function m(I,O,M,L,K){if(O===void 0&&(O=0),M===void 0&&(M=1),L!=null&&L==="bool")throw new Error("Unsupported data type "+L);for(var Y=new c.MPRandGauss(O,M,L,!0,K),ae=k(I,L),z=0;z<ae.values.length;z++)ae.values[z]=Y.nextValue();return ae.toTensor()}function y(I,O,M,L,K){if(M===void 0&&(M=1),L===void 0&&(L="float32"),M==null&&(M=1),L==null&&(L="float32"),L!=="float32"&&L!=="int32")throw new Error("Unsupported data type "+L);for(var Y=new c.RandGamma(O,M,L,K),ae=k(I,L),z=0;z<ae.values.length;z++)ae.values[z]=Y.nextValue();return ae.toTensor()}function h(I,O,M,L,K){O===void 0&&(O=0),M===void 0&&(M=1),L===void 0&&(L="float32");for(var Y=k(I,L),ae=new c.UniformRandom(O,M,null,K),z=0;z<Y.values.length;z++)Y.values[z]=ae.nextValue();return Y.toTensor()}function _(I,O,M){var L=d.sizeFromShape(I),K=null;if(M==null||M==="float32")K=new Float32Array(L);else if(M==="int32")K=new Int32Array(L);else if(M==="bool")K=new Uint8Array(L);else throw new Error("Unknown data type "+M);for(var Y=0;Y<L;Y++)K[Y]=O();return e.ENGINE.makeTensor(K,I,M)}function p(I,O,M,L){L===void 0&&(L=!1);var K=o.convertToTensor(I,"logits","multinomial"),Y=K.size,ae=K.rank;if(Y<2)throw new Error("Error in multinomial: you need at least 2 outcomes, but got "+(Y+"."));if(ae>2)throw new Error("Rank of probabilities must be 1 or 2, but is "+ae);M=M||Math.random();var z=ae===1?K.as2D(1,-1):K,$=e.ENGINE.runKernelFunc(function(Q){return Q.multinomial(z,L,O,M)},{logits2D:z});return ae===1?$.as1D():$}function x(I,O,M,L){if(M===void 0&&(M=1),L===void 0&&(L=0),O<2)throw new Error("Error in oneHot: depth must be >=2, but it is "+O);var K=o.convertToTensor(I,"indices","oneHot","int32"),Y=K.shape.concat([O]);K=K.flatten();var ae=function($){return{$indices:function(){return i.zeros(K.shape,"float32")}}},z=e.ENGINE.runKernelFunc(function($){return $.oneHot(K,O,M,L)},{$indices:K},ae);return z.reshape(Y)}function w(I,O){var M=o.convertToTensor(I,"x","reshape",null);O=d.inferFromImplicitShape(O,M.size),d.assert(M.size===d.sizeFromShape(O),function(){return"new shape and old shape must have the same number of elements."});var L=function(Y){return{x:function(){return Y.reshape(M.shape)}}},K={shape:O};return e.ENGINE.runKernelFunc(function(Y){return Y.reshape(M,O)},{x:M},L,"Reshape",K)}function S(I,O){var M=o.convertToTensor(I,"x","squeeze");return r.reshape(M,d.squeezeShape(M.shape,O).newShape)}function T(I,O){var M=o.convertToTensor(I,"x","cast");if(!d.isValidDtype(O))throw new Error("Failed to cast to unknown dtype "+O);if(O==="string"&&M.dtype!=="string"||O!=="string"&&M.dtype==="string")throw new Error("Only strings can be casted to strings");var L=function(Y){return{x:function(){return Y.clone()}}},K={dtype:O};return e.ENGINE.runKernelFunc(function(Y){return Y.cast(M,O)},{x:M},L,"Cast",K)}function C(I,O){var M=null,L=o.convertToTensor(I,"x","tile",M);d.assert(L.rank===O.length,function(){return"Error in transpose: rank of input "+L.rank+" "+("must match length of reps "+O+".")});var K=function(z,$){var Q=$[0],q=function(){var X=i.zerosLike(Q);if(Q.rank===1)for(var Z=0;Z<O[0];++Z)X=X.add(z.slice([Z*Q.shape[0]],[Q.shape[0]]));else if(Q.rank===2)for(var Z=0;Z<O[0];++Z)for(var ie=0;ie<O[1];++ie)X=X.add(z.slice([Z*Q.shape[0],ie*Q.shape[1]],[Q.shape[0],Q.shape[1]]));else if(Q.rank===3)for(var Z=0;Z<O[0];++Z)for(var ie=0;ie<O[1];++ie)for(var ue=0;ue<O[2];++ue)X=X.add(z.slice([Z*Q.shape[0],ie*Q.shape[1],ue*Q.shape[2]],[Q.shape[0],Q.shape[1],Q.shape[2]]));else if(Q.rank===4)for(var Z=0;Z<O[0];++Z)for(var ie=0;ie<O[1];++ie)for(var ue=0;ue<O[2];++ue)for(var pe=0;pe<O[3];++pe)X=X.add(z.slice([Z*Q.shape[0],ie*Q.shape[1],ue*Q.shape[2],pe*Q.shape[3]],[Q.shape[0],Q.shape[1],Q.shape[2],Q.shape[3]]));else throw new Error("Gradient for tile operation is not implemented for rank-"+(Q.rank+" tensors yet."));return X};return{x:q}},Y=[L],ae={reps:O};return e.ENGINE.runKernelFunc(function(z,$){var Q=z.tile(L,O);return $([L]),Q},{x:L},K,"Tile",ae,Y)}function R(I,O,M){return M===void 0&&(M=0),d.assert(O.length===2,function(){return"Invalid number of paddings. Must be length of 2."}),r.pad(I,[O],M)}function N(I,O,M){return M===void 0&&(M=0),d.assert(O.length===2&&O[0].length===2&&O[1].length===2,function(){return"Invalid number of paddings. Must be length of 2 each."}),r.pad(I,O,M)}function W(I,O,M){return M===void 0&&(M=0),d.assert(O.length===3&&O[0].length===2&&O[1].length===2&&O[2].length===2,function(){return"Invalid number of paddings. Must be length of 2 each."}),r.pad(I,O,M)}function j(I,O,M){return M===void 0&&(M=0),d.assert(O.length===4&&O[0].length===2&&O[1].length===2&&O[2].length===2&&O[3].length===2,function(){return"Invalid number of paddings. Must be length of 2 each."}),r.pad(I,O,M)}function ee(I,O,M){M===void 0&&(M=0);var L=o.convertToTensor(I,"x","pad");if(L.rank===0)throw new Error("pad(scalar) is not defined. Pass non-scalar to pad");var K=function(ae){var z=O.map(function($){return $[0]});return{x:function(){return ae.slice(z,L.shape)}}},Y={paddings:O,constantValue:M};return e.ENGINE.runKernelFunc(function(ae){return ae.pad(L,O,M)},{x:L},K,"PadV2",Y)}function U(I,O){O===void 0&&(O=0);var M=o.convertToTensorArray(I,"tensors","stack");if(d.assert(M.length>=1,function(){return"Pass at least one tensor to tf.stack"}),M.length===1)return M[0].expandDims(O);var L=M[0].rank,K=M[0].shape,Y=M[0].dtype;d.assert(O<=L,function(){return"Axis must be <= rank of the tensor"}),M.forEach(function(z){d.assertShapesMatch(K,z.shape,"All tensors passed to stack must have matching shapes")}),M.forEach(function(z){d.assert(Y===z.dtype,function(){return"All tensors passed to stack must have matching dtypes"})});var ae=M.map(function(z){return z.expandDims(O)});return s.concat(ae,O)}function oe(I,O,M){var L=o.convertToTensor(I,"x","batchToSpaceND"),K=O.reduce(function(ae,z){return ae*z});d.assert(L.rank>=1+O.length,function(){return"input rank is "+L.rank+" but should be > than blockShape.length "+O.length}),d.assert(M.length===O.length,function(){return"crops.length is "+M.length+" but should be equal to blockShape.length  "+O.length}),d.assert(L.shape[0]%K===0,function(){return"input tensor batch is "+L.shape[0]+" but is not divisible by the product of "+("the elements of blockShape "+O.join(" * ")+" === "+K)});var Y=function(ae){return{$x:function(){return ae.spaceToBatchND(O,M)}}};return e.ENGINE.runKernelFunc(function(ae){return ae.batchToSpaceND(L,O,M)},{$x:L},Y)}function se(I,O,M){var L=o.convertToTensor(I,"x","spaceToBatchND");d.assert(L.rank>=1+O.length,function(){return"input rank "+L.rank+" should be > than [blockShape] "+O.length}),d.assert(M.length===O.length,function(){return"paddings.shape[0] "+M.length+" must be equal to [blockShape] "+O.length}),d.assert(L.shape.reduce(function(Y,ae,z){return z>0&&z<=O.length?Y&&(ae+M[z-1][0]+M[z-1][1])%O[z-1]===0:Y},!0),function(){return"input spatial dimensions "+L.shape.slice(1)+" with paddings "+M.toString()+" must be divisible by blockShapes "+O.toString()});var K=function(Y){return{$x:function(){return Y.batchToSpaceND(O,M)}}};return e.ENGINE.runKernelFunc(function(Y){return Y.spaceToBatchND(L,O,M)},{$x:L},K)}function ne(I,O){O===void 0&&(O=0),O=O||0;var M=o.convertToTensor(I,"x","unstack");d.assert(O>=-M.shape.length&&O<M.shape.length,function(){return"Axis = "+O+" is not in [-"+M.shape.length+", "+M.shape.length+")"}),O<0&&(O+=M.shape.length);var L=function(Y){return{x:function(){return r.stack(Y,O)}}},K={axis:O};return e.ENGINE.runKernelFunc(function(Y){return Y.unstack(M,O)},{x:M},L,"Unpack",K)}function V(I,O,M,L){O===void 0&&(O=0),M===void 0&&(M=!1),L===void 0&&(L=!1);var K=o.convertToTensor(I,"x","cumsum");O=O|0;var Y=l.getAxesPermutation([O],K.rank),ae=K;Y!=null&&(ae=K.transpose(Y));var z=l.getInnerMostAxes(1,K.rank)[0],$=function(q){return{permutedX:function(){return q.cumsum(O,M,!L)}}},Q=e.ENGINE.runKernelFunc(function(q){return q.cumsum(ae,z,M,L)},{permutedX:ae},$);return Y!=null&&(Q=Q.transpose(Y)),Q}function E(I,O){O===void 0&&(O=0);var M=null,L=o.convertToTensor(I,"x","expandDims",M);d.assert(O<=L.rank,function(){return"Axis must be <= rank of the tensor"});var K=L.shape.slice();return O<0&&(d.assert(-(L.rank+1)<=O,function(){return"Axis must be in the interval ["+-(L.rank+1)+", "+L.rank+"]"}),O=L.rank+O+1),K.splice(O,0,1),r.reshape(L,K)}function A(I,O,M){M===void 0&&(M="NHWC");var L=o.convertToTensor(I,"x","depthToSpace"),K=M==="NHWC"?L.shape[1]:L.shape[2],Y=M==="NHWC"?L.shape[2]:L.shape[3],ae=M==="NHWC"?L.shape[3]:L.shape[1];return d.assert(K*O>=0,function(){return`Negative dimension size caused by overflow when multiplying
      `+K+" and "+O+`  for depthToSpace with input shape
      `+L.shape}),d.assert(Y*O>=0,function(){return`Negative dimension size caused by overflow when multiplying
      `+Y+" and "+O+` for depthToSpace with input shape
          `+L.shape}),d.assert(ae%(O*O)===0,function(){return"Dimension size must be evenly divisible by "+O*O+" but is "+ae+" for depthToSpace with input shape "+L.shape}),e.ENGINE.runKernelFunc(function(z){return z.depthToSpace(L,O,M)},{$x:L})}function D(I,O){return a(this,void 0,void 0,function(){var M,L,K,Y,ae,z,q,$,Q,q,X;return n(this,function(Z){switch(Z.label){case 0:return M=o.convertToTensor(I,"x","setdiff1d"),L=o.convertToTensor(O,"y","setdiff1d"),d.assert(M.dtype===L.dtype,function(){return"x and y should have the same dtype, but got x ("+M.dtype+") and y ("+L.dtype+")."}),d.assert(M.rank===1,function(){return"x should be 1D tensor, but got x ("+M.shape+")."}),d.assert(L.rank===1,function(){return"y should be 1D tensor, but got y ("+L.shape+")."}),[4,M.data()];case 1:return K=Z.sent(),[4,L.data()];case 2:for(Y=Z.sent(),ae=new Set(Y),z=0,q=0;q<K.length;q++)ae.has(K[q])||z++;for($=new t.TensorBuffer([z],M.dtype),Q=new t.TensorBuffer([z],"int32"),q=0,X=0;q<K.length;q++)ae.has(K[q])||($.values[X]=K[q],Q.values[X]=q,X++);return[2,[$.toTensor(),Q.toTensor()]]}})})}function k(I,O,M){return O===void 0&&(O="float32"),O=O||"float32",d.assertNonNegativeIntegerDimensions(I),new t.TensorBuffer(I,O,M)}r.buffer=k;function B(I,O){O===void 0&&(O=!1),console.log(I.toString(O))}r.print=B,r.batchToSpaceND=f.op({batchToSpaceND_:oe}),r.broadcastTo=f.op({broadcastTo_:u}),r.cast=f.op({cast_:T}),r.clone=f.op({clone_:b}),r.cumsum=f.op({cumsum_:V}),r.depthToSpace=f.op({depthToSpace_:A}),r.expandDims=f.op({expandDims_:E}),r.eye=f.op({eye_:v}),r.multinomial=f.op({multinomial_:p}),r.oneHot=f.op({oneHot_:x}),r.pad=f.op({pad_:ee}),r.pad1d=f.op({pad1d_:R}),r.pad2d=f.op({pad2d_:N}),r.pad3d=f.op({pad3d_:W}),r.pad4d=f.op({pad4d_:j}),r.rand=f.op({rand_:_}),r.randomNormal=f.op({randomNormal_:g}),r.randomGamma=f.op({randomGamma_:y}),r.randomUniform=f.op({randomUniform_:h}),r.reshape=f.op({reshape_:w}),r.spaceToBatchND=f.op({spaceToBatchND_:se}),r.squeeze=f.op({squeeze_:S}),r.stack=f.op({stack_:U}),r.tile=f.op({tile_:C}),r.truncatedNormal=f.op({truncatedNormal_:m}),r.unstack=f.op({unstack_:ne}),r.setdiff1dAsync=D})(sn)),sn}var $t={},Tc;function uh(){if(Tc)return $t;Tc=1;/**
 * @license
 * Copyright 2018 Google LLC. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty($t,"__esModule",{value:!0});function r(o,d,l,s){s===void 0&&(s=!0);var f=[];if(s)f=f.concat(d.slice(0)),f.push(o[0]/l),f=f.concat(o.slice(1));else{f=f.concat(o[0]);for(var c=d.length,i=0;i<c;++i)f=f.concat([o[i+1]/d[i],d[i]]);f=f.concat(o.slice(c+1))}return f}$t.getReshaped=r;function a(o,d,l){l===void 0&&(l=!0);var s=[];if(l){s.push(d);for(var f=d+1;f<o;++f)f<=2*d?(s.push(f),s.push(f-(d+1))):s.push(f)}else{for(var c=[],i=[],f=1;f<o;++f)f>=d*2+1||f%2===1?i.push(f):c.push(f);s.push.apply(s,c),s.push(0),s.push.apply(s,i)}return s}$t.getPermuted=a;function n(o,d,l,s){s===void 0&&(s=!0);var f=[];s?f.push(o[0]/l):f.push(o[0]*l);for(var c=1;c<o.length;++c)c<=d.length?s?f.push(d[c-1]*o[c]):f.push(o[c]/d[c-1]):f.push(o[c]);return f}$t.getReshapedPermuted=n;function e(o,d){for(var l=[0],s=0;s<d;++s)l.push(o[s][0]);return l}$t.getSliceBeginCoords=e;function t(o,d,l){for(var s=o.slice(0,1),f=0;f<l;++f)s.push(o[f+1]-d[f][0]-d[f][1]);return s}return $t.getSliceSize=t,$t}var Na={},Sc;function $s(){if(Sc)return Na;Sc=1,Object.defineProperty(Na,"__esModule",{value:!0});var r=Pe();function a(n,e){if(n.rank<1)throw new Error("tf.gatherND() expects the input to be rank 1 or higher,"+(" but the rank was "+n.rank+"."));if(e.rank<1)throw new Error("tf.gatherND() expects the indices to be rank 1 or higher,"+(" but the rank was "+e.rank+"."));if(e.dtype!=="int32")throw new Error("tf.gatherND() expects the indices to be int32 type,"+(" but the dtype was "+e.dtype+"."));if(e.shape[e.rank-1]>n.rank)throw new Error("index innermost dimension length must be <= tensor rank; saw: "+(e.shape[e.rank-1]+" vs. "+n.rank));if(n.size===0)throw new Error("Requested more than 0 entries, but input is empty."+(" Input shape: "+n.shape+"."));for(var t=e.shape,o=t[t.length-1],d=1,l=0;l<t.length-1;++l)d*=t[l];var s=n.shape,f=t.slice();f.pop();for(var c=1,l=o;l<n.rank;++l)c*=s[l],f.push(s[l]);var i=r.computeStrides(n.shape).map(function(u){return u/c}).concat([1]).slice(0,o);return[f,d,c,i]}return Na.prepareAndValidate=a,Na}var fs={},Cc;function js(){return Cc||(Cc=1,(function(r){/**
 * @license
 * Copyright 2017 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(r,"__esModule",{value:!0});var a=Pe();r.PARALLELIZE_THRESHOLD=30;function n(e){return e<=r.PARALLELIZE_THRESHOLD?e:a.nearestDivisor(e,Math.floor(Math.sqrt(e)))}r.computeOptimalWindowSize=n})(fs)),fs}var Sn={},Pc;function Gi(){if(Pc)return Sn;Pc=1,Object.defineProperty(Sn,"__esModule",{value:!0});var r=Pe();function a(t,o,d){var l=o.rank>1?o.shape[o.rank-1]:1,s=o.rank>1?o.rank-1:1,f="Must have updates.shape = indices.shape[:batchDim] + "+("shape[sliceDim:], got updates.shape: "+d.shape)+(", indices.shape: "+o.shape+", shape: "+t)+(", sliceDim: "+l+", and batchDim: "+s+".");if(d.rank<s)throw new Error(f+(" update.rank < "+s+". "));if(t.length<l+(d.rank-s))throw new Error(f+(" Output shape length < "+(l+(d.rank-s))));if(d.rank!==s+t.length-l)throw new Error(f+(" update.rank != "+(s+t.length-l)));for(var c=0;c<s;++c)if(d.shape[c]!==o.shape[c])throw new Error(f+(" updates.shape["+c+"] ("+d.shape[c]+") != indices.shape["+c+"] ("+o.shape[c]+")."));for(var c=0;c<d.rank-s;++c)if(d.shape[c+s]!==t[c+l])throw new Error(f+(" updates.shape["+(c+s)+"] ("+d.shape[c+s]+") != shape["+(c+s)+"] ("+t[c+s]+")"))}Sn.validateUpdateShape=a;function n(t,o,d){if(o.rank<1)throw new Error("tf.scatterND() expects the indices to be rank 1 or higher,"+(" but the rank was "+o.rank+"."));if(t.rank<1)throw new Error("tf.scatterND() expects the updates to be rank 1 or higher,"+(" but the rank was "+t.rank+"."));if(o.dtype!=="int32")throw new Error("The dtype of 'indices' should be int32, but got dtype: "+o.dtype);if(d.length<1)throw new Error("Output rank must be greater or equal to 1, but got shape: "+d);if(d.length===0){if(o.size===0)throw new Error("Indices specified for empty output. indices shape: "+o.shape);if(t.size===0)throw new Error("Updates specified for empty output. updates shape: "+t.shape)}a(d,o,t)}Sn.validateInput=n;function e(t,o,d){for(var l=o.shape.length,s=l>1?o.shape[l-1]:1,f=d.length,c=1,i=s;i<f;++i)c*=d[i];var u=s<1?1:s,b=r.sizeFromShape(o.shape)/u,v=r.computeStrides(d.slice(0,s)).concat([1]),g=r.sizeFromShape(d);return{sliceRank:s,numUpdates:b,sliceSize:c,strides:v,outputSize:g}}return Sn.calculateShapes=e,Sn}var Cn={},Dc;function ch(){if(Dc)return Cn;Dc=1;/**
 * @license
 * Copyright 2018 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(Cn,"__esModule",{value:!0});var r=Pe(),a=js();function n(o,d){var l=!1,s;for(o<=a.PARALLELIZE_THRESHOLD?(s=o,l=!0):s=r.nearestDivisor(o,Math.floor(Math.sqrt(o)));!l;)s>d||s===o?l=!0:s=r.nearestDivisor(o,s+1);return s}Cn.segOpComputeOptimalWindowSize=n;function e(o,d,l){for(var s=[],f=o.length,c=0;c<f;c++)c!==d?s.push(o[c]):s.push(l);return s}Cn.computeOutShape=e;function t(o,d,l){for(var s=o.shape[l],f=[],c=1,i=1,u=0;u<l;u++)f.push(o.shape[u]),c*=o.shape[u];for(var u=0;u<d.rank;u++)f.push(d.shape[u]);for(var u=l+1;u<o.rank;u++)f.push(o.shape[u]),i*=o.shape[u];return{batchSize:c,sliceSize:i,dimSize:s,outputShape:f}}return Cn.collectGatherOpShapeInfo=t,Cn}var rt={},kc;function wa(){if(kc)return rt;kc=1;/**
 * @license
 * Copyright 2017 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(rt,"__esModule",{value:!0});var r=Pe();function a(s,f,c){r.assert(s.rank===f.length,function(){return"Error in slice"+s.rank+"D: Length of begin "+f+" must "+("match the rank of the array ("+s.rank+").")}),r.assert(s.rank===c.length,function(){return"Error in slice"+s.rank+"D: Length of size "+c+" must "+("match the rank of the array ("+s.rank+").")});for(var i=function(b){r.assert(f[b]+c[b]<=s.shape[b],function(){return"Error in slice"+s.rank+"D: begin["+b+"] + size["+b+"] "+("("+(f[b]+c[b])+") would overflow input.shape["+b+"] ("+s.shape[b]+")")})},u=0;u<s.rank;++u)i(u)}rt.assertParamsValid=a;function n(s){for(var f=[],c=0;s>0;)s&1&&f.push(c),s/=2,c++;return f}rt.maskToAxes=n;function e(s,f,c){for(var i=[],u=0;u<s.length;u++)i[u]=Math.ceil((f[u]-s[u])/c[u]);return i}rt.computeOutShape=e;function t(s,f,c,i,u){var b=f[u],v=c[u]||1;(s&1<<u||b==null)&&(v>0?b=Number.MIN_SAFE_INTEGER:b=Number.MAX_SAFE_INTEGER);var g=i[u];return b<0&&(b+=g),b=r.clamp(0,b,g-1),b}rt.startForAxis=t;function o(s,f,c,i,u){var b=f[u],v=c[u]||1;(s&1<<u||b==null)&&(v>0?b=Number.MAX_SAFE_INTEGER:b=Number.MIN_SAFE_INTEGER);var g=i[u];return b<0&&(b+=g),v>0?b=r.clamp(0,b,g):b=r.clamp(-1,b,g-1),b}rt.stopForAxis=o;function d(s,f,c){for(var i=c.length,u=0;u<c.length;u++)if(c[u]>1){i=u;break}for(var u=i+1;u<c.length;u++)if(f[u]>0||c[u]!==s[u])return!1;return!0}rt.isSliceContinous=d;function l(s,f){for(var c=s.length>0?s[s.length-1]:1,i=0;i<s.length-1;i++)c+=s[i]*f[i];return c}return rt.computeFlatOffset=l,rt}var ra={},Et={},Ac;function Ea(){if(Ac)return Et;Ac=1;/**
 * @license
 * Copyright 2018 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(Et,"__esModule",{value:!0});var r=Le(),a=qr(),n=Ve(),e=Pe();function t(i){return e.assert(e.isFunction(i),function(){return"The f passed in grad(f) must be a function"}),function(u,b){var v=n.convertToTensor(u,"x","tf.grad",null),g=b!=null?n.convertToTensor(b,"dy","tf.grad"):null;return r.ENGINE.tidy(function(){var m=r.ENGINE.gradients(function(){return i(v)},[v],g),y=m.value,h=m.grads;return g!=null&&e.assertShapesMatch(y.shape,g.shape,"The shape of dy passed in grad(f)(x, dy) must match the shape returned by f(x)"),c(h),h[0]})}}Et.grad=t;function o(i){return e.assert(e.isFunction(i),function(){return"The f passed in grads(f) must be a function"}),function(u,b){e.assert(Array.isArray(u),function(){return"The args passed in grads(f)(args) must be an array of `Tensor`s or `TensorLike`s"});var v=n.convertToTensorArray(u,"args","tf.grads",null),g=b!=null?n.convertToTensor(b,"dy","tf.grads"):null;return r.ENGINE.tidy(function(){var m=r.ENGINE.gradients(function(){return i.apply(void 0,v)},v,g),y=m.value,h=m.grads;return g!=null&&e.assertShapesMatch(y.shape,g.shape,"The shape of dy passed in grads(f)([x1,...], dy) must match the shape returned by f([x1,...])"),c(h),h})}}Et.grads=o;function d(i){return e.assert(e.isFunction(i),function(){return"The f passed in valueAndGrad(f) must be a function"}),function(u,b){e.assert(u instanceof a.Tensor,function(){return"The x passed in valueAndGrad(f)(x) must be a tensor"}),e.assert(b==null||b instanceof a.Tensor,function(){return"The dy passed in valueAndGrad(f)(x, dy) must be a tensor"});var v=r.ENGINE.gradients(function(){return i(u)},[u],b),g=v.grads,m=v.value;return c(g),{grad:g[0],value:m}}}Et.valueAndGrad=d;function l(i){return e.assert(e.isFunction(i),function(){return"The f passed in valueAndGrads(f) must be a function"}),function(u,b){e.assert(Array.isArray(u)&&u.every(function(g){return g instanceof a.Tensor}),function(){return"The args passed in valueAndGrads(f)(args) must be array of tensors"}),e.assert(b==null||b instanceof a.Tensor,function(){return"The dy passed in valueAndGrads(f)(args, dy) must be a tensor"});var v=r.ENGINE.gradients(function(){return i.apply(void 0,u)},u,b);return b!=null&&e.assertShapesMatch(v.value.shape,b.shape,"The shape of dy passed in valueAndGrads(f)([x1,...], dy) must match the shape returned by f([x1,...])"),c(v.grads),v}}Et.valueAndGrads=l;function s(i,u){e.assert(e.isFunction(i),function(){return"The f passed in variableGrads(f) must be a function"}),e.assert(u==null||Array.isArray(u)&&u.every(function(w){return w instanceof a.Variable}),function(){return"The varList passed in variableGrads(f, varList) must be an array of variables"});var b=u!=null;if(!b){u=[];for(var v in r.ENGINE.registeredVariables)u.push(r.ENGINE.registeredVariables[v])}var g=b?u.filter(function(w){return!w.trainable}):null,m=u.length;u=u.filter(function(w){return w.trainable}),e.assert(u.length>0,function(){return"variableGrads() expects at least one of the input variables to "+("be trainable, but none of the "+m+" variables is ")+"trainable."});var y=!0,h=r.ENGINE.gradients(i,u,null,y),_=h.value,p=h.grads;e.assert(p.some(function(w){return w!=null}),function(){return"Cannot find a connection between any variable and the result of the loss function y=f(x). Please make sure the operations that use variables are inside the function f passed to minimize()."}),e.assert(_.rank===0,function(){return"The f passed in variableGrads(f) must return a scalar, but it "+("returned a rank-"+_.rank+" tensor")});var x={};return u.forEach(function(w,S){p[S]!=null&&(x[w.name]=p[S])}),g!=null&&g.forEach(function(w){return x[w.name]=null}),{value:_,grads:x}}Et.variableGrads=s;function f(i){return r.ENGINE.customGrad(i)}Et.customGrad=f;function c(i){var u=i.filter(function(b){return b==null}).length;if(u>0)throw new Error(`Cannot compute gradient of y=f(x) with respect to x. Make sure that
    the f you passed encloses all operations that lead from x to y.`)}return Et}var Rc;function lh(){if(Rc)return ra;Rc=1;/**
 * @license
 * Copyright 2018 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(ra,"__esModule",{value:!0});var r=Le(),a=Ea(),n=Ve(),e=$e();function t(d,l){l===void 0&&(l=-1);var s=n.convertToTensor(d,"logits","softmax","float32");if(l===-1&&(l=s.rank-1),l!==s.rank-1)throw Error("Softmax along a non-last dimension is not yet supported. "+("Logits was rank "+s.rank+" and dim was "+l));var f=[],c=[!0];return r.ENGINE.runKernelFunc(function(i,u){var b=i.softmax(s,l);return u([b]),b},{logits:s},function(i,u){var b=u[0],v=i.mul(b),g=!0;return{logits:function(){return v.sub(v.sum([l],g).mul(b))}}},"Softmax",{dim:l},f,c)}function o(d,l){l===void 0&&(l=-1);var s=n.convertToTensor(d,"logits","logSoftmax");if(l===-1&&(l=s.rank-1),l!==s.rank-1)throw Error("Log Softmax along a non-last dimension is not yet supported. "+("Logits was rank "+s.rank+" and axis was "+l));var f=a.customGrad(function(c,i){var u=!0,b=c.max(l,!0),v=c.sub(b),g=v.toFloat().sub(v.exp().sum(l,u).log());i([g]);var m=function(y,h){var _=h[0],p=_.exp();return y.sub(y.sum(l,u).mul(p))};return{value:g,gradFunc:m}});return f(s)}return ra.softmax=e.op({softmax_:t}),ra.logSoftmax=e.op({logSoftmax_:o}),ra}var ds={},Nc;function Ks(){return Nc||(Nc=1,(function(r){/**
 * @license
 * Copyright 2018 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(r,"__esModule",{value:!0}),r.EPSILON_FLOAT32=1e-7,r.EPSILON_FLOAT16=1e-4;var a=(function(){function t(o,d){this.backend=o,this.dataMover=d,this.data=new WeakMap,this.dataIdsCount=0}return t.prototype.get=function(o){return this.data.has(o)||this.dataMover.moveData(this.backend,o),this.data.get(o)},t.prototype.set=function(o,d){this.dataIdsCount++,this.data.set(o,d)},t.prototype.has=function(o){return this.data.has(o)},t.prototype.delete=function(o){return this.dataIdsCount--,this.data.delete(o)},t.prototype.numDataIds=function(){return this.dataIdsCount},t})();r.DataStorage=a;var n=(function(){function t(){}return t.prototype.time=function(o){return e("time")},t.prototype.read=function(o){return e("read")},t.prototype.readSync=function(o){return e("readSync")},t.prototype.numDataIds=function(){return e("numDataIds")},t.prototype.disposeData=function(o){return e("disposeData")},t.prototype.write=function(o,d,l){return e("write")},t.prototype.move=function(o,d,l,s){return e("move")},t.prototype.memory=function(){return e("memory")},t.prototype.floatPrecision=function(){return e("floatPrecision")},t.prototype.epsilon=function(){return this.floatPrecision()===32?r.EPSILON_FLOAT32:r.EPSILON_FLOAT16},t.prototype.batchMatMul=function(o,d,l,s){return e("batchMatMul")},t.prototype.fusedBatchMatMul=function(o){return o.a,o.b,o.transposeA,o.transposeB,o.bias,o.activation,o.preluActivationWeights,e("fusedBatchMatMul")},t.prototype.slice=function(o,d,l){return e("slice")},t.prototype.stridedSlice=function(o,d,l,s){return e("stridedSlice")},t.prototype.unstack=function(o,d){return e("unstack")},t.prototype.reverse=function(o,d){return e("reverse")},t.prototype.concat=function(o,d){return e("concat")},t.prototype.neg=function(o){return e("neg")},t.prototype.add=function(o,d){return e("add")},t.prototype.addN=function(o){return e("addN")},t.prototype.subtract=function(o,d){return e("subtract")},t.prototype.multiply=function(o,d){return e("multiply")},t.prototype.realDivide=function(o,d){return e("realDivide")},t.prototype.floorDiv=function(o,d){return e("floorDiv")},t.prototype.sum=function(o,d){return e("sum")},t.prototype.prod=function(o,d){return e("prod")},t.prototype.unsortedSegmentSum=function(o,d,l){return e("unsortedSegmentSum")},t.prototype.argMin=function(o,d){return e("argMin")},t.prototype.argMax=function(o,d){return e("argMax")},t.prototype.equal=function(o,d){return e("equal")},t.prototype.notEqual=function(o,d){return e("notEqual")},t.prototype.less=function(o,d){return e("less")},t.prototype.lessEqual=function(o,d){return e("lessEqual")},t.prototype.greater=function(o,d){return e("greater")},t.prototype.greaterEqual=function(o,d){return e("greaterEqual")},t.prototype.logicalNot=function(o){return e("logicalNot")},t.prototype.logicalAnd=function(o,d){return e("logicalAnd")},t.prototype.logicalOr=function(o,d){return e("logicalOr")},t.prototype.where=function(o){return e("where")},t.prototype.select=function(o,d,l){return e("select")},t.prototype.topk=function(o,d,l){return e("topk")},t.prototype.min=function(o,d){return e("min")},t.prototype.minimum=function(o,d){return e("minimum")},t.prototype.mod=function(o,d){return e("mod")},t.prototype.max=function(o,d){return e("max")},t.prototype.maximum=function(o,d){return e("maximum")},t.prototype.all=function(o,d){return e("all")},t.prototype.any=function(o,d){return e("any")},t.prototype.squaredDifference=function(o,d){return e("squaredDifference")},t.prototype.ceil=function(o){return e("ceil")},t.prototype.floor=function(o){return e("floor")},t.prototype.round=function(o){return e("round")},t.prototype.sign=function(o){return e("sign")},t.prototype.isNaN=function(o){return e("isNaN")},t.prototype.isInf=function(o){return e("isInf")},t.prototype.isFinite=function(o){return e("isFinite")},t.prototype.pow=function(o,d){return e("pow")},t.prototype.exp=function(o){return e("exp")},t.prototype.expm1=function(o){return e("expm1")},t.prototype.softmax=function(o,d){return e("softmax")},t.prototype.log=function(o){return e("log")},t.prototype.log1p=function(o){return e("log1p")},t.prototype.sqrt=function(o){return e("sqrt")},t.prototype.rsqrt=function(o){return e("rsqrt")},t.prototype.square=function(o){return e("square")},t.prototype.reciprocal=function(o){return e("reciprocal")},t.prototype.relu=function(o){return e("relu")},t.prototype.relu6=function(o){return e("relu6")},t.prototype.prelu=function(o,d){return e("prelu")},t.prototype.elu=function(o){return e("elu")},t.prototype.eluDer=function(o,d){return e("eluDer")},t.prototype.selu=function(o){return e("selu")},t.prototype.int=function(o){return e("int")},t.prototype.clip=function(o,d,l){return e("clip")},t.prototype.abs=function(o){return e("abs")},t.prototype.complexAbs=function(o){return e("complexAbs")},t.prototype.sigmoid=function(o){return e("sigmoid")},t.prototype.softplus=function(o){return e("softplus")},t.prototype.sin=function(o){return e("sin")},t.prototype.cos=function(o){return e("cos")},t.prototype.tan=function(o){return e("tan")},t.prototype.asin=function(o){return e("asin")},t.prototype.acos=function(o){return e("acos")},t.prototype.atan=function(o){return e("atan")},t.prototype.atan2=function(o,d){return e("atan2")},t.prototype.sinh=function(o){return e("sinh")},t.prototype.cosh=function(o){return e("cosh")},t.prototype.tanh=function(o){return e("tanh")},t.prototype.asinh=function(o){return e("asinh")},t.prototype.acosh=function(o){return e("acosh")},t.prototype.atanh=function(o){return e("atanh")},t.prototype.erf=function(o){return e("erf")},t.prototype.step=function(o,d){return e("step")},t.prototype.fusedConv2d=function(o){return o.input,o.filter,o.convInfo,o.bias,o.activation,o.preluActivationWeights,e("fusedConv2d")},t.prototype.conv2d=function(o,d,l){return e("conv2d")},t.prototype.conv2dDerInput=function(o,d,l){return e("conv2dDerInput")},t.prototype.conv2dDerFilter=function(o,d,l){return e("conv2dDerFilter")},t.prototype.fusedDepthwiseConv2D=function(o){return o.input,o.filter,o.convInfo,o.bias,o.activation,o.preluActivationWeights,e("fusedDepthwiseConv2D")},t.prototype.depthwiseConv2D=function(o,d,l){return e("depthwiseConv2D")},t.prototype.depthwiseConv2DDerInput=function(o,d,l){return e("depthwiseConv2DDerInput")},t.prototype.depthwiseConv2DDerFilter=function(o,d,l){return e("depthwiseConv2DDerFilter")},t.prototype.conv3d=function(o,d,l){return e("conv3d")},t.prototype.conv3dDerInput=function(o,d,l){return e("conv3dDerInput")},t.prototype.conv3dDerFilter=function(o,d,l){return e("conv3dDerFilter")},t.prototype.maxPool=function(o,d){return e("maxPool")},t.prototype.maxPoolBackprop=function(o,d,l,s){return e("maxPoolBackprop")},t.prototype.avgPool=function(o,d){return e("avgPool")},t.prototype.avgPoolBackprop=function(o,d,l){return e("avgPoolBackprop")},t.prototype.avgPool3d=function(o,d){return e("avgPool3d")},t.prototype.avgPool3dBackprop=function(o,d,l){return e("avgPool3dBackprop")},t.prototype.maxPool3d=function(o,d){return e("maxPool3d")},t.prototype.maxPool3dBackprop=function(o,d,l,s){return e("maxPool3dBackprop")},t.prototype.reshape=function(o,d){return e("reshape")},t.prototype.cast=function(o,d){return e("cast")},t.prototype.tile=function(o,d){return e("tile")},t.prototype.pad=function(o,d,l){return e("pad")},t.prototype.transpose=function(o,d){return e("transpose")},t.prototype.gather=function(o,d,l){return e("gather")},t.prototype.gatherND=function(o,d){return e("gatherND")},t.prototype.scatterND=function(o,d,l){return e("scatterND")},t.prototype.batchToSpaceND=function(o,d,l){return e("batchToSpaceND")},t.prototype.spaceToBatchND=function(o,d,l){return e("spaceToBatchND")},t.prototype.resizeBilinear=function(o,d,l,s){return e("resizeBilinear")},t.prototype.resizeBilinearBackprop=function(o,d,l){return e("resizeBilinearBackprop")},t.prototype.resizeNearestNeighbor=function(o,d,l,s){return e("resizeNearestNeighbor")},t.prototype.resizeNearestNeighborBackprop=function(o,d,l){return e("resizeNearestNeighborBackprop")},t.prototype.batchNormalization=function(o,d,l,s,f,c){return e("batchNormalization")},t.prototype.localResponseNormalization4D=function(o,d,l,s,f){return e("localResponseNormalization4D")},t.prototype.LRNGrad=function(o,d,l,s,f,c,i){return e("LRNGrad")},t.prototype.multinomial=function(o,d,l,s){return e("multinomial")},t.prototype.oneHot=function(o,d,l,s){return e("oneHot")},t.prototype.cumsum=function(o,d,l,s){return e("cumsum")},t.prototype.nonMaxSuppression=function(o,d,l,s,f){return e("nonMaxSuppression")},t.prototype.fft=function(o){return e("fft")},t.prototype.ifft=function(o){return e("ifft")},t.prototype.complex=function(o,d){return e("complex")},t.prototype.real=function(o){return e("real")},t.prototype.imag=function(o){return e("imag")},t.prototype.cropAndResize=function(o,d,l,s,f,c){return e("cropAndResize")},t.prototype.depthToSpace=function(o,d,l){return e("depthToSpace")},t.prototype.split=function(o,d,l){return e("split")},t.prototype.sparseToDense=function(o,d,l,s){return e("sparseToDense")},t.prototype.diag=function(o){return e("diag")},t.prototype.fill=function(o,d,l){return e("fill")},t.prototype.onesLike=function(o){return e("onesLike")},t.prototype.zerosLike=function(o){return e("zerosLike")},t.prototype.linspace=function(o,d,l){return e("linspace")},t.prototype.dispose=function(){return e("dispose")},t})();r.KernelBackend=n;function e(t){throw new Error("'"+t+"' not yet implemented or not found in the registry. Did you forget to import the kernel?")}})(ds)),ds}var hs={},Pn={},Oc;function Or(){if(Oc)return Pn;Oc=1;/**
 * @license
 * Copyright 2017 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(Pn,"__esModule",{value:!0});function r(e,t){for(var o=e.length,d=[],l=0;l<o;l++){var s=o-1-l,f=e[s]||1,c=t[t.length-1-l]||1;c>1&&f===1&&d.unshift(s)}return d}Pn.getBroadcastDims=r;function a(e,t){for(var o=[],d=0;d<t.length;d++){var l=e[e.length-d-1],s=t.length-d-1,f=t[s];(l==null||l===1&&f>1)&&o.unshift(s)}return o}Pn.getReductionAxes=a;function n(e,t){for(var o=[],d=Math.max(e.length,t.length),l=0;l<d;l++){var s=e[e.length-l-1];s==null&&(s=1);var f=t[t.length-l-1];if(f==null&&(f=1),s===1)o.unshift(f);else if(f===1)o.unshift(s);else if(s!==f){var c="Operands could not be broadcast together with shapes "+(e+" and "+t+".");throw Error(c)}else o.unshift(s)}return o}return Pn.assertAndGetBroadcastShape=n,Pn}var Kr={},Fc;function qi(){if(Fc)return Kr;Fc=1;/**
 * @license
 * Copyright 2017 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(Kr,"__esModule",{value:!0});var r=Pe();function a(y,h,_,p,x,w,S){S===void 0&&(S="channelsLast");var T=s(h),C=T[0],R=T[1],N;if(S==="channelsLast")N=[C,R,y[3],y[3]];else if(S==="channelsFirst")N=[C,R,y[1],y[1]];else throw new Error("Unknown dataFormat "+S);return e(y,N,_,p,x,w,!1,S)}Kr.computePool2DInfo=a;function n(y,h,_,p,x,w,S){S===void 0&&(S="NDHWC");var T=f(h),C=T[0],R=T[1],N=T[2],W,j;if(S==="NDHWC")j="channelsLast",W=[C,R,N,y[4],y[4]];else if(S==="NCDHW")j="channelsFirst",W=[C,R,N,y[1],y[1]];else throw new Error("Unknown dataFormat "+S);return t(y,W,_,p,x,!1,j,w)}Kr.computePool3DInfo=n;function e(y,h,_,p,x,w,S,T){S===void 0&&(S=!1),T===void 0&&(T="channelsLast");var C=[-1,-1,-1,-1],R=C[0],N=C[1],W=C[2],j=C[3];if(T==="channelsLast")R=y[0],N=y[1],W=y[2],j=y[3];else if(T==="channelsFirst")R=y[0],j=y[1],N=y[2],W=y[3];else throw new Error("Unknown dataFormat "+T);var ee=h[0],U=h[1],oe=h[3],se=s(_),ne=se[0],V=se[1],E=s(p),A=E[0],D=E[1],k=c(ee,A),B=c(U,D),I=i(x,N,W,ne,V,k,B,w),O=I.padInfo,M=I.outHeight,L=I.outWidth,K=S?oe*j:oe,Y;return T==="channelsFirst"?Y=[R,K,M,L]:T==="channelsLast"&&(Y=[R,M,L,K]),{batchSize:R,dataFormat:T,inHeight:N,inWidth:W,inChannels:j,outHeight:M,outWidth:L,outChannels:K,padInfo:O,strideHeight:ne,strideWidth:V,filterHeight:ee,filterWidth:U,effectiveFilterHeight:k,effectiveFilterWidth:B,dilationHeight:A,dilationWidth:D,inShape:y,outShape:Y,filterShape:h}}Kr.computeConv2DInfo=e;function t(y,h,_,p,x,w,S,T){w===void 0&&(w=!1),S===void 0&&(S="channelsLast");var C=[-1,-1,-1,-1,-1],R=C[0],N=C[1],W=C[2],j=C[3],ee=C[4];if(S==="channelsLast")R=y[0],N=y[1],W=y[2],j=y[3],ee=y[4];else if(S==="channelsFirst")R=y[0],ee=y[1],N=y[2],W=y[3],j=y[4];else throw new Error("Unknown dataFormat "+S);var U=h[0],oe=h[1],se=h[2],ne=h[4],V=f(_),E=V[0],A=V[1],D=V[2],k=f(p),B=k[0],I=k[1],O=k[2],M=c(U,B),L=c(oe,I),K=c(se,O),Y=u(x,N,W,j,E,A,D,M,L,K,T),ae=Y.padInfo,z=Y.outDepth,$=Y.outHeight,Q=Y.outWidth,q=w?ne*ee:ne,X;return S==="channelsFirst"?X=[R,q,z,$,Q]:S==="channelsLast"&&(X=[R,z,$,Q,q]),{batchSize:R,dataFormat:S,inDepth:N,inHeight:W,inWidth:j,inChannels:ee,outDepth:z,outHeight:$,outWidth:Q,outChannels:q,padInfo:ae,strideDepth:E,strideHeight:A,strideWidth:D,filterDepth:U,filterHeight:oe,filterWidth:se,effectiveFilterDepth:M,effectiveFilterHeight:L,effectiveFilterWidth:K,dilationDepth:B,dilationHeight:I,dilationWidth:O,inShape:y,outShape:X,filterShape:h}}Kr.computeConv3DInfo=t;function o(y,h,_,p,x){p==null&&(p=l(y,h,_));var w=y[0],S=y[1],T=b((w-h+2*p)/_+1,x);r.assert(r.isInt(T),function(){return"The output # of rows ("+T+") must be an integer. Change the stride and/or zero pad parameters"});var C=b((S-h+2*p)/_+1,x);return r.assert(r.isInt(C),function(){return"The output # of columns ("+C+") must be an integer. Change the stride and/or zero pad parameters"}),[T,C]}function d(y,h,_,p,x,w){x==null&&(x=l(y,h,p));var S=y[0],T=y[1],C=y[2],R=b((S-h+2*x)/p+1,w);r.assert(r.isInt(R),function(){return"The output # of depths ("+R+") must be an integer. Change the stride and/or zero pad parameters"});var N=b((T-h+2*x)/p+1,w);r.assert(r.isInt(N),function(){return"The output # of rows ("+N+") must be an integer. Change the stride and/or zero pad parameters"});var W=b((C-h+2*x)/p+1,w);return r.assert(r.isInt(W),function(){return"The output # of columns ("+W+") must be an integer. Change the stride and/or zero pad parameters"}),[R,N,W,_]}function l(y,h,_,p){p===void 0&&(p=1);var x=c(h,p);return Math.floor((y[0]*(_-1)-_+x)/2)}Kr.computeDefaultPad=l;function s(y){return typeof y=="number"?[y,y,y]:y.length===2?[y[0],y[1],1]:y}function f(y){return typeof y=="number"?[y,y,y]:y}function c(y,h){return h<=1?y:y+(y-1)*(h-1)}function i(y,h,_,p,x,w,S,T){var C,R,N;if(typeof y=="number"){var W=y===0?"VALID":"NUMBER";C={top:y,bottom:y,left:y,right:y,type:W};var j=o([h,_],w,p,y,T);R=j[0],N=j[1]}else if(y==="same"){R=Math.ceil(h/p),N=Math.ceil(_/x);var ee=Math.max(0,(R-1)*p+w-h),U=Math.max(0,(N-1)*x+S-_),oe=Math.floor(ee/2),se=ee-oe,ne=Math.floor(U/2),V=U-ne;C={top:oe,bottom:se,left:ne,right:V,type:"SAME"}}else if(y==="valid")C={top:0,bottom:0,left:0,right:0,type:"VALID"},R=Math.ceil((h-w+1)/p),N=Math.ceil((_-S+1)/x);else throw Error("Unknown padding parameter: "+y);return{padInfo:C,outHeight:R,outWidth:N}}function u(y,h,_,p,x,w,S,T,C,R,N){var W,j,ee,U;if(typeof y=="number"){var oe=y===0?"VALID":"NUMBER";W={top:y,bottom:y,left:y,right:y,front:y,back:y,type:oe};var se=d([h,_,p,1],T,1,x,y,N);j=se[0],ee=se[1],U=se[2]}else if(y==="same"){j=Math.ceil(h/x),ee=Math.ceil(_/w),U=Math.ceil(p/S);var ne=(j-1)*x+T-h,V=(ee-1)*w+C-_,E=(U-1)*S+R-p,A=Math.floor(ne/2),D=ne-A,k=Math.floor(V/2),B=V-k,I=Math.floor(E/2),O=E-I;W={top:k,bottom:B,left:I,right:O,front:A,back:D,type:"SAME"}}else if(y==="valid")W={top:0,bottom:0,left:0,right:0,front:0,back:0,type:"VALID"},j=Math.ceil((h-T+1)/x),ee=Math.ceil((_-C+1)/w),U=Math.ceil((p-R+1)/S);else throw Error("Unknown padding parameter: "+y);return{padInfo:W,outDepth:j,outHeight:ee,outWidth:U}}function b(y,h){if(!h)return y;switch(h){case"round":return Math.round(y);case"ceil":return Math.ceil(y);case"floor":return Math.floor(y);default:throw new Error("Unknown roundingMode "+h)}}function v(y){var h=s(y),_=h[0],p=h[1],x=h[2];return _===1&&p===1&&x===1}Kr.tupleValuesAreOne=v;function g(y,h){return v(y)||v(h)}Kr.eitherStridesOrDilationsAreOne=g;function m(y){if(y==="NHWC")return"channelsLast";if(y==="NCHW")return"channelsFirst";throw new Error("Unknown dataFormat "+y)}return Kr.convertConv2DDataFormat=m,Kr}var Mc;function zi(){return Mc||(Mc=1,(function(r){/**
 * @license
 * Copyright 2018 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */function a(f){for(var c in f)r.hasOwnProperty(c)||(r[c]=f[c])}Object.defineProperty(r,"__esModule",{value:!0});var n=Le(),e=ur(),t=Pe();a(Ft()),a(Or()),a(Gn()),a(qi()),a(js());var o=_a();r.upcastType=o.upcastType;function d(f,c,i){if(c==="complex64"){if(f.dtype==="complex64")return f.clone();var u=e.zeros(f.shape),b=f.toFloat(),v=i.complex(b,u);return u.dispose(),b.dispose(),v}if(!t.hasEncodingLoss(f.dtype,c))return n.ENGINE.makeTensorFromDataId(f.dataId,f.shape,c);if(f.dtype==="complex64"){var g=i.real(f),v=g.cast(c);return g.dispose(),v}if(c==="int32")return i.int(f);if(c==="bool"){var m=e.scalar(0,f.dtype),v=i.notEqual(f,m);return m.dispose(),v}else throw new Error("Error in Cast: failed to cast "+f.dtype+" to "+c)}r.castTensor=d;function l(f,c){return n.ENGINE.makeTensorFromDataId(f.dataId,c,f.dtype)}r.reshapeTensor=l;function s(f,c,i){var u=(c-f)/(i-1),b=t.makeZerosTypedArray(i,"float32");b[0]=f;for(var v=1;v<b.length;v++)b[v]=b[v-1]+u;return e.tensor1d(b,"float32")}r.linspaceImpl=s})(hs)),hs}var Xr={},Ic;function fh(){if(Ic)return Xr;Ic=1;/**
 * @license
 * Copyright 2018 Google LLC. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(Xr,"__esModule",{value:!0});function r(s,f){if(s.length!==f.length)throw new Error("Cannot merge real and imag arrays of different lengths. real:"+(s.length+", imag: "+f.length+"."));for(var c=new Float32Array(s.length*2),i=0;i<c.length;i+=2)c[i]=s[i/2],c[i+1]=f[i/2];return c}Xr.mergeRealAndImagArrays=r;function a(s){for(var f=new Float32Array(s.length/2),c=new Float32Array(s.length/2),i=0;i<s.length;i+=2)f[i/2]=s[i],c[i/2]=s[i+1];return{real:f,imag:c}}Xr.splitRealAndImagArrays=a;function n(s){for(var f=Math.ceil(s.length/4),c=new Float32Array(f),i=new Float32Array(f),u=0;u<s.length;u+=4)c[Math.floor(u/4)]=s[u],i[Math.floor(u/4)]=s[u+1];return{real:c,imag:i}}Xr.complexWithEvenIndex=n;function e(s){for(var f=Math.floor(s.length/4),c=new Float32Array(f),i=new Float32Array(f),u=2;u<s.length;u+=4)c[Math.floor(u/4)]=s[u],i[Math.floor(u/4)]=s[u+1];return{real:c,imag:i}}Xr.complexWithOddIndex=e;function t(s,f){var c=s[f*2],i=s[f*2+1];return{real:c,imag:i}}Xr.getComplexWithIndex=t;function o(s,f,c,i){s[i*2]=f,s[i*2+1]=c}Xr.assignToTypedArray=o;function d(s,f){for(var c=new Float32Array(s/2),i=new Float32Array(s/2),u=0;u<Math.ceil(s/2);u++){var b=(f?2:-2)*Math.PI*(u/s);c[u]=Math.cos(b),i[u]=Math.sin(b)}return{real:c,imag:i}}Xr.exponents=d;function l(s,f,c){var i=(c?2:-2)*Math.PI*(s/f),u=Math.cos(i),b=Math.sin(i);return{real:u,imag:b}}return Xr.exponent=l,Xr}var ta={},na={},Bc;function ep(){if(Bc)return na;Bc=1;/**
 * @license
 * Copyright 2019 Google LLC. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(na,"__esModule",{value:!0});function r(t,o,d){var l=a(t,o,d),s=l<0?-(l+1):l;t.splice(s,0,o)}na.binaryInsert=r;function a(t,o,d){return e(t,o,d||n)}na.binarySearch=a;function n(t,o){return t>o?1:t<o?-1:0}function e(t,o,d){for(var l=0,s=t.length,f=0,c=!1;l<s;){f=l+(s-l>>>1);var i=d(o,t[f]);i>0?l=f+1:(s=f,c=!i)}return c?l:-l-1}return na}var Lc;function Ta(){if(Lc)return ta;Lc=1;/**
 * @license
 * Copyright 2018 Google LLC. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(ta,"__esModule",{value:!0});var r=ur(),a=ep();function n(s,f,c,i,u){var b=0;return t(s,f,c,i,u,b).selectedIndices}ta.nonMaxSuppressionV3=n;function e(s,f,c,i,u,b){var v=t(s,f,c,i,u,b);return v.numValidOutputs.dispose(),{selectedIndices:v.selectedIndices,selectedScores:v.selectedScores}}ta.nonMaxSuppressionV5=e;function t(s,f,c,i,u,b,v,g){g===void 0&&(g=!1);for(var m=Array.from(f).map(function(W,j){return{score:W,boxIndex:j,suppressBeginIndex:0}}).filter(function(W){return W.score>u}).sort(l),y=b>0?-.5/b:0,h=[],_=[];h.length<c&&m.length>0;){var p=m.pop(),x=p.score,w=p.boxIndex,S=p.suppressBeginIndex;if(x<u)break;for(var T=!1,C=h.length-1;C>=S;--C){var R=o(s,w,h[C]);if(R>=i){T=!0;break}if(p.score=p.score*d(i,y,R),p.score<=u)break}p.suppressBeginIndex=h.length,T||(p.score===x?(h.push(w),_.push(p.score)):p.score>u&&a.binaryInsert(m,p,l))}var N=h.length;return g&&(h.fill(0,N),_.fill(0,N)),{selectedIndices:r.tensor1d(h,"int32"),selectedScores:r.tensor1d(_,"float32"),numValidOutputs:r.scalar(N,"int32")}}function o(s,f,c){var i=s.subarray(f*4,f*4+4),u=s.subarray(c*4,c*4+4),b=Math.min(i[0],i[2]),v=Math.min(i[1],i[3]),g=Math.max(i[0],i[2]),m=Math.max(i[1],i[3]),y=Math.min(u[0],u[2]),h=Math.min(u[1],u[3]),_=Math.max(u[0],u[2]),p=Math.max(u[1],u[3]),x=(g-b)*(m-v),w=(_-y)*(p-h);if(x<=0||w<=0)return 0;var S=Math.max(b,y),T=Math.max(v,h),C=Math.min(g,_),R=Math.min(m,p),N=Math.max(C-S,0)*Math.max(R-T,0);return N/(x+w-N)}function d(s,f,c){var i=Math.exp(f*c*c);return c<=s?i:0}function l(s,f){return s.score-f.score||s.score===f.score&&f.boxIndex-s.boxIndex}return ta}var Oa={},Wc;function dh(){if(Wc)return Oa;Wc=1;/**
 * @license
 * Copyright 2018 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(Oa,"__esModule",{value:!0});function r(a,n,e){var t=new Array(a.rank).fill(0),o=a.shape.slice();return n.map(function(d){o[e]=d;var l=a.slice(t,o);return t[e]+=d,l})}return Oa.split=r,Oa}var Fa={},Gc;function hh(){if(Gc)return Fa;Gc=1;/**
 * @license
 * Copyright 2019 Google LLC. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(Fa,"__esModule",{value:!0});var r=gt();function a(n,e){for(var t=new Array(n.rank),o=0;o<t.length;o++)t[o]=n.shape[o]*e[o];for(var d=r.buffer(t,n.dtype),o=0;o<d.values.length;++o){for(var l=d.indexToLoc(o),s=new Array(n.rank),f=0;f<s.length;f++)s[f]=l[f]%n.shape[f];var c=n.locToIndex(s);d.values[o]=n.values[c]}return d.toTensor()}return Fa.tile=a,Fa}var Ma={},qc;function vh(){if(qc)return Ma;qc=1;/**
 * @license
 * Copyright 2018 Google LLC. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(Ma,"__esModule",{value:!0});var r=ur(),a=Pe();function n(e,t,o,d,l){for(var s=t[t.length-1],f=[e.length/s,s],c=f[0],i=f[1],u=a.getTypedArrayFromDType(o,c*d),b=a.getTypedArrayFromDType("int32",c*d),v=0;v<c;v++){for(var g=v*i,m=e.subarray(g,g+i),y=[],h=0;h<m.length;h++)y.push({value:m[h],index:h});y.sort(function(S,T){return T.value-S.value});for(var _=v*d,p=u.subarray(_,_+d),x=b.subarray(_,_+d),h=0;h<d;h++)p[h]=y[h].value,x[h]=y[h].index}var w=t.slice();return w[w.length-1]=d,[r.tensor(u,w,o),r.tensor(b,w,"int32")]}return Ma.topkImpl=n,Ma}var Ia={},zc;function Xs(){if(zc)return Ia;zc=1;/**
 * @license
 * Copyright 2018 Google LLC. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(Ia,"__esModule",{value:!0});var r=gt();function a(n,e){for(var t=[],o=0;o<e.length;o++)e[o]&&t.push(o);for(var d=r.buffer(n,"int32"),l=r.buffer([t.length,n.length],"int32"),o=0;o<t.length;o++){var s=d.indexToLoc(t[o]),f=o*n.length;l.values.set(s,f)}return l.toTensor()}return Ia.whereImpl=a,Ia}var Ba={},Uc;function rp(){if(Uc)return Ba;Uc=1;/**
 * @license
 * Copyright 2019 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(Ba,"__esModule",{value:!0});var r=(function(){function a(n,e){this.outputShape=[],this.outputShape=n,this.variableNames=e.map(function(d,l){return"T"+l});var t=[];this.variableNames.forEach(function(d){t.push("float v"+d+" = get"+d+"AtOutCoords();")});var o=this.variableNames.map(function(d){return"v"+d}).join(" + ");this.userCode=`
      void main() {
        `+t.join(`
        `)+`

        float result = `+o+`;
        setOutput(result);
      }
    `}return a})();return Ba.AddNProgram=r,Ba}var La={},Vc;function tp(){if(Vc)return La;Vc=1;/**
 * @license
 * Copyright 2019 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(La,"__esModule",{value:!0});var r=(function(){function a(n,e){this.outputShape=[],this.packedInputs=!0,this.packedOutput=!0,this.outputShape=n,this.variableNames=e.map(function(d,l){return"T"+l});var t=[];this.variableNames.forEach(function(d){t.push("vec4 v"+d+" = get"+d+"AtOutCoords();")});var o=this.variableNames.map(function(d){return"v"+d}).join(" + ");this.userCode=`
      void main() {
        `+t.join(`
        `)+`

        vec4 result = `+o+`;
        setOutput(result);
      }
    `}return a})();return La.AddNPackedProgram=r,La}var Wa={},Hc;function np(){if(Hc)return Wa;Hc=1;/**
 * @license
 * Copyright 2017 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(Wa,"__esModule",{value:!0});var r=(function(){function a(n,e,t){this.variableNames=["A"];var o=n.windowSize,d=n.batchSize,l=n.inSize,s=Math.ceil(l/o);t||this.variableNames.push("bestIndicesA"),this.outputShape=[d,s];var f=e==="max"?">":"<",c=t?"inOffset + i;":"round(getBestIndicesA(batch, inOffset + i));";this.userCode=`
      void main() {
        ivec2 coords = getOutputCoords();
        int batch = coords[0];
        int outIdx = coords[1];
        int inOffset = outIdx * `+o+`;

        int bestIndex = inOffset;
        float bestValue = getA(batch, bestIndex);

        for (int i = 0; i < `+o+`; i++) {
          int inIdx = `+c+`;
          float candidate = getA(batch, inIdx);
          if (candidate `+f+` bestValue) {
            bestValue = candidate;
            bestIndex = inIdx;
          }
        }
        setOutput(float(bestIndex));
      }
    `}return a})();return Wa.ArgMinMaxProgram=r,Wa}var Ga={},Dn={},$c;function Mt(){if($c)return Dn;$c=1;/**
 * @license
 * Copyright 2018 Google LLC. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(Dn,"__esModule",{value:!0});function r(e,t){return["x","y","z","w","u","v"].slice(0,t).map(function(o){return e+"."+o})}Dn.getVecChannels=r;function a(e,t){return t===1?[e]:r(e,t)}Dn.getChannels=a;function n(e,t){if(e===1)return"rc";for(var o="",d=0;d<e;d++)o+=t[d],d<e-1&&(o+=",");return o}return Dn.getSourceCoords=n,Dn}var aa={},qa={},jc;function Zr(){if(jc)return qa;jc=1,Object.defineProperty(qa,"__esModule",{value:!0});/**
 * @license
 * Copyright 2018 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */var r=sr();function a(){var n,e,t,o,d,l,s,f,c,i;return r.env().getNumber("WEBGL_VERSION")===2?(n="#version 300 es",e="in",t="out",o="in",d="texture",l="outputColor",s="out vec4 outputColor;",f=`
      bool isnan_custom(float val) {
        return (val > 0.0 || val < 0.0) ? false : val != 0.0;
      }

      bvec4 isnan_custom(vec4 val) {
        return bvec4(isnan_custom(val.x),
          isnan_custom(val.y), isnan_custom(val.z), isnan_custom(val.w));
      }

      #define isnan(value) isnan_custom(value)
    `,c="",i=`
      #define round(value) newRound(value)
      int newRound(float value) {
        return int(floor(value + 0.5));
      }

      ivec4 newRound(vec4 value) {
        return ivec4(floor(value + vec4(0.5)));
      }
    `):(n="",e="attribute",t="varying",o="varying",d="texture2D",l="gl_FragColor",s="",f=`
      #define isnan(value) isnan_custom(value)
      bool isnan_custom(float val) {
        return (val > 0. || val < 1. || val == 0.) ? false : true;
      }
      bvec4 isnan_custom(vec4 val) {
        return bvec4(isnan(val.x), isnan(val.y), isnan(val.z), isnan(val.w));
      }
    `,c=`
      uniform float INFINITY;

      bool isinf(float val) {
        return abs(val) == INFINITY;
      }
      bvec4 isinf(vec4 val) {
        return equal(abs(val), vec4(INFINITY));
      }
    `,i=`
      int round(float value) {
        return int(floor(value + 0.5));
      }

      ivec4 round(vec4 value) {
        return ivec4(floor(value + vec4(0.5)));
      }
    `),{version:n,attribute:e,varyingVs:t,varyingFs:o,texture2D:d,output:l,defineOutput:s,defineSpecialNaN:f,defineSpecialInf:c,defineRound:i}}return qa.getGlslDifferences=a,qa}var un={},Kc;function rn(){if(Kc)return un;Kc=1;/**
 * @license
 * Copyright 2018 Google LLC. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(un,"__esModule",{value:!0});var r=Pe();function a(o,d,l){l===void 0&&(l="index");var s=r.computeStrides(d);return s.map(function(f,c){var i="int "+o[c]+" = "+l+" / "+f,u=c===s.length-1?"int "+o[c+1]+" = "+l+" - "+o[c]+" * "+f:"index -= "+o[c]+" * "+f;return i+"; "+u+";"}).join("")}un.getLogicalCoordinatesFromFlatIndex=a;function n(o){return o.length===1?""+o[0]:"vec"+o.length+"("+o.join(",")+")"}function e(o,d){if(o.length!==d.length)throw new Error("Vectors to be dotted must be of the same length -"+("got "+o.length+" and "+d.length));for(var l=[],s=Math.floor(o.length/4),f=o.length%4,c=0;c<s;c++){var i=o.slice(c*4,c*4+4),u=d.slice(c*4,c*4+4);l.push(n(i)+", "+n(u))}if(f!==0){var i=o.slice(s*4),u=d.slice(s*4);i.length===1&&(i=i.map(function(g){return"float("+g+")"}),u=u.map(function(g){return"float("+g+")"})),l.push(n(i)+", "+n(u))}return l.map(function(b,v){return"dot("+b+")"}).join("+")}un.dotify=e;function t(o){var d=r.computeStrides(o).map(function(l){return l.toString()});return`
  int getFlatIndex(ivec3 coords) {
    return coords.x * `+d[0]+" + coords.y * "+d[1]+` + coords.z;
  }
`}return un.getFlatIndexFrom3D=t,un.ENCODE_FLOAT_SNIPPET=`
  const float FLOAT_MAX = 1.70141184e38;
  const float FLOAT_MIN = 1.17549435e-38;

  lowp vec4 encode_float(highp float v) {
    if (isnan(v)) {
      return vec4(255, 255, 255, 255);
    }

    highp float av = abs(v);

    if(av < FLOAT_MIN) {
      return vec4(0.0, 0.0, 0.0, 0.0);
    } else if(v > FLOAT_MAX) {
      return vec4(0.0, 0.0, 128.0, 127.0) / 255.0;
    } else if(v < -FLOAT_MAX) {
      return vec4(0.0, 0.0,  128.0, 255.0) / 255.0;
    }

    highp vec4 c = vec4(0,0,0,0);

    highp float e = floor(log2(av));
    highp float m = exp2(fract(log2(av))) - 1.0;

    c[2] = floor(128.0 * m);
    m -= c[2] / 128.0;
    c[1] = floor(32768.0 * m);
    m -= c[1] / 32768.0;
    c[0] = floor(8388608.0 * m);

    highp float ebias = e + 127.0;
    c[3] = floor(ebias / 2.0);
    ebias -= c[3] * 2.0;
    c[2] += floor(ebias) * 128.0;

    c[3] += 128.0 * step(0.0, -v);

    return c / 255.0;
  }
`,un}var Xc;function gr(){if(Xc)return aa;Xc=1;/**
 * @license
 * Copyright 2017 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(aa,"__esModule",{value:!0});var r=Or(),a=Pe(),n=Zr(),e=rn();function t(z,$,Q,q){var X=[];z.forEach(function(ye){var be=a.sizeFromShape(ye.shapeInfo.logicalShape);ye.shapeInfo.isUniform?X.push("uniform float "+ye.name+(be>1?"["+be+"]":"")+";"):(X.push("uniform sampler2D "+ye.name+";"),X.push("uniform int offset"+ye.name+";"))});var Z=X.join(`
`),ie=z.map(function(ye){return l(ye,$,q)}).join(`
`),ue=$.texShape,pe=n.getGlslDifferences(),G=c(pe),te,le,de=b(pe);$.isPacked?(te=s($.logicalShape,ue),le=u(pe)):(te=f($.logicalShape,ue),le=i(pe)),q&&(de+=y);var ge=[de,G,le,Z,te,ie,Q].join(`
`);return ge}aa.makeShader=t;function o(z){var $=z.shapeInfo.logicalShape;switch($.length){case 0:return U(z);case 1:return se(z);case 2:return V(z);case 3:return A(z);case 4:return k(z);case 5:return B(z);case 6:return I(z);default:throw new Error($.length+"-D input sampling is not yet supported")}}function d(z){var $=z.shapeInfo.logicalShape;switch($.length){case 0:return ee(z);case 1:return oe(z);case 2:return ne(z);case 3:return E(z);default:return D(z)}}function l(z,$,Q){Q===void 0&&(Q=!1);var q="";Q?q+=d(z):q+=o(z);var X=z.shapeInfo.logicalShape,Z=$.logicalShape;return X.length<=Z.length&&(Q?q+=M(z,$):q+=L(z,$)),q}function s(z,$){switch(z.length){case 0:return h();case 1:return _(z,$);case 2:return N(z,$);case 3:return x(z,$);default:return S(z,$)}}function f(z,$){switch(z.length){case 0:return h();case 1:return p(z,$);case 2:return W(z,$);case 3:return w(z,$);case 4:return T(z,$);case 5:return C(z,$);case 6:return R(z,$);default:throw new Error(z.length+"-D output sampling is not yet supported")}}function c(z){return`
    float sampleTexture(sampler2D textureSampler, vec2 uv) {
      return `+z.texture2D+`(textureSampler, uv).r;
    }
  `}function i(z){return`
    void setOutput(float val) {
      `+z.output+` = vec4(val, 0, 0, 0);
    }
  `}function u(z){return`
    void setOutput(vec4 val) {
      `+z.output+` = val;
    }
  `}function b(z){var $=z.version+`
    precision highp float;
    precision highp int;
    precision highp sampler2D;
    `+z.varyingFs+` vec2 resultUV;
    `+z.defineOutput+`
    const vec2 halfCR = vec2(0.5, 0.5);

    struct ivec5
    {
      int x;
      int y;
      int z;
      int w;
      int u;
    };

    struct ivec6
    {
      int x;
      int y;
      int z;
      int w;
      int u;
      int v;
    };

    uniform float NAN;
    `+z.defineSpecialNaN+`
    `+z.defineSpecialInf+`
    `+z.defineRound+`

    int imod(int x, int y) {
      return x - y * (x / y);
    }

    int idiv(int a, int b, float sign) {
      int res = a / b;
      int mod = imod(a, b);
      if (sign < 0. && mod != 0) {
        res -= 1;
      }
      return res;
    }

    //Based on the work of Dave Hoskins
    //https://www.shadertoy.com/view/4djSRW
    #define HASHSCALE1 443.8975
    float random(float seed){
      vec2 p = resultUV * seed;
      vec3 p3  = fract(vec3(p.xyx) * HASHSCALE1);
      p3 += dot(p3, p3.yzx + 19.19);
      return fract((p3.x + p3.y) * p3.z);
    }

    `+v+`
    `+g+`
    `+m+`
  `;return $}var v=`
vec2 uvFromFlat(int texNumR, int texNumC, int index) {
  int texR = index / texNumC;
  int texC = index - texR * texNumC;
  return (vec2(texC, texR) + halfCR) / vec2(texNumC, texNumR);
}
vec2 packedUVfrom1D(int texNumR, int texNumC, int index) {
  int texelIndex = index / 2;
  int texR = texelIndex / texNumC;
  int texC = texelIndex - texR * texNumC;
  return (vec2(texC, texR) + halfCR) / vec2(texNumC, texNumR);
}
`,g=`
vec2 packedUVfrom2D(int texelsInLogicalRow, int texNumR,
  int texNumC, int row, int col) {
  int texelIndex = (row / 2) * texelsInLogicalRow + (col / 2);
  int texR = texelIndex / texNumC;
  int texC = texelIndex - texR * texNumC;
  return (vec2(texC, texR) + halfCR) / vec2(texNumC, texNumR);
}
`,m=`
vec2 packedUVfrom3D(int texNumR, int texNumC,
    int texelsInBatch, int texelsInLogicalRow, int b,
    int row, int col) {
  int index = b * texelsInBatch + (row / 2) * texelsInLogicalRow + (col / 2);
  int texR = index / texNumC;
  int texC = index - texR * texNumC;
  return (vec2(texC, texR) + halfCR) / vec2(texNumC, texNumR);
}
`,y=`
  float getChannel(vec4 frag, vec2 innerDims) {
    vec2 modCoord = mod(innerDims, 2.);
    return modCoord.x == 0. ?
      (modCoord.y == 0. ? frag.r : frag.g) :
      (modCoord.y == 0. ? frag.b : frag.a);
  }
  float getChannel(vec4 frag, int dim) {
    float modCoord = mod(float(dim), 2.);
    return modCoord == 0. ? frag.r : frag.g;
  }
`;function h(){return`
    int getOutputCoords() {
      return 0;
    }
  `}function _(z,$){var Q=[Math.ceil($[0]/2),Math.ceil($[1]/2)];return Q[0]===1?`
      int getOutputCoords() {
        return 2 * int(resultUV.x * `+Q[1]+`.0);
      }
    `:Q[1]===1?`
      int getOutputCoords() {
        return 2 * int(resultUV.y * `+Q[0]+`.0);
      }
    `:`
    int getOutputCoords() {
      ivec2 resTexRC = ivec2(resultUV.yx *
                             vec2(`+Q[0]+", "+Q[1]+`));
      return 2 * (resTexRC.x * `+Q[1]+` + resTexRC.y);
    }
  `}function p(z,$){return $[0]===1?`
      int getOutputCoords() {
        return int(resultUV.x * `+$[1]+`.0);
      }
    `:$[1]===1?`
      int getOutputCoords() {
        return int(resultUV.y * `+$[0]+`.0);
      }
    `:`
    int getOutputCoords() {
      ivec2 resTexRC = ivec2(resultUV.yx *
                             vec2(`+$[0]+", "+$[1]+`));
      return resTexRC.x * `+$[1]+` + resTexRC.y;
    }
  `}function x(z,$){var Q=[Math.ceil($[0]/2),Math.ceil($[1]/2)],q=Math.ceil(z[2]/2),X=q*Math.ceil(z[1]/2);return`
    ivec3 getOutputCoords() {
      ivec2 resTexRC = ivec2(resultUV.yx *
                             vec2(`+Q[0]+", "+Q[1]+`));
      int index = resTexRC.x * `+Q[1]+` + resTexRC.y;

      int b = index / `+X+`;
      index -= b * `+X+`;

      int r = 2 * (index / `+q+`);
      int c = imod(index, `+q+`) * 2;

      return ivec3(b, r, c);
    }
  `}function w(z,$){var Q=e.getLogicalCoordinatesFromFlatIndex(["r","c","d"],z);return`
    ivec3 getOutputCoords() {
      ivec2 resTexRC = ivec2(resultUV.yx *
                             vec2(`+$[0]+", "+$[1]+`));
      int index = resTexRC.x * `+$[1]+` + resTexRC.y;
      `+Q+`
      return ivec3(r, c, d);
    }
  `}function S(z,$){for(var Q=[Math.ceil($[0]/2),Math.ceil($[1]/2)],q=Math.ceil(z[z.length-1]/2),X=q*Math.ceil(z[z.length-2]/2),Z=X,ie="",ue="b, r, c",pe=2;pe<z.length-1;pe++)Z*=z[z.length-pe-1],ie=`
      int b`+pe+" = index / "+Z+`;
      index -= b`+pe+" * "+Z+`;
    `+ie,ue="b"+pe+", "+ue;return`
    ivec`+z.length+` getOutputCoords() {
      ivec2 resTexRC = ivec2(resultUV.yx *
                             vec2(`+Q[0]+", "+Q[1]+`));
      int index = resTexRC.x * `+Q[1]+` + resTexRC.y;

      `+ie+`

      int b = index / `+X+`;
      index -= b * `+X+`;

      int r = 2 * (index / `+q+`);
      int c = imod(index, `+q+`) * 2;

      return ivec`+z.length+"("+ue+`);
    }
  `}function T(z,$){var Q=e.getLogicalCoordinatesFromFlatIndex(["r","c","d","d2"],z);return`
    ivec4 getOutputCoords() {
      ivec2 resTexRC = ivec2(resultUV.yx *
        vec2(`+$[0]+", "+$[1]+`));
      int index = resTexRC.x * `+$[1]+` + resTexRC.y;
      `+Q+`
      return ivec4(r, c, d, d2);
    }
  `}function C(z,$){var Q=e.getLogicalCoordinatesFromFlatIndex(["r","c","d","d2","d3"],z);return`
    ivec5 getOutputCoords() {
      ivec2 resTexRC = ivec2(resultUV.yx * vec2(`+$[0]+`,
                             `+$[1]+`));

      int index = resTexRC.x * `+$[1]+` + resTexRC.y;

      `+Q+`

      ivec5 outShape = ivec5(r, c, d, d2, d3);
      return outShape;
    }
  `}function R(z,$){var Q=e.getLogicalCoordinatesFromFlatIndex(["r","c","d","d2","d3","d4"],z);return`
    ivec6 getOutputCoords() {
      ivec2 resTexRC = ivec2(resultUV.yx *
        vec2(`+$[0]+", "+$[1]+`));
      int index = resTexRC.x * `+$[1]+` + resTexRC.y;

      `+Q+`

      ivec6 result = ivec6(r, c, d, d2, d3, d4);
      return result;
    }
  `}function N(z,$){var Q=[Math.ceil($[0]/2),Math.ceil($[1]/2)];if(a.arraysEqual(z,$))return`
      ivec2 getOutputCoords() {
        return 2 * ivec2(resultUV.yx * vec2(`+Q[0]+", "+Q[1]+`));
      }
    `;var q=Math.ceil(z[1]/2);return`
    ivec2 getOutputCoords() {
      ivec2 resTexRC = ivec2(resultUV.yx *
                             vec2(`+Q[0]+", "+Q[1]+`));

      int index = resTexRC.x * `+Q[1]+` + resTexRC.y;
      int r = 2 * (index / `+q+`);
      int c = imod(index, `+q+`) * 2;

      return ivec2(r, c);
    }
  `}function W(z,$){return a.arraysEqual(z,$)?`
      ivec2 getOutputCoords() {
        return ivec2(resultUV.yx * vec2(`+$[0]+", "+$[1]+`));
      }
    `:z[1]===1?`
      ivec2 getOutputCoords() {
        ivec2 resTexRC = ivec2(resultUV.yx *
                               vec2(`+$[0]+", "+$[1]+`));
        int index = resTexRC.x * `+$[1]+` + resTexRC.y;
        return ivec2(index, 0);
      }
    `:z[0]===1?`
      ivec2 getOutputCoords() {
        ivec2 resTexRC = ivec2(resultUV.yx *
                               vec2(`+$[0]+", "+$[1]+`));
        int index = resTexRC.x * `+$[1]+` + resTexRC.y;
        return ivec2(0, index);
      }
    `:`
    ivec2 getOutputCoords() {
      ivec2 resTexRC = ivec2(resultUV.yx *
                             vec2(`+$[0]+", "+$[1]+`));
      int index = resTexRC.x * `+$[1]+` + resTexRC.y;
      int r = index / `+z[1]+`;
      int c = index - r * `+z[1]+`;
      return ivec2(r, c);
    }
  `}function j(z){return"offset"+z}function ee(z){var $=z.name,Q="get"+$.charAt(0).toUpperCase()+$.slice(1),q=n.getGlslDifferences();return`
    vec4 `+Q+`() {
      return `+q.texture2D+"("+$+`, halfCR);
    }
  `}function U(z){var $=z.name,Q="get"+$.charAt(0).toUpperCase()+$.slice(1);if(z.shapeInfo.isUniform)return"float "+Q+"() {return "+$+";}";var q=z.shapeInfo.texShape,X=q[0],Z=q[1];if(X===1&&Z===1)return`
      float `+Q+`() {
        return sampleTexture(`+$+`, halfCR);
      }
    `;var ie=z.shapeInfo.texShape,ue=ie[0],pe=ie[1],G=j($);return`
    float `+Q+`() {
      vec2 uv = uvFromFlat(`+ue+", "+pe+", "+G+`);
      return sampleTexture(`+$+`, uv);
    }
  `}function oe(z){var $=z.name,Q="get"+$.charAt(0).toUpperCase()+$.slice(1),q=z.shapeInfo.texShape,X=[Math.ceil(q[0]/2),Math.ceil(q[1]/2)],Z=n.getGlslDifferences();return`
    vec4 `+Q+`(int index) {
      vec2 uv = packedUVfrom1D(
        `+X[0]+", "+X[1]+`, index);
      return `+Z.texture2D+"("+$+`, uv);
    }
  `}function se(z){var $=z.name,Q="get"+$.charAt(0).toUpperCase()+$.slice(1);if(z.shapeInfo.isUniform)return`
      float `+Q+`(int index) {
        `+O(z)+`
      }
    `;var q=z.shapeInfo.texShape,X=q[0],Z=q[1];if(Z===1&&X===1)return`
      float `+Q+`(int index) {
        return sampleTexture(`+$+`, halfCR);
      }
    `;var ie=j($);return Z===1?`
      float `+Q+`(int index) {
        vec2 uv = vec2(0.5, (float(index + `+ie+") + 0.5) / "+X+`.0);
        return sampleTexture(`+$+`, uv);
      }
    `:X===1?`
      float `+Q+`(int index) {
        vec2 uv = vec2((float(index + `+ie+") + 0.5) / "+Z+`.0, 0.5);
        return sampleTexture(`+$+`, uv);
      }
    `:`
    float `+Q+`(int index) {
      vec2 uv = uvFromFlat(`+X+", "+Z+", index + "+ie+`);
      return sampleTexture(`+$+`, uv);
    }
  `}function ne(z){var $=z.shapeInfo.logicalShape,Q=z.name,q="get"+Q.charAt(0).toUpperCase()+Q.slice(1),X=z.shapeInfo.texShape,Z=X[0],ie=X[1],ue=n.getGlslDifferences();if(X!=null&&a.arraysEqual($,X))return`
      vec4 `+q+`(int row, int col) {
        vec2 uv = (vec2(col, row) + halfCR) / vec2(`+ie+".0, "+Z+`.0);

        return `+ue.texture2D+"("+Q+`, uv);
      }
    `;var pe=[Math.ceil(X[0]/2),Math.ceil(X[1]/2)],G=Math.ceil($[1]/2);return`
    vec4 `+q+`(int row, int col) {
      vec2 uv = packedUVfrom2D(`+G+", "+pe[0]+", "+pe[1]+`, row, col);
      return `+ue.texture2D+"("+Q+`, uv);
    }
  `}function V(z){var $=z.shapeInfo.logicalShape,Q=z.name,q="get"+Q.charAt(0).toUpperCase()+Q.slice(1),X=z.shapeInfo.texShape;if(X!=null&&a.arraysEqual($,X)){var Z=X[0],ie=X[1];return`
    float `+q+`(int row, int col) {
      vec2 uv = (vec2(col, row) + halfCR) / vec2(`+ie+".0, "+Z+`.0);
      return sampleTexture(`+Q+`, uv);
    }
  `}var ue=a.squeezeShape($),pe=ue.newShape,G=ue.keptDims,te=pe;if(te.length<$.length){var le=Y(z,te),de=["row","col"];return`
      `+o(le)+`
      float `+q+`(int row, int col) {
        return `+q+"("+ae(de,G)+`);
      }
    `}if(z.shapeInfo.isUniform)return`
      float `+q+`(int row, int col) {
        int index = round(dot(vec2(row, col), vec2(`+$[1]+`, 1)));
        `+O(z)+`
      }
    `;var ge=X[0],ye=X[1],be=j(Q);return ye===1?`
    float `+q+`(int row, int col) {
      float index = dot(vec3(row, col, `+be+"), vec3("+$[1]+`, 1, 1));
      vec2 uv = vec2(0.5, (index + 0.5) / `+ge+`.0);
      return sampleTexture(`+Q+`, uv);
    }
  `:ge===1?`
    float `+q+`(int row, int col) {
      float index = dot(vec3(row, col, `+be+"), vec3("+$[1]+`, 1, 1));
      vec2 uv = vec2((index + 0.5) / `+ye+`.0, 0.5);
      return sampleTexture(`+Q+`, uv);
    }
  `:`
  float `+q+`(int row, int col) {
    // Explicitly use integer operations as dot() only works on floats.
    int index = row * `+$[1]+" + col + "+be+`;
    vec2 uv = uvFromFlat(`+ge+", "+ye+`, index);
    return sampleTexture(`+Q+`, uv);
  }
`}function E(z){var $=z.shapeInfo.logicalShape,Q=z.name,q="get"+Q.charAt(0).toUpperCase()+Q.slice(1),X=z.shapeInfo.texShape,Z=[Math.ceil(X[0]/2),Math.ceil(X[1]/2)];if($[0]===1){var ie=$.slice(1),ue=[1,2],pe=Y(z,ie),G=["b","row","col"];return`
        `+d(pe)+`
        vec4 `+q+`(int b, int row, int col) {
          return `+q+"("+ae(G,ue)+`);
        }
      `}var te=Z[0],le=Z[1],de=Math.ceil($[2]/2),ge=de*Math.ceil($[1]/2),ye=n.getGlslDifferences();return`
    vec4 `+q+`(int b, int row, int col) {
      vec2 uv = packedUVfrom3D(
        `+te+", "+le+", "+ge+", "+de+`, b, row, col);
      return `+ye.texture2D+"("+Q+`, uv);
    }
  `}function A(z){var $=z.shapeInfo.logicalShape,Q=z.name,q="get"+Q.charAt(0).toUpperCase()+Q.slice(1),X=$[1]*$[2],Z=$[2],ie=a.squeezeShape($),ue=ie.newShape,pe=ie.keptDims,G=ue;if(G.length<$.length){var te=Y(z,G),le=["row","col","depth"];return`
        `+o(te)+`
        float `+q+`(int row, int col, int depth) {
          return `+q+"("+ae(le,pe)+`);
        }
      `}if(z.shapeInfo.isUniform)return`
      float `+q+`(int row, int col, int depth) {
        int index = round(dot(vec3(row, col, depth),
                          vec3(`+X+", "+Z+`, 1)));
        `+O(z)+`
      }
    `;var de=z.shapeInfo.texShape,ge=de[0],ye=de[1],be=z.shapeInfo.flatOffset;if(ye===X&&be==null)return`
        float `+q+`(int row, int col, int depth) {
          float texR = float(row);
          float texC = dot(vec2(col, depth), vec2(`+Z+`, 1));
          vec2 uv = (vec2(texC, texR) + halfCR) /
                     vec2(`+ye+".0, "+ge+`.0);
          return sampleTexture(`+Q+`, uv);
        }
      `;if(ye===Z&&be==null)return`
    float `+q+`(int row, int col, int depth) {
      float texR = dot(vec2(row, col), vec2(`+$[1]+`, 1));
      float texC = float(depth);
      vec2 uv = (vec2(texC, texR) + halfCR) / vec2(`+ye+".0, "+ge+`.0);
      return sampleTexture(`+Q+`, uv);
    }
  `;var we=j(Q);return`
      float `+q+`(int row, int col, int depth) {
        // Explicitly use integer operations as dot() only works on floats.
        int index = row * `+X+" + col * "+Z+" + depth + "+we+`;
        vec2 uv = uvFromFlat(`+ge+", "+ye+`, index);
        return sampleTexture(`+Q+`, uv);
      }
  `}function D(z){for(var $=z.shapeInfo.logicalShape,Q=$.length,q=z.name,X="get"+q.charAt(0).toUpperCase()+q.slice(1),Z=z.shapeInfo.texShape,ie=[Math.ceil(Z[0]/2),Math.ceil(Z[1]/2)],ue=ie[0],pe=ie[1],G=Math.ceil($[Q-1]/2),te=G*Math.ceil($[Q-2]/2),le="int b, int row, int col",de="b * "+te+" + (row / 2) * "+G+" + (col / 2)",ge=2;ge<Q-1;ge++)le="int b"+ge+", "+le,te*=$[Q-ge-1],de="b"+ge+" * "+te+" + "+de;var ye=n.getGlslDifferences();return`
    vec4 `+X+"("+le+`) {
      int index = `+de+`;
      int texR = index / `+pe+`;
      int texC = index - texR * `+pe+`;
      vec2 uv = (vec2(texC, texR) + halfCR) / vec2(`+pe+", "+ue+`);
      return `+ye.texture2D+"("+q+`, uv);
    }
  `}function k(z){var $=z.shapeInfo.logicalShape,Q=z.name,q="get"+Q.charAt(0).toUpperCase()+Q.slice(1),X=$[3],Z=$[2]*X,ie=$[1]*Z,ue=a.squeezeShape($),pe=ue.newShape,G=ue.keptDims;if(pe.length<$.length){var te=Y(z,pe),le=["row","col","depth","depth2"];return`
      `+o(te)+`
      float `+q+`(int row, int col, int depth, int depth2) {
        return `+q+"("+ae(le,G)+`);
      }
    `}if(z.shapeInfo.isUniform)return`
      float `+q+`(int row, int col, int depth, int depth2) {
        int index = round(dot(vec4(row, col, depth, depth2),
                          vec4(`+ie+", "+Z+", "+X+`, 1)));
        `+O(z)+`
      }
    `;var de=z.shapeInfo.flatOffset,ge=z.shapeInfo.texShape,ye=ge[0],be=ge[1];if(be===ie&&de==null)return`
      float `+q+`(int row, int col, int depth, int depth2) {
        float texR = float(row);
        float texC =
            dot(vec3(col, depth, depth2),
                vec3(`+Z+", "+X+`, 1));
        vec2 uv = (vec2(texC, texR) + halfCR) /
                   vec2(`+be+".0, "+ye+`.0);
        return sampleTexture(`+Q+`, uv);
      }
    `;if(be===X&&de==null)return`
      float `+q+`(int row, int col, int depth, int depth2) {
        float texR = dot(vec3(row, col, depth),
                         vec3(`+$[1]*$[2]+", "+$[2]+`, 1));
        float texC = float(depth2);
        vec2 uv = (vec2(texC, texR) + halfCR) /
                  vec2(`+be+".0, "+ye+`.0);
        return sampleTexture(`+Q+`, uv);
      }
    `;var we=j(Q);return`
    float `+q+`(int row, int col, int depth, int depth2) {
      // Explicitly use integer operations as dot() only works on floats.
      int index = row * `+ie+" + col * "+Z+` +
          depth * `+X+` + depth2;
      vec2 uv = uvFromFlat(`+ye+", "+be+", index + "+we+`);
      return sampleTexture(`+Q+`, uv);
    }
  `}function B(z){var $=z.shapeInfo.logicalShape,Q=z.name,q="get"+Q.charAt(0).toUpperCase()+Q.slice(1),X=$[4],Z=$[3]*X,ie=$[2]*Z,ue=$[1]*ie,pe=a.squeezeShape($),G=pe.newShape,te=pe.keptDims;if(G.length<$.length){var le=Y(z,G),de=["row","col","depth","depth2","depth3"];return`
      `+o(le)+`
      float `+q+`(int row, int col, int depth, int depth2, int depth3) {
        return `+q+"("+ae(de,te)+`);
      }
    `}if(z.shapeInfo.isUniform)return`
      float `+q+`(int row, int col, int depth, int depth2, int depth3) {
        float index = dot(
          vec4(row, col, depth, depth2),
          vec4(`+ue+", "+ie+", "+Z+", "+X+`)) +
          depth3;
        `+O(z)+`
      }
    `;var ge=z.shapeInfo.flatOffset,ye=z.shapeInfo.texShape,be=ye[0],we=ye[1];if(we===ue&&ge==null)return`
      float `+q+`(int row, int col, int depth, int depth2, int depth3) {
        int texR = row;
        float texC = dot(vec4(col, depth, depth2, depth3),
                         vec4(`+ie+", "+Z+", "+X+`, 1));
        vec2 uv = (vec2(texC, texR) + halfCR) /
                   vec2(`+we+".0, "+be+`.0);
        return sampleTexture(`+Q+`, uv);
      }
    `;if(we===X&&ge==null)return`
      float `+q+`(int row, int col, int depth, int depth2, int depth3) {
        float texR = dot(
          vec4(row, col, depth, depth2),
          vec4(`+$[1]*$[2]*$[3]+`,
               `+$[2]*$[3]+", "+$[3]+`, 1));
        int texC = depth3;
        vec2 uv = (vec2(texC, texR) + halfCR) /
                  vec2(`+we+".0, "+be+`.0);
        return sampleTexture(`+Q+`, uv);
      }
    `;var Ee=j(Q);return`
    float `+q+`(int row, int col, int depth, int depth2, int depth3) {
      // Explicitly use integer operations as dot() only works on floats.
      int index = row * `+ue+" + col * "+ie+" + depth * "+Z+` +
          depth2 * `+X+" + depth3 + "+Ee+`;
      vec2 uv = uvFromFlat(`+be+", "+we+`, index);
      return sampleTexture(`+Q+`, uv);
    }
  `}function I(z){var $=z.shapeInfo.logicalShape,Q=z.name,q="get"+Q.charAt(0).toUpperCase()+Q.slice(1),X=a.squeezeShape($),Z=X.newShape,ie=X.keptDims;if(Z.length<$.length){var ue=Y(z,Z),pe=["row","col","depth","depth2","depth3","depth4"];return`
      `+o(ue)+`
      float `+q+`(int row, int col, int depth,
                    int depth2, int depth3, int depth4) {
        return `+q+"("+ae(pe,ie)+`);
      }
    `}var G=$[5],te=$[4]*G,le=$[3]*te,de=$[2]*le,ge=$[1]*de;if(z.shapeInfo.isUniform)return`
      float `+q+`(int row, int col, int depth,
                  int depth2, int depth3, int depth4) {
        int index = round(dot(
          vec4(row, col, depth, depth2),
          vec4(`+ge+", "+de+", "+le+", "+te+`)) +
          dot(
            vec2(depth3, depth4),
            vec2(`+G+`, 1)));
        `+O(z)+`
      }
    `;var ye=z.shapeInfo.flatOffset,be=z.shapeInfo.texShape,we=be[0],Ee=be[1];if(Ee===ge&&ye==null)return`
      float `+q+`(int row, int col, int depth,
                    int depth2, int depth3, int depth4) {
        int texR = row;
        float texC = dot(vec4(col, depth, depth2, depth3),
          vec4(`+de+", "+le+", "+te+", "+G+`)) +
               float(depth4);
        vec2 uv = (vec2(texC, texR) + halfCR) /
                   vec2(`+Ee+".0, "+we+`.0);
        return sampleTexture(`+Q+`, uv);
      }
    `;if(Ee===G&&ye==null)return`
      float `+q+`(int row, int col, int depth,
                    int depth2, int depth3, int depth4) {
        float texR = dot(vec4(row, col, depth, depth2),
          vec4(`+$[1]*$[2]*$[3]*$[4]+`,
               `+$[2]*$[3]*$[4]+`,
               `+$[3]*$[4]+`,
               `+$[4]+`)) + float(depth3);
        int texC = depth4;
        vec2 uv = (vec2(texC, texR) + halfCR) /
                  vec2(`+Ee+".0, "+we+`.0);
        return sampleTexture(`+Q+`, uv);
      }
    `;var De=j(Q);return`
    float `+q+`(int row, int col, int depth,
                  int depth2, int depth3, int depth4) {
      // Explicitly use integer operations as dot() only works on floats.
      int index = row * `+ge+" + col * "+de+" + depth * "+le+` +
          depth2 * `+te+" + depth3 * "+G+" + depth4 + "+De+`;
      vec2 uv = uvFromFlat(`+we+", "+Ee+`, index);
      return sampleTexture(`+Q+`, uv);
    }
  `}function O(z){var $=z.name,Q=a.sizeFromShape(z.shapeInfo.logicalShape);return Q<2?"return "+$+";":`
    for (int i = 0; i < `+Q+`; i++) {
      if (i == index) {
        return `+$+`[i];
      }
    }
  `}function M(z,$){var Q=z.name,q=Q.charAt(0).toUpperCase()+Q.slice(1),X="get"+q+"AtOutCoords",Z=z.shapeInfo.logicalShape.length,ie=$.logicalShape.length,ue=r.getBroadcastDims(z.shapeInfo.logicalShape,$.logicalShape),pe=K(ie),G=ie-Z,te,le=["x","y","z","w","u","v"];Z===0?te="":ie<2&&ue.length>=1?te="coords = 0;":te=ue.map(function(xe){return"coords."+le[xe+G]+" = 0;"}).join(`
`);var de="";ie<2&&Z>0?de="coords":de=z.shapeInfo.logicalShape.map(function(xe,Ce){return"coords."+le[Ce+G]}).join(", ");var ge="return outputValue;",ye=a.sizeFromShape(z.shapeInfo.logicalShape),be=ye===1,we=a.sizeFromShape($.logicalShape),Ee=we===1;if(Z===1&&!be&&!Ee)ge=`
      return vec4(outputValue.xy, outputValue.xy);
    `;else if(be&&!Ee)ie===1?ge=`
        return vec4(outputValue.x, outputValue.x, 0., 0.);
      `:ge=`
        return vec4(outputValue.x);
      `;else if(ue.length){var De=Z-2,Te=Z-1;ue.indexOf(De)>-1&&ue.indexOf(Te)>-1?ge="return vec4(outputValue.x);":ue.indexOf(De)>-1?ge="return vec4(outputValue.x, outputValue.y, outputValue.x, outputValue.y);":ue.indexOf(Te)>-1&&(ge="return vec4(outputValue.xx, outputValue.zz);")}return`
    vec4 `+X+`() {
      `+pe+` coords = getOutputCoords();
      `+te+`
      vec4 outputValue = get`+q+"("+de+`);
      `+ge+`
    }
  `}function L(z,$){var Q=z.name,q=Q.charAt(0).toUpperCase()+Q.slice(1),X="get"+q+"AtOutCoords",Z=$.texShape,ie=z.shapeInfo.texShape,ue=z.shapeInfo.logicalShape.length,pe=$.logicalShape.length;if(!z.shapeInfo.isUniform&&ue===pe&&z.shapeInfo.flatOffset==null&&a.arraysEqual(ie,Z))return`
      float `+X+`() {
        return sampleTexture(`+Q+`, resultUV);
      }
    `;var G=K(pe),te=r.getBroadcastDims(z.shapeInfo.logicalShape,$.logicalShape),le=pe-ue,de,ge=["x","y","z","w","u","v"];ue===0?de="":pe<2&&te.length>=1?de="coords = 0;":de=te.map(function(be){return"coords."+ge[be+le]+" = 0;"}).join(`
`);var ye="";return pe<2&&ue>0?ye="coords":ye=z.shapeInfo.logicalShape.map(function(be,we){return"coords."+ge[we+le]}).join(", "),`
    float `+X+`() {
      `+G+` coords = getOutputCoords();
      `+de+`
      return get`+q+"("+ye+`);
    }
  `}function K(z){if(z<=1)return"int";if(z===2)return"ivec2";if(z===3)return"ivec3";if(z===4)return"ivec4";if(z===5)return"ivec5";if(z===6)return"ivec6";throw Error("GPU for rank "+z+" is not yet supported")}aa.getCoordsDataType=K;function Y(z,$){var Q=JSON.parse(JSON.stringify(z));return Q.shapeInfo.logicalShape=$,Q}function ae(z,$){return $.map(function(Q){return z[Q]}).join(", ")}return aa}var Yc;function ap(){if(Yc)return Ga;Yc=1;/**
 * @license
 * Copyright 2019 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(Ga,"__esModule",{value:!0});var r=Pe(),a=Mt(),n=gr(),e=(function(){function t(o,d,l,s){this.variableNames=["A"],this.packedInputs=!0,this.packedOutput=!0,r.assert(o.length>2,function(){return"Packed arg"+(l.charAt(0).toUpperCase()+l.slice(1))+" supports only inputs with rank above 2."});var f=o[o.length-1],c=Math.ceil(f/d);this.outputShape=o.slice(0,-1),c>1&&this.outputShape.push(c),s||this.variableNames.push("bestIndicesA");var i=this.outputShape,u=i.length,b=n.getCoordsDataType(u),v=a.getChannels("coords",u),g,m;if(c===1){m=u+1;var y=n.getCoordsDataType(m);g=`
        `+y+" sourceLocR = "+y+"("+v.join()+`, 0);
        ++`+v[u-1]+`;
        `+y+" sourceLocG = "+y+"("+v.join()+`, 0);
        ++`+v[u-2]+`;
        `+y+" sourceLocA = "+y+"("+v.join()+`, 0);
        --`+v[u-1]+`;
        `+y+" sourceLocB = "+y+"("+v.join()+`, 0);
        --`+v[u-2]+";"}else m=u,g=`
        `+b+` sourceLocR = coords;
        ++`+v[u-1]+`;
        `+b+` sourceLocG = coords;
        ++`+v[u-2]+`;
        `+b+` sourceLocA = coords;
        --`+v[u-1]+`;
        `+b+` sourceLocB = coords;
        --`+v[u-2]+";";var h=["x","y","z","w","u","v"].slice(0,m),_="."+h[m-1],p=h.map(function(j){return"int "+j}),x=a.getChannels("sourceLocR",m-1).concat("inIdx.r"),w=a.getChannels("sourceLocG",m-1).concat("inIdx.g"),S=a.getChannels("sourceLocB",m-1).concat("inIdx.b"),T=a.getChannels("sourceLocA",m-1).concat("inIdx.a"),C=l==="max"?"greaterThan":"lessThan",R=s?"":`
          inIdx = round(vec4(getBestIndicesAChannel(`+x.join()+`),
                             getBestIndicesAChannel(`+w.join()+`),
                             getBestIndicesAChannel(`+S.join()+`),
                             getBestIndicesAChannel(`+T.join()+")));",N=`vec4(
            getAChannel(`+x.join()+`),
            hasNextCol ? getAChannel(`+w.join()+`) : 0.,
            hasNextRow ? getAChannel(`+S.join()+`) : 0.,
            hasNextRow && hasNextCol ? getAChannel(`+T.join()+") : 0.)",W=s?"":`
      float getBestIndicesAChannel(`+p.join()+`) {
        return getChannel(getBestIndicesA(`+h.join()+`),
                                          vec2(`+h.slice(-2).join()+`));
      }`;this.userCode=`
      float getAChannel(`+p.join()+`) {
        return getChannel(getA(`+h.join()+`),
                               vec2(`+h.slice(-2).join()+`));
      }
      `+W+`
      void main() {
        `+b+` coords = getOutputCoords();
        bool hasNextCol = `+v[u-1]+" < "+(i[u-1]-1)+`;
        bool hasNextRow = `+v[u-2]+" < "+(i[u-2]-1)+`;
        `+g+`
        ivec4 srcIdx = ivec4(sourceLocR`+_+", sourceLocG"+_+`,
          sourceLocB`+_+", sourceLocA"+_+") * "+d+`;
        ivec4 inIdx = srcIdx;
        vec4 bestIndex = vec4(inIdx);
        vec4 bestValue = `+N+`;

        for (int i = 0; i < `+d+`; i++) {
          inIdx = srcIdx;
          `+R+`
          vec4 candidate = `+N+`;
          bvec4 nan = isnan(candidate);
          bvec4 replace = bvec4(
            vec4(`+C+`(candidate, bestValue)) * (vec4(1.0) - vec4(nan)));

          bestValue = vec4(replace.x  ? candidate.x : bestValue.x,
                           replace.y  ? candidate.y : bestValue.y,
                           replace.z  ? candidate.z : bestValue.z,
                           replace.w  ? candidate.w : bestValue.w);
          bestIndex = mix(bestIndex, vec4(inIdx), vec4(replace));
          srcIdx++;
        }
        setOutput(bestIndex);
      }
    `}return t})();return Ga.ArgMinMaxPackedProgram=e,Ga}var oa={},Qc;function op(){if(Qc)return oa;Qc=1;/**
 * @license
 * Copyright 2017 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(oa,"__esModule",{value:!0});var r=(function(){function n(e){this.variableNames=["dy"],this.outputShape=e.inShape;var t=e.filterHeight,o=e.filterWidth,d=e.strideHeight,l=e.strideWidth,s=e.dilationHeight,f=e.dilationWidth,c=e.effectiveFilterHeight,i=e.effectiveFilterWidth,u=c-1-e.padInfo.top,b=i-1-e.padInfo.left,v=1/(t*o);this.userCode=`
      const ivec2 pads = ivec2(`+u+", "+b+`);
      const float avgMultiplier = float(`+v+`);

      void main() {
        ivec4 coords = getOutputCoords();
        int b = coords[0];
        int d = coords[3];

        ivec2 dyRCCorner = coords.yz - pads;
        int dyRCorner = dyRCCorner.x;
        int dyCCorner = dyRCCorner.y;

        // Convolve dy(?, ?, d) with pos mask(:, :, d) to get dx(xR, xC, d).
        // ? = to be determined. : = across all values in that axis.
        float dotProd = 0.0;
        for (int wR = 0; wR < `+c+`;
            wR += `+s+`) {
          float dyR = float(dyRCorner + wR) / `+d+`.0;

          if (dyR < 0.0 || dyR >= `+e.outHeight+`.0 || fract(dyR) > 0.0) {
            continue;
          }
          int idyR = int(dyR);

          for (int wC = 0; wC < `+i+`;
            wC+= `+f+`) {
            float dyC = float(dyCCorner + wC) / `+l+`.0;

            if (dyC < 0.0 || dyC >= `+e.outWidth+`.0 ||
                fract(dyC) > 0.0) {
              continue;
            }
            int idyC = int(dyC);

            float dyValue = getDy(b, idyR, idyC, d);

            dotProd += dyValue * avgMultiplier;
          }
        }
        setOutput(dotProd);
      }
    `}return n})();oa.AvgPool2DBackpropProgram=r;var a=(function(){function n(e){this.variableNames=["dy"],this.outputShape=e.inShape;var t=e.filterDepth,o=e.filterHeight,d=e.filterWidth,l=e.strideDepth,s=e.strideHeight,f=e.strideWidth,c=e.dilationDepth,i=e.dilationHeight,u=e.dilationWidth,b=e.effectiveFilterDepth,v=e.effectiveFilterHeight,g=e.effectiveFilterWidth,m=b-1-e.padInfo.front,y=v-1-e.padInfo.top,h=g-1-e.padInfo.left,_=1/(t*o*d);this.userCode=`
      const ivec3 pads = ivec3(`+m+", "+y+", "+h+`);
      const float avgMultiplier = float(`+_+`);

      void main() {
        ivec5 coords = getOutputCoords();
        int batch = coords.x;
        int ch = coords.u;

        ivec3 dyCorner = ivec3(coords.y, coords.z, coords.w) - pads;
        int dyDCorner = dyCorner.x;
        int dyRCorner = dyCorner.y;
        int dyCCorner = dyCorner.z;

        // Convolve dy(?, ?, ?, d) with pos mask(:, :, :, ch) to get
        // dx(xD, xR, xC, ch).
        // ? = to be determined. : = across all values in that axis.
        float dotProd = 0.0;

        for (int wD = 0; wD < `+b+`;
            wD += `+c+`) {
          float dyD = float(dyDCorner + wD) / `+l+`.0;

          if (dyD < 0.0 || dyD >= `+e.outDepth+`.0 || fract(dyD) > 0.0) {
            continue;
          }
          int idyD = int(dyD);

          for (int wR = 0; wR < `+v+`;
              wR += `+i+`) {
            float dyR = float(dyRCorner + wR) / `+s+`.0;

            if (dyR < 0.0 || dyR >= `+e.outHeight+`.0 ||
                fract(dyR) > 0.0) {
              continue;
            }
            int idyR = int(dyR);

            for (int wC = 0; wC < `+g+`;
                wC += `+u+`) {
              float dyC = float(dyCCorner + wC) / `+f+`.0;

              if (dyC < 0.0 || dyC >= `+e.outWidth+`.0 ||
                  fract(dyC) > 0.0) {
                continue;
              }
              int idyC = int(dyC);

              float dyValue = getDy(batch, idyD, idyR, idyC, ch);

              dotProd += dyValue * avgMultiplier;
            }
          }
        }
        setOutput(dotProd);
      }
    `}return n})();return oa.AvgPool3DBackpropProgram=a,oa}var za={},Jc;function ip(){if(Jc)return za;Jc=1;/**
 * @license
 * Copyright 2017 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(za,"__esModule",{value:!0});var r=Or(),a=(function(){function n(e,t,o,d,l,s){this.outputShape=[],this.variableNames=["x","mean","variance"],r.assertAndGetBroadcastShape(e,t),r.assertAndGetBroadcastShape(e,o);var f="0.0";d!=null&&(r.assertAndGetBroadcastShape(e,d),this.variableNames.push("offset"),f="getOffsetAtOutCoords()");var c="1.0";l!=null&&(r.assertAndGetBroadcastShape(e,l),this.variableNames.push("scale"),c="getScaleAtOutCoords()"),this.outputShape=e,this.userCode=`
      void main() {
        float x = getXAtOutCoords();
        float mean = getMeanAtOutCoords();
        float variance = getVarianceAtOutCoords();
        float offset = `+f+`;
        float scale = `+c+`;
        float inv = scale * inversesqrt(variance + float(`+s+`));
        setOutput(dot(vec3(x, -mean, offset), vec3(inv, inv, 1)));
      }
    `}return n})();return za.BatchNormProgram=a,za}var Ua={},Zc;function sp(){if(Zc)return Ua;Zc=1;/**
 * @license
 * Copyright 2018 Google LLC. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(Ua,"__esModule",{value:!0});var r=Or(),a=(function(){function n(e,t,o,d,l,s){this.packedInputs=!0,this.packedOutput=!0,this.variableNames=["x","mean","variance"],r.assertAndGetBroadcastShape(e,t),r.assertAndGetBroadcastShape(e,o);var f="vec4(0.0)";d!=null&&(r.assertAndGetBroadcastShape(e,d),this.variableNames.push("offset"),f="getOffsetAtOutCoords()");var c="vec4(1.0)";l!=null&&(r.assertAndGetBroadcastShape(e,l),this.variableNames.push("scale"),c="getScaleAtOutCoords()"),this.outputShape=e,this.userCode=`
      void main() {
        vec4 offset = `+f+`;
        vec4 scale = `+c+`;

        vec4 x = getXAtOutCoords();
        vec4 mean = getMeanAtOutCoords();
        vec4 variance = getVarianceAtOutCoords();

        vec4 inv = scale * inversesqrt(variance + vec4(`+s+`));

        setOutput((x - mean) * inv + offset);
      }
    `}return n})();return Ua.BatchNormPackedProgram=a,Ua}var ia={},el;function rl(){if(el)return ia;el=1;/**
 * @license
 * Copyright 2018 Google LLC. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(ia,"__esModule",{value:!0});var r=Or();ia.COMPLEX_MULTIPLY={REAL:"return areal * breal - aimag * bimag;",IMAG:"return areal * bimag + aimag * breal;"};var a=(function(){function n(e,t,o){this.variableNames=["AReal","AImag","BReal","BImag"],this.outputShape=r.assertAndGetBroadcastShape(t,o),this.userCode=`
      float binaryOpComplex(
          float areal, float aimag, float breal, float bimag) {
        `+e+`
      }

      void main() {
        float areal = getARealAtOutCoords();
        float aimag = getAImagAtOutCoords();
        float breal = getBRealAtOutCoords();
        float bimag = getBImagAtOutCoords();
        setOutput(binaryOpComplex(areal, aimag, breal, bimag));
      }
    `}return n})();return ia.BinaryOpComplexProgram=a,ia}var cr={},tl;function Fs(){if(tl)return cr;tl=1;/**
 * @license
 * Copyright 2017 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(cr,"__esModule",{value:!0});var r=Or(),a=`
  if (isnan(a)) return a;
  if (isnan(b)) return b;
`;cr.ADD="return a + b;",cr.SUB="return a - b;",cr.MUL="return a * b;",cr.DIV=`
if (a == b) {
  return 1.0;
};
return a / b;`,cr.INT_DIV=`
  float s = sign(a) * sign(b);
  int ia = round(a);
  int ib = round(b);
  if (ib != 0) {
    // Windows (D3D) wants guaranteed non-zero int division at compile-time.
    return float(idiv(ia, ib, s));
  } else {
    return NAN;
  }
`,cr.POW=`
if(a < 0.0 && floor(b) < b){
  return NAN;
}
if (b == 0.0) {
  return 1.0;
}
return (round(mod(b, 2.0)) != 1) ?
    pow(abs(a), b) : sign(a) * pow(abs(a), b);
`,cr.SQUARED_DIFFERENCE="return (a - b) * (a - b);",cr.EQUAL="return float(a == b);",cr.NOT_EQUAL="return float(a != b);",cr.LESS="return float(a < b);",cr.LESS_EQUAL="return float(a <= b);",cr.GREATER="return float(a > b);",cr.GREATER_EQUAL="return float(a >= b);",cr.LOGICAL_AND="return float(a >= 1.0 && b >= 1.0);",cr.LOGICAL_OR="return float(a >= 1.0 || b >= 1.0);",cr.MAX=a+`
  return max(a, b);
`,cr.MIN=a+`
  return min(a, b);
`,cr.MOD=`if (b == 0.0) return NAN;
  return mod(a, b);`,cr.ATAN2=a+`
  return atan(a, b);
`,cr.ELU_DER="return (b >= 1.0) ? a : a * (b + 1.0);",cr.PRELU="return (a < 0.) ? b * a : a;";var n=(function(){function e(t,o,d){this.variableNames=["A","B"],this.outputShape=r.assertAndGetBroadcastShape(o,d),this.userCode=`
      float binaryOperation(float a, float b) {
        `+t+`
      }

      void main() {
        float a = getAAtOutCoords();
        float b = getBAtOutCoords();
        setOutput(binaryOperation(a, b));
      }
    `}return e})();return cr.BinaryOpProgram=n,cr}var mr={},nl;function Ms(){if(nl)return mr;nl=1;/**
 * @license
 * Copyright 2018 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(mr,"__esModule",{value:!0});var r=Or(),a=Pe(),n=Mt(),e=gr(),t=`
  result.r = isNaN.r > 0. ? NAN : result.r;
  result.g = isNaN.g > 0. ? NAN : result.g;
  result.b = isNaN.b > 0. ? NAN : result.b;
  result.a = isNaN.a > 0. ? NAN : result.a;
`;mr.DIV=`
  // vec4 one = vec4(equal(a, b));
  // return one + (vec4(1.0) - one) * a / b;
  vec4 result = a / b;
  if(a.x == b.x) {
    result.x = 1.;
  }
  if(a.y == b.y) {
    result.y = 1.;
  }
  if(a.z == b.z) {
    result.z = 1.;
  }
  if(a.w == b.w) {
    result.w = 1.;
  }

  return result;
`,mr.INT_DIV=`
  ivec4 ia = round(a);
  ivec4 ib = round(b);
  bvec4 cond = notEqual(ib, ivec4(0));
  ivec4 result = ivec4(0);
  vec4 s = sign(a) * sign(b);

  // Windows (D3D) wants guaranteed non-zero int division at compile-time.
  if (cond[0]) {
    result[0] = idiv(ia[0], ib[0], s[0]);
  }
  if (cond[1]) {
    result[1] = idiv(ia[1], ib[1], s[1]);
  }
  if (cond[2]) {
    result[2] = idiv(ia[2], ib[2], s[2]);
  }
  if (cond[3]) {
    result[3] = idiv(ia[3], ib[3], s[3]);
  }
  return vec4(result);
`,mr.POW=`
  // isModRound1 has 1 for components with round(mod(b, 2.0)) == 1, 0 otherwise.
  vec4 isModRound1 = vec4(equal(round(mod(b, 2.0)), ivec4(1)));
  vec4 multiplier = sign(a) * isModRound1 + (vec4(1.0) - isModRound1);
  vec4 result = multiplier * pow(abs(a), b);

  // Ensure that a^0 = 1, including 0^0 = 1 as this correspond to TF and JS
  bvec4 isExpZero = equal(b, vec4(0.0));
  result.r = isExpZero.r ? 1.0 : result.r;
  result.g = isExpZero.g ? 1.0 : result.g;
  result.b = isExpZero.b ? 1.0 : result.b;
  result.a = isExpZero.a ? 1.0 : result.a;

  vec4 isNaN = vec4(lessThan(a, vec4(0.0))) * vec4(lessThan(floor(b), b));
  `+t+`
  return result;
`,mr.PRELU=`
  vec4 aLessThanZero = vec4(lessThan(a, vec4(0.)));
  return (aLessThanZero * (b * a)) + ((vec4(1.0) - aLessThanZero) * a);
`,mr.ELU_DER=`
  vec4 bGTEZero = vec4(greaterThanEqual(b, vec4(0.)));
  return (bGTEZero * a) + ((vec4(1.0) - bGTEZero) * (a * (b + vec4(1.0))));
`,mr.ATAN2=`
  vec4 result = atan(a, b);
  vec4 isNaN = min(vec4(isnan(a)) + vec4(isnan(b)), vec4(1.0));
  `+t+`
  return result;
`,mr.EQUAL=`
  return vec4(equal(a, b));
`,mr.NOT_EQUAL=`
  return vec4(notEqual(a, b));
`,mr.LESS=`
  return vec4(lessThan(a, b));
`,mr.LESS_EQUAL=`
  return vec4(lessThanEqual(a, b));
`,mr.GREATER=`
  return vec4(greaterThan(a, b));
`,mr.GREATER_EQUAL=`
  return vec4(greaterThanEqual(a, b));
`,mr.LOGICAL_AND=`
  return vec4(
    vec4(greaterThanEqual(a, vec4(1.0))) *
    vec4(greaterThanEqual(b, vec4(1.0))));
`,mr.LOGICAL_OR=`
  return min(
    vec4(greaterThanEqual(a, vec4(1.0))) +
    vec4(greaterThanEqual(b, vec4(1.0))),
    vec4(1.0));
`,mr.MAX=`
  vec4 result = vec4(max(a, b));
  vec4 isNaN = min(vec4(isnan(a)) + vec4(isnan(b)), vec4(1.0));
  `+t+`
  return result;
`,mr.MIN=`
  vec4 result = vec4(min(a, b));
  vec4 isNaN = min(vec4(isnan(a)) + vec4(isnan(b)), vec4(1.0));
  `+t+`
  return result;
`,mr.MOD=`
  vec4 result = mod(a, b);
  vec4 isNaN = vec4(equal(b, vec4(0.0)));
  `+t+`
  return result;
`;var o=(function(){function d(l,s,f,c){c===void 0&&(c=!1),this.variableNames=["A","B"],this.supportsBroadcasting=!0,this.packedInputs=!0,this.packedOutput=!0,this.outputShape=r.assertAndGetBroadcastShape(s,f);var i=this.outputShape.length,u="";if(c)if(i===0||a.sizeFromShape(this.outputShape)===1)u=`
          result.y = 0.;
          result.z = 0.;
          result.w = 0.;
        `;else{var b=e.getCoordsDataType(i);if(u=`
          `+b+` coords = getOutputCoords();
        `,i===1)u+=`
            result.y = (coords + 1) >= `+this.outputShape[0]+` ? 0. : result.y;
            result.z = 0.;
            result.w = 0.;
          `;else{var v=n.getChannels("coords",i);u+=`
            bool nextRowOutOfBounds =
              (`+v[i-2]+" + 1) >= "+this.outputShape[i-2]+`;
            bool nextColOutOfBounds =
              (`+v[i-1]+" + 1) >= "+this.outputShape[i-1]+`;
            result.y = nextColOutOfBounds ? 0. : result.y;
            result.z = nextRowOutOfBounds ? 0. : result.z;
            result.w = nextColOutOfBounds || nextRowOutOfBounds ? 0. : result.w;
          `}}this.userCode=`
      vec4 binaryOperation(vec4 a, vec4 b) {
        `+l+`
      }

      void main() {
        vec4 a = getAAtOutCoords();
        vec4 b = getBAtOutCoords();

        vec4 result = binaryOperation(a, b);
        `+u+`

        setOutput(result);
      }
    `}return d})();return mr.BinaryOpPackedProgram=o,mr}var Va={},al;function up(){if(al)return Va;al=1;/**
 * @license
 * Copyright 2017 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(Va,"__esModule",{value:!0});var r=(function(){function a(n){this.variableNames=["A"],this.outputShape=n,this.userCode=`
      uniform float minVal;
      uniform float maxVal;

      void main() {
        float value = getAAtOutCoords();
        if (isnan(value)) {
          setOutput(value);
          return;
        }

        setOutput(clamp(value, minVal, maxVal));
      }
    `}return a.prototype.getCustomSetupFunc=function(n,e){var t=this;return function(o,d){t.minLoc==null&&(t.minLoc=o.getUniformLocationNoThrow(d,"minVal"),t.maxLoc=o.getUniformLocationNoThrow(d,"maxVal")),o.gl.uniform1f(t.minLoc,n),o.gl.uniform1f(t.maxLoc,e)}},a})();return Va.ClipProgram=r,Va}var Ha={},ol;function cp(){if(ol)return Ha;ol=1;/**
 * @license
 * Copyright 2018 Google LLC. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(Ha,"__esModule",{value:!0});var r=(function(){function a(n){this.variableNames=["A"],this.packedInputs=!0,this.packedOutput=!0,this.outputShape=n,this.userCode=`
      uniform float minVal;
      uniform float maxVal;

      void main() {
        vec4 value = getAAtOutCoords();

        if (any(isnan(value))) {
          setOutput(value);
          return;
        }

        setOutput(clamp(value, vec4(minVal), vec4(maxVal)));
      }
    `}return a.prototype.getCustomSetupFunc=function(n,e){var t=this;return function(o,d){t.minLoc==null&&(t.minLoc=o.getUniformLocationNoThrow(d,"minVal"),t.maxLoc=o.getUniformLocationNoThrow(d,"maxVal")),o.gl.uniform1f(t.minLoc,n),o.gl.uniform1f(t.maxLoc,e)}},a})();return Ha.ClipPackedProgram=r,Ha}var $a={},il;function lp(){if(il)return $a;il=1;/**
 * @license
 * Copyright 2018 Google LLC. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty($a,"__esModule",{value:!0});var r=(function(){function a(n){this.variableNames=["real","imag"],this.outputShape=n,this.userCode=`
      void main() {
        float re = abs(getRealAtOutCoords());
        float im = abs(getImagAtOutCoords());
        float mx = max(re, im);

        // sadly the length function in glsl is not underflow-safe
        // (at least not on Intel GPUs). So the safe solution is
        // to ensure underflow-safety in all cases.
        setOutput(
          mx == 0.0 ? 0.0 : mx * length(vec2(1, min(re, im)/mx))
        );
      }
    `}return a})();return $a.ComplexAbsProgram=r,$a}var ja={},sl;function fp(){if(sl)return ja;sl=1;/**
 * @license
 * Copyright 2017 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(ja,"__esModule",{value:!0});var r=Gn(),a=(function(){function n(e){this.outputShape=[],this.outputShape=r.computeOutShape(e,1),this.variableNames=e.map(function(c,i){return"T"+i});var t=new Array(e.length-1);t[0]=e[0][1];for(var o=1;o<t.length;o++)t[o]=t[o-1]+e[o][1];for(var d=["if (yC < "+t[0]+") setOutput(getT0(yR, yC));"],o=1;o<t.length;o++){var l=t[o-1];d.push("else if (yC < "+t[o]+") "+("setOutput(getT"+o+"(yR, yC-"+l+"));"))}var s=t.length,f=t[t.length-1];d.push("else setOutput(getT"+s+"(yR, yC-"+f+"));"),this.userCode=`
      void main() {
        ivec2 coords = getOutputCoords();
        int yR = coords.x;
        int yC = coords.y;

        `+d.join(`
        `)+`
      }
    `}return n})();return ja.ConcatProgram=a,ja}var Ka={},ul;function dp(){if(ul)return Ka;ul=1;/**
 * @license
 * Copyright 2019 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(Ka,"__esModule",{value:!0});var r=Gn(),a=Mt(),n=gr(),e=(function(){function o(d,l){this.packedInputs=!0,this.packedOutput=!0,this.outputShape=[],this.outputShape=r.computeOutShape(d,l);var s=this.outputShape,f=s.length,c=n.getCoordsDataType(f),i=a.getChannels("coords",f),u=["x","y","z","w","u","v"].slice(0,f);this.variableNames=d.map(function(w,S){return"T"+S});var b=new Array(d.length-1);b[0]=d[0][l];for(var v=1;v<b.length;v++)b[v]=b[v-1]+d[v][l];for(var g=u[l],m=u.slice(-2),y=u.join(),h="if ("+g+" < "+b[0]+`) {
        return getChannel(
            getT0(`+y+"), vec2("+m.join()+`));
        }`,v=1;v<b.length;v++){var _=b[v-1];h+=`
        if (`+g+" < "+b[v]+"  && "+g+" >= "+b[v-1]+`) {
          return getChannel(
            getT`+v+"("+t(u,g,_)+`),
            vec2(`+t(m,g,_)+`));
        }`}var p=b.length,x=b[b.length-1];h+=`
        return getChannel(
          getT`+p+"("+t(u,g,x)+`),
          vec2(`+t(m,g,x)+"));",this.userCode=`
      float getValue(`+u.map(function(w){return"int "+w})+`) {
        `+h+`
      }

      void main() {
        `+c+` coords = getOutputCoords();
        vec4 result = vec4(getValue(`+i+`), 0., 0., 0.);

        `+i[f-1]+" = "+i[f-1]+` + 1;
        if (`+i[f-1]+" < "+s[f-1]+`) {
          result.g = getValue(`+i+`);
        }

        `+i[f-2]+" = "+i[f-2]+` + 1;
        if (`+i[f-2]+" < "+s[f-2]+`) {
          result.a = getValue(`+i+`);
        }

        `+i[f-1]+" = "+i[f-1]+` - 1;
        if (`+i[f-2]+" < "+s[f-2]+` &&
            `+i[f-1]+" < "+s[f-1]+`) {
          result.b = getValue(`+i+`);
        }
        setOutput(result);
      }
    `}return o})();Ka.ConcatPackedProgram=e;function t(o,d,l){var s=o.indexOf(d),f=o.map(function(c,i){return i===s?c+" - "+l:c});return f.join()}return Ka}var cn={},cl;function hp(){if(cl)return cn;cl=1;/**
 * @license
 * Copyright 2017 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(cn,"__esModule",{value:!0});var r=(function(){function t(o){this.variableNames=["x","dy"],this.outputShape=o.filterShape;var d=o.strideHeight,l=o.strideWidth,s=o.padInfo.top,f=o.padInfo.left,c=o.dataFormat==="channelsLast";this.userCode=`
      void main() {
        ivec4 coords = getOutputCoords();
        int wR = coords.x;
        int wC = coords.y;
        int d1 = coords.z;
        int d2 = coords.w;

        // Convolve x(?, ?, d1) with dy(:, :, d2) to get dw(wR, wC, d1, d2).
        // ? = to be determined. : = across all values in that axis.
        float dotProd = 0.0;

        for (int b = 0; b < `+o.batchSize+`; b++) {
          for (int yR = 0; yR < `+o.outHeight+`; yR++) {
            int xR = wR + yR * `+d+" - "+s+`;

            if (xR < 0 || xR >= `+o.inHeight+`) {
              continue;
            }

            for (int yC = 0; yC < `+o.outWidth+`; yC++) {
              int xC = wC + yC * `+l+" - "+f+`;

              if (xC < 0 || xC >= `+o.inWidth+`) {
                continue;
              }

              if (`+c+`) {
                float dyValue = getDy(b, yR, yC, d2);
                float xValue = getX(b, xR, xC, d1);
                dotProd += (xValue * dyValue);
              } else {
                float dyValue = getDy(b, d2, yR, yC);
                float xValue = getX(b, d1, xR, xC);
                dotProd += (xValue * dyValue);
              }

            }
          }
        }
        setOutput(dotProd);
      }
    `}return t})();cn.Conv2DDerFilterProgram=r;var a=(function(){function t(o){this.variableNames=["dy","W"],this.outputShape=o.inShape;var d=o.filterHeight,l=o.filterWidth,s=o.strideHeight,f=o.strideWidth,c=o.dataFormat==="channelsLast",i=d-1-o.padInfo.top,u=l-1-o.padInfo.left,b=c?1:2,v=c?2:3,g=c?3:1;this.userCode=`
      const ivec2 pads = ivec2(`+i+", "+u+`);

      void main() {
        ivec4 coords = getOutputCoords();
        int batch = coords[0];
        int d1 = coords[`+g+`];

        ivec2 dyCorner = ivec2(coords[`+b+"], coords["+v+`]) - pads;
        int dyRCorner = dyCorner.x;
        int dyCCorner = dyCorner.y;

        // Convolve dy(?, ?, d2) with w(:, :, d1, d2) to compute dx(xR, xC, d1).
        // ? = to be determined. : = across all values in that axis.
        float dotProd = 0.0;
        for (int wR = 0; wR < `+d+`; wR++) {
          float dyR = float(dyRCorner + wR) / `+s+`.0;

          if (dyR < 0.0 || dyR >= `+o.outHeight+`.0 || fract(dyR) > 0.0) {
            continue;
          }
          int idyR = int(dyR);

          int wRPerm = `+d+` - 1 - wR;

          for (int wC = 0; wC < `+l+`; wC++) {
            float dyC = float(dyCCorner + wC) / `+f+`.0;

            if (dyC < 0.0 || dyC >= `+o.outWidth+`.0 ||
                fract(dyC) > 0.0) {
              continue;
            }
            int idyC = int(dyC);

            int wCPerm = `+l+` - 1 - wC;

            for (int d2 = 0; d2 < `+o.outChannels+`; d2++) {

              if (`+c+`) {
                float xValue = getDy(batch, idyR, idyC, d2);
                float wValue = getW(wRPerm, wCPerm, d1, d2);
                dotProd += xValue * wValue;
              } else {
                float xValue = getDy(batch, d2, idyR, idyC);
                float wValue = getW(wRPerm, wCPerm, d1, d2);
                dotProd += xValue * wValue;
              }

            }
          }
        }
        setOutput(dotProd);
      }
    `}return t})();cn.Conv2DDerInputProgram=a;var n=(function(){function t(o){this.variableNames=["x","dy"],this.outputShape=o.filterShape;var d=o.strideDepth,l=o.strideHeight,s=o.strideWidth,f=o.padInfo.front,c=o.padInfo.top,i=o.padInfo.left;this.userCode=`
      void main() {
        ivec5 coords = getOutputCoords();
        int wF = coords.x;
        int wR = coords.y;
        int wC = coords.z;
        int d1 = coords.w;
        int d2 = coords.u;

        float dotProd = 0.0;

        for (int b = 0; b < `+o.batchSize+`; b++) {
          for (int yF = 0; yF < `+o.outDepth+`; yF++) {
            int xF = wF + yF * `+d+" - "+f+`;

            if (xF < 0 || xF >= `+o.inDepth+`) {
              continue;
            }

            for (int yR = 0; yR < `+o.outHeight+`; yR++) {
              int xR = wR + yR * `+l+" - "+c+`;

              if (xR < 0 || xR >= `+o.inHeight+`) {
                continue;
              }

              for (int yC = 0; yC < `+o.outWidth+`; yC++) {
                int xC = wC + yC * `+s+" - "+i+`;

                if (xC < 0 || xC >= `+o.inWidth+`) {
                  continue;
                }

                float dyValue = getDy(b, yF, yR, yC, d2);
                float xValue = getX(b, xF, xR, xC, d1);
                dotProd += (xValue * dyValue);
              }
            }
          }
        }
        setOutput(dotProd);
      }
    `}return t})();cn.Conv3DDerFilterProgram=n;var e=(function(){function t(o){this.variableNames=["dy","W"],this.outputShape=o.inShape;var d=o.filterDepth,l=o.filterHeight,s=o.filterWidth,f=o.strideDepth,c=o.strideHeight,i=o.strideWidth,u=d-1-o.padInfo.front,b=l-1-o.padInfo.top,v=s-1-o.padInfo.left;this.userCode=`
      const ivec3 pads = ivec3(`+u+", "+b+", "+v+`);

      void main() {
        ivec5 coords = getOutputCoords();
        int batch = coords.x;
        int d1 = coords.u;


        ivec3 dyCorner = ivec3(coords.y, coords.z, coords.w) - pads;
        int dyFCorner = dyCorner.x;
        int dyRCorner = dyCorner.y;
        int dyCCorner = dyCorner.z;

        float dotProd = 0.0;
        for (int wF = 0; wF < `+d+`; wF++) {
          float dyF = float(dyFCorner + wF) / `+f+`.0;

          if (dyF < 0.0 || dyF >= `+o.outDepth+`.0 || fract(dyF) > 0.0) {
            continue;
          }
          int idyF = int(dyF);

          int wFPerm = `+d+` - 1 - wF;

          for (int wR = 0; wR < `+l+`; wR++) {
            float dyR = float(dyRCorner + wR) / `+c+`.0;

            if (dyR < 0.0 || dyR >= `+o.outHeight+`.0 ||
              fract(dyR) > 0.0) {
              continue;
            }
            int idyR = int(dyR);

            int wRPerm = `+l+` - 1 - wR;

            for (int wC = 0; wC < `+s+`; wC++) {
              float dyC = float(dyCCorner + wC) / `+i+`.0;

              if (dyC < 0.0 || dyC >= `+o.outWidth+`.0 ||
                  fract(dyC) > 0.0) {
                continue;
              }
              int idyC = int(dyC);

              int wCPerm = `+s+` - 1 - wC;

              for (int d2 = 0; d2 < `+o.outChannels+`; d2++) {
                float xValue = getDy(batch, idyF, idyR, idyC, d2);
                float wValue = getW(wFPerm, wRPerm, wCPerm, d1, d2);
                dotProd += xValue * wValue;
              }
            }
          }
        }
        setOutput(dotProd);
      }
    `}return t})();return cn.Conv3DDerInputProgram=e,cn}var sa={},ll;function vp(){if(ll)return sa;ll=1;/**
 * @license
 * Copyright 2018 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(sa,"__esModule",{value:!0});var r=(function(){function n(e){this.variableNames=["x","dy"],this.outputShape=e.filterShape;var t=e.strideHeight,o=e.strideWidth,d=e.padInfo.top,l=e.padInfo.left,s=e.outChannels/e.inChannels;this.userCode=`
      void main() {
        ivec4 coords = getOutputCoords();
        int wR = coords.x;
        int wC = coords.y;
        int d1 = coords.z;
        int dm = coords.w;
        int d2 = d1 * `+s+` + dm;

        float dotProd = 0.0;

        // TO DO: Vec4 over the batch size
        for (int b = 0; b < `+e.batchSize+`; b++) {
          for (int yR = 0; yR < `+e.outHeight+`; yR++) {
            int xR = wR + yR * `+t+" - "+d+`;

            if (xR < 0 || xR >= `+e.inHeight+`) {
              continue;
            }

            for (int yC = 0; yC < `+e.outWidth+`; yC++) {
              int xC = wC + yC * `+o+" - "+l+`;

              if (xC < 0 || xC >= `+e.inWidth+`) {
                continue;
              }

              float dyValue = getDy(b, yR, yC, d2);
              float xValue = getX(b, xR, xC, d1);
              dotProd += (xValue * dyValue);
            }
          }
        }
        setOutput(dotProd);
      }
    `}return n})();sa.DepthwiseConv2DDerFilterProgram=r;var a=(function(){function n(e){this.variableNames=["dy","W"],this.outputShape=e.inShape;var t=e.filterHeight,o=e.filterWidth,d=e.strideHeight,l=e.strideWidth,s=t-1-e.padInfo.top,f=o-1-e.padInfo.left,c=e.outChannels/e.inChannels;this.userCode=`
      const ivec2 pads = ivec2(`+s+", "+f+`);

      void main() {
        ivec4 coords = getOutputCoords();
        int batch = coords[0];
        int d1 = coords[3];
        ivec2 dyCorner = coords.yz - pads;
        int dyRCorner = dyCorner.x;
        int dyCCorner = dyCorner.y;

        float dotProd = 0.0;

        for (int wR = 0; wR < `+t+`; wR++) {
          float dyR = float(dyRCorner + wR) / `+d+`.0;

          if (dyR < 0.0 || dyR >= `+e.outHeight+`.0 || fract(dyR) > 0.0) {
            continue;
          }
          int idyR = int(dyR);

          int wRPerm = `+t+` - 1 - wR;

          for (int wC = 0; wC < `+o+`; wC++) {
            float dyC = float(dyCCorner + wC) / `+l+`.0;

            if (dyC < 0.0 || dyC >= `+e.outWidth+`.0 ||
                fract(dyC) > 0.0) {
              continue;
            }
            int idyC = int(dyC);

            int wCPerm = `+o+` - 1 - wC;

            // TO DO: Vec4 over the channelMul
            for (int dm = 0; dm < `+c+`; dm++) {
              int d2 = d1 * `+c+` + dm;
              float xValue = getDy(batch, idyR, idyC, d2);
              float wValue = getW(wRPerm, wCPerm, d1, dm);
              dotProd += xValue * wValue;
            }
          }
        }
        setOutput(dotProd);
      }
    `}return n})();return sa.DepthwiseConv2DDerInputProgram=a,sa}var ua={},fl;function pp(){if(fl)return ua;fl=1;/**
 * @license
 * Copyright 2017 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(ua,"__esModule",{value:!0});var r=(function(){function n(e,t,o,d){t===void 0&&(t=!1),o===void 0&&(o=null),d===void 0&&(d=!1),this.variableNames=["x","W"],this.outputShape=e.outShape;var l=e.padInfo.top,s=e.padInfo.left,f=e.strideHeight,c=e.strideWidth,i=e.dilationHeight,u=e.dilationWidth,b=e.filterHeight,v=e.filterWidth,g=Math.floor(e.inChannels/4)*4,m=e.inChannels%4,y=e.dataFormat==="channelsLast",h=y?1:2,_=y?2:3,p=y?3:1,x="",w="";o&&(d?x=`float activation(float a) {
          float b = getPreluActivationWeightsAtOutCoords();
          `+o+`
        }`:x=`
          float activation(float x) {
            `+o+`
          }
        `,w="result = activation(result);");var S=t?"result += getBiasAtOutCoords();":"";t&&this.variableNames.push("bias"),d&&this.variableNames.push("preluActivationWeights"),this.userCode=`
      `+x+`

      const ivec2 strides = ivec2(`+f+", "+c+`);
      const ivec2 pads = ivec2(`+l+", "+s+`);

      void main() {
        ivec4 coords = getOutputCoords();
        int batch = coords[0];
        int d2 = coords[`+p+`];

        ivec2 xRCCorner =
            ivec2(coords[`+h+"], coords["+_+`]) * strides - pads;
        int xRCorner = xRCCorner.x;
        int xCCorner = xRCCorner.y;

        // Convolve x(?, ?, d1) with w(:, :, d1, d2) to get y(yR, yC, d2).
        // ? = to be determined. : = across all values in that axis.
        float dotProd = 0.0;
        for (int wR = 0; wR < `+b+`; wR++) {
          int xR = xRCorner + wR * `+i+`;

          if (xR < 0 || xR >= `+e.inHeight+`) {
            continue;
          }

          for (int wC = 0; wC < `+v+`; wC++) {
            int xC = xCCorner + wC * `+u+`;

            if (xC < 0 || xC >= `+e.inWidth+`) {
              continue;
            }

            for (int d1 = 0; d1 < `+g+`; d1 += 4) {
              vec4 wValues = vec4(
                getW(wR, wC, d1, d2),
                getW(wR, wC, d1 + 1, d2),
                getW(wR, wC, d1 + 2, d2),
                getW(wR, wC, d1 + 3, d2)
              );

              if (`+y+`) {
                vec4 xValues = vec4(
                  getX(batch, xR, xC, d1),
                  getX(batch, xR, xC, d1 + 1),
                  getX(batch, xR, xC, d1 + 2),
                  getX(batch, xR, xC, d1 + 3)
                );
                dotProd += dot(xValues, wValues);
              } else {
                vec4 xValues = vec4(
                  getX(batch, d1, xR, xC),
                  getX(batch, d1 + 1, xR, xC),
                  getX(batch, d1 + 2, xR, xC),
                  getX(batch, d1 + 3, xR, xC)
                );
                dotProd += dot(xValues, wValues);
              }
            }

            if (`+(m===1)+`) {

              if (`+y+`) {
                dotProd +=
                    getX(batch, xR, xC, `+g+`) *
                    getW(wR, wC, `+g+`, d2);
              } else {
                dotProd +=
                    getX(batch, `+g+`, xR, xC) *
                    getW(wR, wC, `+g+`, d2);
              }

            } else if (`+(m===2)+`) {
              vec2 wValues = vec2(
                getW(wR, wC, `+g+`, d2),
                getW(wR, wC, `+g+` + 1, d2)
              );

              if (`+y+`) {
                vec2 xValues = vec2(
                  getX(batch, xR, xC, `+g+`),
                  getX(batch, xR, xC, `+g+` + 1)
                );
                dotProd += dot(xValues, wValues);
              } else {
                vec2 xValues = vec2(
                  getX(batch, `+g+`, xR, xC),
                  getX(batch, `+g+` + 1, xR, xC)
                );
                dotProd += dot(xValues, wValues);
              }

            } else if (`+(m===3)+`) {
              vec3 wValues = vec3(
                getW(wR, wC, `+g+`, d2),
                getW(wR, wC, `+g+` + 1, d2),
                getW(wR, wC, `+g+` + 2, d2)
              );

              if (`+y+`) {
                vec3 xValues = vec3(
                  getX(batch, xR, xC, `+g+`),
                  getX(batch, xR, xC, `+g+` + 1),
                  getX(batch, xR, xC, `+g+` + 2)
                );
                dotProd += dot(xValues, wValues);
              } else {
                vec3 xValues = vec3(
                  getX(batch, `+g+`, xR, xC),
                  getX(batch, `+g+` + 1, xR, xC),
                  getX(batch, `+g+` + 2, xR, xC)
                );
                dotProd += dot(xValues, wValues);
              }

            }
          }
        }

        float result = dotProd;
        `+S+`
        `+w+`
        setOutput(result);
      }
    `}return n})();ua.Conv2DProgram=r;var a=(function(){function n(e){this.variableNames=["x","W"],this.outputShape=e.outShape;var t=e.padInfo.front,o=e.padInfo.top,d=e.padInfo.left,l=e.strideDepth,s=e.strideHeight,f=e.strideWidth,c=e.dilationDepth,i=e.dilationHeight,u=e.dilationWidth,b=e.filterDepth,v=e.filterHeight,g=e.filterWidth,m=Math.floor(e.inChannels/4)*4,y=e.inChannels%4;this.userCode=`
      const ivec3 strides = ivec3(`+l+", "+s+", "+f+`);
      const ivec3 pads = ivec3(`+t+", "+o+", "+d+`);

      void main() {
        ivec5 coords = getOutputCoords();
        int batch = coords.x;
        int d2 = coords.u;

        ivec3 xFRCCorner = ivec3(coords.y, coords.z, coords.w) * strides - pads;
        int xFCorner = xFRCCorner.x;
        int xRCorner = xFRCCorner.y;
        int xCCorner = xFRCCorner.z;

        // Convolve x(?, ?, ?, d1) with w(:, :, :, d1, d2) to get
        // y(yF, yR, yC, d2). ? = to be determined. : = across all
        // values in that axis.
        float dotProd = 0.0;
        for (int wF = 0; wF < `+b+`; wF++) {
          int xF = xFCorner + wF * `+c+`;

          if (xF < 0 || xF >= `+e.inDepth+`) {
            continue;
          }

          for (int wR = 0; wR < `+v+`; wR++) {
            int xR = xRCorner + wR * `+i+`;

            if (xR < 0 || xR >= `+e.inHeight+`) {
              continue;
            }

            for (int wC = 0; wC < `+g+`; wC++) {
              int xC = xCCorner + wC * `+u+`;

              if (xC < 0 || xC >= `+e.inWidth+`) {
                continue;
              }

              for (int d1 = 0; d1 < `+m+`; d1 += 4) {
                vec4 xValues = vec4(
                  getX(batch, xF, xR, xC, d1),
                  getX(batch, xF, xR, xC, d1 + 1),
                  getX(batch, xF, xR, xC, d1 + 2),
                  getX(batch, xF, xR, xC, d1 + 3)
                );
                vec4 wValues = vec4(
                  getW(wF, wR, wC, d1, d2),
                  getW(wF, wR, wC, d1 + 1, d2),
                  getW(wF, wR, wC, d1 + 2, d2),
                  getW(wF, wR, wC, d1 + 3, d2)
                );

                dotProd += dot(xValues, wValues);
              }

              if (`+(y===1)+`) {
                dotProd +=
                  getX(batch, xF, xR, xC, `+m+`) *
                  getW(wF, wR, wC, `+m+`, d2);
              } else if (`+(y===2)+`) {
                vec2 xValues = vec2(
                  getX(batch, xF, xR, xC, `+m+`),
                  getX(batch, xF, xR, xC, `+m+` + 1)
                );
                vec2 wValues = vec2(
                  getW(wF, wR, wC, `+m+`, d2),
                  getW(wF, wR, wC, `+m+` + 1, d2)
                );
                dotProd += dot(xValues, wValues);
              } else if (`+(y===3)+`) {
                vec3 xValues = vec3(
                  getX(batch, xF, xR, xC, `+m+`),
                  getX(batch, xF, xR, xC, `+m+` + 1),
                  getX(batch, xF, xR, xC, `+m+` + 2)
                );
                vec3 wValues = vec3(
                  getW(wF, wR, wC, `+m+`, d2),
                  getW(wF, wR, wC, `+m+` + 1, d2),
                  getW(wF, wR, wC, `+m+` + 2, d2)
                );
                dotProd += dot(xValues, wValues);
              }
            }
          }
        }
        setOutput(dotProd);
      }
    `}return n})();return ua.Conv3DProgram=a,ua}var Xa={},dl;function mp(){if(dl)return Xa;dl=1;/**
 * @license
 * Copyright 2017 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(Xa,"__esModule",{value:!0});var r=(function(){function a(n,e,t,o){e===void 0&&(e=!1),t===void 0&&(t=null),o===void 0&&(o=!1),this.variableNames=["x","W"],this.outputShape=n.outShape;var d=n.inHeight,l=n.inWidth,s=n.padInfo.top,f=n.padInfo.left,c=n.strideHeight,i=n.strideWidth,u=n.dilationHeight,b=n.dilationWidth,v=n.filterHeight,g=n.filterWidth,m=n.outChannels/n.inChannels,y="",h="";t&&(o?y=`float activation(float a) {
          float b = getPreluActivationWeightsAtOutCoords();
          `+t+`
        }`:y=`
          float activation(float x) {
            `+t+`
          }
        `,h="result = activation(result);");var _=e?"result += getBiasAtOutCoords();":"";e&&this.variableNames.push("bias"),o&&this.variableNames.push("preluActivationWeights"),this.userCode=`
      `+y+`

      const ivec2 strides = ivec2(`+c+", "+i+`);
      const ivec2 pads = ivec2(`+s+", "+f+`);

      void main() {
        ivec4 coords = getOutputCoords();
        int batch = coords.x;
        ivec2 xRCCorner = coords.yz * strides - pads;
        int d2 = coords.w;
        int d1 = d2 / `+m+`;
        int q = d2 - d1 * `+m+`;

        int xRCorner = xRCCorner.x;
        int xCCorner = xRCCorner.y;

        // Convolve x(?, ?, d1) with w(:, :, d1, q) to get y(yR, yC, d2).
        // ? = to be determined. : = across all values in that axis.
        float dotProd = 0.0;
        // TO DO(dsmilkov): Flatten the two for loops and vec4 the operations.
        for (int wR = 0; wR < `+v+`; wR++) {
          int xR = xRCorner + wR * `+u+`;

          if (xR < 0 || xR >= `+d+`) {
            continue;
          }

          for (int wC = 0; wC < `+g+`; wC++) {
            int xC = xCCorner + wC * `+b+`;

            if (xC < 0 || xC >= `+l+`) {
              continue;
            }

            float xVal = getX(batch, xR, xC, d1);
            float wVal = getW(wR, wC, d1, q);
            dotProd += xVal * wVal;
          }
        }

        float result = dotProd;
        `+_+`
        `+h+`
        setOutput(result);
      }
    `}return a})();return Xa.DepthwiseConv2DProgram=r,Xa}var Ya={},hl;function gp(){if(hl)return Ya;hl=1;/**
 * @license
 * Copyright 2018 Google LLC. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(Ya,"__esModule",{value:!0});var r=Pe(),a=(function(){function n(e,t,o,d){t===void 0&&(t=!1),o===void 0&&(o=null),d===void 0&&(d=!1),this.variableNames=["x","W"],this.packedInputs=!0,this.packedOutput=!0,this.outputShape=e.outShape;for(var l=e.inHeight,s=e.inWidth,f=e.padInfo.top,c=e.padInfo.left,i=e.strideHeight,u=e.strideWidth,b=e.dilationHeight,v=e.dilationWidth,g=e.filterHeight,m=e.filterWidth,y=m,h="int xR; int xC; int xCOffset;",_=0;_<g;_++)for(var p=0;p<m;p++)h+=`
          vec4 xTexelR`+_+"C"+p*2+` = vec4(0.);
          vec4 wR`+_+"C"+p+` = vec4(0.);
          vec4 xR`+_+"C"+p+" = vec4(0.);";for(var _=0;_<g;_++)for(var x=0;x<y;x++){var p=x*2;if(h+=`
          xR = xRCorner + `+_*b+`;
          xC = xCCorner + `+p*v+`;
        `,u===1){if(p<m&&(c%2===1?h+=`
                xCOffset = xC + 1;
                if(xR >= 0 && xR < `+l+" && xCOffset >= 0 && xCOffset < "+s+`) {
                  xTexelR`+_+"C"+p+` = getX(batch, xR, xCOffset, d1);

                  // Need to manually clear unused channels in case
                  // we're reading from recycled texture.
                  if(xCOffset + 1 >= `+s+`) {
                    xTexelR`+_+"C"+p+`.zw = vec2(0.);
                  }
                } else {
                  xTexelR`+_+"C"+p+` = vec4(0.);
                }

                xCOffset = xC + 1 - 2;
                if(xR >= 0 && xR < `+l+" && xCOffset >= 0 && xCOffset < "+s+`) {
                  vec4 previous = getX(batch, xR, xCOffset, d1);

                  // Need to manually clear unused channels in case
                  // we're reading from recycled texture.
                  if(xCOffset + 1 >= `+s+`) {
                    previous.zw = vec2(0.);
                  }

                  xR`+_+"C"+p+" = vec4(previous.zw, xTexelR"+_+"C"+p+`.xy);
                } else {
                  xR`+_+"C"+p+" = vec4(0, 0, xTexelR"+_+"C"+p+`.xy);
                }
              `:h+=`
                if(xR >= 0 && xR < `+l+" && xC >= 0 && xC < "+s+`) {
                  xTexelR`+_+"C"+p+` = getX(batch, xR, xC, d1);
                } else {
                  xTexelR`+_+"C"+p+` = vec4(0.);
                }

                xR`+_+"C"+p+" = xTexelR"+_+"C"+p+`;
              `,p+1<m)){var w=c%2===0?r.nearestLargerEven(v):v;v%2===0&&c%2===1||v%2!==0&&c%2!==1?(h+=`
                  xCOffset = xC + `+c%2+" + "+w+`;

                  if(xR >= 0 && xR < `+l+` &&
                    xCOffset >= 0 && xCOffset < `+s+`) {
                    xTexelR`+_+"C"+(p+2)+` = getX(batch, xR, xCOffset, d1);
                  }
                `,v>1&&(h+=`
                    xCOffset -= 2;
                    if(xR >= 0 && xR < `+l+` &&
                      xCOffset >= 0 && xCOffset < `+s+`) {
                      xTexelR`+_+"C"+p+` = getX(batch, xR, xCOffset, d1);
                    } else {
                      xTexelR`+_+"C"+p+` = vec4(0.);
                    }
                  `),h+=`
                  xR`+_+"C"+(p+1)+` = vec4(
                    xTexelR`+_+"C"+p+".zw, xTexelR"+_+"C"+(p+2)+`.xy);
                `):h+=`
                  xCOffset = xC + `+w+`;

                  if(xR >= 0 && xR < `+l+` &&
                    xCOffset >= 0 && xCOffset < `+s+`) {
                    xTexelR`+_+"C"+(p+2)+` = getX(batch, xR, xCOffset, d1);
                  }

                  xR`+_+"C"+(p+1)+" = xTexelR"+_+"C"+(p+2)+`;
                `}}else p<m&&(h+=`
              if(xR >= 0 && xR < `+l+`) {
            `,c%2===1?(h+=`
                xCOffset = xC + 1 - `+u+`;
                if(xCOffset >= 0 && xCOffset < `+s+`) {
                  xTexelR`+_+"C"+p+` = getX(batch, xR, xCOffset, d1);
                } else {
                  xTexelR`+_+"C"+p+` = vec4(0.);
                }

                if(xC + 1 >= 0 && xC + 1 < `+s+`) {
                  xTexelR`+_+"C"+(p+2)+` = getX(batch, xR, xC + 1, d1);
                } else {
                  xTexelR`+_+"C"+(p+2)+` = vec4(0.);
                }

                xR`+_+"C"+p+` = vec4(
                  xTexelR`+_+"C"+p+".zw, xTexelR"+_+"C"+(p+2)+`.zw);
              `,p+1<m&&(h+=`
                  vec4 final = vec4(0.);
                  xCOffset = xC + 1 + `+u+`;
                  if(xCOffset >= 0 && xCOffset < `+s+`) {
                    final = getX(batch, xR, xCOffset, d1);
                  }
                  xR`+_+"C"+(p+1)+" = vec4(xTexelR"+_+"C"+(p+2)+`.xy, final.xy);
                `)):(h+=`
                if(xC >= 0 && xC < `+s+`) {
                  xTexelR`+_+"C"+p+` = getX(batch, xR, xC, d1);
                } else {
                  xTexelR`+_+"C"+p+` = vec4(0.);
                }

                xCOffset = xC + `+u+`;
                if(xCOffset >= 0 && xCOffset < `+s+`) {
                  xTexelR`+_+"C"+(p+2)+` = getX(batch, xR, xCOffset, d1);
                } else {
                  xTexelR`+_+"C"+(p+2)+` = vec4(0.);
                }

                xR`+_+"C"+p+` = vec4(
                  xTexelR`+_+"C"+p+".xy, xTexelR"+_+"C"+(p+2)+`.xy);
              `,p+1<m&&(h+=`
                  xR`+_+"C"+(p+1)+` = vec4(
                    xTexelR`+_+"C"+p+".zw, xTexelR"+_+"C"+(p+2)+`.zw);
                `)),h+="}");p<m&&(h+=`
            vec4 wTexelR`+_+"C"+p+" = getW("+_+", "+p+`, d1, q);
            wR`+_+"C"+p+" = vec4(wTexelR"+_+"C"+p+".xz, wTexelR"+_+"C"+p+`.xz);
          `,p+1<m&&(h+=`
              vec4 wTexelR`+_+"C"+(p+1)+" = getW("+_+", "+(p+1)+`, d1, q);
              wR`+_+"C"+(p+1)+` =
                vec4(wTexelR`+_+"C"+(p+1)+".xz, wTexelR"+_+"C"+(p+1)+".xz);"))}for(var _=0;_<g;_++)for(var p=0;p<m;p++)h+="dotProd += xR"+_+"C"+p+" * wR"+_+"C"+p+";";var S="",T="";o&&(d?S=`vec4 activation(vec4 a) {
          vec4 b = getPreluActivationWeightsAtOutCoords();
          `+o+`
        }`:S=`vec4 activation(vec4 x) {
          `+o+`
        }`,T="result = activation(result);");var C=t?"result += getBiasAtOutCoords();":"";t&&this.variableNames.push("bias"),d&&this.variableNames.push("preluActivationWeights"),this.userCode=`
      `+S+`

      const ivec2 strides = ivec2(`+i+", "+u+`);
      const ivec2 pads = ivec2(`+f+", "+c+`);

      void main() {

        ivec4 coords = getOutputCoords();
        int batch = coords.x;
        ivec2 xRCCorner = coords.yz * strides - pads;
        int d2 = coords.w;
        int d1 = d2;
        int q = 0;
        int xRCorner = xRCCorner.x;
        int xCCorner = xRCCorner.y;

        vec4 dotProd = vec4(0.);

        `+h+`

        vec4 result = dotProd;
        `+C+`
        `+T+`
        setOutput(result);
      }
    `}return n})();return Ya.DepthwiseConvPacked2DProgram=a,Ya}var Qa={},vl;function yp(){if(vl)return Qa;vl=1;/**
 * @license
 * Copyright 2017 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(Qa,"__esModule",{value:!0});var r=(function(){function a(n,e,t,o,d){this.variableNames=["Image","Boxes","BoxInd"],this.outputShape=[];var l=n[0],s=n[1],f=n[2],c=n[3],i=e[0],u=t[0],b=t[1];this.outputShape=[i,u,b,c];var v=o==="bilinear"?1:0,g=[s-1+".0",f-1+".0"],m=g[0],y=g[1],h=u>1?[""+(s-1)/(u-1),"(y2-y1) * height_ratio","y1*"+m+" + float(y)*(height_scale)"]:["0.0","0.0","0.5 * (y1+y2) * "+m],_=h[0],p=h[1],x=h[2],w=b>1?[""+(f-1)/(b-1),"(x2-x1) * width_ratio","x1*"+y+" + float(x)*(width_scale)"]:["0.0","0.0","0.5 * (x1+x2) * "+y],S=w[0],T=w[1],C=w[2];this.userCode=`
      const float height_ratio = float(`+_+`);
      const float width_ratio = float(`+S+`);
      void main() {
        ivec4 coords = getOutputCoords();
        int b = coords[0];
        int y = coords[1];
        int x = coords[2];
        int d = coords[3];

        // get box vals
        float y1 = getBoxes(b,0);
        float x1 = getBoxes(b,1);
        float y2 = getBoxes(b,2);
        float x2 = getBoxes(b,3);

        // get image in batch index
        int bInd = round(getBoxInd(b));
        if(bInd < 0 || bInd >= `+l+`) {
          return;
        }

        float height_scale = `+p+`;
        float width_scale = `+T+`;

        float in_y = `+x+`;
        if( in_y < 0.0 || in_y > `+m+` ) {
          setOutput(float(`+d+`));
          return;
        }
        float in_x = `+C+`;
        if( in_x < 0.0 || in_x > `+y+` ) {
          setOutput(float(`+d+`));
          return;
        }

        vec2 sourceFracIndexCR = vec2(in_x,in_y);
        if(`+v+` == 1) {
          // Compute the four integer indices.
          ivec2 sourceFloorCR = ivec2(sourceFracIndexCR);
          ivec2 sourceCeilCR = ivec2(ceil(sourceFracIndexCR));

          float topLeft = getImage(b, sourceFloorCR.y, sourceFloorCR.x, d);
          float bottomLeft = getImage(b, sourceCeilCR.y, sourceFloorCR.x, d);
          float topRight = getImage(b, sourceFloorCR.y, sourceCeilCR.x, d);
          float bottomRight = getImage(b, sourceCeilCR.y, sourceCeilCR.x, d);

          vec2 fracCR = sourceFracIndexCR - vec2(sourceFloorCR);

          float top = topLeft + (topRight - topLeft) * fracCR.x;
          float bottom = bottomLeft + (bottomRight - bottomLeft) * fracCR.x;
          float newValue = top + (bottom - top) * fracCR.y;
          setOutput(newValue);
        } else {
          // Compute the coordinators of nearest neighbor point.
          ivec2 sourceNearestCR = ivec2(floor(
            sourceFracIndexCR + vec2(0.5,0.5)));
          float newValue = getImage(b, sourceNearestCR.y, sourceNearestCR.x, d);
          setOutput(newValue);
        }
      }
    `}return a})();return Qa.CropAndResizeProgram=r,Qa}var Ja={},pl;function _p(){if(pl)return Ja;pl=1;/**
 * @license
 * Copyright 2018 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(Ja,"__esModule",{value:!0});var r=gr(),a=(function(){function t(o,d,l){this.variableNames=["x"],this.outputShape=o;var s=o.length,f=o[o.length-1],c=l?"<":">";this.userCode=`
      int getIndex(int i) {
        `+(l?"return "+f+" -i - 1;":"return i;")+`
      }

      void main() {
        `+r.getCoordsDataType(s)+` coords = getOutputCoords();
        int end = `+e(s,"coords")+`;
        float val = 0.0;
        for (int i = `+f+` - 1; i >= 0; i -= 1) {
          int idx = getIndex(i);
          if (idx `+c+` end) {
            continue;
          }
          if (idx == end && `+d+`) {
            continue;
          }
          `+e(s,"coords")+` = idx;
          val += getX(`+n(s,"coords")+`);
        }
        setOutput(val);
      }
    `}return t})();Ja.CumSumProgram=a;function n(t,o){if(t===1)return""+o;if(t===2)return o+".x, "+o+".y";if(t===3)return o+".x, "+o+".y, "+o+".z";if(t===4)return o+".x, "+o+".y, "+o+".z, "+o+".w";throw Error("Cumulative sum for rank "+t+" is not yet supported")}function e(t,o){if(t===1)return""+o;if(t===2)return o+".y";if(t===3)return o+".z";if(t===4)return o+".w";throw Error("Cumulative sum for rank "+t+" is not yet supported")}return Ja}var Za={},ml;function bp(){if(ml)return Za;ml=1;/**
 * @license
 * Copyright 2019 Google LLC. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(Za,"__esModule",{value:!0});var r=Zr(),a=rn(),n=Jr(),e=(function(){function t(o){this.variableNames=["A"],this.packedInputs=!1,this.packedOutput=!0,this.outPackingScheme=n.PackingScheme.DENSE;var d=n.getDenseTexShape(o),l=r.getGlslDifferences();this.outputShape=o,this.userCode=`
      ivec3 outCoordsFromFlatIndex(int index) {
        `+a.getLogicalCoordinatesFromFlatIndex(["r","c","d"],o)+`
        return ivec3(r, c, d);
      }

      void main() {
        ivec2 resTexRC = ivec2(resultUV.yx *
          vec2(`+d[0]+", "+d[1]+`));
        int index = 4 * (resTexRC.x * `+d[1]+` + resTexRC.y);

        vec4 result = vec4(0.);

        for (int i=0; i<4; i++) {
          int flatIndex = index + i;
          ivec3 rc = outCoordsFromFlatIndex(flatIndex);
          result[i] = getA(rc.x, rc.y, rc.z);
        }

        `+l.output+` = result;
      }
    `}return t})();return Za.DecodeMatrixProgram=e,Za}var eo={},gl;function xp(){if(gl)return eo;gl=1;/**
 * @license
 * Copyright 2019 Google LLC. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(eo,"__esModule",{value:!0});var r=Zr(),a=rn(),n=Jr(),e=(function(){function t(o){this.variableNames=["A"],this.packedInputs=!0,this.packedOutput=!0,this.outPackingScheme=n.PackingScheme.DENSE;var d=n.getDenseTexShape(o),l=r.getGlslDifferences();this.outputShape=o,this.userCode=`
      ivec3 outCoordsFromFlatIndex(int index) {
        `+a.getLogicalCoordinatesFromFlatIndex(["r","c","d"],o)+`
        return ivec3(r, c, d);
      }

      void main() {
        ivec2 resTexRC = ivec2(resultUV.yx *
          vec2(`+d[0]+", "+d[1]+`));
        int index = 4 * (resTexRC.x * `+d[1]+` + resTexRC.y);

        vec4 result = vec4(0.);

        for (int i=0; i<4; i++) {
          int flatIndex = index + i;
          ivec3 rc = outCoordsFromFlatIndex(flatIndex);
          result[i] = getChannel(getA(rc.x, rc.y, rc.z), vec2(rc.y, rc.z));
        }

        `+l.output+` = result;
      }
    `}return t})();return eo.DecodeMatrixPackedProgram=e,eo}var ro={},yl;function wp(){if(yl)return ro;yl=1;/**
 * @license
 * Copyright 2018 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(ro,"__esModule",{value:!0});var r=(function(){function a(n,e,t){this.variableNames=["x"],this.outputShape=[],this.outputShape=n,this.blockSize=e,this.dataFormat=t,this.userCode=`
    void main() {
      ivec4 coords = getOutputCoords();
      int b = coords[0];
      int h = `+this.getHeightCoordString()+`;
      int w = `+this.getWidthCoordString()+`;
      int d = `+this.getDepthCoordString()+`;

      int in_h = h / `+e+`;
      int offset_h = imod(h, `+e+`);
      int in_w = w / `+e+`;
      int offset_w = imod(w, `+e+`);
      int offset_d = (offset_h * `+e+` + offset_w) *
        `+this.getOutputDepthSize()+`;
      int in_d = d + offset_d;

      float result = `+this.getInputSamplingString()+`;
      setOutput(result);
    }
  `}return a.prototype.getHeightCoordString=function(){return this.dataFormat==="NHWC"?"coords[1]":"coords[2]"},a.prototype.getWidthCoordString=function(){return this.dataFormat==="NHWC"?"coords[2]":"coords[3]"},a.prototype.getDepthCoordString=function(){return this.dataFormat==="NHWC"?"coords[3]":"coords[1]"},a.prototype.getOutputDepthSize=function(){return this.dataFormat==="NHWC"?this.outputShape[3]:this.outputShape[1]},a.prototype.getInputSamplingString=function(){return this.dataFormat==="NHWC"?"getX(b, in_h, in_w, in_d)":"getX(b, in_d, in_h, in_w)"},a})();return ro.DepthToSpaceProgram=r,ro}var to={},_l;function Ep(){if(_l)return to;_l=1;/**
 * @license
 * Copyright 2019 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(to,"__esModule",{value:!0});var r=(function(){function a(n){this.variableNames=["X"],this.outputShape=[n,n],this.userCode=`
      void main() {
          ivec2 coords = getOutputCoords();
          float val = coords[0] == coords[1] ? getX(coords[0]) : 0.0;
          setOutput(val);
      }
    `}return a})();return to.DiagProgram=r,to}var no={},bl;function Tp(){if(bl)return no;bl=1;/**
 * @license
 * Copyright 2018 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(no,"__esModule",{value:!0});var r=Zr(),a=rn(),n=Jr(),e=(function(){function t(o){this.variableNames=["A"],this.outTexUsage=n.TextureUsage.DOWNLOAD;var d=r.getGlslDifferences();this.outputShape=o,this.userCode=`
      `+a.ENCODE_FLOAT_SNIPPET+`

      void main() {
        float x = getAAtOutCoords();
        `+d.output+` = encode_float(x);
      }
    `}return t})();return no.EncodeFloatProgram=e,no}var ao={},xl;function Sp(){if(xl)return ao;xl=1;/**
 * @license
 * Copyright 2018 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(ao,"__esModule",{value:!0});var r=Zr(),a=rn(),n=Jr(),e=(function(){function t(o){this.variableNames=["A"],this.packedInputs=!0,this.packedOutput=!1,this.outTexUsage=n.TextureUsage.DOWNLOAD;var d=r.getGlslDifferences();this.outputShape=o,this.userCode=`
      `+a.ENCODE_FLOAT_SNIPPET+`

      void main() {
        ivec3 coords = getOutputCoords();
        float x = getChannel(getAAtOutCoords(), vec2(coords.y, coords.z));
        `+d.output+` = encode_float(x);
      }
    `}return t})();return ao.EncodeFloatPackedProgram=e,ao}var oo={},wl;function Cp(){if(wl)return oo;wl=1;/**
 * @license
 * Copyright 2018 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(oo,"__esModule",{value:!0});var r=Zr(),a=rn(),n=(function(){function e(t,o,d){d===void 0&&(d=!1),this.variableNames=["A"];var l=r.getGlslDifferences(),s=o[0],f=o[1];this.outputShape=t;var c="result";d&&(c="floor(result * 255. + 0.5)"),this.userCode=`
      `+a.getFlatIndexFrom3D(t)+`

      void main() {
        ivec3 coords = getOutputCoords();

        int flatIndex = getFlatIndex(coords);
        int offset = imod(flatIndex, 4);

        flatIndex = idiv(flatIndex, 4, 1.);
        
        int r = flatIndex / `+f+`;
        int c = imod(flatIndex, `+f+`);
        vec2 uv = (vec2(c, r) + halfCR) / vec2(`+f+".0, "+s+`.0);
        vec4 values = `+l.texture2D+`(A, uv);

        float result;

        if(offset == 0) {
          result = values[0];
        } else if(offset == 1) {
          result = values[1];
        } else if(offset == 2) {
          result = values[2];
        } else {
          result = values[3];
        }

        `+l.output+" = vec4("+c+`, 0., 0., 0.);
      }
    `}return e})();return oo.EncodeMatrixProgram=n,oo}var io={},El;function Pp(){if(El)return io;El=1;/**
 * @license
 * Copyright 2018 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(io,"__esModule",{value:!0});var r=Zr(),a=rn(),n=(function(){function e(t,o,d){d===void 0&&(d=!1),this.variableNames=["A"],this.packedInputs=!1,this.packedOutput=!0;var l=r.getGlslDifferences(),s=o[0],f=o[1];this.outputShape=t;var c="",i="result";d&&(i="floor(result * 255. + 0.5)");for(var u=0;u<=1;u++)for(var b=0;b<=1;b++){var v=u*2+b;c+=`
          localCoords = coords;
          if(localCoords[2] + `+b+" < "+t[2]+`) {
            localCoords[2] += `+b+`;
            if(localCoords[1] + `+u+" < "+t[1]+`) {
              localCoords[1] += `+u+`;

              flatIndex = getFlatIndex(localCoords);
              offset = imod(flatIndex, 4);

              flatIndex = idiv(flatIndex, 4, 1.);

              r = flatIndex / `+f+`;
              c = imod(flatIndex, `+f+`);
              uv = (vec2(c, r) + halfCR) / vec2(`+f+".0, "+s+`.0);
              values = `+l.texture2D+`(A, uv);

              if(offset == 0) {
                result[`+v+`] = values[0];
              } else if(offset == 1) {
                result[`+v+`] = values[1];
              } else if(offset == 2) {
                result[`+v+`] = values[2];
              } else {
                result[`+v+`] = values[3];
              }
            }
          }
        `}this.userCode=`
      `+a.getFlatIndexFrom3D(t)+`

      void main() {
        ivec3 coords = getOutputCoords();

        vec4 result = vec4(0.);
        int flatIndex, r, c, offset;
        ivec3 localCoords;
        vec2 uv;
        vec4 values;

        `+c+`

        `+l.output+" = "+i+`;
      }
    `}return e})();return io.EncodeMatrixPackedProgram=n,io}var ca={},Tl;function Sl(){if(Tl)return ca;Tl=1;/**
 * @license
 * Copyright 2018 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(ca,"__esModule",{value:!0}),ca.COMPLEX_FFT={REAL:"return real * expR - imag * expI;",IMAG:"return real * expI + imag * expR;"};var r=(function(){function a(n,e,t){this.variableNames=["real","imag"];var o=e[1];this.outputShape=e;var d=t?"2.0 * "+Math.PI:"-2.0 * "+Math.PI,l=t?o+".0":"1.0";this.userCode=`
      const float exponentMultiplier = `+d+`;

      float unaryOpComplex(float real, float expR, float imag, float expI) {
        `+n+`
      }

      float mulMatDFT(int batch, int index) {
        float indexRatio = float(index) / float(`+o+`);
        float exponentMultiplierTimesIndexRatio =
            exponentMultiplier * indexRatio;

        float result = 0.0;

        for (int i = 0; i < `+o+`; i++) {
          // x = (-2|2 * PI / N) * index * i;
          float x = exponentMultiplierTimesIndexRatio * float(i);
          float expR = cos(x);
          float expI = sin(x);
          float real = getReal(batch, i);
          float imag = getImag(batch, i);

          result +=
              unaryOpComplex(real, expR, imag, expI) / `+l+`;
        }

        return result;
      }

      void main() {
        ivec2 coords = getOutputCoords();
        setOutput(mulMatDFT(coords[0], coords[1]));
      }
    `}return a})();return ca.FFTProgram=r,ca}var so={},Cl;function Dp(){if(Cl)return so;Cl=1;/**
 * @license
 * Copyright 2019 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(so,"__esModule",{value:!0});var r=(function(){function a(n,e){this.outputShape=[],this.variableNames=["x"],this.outputShape=n,this.userCode=`
      uniform float value;
      void main() {
        // Input can be obtained from uniform value.
        setOutput(value);
      }
    `}return a.prototype.getCustomSetupFunc=function(n){var e=this;return function(t,o){e.valueLoc==null&&(e.valueLoc=t.getUniformLocationNoThrow(o,"value")),t.gl.uniform1f(e.valueLoc,n)}},a})();return so.FillProgram=r,so}var uo={},Pl;function kp(){if(Pl)return uo;Pl=1;/**
 * @license
 * Copyright 2017 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(uo,"__esModule",{value:!0});var r=gr(),a=(function(){function e(t,o,d){this.variableNames=["A","indices"];var l=t.slice();l[d]=o,this.outputShape=l,this.rank=l.length;var s=r.getCoordsDataType(this.rank),f=n(t,d);this.userCode=`
      void main() {
        `+s+` resRC = getOutputCoords();
        setOutput(getA(`+f+`));
      }
    `}return e})();uo.GatherProgram=a;function n(e,t){var o=e.length;if(o>4)throw Error("Gather for rank "+o+" is not yet supported");if(o===1)return"int(getIndices(resRC))";for(var d=["resRC.x","resRC.y","resRC.z","resRC.w"],l=[],s=0;s<e.length;s++)s===t?l.push("int(getIndices("+d[s]+"))"):l.push(""+d[s]);return l.join()}return uo}var co={},Dl;function Ap(){if(Dl)return co;Dl=1,Object.defineProperty(co,"__esModule",{value:!0});var r=gr(),a=(function(){function n(e,t,o){this.sliceDim=e,this.strides=t,this.variableNames=["x","indices"],this.outputShape=o;var d=r.getCoordsDataType(t.length),l=r.getCoordsDataType(o.length),s=this.sliceDim>1?"strides[j]":"strides";this.userCode=`
        `+d+" strides = "+d+"("+this.strides+`);
         void main() {
          `+l+` coords = getOutputCoords();
          int flattenIndex = 0;
          for (int j = 0; j < `+this.sliceDim+`; j++) {
            int index = round(getIndices(coords[0], j));
            flattenIndex += index * `+s+`;
          }
          setOutput(getX(flattenIndex, coords[1]));
        }
      `}return n})();return co.GatherNDProgram=a,co}var Tt={},_r={},kl;function ph(){if(kl)return _r;kl=1;/**
 * @license
 * Copyright 2017 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(_r,"__esModule",{value:!0});var r=Zr(),a=Jr(),n=ba();function e(p,x){var w=r.getGlslDifferences(),S=w.version+`
    precision highp float;
    `+w.attribute+` vec3 clipSpacePos;
    `+w.attribute+` vec2 uv;
    `+w.varyingVs+` vec2 resultUV;

    void main() {
      gl_Position = vec4(clipSpacePos, 1);
      resultUV = uv;
    }`;return n.createVertexShader(p,x,S)}_r.createVertexShader=e;function t(p,x){var w=new Float32Array([-1,1,0,0,1,-1,-1,0,0,0,1,1,0,1,1,1,-1,0,1,0]);return n.createStaticVertexBuffer(p,x,w)}_r.createVertexBuffer=t;function o(p,x){var w=new Uint16Array([0,1,2,2,1,3]);return n.createStaticIndexBuffer(p,x,w)}_r.createIndexBuffer=o;function d(p,x,w,S,T,C,R){n.validateTextureSize(w,S);var N=n.createTexture(p,x),W=p.TEXTURE_2D;return n.callAndCheck(p,x,function(){return p.bindTexture(W,N)}),n.callAndCheck(p,x,function(){return p.texParameteri(W,p.TEXTURE_WRAP_S,p.CLAMP_TO_EDGE)}),n.callAndCheck(p,x,function(){return p.texParameteri(W,p.TEXTURE_WRAP_T,p.CLAMP_TO_EDGE)}),n.callAndCheck(p,x,function(){return p.texParameteri(W,p.TEXTURE_MIN_FILTER,p.NEAREST)}),n.callAndCheck(p,x,function(){return p.texParameteri(W,p.TEXTURE_MAG_FILTER,p.NEAREST)}),n.callAndCheck(p,x,function(){return p.texImage2D(W,0,T,w,S,0,C,R,null)}),n.callAndCheck(p,x,function(){return p.bindTexture(p.TEXTURE_2D,null)}),N}function l(p,x,w,S,T){var C=a.getUnpackedMatrixTextureShapeWidthHeight(w,S),R=C[0],N=C[1];return d(p,x,R,N,T.internalFormatFloat,T.textureFormatFloat,p.FLOAT)}_r.createFloat32MatrixTexture=l;function s(p,x,w,S,T){var C=a.getUnpackedMatrixTextureShapeWidthHeight(w,S),R=C[0],N=C[1];return d(p,x,R,N,T.internalFormatHalfFloat,T.textureFormatFloat,T.textureTypeHalfFloat)}_r.createFloat16MatrixTexture=s;function f(p,x,w,S,T){var C=a.getUnpackedMatrixTextureShapeWidthHeight(w,S),R=C[0],N=C[1];return d(p,x,R,N,p.RGBA,p.RGBA,p.UNSIGNED_BYTE)}_r.createUnsignedBytesMatrixTexture=f;function c(p,x,w,S,T){var C=a.getPackedMatrixTextureShapeWidthHeight(w,S),R=C[0],N=C[1];return d(p,x,R,N,T.internalFormatPackedFloat,p.RGBA,p.FLOAT)}_r.createPackedMatrixTexture=c;function i(p,x,w,S,T){var C=a.getPackedMatrixTextureShapeWidthHeight(w,S),R=C[0],N=C[1];return d(p,x,R,N,T.internalFormatPackedHalfFloat,p.RGBA,T.textureTypeHalfFloat)}_r.createFloat16PackedMatrixTexture=i;function u(p,x,w,S){var T=0,C=12,R=20;n.callAndCheck(p,x,function(){return p.bindBuffer(p.ARRAY_BUFFER,S)});var N=n.bindVertexBufferToProgramAttribute(p,x,w,"clipSpacePos",S,3,R,T);return N&&n.bindVertexBufferToProgramAttribute(p,x,w,"uv",S,2,R,C)}_r.bindVertexProgramAttributeStreams=u;function b(p,x,w,S,T,C,R){n.callAndCheck(p,x,function(){return p.bindTexture(p.TEXTURE_2D,w)});var N,W,j;C instanceof Uint8Array?(N=new Uint8Array(S*T*4),W=p.UNSIGNED_BYTE,j=p.RGBA):(N=new Float32Array(S*T*4),W=p.FLOAT,j=R.internalFormatPackedFloat),N.set(C),n.callAndCheck(p,x,function(){return p.texImage2D(p.TEXTURE_2D,0,j,S,T,0,p.RGBA,W,N)}),n.callAndCheck(p,x,function(){return p.bindTexture(p.TEXTURE_2D,null)})}_r.uploadDenseMatrixToTexture=b;function v(p,x,w,S){n.callAndCheck(p,x,function(){return p.bindTexture(p.TEXTURE_2D,w)}),S.data instanceof Uint8Array?n.callAndCheck(p,x,function(){return p.texImage2D(p.TEXTURE_2D,0,p.RGBA,S.width,S.height,0,p.RGBA,p.UNSIGNED_BYTE,S.data)}):n.callAndCheck(p,x,function(){return p.texImage2D(p.TEXTURE_2D,0,p.RGBA,p.RGBA,p.UNSIGNED_BYTE,S)}),n.callAndCheck(p,x,function(){return p.bindTexture(p.TEXTURE_2D,null)})}_r.uploadPixelDataToTexture=v;function g(p,x,w,S,T){var C=p.createBuffer();n.callAndCheck(p,x,function(){return p.bindBuffer(p.PIXEL_PACK_BUFFER,C)});var R=4,N=4,W=R*N*w*S;return n.callAndCheck(p,x,function(){return p.bufferData(p.PIXEL_PACK_BUFFER,W,p.STREAM_READ)}),n.callAndCheck(p,x,function(){return p.readPixels(0,0,S,w,p.RGBA,p.FLOAT,0)}),n.callAndCheck(p,x,function(){return p.bindBuffer(p.PIXEL_PACK_BUFFER,null)}),C}_r.createBufferFromOutputTexture=g;function m(p,x,w){var S=p,T=new Float32Array(w);return S.bindBuffer(S.PIXEL_PACK_BUFFER,x),S.getBufferSubData(S.PIXEL_PACK_BUFFER,0,T),S.bindBuffer(S.PIXEL_PACK_BUFFER,null),T}_r.downloadFloat32MatrixFromBuffer=m;function y(p,x,w,S,T){var C=a.getUnpackedMatrixTextureShapeWidthHeight(w,S),R=C[0],N=C[1],W=4,j=new Uint8Array(a.getUnpackedArraySizeFromMatrixSize(w*S,W));return n.callAndCheck(p,x,function(){return p.readPixels(0,0,R,N,T.downloadTextureFormat,p.UNSIGNED_BYTE,j)}),new Float32Array(j.buffer)}_r.downloadByteEncodedFloatMatrixFromOutputTexture=y;function h(p,x,w,S,T,C,R,N){var W=p,j=new Float32Array(a.getPackedRGBAArraySizeFromMatrixShape(C,R));return W.bindBuffer(W.PIXEL_PACK_BUFFER,x),W.getBufferSubData(W.PIXEL_PACK_BUFFER,0,j),W.bindBuffer(W.PIXEL_PACK_BUFFER,null),j}_r.downloadPackedMatrixFromBuffer=h;function _(p,x,w,S){var T=new Float32Array(w*S*4);return n.callAndCheck(p,x,function(){return p.readPixels(0,0,S,w,p.RGBA,p.FLOAT,T)}),T}return _r.downloadMatrixFromPackedOutputTexture=_,_r}var Al;function mh(){if(Al)return Tt;Al=1;/**
 * @license
 * Copyright 2017 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */var r=Tt&&Tt.__awaiter||function(c,i,u,b){return new(u||(u=Promise))(function(v,g){function m(_){try{h(b.next(_))}catch(p){g(p)}}function y(_){try{h(b.throw(_))}catch(p){g(p)}}function h(_){_.done?v(_.value):new u(function(p){p(_.value)}).then(m,y)}h((b=b.apply(c,i||[])).next())})},a=Tt&&Tt.__generator||function(c,i){var u={label:0,sent:function(){if(g[0]&1)throw g[1];return g[1]},trys:[],ops:[]},b,v,g,m;return m={next:y(0),throw:y(1),return:y(2)},typeof Symbol=="function"&&(m[Symbol.iterator]=function(){return this}),m;function y(_){return function(p){return h([_,p])}}function h(_){if(b)throw new TypeError("Generator is already executing.");for(;u;)try{if(b=1,v&&(g=_[0]&2?v.return:_[0]?v.throw||((g=v.return)&&g.call(v),0):v.next)&&!(g=g.call(v,_[1])).done)return g;switch(v=0,g&&(_=[_[0]&2,g.value]),_[0]){case 0:case 1:g=_;break;case 4:return u.label++,{value:_[1],done:!1};case 5:u.label++,v=_[1],_=[0];continue;case 7:_=u.ops.pop(),u.trys.pop();continue;default:if(g=u.trys,!(g=g.length>0&&g[g.length-1])&&(_[0]===6||_[0]===2)){u=0;continue}if(_[0]===3&&(!g||_[1]>g[0]&&_[1]<g[3])){u.label=_[1];break}if(_[0]===6&&u.label<g[1]){u.label=g[1],g=_;break}if(g&&u.label<g[2]){u.label=g[2],u.ops.push(_);break}g[2]&&u.ops.pop(),u.trys.pop();continue}_=i.call(c,u)}catch(p){_=[6,p],v=0}finally{b=g=0}if(_[0]&5)throw _[1];return{value:_[0]?_[1]:void 0,done:!0}}};Object.defineProperty(Tt,"__esModule",{value:!0});var n=sr(),e=Pe(),t=Li(),o=ph(),d=Jr(),l=ba(),s=(function(){function c(i){this.outputTexture=null,this.program=null,this.disposed=!1,this.vertexAttrsAreBound=!1,this.itemsToPoll=[];var u=n.env().getNumber("WEBGL_VERSION");i!=null?(this.gl=i,t.setWebGLContext(u,i)):this.gl=t.getWebGLContext(u);var b="WEBGL_color_buffer_float",v="EXT_color_buffer_half_float";if(n.env().getNumber("WEBGL_VERSION")===1){var g="OES_texture_float",m="OES_texture_half_float";if(this.textureFloatExtension=l.getExtensionOrThrow(this.gl,this.debug,g),l.hasExtension(this.gl,m))this.textureHalfFloatExtension=l.getExtensionOrThrow(this.gl,this.debug,m);else if(n.env().get("WEBGL_FORCE_F16_TEXTURES"))throw new Error("GL context does not support half float textures, yet the environment flag WEBGL_FORCE_F16_TEXTURES is set to true.");if(this.colorBufferFloatExtension=this.gl.getExtension(b),l.hasExtension(this.gl,v))this.colorBufferHalfFloatExtension=l.getExtensionOrThrow(this.gl,this.debug,v);else if(n.env().get("WEBGL_FORCE_F16_TEXTURES"))throw new Error("GL context does not support color renderable half floats, yet the environment flag WEBGL_FORCE_F16_TEXTURES is set to true.")}else if(b="EXT_color_buffer_float",l.hasExtension(this.gl,b))this.colorBufferFloatExtension=this.gl.getExtension(b);else if(l.hasExtension(this.gl,v))this.colorBufferHalfFloatExtension=this.gl.getExtension(v);else throw new Error("GL context does not support color renderable floats");this.vertexBuffer=o.createVertexBuffer(this.gl,this.debug),this.indexBuffer=o.createIndexBuffer(this.gl,this.debug),this.framebuffer=l.createFramebuffer(this.gl,this.debug),this.textureConfig=d.getTextureConfig(this.gl,this.textureHalfFloatExtension)}return Object.defineProperty(c.prototype,"debug",{get:function(){return n.env().getBool("DEBUG")},enumerable:!0,configurable:!0}),c.prototype.dispose=function(){var i=this;if(!this.disposed){this.program!=null&&console.warn("Disposing a GPGPUContext that still has a bound WebGLProgram. This is probably a resource leak, delete the program with GPGPUContext.deleteProgram before disposing."),this.outputTexture!=null&&console.warn("Disposing a GPGPUContext that still has a bound output matrix texture.  This is probably a resource leak, delete the output matrix texture with GPGPUContext.deleteMatrixTexture before disposing.");var u=this.gl;l.callAndCheck(u,this.debug,function(){return u.finish()}),l.callAndCheck(u,this.debug,function(){return u.bindFramebuffer(u.FRAMEBUFFER,null)}),l.callAndCheck(u,this.debug,function(){return u.deleteFramebuffer(i.framebuffer)}),l.callAndCheck(u,this.debug,function(){return u.bindBuffer(u.ARRAY_BUFFER,null)}),l.callAndCheck(u,this.debug,function(){return u.bindBuffer(u.ELEMENT_ARRAY_BUFFER,null)}),l.callAndCheck(u,this.debug,function(){return u.deleteBuffer(i.indexBuffer)}),this.disposed=!0}},c.prototype.createFloat32MatrixTexture=function(i,u){return this.throwIfDisposed(),o.createFloat32MatrixTexture(this.gl,this.debug,i,u,this.textureConfig)},c.prototype.createFloat16MatrixTexture=function(i,u){return this.throwIfDisposed(),o.createFloat16MatrixTexture(this.gl,this.debug,i,u,this.textureConfig)},c.prototype.createUnsignedBytesMatrixTexture=function(i,u){return this.throwIfDisposed(),o.createUnsignedBytesMatrixTexture(this.gl,this.debug,i,u,this.textureConfig)},c.prototype.uploadPixelDataToTexture=function(i,u){this.throwIfDisposed(),o.uploadPixelDataToTexture(this.gl,this.debug,i,u)},c.prototype.uploadDenseMatrixToTexture=function(i,u,b,v){this.throwIfDisposed(),o.uploadDenseMatrixToTexture(this.gl,this.debug,i,u,b,v,this.textureConfig)},c.prototype.createFloat16PackedMatrixTexture=function(i,u){return this.throwIfDisposed(),o.createFloat16PackedMatrixTexture(this.gl,this.debug,i,u,this.textureConfig)},c.prototype.createPackedMatrixTexture=function(i,u){return this.throwIfDisposed(),o.createPackedMatrixTexture(this.gl,this.debug,i,u,this.textureConfig)},c.prototype.deleteMatrixTexture=function(i){var u=this;this.throwIfDisposed(),this.outputTexture===i&&(l.unbindColorTextureFromFramebuffer(this.gl,this.debug,this.framebuffer),this.outputTexture=null),l.callAndCheck(this.gl,this.debug,function(){return u.gl.deleteTexture(i)})},c.prototype.downloadByteEncodedFloatMatrixFromOutputTexture=function(i,u,b){var v=this;return this.downloadMatrixDriver(i,function(){return o.downloadByteEncodedFloatMatrixFromOutputTexture(v.gl,v.debug,u,b,v.textureConfig)})},c.prototype.downloadPackedMatrixFromBuffer=function(i,u,b,v,g,m){return o.downloadPackedMatrixFromBuffer(this.gl,i,u,b,v,g,m,this.textureConfig)},c.prototype.downloadFloat32MatrixFromBuffer=function(i,u){return o.downloadFloat32MatrixFromBuffer(this.gl,i,u)},c.prototype.createBufferFromTexture=function(i,u,b){this.bindTextureToFrameBuffer(i);var v=o.createBufferFromOutputTexture(this.gl,this.debug,u,b,this.textureConfig);return this.unbindTextureToFrameBuffer(),v},c.prototype.createAndWaitForFence=function(){var i=this.createFence(this.gl);return this.pollFence(i)},c.prototype.createFence=function(i){var u=this,b,v;if(n.env().getBool("WEBGL_FENCE_API_ENABLED")){var g=i,m=g.fenceSync(g.SYNC_GPU_COMMANDS_COMPLETE,0);i.flush(),v=function(){var y=g.clientWaitSync(m,0,0);return y===g.ALREADY_SIGNALED||y===g.CONDITION_SATISFIED},b=m}else n.env().getNumber("WEBGL_DISJOINT_QUERY_TIMER_EXTENSION_VERSION")>0?(b=this.beginQuery(),this.endQuery(),v=function(){return u.isQueryAvailable(b,n.env().getNumber("WEBGL_DISJOINT_QUERY_TIMER_EXTENSION_VERSION"))}):v=function(){return!0};return{query:b,isFencePassed:v}},c.prototype.downloadMatrixFromPackedTexture=function(i,u,b){var v=this;return this.downloadMatrixDriver(i,function(){return o.downloadMatrixFromPackedOutputTexture(v.gl,v.debug,u,b)})},c.prototype.createProgram=function(i){this.throwIfDisposed();var u=this.gl,b=l.createFragmentShader(u,this.debug,i),v=o.createVertexShader(u,this.debug),g=l.createProgram(u,this.debug);return l.callAndCheck(u,this.debug,function(){return u.attachShader(g,v)}),l.callAndCheck(u,this.debug,function(){return u.attachShader(g,b)}),l.linkProgram(u,this.debug,g),this.debug&&l.validateProgram(u,this.debug,g),this.vertexAttrsAreBound||(this.setProgram(g),this.vertexAttrsAreBound=o.bindVertexProgramAttributeStreams(u,this.debug,this.program,this.vertexBuffer)),g},c.prototype.deleteProgram=function(i){var u=this;this.throwIfDisposed(),i===this.program&&(this.program=null),i!=null&&l.callAndCheck(this.gl,this.debug,function(){return u.gl.deleteProgram(i)})},c.prototype.setProgram=function(i){var u=this;this.throwIfDisposed(),this.program=i,this.program!=null&&this.debug&&l.validateProgram(this.gl,this.debug,this.program),l.callAndCheck(this.gl,this.debug,function(){return u.gl.useProgram(i)})},c.prototype.getUniformLocation=function(i,u,b){return b===void 0&&(b=!0),this.throwIfDisposed(),b?l.getProgramUniformLocationOrThrow(this.gl,this.debug,i,u):l.getProgramUniformLocation(this.gl,i,u)},c.prototype.getAttributeLocation=function(i,u){var b=this;return this.throwIfDisposed(),l.callAndCheck(this.gl,this.debug,function(){return b.gl.getAttribLocation(i,u)})},c.prototype.getUniformLocationNoThrow=function(i,u){return this.throwIfDisposed(),this.gl.getUniformLocation(i,u)},c.prototype.setInputMatrixTexture=function(i,u,b){this.throwIfDisposed(),this.throwIfNoProgram(),l.bindTextureToProgramUniformSampler(this.gl,this.debug,this.program,i,u,b)},c.prototype.setOutputMatrixTexture=function(i,u,b){this.setOutputMatrixTextureDriver(i,b,u)},c.prototype.setOutputPackedMatrixTexture=function(i,u,b){this.throwIfDisposed();var v=d.getPackedMatrixTextureShapeWidthHeight(u,b),g=v[0],m=v[1];this.setOutputMatrixTextureDriver(i,g,m)},c.prototype.setOutputMatrixWriteRegion=function(i,u,b,v){this.setOutputMatrixWriteRegionDriver(b,i,v,u)},c.prototype.setOutputPackedMatrixWriteRegion=function(i,u,b,v){throw new Error("setOutputPackedMatrixWriteRegion not implemented.")},c.prototype.debugValidate=function(){this.program!=null&&l.validateProgram(this.gl,this.debug,this.program),l.validateFramebuffer(this.gl)},c.prototype.executeProgram=function(){this.throwIfDisposed(),this.throwIfNoProgram();var i=this.gl;this.debug&&this.debugValidate(),l.callAndCheck(i,this.debug,function(){return i.drawElements(i.TRIANGLES,6,i.UNSIGNED_SHORT,0)})},c.prototype.blockUntilAllProgramsCompleted=function(){var i=this;this.throwIfDisposed(),l.callAndCheck(this.gl,this.debug,function(){return i.gl.finish()})},c.prototype.getQueryTimerExtension=function(){return this.disjointQueryTimerExtension==null&&(this.disjointQueryTimerExtension=l.getExtensionOrThrow(this.gl,this.debug,n.env().getNumber("WEBGL_DISJOINT_QUERY_TIMER_EXTENSION_VERSION")===2?"EXT_disjoint_timer_query_webgl2":"EXT_disjoint_timer_query")),this.disjointQueryTimerExtension},c.prototype.getQueryTimerExtensionWebGL2=function(){return this.getQueryTimerExtension()},c.prototype.getQueryTimerExtensionWebGL1=function(){return this.getQueryTimerExtension()},c.prototype.beginQuery=function(){if(n.env().getNumber("WEBGL_DISJOINT_QUERY_TIMER_EXTENSION_VERSION")===2){var i=this.gl,u=this.getQueryTimerExtensionWebGL2(),b=i.createQuery();return i.beginQuery(u.TIME_ELAPSED_EXT,b),b}var v=this.getQueryTimerExtensionWebGL1(),g=v.createQueryEXT();return v.beginQueryEXT(v.TIME_ELAPSED_EXT,g),g},c.prototype.endQuery=function(){if(n.env().getNumber("WEBGL_DISJOINT_QUERY_TIMER_EXTENSION_VERSION")===2){var i=this.gl,u=this.getQueryTimerExtensionWebGL2();i.endQuery(u.TIME_ELAPSED_EXT);return}var b=this.getQueryTimerExtensionWebGL1();b.endQueryEXT(b.TIME_ELAPSED_EXT)},c.prototype.waitForQueryAndGetTime=function(i){return r(this,void 0,void 0,function(){var u=this;return a(this,function(b){switch(b.label){case 0:return[4,e.repeatedTry(function(){return u.disposed||u.isQueryAvailable(i,n.env().getNumber("WEBGL_DISJOINT_QUERY_TIMER_EXTENSION_VERSION"))})];case 1:return b.sent(),[2,this.getQueryTime(i,n.env().getNumber("WEBGL_DISJOINT_QUERY_TIMER_EXTENSION_VERSION"))]}})})},c.prototype.getQueryTime=function(i,u){if(u===0)return null;if(u===2){var b=this.gl,v=b.getQueryParameter(i,b.QUERY_RESULT);return v/1e6}else{var g=this.getQueryTimerExtensionWebGL1(),v=g.getQueryObjectEXT(i,g.QUERY_RESULT_EXT);return v/1e6}},c.prototype.isQueryAvailable=function(i,u){if(u===0)return!0;if(u===2){var b=this.gl,v=this.getQueryTimerExtensionWebGL2(),g=b.getQueryParameter(i,b.QUERY_RESULT_AVAILABLE);return this.disjoint==null&&(this.disjoint=this.gl.getParameter(v.GPU_DISJOINT_EXT)),g&&!this.disjoint}else{var v=this.getQueryTimerExtensionWebGL1(),g=v.getQueryObjectEXT(i,v.QUERY_RESULT_AVAILABLE_EXT);return this.disjoint==null&&(this.disjoint=this.gl.getParameter(v.GPU_DISJOINT_EXT)),g&&!this.disjoint}},c.prototype.pollFence=function(i){var u=this;return new Promise(function(b){u.addItemToPoll(function(){return i.isFencePassed()},function(){return b()})})},c.prototype.pollItems=function(){for(var i=f(this.itemsToPoll.map(function(v){return v.isDoneFn})),u=0;u<=i;++u){var b=this.itemsToPoll[u].resolveFn;b()}this.itemsToPoll=this.itemsToPoll.slice(i+1)},c.prototype.addItemToPoll=function(i,u){var b=this;this.itemsToPoll.push({isDoneFn:i,resolveFn:u}),!(this.itemsToPoll.length>1)&&e.repeatedTry(function(){return b.pollItems(),b.itemsToPoll.length===0})},c.prototype.bindTextureToFrameBuffer=function(i){this.throwIfDisposed(),l.bindColorTextureToFramebuffer(this.gl,this.debug,i,this.framebuffer),this.debug&&l.validateFramebuffer(this.gl)},c.prototype.unbindTextureToFrameBuffer=function(){this.outputTexture!=null?(l.bindColorTextureToFramebuffer(this.gl,this.debug,this.outputTexture,this.framebuffer),this.debug&&l.validateFramebuffer(this.gl)):l.unbindColorTextureFromFramebuffer(this.gl,this.debug,this.framebuffer)},c.prototype.downloadMatrixDriver=function(i,u){this.bindTextureToFrameBuffer(i);var b=u();return this.unbindTextureToFrameBuffer(),b},c.prototype.setOutputMatrixTextureDriver=function(i,u,b){this.throwIfDisposed();var v=this.gl;l.bindColorTextureToFramebuffer(v,this.debug,i,this.framebuffer),this.debug&&l.validateFramebuffer(v),this.outputTexture=i,l.callAndCheck(v,this.debug,function(){return v.viewport(0,0,u,b)}),l.callAndCheck(v,this.debug,function(){return v.scissor(0,0,u,b)})},c.prototype.setOutputMatrixWriteRegionDriver=function(i,u,b,v){var g=this;this.throwIfDisposed(),l.callAndCheck(this.gl,this.debug,function(){return g.gl.scissor(i,u,b,v)})},c.prototype.throwIfDisposed=function(){if(this.disposed)throw new Error("Attempted to use disposed GPGPUContext.")},c.prototype.throwIfNoProgram=function(){if(this.program==null)throw new Error("No GPU program is currently set.")},c})();Tt.GPGPUContext=s;function f(c){for(var i=0;i<c.length;++i){var u=c[i]();if(!u)break}return i-1}return Tt.linearSearchLastTrue=f,Tt}var kn={},Rl;function Rp(){if(Rl)return kn;Rl=1;/**
 * @license
 * Copyright 2017 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(kn,"__esModule",{value:!0});var r=sr(),a=Pe(),n=gr();function e(l,s,f,c){var i=s.userCode,u=f.map(function(S,T){var C={logicalShape:S.shape,texShape:S.isUniform?null:S.texData.texShape,isUniform:S.isUniform,isPacked:S.isUniform?!1:S.texData.isPacked,flatOffset:null};return S.texData!=null&&S.texData.slice!=null&&S.texData.slice.flatOffset>0&&(C.flatOffset=S.texData.slice.flatOffset),{name:s.variableNames[T],shapeInfo:C}}),b=u.map(function(S){return S.shapeInfo}),v={logicalShape:c.shape,texShape:c.texData.texShape,isUniform:!1,isPacked:c.texData.isPacked,flatOffset:null},g=n.makeShader(u,v,i,s.packedInputs),m=l.createProgram(g),y=null,h=l.getUniformLocation(m,"NAN",!1);r.env().getNumber("WEBGL_VERSION")===1&&(y=l.getUniformLocation(m,"INFINITY",!1));for(var _={},p=0;p<s.variableNames.length;p++){var x=s.variableNames[p],w=!1;_[x]=l.getUniformLocation(m,x,w),_["offset"+x]=l.getUniformLocation(m,"offset"+x,w)}return{program:s,source:g,webGLProgram:m,uniformLocations:_,inShapeInfos:b,outShapeInfo:v,infLoc:y,nanLoc:h}}kn.compileProgram=e;function t(l,s){if(l.length!==s.length)throw Error("Binary was compiled with "+l.length+" inputs, but "+("was executed with "+s.length+" inputs"));l.forEach(function(f,c){var i=f.logicalShape,u=s[c],b=u.shape;if(!a.arraysEqual(i,b))throw Error("Binary was compiled with different shapes than "+("the current args. Shapes "+i+" and "+b+" must match"));if(!(f.isUniform&&u.isUniform)){var v=f.texShape,g=u.isUniform?null:u.texData.texShape;if(!a.arraysEqual(v,g))throw Error("Binary was compiled with different texture shapes than the"+(" current args. Shape "+v+" and "+g+" must match"))}})}function o(l,s,f,c,i){t(s.inShapeInfos,f),t([s.outShapeInfo],[c]);var u=c.texData.texture,b=c.texData.texShape;c.texData.isPacked?l.setOutputPackedMatrixTexture(u,b[0],b[1]):l.setOutputMatrixTexture(u,b[0],b[1]),l.setProgram(s.webGLProgram),r.env().getNumber("WEBGL_VERSION")===1&&s.infLoc!==null&&l.gl.uniform1f(s.infLoc,1/0),s.nanLoc!==null&&l.gl.uniform1f(s.nanLoc,NaN),f.forEach(function(v,g){var m=s.program.variableNames[g],y=s.uniformLocations[m],h=s.uniformLocations["offset"+m];if(y!=null){if(v.isUniform){if(a.sizeFromShape(v.shape)<2)l.gl.uniform1f(y,v.uniformValues[0]);else{var _=v.uniformValues;_ instanceof Float32Array||(_=new Float32Array(_)),l.gl.uniform1fv(y,_)}return}v.texData.slice!=null&&h!=null&&l.gl.uniform1i(h,v.texData.slice.flatOffset),l.setInputMatrixTexture(v.texData.texture,y,g)}}),i!=null&&i(l,s.webGLProgram),l.executeProgram()}kn.runProgram=o;function d(l,s,f){var c="";s.concat(f).forEach(function(b){var v=b.texData!=null&&b.texData.slice!=null&&b.texData.slice.flatOffset>0,g=b.isUniform?"uniform":b.texData.texShape;c+=b.shape+"_"+g+"_"+v});var i=l.userCode,u=l.constructor.name;return u+="_"+c+"_"+i,u}return kn.makeShaderKey=d,kn}var lo={},Nl;function Np(){if(Nl)return lo;Nl=1;/**
 * @license
 * Copyright 2019 Google LLC. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(lo,"__esModule",{value:!0});var r=Zr(),a=(function(){function n(e,t,o){this.variableNames=["A"],this.packedInputs=!0,this.packedOutput=!0,this.outputShape=e;for(var d=o.filterWidth,l=o.inChannels,s=o.strideWidth,f=o.strideHeight,c=o.padInfo,i=o.outWidth,u=o.dilationWidth,b=o.dilationHeight,v=o.dataFormat,g=c.left,m=c.top,y=l*d,h=r.getGlslDifferences(),_=v==="channelsLast",p=_?0:1,x=_?1:2,w="",S=0;S<=1;S++)for(var T=0;T<=1;T++)w+=`
          blockIndex = rc.y + `+T+`;
          pos = rc.x + `+S+`;

          if(blockIndex < `+e[1]+" && pos < "+e[0]+`) {
            offsetY = int(blockIndex / (`+i+")) * "+f+" - "+m+`;
            d0 = offsetY + `+b+" * (pos / "+y+`);

            if(d0 < `+t[p]+` && d0 >= 0) {

              offsetX = int(mod(float(blockIndex), `+i+".) * "+s+". - "+g+`.);
              d1 = offsetX + `+u+" * (int(mod(float(pos), "+y+".) / "+l+`.));

              if(d1 < `+t[x]+` && d1 >= 0) {

                ch = int(mod(float(pos), `+l+`.));

                if (`+_+`) {
                  innerDims = vec2(d1, ch);
                  result[`+(S*2+T)+`] = getChannel(
                    getA(d0, int(innerDims.x),
                    int(innerDims.y)), innerDims);
                } else {
                  innerDims = vec2(d0, d1);
                  result[`+(S*2+T)+`] = getChannel(
                    getA(ch, int(innerDims.x),
                    int(innerDims.y)), innerDims);
                }
              }
            }
          }
        `;this.userCode=`
      void main() {
        ivec2 rc = getOutputCoords();

        vec4 result = vec4(0);

        int blockIndex, pos, offsetY, d0, offsetX, d1, ch;
        vec2 innerDims;

        `+w+`

        `+h.output+` = result;
      }
    `}return n})();return lo.Im2ColPackedProgram=a,lo}var fo={},Ol;function Op(){if(Ol)return fo;Ol=1;/**
 * @license
 * Copyright 2017 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(fo,"__esModule",{value:!0});var r=(function(){function a(n,e,t,o,d){this.variableNames=["x"],this.outputShape=[];var l=e,s=n[3]-1;this.outputShape=n;var f,c="float("+t+") + float("+o+") * sum";d===.5?f="inversesqrt("+c+")":d===1?f="1.0/("+c+")":f="exp(log("+c+") * float(-"+d+"));",this.userCode=`
      void main() {
        ivec4 coords = getOutputCoords();
        int b = coords[0];
        int r = coords[1];
        int c = coords[2];
        int d = coords[3];
        float x = getX(b, r, c, d);
        float sum = 0.0;
        for (int j = -`+l+"; j <= "+l+`; j++) {
          int idx = d + j;
          if (idx >= 0 && idx <=  `+s+`) {
            float z = getX(b, r, c, idx);
            sum += z * z;
          }
        }
        float val = x * `+f+`;
        setOutput(val);
      }
    `}return a})();return fo.LRNProgram=r,fo}var ho={},Fl;function Fp(){if(Fl)return ho;Fl=1;/**
 * @license
 * Copyright 2018 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(ho,"__esModule",{value:!0});var r=(function(){function a(n,e,t,o,d){this.variableNames=["inputImage","outputImage","dy"],this.outputShape=[],this.outputShape=n,this.depth=n[3],this.depthRadius=e,this.bias=t,this.alpha=o,this.beta=d,this.userCode=`
      void main() {
        ivec4 coords = getOutputCoords();
        int b = coords[0];
        int r = coords[1];
        int c = coords[2];

        float result = 0.0;
        for (int d = 0; d < `+this.depth+`; ++d) {
          int depthBegin = int(max(0.0, float(d - `+e+`)));
          int depthEnd = int(min(float(`+this.depth+`),
              float(d + `+e+` + 1)));

          const int MIN_DEPTH_BEGIN = 0;
          const int MAX_DEPTH_END = `+this.depth+`;

          float norm = 0.0;
          for (int k = MIN_DEPTH_BEGIN; k < MAX_DEPTH_END; ++k) {
            if (k < depthBegin){
              continue;
            }
            else if (k >= depthBegin && k < depthEnd) {
              norm += getInputImage(b, r, c, k) * getInputImage(b, r, c, k);
            }
            else {
              break;
            }
          }

          norm = float(`+o+") * norm + float("+t+`);

          for(int k = MIN_DEPTH_BEGIN; k < MAX_DEPTH_END; ++k){
            if (k < depthBegin){
              continue;
            }
            else if (k >= depthBegin && k < depthEnd){
              float dyi = -2.0 * float(`+o+`)
                * float(`+d+`)
                * getInputImage(b ,r ,c, k) * getOutputImage(b, r, c, d)
                / norm;
              if (k == d) {
                dyi += pow(norm, -1.0 * `+d+`);
              }
              if (k == coords[3]) {
                dyi *= getDy(b, r, c, d);
                result += dyi;
              }
            }
            else {
              break;
            }
          }
      }
      setOutput(result);
      }
    `}return a})();return ho.LRNGradProgram=r,ho}var vo={},Ml;function Mp(){if(Ml)return vo;Ml=1;/**
 * @license
 * Copyright 2019 Google LLC All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(vo,"__esModule",{value:!0});var r=(function(){function a(n,e,t,o,d){this.variableNames=["x"],this.outputShape=[],this.packedInputs=!0,this.packedOutput=!0;var l=e,s=n[3]-1;this.outputShape=n;var f,c="float("+t+") + float("+o+") * sum";d===.5?f="inversesqrt("+c+")":d===1?f="1.0/("+c+")":f="exp(log("+c+") * float(-"+d+"));",this.userCode=`
      void main() {
        ivec4 coords = getOutputCoords();
        int b = coords.x;
        int r = coords.y;
        int c = coords.z;
        int d = coords.w;

        bool hasNextCol = d < `+this.outputShape[3]+`;
        bool hasNextRow = c < `+this.outputShape[2]+`;

        vec4 sum = vec4(0.);
        vec4 xFragAtOutputCoords = getX(b, r, c, d);

        vec4 xAtOutputCoords = vec4(
          getChannel(xFragAtOutputCoords, vec2(c, d)),
          hasNextCol ?
            getChannel(xFragAtOutputCoords, vec2(c, d + 1)) : 0.0,
          hasNextRow ?
            getChannel(xFragAtOutputCoords , vec2(c + 1, d)) : 0.0,
          (hasNextRow && hasNextCol) ?
            getChannel(xFragAtOutputCoords, vec2(c + 1, d + 1)) : 0.0
        );

        int firstChannel = d - `+l+`;
        vec2 cache = vec2(0.);
        if(firstChannel >= 0){
          vec4 firstChannelFrag = getX(b, r, c, firstChannel);
          cache.x = getChannel(firstChannelFrag, vec2(c, firstChannel));
            if(hasNextRow){
              cache.y = getChannel(firstChannelFrag, vec2(c + 1, firstChannel));
            }
        }

        ivec2 depth = ivec2(d, d + 1);
        for (int j = - `+l+"; j <= "+l+`; j++) {
          ivec2 idx = depth + j;
          bvec2 aboveLowerBound = greaterThanEqual(idx, ivec2(0));
          bvec2 belowUpperBound = lessThanEqual(idx, ivec2(`+s+`));

          bool depthInRange = aboveLowerBound.x && belowUpperBound.x;
          bool depthPlusOneInRange = aboveLowerBound.y && belowUpperBound.y;

          if(depthInRange || depthPlusOneInRange){
            vec4 z = vec4(0.);
            vec4 xFragAtCurrentDepth;
            z.xz = cache.xy;
            if(depthPlusOneInRange && hasNextCol){
              xFragAtCurrentDepth = idx.y != d ?
                getX(b, r, c, idx.y) : xFragAtOutputCoords;
              z.y = getChannel(xFragAtCurrentDepth, vec2(c, idx.y));
              if(hasNextRow){
                z.w = getChannel(xFragAtCurrentDepth, vec2(c + 1, idx.y));
              }
            }
            cache.xy = z.yw;
            sum += z * z;
          }
        }
        vec4 result = xAtOutputCoords * `+f+`;
        setOutput(result);
      }
    `}return a})();return vo.LRNPackedProgram=r,vo}var la={},Il;function Ip(){if(Il)return la;Il=1;/**
 * @license
 * Copyright 2017 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(la,"__esModule",{value:!0});var r=(function(){function n(e){this.variableNames=["dy","maxPos"],this.outputShape=e.inShape;var t=e.strideHeight,o=e.strideWidth,d=e.dilationHeight,l=e.effectiveFilterHeight,s=e.effectiveFilterWidth,f=l-1-e.padInfo.top,c=s-1-e.padInfo.left,i=l*s-1;this.userCode=`
      const ivec2 pads = ivec2(`+f+", "+c+`);

      void main() {
        ivec4 coords = getOutputCoords();
        int b = coords[0];
        int d = coords[3];

        ivec2 dyRCCorner = coords.yz - pads;
        int dyRCorner = dyRCCorner.x;
        int dyCCorner = dyRCCorner.y;

        // Convolve dy(?, ?, d) with pos mask(:, :, d) to get dx(xR, xC, d).
        // ? = to be determined. : = across all values in that axis.
        float dotProd = 0.0;
        for (int wR = 0; wR < `+l+`;
          wR += `+d+`) {
          float dyR = float(dyRCorner + wR) / `+t+`.0;

          if (dyR < 0.0 || dyR >= `+e.outHeight+`.0 || fract(dyR) > 0.0) {
            continue;
          }
          int idyR = int(dyR);

          for (int wC = 0; wC < `+s+`; wC++) {
            float dyC = float(dyCCorner + wC) / `+o+`.0;

            if (dyC < 0.0 || dyC >= `+e.outWidth+`.0 ||
                fract(dyC) > 0.0) {
              continue;
            }
            int idyC = int(dyC);

            float dyValue = getDy(b, idyR, idyC, d);
            int maxPosValue = `+i+` - int(getMaxPos(b, idyR, idyC, d));

            // Get the current value, check it against the value from the
            // position matrix.
            int curPosValue = wR * `+s+` + wC;
            float mask = float(maxPosValue == curPosValue ? 1.0 : 0.0);

            dotProd += dyValue * mask;
          }
        }
        setOutput(dotProd);
      }
    `}return n})();la.MaxPool2DBackpropProgram=r;var a=(function(){function n(e){this.variableNames=["dy","maxPos"],this.outputShape=e.inShape;var t=e.strideDepth,o=e.strideHeight,d=e.strideWidth,l=e.dilationDepth,s=e.dilationHeight,f=e.dilationWidth,c=e.effectiveFilterDepth,i=e.effectiveFilterHeight,u=e.effectiveFilterWidth,b=c-1-e.padInfo.front,v=i-1-e.padInfo.top,g=u-1-e.padInfo.left,m=c*i*u-1;this.userCode=`
      const ivec3 pads = ivec3(`+b+", "+v+", "+g+`);

      void main() {
        ivec5 coords = getOutputCoords();
        int batch = coords.x;
        int ch = coords.u;

        ivec3 dyCorner = ivec3(coords.y, coords.z, coords.w) - pads;
        int dyDCorner = dyCorner.x;
        int dyRCorner = dyCorner.y;
        int dyCCorner = dyCorner.z;

        // Convolve dy(?, ?, ?, ch) with pos mask(:, :, :, d) to get
        // dx(xD, xR, xC, ch).
        // ? = to be determined. : = across all values in that axis.
        float dotProd = 0.0;

        for (int wD = 0; wD < `+c+`;
           wD += `+l+`) {
          float dyD = float(dyDCorner + wD) / `+t+`.0;

          if (dyD < 0.0 || dyD >= `+e.outDepth+`.0 || fract(dyD) > 0.0) {
            continue;
          }
          int idyD = int(dyD);

          for (int wR = 0; wR < `+i+`;
              wR += `+s+`) {
            float dyR = float(dyRCorner + wR) / `+o+`.0;

            if (dyR < 0.0 || dyR >= `+e.outHeight+`.0 ||
                fract(dyR) > 0.0) {
              continue;
            }
            int idyR = int(dyR);

            for (int wC = 0; wC < `+u+`;
                wC += `+f+`) {
              float dyC = float(dyCCorner + wC) / `+d+`.0;

              if (dyC < 0.0 || dyC >= `+e.outWidth+`.0 ||
                  fract(dyC) > 0.0) {
                continue;
              }
              int idyC = int(dyC);

              float dyValue = getDy(batch, idyD, idyR, idyC, ch);
              int maxPosValue = `+m+` -
                  int(getMaxPos(batch, idyD, idyR, idyC, ch));

              // Get the current value, check it against the value from the
              // position matrix.
              int curPosValue =
                  wD * `+i+" * "+u+` +
                  wR * `+u+` + wC;
              float mask = float(maxPosValue == curPosValue ? 1.0 : 0.0);

              dotProd += dyValue * mask;
            }
          }
        }
        setOutput(dotProd);
      }
    `}return n})();return la.MaxPool3DBackpropProgram=a,la}var po={},Bl;function Bp(){if(Bl)return po;Bl=1;/**
 * @license
 * Copyright 2018 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(po,"__esModule",{value:!0});var r=(function(){function a(n,e,t,o,d,l,s){t===void 0&&(t=!1),o===void 0&&(o=!1),d===void 0&&(d=!1),l===void 0&&(l=null),s===void 0&&(s=!1),this.variableNames=["matrixA","matrixB"],this.packedInputs=!0,this.packedOutput=!0,this.outputShape=e;var f=t?n[1]:n[2],c=Math.ceil(f/2),i=t?"i * 2, rc.y":"rc.y, i * 2",u=o?"rc.z, i * 2":"i * 2, rc.z",b=t?["a.xxyy","a.zzww"]:["a.xxzz","a.yyww"],v=o?["b.xzxz","b.ywyw"]:["b.xyxy","b.zwzw"],g="",m="";l&&(s?g=`vec4 activation(vec4 a) {
          vec4 b = getPreluActivationWeightsAtOutCoords();
          `+l+`
        }`:g=`vec4 activation(vec4 x) {
          `+l+`
        }`,m="result = activation(result);");var y=d?"result += getBiasAtOutCoords();":"";d&&this.variableNames.push("bias"),s&&this.variableNames.push("preluActivationWeights"),this.userCode=`
      `+g+`

      const float sharedDimension = `+c+`.0;

      vec4 dot2x2ARowBCol(ivec3 rc) {
        vec4 result = vec4(0);
        for (int i = 0; i < `+c+`; i++) {
          vec4 a = getMatrixA(rc.x, `+i+`);
          vec4 b = getMatrixB(rc.x, `+u+`);

          // These swizzled products need to be separately added.
          // See: https://github.com/tensorflow/tfjs/issues/1735
          result += (`+b[0]+" * "+v[0]+`);
          result += (`+b[1]+" * "+v[1]+`);
        }
        return result;
      }

      void main() {
        ivec3 rc = getOutputCoords();
        vec4 result = dot2x2ARowBCol(rc);

        `+y+`

        `+m+`

        setOutput(result);
      }
    `}return a})();return po.MatMulPackedProgram=r,po}var mo={},Ll;function Lp(){if(Ll)return mo;Ll=1;/**
 * @license
 * Copyright 2017 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(mo,"__esModule",{value:!0});var r=(function(){function a(n,e,t){this.variableNames=["probs"],this.outputShape=[n,t],this.userCode=`
      uniform float seed;

      void main() {
        ivec2 coords = getOutputCoords();
        int batch = coords[0];

        float r = random(seed);
        float cdf = 0.0;

        for (int i = 0; i < `+(e-1)+`; i++) {
          cdf += getProbs(batch, i);

          if (r < cdf) {
            setOutput(float(i));
            return;
          }
        }

        // If no other event happened, last event happened.
        setOutput(float(`+(e-1)+`));
      }
    `}return a.prototype.getCustomSetupFunc=function(n){var e=this;return function(t,o){e.seedLoc==null&&(e.seedLoc=t.getUniformLocation(o,"seed")),t.gl.uniform1f(e.seedLoc,n)}},a})();return mo.MultinomialProgram=r,mo}var go={},Wl;function Wp(){if(Wl)return go;Wl=1;/**
 * @license
 * Copyright 2017 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(go,"__esModule",{value:!0});var r=(function(){function a(n,e,t,o){this.variableNames=["indices"],this.outputShape=[n,e],this.userCode=`
      void main() {
        ivec2 coords = getOutputCoords();
        int index = round(getIndices(coords.x));
        setOutput(mix(float(`+o+"), float("+t+`),
                      float(index == coords.y)));
      }
    `}return a})();return go.OneHotProgram=r,go}var yo={},Gl;function Gp(){if(Gl)return yo;Gl=1;/**
 * @license
 * Copyright 2018 Google LLC. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(yo,"__esModule",{value:!0});var r=Mt(),a=gr(),n=(function(){function l(s){this.variableNames=["A"],this.packedInputs=!1,this.packedOutput=!0,this.outputShape=s;var f=s.length;if(f===0)this.userCode=`
        void main() {
          setOutput(vec4(getA(), 0., 0., 0.));
        }
      `;else{var c=r.getChannels("rc",f),i=a.getCoordsDataType(f),u=t(f,s,c),b=o(f,s[s.length-1],s[s.length-2],c),v=d(s,c);this.userCode=`
        void main() {
          `+i+` rc = getOutputCoords();

          if(`+u+`) {
            setOutput(vec4(0));
          } else {
            `+b+`

            setOutput(vec4(`+v+`));
          }
        }
      `}}return l})();yo.PackProgram=n;function e(l,s){for(var f=[],c=0;c<=1;c++)for(var i=0;i<=1;i++){for(var u=(c===0?"r":"rp1")+", "+(i===0?"c":"cp1"),b=2;b<l;b++)u=s[s.length-1-b]+","+u;f.push(u)}return f}function t(l,s,f){if(l===1)return"rc > "+s[0];for(var c="",i=l-2;i<l;i++)c+=f[i]+" >= "+s[i],i<l-1&&(c+="||");return c}function o(l,s,f,c){if(l===1)return"";var i=c.slice(-2);return`
    int r = `+i[0]+`;
    int c = `+i[1]+`;
    int rp1 = r + 1;
    int cp1 = c + 1;

    bool cEdge = cp1 >= `+s+`;
    bool rEdge = rp1 >= `+f+`;
  `}function d(l,s){var f=l.length,c=e(f,s);return f===1?`getA(rc),
            rc + 1 >= `+l[0]+` ? 0. : getA(rc + 1),
            0, 0`:"getA("+c[0]+`),
          cEdge ? 0. : getA(`+c[1]+`),
          rEdge ? 0. : getA(`+c[2]+`),
          rEdge || cEdge ? 0. : getA(`+c[3]+")"}return yo}var _o={},ql;function qp(){if(ql)return _o;ql=1;/**
 * @license
 * Copyright 2017 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(_o,"__esModule",{value:!0});var r=gr(),a=(function(){function n(e,t,o){this.variableNames=["x"],this.outputShape=t.map(function(i,u){return i[0]+e[u]+i[1]});var d=e.length,l=r.getCoordsDataType(d),s=t.map(function(i){return i[0]}).join(","),f=t.map(function(i,u){return i[0]+e[u]}).join(","),c=["coords[0]","coords[1]","coords[2]","coords[3]"].slice(0,d);if(d===1){this.userCode=`
        int start = `+s+`;
        int end = `+f+`;

        void main() {
          int outC = getOutputCoords();
          if (outC < start || outC >= end) {
            setOutput(float(`+o+`));
          } else {
            setOutput(getX(outC - start));
          }
        }
      `;return}this.userCode=`
      `+l+" start = "+l+"("+s+`);
      `+l+" end = "+l+"("+f+`);

      void main() {
        `+l+` outC = getOutputCoords();
        if (any(lessThan(outC, start)) || any(greaterThanEqual(outC, end))) {
          setOutput(float(`+o+`));
        } else {
          `+l+` coords = outC - start;
          setOutput(getX(`+c+`));
        }
      }
    `}return n})();return _o.PadProgram=a,_o}var bo={},zl;function zp(){if(zl)return bo;zl=1;/**
 * @license
 * Copyright 2019 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(bo,"__esModule",{value:!0});var r=Mt(),a=gr(),n=(function(){function e(t,o,d){this.variableNames=["x"],this.packedInputs=!0,this.packedOutput=!0,this.outputShape=o.map(function(p,x){return p[0]+t[x]+p[1]});for(var l=t.length,s=a.getCoordsDataType(l),f=o.map(function(p){return p[0]}).join(","),c=o.map(function(p,x){return p[0]+t[x]}).join(","),i=r.getChannels("rc",l),u=r.getChannels("source",l),b=i[l-1]+" < "+this.outputShape[l-1],v=l===1?"source":"vec2("+u.slice(-2).join()+")",g=[s+" rc = outputLoc;",i[l-1]+` += 1;
       if(`+b+`) {
      `,l===1?"":`}
       rc = outputLoc;
       `+i[l-2]+` += 1;
       if(`+i[l-2]+" < "+this.outputShape[l-2]+") {",l===1?"":"  "+i[l-1]+` += 1;
         if(`+b+") {"],m=l===1?"rc < start || rc >= end":"any(lessThan(rc, start)) || any(greaterThanEqual(rc, end))",y="",h=0,_=l===1?2:4;h<_;h++)y+=`
        `+g[h]+`
        if (`+m+`) {
          result[`+h+"] = float("+d+`);
        } else {
          `+s+` source = rc - start;
          result[`+h+"] = getChannel(getX("+u.join()+"), "+v+`);
        }
      `;y+=l===1?"} ":"}}",this.userCode=`
      const `+s+" start = "+s+"("+f+`);
      const `+s+" end = "+s+"("+c+`);

      void main() {
        `+s+` outputLoc = getOutputCoords();
        vec4 result = vec4(0.);
        `+y+`
        setOutput(result);
      }
    `}return e})();return bo.PadPackedProgram=n,bo}var fa={},Ul;function Up(){if(Ul)return fa;Ul=1;/**
 * @license
 * Copyright 2017 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(fa,"__esModule",{value:!0});var r=(function(){function n(e,t,o){if(this.variableNames=["x"],t==="avg"&&o)throw new Error("Cannot compute positions for average pool.");var d=e.filterWidth,l=e.strideHeight,s=e.strideWidth,f=e.dilationHeight,c=e.dilationWidth,i=e.effectiveFilterHeight,u=e.effectiveFilterWidth,b=e.padInfo.top,v=e.padInfo.left;this.outputShape=e.outShape;var g=t==="avg",m="0.0";if(g||(m="-1.0 / 1e-20"),o){var y=">=";this.userCode=`
        const ivec2 strides = ivec2(`+l+", "+s+`);
        const ivec2 pads = ivec2(`+b+", "+v+`);

        void main() {
          ivec4 coords = getOutputCoords();
          int batch = coords[0];
          int d = coords[3];

          ivec2 xRCCorner = coords.yz * strides - pads;
          int xRCorner = xRCCorner.x;
          int xCCorner = xRCCorner.y;

          // max/min x(?, ?, d) to get y(yR, yC, d).
          // ? = to be determined
          float minMaxValue = 0.0;
          float minMaxValueFound = 0.0;
          int minMaxPosition = 0;
          float avgValue = 0.0;

          for (int wR = 0; wR < `+i+`;
              wR += `+f+`) {
            int xR = xRCorner + wR;

            if (xR < 0 || xR >= `+e.inHeight+`) {
              continue;
            }

            for (int wC = 0; wC < `+u+`;
                wC += `+c+`) {
              int xC = xCCorner + wC;

              if (xC < 0 || xC >= `+e.inWidth+`) {
                continue;
              }

              float value = getX(batch, xR, xC, d);

              // If a min / max value has already been found, use it. If not,
              // use the current value.
              float currMinMaxValue = mix(
                  value, minMaxValue, minMaxValueFound);
              if (value `+y+` currMinMaxValue) {
                minMaxValue = value;
                minMaxValueFound = 1.0;
                minMaxPosition = wR * `+u+` + wC;
              }
            }
          }
          setOutput(float(minMaxPosition));
        }
      `;return}var h="max",_=t+"("+t+"("+t+"(minMaxValue[0], minMaxValue[1]), minMaxValue[2]), minMaxValue[3])";t==="avg"&&(_="avgValue / count");var p=Math.floor(d/4)*4,x=d%4,w=`
      if (`+g+`) {
        avgValue += dot(values, ones);
      } else {
        minMaxValue = `+h+`(values, minMaxValue);
      }
    `;this.userCode=`
      const ivec2 strides = ivec2(`+l+", "+s+`);
      const ivec2 pads = ivec2(`+b+", "+v+`);
      const float initializationValue = `+m+`;
      const vec4 ones = vec4(1.0, 1.0, 1.0, 1.0);

      float count = 0.0;

      float getValue(int batch, int xR, int xC, int d) {
        if (xC < 0 || xC >= `+e.inWidth+`) {
          return initializationValue;
        }
        count += 1.0;
        return getX(batch, xR, xC, d);
      }

      void main() {
        ivec4 coords = getOutputCoords();
        int batch = coords[0];
        int d = coords[3];

        ivec2 xRCCorner = coords.yz * strides - pads;
        int xRCorner = xRCCorner.x;
        int xCCorner = xRCCorner.y;

        // max/min x(?, ?, d) to get y(yR, yC, d).
        // ? = to be determined
        vec4 minMaxValue = vec4(`+m+`);
        float avgValue = 0.0;
        count = 0.0;

        for (int wR = 0; wR < `+i+`;
            wR += `+f+`) {
          int xR = xRCorner + wR;

          if (xR < 0 || xR >= `+e.inHeight+`) {
            continue;
          }

          for (int wC = 0; wC < `+p+`; wC += 4) {
            int xC = xCCorner + wC * `+c+`;

            vec4 values = vec4(
              getValue(batch, xR, xC, d),
              getValue(batch, xR, xC + `+c+`, d),
              getValue(batch, xR, xC + 2 * `+c+`, d),
              getValue(batch, xR, xC + 3 * `+c+`, d)
            );

            `+w+`
          }

          int xC = xCCorner + `+p+`;
          if (`+(x===1)+`) {
            vec4 values = vec4(
              getValue(batch, xR, xC, d),
              initializationValue,
              initializationValue,
              initializationValue
            );

            `+w+`
          } else if (`+(x===2)+`) {
            vec4 values = vec4(
              getValue(batch, xR, xC, d),
              getValue(batch, xR, xC + `+c+`, d),
              initializationValue,
              initializationValue
            );

            `+w+`
          } else if (`+(x===3)+`) {
            vec4 values = vec4(
              getValue(batch, xR, xC, d),
              getValue(batch, xR, xC + `+c+`, d),
              getValue(batch, xR, xC + 2 * `+c+`, d),
              initializationValue
            );

            `+w+`
          }
        }
        setOutput(`+_+`);
      }
    `}return n})();fa.Pool2DProgram=r;var a=(function(){function n(e,t,o){if(this.variableNames=["x"],t==="avg"&&o)throw new Error("Cannot compute positions for average pool.");var d=e.filterWidth,l=e.strideDepth,s=e.strideHeight,f=e.strideWidth,c=e.dilationDepth,i=e.dilationHeight,u=e.dilationWidth,b=e.effectiveFilterDepth,v=e.effectiveFilterHeight,g=e.effectiveFilterWidth,m=e.padInfo.front,y=e.padInfo.top,h=e.padInfo.left;this.outputShape=e.outShape;var _=t==="avg",p="0.0";if(_||(p="-1.0 / 1e-20"),o){var x=">=";this.userCode=`
        const ivec3 strides =
            ivec3(`+l+", "+s+", "+f+`);
        const ivec3 pads = ivec3(`+m+", "+y+", "+h+`);

        void main() {
          ivec5 coords = getOutputCoords();
          int batch = coords.x;
          int ch = coords.u;

          ivec3 xCorner = ivec3(coords.y, coords.z, coords.w) * strides - pads;
          int xDCorner = xCorner.x;
          int xRCorner = xCorner.y;
          int xCCorner = xCorner.z;

          // max/min x(?, ?, ?, ch) to get y(yD, yR, yC, ch).
          // ? = to be determined
          float minMaxValue = 0.0;
          float minMaxValueFound = 0.0;
          int minMaxPosition = 0;

          for (int wD = 0; wD < `+b+`;
              wD += `+c+`) {
            int xD = xDCorner + wD;

            if (xD < 0 || xD >= `+e.inDepth+`) {
              continue;
            }

            for (int wR = 0; wR < `+v+`;
                wR += `+i+`) {
              int xR = xRCorner + wR;

              if (xR < 0 || xR >= `+e.inHeight+`) {
                continue;
              }

              for (int wC = 0; wC < `+g+`;
                  wC += `+u+`) {
                int xC = xCCorner + wC;

                if (xC < 0 || xC >= `+e.inWidth+`) {
                  continue;
                }

                float value = getX(batch, xD, xR, xC, ch);

                // If a min / max value has already been found, use it. If not,
                // use the current value.
                float currMinMaxValue = mix(
                    value, minMaxValue, minMaxValueFound);
                if (value `+x+` currMinMaxValue) {
                  minMaxValue = value;
                  minMaxValueFound = 1.0;
                  minMaxPosition =
                      wD * `+v+" * "+g+` +
                      wR * `+g+` + wC;;
                }
              }
            }
          }
          setOutput(float(minMaxPosition));
        }
      `;return}var w="max",S=t+"("+t+"("+t+"(minMaxValue[0], minMaxValue[1]), minMaxValue[2]), minMaxValue[3])";t==="avg"&&(S="avgValue / count");var T=Math.floor(d/4)*4,C=d%4,R=`
      if (`+_+`) {
        avgValue += dot(values, ones);
      } else {
        minMaxValue = `+w+`(values, minMaxValue);
      }
    `;this.userCode=`
      const ivec3 strides =
        ivec3(`+l+", "+s+", "+f+`);
      const ivec3 pads = ivec3(`+m+", "+y+", "+h+`);
      const float initializationValue = `+p+`;
      const vec4 ones = vec4(1.0, 1.0, 1.0, 1.0);

      float count = 0.0;

      float getValue(int batch, int xD, int xR, int xC, int ch) {
        if (xC < 0 || xC >= `+e.inWidth+`) {
          return initializationValue;
        }
        count += 1.0;
        return getX(batch, xD, xR, xC, ch);
      }

      void main() {
        ivec5 coords = getOutputCoords();
        int batch = coords.x;
        int ch = coords.u;

        ivec3 xCorner = ivec3(coords.y, coords.z, coords.w) * strides - pads;
        int xDCorner = xCorner.x;
        int xRCorner = xCorner.y;
        int xCCorner = xCorner.z;

        // max/min x(?, ?, ?, d) to get y(yD, yR, yC, ch).
        // ? = to be determined
        vec4 minMaxValue = vec4(`+p+`);
        float avgValue = 0.0;
        count = 0.0;

        for (int wD = 0; wD < `+b+`;
            wD += `+c+`) {
          int xD = xDCorner + wD;

          if (xD < 0 || xD >= `+e.inDepth+`) {
            continue;
          }

          for (int wR = 0; wR < `+v+`;
            wR += `+i+`) {
            int xR = xRCorner + wR;

            if (xR < 0 || xR >= `+e.inHeight+`) {
              continue;
            }

            for (int wC = 0; wC < `+T+`; wC += 4) {
              int xC = xCCorner + wC * `+u+`;

              vec4 values = vec4(
                getValue(batch, xD, xR, xC, ch),
                getValue(batch, xD, xR, xC + `+u+`, ch),
                getValue(batch, xD, xR, xC + 2 * `+u+`, ch),
                getValue(batch, xD, xR, xC + 3 * `+u+`, ch)
              );

              `+R+`
            }

            int xC = xCCorner + `+T+`;
            if (`+(C===1)+`) {
              vec4 values = vec4(
                getValue(batch, xD, xR, xC, ch),
                initializationValue,
                initializationValue,
                initializationValue
              );

              `+R+`
            } else if (`+(C===2)+`) {
              vec4 values = vec4(
                getValue(batch, xD, xR, xC, ch),
                getValue(batch, xD, xR, xC + `+u+`, ch),
                initializationValue,
                initializationValue
              );

              `+R+`
            } else if (`+(C===3)+`) {
              vec4 values = vec4(
                getValue(batch, xD, xR, xC, ch),
                getValue(batch, xD, xR, xC + `+u+`, ch),
                getValue(batch, xD, xR, xC + 2 * `+u+`, ch),
                initializationValue
              );

              `+R+`
            }
          }
          setOutput(`+S+`);
        }
      }
    `}return n})();return fa.Pool3DProgram=a,fa}var xo={},Vl;function Vp(){if(Vl)return xo;Vl=1;/**
 * @license
 * Copyright 2017 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(xo,"__esModule",{value:!0});var r=(function(){function a(n,e){this.variableNames=["x"];var t=n.windowSize,o=n.batchSize,d=n.inSize,l=Math.ceil(d/t);this.outputShape=[o,l];var s="0.0",f="";e==="prod"?s="1.0":e==="min"?(s="1.0 / 1e-20",f="min"):e==="max"&&(s="-1.0 / 1e-20",f="max");var c=e+"("+e+"("+e+"(minMaxValue[0], minMaxValue[1]), minMaxValue[2]), minMaxValue[3])";e==="sum"?c="sumValue":e==="prod"?c="prodValue":e==="all"?c="allValue":e==="any"&&(c="anyValue");var i=Math.floor(t/4)*4,u=t%4,b=`
      if (`+(e==="sum")+`) {
        sumValue += dot(values, ones);
      } else if (`+(e==="prod")+`) {
        vec2 tmp = vec2(values[0], values[1]) * vec2(values[2], values[3]);
        prodValue *= tmp[0] * tmp[1];
      } else {
        minMaxValue = `+f+`(values, minMaxValue);
      }
    `,v="vec4";e==="all"?(s="1.0",b=`
        bool reducedAllValue = all(values);
        float floatedReducedAllValue = float(reducedAllValue);
        allValue = float(allValue >= 1.0 && floatedReducedAllValue >= 1.0);
      `,v="bvec4"):e==="any"&&(s="0.0",b=`
        bool reducedAnyValue = any(values);
        float floatedReducedAnyValue = float(reducedAnyValue);
        anyValue = float(anyValue >= 1.0 || floatedReducedAnyValue >= 1.0);
      `,v="bvec4");var g="";d%t>0&&(g=`
        if (inIdx < 0 || inIdx >= `+d+`) {
          return initializationValue;
        }
      `),this.userCode=`
      const float initializationValue = `+s+`;
      const vec4 ones = vec4(1.0, 1.0, 1.0, 1.0);

      float getValue(int batch, int inIdx) {
        `+g+`
        return getX(batch, inIdx);
      }

      void main() {
        ivec2 coords = getOutputCoords();
        int batch = coords[0];
        int outIdx = coords[1];
        int inOffset = outIdx * `+t+`;

        vec4 minMaxValue = vec4(`+s+`);
        float prodValue = 1.0;
        float sumValue = 0.0;
        float allValue = 1.0;
        float anyValue = 0.0;

        for (int i = 0; i < `+i+`; i += 4) {
          int inIdx = inOffset + i;
          `+v+" values = "+v+`(
            getValue(batch, inIdx),
            getValue(batch, inIdx + 1),
            getValue(batch, inIdx + 2),
            getValue(batch, inIdx + 3)
          );

          `+b+`
        }

        int inIdx = inOffset + `+i+`;
        if (`+(u===1)+`) {
          `+v+" values = "+v+`(
            getValue(batch, inIdx),
            initializationValue,
            initializationValue,
            initializationValue
          );

          `+b+`
        } else if (`+(u===2)+`) {
          `+v+" values = "+v+`(
            getValue(batch, inIdx),
            getValue(batch, inIdx + 1),
            initializationValue,
            initializationValue
          );

          `+b+`
        } else if (`+(u===3)+`) {
          `+v+" values = "+v+`(
            getValue(batch, inIdx),
            getValue(batch, inIdx + 1),
            getValue(batch, inIdx + 2),
            initializationValue
          );

          `+b+`
        }
        setOutput(`+c+`);
      }
    `}return a})();return xo.ReduceProgram=r,xo}var wo={},Hl;function Hp(){if(Hl)return wo;Hl=1;/**
 * @license
 * Copyright 2018 Google LLC. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(wo,"__esModule",{value:!0});var r=rn(),a=(function(){function e(t,o){this.variableNames=["A"],this.packedInputs=!0,this.packedOutput=!0,this.outputShape=t;for(var d="",l=0;l<4;l++){var s="thisRC = rc;";l%2===1&&(s+="thisRC.z += 1;"),l>1&&(s+="thisRC.y += 1;"),d+=`
        `+s+`
        `+(l>0?"if(thisRC.y < rows && thisRC.z < cols){":"")+`
          int flatIndex = getFlatIndex(thisRC);

          ivec3 inputRC = inputCoordsFromReshapedOutCoords(flatIndex);
          vec2 inputRCInnerDims = vec2(float(inputRC.y),float(inputRC.z));

          result[`+l+`] =
            getChannel(getA(inputRC.x, inputRC.y, inputRC.z), inputRCInnerDims);
        `+(l>0?"}":"")+`
      `}this.userCode=`
      `+n(o)+`
      `+r.getFlatIndexFrom3D(t)+`

      void main() {
        ivec3 rc = getOutputCoords();

        vec4 result = vec4(0.);

        ivec3 thisRC;
        int rows = `+t[1]+`;
        int cols = `+t[2]+`;

        `+d+`

        setOutput(result);
      }
    `}return e})();wo.ReshapePackedProgram=a;function n(e){var t=r.getLogicalCoordinatesFromFlatIndex(["r","c","d"],e);return`
    ivec3 inputCoordsFromReshapedOutCoords(int index) {
      `+t+`
      return ivec3(r, c, d);
    }
  `}return wo}var Eo={},$l;function $p(){if($l)return Eo;$l=1;/**
 * @license
 * Copyright 2018 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(Eo,"__esModule",{value:!0});var r=(function(){function a(n,e,t){this.variableNames=["dy"],this.outputShape=[],this.outputShape=e.shape;var o=e.shape,d=o[1],l=o[2],s=n.shape,f=s[1],c=s[2],i=[t&&f>1?d-1:d,t&&c>1?l-1:l],u=[t&&f>1?f-1:f,t&&c>1?c-1:c],b=i[0]/u[0],v=i[1]/u[1],g=1/b,m=1/v,y=Math.ceil(g)*2+2,h=Math.ceil(m)*2+2;this.userCode=`
      void main() {
        ivec4 coords = getOutputCoords();
        int b = coords[0];
        int d = coords[3];
        int r = coords[1];
        int c = coords[2];

        float accumulator = 0.0;

        const float heightScale = float(`+b+`);
        const float widthScale = float(`+v+`);

        const float invHeightScale = float(`+g+`);
        const float invWidthScale = float(`+m+`);

        const int winHeight = int(`+y+`);
        const int winWidth = int(`+h+`);

        // Compute bounds for where in dy we will look
        float startRLerp = floor(float(r) * invHeightScale);
        int startDyR = int(startRLerp - float(winHeight / 2));

        float startCLerp = floor(float(c) * invWidthScale);
        int startDyC = int(startCLerp - float(winWidth / 2));

        // Loop over dy
        for (int dyROffset = 0; dyROffset < winHeight; dyROffset++) {
          int dyR = dyROffset + startDyR;

          // Guard against the window exceeding the bounds of dy
          if (dyR < 0 || dyR >= `+f+`) {
            continue;
          }

          for (int dyCOffset = 0; dyCOffset < winWidth; dyCOffset++) {
            int dyC = dyCOffset + startDyC;

            // Guard against the window exceeding the bounds of dy
            if (dyC < 0 || dyC >= `+c+`) {
              continue;
            }

            float dxR = float(dyR) * heightScale;
            int topDxRIndex = int(floor(dxR));
            int bottomDxRIndex = int(min(ceil(dxR), `+(d-1)+`.0));
            float dxRLerp = dxR - float(topDxRIndex);
            float inverseDxRLerp = 1.0 - dxRLerp;

            float dxC = float(dyC) * widthScale;
            int leftDxCIndex = int(floor(dxC));
            int rightDxCIndex = int(min(ceil(dxC), `+(l-1)+`.0));
            float dxCLerp = dxC - float(leftDxCIndex);
            float inverseDxCLerp = 1.0 - dxCLerp;

            if (r == topDxRIndex && c == leftDxCIndex) {
              // topLeft
              accumulator +=
                getDy(b, dyR, dyC, d) * inverseDxRLerp * inverseDxCLerp;
            }

            if (r == topDxRIndex && c == rightDxCIndex) {
              // topRight
              accumulator += getDy(b, dyR, dyC, d) * inverseDxRLerp * dxCLerp;
            }

            if (r == bottomDxRIndex && c == leftDxCIndex) {
              // bottomLeft
              accumulator += getDy(b, dyR, dyC, d) * dxRLerp * inverseDxCLerp;
            }

            if (r == bottomDxRIndex && c == rightDxCIndex) {
              // bottomRight
              accumulator += getDy(b, dyR, dyC, d) * dxRLerp * dxCLerp;
            }
          }
        }
        // End loop over dy

        setOutput(accumulator);
      }
    `}return a})();return Eo.ResizeBilinearBackpropProgram=r,Eo}var To={},jl;function jp(){if(jl)return To;jl=1;/**
 * @license
 * Copyright 2017 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(To,"__esModule",{value:!0});var r=(function(){function a(n,e,t,o){this.variableNames=["A"],this.outputShape=[];var d=n[0],l=n[1],s=n[2],f=n[3];this.outputShape=[d,e,t,f];var c=[o&&e>1?l-1:l,o&&t>1?s-1:s],i=[o&&e>1?e-1:e,o&&t>1?t-1:t];this.userCode=`
      const vec2 effectiveInputOverOutputRatioRC = vec2(
          `+c[0]/i[0]+`,
          `+c[1]/i[1]+`);
      const vec2 inputShapeRC = vec2(`+l+".0, "+s+`.0);

      void main() {
        ivec4 coords = getOutputCoords();
        int b = coords[0];
        int d = coords[3];
        ivec2 yRC = coords.yz;

        // Fractional source index.
        vec2 sourceFracIndexRC = vec2(yRC) * effectiveInputOverOutputRatioRC;

        // Compute the four integer indices.
        ivec2 sourceFloorRC = ivec2(sourceFracIndexRC);
        ivec2 sourceCeilRC = ivec2(
          min(inputShapeRC - 1.0, ceil(sourceFracIndexRC)));

        float topLeft = getA(b, sourceFloorRC.x, sourceFloorRC.y, d);
        float bottomLeft = getA(b, sourceCeilRC.x, sourceFloorRC.y, d);
        float topRight = getA(b, sourceFloorRC.x, sourceCeilRC.y, d);
        float bottomRight = getA(b, sourceCeilRC.x, sourceCeilRC.y, d);

        vec2 fracRC = sourceFracIndexRC - vec2(sourceFloorRC);

        float top = topLeft + (topRight - topLeft) * fracRC.y;
        float bottom = bottomLeft + (bottomRight - bottomLeft) * fracRC.y;
        float newValue = top + (bottom - top) * fracRC.x;

        setOutput(newValue);
      }
    `}return a})();return To.ResizeBilinearProgram=r,To}var So={},Kl;function Kp(){if(Kl)return So;Kl=1;/**
 * @license
 * Copyright 2019 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(So,"__esModule",{value:!0});var r=(function(){function a(n,e,t,o){this.variableNames=["A"],this.packedInputs=!0,this.packedOutput=!0,this.outputShape=[];var d=n[0],l=n[1],s=n[2],f=n[3];this.outputShape=[d,e,t,f];var c=[o&&e>1?l-1:l,o&&t>1?s-1:s],i=[o&&e>1?e-1:e,o&&t>1?t-1:t];this.userCode=`
      const vec3 effectiveInputOverOutputRatioRC = vec3(
          `+c[0]/i[0]+`,
          `+c[1]/i[1]+`,
          `+c[1]/i[1]+`);
      const vec3 inputShapeRC = vec3(`+l+".0, "+s+`.0,
                                     `+s+`.0);

      float getAValue(int b, int r, int c, int d) {
        return getChannel(getA(b, r, c, d), vec2(c, d));
      }

      void main() {
        ivec4 coords = getOutputCoords();
        int b = coords[0];
        int d = coords[3];
        // Calculate values for next column in yRC.z.
        ivec3 yRC = coords.yzz + ivec3(0, 0, 1);

        // Fractional source index.
        vec3 sourceFracIndexRC = vec3(yRC) * effectiveInputOverOutputRatioRC;

        // Compute the four integer indices.
        ivec3 sourceFloorRC = ivec3(sourceFracIndexRC);
        ivec3 sourceCeilRC = ivec3(
          min(inputShapeRC - 1.0, ceil(sourceFracIndexRC)));

        // Should we calculate next column and row elements in 2x2 packed cell.
        bool hasNextCol = d < `+(f-1)+`;
        bool hasNextRow = coords.z < `+(t-1)+`;

        // In parallel, construct four corners for all four components in
        // packed 2x2 cell.
        vec4 topLeft = vec4(
          getAValue(b, sourceFloorRC.x, sourceFloorRC.y, d),
          hasNextCol ? getAValue(b, sourceFloorRC.x, sourceFloorRC.y, d + 1)
                     : 0.0,
          hasNextRow ? getAValue(b, sourceFloorRC.x, sourceFloorRC.z, d)
                     : 0.0,
          (hasNextRow && hasNextCol) ?
            getAValue(b, sourceFloorRC.x, sourceFloorRC.z, d + 1) : 0.0);

        vec4 bottomLeft = vec4(
          getAValue(b, sourceCeilRC.x, sourceFloorRC.y, d),
          hasNextCol ? getAValue(b, sourceCeilRC.x, sourceFloorRC.y, d + 1)
                     : 0.0,
          hasNextRow ? getAValue(b, sourceCeilRC.x, sourceFloorRC.z, d)
                     : 0.0,
          (hasNextRow && hasNextCol) ?
            getAValue(b, sourceCeilRC.x, sourceFloorRC.z, d + 1) : 0.0);

        vec4 topRight = vec4(
          getAValue(b, sourceFloorRC.x, sourceCeilRC.y, d),
          hasNextCol ? getAValue(b, sourceFloorRC.x, sourceCeilRC.y, d + 1)
                     : 0.0,
          hasNextRow ? getAValue(b, sourceFloorRC.x, sourceCeilRC.z, d)
                     : 0.0,
          (hasNextRow && hasNextCol) ?
            getAValue(b, sourceFloorRC.x, sourceCeilRC.z, d + 1) : 0.0);

        vec4 bottomRight = vec4(
          getAValue(b, sourceCeilRC.x, sourceCeilRC.y, d),
          hasNextCol ? getAValue(b, sourceCeilRC.x, sourceCeilRC.y, d + 1)
                     : 0.0,
          hasNextRow ? getAValue(b, sourceCeilRC.x, sourceCeilRC.z, d)
                     : 0.0,
          (hasNextRow && hasNextCol) ?
            getAValue(b, sourceCeilRC.x, sourceCeilRC.z, d + 1) : 0.0);

        vec3 fracRC = sourceFracIndexRC - vec3(sourceFloorRC);

        vec4 top = mix(topLeft, topRight, fracRC.yyzz);
        vec4 bottom = mix(bottomLeft, bottomRight, fracRC.yyzz);
        vec4 newValue = mix(top, bottom, fracRC.x);

        setOutput(newValue);
      }
    `}return a})();return So.ResizeBilinearPackedProgram=r,So}var Co={},Xl;function Xp(){if(Xl)return Co;Xl=1;/**
 * @license
 * Copyright 2018 Google LLC All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(Co,"__esModule",{value:!0});var r=(function(){function a(n,e,t){this.variableNames=["dy"],this.outputShape=[],this.outputShape=e.shape;var o=e.shape,d=o[1],l=o[2],s=n.shape,f=s[1],c=s[2],i=[t&&f>1?d-1:d,t&&c>1?l-1:l],u=[t&&f>1?f-1:f,t&&c>1?c-1:c],b=i[0]/u[0],v=i[1]/u[1],g=1/b,m=1/v,y=Math.ceil(g)*2+2,h=Math.ceil(m)*2+2;this.userCode=`
      void main() {
        ivec4 coords = getOutputCoords();
        int b = coords[0];
        int d = coords[3];
        int r = coords[1];
        int c = coords[2];

        float accumulator = 0.0;

        const float heightScale = float(`+b+`);
        const float widthScale = float(`+v+`);

        const float invHeightScale = float(`+g+`);
        const float invWidthScale = float(`+m+`);

        const int winHeight = int(`+y+`);
        const int winWidth = int(`+h+`);

        // Compute bounds for where in dy we will look
        float startRLerp = floor(float(r) * invHeightScale);
        int startDyR = int(floor(startRLerp - float(winHeight / 2)));

        float startCLerp = floor(float(c) * invWidthScale);
        int startDyC = int(floor(startCLerp - float(winWidth / 2)));

        // Loop over dy
        for (int dyROffset = 0; dyROffset < winHeight; dyROffset++) {
          int dyR = dyROffset + startDyR;

          // Guard against the window exceeding the bounds of dy
          if (dyR < 0 || dyR >= `+f+`) {
            continue;
          }

          for (int dyCOffset = 0; dyCOffset < winWidth; dyCOffset++) {
            int dyC = dyCOffset + startDyC;

            // Guard against the window exceeding the bounds of dy
            if (dyC < 0 || dyC >= `+c+`) {
              continue;
            }

            float sourceFracRow =
              float(`+i[0]+`) *
                (float(dyR) / float(`+u[0]+`));

            float sourceFracCol =
                float(`+i[1]+`) *
                  (float(dyC) / float(`+u[1]+`));

            int sourceNearestRow = int(min(
                float(int(`+d+`) - 1),
                `+t+` ? float(round(sourceFracRow)) :
                                  float(floor(sourceFracRow))));

            int sourceNearestCol = int(min(
                float(int(`+l+`) - 1),
                `+t+` ? float(round(sourceFracCol)) :
                                  float(floor(sourceFracCol))));

            if (r == sourceNearestRow && c == sourceNearestCol) {
              accumulator += getDy(b, dyR, dyC, d);
            }
          }
        }
        // End loop over dy

        setOutput(accumulator);
      }
    `}return a})();return Co.ResizeNearestNeigborBackpropProgram=r,Co}var Po={},Yl;function Yp(){if(Yl)return Po;Yl=1;/**
 * @license
 * Copyright 2018 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(Po,"__esModule",{value:!0});var r=(function(){function a(n,e,t,o){this.variableNames=["A"],this.outputShape=[];var d=n[0],l=n[1],s=n[2],f=n[3];this.outputShape=[d,e,t,f];var c=[o&&e>1?l-1:l,o&&t>1?s-1:s],i=[o&&e>1?e-1:e,o&&t>1?t-1:t],u=o?"0.5":"0.0";this.userCode=`
      const vec2 effectiveInputOverOutputRatioRC = vec2(
          `+c[0]/i[0]+`,
          `+c[1]/i[1]+`);
      const vec2 inputShapeRC = vec2(`+l+".0, "+s+`.0);

      void main() {
        ivec4 coords = getOutputCoords();
        int b = coords[0];
        int d = coords[3];
        ivec2 yRC = coords.yz;

        // Fractional source index.
        vec2 sourceFracIndexRC = vec2(yRC) * effectiveInputOverOutputRatioRC;

        // Compute the coordinators of nearest neighbor point.
        ivec2 sourceNearestRC = ivec2(
          min(inputShapeRC - 1.0, floor(sourceFracIndexRC + `+u+`)));

        float newValue = getA(b, sourceNearestRC.x, sourceNearestRC.y, d);

        setOutput(newValue);
      }
    `}return a})();return Po.ResizeNearestNeighborProgram=r,Po}var Do={},Ql;function Qp(){if(Ql)return Do;Ql=1;/**
 * @license
 * Copyright 2017 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(Do,"__esModule",{value:!0});var r=gr(),a=(function(){function n(e,t){this.variableNames=["x"];var o=e.length;if(o>4)throw new Error("WebGL backend: Reverse of rank-"+o+" tensor is not yet supported");if(this.outputShape=e,o===1){this.userCode=`
        void main() {
          int coord = getOutputCoords();
          setOutput(getX(`+e[0]+` - coord - 1));
        }
      `;return}var d=function(f){return t.indexOf(f)!==-1&&e[f]!==1?e[f]+" - coords["+f+"] - 1":"coords["+f+"]"},l=e.map(function(f,c){return d(c)}).join(","),s=r.getCoordsDataType(o);this.userCode=`
      void main() {
        `+s+` coords = getOutputCoords();
        setOutput(getX(`+l+`));
      }
    `}return n})();return Do.ReverseProgram=a,Do}var ko={},Jl;function Jp(){if(Jl)return ko;Jl=1;/**
 * @license
 * Copyright 2019 Google LLC All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(ko,"__esModule",{value:!0});var r=Mt(),a=gr(),n=(function(){function e(t,o){this.variableNames=["x"],this.packedInputs=!0,this.packedOutput=!0;var d=t.length;if(d>4)throw new Error("WebGL backend: Reverse of rank-"+d+" tensor is not yet supported");this.outputShape=t;var l=r.getChannels("rc",d),s=l[d-1]+" + 1 < "+this.outputShape[d-1],f=l[d-2]+" + 1 < "+this.outputShape[d-2],c=a.getCoordsDataType(d);d===1?this.userCode=`
        void main(){
          int rc = getOutputCoords();
          vec4 result = vec4(0.);
          result.r = getChannel(getX(`+t[0]+` - rc - 1),
            `+t[0]+` - rc - 1);
          if(`+s+`){
              result.g = getChannel(getX(`+t[0]+` - (rc  + 1) - 1),
                `+t[0]+` - (rc  + 1) - 1);
          }
          setOutput(result);
        }
      `:this.userCode=`
        void main() {
          `+c+` rc = getOutputCoords();
          vec4 result = vec4(0.);
          result.r = `+i(l.slice())+`;
          if(`+s+`){
            result.g = `+u(l.slice())+`;
          }
          if(`+f+`) {
            result.b = `+b(l.slice())+`;
            if(`+s+`) {
              result.a = `+v(l.slice())+`;
            }
          }
          setOutput(result);
        }
    `;function i(y){return g(y)}function u(y){return y[d-1]="("+y[d-1]+" + 1)",g(y)}function b(y){return y[d-2]="("+y[d-2]+" + 1)",g(y)}function v(y){return y[d-1]="("+y[d-1]+" + 1)",y[d-2]="("+y[d-2]+" + 1)",g(y)}function g(y){var h=t.map(function(x,w){return m(w,y)}),_=h.join(","),p=h.slice(-2).join(",");return"getChannel(getX("+_+"), vec2("+p+"))"}function m(y,h){return o.indexOf(y)!==-1&&t[y]!==1?t[y]+" - "+h[y]+" - 1":""+h[y]}}return e})();return ko.ReversePackedProgram=n,ko}var Ao={},Zl;function Zp(){if(Zl)return Ao;Zl=1;/**
 * @license
 * Copyright 2018 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(Ao,"__esModule",{value:!0});var r=gr(),a=(function(){function n(e,t,o,d,l,s,f){this.variableNames=["updates","indices","defaultValue"],this.outputShape=s;var c=r.getCoordsDataType(l.length),i=r.getCoordsDataType(s.length),u="";o===1?u="i":o===2&&(u="i, j");var b="getIndices("+u+")",v="";d===1?v="i":d===2&&(v="i, coords[1]");var g="getUpdates("+v+")",m=t>1?"strides[j]":"strides";this.userCode=`
        `+c+" strides = "+c+"("+l+`);

        void main() {
          `+i+` coords = getOutputCoords();
          float sum = 0.0;
          bool found = false;
          for (int i = 0; i < `+e+`; i++) {
            int flattenedIndex = 0;
            for (int j = 0; j < `+t+`; j++) {
              int index = round(`+b+`);
              flattenedIndex += index * `+m+`;
            }
            if (flattenedIndex == coords[0]) {
              sum += `+g+`;
              found = true;
            }
          }
          setOutput(mix(getDefaultValue(), sum, float(found)));
        }
      `}return n})();return Ao.ScatterProgram=a,Ao}var Ro={},ef;function em(){if(ef)return Ro;ef=1;/**
 * @license
 * Copyright 2018 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(Ro,"__esModule",{value:!0});var r=(function(){function a(n,e){this.variableNames=["x","segmentIds"];var t=n.windowSize,o=n.batchSize,d=n.inSize,l=n.numSegments,s=l*Math.ceil(d/t);this.outputShape=[o,s];var f="0.0",c="sumValue",i=Math.floor(t/4)*4,u=t%4,b=`
        sumValue += dot(values, segFilter);
    `,v="";d%t>0&&(v=`
        if (inIdx < 0 || inIdx >= `+d+`) {
          return initializationValue;
        }
      `);var g="";d%t>0&&(g=`
        if (inIdx < 0 || inIdx >= `+d+`) {
          return -1.0;
        }
      `),this.userCode=`
      const float initializationValue = `+f+`;

      float getValue(int batch, int inIdx) {
        `+v+`
        return getX(batch, inIdx);
      }

      float getSegmentIdAtIndex(int inIdx) {
        `+g+`
        return getSegmentIds(inIdx);
      }

      void main() {
        ivec2 coords = getOutputCoords();
        int batch = coords[0];
        int outIdx = coords[1];
        int inOffset = int(floor(float(outIdx) / float(
          `+l+")) * float("+t+`));
        int currentSeg = int(mod(float(outIdx), float(`+l+`)));

        float sumValue = 0.0;

        for (int i = 0; i < `+i+`; i += 4) {
          int inIdx = inOffset + i;
          vec4 values = vec4(
            getValue(batch, inIdx),
            getValue(batch, inIdx + 1),
            getValue(batch, inIdx + 2),
            getValue(batch, inIdx + 3)
          );

          vec4 segFilter = vec4(
            int(getSegmentIdAtIndex(inIdx)) == currentSeg ? 1 : 0,
            int(getSegmentIdAtIndex(inIdx + 1)) == currentSeg ? 1 : 0,
            int(getSegmentIdAtIndex(inIdx + 2)) == currentSeg ? 1 : 0,
            int(getSegmentIdAtIndex(inIdx + 3)) == currentSeg ? 1 : 0
          );

          `+b+`
        }

        int inIdx = inOffset + `+i+`;
        if (`+(u===1)+`) {
          vec4 values = vec4(
            getValue(batch, inIdx),
            initializationValue,
            initializationValue,
            initializationValue
          );

          int inIdxSeg = int(getSegmentIdAtIndex(inIdx));

          vec4 segFilter = vec4(
            int(getSegmentIdAtIndex(inIdx)) == currentSeg ? 1 : 0,
            0,
            0,
            0
          );

          `+b+`
        } else if (`+(u===2)+`) {
          vec4 values = vec4(
            getValue(batch, inIdx),
            getValue(batch, inIdx + 1),
            initializationValue,
            initializationValue
          );

          vec4 segFilter = vec4(
            int(getSegmentIdAtIndex(inIdx)) == currentSeg ? 1 : 0,
            int(getSegmentIdAtIndex(inIdx + 1)) == currentSeg ? 1 : 0,
              0,
              0
          );

          `+b+`
        } else if (`+(u===3)+`) {
          vec4 values = vec4(
            getValue(batch, inIdx),
            getValue(batch, inIdx + 1),
            getValue(batch, inIdx + 2),
            initializationValue
          );

          vec4 segFilter = vec4(
            int(getSegmentIdAtIndex(inIdx)) == currentSeg ? 1 : 0,
            int(getSegmentIdAtIndex(inIdx + 1)) == currentSeg ? 1 : 0,
            int(getSegmentIdAtIndex(inIdx + 2)) == currentSeg ? 1 : 0,
            0
          );

          `+b+`
        }
        setOutput(`+c+`);
      }
    `}return a})();return Ro.SegmentOpProgram=r,Ro}var No={},rf;function rm(){if(rf)return No;rf=1;/**
 * @license
 * Copyright 2017 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(No,"__esModule",{value:!0});var r=gr(),a=(function(){function n(e,t,o){this.variableNames=["c","a","b"],this.outputShape=t;var d,l;if(o>4)throw Error("Where for rank "+o+" is not yet supported");if(o===1)l="resRC",d="resRC";else{for(var s=["resRC.x","resRC.y","resRC.z","resRC.w"],f=[],c=[],i=0;i<t.length;i++)c.push(""+s[i]),i<e&&f.push(""+s[i]);d=f.join(),l=c.join()}var u=r.getCoordsDataType(o);this.userCode=`
      void main() {
        `+u+` resRC = getOutputCoords();
        float cVal = getC(`+d+`);
        if (cVal >= 1.0) {
          setOutput(getA(`+l+`));
        } else {
          setOutput(getB(`+l+`));
        }
      }
    `}return n})();return No.SelectProgram=a,No}var Oo={},tf;function tm(){if(tf)return Oo;tf=1;/**
 * @license
 * Copyright 2017 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(Oo,"__esModule",{value:!0});var r=gr(),a=(function(){function t(o){this.variableNames=["source"],this.outputShape=o,this.rank=o.length;var d=r.getCoordsDataType(this.rank),l="uniform int start["+this.rank+"];",s=e(this.rank),f,c=o.map(function(i,u){return"sourceLoc."+n[u]+" = start["+u+"] + coords."+n[u]+";"});f=`
        `+d+` sourceLoc;
        `+d+` coords = getOutputCoords();
        `+c.join(`
`)+`
      `,this.userCode=`
      `+l+`
      void main() {
        `+f+`
        setOutput(getSource(`+s+`));
      }
    `}return t.prototype.getCustomSetupFunc=function(o){var d=this;if(o.length!==this.rank)throw Error("The rank ("+this.rank+") of the program must match the "+("length of start ("+o.length+")"));return function(l,s){d.startLoc==null&&(d.startLoc=l.getUniformLocationNoThrow(s,"start"),d.startLoc==null)||l.gl.uniform1iv(d.startLoc,o)}},t})();Oo.SliceProgram=a;var n=["x","y","z","w","u","v"];function e(t){if(t===1)return"sourceLoc";if(t<=6)return n.slice(0,t).map(function(o){return"sourceLoc."+o}).join(",");throw Error("Slicing for rank "+t+" is not yet supported")}return Oo}var Fo={},nf;function nm(){if(nf)return Fo;nf=1;/**
 * @license
 * Copyright 2019 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(Fo,"__esModule",{value:!0});var r=Mt(),a=gr(),n=(function(){function e(t){this.variableNames=["source"],this.packedInputs=!0,this.packedOutput=!0,this.outputShape=t,this.rank=t.length;var o=a.getCoordsDataType(this.rank),d=r.getChannels("coords",this.rank),l=r.getChannels("sourceLoc",this.rank),s=this.rank===1?"sourceLoc":"vec2("+l.slice(-2).join()+")",f="getChannel(getSource("+l.join()+"), "+s+")",c=`
      result.x = `+f+`;
      if (++`+d[this.rank-1]+" < "+t[this.rank-1]+`) {
        ++`+l[this.rank-1]+`;
        result.y = `+f+`;
        --`+l[this.rank-1]+`;
      }
    `,i=this.rank===1?"":`
      --`+d[this.rank-1]+`;
      if (++`+d[this.rank-2]+" < "+t[this.rank-2]+`) {
        ++`+l[this.rank-2]+`;
        result.z = `+f+`;
        if (++`+d[this.rank-1]+" < "+t[this.rank-1]+`) {
          ++`+l[this.rank-1]+`;
          result.w = `+f+`;
        }
      }
    `,u=this.rank<=4?`sourceLoc = coords +
            `+o+"("+t.map(function(b,v){return"start["+v+"]"}).join()+");":t.map(function(b,v){return l[v]+" = "+d[v]+" + start["+v+"];"}).join(`
`);this.userCode=`
      uniform int start[`+this.rank+`];
      void main() {
        `+o+` coords = getOutputCoords();
        `+o+` sourceLoc;
        `+u+`
        vec4 result = vec4(0.);
        `+c+`
        `+i+`
        setOutput(result);
      }
    `}return e.prototype.getCustomSetupFunc=function(t){var o=this;if(t.length!==this.rank)throw Error("The rank ("+this.rank+") of the program must match the "+("length of start ("+t.length+")"));return function(d,l){o.startLoc==null&&(o.startLoc=d.getUniformLocationNoThrow(l,"start"),o.startLoc==null)||d.gl.uniform1iv(o.startLoc,t)}},e})();return Fo.SlicePackedProgram=n,Fo}var Mo={},af;function am(){if(af)return Mo;af=1;/**
 * @license
 * Copyright 2017 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(Mo,"__esModule",{value:!0});var r=gr(),a=(function(){function n(e,t,o){this.variableNames=["x"],this.outputShape=o;var d=o.length,l=r.getCoordsDataType(o.length),s=r.getCoordsDataType(o.length),f="";if(d===1)f="coords * strides + begin";else{var c=0;f=o.map(function(i,u){return c++,o.length===1?"coords * strides["+u+"] + begin["+u+"]":"coords["+(c-1)+"] * strides["+u+"] + begin["+u+"]"}).join(",")}this.userCode=`
      `+l+" begin = "+l+"("+e+`);
      `+l+" strides = "+l+"("+t+`);

      void main() {
        `+s+` coords = getOutputCoords();
        setOutput(getX(`+f+`));
      }
    `}return n})();return Mo.StridedSliceProgram=a,Mo}var Io={},of;function om(){if(of)return Io;of=1;/**
 * @license
 * Copyright 2017 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(Io,"__esModule",{value:!0});var r=sr(),a=Jr(),n=(function(){function d(l){this.gpgpu=l,this.numUsedTextures=0,this.numFreeTextures=0,this.freeTextures={},this.logEnabled=!1,this.usedTextures={}}return d.prototype.acquireTexture=function(l,s,f){var c=t(s,f),i=o(l,c,f);if(i in this.freeTextures||(this.freeTextures[i]=[]),i in this.usedTextures||(this.usedTextures[i]=[]),this.freeTextures[i].length>0){this.numFreeTextures--,this.numUsedTextures++,this.log();var u=this.freeTextures[i].shift();return this.usedTextures[i].push(u),u}this.numUsedTextures++,this.log();var b;return c===a.PhysicalTextureType.PACKED_2X2_FLOAT32?b=this.gpgpu.createPackedMatrixTexture(l[0],l[1]):c===a.PhysicalTextureType.PACKED_2X2_FLOAT16?b=this.gpgpu.createFloat16PackedMatrixTexture(l[0],l[1]):c===a.PhysicalTextureType.UNPACKED_FLOAT32?b=this.gpgpu.createFloat32MatrixTexture(l[0],l[1]):c===a.PhysicalTextureType.UNPACKED_FLOAT16?b=this.gpgpu.createFloat16MatrixTexture(l[0],l[1]):c===a.PhysicalTextureType.PACKED_4X1_UNSIGNED_BYTE&&(b=this.gpgpu.createUnsignedBytesMatrixTexture(l[0],l[1])),this.usedTextures[i].push(b),b},d.prototype.releaseTexture=function(l,s,f,c){if(this.freeTextures!=null){var i=t(f,c),u=o(s,i,c);u in this.freeTextures||(this.freeTextures[u]=[]),this.freeTextures[u].push(l),this.numFreeTextures++,this.numUsedTextures--;var b=this.usedTextures[u],v=b.indexOf(l);if(v<0)throw new Error("Cannot release a texture that was never provided by this texture manager");b.splice(v,1),this.log()}},d.prototype.log=function(){if(this.logEnabled){var l=this.numFreeTextures+this.numUsedTextures;console.log("Free/Used",this.numFreeTextures+" / "+this.numUsedTextures,"("+l+")")}},d.prototype.getNumUsedTextures=function(){return this.numUsedTextures},d.prototype.getNumFreeTextures=function(){return this.numFreeTextures},d.prototype.dispose=function(){var l=this;if(this.freeTextures!=null){for(var s in this.freeTextures)this.freeTextures[s].forEach(function(f){l.gpgpu.deleteMatrixTexture(f)});for(var s in this.usedTextures)this.usedTextures[s].forEach(function(c){l.gpgpu.deleteMatrixTexture(c)});this.freeTextures=null,this.usedTextures=null,this.numUsedTextures=0,this.numFreeTextures=0}},d})();Io.TextureManager=n;function e(d){return r.env().getBool("WEBGL_RENDER_FLOAT32_ENABLED")?d?a.PhysicalTextureType.PACKED_2X2_FLOAT32:a.PhysicalTextureType.UNPACKED_FLOAT32:d?a.PhysicalTextureType.PACKED_2X2_FLOAT16:a.PhysicalTextureType.UNPACKED_FLOAT16}function t(d,l){if(d===a.TextureUsage.UPLOAD)return a.PhysicalTextureType.PACKED_2X2_FLOAT32;if(d===a.TextureUsage.RENDER||d==null)return e(l);if(d===a.TextureUsage.DOWNLOAD||d===a.TextureUsage.PIXELS)return a.PhysicalTextureType.PACKED_4X1_UNSIGNED_BYTE;throw new Error("Unknown logical texture type "+d)}function o(d,l,s){return d[0]+"_"+d[1]+"_"+l+"_"+s}return Io}var Bo={},sf;function im(){if(sf)return Bo;sf=1;/**
 * @license
 * Copyright 2017 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(Bo,"__esModule",{value:!0});var r=gr(),a=(function(){function e(t,o){this.variableNames=["A"];for(var d=new Array(t.length),l=0;l<d.length;l++)d[l]=t[l]*o[l];this.outputShape=d,this.rank=d.length;var s=r.getCoordsDataType(this.rank),f=n(t);this.userCode=`
      void main() {
        `+s+` resRC = getOutputCoords();
        setOutput(getA(`+f+`));
      }
    `}return e})();Bo.TileProgram=a;function n(e){var t=e.length;if(t>5)throw Error("Tile for rank "+t+" is not yet supported");if(t===1)return"imod(resRC, "+e[0]+")";for(var o=["resRC.x","resRC.y","resRC.z","resRC.w","resRC.u"],d=[],l=0;l<e.length;l++)d.push("imod("+o[l]+", "+e[l]+")");return d.join()}return Bo}var Lo={},uf;function sm(){if(uf)return Lo;uf=1;/**
 * @license
 * Copyright 2017 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(Lo,"__esModule",{value:!0});var r=gr(),a=(function(){function e(t,o){this.variableNames=["A"];for(var d=new Array(t.length),l=0;l<d.length;l++)d[l]=t[o[l]];this.outputShape=d,this.rank=d.length;var s=r.getCoordsDataType(this.rank),f=n(o);this.userCode=`
    void main() {
      `+s+` resRC = getOutputCoords();
      setOutput(getA(`+f+`));
    }
    `}return e})();Lo.TransposeProgram=a;function n(e){var t=e.length;if(t>6)throw Error("Transpose for rank "+t+" is not yet supported");for(var o=["resRC.x","resRC.y","resRC.z","resRC.w","resRC.u","resRC.v"],d=new Array(t),l=0;l<e.length;l++)d[e[l]]=o[l];return d.join()}return Lo}var Wo={},cf;function um(){if(cf)return Wo;cf=1;/**
 * @license
 * Copyright 2019 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(Wo,"__esModule",{value:!0});var r=Mt(),a=gr(),n=(function(){function e(t,o){this.variableNames=["A"],this.packedInputs=!0,this.packedOutput=!0;for(var d=new Array(t.length),l=0;l<d.length;l++)d[l]=t[o[l]];if(this.outputShape=d,this.rank=d.length,this.rank>6)throw Error("Packed transpose for rank "+this.rank+" is not yet supported.");for(var s=a.getCoordsDataType(this.rank),f=r.getVecChannels("rc",this.rank),c=new Array(this.rank),l=0;l<o.length;l++)c[o[l]]=f[l];var i="vec2("+c.slice(-2).join()+")",u="++"+f[this.rank-1]+" < "+d[this.rank-1],b="getChannel(getA("+c.join()+"), "+i+")";this.userCode=`
    void main() {
      `+s+` rc = getOutputCoords();
      vec4 result = vec4(0.);
      result[0] = `+b+`;
      if(`+u+`) {
        result[1] = `+b+`;
      }
      --`+f[this.rank-1]+`;
      if(++`+f[this.rank-2]+" < "+d[this.rank-2]+`) {
        result[2] = `+b+`;
        if(`+u+`) {
          result[3] = `+b+`;
        }
      }
      setOutput(result);
    }
    `}return e})();return Wo.TransposePackedProgram=n,Wo}var qe={},St={},lf;function gh(){if(lf)return St;lf=1;/**
 * @license
 * Copyright 2018 Google LLC. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */return Object.defineProperty(St,"__esModule",{value:!0}),St.ERF_P=.3275911,St.ERF_A1=.254829592,St.ERF_A2=-.284496736,St.ERF_A3=1.421413741,St.ERF_A4=-1.453152027,St.ERF_A5=1.061405429,St}var da={},ff;function Ys(){if(ff)return da;ff=1;/**
 * @license
 * Copyright 2018 Google LLC. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */return Object.defineProperty(da,"__esModule",{value:!0}),da.SELU_SCALEALPHA=1.7580993408473768,da.SELU_SCALE=1.0507009873554805,da}var df;function Is(){if(df)return qe;df=1;/**
 * @license
 * Copyright 2017 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(qe,"__esModule",{value:!0});var r=gh(),a=Ys(),n=(function(){function o(d,l){this.variableNames=["A"],this.outputShape=d,this.userCode=`
      float unaryOperation(float x) {
        `+l+`
      }

      void main() {
        float x = getAAtOutCoords();
        float y = unaryOperation(x);

        setOutput(y);
      }
    `}return o})();qe.UnaryOpProgram=n;var e="if (isnan(x)) return x;";qe.LINEAR="return x;",qe.ABS="return abs(x);",qe.RELU=e+`
  return (x < 0.0) ? 0.0 : x;
`,qe.RELU6=e+`
  return (x < 0.0) ? 0.0 : min(6.0, x);
`,qe.ELU="return (x >= 0.0) ? x : (exp(x) - 1.0);",qe.SELU=`
  // Stable and Attracting Fixed Point (0, 1) for Normalized Weights.
  // see: https://arxiv.org/abs/1706.02515
  float scaleAlpha = `+a.SELU_SCALEALPHA+`;
  float scale = `+a.SELU_SCALE+`;
  return (x >= 0.0) ? scale * x : scaleAlpha * (exp(x) - 1.0);
`;function t(o){return o===void 0&&(o=0),e+(`
    return x > 0.0 ? 1.0 : float(`+o+`);
  `)}return qe.STEP=t,qe.NEG="return -x;",qe.CEIL="return ceil(x);",qe.FLOOR="return floor(x);",qe.SIGN=`
  if (isnan(x)) { return 0.0; }
  return sign(x);
`,qe.IS_NAN="return float(isnan(x));",qe.IS_INF="return float(isinf(x));",qe.IS_FINITE="return float(!isnan(x) && !isinf(x));",qe.ROUND=`
  // OpenGL ES does not support round function.
  // The algorithm is based on banker's rounding.
  float base = floor(x);
  if ((x - base) < 0.5) {
    return floor(x);
  } else if ((x - base) > 0.5) {
    return ceil(x);
  } else {
    if (mod(base, 2.0) == 0.0) {
      return base;
    } else {
      return base + 1.0;
    }
  }
`,qe.EXP="return exp(x);",qe.EXPM1="return exp(x) - 1.0;",qe.LOG=`if (x < 0.0) return NAN;
  return log(x);`,qe.LOG1P="return log(1.0 + x);",qe.SQRT="return sqrt(x);",qe.RSQRT="return inversesqrt(x);",qe.SIGMOID="return 1.0 / (1.0 + exp(-1.0 * x));",qe.SOFTPLUS=`
  float epsilon = 1.1920928955078125e-7;
  float threshold = log(epsilon) + 2.0;

  bool too_large = x > -threshold;
  bool too_small = x < threshold;

  float result;
  float exp_x = exp(x);

  if (too_large){
    result = x;
  }
  else if (too_small){
    result = exp_x;
  }
  else{
    result = log(exp_x + 1.0);
  }
  return result;
`,qe.SIN=e+`
  return sin(x);
`,qe.COS=e+`
  return cos(x);
`,qe.TAN="return tan(x);",qe.ASIN=e+`
  if (abs(x) > 1.) {
    return NAN;
  }
  return asin(x);
`,qe.ACOS=e+`
  if (abs(x) > 1.) {
    return NAN;
  }
  return acos(x);
`,qe.ATAN=e+`
  return atan(x);
`,qe.SINH=`
  float e2x = exp(x);
  return (e2x - 1.0 / e2x) / 2.0;
`,qe.COSH=`
  float e2x = exp(-x);
  return (e2x + 1.0 / e2x) / 2.0;
`,qe.TANH=`
  float e2x = exp(-2.0 * abs(x));
  return sign(x) * (1.0 - e2x) / (1.0 + e2x);
`,qe.ASINH=e+"return log(x + sqrt(x * x + 1.0));",qe.ACOSH=e+`
  if (x < 1.0) return NAN;
  return log(x + sqrt(x * x - 1.0));`,qe.ATANH=e+`
  if ((x < -1.0) || (x > 1.0)) return NAN;
  return (log(1.0 + x) - log(1.0 - x)) / 2.0;`,qe.ERF=`
  // Error function is calculated approximately with elementary function.
  // See "Handbook of Mathematical Functions with Formulas,
  // Graphs, and Mathematical Tables", Abramowitz and Stegun.
  float p = `+r.ERF_P+`;
  float a1 = `+r.ERF_A1+`;
  float a2 = `+r.ERF_A2+`;
  float a3 = `+r.ERF_A3+`;
  float a4 = `+r.ERF_A4+`;
  float a5 = `+r.ERF_A5+`;

  float sign = sign(x);
  x = abs(x);
  float t = 1.0 / (1.0 + p * x);
  return sign * (1.0 - (((((a5*t + a4)*t) + a3)*t + a2)*t + a1)*t*exp(-x*x));
`,qe.SQUARE="return x * x;",qe.RECIPROCAL="return 1.0 / x;",qe.LOGICAL_NOT="return float(!(x >= 1.0));",qe.TO_INT="return float(int(x));",qe.CLONE="return x;",qe}var Ct={},hf;function vf(){if(hf)return Ct;hf=1;/**
 * @license
 * Copyright 2018 Google LLC. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(Ct,"__esModule",{value:!0}),Ct.LINEAR="return x;",Ct.LOG=`
  vec4 result = log(x);
  vec4 isNaN = vec4(lessThan(x, vec4(0.0)));
  result.r = isNaN.r == 1.0 ? NAN : result.r;
  result.g = isNaN.g == 1.0 ? NAN : result.g;
  result.b = isNaN.b == 1.0 ? NAN : result.b;
  result.a = isNaN.a == 1.0 ? NAN : result.a;

  return result;
`,Ct.RELU=`
  vec4 result = x * vec4(greaterThanEqual(x, vec4(0.0)));
  bvec4 isNaN = isnan(x);

  result.r = isNaN.r ? x.r : result.r;
  result.g = isNaN.g ? x.g : result.g;
  result.b = isNaN.b ? x.b : result.b;
  result.a = isNaN.a ? x.a : result.a;

  return result;
`,Ct.RELU6=`
  vec4 result = min(x, vec4(6.)) * vec4(greaterThanEqual(x, vec4(0.0)));
  bvec4 isNaN = isnan(x);

  result.r = isNaN.r ? x.r : result.r;
  result.g = isNaN.g ? x.g : result.g;
  result.b = isNaN.b ? x.b : result.b;
  result.a = isNaN.a ? x.a : result.a;

  return result;
`,Ct.ELU=`
  vec4 result;

  result.r = (x.r >= 0.0) ? x.r : (exp(x.r) - 1.0);
  result.g = (x.g >= 0.0) ? x.g : (exp(x.g) - 1.0);
  result.b = (x.b >= 0.0) ? x.b : (exp(x.b) - 1.0);
  result.a = (x.a >= 0.0) ? x.a : (exp(x.a) - 1.0);

  return result;
`;var r=(function(){function a(n,e){this.variableNames=["A"],this.packedInputs=!0,this.packedOutput=!0,this.outputShape=n,this.userCode=`
      vec4 unaryOperation(vec4 x) {
        `+e+`
      }

      void main() {
        vec4 x = getAAtOutCoords();
        vec4 y = unaryOperation(x);

        setOutput(y);
      }
    `}return a})();return Ct.UnaryOpPackedProgram=r,Ct}var Go={},pf;function cm(){if(pf)return Go;pf=1;/**
 * @license
 * Copyright 2018 Google LLC. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(Go,"__esModule",{value:!0});var r=Mt(),a=gr(),n=(function(){function e(t){this.variableNames=["A"],this.packedInputs=!0,this.packedOutput=!1,this.outputShape=t;var o=t.length,d=r.getChannels("rc",o),l=a.getCoordsDataType(o),s=r.getSourceCoords(o,d),f=d.slice(-2),c=o<=1?"rc":"vec2("+f.join(",")+")";this.userCode=`
      void main() {
        `+l+` rc = getOutputCoords();
        vec4 packedInput = getA(`+s+`);

        setOutput(getChannel(packedInput, `+c+`));
      }
    `}return e})();return Go.UnpackProgram=n,Go}var mf;function yh(){return mf||(mf=1,(function(r){/**
 * @license
 * Copyright 2017 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */var a=wt&&wt.__extends||(function(){var ir=function(ce,P){return ir=Object.setPrototypeOf||{__proto__:[]}instanceof Array&&function(F,H){F.__proto__=H}||function(F,H){for(var re in H)H.hasOwnProperty(re)&&(F[re]=H[re])},ir(ce,P)};return function(ce,P){ir(ce,P);function F(){this.constructor=ce}ce.prototype=P===null?Object.create(P):(F.prototype=P.prototype,new F)}})(),n=wt&&wt.__awaiter||function(ir,ce,P,F){return new(P||(P=Promise))(function(H,re){function fe(me){try{he(F.next(me))}catch(_e){re(_e)}}function ve(me){try{he(F.throw(me))}catch(_e){re(_e)}}function he(me){me.done?H(me.value):new P(function(_e){_e(me.value)}).then(fe,ve)}he((F=F.apply(ir,ce||[])).next())})},e=wt&&wt.__generator||function(ir,ce){var P={label:0,sent:function(){if(re[0]&1)throw re[1];return re[1]},trys:[],ops:[]},F,H,re,fe;return fe={next:ve(0),throw:ve(1),return:ve(2)},typeof Symbol=="function"&&(fe[Symbol.iterator]=function(){return this}),fe;function ve(me){return function(_e){return he([me,_e])}}function he(me){if(F)throw new TypeError("Generator is already executing.");for(;P;)try{if(F=1,H&&(re=me[0]&2?H.return:me[0]?H.throw||((re=H.return)&&re.call(H),0):H.next)&&!(re=re.call(H,me[1])).done)return re;switch(H=0,re&&(me=[me[0]&2,re.value]),me[0]){case 0:case 1:re=me;break;case 4:return P.label++,{value:me[1],done:!1};case 5:P.label++,H=me[1],me=[0];continue;case 7:me=P.ops.pop(),P.trys.pop();continue;default:if(re=P.trys,!(re=re.length>0&&re[re.length-1])&&(me[0]===6||me[0]===2)){P=0;continue}if(me[0]===3&&(!re||me[1]>re[0]&&me[1]<re[3])){P.label=me[1];break}if(me[0]===6&&P.label<re[1]){P.label=re[1],re=me;break}if(re&&P.label<re[2]){P.label=re[2],P.ops.push(me);break}re[2]&&P.ops.pop(),P.trys.pop();continue}me=ce.call(ir,P)}catch(_e){me=[6,_e],H=0}finally{F=re=0}if(me[0]&5)throw me[1];return{value:me[0]?me[1]:void 0,done:!0}}};Object.defineProperty(r,"__esModule",{value:!0}),Bv();var t=Vs(),o=Le(),d=sr(),l=Ur(),s=Hs(),f=gt(),c=uh(),i=Ft(),u=xa(),b=Gn(),v=$s(),g=js(),m=Gi(),y=ch(),h=wa(),_=lh(),p=ur(),x=_a(),w=Pe(),S=Pe(),T=Ks(),C=zi(),R=fh(),N=Ta(),W=dh(),j=hh(),ee=vh(),U=Xs(),oe=rp(),se=tp(),ne=np(),V=ap(),E=op(),A=ip(),D=sp(),k=rl(),B=rl(),I=Fs(),O=Fs(),M=Ms(),L=Ms(),K=Li(),Y=up(),ae=cp(),z=lp(),$=fp(),Q=dp(),q=hp(),X=vp(),Z=pp(),ie=mp(),ue=gp(),pe=yp(),G=_p(),te=bp(),le=xp(),de=wp(),ge=Ep(),ye=Tp(),be=Sp(),we=Cp(),Ee=Pp(),De=Sl(),Te=Sl(),xe=Dp(),Ce=kp(),Ne=Ap(),Oe=mh(),Ie=Rp(),Ge=Np(),Ye=Op(),je=Fp(),Je=Mp(),er=Ip(),Xe=Bp(),rr=Lp(),xr=Wp(),hr=Gp(),yr=qp(),fr=zp(),wr=Up(),kr=Vp(),vr=Hp(),Er=$p(),Vr=jp(),_t=Kp(),Hr=Xp(),qt=Yp(),$n=Qp(),zt=Jp(),bt=Zp(),Ut=em(),jn=rm(),Kn=tm(),Zi=nm(),yn=am(),nn=Jr(),_n=Jr(),bv=om(),xv=im(),wv=sm(),Ev=um(),Me=Is(),Ke=Is(),Vt=vf(),Xn=vf(),Tv=cm(),Ir=ba(),Da={};function Wu(ir){return ir in Da||(Da[ir]={}),Da[ir]}r.getBinaryCache=Wu;function ka(ir,ce){if(ce===void 0&&(ce=!1),ir==="linear")return ce?Vt.LINEAR:Me.LINEAR;if(ir==="relu")return ce?Vt.RELU:Me.RELU;if(ir==="elu")return ce?Vt.ELU:Me.ELU;if(ir==="relu6")return ce?Vt.RELU6:Me.RELU6;if(ir==="prelu")return ce?M.PRELU:I.PRELU;throw new Error("Activation "+ir+" has not been implemented for the WebGL backend.")}var Sv=128,Cv=600;function Pv(){return d.env().global.screen==null?1024:d.env().global.screen.height*d.env().global.screen.width*window.devicePixelRatio*Cv/1024/1024}r.MATMUL_SHARED_DIM_THRESHOLD=1e3;var Gu=(function(ir){a(ce,ir);function ce(P){var F=ir.call(this)||this;if(F.pendingRead=new WeakMap,F.pendingDisposal=new WeakSet,F.dataRefCount=new WeakMap,F.numBytesInGPU=0,F.uploadWaitMs=0,F.downloadWaitMs=0,F.warnedAboutMemory=!1,F.pendingDeletes=0,F.disposed=!1,!d.env().getBool("HAS_WEBGL"))throw new Error("WebGL is not supported on this device");if(P==null){var H=K.getWebGLContext(d.env().getNumber("WEBGL_VERSION"));F.binaryCache=Wu(d.env().getNumber("WEBGL_VERSION")),F.gpgpu=new Oe.GPGPUContext(H),F.canvas=H.canvas,F.gpgpuCreatedLocally=!0}else F.gpgpu=P,F.binaryCache={},F.gpgpuCreatedLocally=!1,F.canvas=P.gl.canvas;return F.textureManager=new bv.TextureManager(F.gpgpu),F.numMBBeforeWarning=Pv(),F.texData=new T.DataStorage(F,o.ENGINE),F}return ce.prototype.numDataIds=function(){return this.texData.numDataIds()+(this.cpuBackend?this.cpuBackend.numDataIds():0)-this.pendingDeletes},ce.prototype.write=function(P,F,H){if(d.env().getBool("DEBUG")&&this.checkNumericalProblems(P),H==="complex64"&&P!=null)throw new Error("Cannot write to a complex64 dtype. Please use tf.complex(real, imag).");var re={};return this.texData.set(re,{shape:F,dtype:H,values:P,usage:_n.TextureUsage.UPLOAD}),re},ce.prototype.move=function(P,F,H,re){if(d.env().getBool("DEBUG")&&this.checkNumericalProblems(F),re==="complex64")throw new Error("Cannot write to a complex64 dtype. Please use tf.complex(real, imag).");this.texData.set(P,{shape:H,dtype:re,values:F,usage:_n.TextureUsage.UPLOAD})},ce.prototype.readSync=function(P){var F=this.texData.get(P),H=F.values,re=F.dtype,fe=F.complexTensors,ve=F.slice,he=F.shape,me=F.isPacked;if(ve!=null){var _e=void 0;me?_e=new Xn.UnaryOpPackedProgram(he,Me.CLONE):_e=new Ke.UnaryOpProgram(he,Me.CLONE);var Se=this.runWebGLProgram(_e,[{dataId:P,shape:he,dtype:re}],re),ke=this.readSync(Se.dataId);return this.disposeData(Se.dataId),ke}if(H!=null)return this.convertAndCacheOnCPU(P);if(re==="string")return H;var Fe=this.activeTimers!=null,We;Fe&&(We=w.now());var tr;if(re==="complex64"){var or=fe.real.dataSync(),ar=fe.imag.dataSync();tr=R.mergeRealAndImagArrays(or,ar)}else tr=this.getValuesFromTexture(P);return Fe&&(this.downloadWaitMs+=w.now()-We),this.convertAndCacheOnCPU(P,tr)},ce.prototype.read=function(P){return n(this,void 0,void 0,function(){var F,H,re,fe,ve,he,me,_e,Se,ke,Fe,We,tr,or,ar,Ar,He,pr,$r,Sr,xt,bn;return e(this,function(Wr){switch(Wr.label){case 0:if(this.pendingRead.has(P))return F=this.pendingRead.get(P),[2,new Promise(function(Ht){return F.push(Ht)})];if(H=this.texData.get(P),re=H.values,fe=H.shape,ve=H.slice,he=H.dtype,me=H.complexTensors,_e=H.isPacked,ve!=null)return Se=void 0,_e?Se=new Xn.UnaryOpPackedProgram(fe,Me.CLONE):Se=new Ke.UnaryOpProgram(fe,Me.CLONE),ke=this.runWebGLProgram(Se,[{dataId:P,shape:fe,dtype:he}],he),Fe=this.read(ke.dataId),this.disposeData(ke.dataId),[2,Fe];if(re!=null)return[2,this.convertAndCacheOnCPU(P)];if(!d.env().getBool("WEBGL_DOWNLOAD_FLOAT_ENABLED")&&d.env().getNumber("WEBGL_VERSION")===2)throw new Error("tensor.data() with WEBGL_DOWNLOAD_FLOAT_ENABLED=false and WEBGL_VERSION=2 not yet supported.");return We=null,he!=="complex64"&&d.env().get("WEBGL_BUFFER_SUPPORTED")&&(tr=this.decode(P),or=this.texData.get(tr.dataId),We=(bn=this.gpgpu).createBufferFromTexture.apply(bn,[or.texture].concat(nn.getDenseTexShape(fe)))),this.pendingRead.set(P,[]),he==="complex64"?[3,2]:[4,this.gpgpu.createAndWaitForFence()];case 1:Wr.sent(),Wr.label=2;case 2:return he!=="complex64"?[3,4]:[4,Promise.all([me.real.data(),me.imag.data()])];case 3:return Ar=Wr.sent(),He=Ar[0],pr=Ar[1],ar=R.mergeRealAndImagArrays(He,pr),[3,5];case 4:We==null?ar=this.getValuesFromTexture(P):($r=w.sizeFromShape(fe),ar=this.gpgpu.downloadFloat32MatrixFromBuffer(We,$r)),Wr.label=5;case 5:return tr!=null&&this.disposeData(tr.dataId),Sr=this.convertAndCacheOnCPU(P,ar),xt=this.pendingRead.get(P),this.pendingRead.delete(P),xt.forEach(function(Ht){return Ht(Sr)}),this.pendingDisposal.has(P)&&(this.pendingDisposal.delete(P),this.disposeData(P),this.pendingDeletes--),[2,Sr]}})})},ce.prototype.checkNumericalProblems=function(P){if(P!=null)for(var F=0;F<P.length;F++){var H=P[F];if(!Ir.canBeRepresented(H))throw d.env().getBool("WEBGL_RENDER_FLOAT32_CAPABLE")?Error("The value "+H+" cannot be represented with your current settings. Consider enabling float32 rendering: 'tf.env().set('WEBGL_RENDER_FLOAT32_ENABLED', true);'"):Error("The value "+H+" cannot be represented on this device.")}},ce.prototype.getValuesFromTexture=function(P){var F,H=this.texData.get(P),re=H.shape,fe=H.dtype,ve=H.isPacked,he=w.sizeFromShape(re);if(d.env().getBool("WEBGL_DOWNLOAD_FLOAT_ENABLED")){var me=this.decode(P),_e=this.texData.get(me.dataId),Se=(F=this.gpgpu).downloadMatrixFromPackedTexture.apply(F,[_e.texture].concat(nn.getDenseTexShape(re))).subarray(0,he);return this.disposeData(me.dataId),Se}var ke=d.env().getBool("WEBGL_PACK")&&ve===!0,Fe=ke?Ir.getShapeAs3D(re):re,We=ke?new be.EncodeFloatPackedProgram(Fe):new ye.EncodeFloatProgram(Fe),tr=this.runWebGLProgram(We,[{shape:Fe,dtype:fe,dataId:P}],"float32"),or=this.texData.get(tr.dataId),ar=this.gpgpu.downloadByteEncodedFloatMatrixFromOutputTexture(or.texture,or.texShape[0],or.texShape[1]).subarray(0,he);return this.disposeData(tr.dataId),ar},ce.prototype.time=function(P){return n(this,void 0,void 0,function(){var F,H,re,fe,ve,he,me;return e(this,function(_e){switch(_e.label){case 0:return F=this.activeTimers,H=[],re=!1,this.programTimersStack==null?(this.programTimersStack=H,re=!0):this.activeTimers.push(H),this.activeTimers=H,P(),fe=w.flatten(this.activeTimers.map(function(Se){return Se.query})).filter(function(Se){return Se!=null}),ve=w.flatten(this.activeTimers.map(function(Se){return Se.name})).filter(function(Se){return Se!=null}),this.activeTimers=F,re&&(this.programTimersStack=null),he={uploadWaitMs:this.uploadWaitMs,downloadWaitMs:this.downloadWaitMs,kernelMs:null,wallMs:null},d.env().getNumber("WEBGL_DISJOINT_QUERY_TIMER_EXTENSION_RELIABLE")>0?[4,Promise.all(fe)]:[3,2];case 1:return me=_e.sent(),he.kernelMs=w.sum(me),he.getExtraProfileInfo=function(){return me.map(function(Se,ke){return{name:ve[ke],ms:Se}}).map(function(Se){return Se.name+": "+Se.ms}).join(", ")},[3,3];case 2:he.kernelMs={error:"WebGL query timers are not supported in this environment."},_e.label=3;case 3:return this.uploadWaitMs=0,this.downloadWaitMs=0,[2,he]}})})},ce.prototype.memory=function(){return{unreliable:!1,numBytesInGPU:this.numBytesInGPU}},ce.prototype.startTimer=function(){return d.env().getNumber("WEBGL_DISJOINT_QUERY_TIMER_EXTENSION_RELIABLE")>0?this.gpgpu.beginQuery():{startMs:w.now(),endMs:null}},ce.prototype.endTimer=function(P){return d.env().getNumber("WEBGL_DISJOINT_QUERY_TIMER_EXTENSION_RELIABLE")>0?(this.gpgpu.endQuery(),P):(P.endMs=w.now(),P)},ce.prototype.getQueryTime=function(P){return n(this,void 0,void 0,function(){var F;return e(this,function(H){return d.env().getNumber("WEBGL_DISJOINT_QUERY_TIMER_EXTENSION_RELIABLE")>0?[2,this.gpgpu.waitForQueryAndGetTime(P)]:(F=P,[2,F.endMs-F.startMs])})})},ce.prototype.disposeData=function(P){if(!this.pendingDisposal.has(P)){if(this.pendingRead.has(P)){this.pendingDisposal.add(P),this.pendingDeletes++;return}if(this.texData.has(P)){this.releaseGPUData(P);var F=this.texData.get(P).complexTensors;F!=null&&(F.real.dispose(),F.imag.dispose()),this.texData.delete(P)}}},ce.prototype.releaseGPUData=function(P){var F=this.texData.get(P),H=F.texture,re=F.dtype,fe=F.texShape,ve=F.usage,he=F.isPacked,me=F.slice,_e=me&&me.origDataId||P,Se=this.dataRefCount.get(_e);Se>1?this.dataRefCount.set(_e,Se-1):(this.dataRefCount.delete(_e),H!=null&&(this.numBytesInGPU-=this.computeBytes(fe,re),this.textureManager.releaseTexture(H,fe,ve,he)));var ke=this.texData.get(P);ke.texture=null,ke.texShape=null,ke.isPacked=!1,ke.slice=null},ce.prototype.getTexture=function(P){return this.uploadToGPU(P),this.texData.get(P).texture},ce.prototype.getDataInfo=function(P){return this.texData.get(P)},ce.prototype.getCPUBackend=function(){return d.env().getBool("WEBGL_CPU_FORWARD")?(this.cpuBackend==null&&(this.cpuBackend=o.ENGINE.findBackend("cpu")),this.cpuBackend):null},ce.prototype.shouldExecuteOnCPU=function(P,F){var H=this;return F===void 0&&(F=Sv),this.getCPUBackend()!=null&&P.every(function(re){return H.texData.get(re.dataId).texture==null&&re.size<F})},ce.prototype.getGPGPUContext=function(){return this.gpgpu},ce.prototype.complex=function(P,F){var H=this.makeOutput(P.shape,"complex64"),re=this.texData.get(H.dataId);return re.complexTensors={real:o.ENGINE.keep(P.clone()),imag:o.ENGINE.keep(F.clone())},H},ce.prototype.real=function(P){var F=this.texData.get(P.dataId);return F.complexTensors.real.clone()},ce.prototype.imag=function(P){var F=this.texData.get(P.dataId);return F.complexTensors.imag.clone()},ce.prototype.slice=function(P,F,H){if(this.shouldExecuteOnCPU([P]))return this.cpuBackend.slice(P,F,H);if(w.sizeFromShape(H)===0)return p.tensor([],H,P.dtype);var re=this.texData.get(P.dataId).isPacked,fe=h.isSliceContinous(P.shape,F,H);if(re||!fe){var ve=d.env().getBool("WEBGL_PACK_ARRAY_OPERATIONS")?new Zi.SlicePackedProgram(H):new Kn.SliceProgram(H),he=ve.getCustomSetupFunc(F);return this.compileAndRun(ve,[P],null,he)}return this.uploadToGPU(P.dataId),this.shallowSlice(P,F,H)},ce.prototype.shallowSlice=function(P,F,H){var re=this.texData.get(P.dataId),fe=this.makeOutput(H,P.dtype),ve=this.texData.get(fe.dataId);Object.assign(ve,re),ve.shape=H,ve.dtype=P.dtype;var he=h.computeFlatOffset(F,P.strides);re.slice&&(he+=re.slice.flatOffset),ve.slice={flatOffset:he,origDataId:re.slice&&re.slice.origDataId||P.dataId};var me=this.dataRefCount.get(ve.slice.origDataId)||1;return this.dataRefCount.set(ve.slice.origDataId,me+1),fe},ce.prototype.stridedSlice=function(P,F,H,re){if(this.shouldExecuteOnCPU([P]))return this.cpuBackend.stridedSlice(P,F,H,re);var fe=h.computeOutShape(F,H,re);if(fe.some(function(he){return he===0}))return p.tensor([],fe);var ve=new yn.StridedSliceProgram(F,re,fe);return this.compileAndRun(ve,[P])},ce.prototype.reverse=function(P,F){var H=d.env().getBool("WEBGL_PACK_ARRAY_OPERATIONS")?new zt.ReversePackedProgram(P.shape,F):new $n.ReverseProgram(P.shape,F);return this.compileAndRun(H,[P])},ce.prototype.concat=function(P,F){if(P[0].dtype==="complex64"){var H=P.map(function(We){return u.real(We)}),re=P.map(function(We){return u.imag(We)});return u.complex(this.concat(H,F),this.concat(re,F))}if(this.shouldExecuteOnCPU(P))return this.cpuBackend.concat(P,F);if(P.length===1)return P[0];if(P.length>d.env().getNumber("WEBGL_MAX_TEXTURES_IN_SHADER")){var fe=Math.floor(P.length/2),ve=this.concat(P.slice(0,fe),F),he=this.concat(P.slice(fe),F);return this.concat([ve,he],F)}if(d.env().getBool("WEBGL_PACK_ARRAY_OPERATIONS")&&P[0].rank>1){var me=new Q.ConcatPackedProgram(P.map(function(We){return We.shape}),F);return this.compileAndRun(me,P)}var _e=b.computeOutShape(P.map(function(We){return We.shape}),F),Se=P.map(function(We){return We.as2D(-1,S.sizeFromShape(We.shape.slice(F)))}),ke=new $.ConcatProgram(Se.map(function(We){return We.shape})),Fe=this.compileAndRun(ke,Se);return Fe.reshape(_e)},ce.prototype.neg=function(P){if(this.shouldExecuteOnCPU([P]))return this.cpuBackend.neg(P);if(d.env().getBool("WEBGL_PACK_UNARY_OPERATIONS"))return this.packedUnaryOp(P,Me.NEG,P.dtype);var F=new Ke.UnaryOpProgram(P.shape,Me.NEG);return this.compileAndRun(F,[P])},ce.prototype.batchMatMul=function(P,F,H,re){var fe=H?P.shape[2]:P.shape[1],ve=re?F.shape[1]:F.shape[2],he=H?P.shape[1]:P.shape[2],me=P.shape,_e=me[0];if((fe===1||ve===1)&&he>r.MATMUL_SHARED_DIM_THRESHOLD){H&&(P=P.transpose([0,2,1])),re&&(F=F.transpose([0,2,1]));var Se=ve===1?P:P.as3D(_e,he,1),ke=ve===1?2:1,Fe=ve===1?F.as3D(_e,1,he):F;return this.multiply(Se,Fe).sum(ke,!0)}var We=x.upcastType(P.dtype,F.dtype),tr=new Xe.MatMulPackedProgram(P.shape,[_e,fe,ve],H,re);return this.compileAndRun(tr,[P,F],We)},ce.prototype.fusedBatchMatMul=function(P){var F=P.a,H=P.b,re=P.transposeA,fe=P.transposeB,ve=P.bias,he=P.activation,me=P.preluActivationWeights,_e=re?F.shape[2]:F.shape[1],Se=fe?H.shape[1]:H.shape[2],ke=F.shape,Fe=ke[0],We=x.upcastType(F.dtype,H.dtype),tr=ve!=null,or=me!=null,ar=he?ka(he,!0):null,Ar=new Xe.MatMulPackedProgram(F.shape,[Fe,_e,Se],re,fe,tr,ar,or),He=[F,H];return ve&&He.push(ve),me&&He.push(me),this.compileAndRun(Ar,He,We)},ce.prototype.multiply=function(P,F){if(P.dtype==="complex64"){var H=this.texData.get(P.dataId),re=this.texData.get(F.dataId),fe=new B.BinaryOpComplexProgram(k.COMPLEX_MULTIPLY.REAL,P.shape,F.shape),ve=new B.BinaryOpComplexProgram(k.COMPLEX_MULTIPLY.IMAG,P.shape,F.shape),he=[this.makeComplexComponentTensorInfo(P,H.complexTensors.real),this.makeComplexComponentTensorInfo(P,H.complexTensors.imag),this.makeComplexComponentTensorInfo(F,re.complexTensors.real),this.makeComplexComponentTensorInfo(F,re.complexTensors.imag)],me=this.compileAndRun(fe,he),_e=this.compileAndRun(ve,he),Se=this.complex(me,_e);return me.dispose(),_e.dispose(),Se}if(this.shouldExecuteOnCPU([P,F]))return this.cpuBackend.multiply(P,F);if(d.env().getBool("WEBGL_PACK_BINARY_OPERATIONS"))return this.packedBinaryOp(P,F,I.MUL,P.dtype);var ke=new O.BinaryOpProgram(I.MUL,P.shape,F.shape);return this.compileAndRun(ke,[P,F],P.dtype)},ce.prototype.batchNormalization=function(P,F,H,re,fe,ve){var he=[P,F,H],me=null;ve!=null&&(me=ve.shape,he.push(ve));var _e=null;if(fe!=null&&(_e=fe.shape,he.push(fe)),d.env().getBool("WEBGL_PACK_NORMALIZATION")){var Se=new D.BatchNormPackedProgram(P.shape,F.shape,H.shape,me,_e,re);return this.compileAndRun(Se,he)}var ke=new A.BatchNormProgram(P.shape,F.shape,H.shape,me,_e,re);return this.compileAndRun(ke,he)},ce.prototype.localResponseNormalization4D=function(P,F,H,re,fe){var ve=d.env().getBool("WEBGL_PACK_NORMALIZATION")?new Je.LRNPackedProgram(P.shape,F,H,re,fe):new Ye.LRNProgram(P.shape,F,H,re,fe);return this.compileAndRun(ve,[P])},ce.prototype.LRNGrad=function(P,F,H,re,fe,ve,he){var me=new je.LRNGradProgram(F.shape,re,fe,ve,he);return this.compileAndRun(me,[F,H,P])},ce.prototype.tile=function(P,F){if(P.dtype==="string"){var H=this.readSync(P.dataId),re=H.map(function(he){return w.decodeString(he)}),fe=f.buffer(P.shape,P.dtype,re);return j.tile(fe,F)}var ve=new xv.TileProgram(P.shape,F);return this.compileAndRun(ve,[P])},ce.prototype.pad=function(P,F,H){var re=d.env().getBool("WEBGL_PACK_ARRAY_OPERATIONS")?new fr.PadPackedProgram(P.shape,F,H):new yr.PadProgram(P.shape,F,H);return this.compileAndRun(re,[P])},ce.prototype.transpose=function(P,F){if(this.shouldExecuteOnCPU([P]))return this.cpuBackend.transpose(P,F);var H=d.env().getBool("WEBGL_PACK_ARRAY_OPERATIONS")?new Ev.TransposePackedProgram(P.shape,F):new wv.TransposeProgram(P.shape,F);return this.compileAndRun(H,[P])},ce.prototype.gather=function(P,F,H){if(this.shouldExecuteOnCPU([P,F]))return this.cpuBackend.gather(P,F,H);var re=new Ce.GatherProgram(P.shape,F.size,H);return this.compileAndRun(re,[P,F])},ce.prototype.batchToSpaceND=function(P,F,H){w.assert(P.rank<=4,function(){return"batchToSpaceND for rank > 4 with a WebGL backend not implemented yet"});var re=F.reduce(function(Se,ke){return Se*ke}),fe=c.getReshaped(P.shape,F,re),ve=c.getPermuted(fe.length,F.length),he=c.getReshapedPermuted(P.shape,F,re),me=c.getSliceBeginCoords(H,F.length),_e=c.getSliceSize(he,H,F.length);return P.reshape(fe).transpose(ve).reshape(he).slice(me,_e)},ce.prototype.spaceToBatchND=function(P,F,H){w.assert(P.rank<=4,function(){return"spaceToBatchND for rank > 4 with a WebGL backend not implemented yet"});var re=F.reduce(function(ke,Fe){return ke*Fe}),fe=[[0,0]];fe.push.apply(fe,H);for(var ve=1+F.length;ve<P.shape.length;++ve)fe.push([0,0]);var he=P.pad(fe),me=c.getReshaped(he.shape,F,re,!1),_e=c.getPermuted(me.length,F.length,!1),Se=c.getReshapedPermuted(he.shape,F,re,!1);return he.reshape(me).transpose(_e).reshape(Se)},ce.prototype.reduce=function(P,F,H){var re=P.shape[0],fe=P.shape[1],ve=g.computeOptimalWindowSize(fe),he={windowSize:ve,inSize:fe,batchSize:re},me=new kr.ReduceProgram(he,F),_e=this.compileAndRun(me,[P],H);return _e.shape[1]===1?_e:this.reduce(_e,F,H)},ce.prototype.argReduce=function(P,F,H){H===void 0&&(H=null);var re=P.shape[0],fe=P.shape[1];H!=null&&(re=H.shape[0],fe=H.shape[1]);var ve=g.computeOptimalWindowSize(fe),he={windowSize:ve,inSize:fe,batchSize:re},me=new ne.ArgMinMaxProgram(he,F,H==null),_e=[P];H!=null&&_e.push(H);var Se=this.compileAndRun(me,_e,"int32");return Se.shape[1]===1?Se:this.argReduce(P,F,Se)},ce.prototype.argReducePacked=function(P,F,H){H===void 0&&(H=null);var re=H!=null?H.shape:P.shape,fe=re[re.length-1],ve=g.computeOptimalWindowSize(fe),he=new V.ArgMinMaxPackedProgram(re,ve,F,H==null),me=H==null?[P]:[P,H],_e=this.compileAndRun(he,me,"int32");return _e.rank===P.rank?this.argReducePacked(P,F,_e):_e},ce.prototype.sum=function(P,F){i.assertAxesAreInnerMostDims("sum",F,P.rank);var H=i.computeOutAndReduceShapes(P.shape,F),re=H[0],fe=H[1],ve=w.sizeFromShape(fe),he=P.as2D(-1,ve),me=x.sumOutType(P.dtype);return this.reduce(he,"sum",me).reshape(re)},ce.prototype.prod=function(P,F){if(this.shouldExecuteOnCPU([P]))return this.cpuBackend.prod(P,F);var H=i.computeOutAndReduceShapes(P.shape,F),re=H[0],fe=H[1],ve=w.sizeFromShape(fe),he=P.as2D(-1,ve),me=x.sumOutType(P.dtype);return this.reduce(he,"prod",me).reshape(re)},ce.prototype.unsortedSegmentSum=function(P,F,H){var re=0,fe=i.getAxesPermutation([re],P.rank),ve=P;fe!=null&&(ve=P.transpose(fe),re=i.getInnerMostAxes(1,P.rank)[0]);var he=y.computeOutShape(ve.shape,re,H),me=w.sizeFromShape([ve.shape[re]]),_e=ve.as2D(-1,me),Se=x.sumOutType(P.dtype),ke=this.segOpCompute(_e,"unsortedSegmentSum",F,Se,H).reshape(he);return fe!=null&&(ke=ke.transpose(i.getUndoAxesPermutation(fe))),ke},ce.prototype.segOpCompute=function(P,F,H,re,fe){var ve=P.shape[0],he=P.shape[1],me=y.segOpComputeOptimalWindowSize(he,fe),_e={windowSize:me,inSize:he,batchSize:ve,numSegments:fe},Se=new Ut.SegmentOpProgram(_e,F),ke=this.compileAndRun(Se,[P,H],re);return ke.shape[1]===fe?ke:(H=p.range(0,fe).tile([he/me]),this.segOpCompute(ke,F,H,re,fe))},ce.prototype.argMinMaxReduce=function(P,F,H){var re=[F];if(i.assertAxesAreInnerMostDims("arg"+H.charAt(0).toUpperCase()+H.slice(1),re,P.rank),!d.env().getBool("WEBGL_PACK_REDUCE")||P.rank<=2){var fe=i.computeOutAndReduceShapes(P.shape,re),ve=fe[0],he=fe[1],me=w.sizeFromShape(he),_e=P.as2D(-1,me);return this.argReduce(_e,H).reshape(ve)}return this.argReducePacked(P,H)},ce.prototype.argMin=function(P,F){return this.argMinMaxReduce(P,F,"min")},ce.prototype.argMax=function(P,F){return this.argMinMaxReduce(P,F,"max")},ce.prototype.cumsum=function(P,F,H,re){if(F!==P.rank-1)throw new Error("WebGL cumsum shader expects an inner-most axis="+(P.rank-1)+" "+("but got axis="+F));var fe=new G.CumSumProgram(P.shape,H,re);return this.compileAndRun(fe,[P])},ce.prototype.equal=function(P,F){if(d.env().getBool("WEBGL_PACK_BINARY_OPERATIONS"))return this.packedBinaryOp(P,F,M.EQUAL,"bool");var H=new O.BinaryOpProgram(I.EQUAL,P.shape,F.shape);return this.compileAndRun(H,[P,F],"bool")},ce.prototype.notEqual=function(P,F){if(d.env().getBool("WEBGL_PACK_BINARY_OPERATIONS"))return this.packedBinaryOp(P,F,M.NOT_EQUAL,"bool");var H=new O.BinaryOpProgram(I.NOT_EQUAL,P.shape,F.shape);return this.compileAndRun(H,[P,F],"bool")},ce.prototype.less=function(P,F){if(this.shouldExecuteOnCPU([P,F]))return this.cpuBackend.less(P,F);if(d.env().getBool("WEBGL_PACK_BINARY_OPERATIONS"))return this.packedBinaryOp(P,F,M.LESS,"bool");var H=new O.BinaryOpProgram(I.LESS,P.shape,F.shape);return this.compileAndRun(H,[P,F],"bool")},ce.prototype.lessEqual=function(P,F){if(d.env().getBool("WEBGL_PACK_BINARY_OPERATIONS"))return this.packedBinaryOp(P,F,M.LESS_EQUAL,"bool");var H=new O.BinaryOpProgram(I.LESS_EQUAL,P.shape,F.shape);return this.compileAndRun(H,[P,F],"bool")},ce.prototype.greater=function(P,F){if(this.shouldExecuteOnCPU([P,F]))return this.cpuBackend.greater(P,F);if(d.env().getBool("WEBGL_PACK_BINARY_OPERATIONS"))return this.packedBinaryOp(P,F,M.GREATER,"bool");var H=new O.BinaryOpProgram(I.GREATER,P.shape,F.shape);return this.compileAndRun(H,[P,F],"bool")},ce.prototype.greaterEqual=function(P,F){if(d.env().getBool("WEBGL_PACK_BINARY_OPERATIONS"))return this.packedBinaryOp(P,F,M.GREATER_EQUAL,"bool");var H=new O.BinaryOpProgram(I.GREATER_EQUAL,P.shape,F.shape);return this.compileAndRun(H,[P,F],"bool")},ce.prototype.logicalNot=function(P){var F=new Ke.UnaryOpProgram(P.shape,Me.LOGICAL_NOT);return this.compileAndRun(F,[P])},ce.prototype.logicalAnd=function(P,F){if(d.env().getBool("WEBGL_PACK_BINARY_OPERATIONS"))return this.packedBinaryOp(P,F,M.LOGICAL_AND,"bool");var H=new O.BinaryOpProgram(I.LOGICAL_AND,P.shape,F.shape);return this.compileAndRun(H,[P,F],"bool")},ce.prototype.logicalOr=function(P,F){if(d.env().getBool("WEBGL_PACK_BINARY_OPERATIONS"))return this.packedBinaryOp(P,F,M.LOGICAL_OR,"bool");var H=new O.BinaryOpProgram(I.LOGICAL_OR,P.shape,F.shape);return this.compileAndRun(H,[P,F],"bool")},ce.prototype.select=function(P,F,H){var re=new jn.SelectProgram(P.rank,F.shape,F.rank);return this.compileAndRun(re,[P,F,H],x.upcastType(F.dtype,H.dtype))},ce.prototype.where=function(P){s.warn("tf.where() in webgl locks the UI thread. Call tf.whereAsync() instead");var F=P.dataSync();return U.whereImpl(P.shape,F)},ce.prototype.topk=function(P,F,H){var re=P.dataSync();return ee.topkImpl(re,P.shape,P.dtype,F,H)},ce.prototype.min=function(P,F){i.assertAxesAreInnerMostDims("min",F,P.rank);var H=i.computeOutAndReduceShapes(P.shape,F),re=H[0],fe=H[1],ve=w.sizeFromShape(fe),he=P.as2D(-1,ve);return this.reduce(he,"min",he.dtype).reshape(re)},ce.prototype.minimum=function(P,F){if(this.shouldExecuteOnCPU([P,F]))return this.cpuBackend.minimum(P,F);var H=d.env().getBool("WEBGL_PACK_BINARY_OPERATIONS")?new L.BinaryOpPackedProgram(M.MIN,P.shape,F.shape):new O.BinaryOpProgram(I.MIN,P.shape,F.shape);return this.compileAndRun(H,[P,F])},ce.prototype.mod=function(P,F){var H=d.env().getBool("WEBGL_PACK_BINARY_OPERATIONS")?new L.BinaryOpPackedProgram(M.MOD,P.shape,F.shape):new O.BinaryOpProgram(I.MOD,P.shape,F.shape);return this.compileAndRun(H,[P,F])},ce.prototype.max=function(P,F){if(this.shouldExecuteOnCPU([P]))return this.cpuBackend.max(P,F);i.assertAxesAreInnerMostDims("max",F,P.rank);var H=i.computeOutAndReduceShapes(P.shape,F),re=H[0],fe=H[1],ve=w.sizeFromShape(fe),he=P.as2D(-1,ve);return this.reduce(he,"max",he.dtype).reshape(re)},ce.prototype.maximum=function(P,F){if(this.shouldExecuteOnCPU([P,F]))return this.cpuBackend.maximum(P,F);var H=d.env().getBool("WEBGL_PACK_BINARY_OPERATIONS")?new L.BinaryOpPackedProgram(M.MAX,P.shape,F.shape):new O.BinaryOpProgram(I.MAX,P.shape,F.shape);return this.compileAndRun(H,[P,F])},ce.prototype.all=function(P,F){i.assertAxesAreInnerMostDims("all",F,P.rank);var H=i.computeOutAndReduceShapes(P.shape,F),re=H[0],fe=H[1],ve=w.sizeFromShape(fe),he=P.as2D(-1,ve);return this.reduce(he,"all",he.dtype).reshape(re)},ce.prototype.any=function(P,F){i.assertAxesAreInnerMostDims("any",F,P.rank);var H=i.computeOutAndReduceShapes(P.shape,F),re=H[0],fe=H[1],ve=w.sizeFromShape(fe),he=P.as2D(-1,ve);return this.reduce(he,"any",he.dtype).reshape(re)},ce.prototype.realDivide=function(P,F){var H=I.DIV,re="float32";if(d.env().getBool("WEBGL_PACK_BINARY_OPERATIONS")){var fe=!0;return this.packedBinaryOp(P,F,M.DIV,re,fe)}var ve=new O.BinaryOpProgram(H,P.shape,F.shape);return this.compileAndRun(ve,[P,F],re)},ce.prototype.floorDiv=function(P,F){var H=I.INT_DIV,re="int32";if(d.env().getBool("WEBGL_PACK_BINARY_OPERATIONS"))return this.packedBinaryOp(P,F,M.INT_DIV,re);var fe=new O.BinaryOpProgram(H,P.shape,F.shape);return this.compileAndRun(fe,[P,F],re)},ce.prototype.add=function(P,F){if(P.dtype==="complex64"&&F.dtype==="complex64")return this.complexSeparableBinaryOp(P,F,I.ADD);if(this.shouldExecuteOnCPU([P,F]))return this.cpuBackend.add(P,F);var H=x.upcastType(P.dtype,F.dtype);if(d.env().getBool("WEBGL_PACK_BINARY_OPERATIONS"))return this.packedBinaryOp(P,F,I.ADD,H);var re=new O.BinaryOpProgram(I.ADD,P.shape,F.shape);return this.compileAndRun(re,[P,F],H)},ce.prototype.packedUnaryOp=function(P,F,H){var re=new Xn.UnaryOpPackedProgram(P.shape,F);return this.compileAndRun(re,[P],H)},ce.prototype.packedBinaryOp=function(P,F,H,re,fe){fe===void 0&&(fe=!1);var ve=new L.BinaryOpPackedProgram(H,P.shape,F.shape,fe);return this.compileAndRun(ve,[P,F],re)},ce.prototype.complexSeparableBinaryOp=function(P,F,H){var re=this,fe=this.texData.get(P.dataId),ve=this.texData.get(F.dataId),he=[[fe.complexTensors.real,ve.complexTensors.real],[fe.complexTensors.imag,ve.complexTensors.imag]].map(function(ke){var Fe=ke[0],We=ke[1],tr=re.makeComplexComponentTensorInfo(P,Fe),or=re.makeComplexComponentTensorInfo(F,We),ar=new O.BinaryOpProgram(H,P.shape,F.shape);return re.compileAndRun(ar,[tr,or],x.upcastType(Fe.dtype,We.dtype))}),me=he[0],_e=he[1],Se=this.complex(me,_e);return me.dispose(),_e.dispose(),Se},ce.prototype.makeComplexComponentTensorInfo=function(P,F){return{dataId:F.dataId,dtype:F.dtype,shape:P.shape}},ce.prototype.addN=function(P){if(P.length===1)return P[0];if(P.length>d.env().get("WEBGL_MAX_TEXTURES_IN_SHADER")){var F=Math.floor(P.length/2),H=this.addN(P.slice(0,F)),re=this.addN(P.slice(F));return this.addN([H,re])}var fe=P.map(function(_e){return _e.dtype}).reduce(function(_e,Se){return x.upcastType(_e,Se)}),ve=P.map(function(_e){return _e.shape}),he=d.env().getBool("WEBGL_PACK"),me=he?new se.AddNPackedProgram(P[0].shape,ve):new oe.AddNProgram(P[0].shape,ve);return this.compileAndRun(me,P,fe)},ce.prototype.subtract=function(P,F){if(P.dtype==="complex64"&&F.dtype==="complex64")return this.complexSeparableBinaryOp(P,F,I.SUB);if(this.shouldExecuteOnCPU([P,F]))return this.cpuBackend.subtract(P,F);var H=x.upcastType(P.dtype,F.dtype);if(d.env().getBool("WEBGL_PACK_BINARY_OPERATIONS"))return this.packedBinaryOp(P,F,I.SUB,P.dtype);var re=new O.BinaryOpProgram(I.SUB,P.shape,F.shape);return this.compileAndRun(re,[P,F],H)},ce.prototype.pow=function(P,F){var H=d.env().getBool("WEBGL_PACK_BINARY_OPERATIONS"),re=H?new L.BinaryOpPackedProgram(M.POW,P.shape,F.shape):new O.BinaryOpProgram(I.POW,P.shape,F.shape),fe=x.upcastType(P.dtype,F.dtype);return this.compileAndRun(re,[P,F],fe)},ce.prototype.ceil=function(P){if(this.shouldExecuteOnCPU([P]))return this.cpuBackend.ceil(P);if(d.env().getBool("WEBGL_PACK_UNARY_OPERATIONS"))return this.packedUnaryOp(P,Me.CEIL,P.dtype);var F=new Ke.UnaryOpProgram(P.shape,Me.CEIL);return this.compileAndRun(F,[P])},ce.prototype.floor=function(P){if(this.shouldExecuteOnCPU([P]))return this.cpuBackend.floor(P);if(d.env().getBool("WEBGL_PACK_UNARY_OPERATIONS"))return this.packedUnaryOp(P,Me.FLOOR,P.dtype);var F=new Ke.UnaryOpProgram(P.shape,Me.FLOOR);return this.compileAndRun(F,[P])},ce.prototype.sign=function(P){var F=new Ke.UnaryOpProgram(P.shape,Me.SIGN);return this.compileAndRun(F,[P])},ce.prototype.isNaN=function(P){var F=new Ke.UnaryOpProgram(P.shape,Me.IS_NAN);return this.compileAndRun(F,[P],"bool")},ce.prototype.isInf=function(P){var F=new Ke.UnaryOpProgram(P.shape,Me.IS_INF);return this.compileAndRun(F,[P],"bool")},ce.prototype.isFinite=function(P){var F=new Ke.UnaryOpProgram(P.shape,Me.IS_FINITE);return this.compileAndRun(F,[P],"bool")},ce.prototype.round=function(P){var F=new Ke.UnaryOpProgram(P.shape,Me.ROUND);return this.compileAndRun(F,[P])},ce.prototype.exp=function(P){if(this.shouldExecuteOnCPU([P]))return this.cpuBackend.exp(P);if(d.env().getBool("WEBGL_PACK_UNARY_OPERATIONS"))return this.packedUnaryOp(P,Me.EXP,P.dtype);var F=new Ke.UnaryOpProgram(P.shape,Me.EXP);return this.compileAndRun(F,[P])},ce.prototype.expm1=function(P){if(this.shouldExecuteOnCPU([P]))return this.cpuBackend.expm1(P);if(d.env().getBool("WEBGL_PACK_UNARY_OPERATIONS"))return this.packedUnaryOp(P,Me.EXPM1,P.dtype);var F=new Ke.UnaryOpProgram(P.shape,Me.EXPM1);return this.compileAndRun(F,[P])},ce.prototype.softmax=function(P,F){var H=w.parseAxisParam([F],P.shape),re=this.max(P,H),fe=i.expandShapeToKeepDim(re.shape,H),ve=this.subtract(P,re.reshape(fe)),he=this.exp(ve),me=this.sum(he,H).reshape(fe);return this.realDivide(he,me)},ce.prototype.log=function(P){if(this.shouldExecuteOnCPU([P]))return this.cpuBackend.log(P);if(d.env().getBool("WEBGL_PACK_UNARY_OPERATIONS"))return this.packedUnaryOp(P,Vt.LOG,P.dtype);var F=new Ke.UnaryOpProgram(P.shape,Me.LOG);return this.compileAndRun(F,[P])},ce.prototype.log1p=function(P){var F=new Ke.UnaryOpProgram(P.shape,Me.LOG1P);return this.compileAndRun(F,[P])},ce.prototype.sqrt=function(P){var F=new Ke.UnaryOpProgram(P.shape,Me.SQRT);return this.compileAndRun(F,[P])},ce.prototype.rsqrt=function(P){if(this.shouldExecuteOnCPU([P]))return this.cpuBackend.rsqrt(P);var F=new Ke.UnaryOpProgram(P.shape,Me.RSQRT);return this.compileAndRun(F,[P])},ce.prototype.reciprocal=function(P){var F=new Ke.UnaryOpProgram(P.shape,Me.RECIPROCAL);return this.compileAndRun(F,[P])},ce.prototype.relu=function(P){var F;return d.env().getBool("WEBGL_PACK")?F=new Xn.UnaryOpPackedProgram(P.shape,Vt.RELU):F=new Ke.UnaryOpProgram(P.shape,Me.RELU),this.compileAndRun(F,[P])},ce.prototype.relu6=function(P){var F;return d.env().getBool("WEBGL_PACK")?F=new Xn.UnaryOpPackedProgram(P.shape,Vt.RELU6):F=new Ke.UnaryOpProgram(P.shape,Me.RELU6),this.compileAndRun(F,[P])},ce.prototype.prelu=function(P,F){var H=d.env().getBool("WEBGL_PACK_BINARY_OPERATIONS")?new L.BinaryOpPackedProgram(M.PRELU,P.shape,F.shape):new O.BinaryOpProgram(I.PRELU,P.shape,F.shape);return this.compileAndRun(H,[P,F])},ce.prototype.elu=function(P){if(d.env().getBool("WEBGL_PACK_UNARY_OPERATIONS"))return this.packedUnaryOp(P,Vt.ELU,P.dtype);var F=new Ke.UnaryOpProgram(P.shape,Me.ELU);return this.compileAndRun(F,[P])},ce.prototype.eluDer=function(P,F){var H=d.env().getBool("WEBGL_PACK_BINARY_OPERATIONS")?new L.BinaryOpPackedProgram(M.ELU_DER,P.shape,F.shape):new O.BinaryOpProgram(I.ELU_DER,P.shape,F.shape);return this.compileAndRun(H,[P,F])},ce.prototype.selu=function(P){var F=new Ke.UnaryOpProgram(P.shape,Me.SELU);return this.compileAndRun(F,[P])},ce.prototype.int=function(P){var F=new Ke.UnaryOpProgram(P.shape,Me.TO_INT);return this.compileAndRun(F,[P],"int32")},ce.prototype.clip=function(P,F,H){var re;d.env().getBool("WEBGL_PACK_CLIP")?re=new ae.ClipPackedProgram(P.shape):re=new Y.ClipProgram(P.shape);var fe=re.getCustomSetupFunc(F,H);return this.compileAndRun(re,[P],null,fe)},ce.prototype.abs=function(P){if(this.shouldExecuteOnCPU([P]))return this.cpuBackend.abs(P);if(d.env().getBool("WEBGL_PACK_UNARY_OPERATIONS"))return this.packedUnaryOp(P,Me.ABS,P.dtype);var F=new Ke.UnaryOpProgram(P.shape,Me.ABS);return this.compileAndRun(F,[P])},ce.prototype.complexAbs=function(P){var F=this.texData.get(P.dataId),H=new z.ComplexAbsProgram(P.shape),re=[this.makeComplexComponentTensorInfo(P,F.complexTensors.real),this.makeComplexComponentTensorInfo(P,F.complexTensors.imag)];return this.compileAndRun(H,re)},ce.prototype.sigmoid=function(P){var F=new Ke.UnaryOpProgram(P.shape,Me.SIGMOID);return this.compileAndRun(F,[P])},ce.prototype.softplus=function(P){var F=new Ke.UnaryOpProgram(P.shape,Me.SOFTPLUS);return this.compileAndRun(F,[P])},ce.prototype.sin=function(P){var F=new Ke.UnaryOpProgram(P.shape,Me.SIN);return this.compileAndRun(F,[P])},ce.prototype.cos=function(P){var F=new Ke.UnaryOpProgram(P.shape,Me.COS);return this.compileAndRun(F,[P])},ce.prototype.tan=function(P){var F=new Ke.UnaryOpProgram(P.shape,Me.TAN);return this.compileAndRun(F,[P])},ce.prototype.asin=function(P){var F=new Ke.UnaryOpProgram(P.shape,Me.ASIN);return this.compileAndRun(F,[P])},ce.prototype.acos=function(P){var F=new Ke.UnaryOpProgram(P.shape,Me.ACOS);return this.compileAndRun(F,[P])},ce.prototype.atan=function(P){var F=new Ke.UnaryOpProgram(P.shape,Me.ATAN);return this.compileAndRun(F,[P])},ce.prototype.atan2=function(P,F){var H=d.env().getBool("WEBGL_PACK_BINARY_OPERATIONS")?new L.BinaryOpPackedProgram(M.ATAN2,P.shape,F.shape):new O.BinaryOpProgram(I.ATAN2,P.shape,F.shape);return this.compileAndRun(H,[P,F])},ce.prototype.sinh=function(P){var F=new Ke.UnaryOpProgram(P.shape,Me.SINH);return this.compileAndRun(F,[P])},ce.prototype.cosh=function(P){var F=new Ke.UnaryOpProgram(P.shape,Me.COSH);return this.compileAndRun(F,[P])},ce.prototype.tanh=function(P){var F=new Ke.UnaryOpProgram(P.shape,Me.TANH);return this.compileAndRun(F,[P])},ce.prototype.asinh=function(P){var F=new Ke.UnaryOpProgram(P.shape,Me.ASINH);return this.compileAndRun(F,[P])},ce.prototype.acosh=function(P){var F=new Ke.UnaryOpProgram(P.shape,Me.ACOSH);return this.compileAndRun(F,[P])},ce.prototype.atanh=function(P){var F=new Ke.UnaryOpProgram(P.shape,Me.ATANH);return this.compileAndRun(F,[P])},ce.prototype.erf=function(P){var F=new Ke.UnaryOpProgram(P.shape,Me.ERF);return this.compileAndRun(F,[P])},ce.prototype.step=function(P,F){var H=new Ke.UnaryOpProgram(P.shape,Me.STEP(F));return this.compileAndRun(H,[P])},ce.prototype.conv2dByMatMul=function(P,F,H,re,fe,ve){var he=P.shape,me=this.texData.get(P.dataId),_e=H.inChannels,Se=he[0]*he[1]*he[2],ke=H.outChannels,Fe=H.dataFormat==="channelsLast",We=!1,tr=!1,or=(Se===1||ke===1)&&_e>r.MATMUL_SHARED_DIM_THRESHOLD,ar=he[2]%2!==0&&!!me.isPacked;if(or||!d.env().getBool("WEBGL_LAZILY_UNPACK")||!d.env().getBool("WEBGL_PACK_BINARY_OPERATIONS")||!ar){var Ar=Fe?he[0]*he[1]*he[2]:he[0]*he[2]*he[3],He=this.reshape(P,[1,Ar,H.inChannels]),pr=this.reshape(F,[1,H.inChannels,H.outChannels]);return this.reshape(this.fusedBatchMatMul({a:He,b:pr,transposeA:We,transposeB:tr,bias:re,activation:fe,preluActivationWeights:ve}),H.outShape)}var $r=Fe?he[0]*he[1]*(he[2]+1):he[0]*he[2]*(he[3]+1),Sr={dataId:P.dataId,shape:[1,$r,H.inChannels],dtype:P.dtype},xt=me.shape;me.shape=me.shape.slice(),me.shape[me.shape.length-2]++,w.assert(Ir.isReshapeFree(me.shape,Sr.shape),function(){return"packed reshape "+me.shape+" to "+Sr.shape+" isn't free"});var bn=this.reshape(F,[1,H.inChannels,H.outChannels]),Wr=this.fusedBatchMatMul({a:Sr,b:bn,transposeA:We,transposeB:tr,bias:re,activation:fe,preluActivationWeights:ve}),Ht=this.texData.get(Wr.dataId);return w.assert(Ht.isPacked,function(){return"batchMatMul result is expected to be packed"}),me.shape=xt,Ht.shape=H.outShape,o.ENGINE.makeTensorFromDataId(Wr.dataId,H.outShape,Wr.dtype)},ce.prototype.conv2dWithIm2Row=function(P,F,H,re,fe,ve){var he=H.filterWidth,me=H.filterHeight,_e=H.inChannels,Se=H.outWidth,ke=H.outHeight,Fe=H.dataFormat,We=Fe==="channelsLast",tr=he*me*_e,or=ke*Se,ar=[tr,or],Ar=!0,He=!1,pr=P.squeeze([0]),$r=F.reshape([1,tr,-1]),Sr=new Ge.Im2ColPackedProgram(ar,pr.shape,H),xt=this.compileAndRun(Sr,[pr]).reshape([1,ar[0],ar[1]]),bn=re!=null,Wr=ve!=null,Ht=fe?ka(fe,!0):null,kv=new Xe.MatMulPackedProgram(xt.shape,[1,or,H.outChannels],Ar,He,bn,Ht,Wr),es=[xt,$r];re&&es.push(re),Wr&&es.push(ve);var qu=this.compileAndRun(kv,es);return We?qu.reshape([1,ke,Se,H.outChannels]):qu.reshape([1,H.outChannels,ke,Se])},ce.prototype.fusedConv2d=function(P){var F=P.input,H=P.filter,re=P.convInfo,fe=P.bias,ve=P.activation,he=P.preluActivationWeights;if(re.filterHeight===1&&re.filterWidth===1&&re.dilationHeight===1&&re.dilationWidth===1&&re.strideHeight===1&&re.strideWidth===1&&(re.padInfo.type==="SAME"||re.padInfo.type==="VALID"))return this.conv2dByMatMul(F,H,re,fe,ve,he);if(d.env().getBool("WEBGL_CONV_IM2COL")&&F.shape[0]===1)return this.conv2dWithIm2Row(F,H,re,fe,ve,he);var me=fe!=null,_e=he!=null,Se=ve?ka(ve,!1):null,ke=new Z.Conv2DProgram(re,me,Se,_e),Fe=[F,H];return fe&&Fe.push(fe),he&&Fe.push(he),this.compileAndRun(ke,Fe)},ce.prototype.conv2d=function(P,F,H){if(H.filterHeight===1&&H.filterWidth===1&&H.dilationHeight===1&&H.dilationWidth===1&&H.strideHeight===1&&H.strideWidth===1&&(H.padInfo.type==="SAME"||H.padInfo.type==="VALID"))return this.conv2dByMatMul(P,F,H);if(d.env().getBool("WEBGL_CONV_IM2COL")&&P.shape[0]===1)return this.conv2dWithIm2Row(P,F,H);var re=new Z.Conv2DProgram(H);return this.compileAndRun(re,[P,F])},ce.prototype.conv2dDerInput=function(P,F,H){var re=new q.Conv2DDerInputProgram(H);return this.compileAndRun(re,[P,F])},ce.prototype.conv2dDerFilter=function(P,F,H){var re=new q.Conv2DDerFilterProgram(H);return this.compileAndRun(re,[P,F])},ce.prototype.fusedDepthwiseConv2D=function(P){var F=P.input,H=P.filter,re=P.convInfo,fe=P.bias,ve=P.activation,he=P.preluActivationWeights,me=d.env().getBool("WEBGL_PACK_DEPTHWISECONV")&&re.strideWidth<=2&&re.outChannels/re.inChannels===1,_e=ve?ka(ve,me):null,Se=[F,H],ke=fe!=null,Fe=he!=null;ke&&Se.push(fe),Fe&&Se.push(he);var We;return me?(We=new ue.DepthwiseConvPacked2DProgram(re,ke,_e,Fe),this.compileAndRun(We,Se)):(We=new ie.DepthwiseConv2DProgram(re,ke,_e,Fe),this.compileAndRun(We,Se))},ce.prototype.depthwiseConv2D=function(P,F,H){var re;return d.env().getBool("WEBGL_PACK_DEPTHWISECONV")&&H.strideWidth<=2&&H.outChannels/H.inChannels===1?(re=new ue.DepthwiseConvPacked2DProgram(H),this.compileAndRun(re,[P,F])):(re=new ie.DepthwiseConv2DProgram(H),this.compileAndRun(re,[P,F]))},ce.prototype.depthwiseConv2DDerInput=function(P,F,H){var re=new X.DepthwiseConv2DDerInputProgram(H);return this.compileAndRun(re,[P,F])},ce.prototype.depthwiseConv2DDerFilter=function(P,F,H){var re=new X.DepthwiseConv2DDerFilterProgram(H);return this.compileAndRun(re,[P,F])},ce.prototype.conv3d=function(P,F,H){var re=new Z.Conv3DProgram(H);return this.compileAndRun(re,[P,F])},ce.prototype.conv3dDerInput=function(P,F,H){var re=new q.Conv3DDerInputProgram(H);return this.compileAndRun(re,[P,F])},ce.prototype.conv3dDerFilter=function(P,F,H){var re=new q.Conv3DDerFilterProgram(H);return this.compileAndRun(re,[P,F])},ce.prototype.maxPool=function(P,F){var H=new wr.Pool2DProgram(F,"max",!1);return this.compileAndRun(H,[P])},ce.prototype.avgPool=function(P,F){var H=new wr.Pool2DProgram(F,"avg",!1);return this.compileAndRun(H,[P],"float32")},ce.prototype.maxPoolBackprop=function(P,F,H,re){var fe=!0,ve=new wr.Pool2DProgram(re,"max",fe),he=this.compileAndRun(ve,[F]),me=new er.MaxPool2DBackpropProgram(re),_e=this.compileAndRun(me,[P,he],F.dtype);return he.dispose(),_e},ce.prototype.avgPoolBackprop=function(P,F,H){var re=new E.AvgPool2DBackpropProgram(H);return this.compileAndRun(re,[P],F.dtype)},ce.prototype.cast=function(P,F){return C.castTensor(P,F,this)},ce.prototype.unstack=function(P,F){for(var H=P.shape[F],re=new Array(P.rank-1),fe=0,ve=0;ve<P.rank;ve++)ve!==F&&(re[fe++]=P.shape[ve]);var he=new Array(P.rank).fill(0),me=P.shape.slice();me[F]=1;for(var _e=new Array(H),ve=0;ve<_e.length;ve++)he[F]=ve,_e[ve]=this.slice(P,he,me).reshape(re);return _e},ce.prototype.avgPool3d=function(P,F){var H=new wr.Pool3DProgram(F,"avg",!1);return this.compileAndRun(H,[P],"float32")},ce.prototype.avgPool3dBackprop=function(P,F,H){var re=new E.AvgPool3DBackpropProgram(H);return this.compileAndRun(re,[P],F.dtype)},ce.prototype.maxPool3d=function(P,F){var H=new wr.Pool3DProgram(F,"max",!1);return this.compileAndRun(H,[P],"float32")},ce.prototype.maxPool3dBackprop=function(P,F,H,re){var fe=!0,ve=new wr.Pool3DProgram(re,"max",fe),he=this.compileAndRun(ve,[F]),me=new er.MaxPool3DBackpropProgram(re),_e=this.compileAndRun(me,[P,he],F.dtype);return he.dispose(),_e},ce.prototype.reshape=function(P,F){var H=this.texData.get(P.dataId);if(H.isPacked&&!Ir.isReshapeFree(P.shape,F)&&!(H.texture!==null&&Ir.isReshapeFree(H.shape,F))){var re=this.packedReshape(P,F);return o.ENGINE.makeTensorFromDataId(re.dataId,re.shape,re.dtype)}return C.reshapeTensor(P,F)},ce.prototype.resizeBilinear=function(P,F,H,re){var fe=d.env().getBool("WEBGL_PACK_IMAGE_OPERATIONS")?new _t.ResizeBilinearPackedProgram(P.shape,F,H,re):new Vr.ResizeBilinearProgram(P.shape,F,H,re);return this.compileAndRun(fe,[P],"float32")},ce.prototype.resizeBilinearBackprop=function(P,F,H){var re=new Er.ResizeBilinearBackpropProgram(P,F,H);return this.compileAndRun(re,[P])},ce.prototype.resizeNearestNeighbor=function(P,F,H,re){var fe=new qt.ResizeNearestNeighborProgram(P.shape,F,H,re);return this.compileAndRun(fe,[P])},ce.prototype.resizeNearestNeighborBackprop=function(P,F,H){var re=new Hr.ResizeNearestNeigborBackpropProgram(P,F,H);return this.compileAndRun(re,[P])},ce.prototype.multinomial=function(P,F,H,re){var fe=F?P:_.softmax(P),ve=fe.shape[0],he=fe.shape[1],me=new rr.MultinomialProgram(ve,he,H),_e=me.getCustomSetupFunc(re);return this.compileAndRun(me,[fe],"int32",_e)},ce.prototype.oneHot=function(P,F,H,re){var fe=new xr.OneHotProgram(P.size,F,H,re);return this.compileAndRun(fe,[P])},ce.prototype.diag=function(P){var F=new ge.DiagProgram(P.size);return this.compileAndRun(F,[P])},ce.prototype.nonMaxSuppression=function(P,F,H,re,fe){s.warn("tf.nonMaxSuppression() in webgl locks the UI thread. Call tf.nonMaxSuppressionAsync() instead");var ve=P.dataSync(),he=F.dataSync();return N.nonMaxSuppressionV3(ve,he,H,re,fe)},ce.prototype.cropAndResize=function(P,F,H,re,fe,ve){var he=new pe.CropAndResizeProgram(P.shape,F.shape,re,fe,ve);return this.compileAndRun(he,[P,F,H],"float32")},ce.prototype.depthToSpace=function(P,F,H){w.assert(F>1,function(){return"blockSize should be > 1 for depthToSpace, but was: "+F});var re=P.shape[0],fe=H==="NHWC"?P.shape[1]:P.shape[2],ve=H==="NHWC"?P.shape[2]:P.shape[3],he=H==="NHWC"?P.shape[3]:P.shape[1],me=fe*F,_e=ve*F,Se=he/(F*F),ke=H==="NHWC"?[re,me,_e,Se]:[re,Se,me,_e],Fe=new de.DepthToSpaceProgram(ke,F,H);return this.compileAndRun(Fe,[P])},ce.prototype.split=function(P,F,H){return W.split(P,F,H)},ce.prototype.scatterND=function(P,F,H){var re=m.calculateShapes(F,P,H),fe=re.sliceRank,ve=re.numUpdates,he=re.sliceSize,me=re.strides,_e=re.outputSize,Se=[_e/he,he],ke=P.reshape([ve,fe]),Fe=F.reshape([ve,he]);if(_e===0)return C.reshapeTensor(p.tensor([]),H);var We=p.scalar(0),tr=new bt.ScatterProgram(ve,fe,ke.rank,Fe.rank,me,Se),or=this.compileAndRun(tr,[Fe,ke,We]);return or.reshape(H)},ce.prototype.sparseToDense=function(P,F,H,re){var fe=m.calculateShapes(F,P,H),ve=fe.sliceRank,he=fe.numUpdates,me=fe.strides,_e=fe.outputSize,Se=!1,ke=new bt.ScatterProgram(he,ve,P.rank,F.rank,me,[_e,1],Se),Fe=this.compileAndRun(ke,[F,P,re]);return Fe.reshape(H)},ce.prototype.fft=function(P){var F=!1;return this.fftImpl(P,F)},ce.prototype.ifft=function(P){var F=!0;return this.fftImpl(P,F)},ce.prototype.fftImpl=function(P,F){var H=this.texData.get(P.dataId),re=new Te.FFTProgram(De.COMPLEX_FFT.REAL,P.shape,F),fe=new Te.FFTProgram(De.COMPLEX_FFT.IMAG,P.shape,F),ve=[this.makeComplexComponentTensorInfo(P,H.complexTensors.real),this.makeComplexComponentTensorInfo(P,H.complexTensors.imag)],he=this.compileAndRun(re,ve),me=this.compileAndRun(fe,ve),_e=this.complex(he,me).as2D(P.shape[0],P.shape[1]);return he.dispose(),me.dispose(),_e},ce.prototype.gatherND=function(P,F){var H=F.shape,re=H[H.length-1],fe=v.prepareAndValidate(P,F),ve=fe[0],he=fe[1],me=fe[2],_e=fe[3],Se=F.reshape([he,re]),ke=P.reshape([P.size/me,me]),Fe=new Ne.GatherNDProgram(re,_e,[he,me]),We=this.compileAndRun(Fe,[ke,Se]);return We.reshape(ve)},ce.prototype.fill=function(P,F,H){if(H=H||S.inferDtype(F),H==="string"){var re=S.getArrayFromDType(H,S.sizeFromShape(P));return re.fill(F),o.ENGINE.makeTensor(re,P,H,this)}else{var fe=new xe.FillProgram(P,F),ve=fe.getCustomSetupFunc(F);return this.compileAndRun(fe,[],H,ve)}},ce.prototype.onesLike=function(P){if(P.dtype==="string")throw new Error("onesLike is not supported under string dtype");return this.fill(P.shape,1,P.dtype)},ce.prototype.zerosLike=function(P){return this.fill(P.shape,P.dtype==="string"?"":0,P.dtype)},ce.prototype.linspace=function(P,F,H){return C.linspaceImpl(P,F,H)},ce.prototype.makeTensorInfo=function(P,F){var H=this.write(null,P,F);return this.texData.get(H).usage=null,{dataId:H,shape:P,dtype:F}},ce.prototype.makeOutput=function(P,F){var H=this.makeTensorInfo(P,F).dataId;return o.ENGINE.makeTensorFromDataId(H,P,F,this)},ce.prototype.unpackTensor=function(P){var F=new Tv.UnpackProgram(P.shape);return this.runWebGLProgram(F,[P],P.dtype)},ce.prototype.packTensor=function(P){var F=new hr.PackProgram(P.shape),H=!0;return this.runWebGLProgram(F,[P],P.dtype,null,H)},ce.prototype.packedReshape=function(P,F){var H=[Ir.getBatchDim(P.shape)].concat(Ir.getRowsCols(P.shape)),re={dtype:P.dtype,shape:H,dataId:P.dataId},fe=[Ir.getBatchDim(F)].concat(Ir.getRowsCols(F)),ve=new vr.ReshapePackedProgram(fe,H),he=!0,me=this.runWebGLProgram(ve,[re],P.dtype,null,he);return{dataId:me.dataId,shape:F,dtype:me.dtype}},ce.prototype.decode=function(P){var F=this.texData.get(P),H=F.isPacked,re=F.shape,fe=F.dtype,ve=Ir.getShapeAs3D(re),he;H?he=new le.DecodeMatrixPackedProgram(ve):he=new te.DecodeMatrixProgram(ve);var me=!0,_e=this.runWebGLProgram(he,[{shape:ve,dtype:fe,dataId:P}],fe,null,me);return{dtype:fe,shape:re,dataId:_e.dataId}},ce.prototype.runWebGLProgram=function(P,F,H,re,fe){var ve=this;fe===void 0&&(fe=!1);var he=this.makeTensorInfo(P.outputShape,H),me=this.texData.get(he.dataId);if(P.packedOutput&&(me.isPacked=!0),P.outPackingScheme===nn.PackingScheme.DENSE){var _e=nn.getDenseTexShape(P.outputShape);me.texShape=_e.map(function(He){return He*2})}if(P.outTexUsage!=null&&(me.usage=P.outTexUsage),S.sizeFromShape(he.shape)===0)return me.values=S.getTypedArrayFromDType(he.dtype,0),he;var Se=[],ke=F.map(function(He){if(He.dtype==="complex64")throw new Error("GPGPUProgram does not support complex64 input. For complex64 dtypes, please separate the program into real and imaginary parts.");var pr=ve.texData.get(He.dataId);if(pr.texture==null){if(!P.packedInputs&&w.sizeFromShape(He.shape)<=d.env().getNumber("WEBGL_SIZE_UPLOAD_UNIFORM"))return{shape:He.shape,texData:null,isUniform:!0,uniformValues:pr.values};P.packedInputs&&(pr.isPacked=!0,pr.shape=He.shape)}else if(!!pr.isPacked!=!!P.packedInputs)He=pr.isPacked?ve.unpackTensor(He):ve.packTensor(He),Se.push(He),pr=ve.texData.get(He.dataId);else if(pr.isPacked&&!Ir.isReshapeFree(pr.shape,He.shape)){var $r=He,Sr=He.shape;He.shape=pr.shape,He=ve.packedReshape(He,Sr),Se.push(He),pr=ve.texData.get(He.dataId),$r.shape=Sr}return ve.uploadToGPU(He.dataId),{shape:He.shape,texData:pr,isUniform:!1}});this.uploadToGPU(he.dataId);var Fe={shape:he.shape,texData:me,isUniform:!1},We=Ie.makeShaderKey(P,ke,Fe),tr=this.getAndSaveBinary(We,function(){return Ie.compileProgram(ve.gpgpu,P,ke,Fe)}),or=this.activeTimers!=null,ar;if(or&&(ar=this.startTimer()),Ie.runProgram(this.gpgpu,tr,ke,Fe,re),Se.forEach(function(He){return ve.disposeData(He.dataId)}),or&&(ar=this.endTimer(ar),this.activeTimers.push({name:P.constructor.name,query:this.getQueryTime(ar)})),!d.env().getBool("WEBGL_LAZILY_UNPACK")&&me.isPacked&&fe===!1){var Ar=this.unpackTensor(he);return this.disposeData(he.dataId),Ar}return he},ce.prototype.compileAndRun=function(P,F,H,re,fe){fe===void 0&&(fe=!1),H=H||F[0].dtype;var ve=this.runWebGLProgram(P,F,H,re,fe);return o.ENGINE.makeTensorFromDataId(ve.dataId,ve.shape,ve.dtype)},ce.prototype.getAndSaveBinary=function(P,F){return P in this.binaryCache||(this.binaryCache[P]=F()),this.binaryCache[P]},ce.prototype.getTextureManager=function(){return this.textureManager},ce.prototype.dispose=function(){var P=this;if(!this.disposed){if(!d.env().getBool("IS_TEST")){var F=Object.keys(this.binaryCache);F.forEach(function(H){P.gpgpu.deleteProgram(P.binaryCache[H].webGLProgram),delete P.binaryCache[H]})}this.textureManager.dispose(),this.canvas!=null&&typeof HTMLCanvasElement<"u"&&this.canvas instanceof HTMLCanvasElement?this.canvas.remove():this.canvas=null,this.gpgpuCreatedLocally&&(this.gpgpu.program=null,this.gpgpu.dispose()),this.disposed=!0}},ce.prototype.floatPrecision=function(){var P=this;return this.floatPrecisionValue==null&&(this.floatPrecisionValue=l.tidy(function(){if(!d.env().get("WEBGL_RENDER_FLOAT32_ENABLED")){var F=d.env().getBool("DEBUG");d.env().set("DEBUG",!1);var H=P.abs(p.scalar(1e-8)).dataSync()[0];if(d.env().set("DEBUG",F),H>0)return 32}return 16})),this.floatPrecisionValue},ce.prototype.epsilon=function(){return this.floatPrecision()===32?T.EPSILON_FLOAT32:T.EPSILON_FLOAT16},ce.prototype.uploadToGPU=function(P){var F,H=this.texData.get(P),re=H.shape,fe=H.dtype,ve=H.values,he=H.texture,me=H.usage,_e=H.isPacked;if(he==null){var Se=this.activeTimers!=null,ke;Se&&(ke=w.now());var Fe=H.texShape;if(Fe==null&&(Fe=Ir.getTextureShapeFromLogicalShape(re,_e),H.texShape=Fe),ve!=null){var We=Ir.getShapeAs3D(re),tr=void 0,or=Fe[1],ar=Fe[0],Ar=ve instanceof Uint8Array;_e?(F=nn.getPackedMatrixTextureShapeWidthHeight(Fe[0],Fe[1]),or=F[0],ar=F[1],tr=new Ee.EncodeMatrixPackedProgram(We,[ar,or],Ar)):tr=new we.EncodeMatrixProgram(We,[ar,or],Ar);var He=this.makeTensorInfo([ar,or],fe);Ar?this.texData.get(He.dataId).usage=_n.TextureUsage.PIXELS:this.texData.get(He.dataId).usage=_n.TextureUsage.UPLOAD,this.gpgpu.uploadDenseMatrixToTexture(this.getTexture(He.dataId),or,ar,ve);var pr=!0,$r=this.runWebGLProgram(tr,[He],fe,null,pr),Sr=this.texData.get($r.dataId);H.texture=Sr.texture,H.texShape=Sr.texShape,H.isPacked=Sr.isPacked,H.usage=Sr.usage,this.disposeData(He.dataId),this.texData.delete($r.dataId),H.values=null,Se&&(this.uploadWaitMs+=w.now()-ke)}else{var xt=this.acquireTexture(Fe,me,fe,_e);H.texture=xt}}},ce.prototype.convertAndCacheOnCPU=function(P,F){var H=this.texData.get(P),re=H.dtype;return this.releaseGPUData(P),F!=null&&(H.values=Dv(F,re)),H.values},ce.prototype.acquireTexture=function(P,F,H,re){if(this.numBytesInGPU+=this.computeBytes(P,H),!this.warnedAboutMemory&&this.numBytesInGPU>this.numMBBeforeWarning*1024*1024){var fe=(this.numBytesInGPU/1024/1024).toFixed(2);this.warnedAboutMemory=!0,console.warn("High memory usage in GPU: "+fe+" MB, most likely due to a memory leak")}return this.textureManager.acquireTexture(P,F,re)},ce.prototype.computeBytes=function(P,F){return P[0]*P[1]*w.bytesPerElement(F)},ce})(T.KernelBackend);r.MathBackendWebGL=Gu,t.isBrowser()&&o.ENGINE.registerBackend("webgl",function(){return new Gu},2);function Dv(ir,ce){if(ce==="float32"||ce==="complex64")return ir;if(ce==="int32"||ce==="bool"){for(var P=ce==="int32"?new Int32Array(ir.length):new Uint8Array(ir.length),F=0;F<P.length;++F)P[F]=Math.round(ir[F]);return P}else throw new Error("Unknown dtype "+ce)}})(wt)),wt}var tt={},vs={},qo={},gf;function lm(){if(gf)return qo;gf=1;/**
 * @license
 * Copyright 2019 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(qo,"__esModule",{value:!0});var r=Le(),a=Ve(),n=$e();function e(t){var o=a.convertToTensor(t,"x","square"),d={},l=[o],s=[];return r.ENGINE.runKernelFunc(function(f,c){return c([o]),f.square(o)},{x:o},null,"Square",d,l,s)}return qo.square=n.op({square_:e}),qo}var zo={},ln={},yf;function yt(){return yf||(yf=1,Object.defineProperty(ln,"__esModule",{value:!0}),ln.SquaredDifference="SquaredDifference",ln.Square="Square",ln.NonMaxSuppressionV5="NonMaxSuppressionV5",ln.FromPixels="FromPixels"),ln}var _f;function _h(){if(_f)return zo;_f=1;/**
 * @license
 * Copyright 2020 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(zo,"__esModule",{value:!0});var r=Le(),a=yt(),n=Ot(),e=Ve(),t=Or(),o=$e(),d=ur();function l(s,f){var c,i=e.convertToTensor(s,"a","squaredDifference"),u=e.convertToTensor(f,"b","squaredDifference");c=n.makeTypesMatch(i,u),i=c[0],u=c[1],t.assertAndGetBroadcastShape(i.shape,u.shape);var b=function(_,p){var x=p[0],w=p[1],S=d.scalar(2),T=function(){return _.mul(x.sub(w).mul(S))},C=function(){return _.mul(w.sub(x).mul(S))};return{a:T,b:C}},v=function(_,p){var x=_.squaredDifference(i,u);return p([i,u]),x},g={a:i,b:u},m={},y=[i,u],h=[];return r.ENGINE.runKernelFunc(v,g,b,a.SquaredDifference,m,y,h)}return zo.squaredDifference=o.op({squaredDifference_:l}),zo}var Yr={},Qe={},bf;function Qs(){if(bf)return Qe;bf=1;/**
 * @license
 * Copyright 2018 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(Qe,"__esModule",{value:!0});var r=Le(),a=Ve(),n=Pe(),e=$e(),t=ur();function o(k){var B=a.convertToTensor(k,"x","neg"),I=function(L){return{x:function(){return L.neg()}}},O={},M=[B];return r.ENGINE.runKernelFunc(function(L){return L.neg(B)},{x:B},I,"Neg",O,M)}function d(k){var B=a.convertToTensor(k,"x","ceil"),I=function(O){return{$x:function(){return t.zerosLike(O)}}};return r.ENGINE.runKernelFunc(function(O){return O.ceil(B)},{$x:B},I)}function l(k){var B=a.convertToTensor(k,"x","floor"),I=function(O){return{$x:function(){return t.zerosLike(O)}}};return r.ENGINE.runKernelFunc(function(O){return O.floor(B)},{$x:B},I)}function s(k){var B=a.convertToTensor(k,"x","sign"),I=function(O){return{$x:function(){return t.zerosLike(O)}}};return r.ENGINE.runKernelFunc(function(O){return O.sign(B)},{$x:B},I)}function f(k){var B=a.convertToTensor(k,"x","isNaN"),I=function(O){return{$x:function(){return t.zerosLike(O)}}};return r.ENGINE.runKernelFunc(function(O){return O.isNaN(B)},{$x:B},I)}function c(k){var B=a.convertToTensor(k,"x","isInf"),I=function(O){return{$x:function(){return t.zerosLike(O)}}};return r.ENGINE.runKernelFunc(function(O){return O.isInf(B)},{$x:B},I)}function i(k){var B=a.convertToTensor(k,"x","isFinite"),I=function(O){return{$x:function(){return t.zerosLike(O)}}};return r.ENGINE.runKernelFunc(function(O){return O.isFinite(B)},{$x:B},I)}function u(k){var B=a.convertToTensor(k,"x","round"),I=function(O){return{$x:function(){return t.zerosLike(O)}}};return r.ENGINE.runKernelFunc(function(O){return O.round(B)},{$x:B},I)}function b(k){var B=a.convertToTensor(k,"x","exp"),I=function(K,Y){return{x:function(){return K.mulStrict(Y[0])}}},O={},M=[],L=[!0];return r.ENGINE.runKernelFunc(function(K,Y){var ae=K.exp(B);return Y([ae]),ae},{x:B},I,"Exp",O,M,L)}function v(k){var B=a.convertToTensor(k,"x","expm1"),I=function(O,M){var L=M[0];return{$x:function(){return O.mul(L.exp())}}};return r.ENGINE.runKernelFunc(function(O,M){var L=O.expm1(B);return M([B]),L},{$x:B},I)}function g(k){var B=a.convertToTensor(k,"x","log"),I=function(L,K){var Y=K[0];return{x:function(){return L.div(Y.toFloat())}}},O={},M=[B];return r.ENGINE.runKernelFunc(function(L,K){var Y=L.log(B);return K([B]),Y},{x:B},I,"Log",O,M)}function m(k){var B=a.convertToTensor(k,"x","log1p"),I=function(O,M){var L=M[0];return{$x:function(){return O.div(L.add(1))}}};return r.ENGINE.runKernelFunc(function(O,M){var L=O.log1p(B);return M([B]),L},{$x:B},I)}function y(k){var B=a.convertToTensor(k,"x","sqrt"),I=function(O,M){var L=M[0];return{$x:function(){return O.div(L.toFloat().sqrt().mul(2))}}};return r.ENGINE.runKernelFunc(function(O,M){var L=O.sqrt(B);return M([B]),L},{$x:B},I)}function h(k){var B=a.convertToTensor(k,"x","rsqrt"),I=function(M,L){var K=L[0];return{x:function(){return M.div(K.pow(1.5).mul(2)).neg()}}},O=[B];return r.ENGINE.runKernelFunc(function(M,L){var K=M.rsqrt(B);return L([B]),K},{x:B},I,"Rsqrt",{},O)}function _(k){var B=a.convertToTensor(k,"x","reciprocal"),I=function(O,M){var L=M[0];return{$x:function(){return O.div(L.square().neg())}}};return r.ENGINE.runKernelFunc(function(O,M){var L=O.reciprocal(B);return M([B]),L},{$x:B},I)}function p(k){var B=a.convertToTensor(k,"x","abs");if(B.dtype==="complex64")return r.ENGINE.runKernelFunc(function(O){return O.complexAbs(B)},{$x:B});var I=function(O,M){var L=M[0];return{x:function(){return O.mul(L.toFloat().step(-1))}}};return r.ENGINE.runKernelFunc(function(O,M){var L=O.abs(B);return M([B]),L},{x:B},I,"Abs")}function x(k,B,I){var O=a.convertToTensor(k,"x","clipByValue");n.assert(B<=I,function(){return"Error in clip: min ("+B+") must be "+("less than or equal to max ("+I+").")});var M=function(Y,ae){var z=ae[0];return{x:function(){return Y.where(z.greaterEqual(B).logicalAnd(z.lessEqual(I)),t.zerosLike(Y))}}},L=[O],K={min:B,max:I};return r.ENGINE.runKernelFunc(function(Y,ae){var z=Y.clip(O,B,I);return ae([O]),z},{x:O},M,"ClipByValue",K,L)}function w(k){var B=a.convertToTensor(k,"x","sigmoid"),I=function(O,M){var L=M[0];return{x:function(){return O.mul(L.mul(t.scalar(1).sub(L)))}}};return r.ENGINE.runKernelFunc(function(O,M){var L=O.sigmoid(B);return M([L]),L},{x:B},I,"Sigmoid")}function S(k){var B=a.convertToTensor(k,"x","logSigmoid"),I=function(O,M){var L=M[0];return{$x:function(){return O.mul(L.neg().sigmoid())}}};return r.ENGINE.runKernelFunc(function(O,M){var L=O.softplus(B.neg()).neg();return M([B]),L},{$x:B},I)}function T(k){var B=a.convertToTensor(k,"x","softplus"),I=function(O,M){var L=M[0];return{$x:function(){return O.mul(L.sigmoid())}}};return r.ENGINE.runKernelFunc(function(O,M){var L=O.softplus(B);return M([B]),L},{$x:B},I)}function C(k){var B=a.convertToTensor(k,"x","sin"),I=function(M,L){var K=L[0];return{x:function(){return K.toFloat().cos().mul(M)}}},O=[B];return r.ENGINE.runKernelFunc(function(M,L){var K=M.sin(B);return L([B]),K},{x:B},I,"Sin",{},O)}function R(k){var B=a.convertToTensor(k,"x","cos"),I=function(M,L){var K=L[0];return{x:function(){return K.toFloat().sin().neg().mul(M)}}},O=[B];return r.ENGINE.runKernelFunc(function(M,L){var K=M.cos(B);return L([B]),K},{x:B},I,"Cos",{},O)}function N(k){var B=a.convertToTensor(k,"x","tan"),I=function(O,M){var L=M[0];return{$x:function(){return O.div(L.cos().square())}}};return r.ENGINE.runKernelFunc(function(O,M){var L=O.tan(B);return M([B]),L},{$x:B},I)}function W(k){var B=a.convertToTensor(k,"x","asin"),I=function(O,M){var L=M[0];return{$x:function(){return O.divStrict(t.scalar(1).sub(L.toFloat().square()).sqrt())}}};return r.ENGINE.runKernelFunc(function(O,M){var L=O.asin(B);return M([B]),L},{$x:B},I)}function j(k){var B=a.convertToTensor(k,"x","acos"),I=function(O,M){var L=M[0];return{$x:function(){return O.divStrict(t.scalar(1).sub(L.toFloat().square()).sqrt()).neg()}}};return r.ENGINE.runKernelFunc(function(O,M){var L=O.acos(B);return M([B]),L},{$x:B},I)}function ee(k){var B=a.convertToTensor(k,"x","atan"),I=function(O,M){var L=M[0];return{$x:function(){return O.div(L.toFloat().square().add(1))}}};return r.ENGINE.runKernelFunc(function(O,M){var L=O.atan(B);return M([B]),L},{$x:B},I)}function U(k){var B=a.convertToTensor(k,"x","sinh"),I=function(O,M){var L=M[0];return{$x:function(){return L.toFloat().cosh().mulStrict(O)}}};return r.ENGINE.runKernelFunc(function(O,M){var L=O.sinh(B);return M([B]),L},{$x:B},I)}function oe(k){var B=a.convertToTensor(k,"x","cosh"),I=function(O,M){var L=M[0];return{$x:function(){return L.toFloat().sinh().mulStrict(O)}}};return r.ENGINE.runKernelFunc(function(O,M){var L=O.cosh(B);return M([B]),L},{$x:B},I)}function se(k){var B=a.convertToTensor(k,"x","tanh"),I=function(M,L){var K=L[0];return{x:function(){return t.scalar(1).sub(K.square()).mulStrict(M)}}},O=[!0];return r.ENGINE.runKernelFunc(function(M,L){var K=M.tanh(B);return L([K]),K},{x:B},I,"Tanh",{},null,O)}function ne(k){var B=a.convertToTensor(k,"x","asinh"),I=function(O,M){var L=M[0];return{$x:function(){return O.divStrict(t.scalar(1).add(L.toFloat().square()).sqrt())}}};return r.ENGINE.runKernelFunc(function(O,M){var L=O.asinh(B);return M([B]),L},{$x:B},I)}function V(k){var B=a.convertToTensor(k,"x","acosh"),I=function(O,M){var L=M[0];return{$x:function(){return O.divStrict(L.toFloat().square().sub(1).sqrt())}}};return r.ENGINE.runKernelFunc(function(O,M){var L=O.acosh(B);return M([B]),L},{$x:B},I)}function E(k){var B=a.convertToTensor(k,"x","atanh"),I=function(O,M){var L=M[0];return{$x:function(){return O.div(t.scalar(1).sub(L.toFloat().square()))}}};return r.ENGINE.runKernelFunc(function(O,M){var L=O.atanh(B);return M([B]),L},{$x:B},I)}function A(k){var B=a.convertToTensor(k,"x","erf");n.assert(B.dtype==="int32"||B.dtype==="float32",function(){return"Input dtype must be `int32` or `float32`."}),B.dtype==="int32"&&(B=B.toFloat());var I=function(O,M){var L=M[0];return{$x:function(){return O.mul(L.square().neg().exp().mul(2/Math.sqrt(Math.PI)))}}};return r.ENGINE.runKernelFunc(function(O,M){var L=O.erf(B);return M([B]),L},{$x:B},I)}function D(k,B){B===void 0&&(B=0);var I=a.convertToTensor(k,"x","step"),O=function(M){return{$x:function(){return t.zerosLike(M)}}};return r.ENGINE.runKernelFunc(function(M){return M.step(I,B)},{$x:I},O)}return Qe.abs=e.op({abs_:p}),Qe.acos=e.op({acos_:j}),Qe.acosh=e.op({acosh_:V}),Qe.asin=e.op({asin_:W}),Qe.asinh=e.op({asinh_:ne}),Qe.atan=e.op({atan_:ee}),Qe.atanh=e.op({atanh_:E}),Qe.ceil=e.op({ceil_:d}),Qe.clipByValue=e.op({clipByValue_:x}),Qe.cos=e.op({cos_:R}),Qe.cosh=e.op({cosh_:oe}),Qe.erf=e.op({erf_:A}),Qe.exp=e.op({exp_:b}),Qe.expm1=e.op({expm1_:v}),Qe.floor=e.op({floor_:l}),Qe.log=e.op({log_:g}),Qe.log1p=e.op({log1p_:m}),Qe.logSigmoid=e.op({logSigmoid_:S}),Qe.neg=e.op({neg_:o}),Qe.reciprocal=e.op({reciprocal_:_}),Qe.round=e.op({round_:u}),Qe.rsqrt=e.op({rsqrt_:h}),Qe.sigmoid=e.op({sigmoid_:w}),Qe.sign=e.op({sign_:s}),Qe.isNaN=e.op({isNaN_:f}),Qe.isInf=e.op({isInf_:c}),Qe.isFinite=e.op({isFinite_:i}),Qe.sin=e.op({sin_:C}),Qe.sinh=e.op({sinh_:U}),Qe.softplus=e.op({softplus_:T}),Qe.sqrt=e.op({sqrt_:y}),Qe.step=e.op({step_:D}),Qe.tan=e.op({tan_:N}),Qe.tanh=e.op({tanh_:se}),Qe}var xf;function fm(){if(xf)return Yr;xf=1;/**
 * @license
 * Copyright 2018 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(Yr,"__esModule",{value:!0});var r=Le(),a=Ur(),n=Ve(),e=Pe(),t=gt(),o=Or(),d=$e(),l=ur(),s=Qs();function f(_,p,x,w,S,T){var C=n.convertToTensor(_,"x","batchNorm"),R=n.convertToTensor(p,"mean","batchNorm"),N=n.convertToTensor(x,"variance","batchNorm"),W;S!=null&&(W=n.convertToTensor(S,"scale","batchNorm"));var j;return w!=null&&(j=n.convertToTensor(w,"offset","batchNorm")),e.assert(C.rank===2,function(){return"Error in batchNorm3D: x must be rank 3 but got rank "+(C.rank+".")}),e.assert(R.rank===2||R.rank===1,function(){return"Error in batchNorm2D: mean must be rank 2 or rank 1 but "+("got rank "+R.rank+".")}),e.assert(N.rank===2||N.rank===1,function(){return"Error in batchNorm2D: variance must be rank 2 or rank 1 "+("but got rank "+N.rank+".")}),W!=null&&e.assert(W.rank===2||W.rank===1,function(){return"Error in batchNorm2D: scale must be rank 2 or rank 1 "+("but got rank "+W.rank+".")}),j!=null&&e.assert(j.rank===2||j.rank===1,function(){return"Error in batchNorm2D: offset must be rank 2 or rank 1 "+("but got rank "+j.rank+".")}),b(C,R,N,j,W,T)}function c(_,p,x,w,S,T){var C=n.convertToTensor(_,"x","batchNorm"),R=n.convertToTensor(p,"mean","batchNorm"),N=n.convertToTensor(x,"variance","batchNorm"),W;S!=null&&(W=n.convertToTensor(S,"scale","batchNorm"));var j;return w!=null&&(j=n.convertToTensor(w,"offset","batchNorm")),e.assert(C.rank===3,function(){return"Error in batchNorm3D: x must be rank 3 but got rank "+(C.rank+".")}),e.assert(R.rank===3||R.rank===1,function(){return"Error in batchNorm3D: mean must be rank 3 or rank 1 but "+("got rank "+R.rank+".")}),e.assert(N.rank===3||N.rank===1,function(){return"Error in batchNorm3D: variance must be rank 3 or rank 1 "+("but got rank "+N.rank+".")}),W!=null&&e.assert(W.rank===3||W.rank===1,function(){return"Error in batchNorm3D: scale must be rank 3 or rank 1 "+("but got rank "+W.rank+".")}),j!=null&&e.assert(j.rank===3||j.rank===1,function(){return"Error in batchNorm3D: offset must be rank 3 or rank 1 "+("but got rank "+j.rank+".")}),b(C,R,N,j,W,T)}function i(_,p,x,w,S,T){var C=n.convertToTensor(_,"x","batchNorm"),R=n.convertToTensor(p,"mean","batchNorm"),N=n.convertToTensor(x,"variance","batchNorm"),W;S!=null&&(W=n.convertToTensor(S,"scale","batchNorm"));var j;return w!=null&&(j=n.convertToTensor(w,"offset","batchNorm")),e.assert(C.rank===4,function(){return"Error in batchNorm4D: x must be rank 4 but got rank "+(C.rank+".")}),e.assert(R.rank===4||R.rank===1,function(){return"Error in batchNorm4D: mean must be rank 4 or rank 1 but "+("got rank "+R.rank+".")}),e.assert(N.rank===4||N.rank===1,function(){return"Error in batchNorm4D: variance must be rank 4 or rank 1 "+("but got rank "+N.rank+".")}),W!=null&&e.assert(W.rank===4||W.rank===1,function(){return"Error in batchNorm4D: scale must be rank 4 or rank 1 "+("but got rank "+W.rank+".")}),j!=null&&e.assert(j.rank===4||j.rank===1,function(){return"Error in batchNorm4D: offset must be rank 4 or rank 1 "+("but got rank "+j.rank+".")}),b(C,R,N,j,W,T)}function u(_,p,x,w,S,T){return w===void 0&&(w=.001),h(),b(_,p,x,T,S,w)}function b(_,p,x,w,S,T){T==null&&(T=.001);var C=n.convertToTensor(_,"x","batchNorm"),R=n.convertToTensor(p,"mean","batchNorm"),N=n.convertToTensor(x,"variance","batchNorm"),W;S!=null&&(W=n.convertToTensor(S,"scale","batchNorm"));var j;w!=null&&(j=n.convertToTensor(w,"offset","batchNorm")),e.assert(R.rank===N.rank,function(){return"Batch normalization gradient requires mean and variance to have equal ranks."}),e.assert(j==null||R.rank===j.rank,function(){return"Batch normalization gradient requires mean and offset to have equal ranks."}),e.assert(W==null||R.rank===W.rank,function(){return"Batch normalization gradient requires mean and scale to have equal ranks."});var ee;C.rank===0||C.rank===1?ee=C.as4D(1,1,1,C.size):C.rank===2?ee=C.as4D(1,1,C.shape[0],C.shape[1]):C.rank===3?ee=C.as4D(1,C.shape[0],C.shape[1],C.shape[2]):ee=C;var U=function(ne,V){var E=V,A=E[0],D=E[1],k=E[2],B=E[3],I=B??l.scalar(1),O=o.getReductionAxes(D.shape,ee.shape),M=[];if(D.rank===1){for(var L=0;L<ee.shape.length-1;++L)M.push(ee.shape[L]);M.push(1)}var K=A.sub(D),Y=ne.mul(I),ae=s.rsqrt(k.add(l.scalar(T))),z=ae.mul(ae).mul(ae).mul(l.scalar(-.5)),$=function(){return D.rank===1?ne.mul(t.tile(ae.as4D(1,1,1,D.shape[0]),M)).mul(I).reshape(A.shape):ne.mul(ae).mul(I).reshape(A.shape)},Q=function(){var ie=ae.mul(l.scalar(-1)).mul(Y);return D.rank===1&&(ie=ie.sum(O)),ie.reshape(D.shape)},q=function(){var ie=z.mul(K).mul(Y);return D.rank===1&&(ie=ie.sum(O)),ie.reshape(D.shape)},X=function(){var ie=K.mul(ae),ue=ne.mul(ie);return D.rank===1&&(ue=ue.sum(O)),ue.reshape(D.shape)},Z=function(){var ie=ne;return D.rank===1&&(ie=ie.sum(O)),ie.reshape(D.shape)};return{x:$,mean:Q,variance:q,scale:X,offset:Z}},oe=[C,R,N,W],se=r.ENGINE.runKernelFunc(function(ne,V){var E=ne.batchNormalization(ee,v(R),v(N),T,v(W),v(j));return V([C,R,N,W]),E},{x:C,mean:R,variance:N,scale:W,offset:j},U,"BatchNormalization",{varianceEpsilon:T},oe);return se.reshape(C.shape)}function v(_){return _==null?null:_.rank===0?_.as1D():_.rank===1?_:_.rank===2?_.as4D(1,1,_.shape[0],_.shape[1]):_.rank===3?_.as4D(1,_.shape[0],_.shape[1],_.shape[2]):_}function g(_,p,x,w,S,T){return w===void 0&&(w=.001),h(),f(_,p,x,T,S,w)}function m(_,p,x,w,S,T){return w===void 0&&(w=.001),h(),c(_,p,x,T,S,w)}function y(_,p,x,w,S,T){return w===void 0&&(w=.001),h(),i(_,p,x,T,S,w)}function h(){a.deprecationWarn("tf.batchNormalization() is going away. Use tf.batchNorm() instead, and note the positional argument change of scale, offset, and varianceEpsilon")}return Yr.batchNormalization2d=d.op({batchNormalization2d_:g}),Yr.batchNormalization3d=d.op({batchNormalization3d_:m}),Yr.batchNormalization4d=d.op({batchNormalization4d_:y}),Yr.batchNormalization=d.op({batchNormalization_:u}),Yr.batchNorm=d.op({batchNorm_:b}),Yr.batchNorm2d=d.op({batchNorm2d_:f}),Yr.batchNorm3d=d.op({batchNorm3d_:c}),Yr.batchNorm4d=d.op({batchNorm4d_:i}),Yr}var jt={},fn={},wf;function qn(){return wf||(wf=1,(function(r){/**
 * @license
 * Copyright 2018 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */var a=fn&&fn.__awaiter||function(m,y,h,_){return new(h||(h=Promise))(function(p,x){function w(C){try{T(_.next(C))}catch(R){x(R)}}function S(C){try{T(_.throw(C))}catch(R){x(R)}}function T(C){C.done?p(C.value):new h(function(R){R(C.value)}).then(w,S)}T((_=_.apply(m,y||[])).next())})},n=fn&&fn.__generator||function(m,y){var h={label:0,sent:function(){if(x[0]&1)throw x[1];return x[1]},trys:[],ops:[]},_,p,x,w;return w={next:S(0),throw:S(1),return:S(2)},typeof Symbol=="function"&&(w[Symbol.iterator]=function(){return this}),w;function S(C){return function(R){return T([C,R])}}function T(C){if(_)throw new TypeError("Generator is already executing.");for(;h;)try{if(_=1,p&&(x=C[0]&2?p.return:C[0]?p.throw||((x=p.return)&&x.call(p),0):p.next)&&!(x=x.call(p,C[1])).done)return x;switch(p=0,x&&(C=[C[0]&2,x.value]),C[0]){case 0:case 1:x=C;break;case 4:return h.label++,{value:C[1],done:!1};case 5:h.label++,p=C[1],C=[0];continue;case 7:C=h.ops.pop(),h.trys.pop();continue;default:if(x=h.trys,!(x=x.length>0&&x[x.length-1])&&(C[0]===6||C[0]===2)){h=0;continue}if(C[0]===3&&(!x||C[1]>x[0]&&C[1]<x[3])){h.label=C[1];break}if(C[0]===6&&h.label<x[1]){h.label=x[1],x=C;break}if(x&&h.label<x[2]){h.label=x[2],h.ops.push(C);break}x[2]&&h.ops.pop(),h.trys.pop();continue}C=y.call(m,h)}catch(R){C=[6,R],p=0}finally{_=x=0}if(C[0]&5)throw C[1];return{value:C[0]?C[1]:void 0,done:!0}}};Object.defineProperty(r,"__esModule",{value:!0});var e=Xs(),t=Le(),o=Ve(),d=Pe(),l=Or(),s=$e(),f=ur();function c(m){var y=o.convertToTensor(m,"x","logicalNot","bool");return t.ENGINE.runKernelFunc(function(h){return h.logicalNot(y)},{$x:y})}function i(m,y){var h=o.convertToTensor(m,"a","logicalAnd","bool"),_=o.convertToTensor(y,"b","logicalAnd","bool");return l.assertAndGetBroadcastShape(h.shape,_.shape),t.ENGINE.runKernelFunc(function(p){return p.logicalAnd(h,_)},{a:h,b:_},null,"LogicalAnd")}function u(m,y){var h=o.convertToTensor(m,"a","logicalOr","bool"),_=o.convertToTensor(y,"b","logicalOr","bool");return l.assertAndGetBroadcastShape(h.shape,_.shape),t.ENGINE.runKernelFunc(function(p){return p.logicalOr(h,_)},{$a:h,$b:_})}function b(m,y){var h=o.convertToTensor(m,"a","logicalXor","bool"),_=o.convertToTensor(y,"b","logicalXor","bool");return l.assertAndGetBroadcastShape(h.shape,_.shape),r.logicalOr(m,y).logicalAnd(r.logicalAnd(m,y).logicalNot())}function v(m,y,h){var _=o.convertToTensor(y,"a","where"),p=o.convertToTensor(h,"b","where"),x=o.convertToTensor(m,"condition","where","bool");d.assertShapesMatch(_.shape,p.shape,"Error in where: "),x.rank===1?d.assert(x.shape[0]===_.shape[0],function(){return"The first dimension of `a` must match the size of `condition`."}):d.assertShapesMatch(x.shape,p.shape,"Error in where: ");var w=function(S,T){var C=T[0];return{$condition:function(){return f.zerosLike(C).toFloat()},$a:function(){return S.mul(C.cast(S.dtype))},$b:function(){return S.mul(C.logicalNot().cast(S.dtype))}}};return t.ENGINE.runKernelFunc(function(S,T){var C=S.select(x,_,p);return T([x]),C},{$condition:x,$a:_,$b:p},w)}function g(m){return a(this,void 0,void 0,function(){var y,h,_;return n(this,function(p){switch(p.label){case 0:return y=o.convertToTensor(m,"condition","whereAsync","bool"),[4,y.data()];case 1:return h=p.sent(),_=e.whereImpl(y.shape,h),m!==y&&y.dispose(),[2,_]}})})}r.logicalAnd=s.op({logicalAnd_:i}),r.logicalNot=s.op({logicalNot_:c}),r.logicalOr=s.op({logicalOr_:u}),r.logicalXor=s.op({logicalXor_:b}),r.where=s.op({where_:v}),r.whereAsync=g})(fn)),fn}var ps={},ms={},Ef;function It(){return Ef||(Ef=1,(function(r){/**
 * @license
 * Copyright 2018 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(r,"__esModule",{value:!0});var a=Le(),n=Ot(),e=Ve(),t=Pe(),o=Or(),d=qn(),l=$e(),s=ur(),f=Qs();function c(U,oe){var se,ne=e.convertToTensor(U,"a","add"),V=e.convertToTensor(oe,"b","add");se=n.makeTypesMatch(ne,V),ne=se[0],V=se[1];var E=o.assertAndGetBroadcastShape(ne.shape,V.shape),A=function(D){var k=function(){var I=D,O=o.getReductionAxes(ne.shape,E);return O.length>0&&(I=I.sum(O)),I.reshape(ne.shape)},B=function(){var I=D,O=o.getReductionAxes(V.shape,E);return O.length>0&&(I=I.sum(O)),I.reshape(V.shape)};return{a:k,b:B}};return a.ENGINE.runKernelFunc(function(D){return D.add(ne,V)},{a:ne,b:V},A,"Add")}function i(U){t.assert(Array.isArray(U),function(){return"The argument passed to tf.addN() must be a list of tensors"}),t.assert(U.length>=1,function(){return"Must pass at least one tensor to tf.addN(), but got "+(""+U.length)});var oe=U.map(function(E,A){return e.convertToTensor(E,"tensors"+A,"addN")}),se=oe[0];oe.forEach(function(E){if(E.dtype!==se.dtype)throw new Error("All tensors passed to tf.addN() must have the same dtype")}),oe.forEach(function(E){if(!t.arraysEqual(E.shape,se.shape))throw new Error("All tensors passed to tf.addN() must have the same shape")});var ne=function(E){var A={};return oe.forEach(function(D,k){A[k]=function(){return E.clone()}}),A},V=oe;return a.ENGINE.runKernelFunc(function(E){return E.addN(oe)},V,ne,"AddN")}function u(U,oe){var se=e.convertToTensor(U,"a","addStrict"),ne=e.convertToTensor(oe,"b","addStrict");return t.assertShapesMatch(se.shape,ne.shape,"Error in addStrict: "),se.add(ne)}function b(U,oe){var se,ne=e.convertToTensor(U,"a","sub"),V=e.convertToTensor(oe,"b","sub");se=n.makeTypesMatch(ne,V),ne=se[0],V=se[1];var E=o.assertAndGetBroadcastShape(ne.shape,V.shape),A=function(D){var k=function(){var I=D,O=o.getReductionAxes(ne.shape,E);return O.length>0&&(I=I.sum(O)),I.reshape(ne.shape)},B=function(){var I=D,O=o.getReductionAxes(V.shape,E);return O.length>0&&(I=I.sum(O)),I.neg().reshape(V.shape)};return{a:k,b:B}};return a.ENGINE.runKernelFunc(function(D){return D.subtract(ne,V)},{a:ne,b:V},A,"Sub")}function v(U,oe){var se=e.convertToTensor(U,"a","subStrict"),ne=e.convertToTensor(oe,"b","subStrict");return t.assertShapesMatch(se.shape,ne.shape,"Error in subStrict: "),se.sub(ne)}function g(U,oe){var se,ne=e.convertToTensor(U,"base","pow"),V=e.convertToTensor(oe,"exp","pow");se=n.makeTypesMatch(ne,V),ne=se[0],V=se[1];var E=o.assertAndGetBroadcastShape(ne.shape,V.shape),A=function(I,O){var M=O[0],L=O[1],K=O[2],Y=function(){var z=L.toFloat(),$=I.mul(z.mul(M.pow(z.sub(s.scalar(1))))),Q=o.getReductionAxes(M.shape,E);return Q.length>0&&($=$.sum(Q)),$.reshape(M.shape)},ae=function(){var z=M.greater(0),$=M.log().where(z,s.zerosLike(M)),Q=I.mul(K.mul($)),q=o.getReductionAxes(L.shape,E);return q.length>0&&(Q=Q.sum(q)),Q.reshape(L.shape)};return{a:Y,b:ae}},D={},k=[ne,V],B=[!0];return a.ENGINE.runKernelFunc(function(I,O){var M=I.pow(ne,V);return O([ne,V,M]),M},{a:ne,b:V},A,"Pow",D,k,B)}function m(U,oe){return t.assertShapesMatch(U.shape,oe.shape,"Error in powStrict: "),U.pow(oe)}function y(U,oe){var se,ne=e.convertToTensor(U,"a","mul"),V=e.convertToTensor(oe,"b","mul");se=n.makeTypesMatch(ne,V),ne=se[0],V=se[1];var E=o.assertAndGetBroadcastShape(ne.shape,V.shape),A=function(D,k){var B=k[0],I=k[1],O=function(){var L=D.mul(I.toFloat()),K=o.getReductionAxes(B.shape,E);return K.length>0?L.sum(K).reshape(B.shape):L},M=function(){var L=D.mul(B.toFloat()),K=o.getReductionAxes(I.shape,E);return K.length>0?L.sum(K).reshape(I.shape):L};return{a:O,b:M}};return a.ENGINE.runKernelFunc(function(D,k){var B=D.multiply(ne,V);return k([ne,V]),B},{a:ne,b:V},A,"Mul")}function h(U,oe){var se=e.convertToTensor(U,"a","mul"),ne=e.convertToTensor(oe,"b","mul");return t.assertShapesMatch(se.shape,ne.shape,"Error in multiplyStrict: "),se.mul(ne)}function _(U,oe){var se,ne=e.convertToTensor(U,"a","div"),V=e.convertToTensor(oe,"b","div");if(se=n.makeTypesMatch(ne,V),ne=se[0],V=se[1],ne.dtype==="int32"&&V.dtype==="int32")return r.floorDiv(ne,V);var E=o.assertAndGetBroadcastShape(ne.shape,V.shape),A=function(D,k){var B=k[0],I=k[1],O=function(){var L=D.div(I.toFloat()),K=o.getReductionAxes(B.shape,E);return K.length>0?L.sum(K).reshape(B.shape):L},M=function(){var L=D.mul(B.toFloat()),K=o.getReductionAxes(I.shape,E);K.length>0&&(L=L.sum(K).reshape(I.shape));var Y=I.square();return L.div(Y.toFloat()).neg()};return{a:O,b:M}};return a.ENGINE.runKernelFunc(function(D,k){var B=D.realDivide(ne,V);return k([ne,V]),B},{a:ne,b:V},A,"Div")}function p(U,oe){var se,ne=e.convertToTensor(U,"a","div"),V=e.convertToTensor(oe,"b","div");se=n.makeTypesMatch(ne,V),ne=se[0],V=se[1];var E=r.div(ne,V),A=s.zerosLike(E),D=V.equal(A);return d.where(D,A,E)}function x(U,oe){var se,ne=e.convertToTensor(U,"a","floorDiv"),V=e.convertToTensor(oe,"b","floorDiv");se=n.makeTypesMatch(ne,V),ne=se[0],V=se[1];var E=o.assertAndGetBroadcastShape(ne.shape,V.shape),A=function(D,k){var B=k[0],I=k[1],O=function(){var L=D.div(I.toFloat()),K=o.getReductionAxes(B.shape,E);return K.length>0?L.sum(K).reshape(B.shape):L},M=function(){var L=D.mul(B.toFloat()),K=o.getReductionAxes(I.shape,E);K.length>0&&(L=L.sum(K).reshape(I.shape));var Y=I.square();return L.div(Y.toFloat()).neg()};return{a:O,b:M}};return a.ENGINE.runKernelFunc(function(D,k){var B=D.floorDiv(ne,V);return k([ne,V]),B},{a:ne,b:V},A,"FloorDiv")}function w(U,oe){var se=e.convertToTensor(U,"a","div"),ne=e.convertToTensor(oe,"b","div");return t.assertShapesMatch(se.shape,ne.shape,"Error in divideStrict: "),se.div(ne)}function S(U,oe){var se,ne=e.convertToTensor(U,"a","mod"),V=e.convertToTensor(oe,"b","mod");se=n.makeTypesMatch(ne,V),ne=se[0],V=se[1];var E=o.assertAndGetBroadcastShape(ne.shape,V.shape),A=function(D,k){var B=k[0],I=k[1],O=function(){var L=o.getReductionAxes(B.shape,E);return L.length>0?D.sum(L).reshape(B.shape):D},M=function(){var L=D.mul(B.div(I).floor().neg()),K=o.getReductionAxes(I.shape,E);return K.length>0?L.sum(K).reshape(I.shape):L};return{$a:O,$b:M}};return a.ENGINE.runKernelFunc(function(D,k){var B=D.mod(ne,V);return k([ne,V]),B},{$a:ne,$b:V},A)}function T(U,oe){var se=e.convertToTensor(U,"a","modStrict"),ne=e.convertToTensor(oe,"b","modStrict");return t.assertShapesMatch(se.shape,ne.shape,"Error in modStrict: "),se.mod(ne)}function C(U,oe){var se,ne=e.convertToTensor(U,"a","minimum"),V=e.convertToTensor(oe,"b","minimum");se=n.makeTypesMatch(ne,V),ne=se[0],V=se[1],ne.dtype==="bool"&&(ne=ne.toInt(),V=V.toInt()),o.assertAndGetBroadcastShape(ne.shape,V.shape);var E=function(A,D){var k=D[0],B=D[1],I=function(){return A.mul(k.lessEqual(B).toFloat())},O=function(){return A.mul(k.greater(B).toFloat())};return{a:I,b:O}};return a.ENGINE.runKernelFunc(function(A,D){var k=A.minimum(ne,V);return D([ne,V]),k},{a:ne,b:V},E,"Minimum")}function R(U,oe){var se=e.convertToTensor(U,"a","minimumStrict"),ne=e.convertToTensor(oe,"b","minimumStrict");return t.assertShapesMatch(se.shape,ne.shape,"Error in minimumStrict: "),se.minimum(ne)}function N(U,oe){var se,ne=e.convertToTensor(U,"a","maximum"),V=e.convertToTensor(oe,"b","maximum");se=n.makeTypesMatch(ne,V),ne=se[0],V=se[1],ne.dtype==="bool"&&(ne=ne.toInt(),V=V.toInt()),o.assertAndGetBroadcastShape(ne.shape,V.shape);var E=function(A,D){var k=D[0],B=D[1],I=function(){return A.mul(k.greaterEqual(B).toFloat())},O=function(){return A.mul(k.less(B).toFloat())};return{a:I,b:O}};return a.ENGINE.runKernelFunc(function(A,D){var k=A.maximum(ne,V);return D([ne,V]),k},{a:ne,b:V},E,"Maximum")}function W(U,oe){var se=e.convertToTensor(U,"a","maximumStrict"),ne=e.convertToTensor(oe,"b","maximumStrict");return t.assertShapesMatch(se.shape,ne.shape,"Error in maximumStrict: "),se.maximum(ne)}function j(U,oe){var se=e.convertToTensor(U,"a","squaredDifferenceStrict"),ne=e.convertToTensor(oe,"b","squaredDifferenceStrict");return t.assertShapesMatch(se.shape,ne.shape,"Error in squaredDifferenceStrict: "),se.squaredDifference(ne)}function ee(U,oe){var se,ne=e.convertToTensor(U,"a","atan2"),V=e.convertToTensor(oe,"b","atan2");se=n.makeTypesMatch(ne,V),ne=se[0],V=se[1];var E=o.assertAndGetBroadcastShape(ne.shape,V.shape),A=function(D,k){var B=k[0],I=k[1],O=function(){var L=r.add(B.square(),I.square()),K=D.mul(I.div(L)),Y=o.getReductionAxes(B.shape,E);return Y.length>0&&(K=K.sum(Y)),K.reshape(B.shape)},M=function(){var L=r.add(B.square(),I.square()),K=f.neg(D.mul(B.div(L))),Y=o.getReductionAxes(I.shape,E);return Y.length>0&&(K=K.sum(Y)),K.reshape(I.shape)};return{$a:O,$b:M}};return a.ENGINE.runKernelFunc(function(D,k){var B=D.atan2(ne,V);return k([ne,V]),B},{$a:ne,$b:V},A)}r.add=l.op({add_:c}),r.addN=l.op({addN_:i}),r.addStrict=l.op({addStrict_:u}),r.atan2=l.op({atan2_:ee}),r.div=l.op({div_:_}),r.divNoNan=l.op({divNoNan_:p}),r.divStrict=l.op({divStrict_:w}),r.floorDiv=l.op({floorDiv_:x}),r.maximum=l.op({maximum_:N}),r.maximumStrict=l.op({maximumStrict_:W}),r.minimum=l.op({minimum_:C}),r.minimumStrict=l.op({minimumStrict_:R}),r.mod=l.op({mod_:S}),r.modStrict=l.op({modStrict_:T}),r.mul=l.op({mul_:y}),r.mulStrict=l.op({mulStrict_:h}),r.pow=l.op({pow_:g}),r.powStrict=l.op({powStrict_:m}),r.squaredDifferenceStrict=l.op({squaredDifferenceStrict_:j}),r.sub=l.op({sub_:b}),r.subStrict=l.op({subStrict_:v})})(ms)),ms}var Nr={},Tf;function bh(){if(Tf)return Nr;Tf=1;/**
 * @license
 * Copyright 2018 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(Nr,"__esModule",{value:!0});var r=Le(),a=Ot(),n=Ve(),e=Pe(),t=Or(),o=$e(),d=ur();function l(_,p){var x,w=n.convertToTensor(_,"a","notEqual"),S=n.convertToTensor(p,"b","notEqual");return x=a.makeTypesMatch(w,S),w=x[0],S=x[1],t.assertAndGetBroadcastShape(w.shape,S.shape),r.ENGINE.runKernelFunc(function(T){return T.notEqual(w,S)},{a:w,b:S},null,"NotEqual")}function s(_,p){var x=n.convertToTensor(_,"a","notEqualStrict"),w=n.convertToTensor(p,"b","notEqualStrict");return e.assertShapesMatch(x.shape,w.shape,"Error in notEqualStrict: "),x.notEqual(w)}function f(_,p){var x,w=n.convertToTensor(_,"a","less"),S=n.convertToTensor(p,"b","less");return x=a.makeTypesMatch(w,S),w=x[0],S=x[1],t.assertAndGetBroadcastShape(w.shape,S.shape),r.ENGINE.runKernelFunc(function(T){return T.less(w,S)},{a:w,b:S},null,"Less")}function c(_,p){var x=n.convertToTensor(_,"a","lessStrict"),w=n.convertToTensor(p,"b","lessStrict");return e.assertShapesMatch(x.shape,w.shape,"Error in lessStrict: "),x.less(w)}function i(_,p){var x,w=n.convertToTensor(_,"a","equal"),S=n.convertToTensor(p,"b","equal");return x=a.makeTypesMatch(w,S),w=x[0],S=x[1],t.assertAndGetBroadcastShape(w.shape,S.shape),r.ENGINE.runKernelFunc(function(T){return T.equal(w,S)},{$a:w,$b:S})}function u(_,p){var x=n.convertToTensor(_,"a","equalStrict"),w=n.convertToTensor(p,"b","equalStrict");return e.assertShapesMatch(x.shape,w.shape,"Error in equalStrict: "),x.equal(w)}function b(_,p){var x,w=n.convertToTensor(_,"a","lessEqual"),S=n.convertToTensor(p,"b","lessEqual");return x=a.makeTypesMatch(w,S),w=x[0],S=x[1],t.assertAndGetBroadcastShape(w.shape,S.shape),r.ENGINE.runKernelFunc(function(T,C){var R=T.lessEqual(w,S);return C([w,S]),R},{a:w,b:S},null,"LessEqual")}function v(_,p){var x=n.convertToTensor(_,"a","lessEqualStrict"),w=n.convertToTensor(p,"b","lessEqualStrict");return e.assertShapesMatch(x.shape,w.shape,"Error in lessEqualStrict: "),x.lessEqual(w)}function g(_,p){var x,w=n.convertToTensor(_,"a","greater"),S=n.convertToTensor(p,"b","greater");return x=a.makeTypesMatch(w,S),w=x[0],S=x[1],t.assertAndGetBroadcastShape(w.shape,S.shape),r.ENGINE.runKernelFunc(function(T){return T.greater(w,S)},{a:w,b:S},null,"Greater")}function m(_,p){var x=n.convertToTensor(_,"a","greaterStrict"),w=n.convertToTensor(p,"b","greaterStrict");return e.assertShapesMatch(x.shape,w.shape,"Error in greaterStrict: "),x.greater(w)}function y(_,p){var x,w=n.convertToTensor(_,"a","greaterEqual"),S=n.convertToTensor(p,"b","greaterEqual");x=a.makeTypesMatch(w,S),w=x[0],S=x[1],t.assertAndGetBroadcastShape(w.shape,S.shape);var T=function(C,R){var N=R[0],W=R[1];return{a:function(){return d.zerosLike(N)},b:function(){return d.zerosLike(W)}}};return r.ENGINE.runKernelFunc(function(C,R){var N=C.greaterEqual(w,S);return R([w,S]),N},{a:w,b:S},T,"GreaterEqual")}function h(_,p){var x=n.convertToTensor(_,"a","greaterEqualStrict"),w=n.convertToTensor(p,"b","greaterEqualStrict");return e.assertShapesMatch(x.shape,w.shape,"Error in greaterEqualStrict: "),x.greaterEqual(w)}return Nr.equal=o.op({equal_:i}),Nr.equalStrict=o.op({equalStrict_:u}),Nr.greater=o.op({greater_:g}),Nr.greaterEqual=o.op({greaterEqual_:y}),Nr.greaterEqualStrict=o.op({greaterEqualStrict_:h}),Nr.greaterStrict=o.op({greaterStrict_:m}),Nr.less=o.op({less_:f}),Nr.lessEqual=o.op({lessEqual_:b}),Nr.lessEqualStrict=o.op({lessEqualStrict_:v}),Nr.lessStrict=o.op({lessStrict_:c}),Nr.notEqual=o.op({notEqual_:l}),Nr.notEqualStrict=o.op({notEqualStrict_:s}),Nr}var Sf;function xh(){return Sf||(Sf=1,(function(r){/**
 * @license
 * Copyright 2018 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(r,"__esModule",{value:!0});var a=Le(),n=Ve(),e=Pe(),t=gt(),o=Ft(),d=It(),l=bh(),s=qn(),f=$e(),c=ch(),i=ur();function u(y,h,_){var p=n.convertToTensor(y,"x","unsortedSegmentSum"),x=n.convertToTensor(h,"segmentIds","unsortedSegmentSum","int32");e.assert(e.isInt(_),function(){return"numSegments must be of dtype int"});var w=function(S,T){var C=T[0],R=function(){return m(S,C)};return{$x:R}};return a.ENGINE.runKernelFunc(function(S,T){var C=S.unsortedSegmentSum(p,x,_);return T([x]),C},{$x:p},w)}function b(y,h,_){_===void 0&&(_=0);var p=n.convertToTensor(y,"x","gather"),x=n.convertToTensor(h,"indices","gather","int32");_=e.parseAxisParam(_,p.shape)[0];var w=c.collectGatherOpShapeInfo(p,x,_),S=function(T,C){var R=C[0],N=function(){var W=p.shape,j=R.size,ee=W.slice(0,_),U=ee.length,oe=W.slice(_,W.length).slice(1),se=oe.length,ne=v(0,U),V=v(U+1,U+1+se),E=g([ee,[j],oe]),A=T.reshape(E),D=R.reshape([j]),k=g([[U],ne,V]),B=A.transpose(k),I=r.unsortedSegmentSum(B,D,p.shape[_]),O=o.getUndoAxesPermutation(k);return I=I.transpose(O),I};return{x:N,indices:function(){return R}}};return a.ENGINE.runKernelFunc(function(T,C){var R=T.gather(p,x.flatten(),_);return C([x]),R},{x:p,indices:x},S,"Gather",{axis:_}).reshape(w.outputShape)}function v(y,h){for(var _=[],p=y;p<h;++p)_.push(p);return _}function g(y){for(var h=[],_=0;_<y.length;++_)for(var p=0;p<y[_].length;++p)h.push(y[_][p]);return h}function m(y,h){for(var _=d.maximum(h,i.zerosLike(h)),p=r.gather(y,_),x=l.greaterEqual(h,i.scalar(0,"int32")),w=p.rank-x.rank,S=0;S<w;++S)x=t.expandDims(x,S+1);x=s.logicalAnd(x,i.ones(p.shape,"bool"));var T=i.zerosLike(p);return s.where(x,p,T)}r.gather=f.op({gather_:b}),r.unsortedSegmentSum=f.op({unsortedSegmentSum_:u})})(ps)),ps}var Cf;function dm(){if(Cf)return jt;Cf=1;/**
 * @license
 * Copyright 2018 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */var r=jt&&jt.__awaiter||function(l,s,f,c){return new(f||(f=Promise))(function(i,u){function b(m){try{g(c.next(m))}catch(y){u(y)}}function v(m){try{g(c.throw(m))}catch(y){u(y)}}function g(m){m.done?i(m.value):new f(function(y){y(m.value)}).then(b,v)}g((c=c.apply(l,s||[])).next())})},a=jt&&jt.__generator||function(l,s){var f={label:0,sent:function(){if(u[0]&1)throw u[1];return u[1]},trys:[],ops:[]},c,i,u,b;return b={next:v(0),throw:v(1),return:v(2)},typeof Symbol=="function"&&(b[Symbol.iterator]=function(){return this}),b;function v(m){return function(y){return g([m,y])}}function g(m){if(c)throw new TypeError("Generator is already executing.");for(;f;)try{if(c=1,i&&(u=m[0]&2?i.return:m[0]?i.throw||((u=i.return)&&u.call(i),0):i.next)&&!(u=u.call(i,m[1])).done)return u;switch(i=0,u&&(m=[m[0]&2,u.value]),m[0]){case 0:case 1:u=m;break;case 4:return f.label++,{value:m[1],done:!1};case 5:f.label++,i=m[1],m=[0];continue;case 7:m=f.ops.pop(),f.trys.pop();continue;default:if(u=f.trys,!(u=u.length>0&&u[u.length-1])&&(m[0]===6||m[0]===2)){f=0;continue}if(m[0]===3&&(!u||m[1]>u[0]&&m[1]<u[3])){f.label=m[1];break}if(m[0]===6&&f.label<u[1]){f.label=u[1],u=m;break}if(u&&f.label<u[2]){f.label=u[2],f.ops.push(m);break}u[2]&&f.ops.pop(),f.trys.pop();continue}m=s.call(l,f)}catch(y){m=[6,y],i=0}finally{c=u=0}if(m[0]&5)throw m[1];return{value:m[0]?m[1]:void 0,done:!0}}};Object.defineProperty(jt,"__esModule",{value:!0});var n=Ve(),e=Pe(),t=qn(),o=xh();function d(l,s,f){return r(this,void 0,void 0,function(){var c,i,u,b,v,g,m,y,h,_,p,x,w;return a(this,function(S){switch(S.label){case 0:for(c=n.convertToTensor(l,"tensor","boolMask"),i=n.convertToTensor(s,"mask","boolMask","bool"),u=f??0,b=i.rank,v=c.shape,e.assert(b>0,function(){return"mask cannot be scalar"}),e.assertShapesMatch(v.slice(u,u+b),i.shape,"mask's shape must match the first K dimensions of tensor's shape,"),g=1,m=u;m<u+b;m++)g*=v[m];return y=v.slice(0,u).concat([g],v.slice(u+b)),h=c.reshape(y),_=i.reshape([-1]),[4,t.whereAsync(_)];case 1:return p=S.sent(),x=p.squeeze([1]),w=o.gather(h,x,u),l!==c&&c.dispose(),s!==i&&i.dispose(),x.dispose(),h.dispose(),_.dispose(),p.dispose(),[2,w]}})})}return jt.booleanMaskAsync=d,jt}var gs={},Pf;function Bs(){return Pf||(Pf=1,(function(r){/**
 * @license
 * Copyright 2018 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(r,"__esModule",{value:!0});var a=Le(),n=Ve(),e=Pe(),t=qi(),o=$e();function d(w,S,T,C,R,N,W){R===void 0&&(R="NWC"),N===void 0&&(N=1);var j=n.convertToTensor(w,"x","conv1d"),ee=n.convertToTensor(S,"filter","conv1d"),U=j,oe=!1;j.rank===2&&(oe=!0,U=j.as3D(1,j.shape[0],j.shape[1])),e.assert(U.rank===3,function(){return"Error in conv1d: input must be rank 3, but got rank "+U.rank+"."}),e.assert(ee.rank===3,function(){return"Error in conv1d: filter must be rank 3, but got rank "+(ee.rank+".")}),W!=null&&e.assert(e.isInt(C),function(){return"Error in conv1d: pad must be an integer when using, "+("dimRoundingMode "+W+" but got pad "+C+".")}),e.assert(U.shape[2]===ee.shape[1],function(){return"Error in conv1d: depth of input ("+U.shape[2]+") must match "+("input depth for filter "+ee.shape[1]+".")}),e.assert(t.eitherStridesOrDilationsAreOne(T,N),function(){return"Error in conv1D: Either stride or dilation must be 1. "+("Got stride "+T+" and dilation '"+N+"'")}),e.assert(R==="NWC",function(){return"Error in conv1d: got dataFormat of "+R+" but only NWC is currently supported."});var se=ee.as4D(1,ee.shape[0],ee.shape[1],ee.shape[2]),ne=U.as4D(U.shape[0],1,U.shape[1],U.shape[2]),V=[1,T],E=[1,N],A="NHWC",D=r.conv2d(ne,se,V,C,A,E,W);return oe?D.as2D(D.shape[2],D.shape[3]):D.as3D(D.shape[0],D.shape[2],D.shape[3])}function l(w,S,T,C,R,N,W){R===void 0&&(R="NHWC"),N===void 0&&(N=[1,1]);var j=n.convertToTensor(w,"x","conv2d"),ee=n.convertToTensor(S,"filter","conv2d"),U=j,oe=!1;j.rank===3&&(oe=!0,U=j.as4D(1,j.shape[0],j.shape[1],j.shape[2])),e.assert(U.rank===4,function(){return"Error in conv2d: input must be rank 4, but got rank "+U.rank+"."}),e.assert(ee.rank===4,function(){return"Error in conv2d: filter must be rank 4, but got rank "+(ee.rank+".")}),W!=null&&e.assert(e.isInt(C),function(){return"Error in conv2d: pad must be an integer when using, "+("dimRoundingMode "+W+" but got pad "+C+".")});var se=R==="NHWC"?U.shape[3]:U.shape[1];e.assert(se===ee.shape[2],function(){return"Error in conv2d: depth of input ("+se+") must match "+("input depth for filter "+ee.shape[2]+".")}),e.assert(t.eitherStridesOrDilationsAreOne(T,N),function(){return"Error in conv2D: Either strides or dilations must be 1. "+("Got strides "+T+" and dilations '"+N+"'")});var ne=t.convertConv2DDataFormat(R),V=t.computeConv2DInfo(U.shape,ee.shape,T,N,C,W,!1,ne),E=function(k,B){var I=B,O=I[0],M=I[1];return e.assert(t.tupleValuesAreOne(N),function(){return"Error in gradient of conv2D: dilation rates greater than 1 "+("are not yet supported in gradients. Got dilations '"+N+"'")}),{x:function(){return r.conv2dDerInput(M.shape,k,O,T,C,R)},filter:function(){return r.conv2dDerFilter(M,k,O.shape,T,C,R)}}},A=[ee,U],D=a.ENGINE.runKernelFunc(function(k,B){var I=k.conv2d(U,ee,V);return B([ee,U]),I},{x:U,filter:ee},E,"Conv2D",V,A);return oe?D.as3D(D.shape[1],D.shape[2],D.shape[3]):D}function s(w,S,T,C,R,N,W){N===void 0&&(N="NHWC"),e.assert(w.length===S.rank,function(){return"Length of inShape "+("("+w.length+") and rank of dy ("+S.rank+") must match")});var j=w,ee=S,U=!1;S.rank===3&&(U=!0,ee=S.as4D(1,S.shape[0],S.shape[1],S.shape[2]),j=[1,w[0],w[1],w[2]]),e.assert(j.length===4,function(){return"Error in conv2dDerInput: inShape must be length 4, but got length "+(j.length+".")}),e.assert(ee.rank===4,function(){return"Error in conv2dDerInput: dy must be rank 4, but got "+("rank "+ee.rank)}),e.assert(T.rank===4,function(){return"Error in conv2dDerInput: filter must be rank 4, but got "+("rank "+T.rank)});var oe=N==="NHWC"?j[3]:j[1],se=N==="NHWC"?ee.shape[3]:ee.shape[1];e.assert(oe===T.shape[2],function(){return"Error in conv2dDerInput: depth of input ("+oe+") must "+("match input depth for filter "+T.shape[2]+".")}),e.assert(se===T.shape[3],function(){return"Error in conv2dDerInput: depth of output ("+se+") must "+("match output depth for filter "+T.shape[3]+".")}),W!=null&&e.assert(e.isInt(R),function(){return"Error in conv2dDerInput: pad must be an integer when using, "+("dimRoundingMode "+W+" but got pad "+R+".")});var ne=1,V=function(k,B){var I=B[0],O=B[1];return{dy4D:function(){return r.conv2d(k,I,C,R,N,ne,W)},filter:function(){return r.conv2dDerFilter(k,O,I.shape,C,R,N,W)}}},E=t.convertConv2DDataFormat(N),A=t.computeConv2DInfo(j,T.shape,C,ne,R,W,!1,E),D=a.ENGINE.runKernelFunc(function(k,B){var I=k.conv2dDerInput(ee,T,A);return B([T,ee]),I},{dy4D:ee,filter:T},V);return U?D.as3D(D.shape[1],D.shape[2],D.shape[3]):D}function f(w,S,T,C,R,N,W){N===void 0&&(N="NHWC");var j=w;w.rank===3&&(j=w.as4D(1,w.shape[0],w.shape[1],w.shape[2]));var ee=S;ee.rank===3&&(ee=S.as4D(1,S.shape[0],S.shape[1],S.shape[2])),e.assert(j.rank===4,function(){return"Error in conv2dDerFilter: input must be rank 4, but got shape "+(j.shape+".")}),e.assert(ee.rank===4,function(){return"Error in conv2dDerFilter: dy must be rank 4, but got shape "+(ee.shape+".")}),e.assert(T.length===4,function(){return"Error in conv2dDerFilter: filterShape must be length 4, but got "+(T+".")});var U=N==="NHWC"?j.shape[3]:j.shape[1],oe=N==="NHWC"?ee.shape[3]:ee.shape[1];e.assert(U===T[2],function(){return"Error in conv2dDerFilter: depth of input "+U+") must "+("match input depth in filter ("+T[2]+".")}),e.assert(oe===T[3],function(){return"Error in conv2dDerFilter: depth of dy ("+oe+") must "+("match output depth for filter ("+T[3]+").")}),W!=null&&e.assert(e.isInt(R),function(){return"Error in conv2dDerFilter: pad must be an integer when using, "+("dimRoundingMode "+W+" but got pad "+R+".")});var se=1,ne=t.convertConv2DDataFormat(N),V=t.computeConv2DInfo(j.shape,T,C,se,R,W,!1,ne);return a.ENGINE.runKernelFunc(function(E){return E.conv2dDerFilter(j,ee,V)},{x4D:j,dy4D:ee})}function c(w,S,T,C,R,N){var W=n.convertToTensor(w,"x","conv2dTranspose"),j=n.convertToTensor(S,"filter","conv2dTranspose");return s(T,W,j,C,R,"NHWC",N)}function i(w,S,T,C,R,N,W){N===void 0&&(N=[1,1]);var j=n.convertToTensor(w,"x","depthwiseConv2d"),ee=n.convertToTensor(S,"filter","depthwiseConv2d"),U=j,oe=!1;j.rank===3&&(oe=!0,U=j.as4D(1,j.shape[0],j.shape[1],j.shape[2])),e.assert(U.rank===4,function(){return"Error in depthwiseConv2d: input must be rank 4, but got "+("rank "+U.rank+".")}),e.assert(ee.rank===4,function(){return"Error in depthwiseConv2d: filter must be rank 4, but got rank "+(ee.rank+".")}),e.assert(U.shape[3]===ee.shape[2],function(){return"Error in depthwiseConv2d: number of input channels "+("("+U.shape[3]+") must match the inChannels dimension in ")+("filter "+ee.shape[2]+".")}),N==null&&(N=[1,1]),e.assert(t.eitherStridesOrDilationsAreOne(T,N),function(){return"Error in depthwiseConv2d: Either strides or dilations must be 1. "+("Got strides "+T+" and dilations '"+N+"'")}),W!=null&&e.assert(e.isInt(C),function(){return"Error in depthwiseConv2d: pad must be an integer when using, "+("dimRoundingMode "+W+" but got pad "+C+".")});var se=t.computeConv2DInfo(U.shape,ee.shape,T,N,C,W,!0),ne=function(A,D){e.assert(t.tupleValuesAreOne(N),function(){return"Error in gradient of depthwiseConv2d: dilation rates greater than 1 are not yet supported. Got dilations "+("'"+N+"'")});var k=D[0],B=D[1];return{x:function(){return r.depthwiseConv2dDerInput(k.shape,A,B,se)},filter:function(){return r.depthwiseConv2dDerFilter(k,A,B.shape,se)}}},V=[U,ee],E=a.ENGINE.runKernelFunc(function(A,D){var k=A.depthwiseConv2D(U,ee,se);return D([U,ee]),k},{x:U,filter:ee},ne,"DepthwiseConv2dNative",se,V);return oe?E.as3D(E.shape[1],E.shape[2],E.shape[3]):E}function u(w,S,T,C,R,N,W){N===void 0&&(N=[1,1]),W===void 0&&(W="NHWC");var j=n.convertToTensor(w,"x","separableConv2d"),ee=n.convertToTensor(S,"depthwiseFilter","separableConv2d"),U=n.convertToTensor(T,"pointwiseFilter","separableConv2d"),oe=j,se=!1;if(j.rank===3&&(se=!0,oe=j.as4D(1,j.shape[0],j.shape[1],j.shape[2])),W==="NCHW")throw new Error("separableConv2d currently does not support dataFormat NCHW; only NHWC is supported");e.assert(oe.rank===4,function(){return"Error in separableConv2d: input must be rank 4, but got "+("rank "+oe.rank+".")}),e.assert(ee.rank===4,function(){return"Error in separableConv2d: depthwise filter must be rank 4, but "+("got rank "+ee.rank+".")}),e.assert(U.rank===4,function(){return"Error in separableConv2d: pointwise filter must be rank 4, but "+("got rank "+ee.rank+".")}),e.assert(U.shape[0]===1,function(){return"Error in separableConv2d: the first dimension of pointwise filter "+(" must be 1, but got "+U.shape[0]+".")}),e.assert(U.shape[1]===1,function(){return"Error in separableConv2d: the second dimension of pointwise "+("filter must be 1, but got "+U.shape[1]+".")});var ne=ee.shape[2],V=ee.shape[3];e.assert(U.shape[2]===ne*V,function(){return"Error in separableConv2d: the third dimension of pointwise filter "+("must be "+ne*V+", ")+("but got "+U.shape[2]+".")});var E=r.depthwiseConv2d(oe,ee,C,R,W,N),A=1,D=r.conv2d(E,U,A,"valid",W);return se?D.as3D(D.shape[1],D.shape[2],D.shape[3]):D}function b(w){return typeof w=="number"?[w,w,w]:w.length===2?[w[0],w[1],1]:w}function v(w){var S=b(w),T=S[0],C=S[1],R=S[2];return T===1&&C===1&&R===1}function g(w,S){return v(w)||v(S)}function m(w,S,T,C){var R=S,N=!1;S.rank===3&&(N=!0,R=S.as4D(1,S.shape[0],S.shape[1],S.shape[2]));var W=a.ENGINE.runKernelFunc(function(j){return j.depthwiseConv2DDerInput(R,T,C)},{dy4D:R});return N?W.as3D(W.shape[1],W.shape[2],W.shape[3]):W}function y(w,S,T,C){var R=w;w.rank===3&&(R=w.as4D(1,w.shape[0],w.shape[1],w.shape[2]));var N=S;return N.rank===3&&(N=S.as4D(1,S.shape[0],S.shape[1],S.shape[2])),a.ENGINE.runKernelFunc(function(W){return W.depthwiseConv2DDerFilter(R,N,C)},{x4D:R,dy4D:N})}function h(w,S,T,C,R,N){R===void 0&&(R="NDHWC"),N===void 0&&(N=[1,1,1]);var W=n.convertToTensor(w,"x","conv3d"),j=n.convertToTensor(S,"filter","conv3d"),ee=W,U=!1;W.rank===4&&(U=!0,ee=W.as5D(1,W.shape[0],W.shape[1],W.shape[2],W.shape[3])),e.assert(ee.rank===5,function(){return"Error in conv3d: input must be rank 5, but got rank "+ee.rank+"."}),e.assert(j.rank===5,function(){return"Error in conv3d: filter must be rank 5, but got rank "+(j.rank+".")}),e.assert(ee.shape[4]===j.shape[3],function(){return"Error in conv3d: depth of input ("+ee.shape[4]+") must match "+("input depth for filter "+j.shape[3]+".")}),e.assert(g(T,N),function(){return"Error in conv3D: Either strides or dilations must be 1. "+("Got strides "+T+" and dilations '"+N+"'")}),e.assert(R==="NDHWC",function(){return"Error in conv3d: got dataFormat of "+R+" but only NDHWC is currently supported."});var oe=t.computeConv3DInfo(ee.shape,j.shape,T,N,C),se=function(V,E){e.assert(v(N),function(){return"Error in gradient of conv3D: dilation rates greater than 1 are "+("not yet supported in gradients. Got dilations '"+N+"'")});var A=E[0],D=E[1];return{x:function(){return _(A.shape,V,D,T,C)},$filter:function(){return p(A,V,D.shape,T,C)}}},ne=a.ENGINE.runKernelFunc(function(V,E){var A=V.conv3d(ee,j,oe);return E([ee,j]),A},{x:ee,$filter:j},se);return U?ne.as4D(ne.shape[1],ne.shape[2],ne.shape[3],ne.shape[4]):ne}function _(w,S,T,C,R){e.assert(w.length===S.rank,function(){return"Length of inShape "+("("+w.length+") and rank of dy ("+S.rank+") must match")});var N=w,W=S,j=!1;S.rank===4&&(j=!0,W=S.as5D(1,S.shape[0],S.shape[1],S.shape[2],S.shape[3]),N=[1,w[0],w[1],w[2],w[3]]);var ee=N[4],U=W.shape[4];e.assert(N.length===5,function(){return"Error in conv3dDerInput: inShape must be length 5, but got length "+(N.length+".")}),e.assert(W.rank===5,function(){return"Error in conv3dDerInput: dy must be rank 5, but got "+("rank "+W.rank)}),e.assert(T.rank===5,function(){return"Error in conv3dDerInput: filter must be rank 5, but got "+("rank "+T.rank)}),e.assert(ee===T.shape[3],function(){return"Error in conv3dDerInput: depth of input ("+ee+") must "+("match input depth for filter "+T.shape[3]+".")}),e.assert(U===T.shape[4],function(){return"Error in conv3dDerInput: depth of output ("+U+") must "+("match output depth for filter "+T.shape[4]+".")});var oe=1,se=t.computeConv3DInfo(N,T.shape,C,oe,R),ne=a.ENGINE.runKernelFunc(function(V){return V.conv3dDerInput(W,T,se)},{dy5D:W});return j?ne.as4D(ne.shape[1],ne.shape[2],ne.shape[3],ne.shape[4]):ne}function p(w,S,T,C,R){var N=w;w.rank===4&&(N=w.as5D(1,w.shape[0],w.shape[1],w.shape[2],w.shape[3]));var W=S;W.rank===4&&(W=S.as5D(1,S.shape[0],S.shape[1],S.shape[2],S.shape[3])),e.assert(N.rank===5,function(){return"Error in conv3dDerFilter: input must be rank 5, but got shape "+(N.shape+".")}),e.assert(W.rank===5,function(){return"Error in conv3dDerFilter: dy must be rank 5, but got shape "+(W.shape+".")}),e.assert(T.length===5,function(){return"Error in conv3dDerFilter: filterShape must be length 5, but got "+(T+".")}),e.assert(N.shape[4]===T[3],function(){return"Error in conv3dDerFilter: depth of input "+N.shape[4]+") must "+("match input depth in filter ("+T[3]+".")}),e.assert(W.shape[4]===T[4],function(){return"Error in conv3dDerFilter: depth of dy ("+W.shape[4]+") must "+("match output depth for filter ("+T[4]+").")});var j=1,ee=t.computeConv3DInfo(N.shape,T,C,j,R);return a.ENGINE.runKernelFunc(function(U){return U.conv3dDerFilter(N,W,ee)},{x5D:N,dy5D:W})}function x(w,S,T,C,R){var N=n.convertToTensor(w,"x","conv3dTranspose"),W=n.convertToTensor(S,"filter","conv3dTranspose");return _(T,N,W,C,R)}r.conv1d=o.op({conv1d_:d}),r.conv2d=o.op({conv2d_:l}),r.conv3d=o.op({conv3d_:h}),r.conv2dDerFilter=o.op({conv2dDerFilter_:f}),r.conv2dDerInput=o.op({conv2dDerInput_:s}),r.depthwiseConv2d=o.op({depthwiseConv2d_:i}),r.depthwiseConv2dDerInput=o.op({depthwiseConv2dDerInput_:m}),r.depthwiseConv2dDerFilter=o.op({depthwiseConv2dDerFilter_:y}),r.separableConv2d=o.op({separableConv2d_:u}),r.conv2dTranspose=o.op({conv2dTranspose_:c}),r.conv3dTranspose=o.op({conv3dTranspose_:x})})(gs)),gs}var An={},Df;function wh(){if(Df)return An;Df=1;/**
 * @license
 * Copyright 2018 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(An,"__esModule",{value:!0});var r=Le(),a=Ot(),n=Ve(),e=Pe(),t=$e();function o(s,f,c,i){var u;c===void 0&&(c=!1),i===void 0&&(i=!1);var b=n.convertToTensor(s,"a","matMul"),v=n.convertToTensor(f,"b","matMul");u=a.makeTypesMatch(b,v),b=u[0],v=u[1];var g=c?b.shape[b.rank-2]:b.shape[b.rank-1],m=i?v.shape[v.rank-1]:v.shape[v.rank-2],y=c?b.shape[b.rank-1]:b.shape[b.rank-2],h=i?v.shape[v.rank-2]:v.shape[v.rank-1],_=b.shape.slice(0,-2),p=v.shape.slice(0,-2),x=e.sizeFromShape(_),w=e.sizeFromShape(p);e.assert(b.rank>=2&&v.rank>=2&&b.rank===v.rank,function(){return"Error in matMul: inputs must have the same rank of at least 2, "+("got ranks "+b.rank+" and "+v.rank+".")}),e.assert(e.arraysEqual(_,p),function(){return"Error in matMul: outer dimensions ("+_+") and ("+(p+") of Tensors with shapes "+b.shape+" and ")+(v.shape+" must match.")}),e.assert(g===m,function(){return"Error in matMul: inner shapes ("+g+") and ("+(m+") of Tensors with shapes "+b.shape+" and ")+(v.shape+" and transposeA="+c)+(" and transposeB="+i+" must match.")});var S=b.shape.slice(0,-2).concat([y,h]),T=c?b.as3D(x,g,y):b.as3D(x,y,g),C=i?v.as3D(w,h,m):v.as3D(w,m,h),R=function(j,ee){var U=ee,oe=U[0],se=U[1];return!c&&!i?{a:function(){return j.matMul(se,!1,!0)},b:function(){return oe.matMul(j,!0,!1)}}:!c&&i?{a:function(){return j.matMul(se,!1,!1)},b:function(){return j.matMul(oe,!0,!1)}}:c&&!i?{a:function(){return se.matMul(j,!1,!0)},b:function(){return oe.matMul(j,!1,!1)}}:{a:function(){return se.matMul(j,!0,!0)},b:function(){return j.matMul(oe,!0,!0)}}},N={transposeA:c,transposeB:i},W=r.ENGINE.runKernelFunc(function(j,ee){var U=j.batchMatMul(T,C,c,i);return ee([T,C]),U},{a:T,b:C},R,"BatchMatMul",N);return W.reshape(S)}function d(s,f){var c=n.convertToTensor(s,"v1","outerProduct"),i=n.convertToTensor(f,"v2","outerProduct");return e.assert(c.rank===1&&i.rank===1,function(){return"Error in outerProduct: inputs must be rank 1, but got ranks "+(c.rank+" and "+i.rank+".")}),c.as2D(-1,1).matMul(i.as2D(1,-1))}function l(s,f){var c=n.convertToTensor(s,"t1","dot"),i=n.convertToTensor(f,"t2","dot");e.assert((c.rank===1||c.rank===2)&&(i.rank===1||i.rank===2),function(){return"Error in dot: inputs must all be rank 1 or 2, but got ranks "+(c.rank+" and "+i.rank+".")});var u=c.rank===1?c.size:c.shape[1],b=i.rank===1?i.size:i.shape[0];return e.assert(u===b,function(){return"Error in dot: inner dimensions of inputs must match, but got "+(u+" and "+b+".")}),c.rank===1&&i.rank===1?c.as2D(1,-1).matMul(i.as2D(-1,1)).asScalar():c.rank===1&&i.rank===2?c.as2D(1,-1).matMul(i.as2D(i.shape[0],i.shape[1])).as1D():c.rank===2&&i.rank===1?c.matMul(i.as2D(-1,1)).as1D():c.matMul(i.as2D(i.shape[0],i.shape[1]))}return An.matMul=t.op({matMul_:o}),An.dot=t.op({dot_:l}),An.outerProduct=t.op({outerProduct_:d}),An}var ys={},kf;function hm(){return kf||(kf=1,(function(r){/**
 * @license
 * Copyright 2018 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(r,"__esModule",{value:!0});var a=Le(),n=Ve(),e=Pe(),t=$e();function o(c){var i=n.convertToTensor(c,"x","reverse");return e.assert(i.rank===1,function(){return"Error in reverse1D: x must be rank 1 but got rank "+i.rank+"."}),r.reverse(i,0)}function d(c,i){var u=n.convertToTensor(c,"x","reverse");return e.assert(u.rank===2,function(){return"Error in reverse2D: x must be rank 2 but got rank "+u.rank+"."}),r.reverse(u,i)}function l(c,i){var u=n.convertToTensor(c,"x","reverse");return e.assert(u.rank===3,function(){return"Error in reverse3D: x must be rank 3 but got rank "+u.rank+"."}),r.reverse(u,i)}function s(c,i){var u=n.convertToTensor(c,"x","reverse");return e.assert(u.rank===4,function(){return"Error in reverse4D: x must be rank 4 but got rank "+u.rank+"."}),r.reverse(u,i)}function f(c,i){var u=n.convertToTensor(c,"x","reverse");if(u.rank===0)return u.clone();var b=e.parseAxisParam(i,u.shape),v=function(m){return{$x:function(){return m.reverse(b)}}},g=a.ENGINE.runKernelFunc(function(m){return m.reverse(u,b)},{$x:u},v);return g.reshapeAs(u)}r.reverse=t.op({reverse_:f}),r.reverse1d=t.op({reverse1d_:o}),r.reverse2d=t.op({reverse2d_:d}),r.reverse3d=t.op({reverse3d_:l}),r.reverse4d=t.op({reverse4d_:s})})(ys)),ys}var Kt={},Af;function vm(){if(Af)return Kt;Af=1;/**
 * @license
 * Copyright 2018 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(Kt,"__esModule",{value:!0});var r=Le(),a=Ve(),n=Pe(),e=gt(),t=qi(),o=$e();function d(_,p,x,w,S,T){var C=a.convertToTensor(_,"x","maxPool"),R=C,N=!1;C.rank===3&&(N=!0,R=C.as4D(1,C.shape[0],C.shape[1],C.shape[2])),n.assert(R.rank===4,function(){return"Error in maxPool: input must be rank 4 but got rank "+R.rank+"."}),n.assert(t.eitherStridesOrDilationsAreOne(x,w),function(){return"Error in maxPool: Either strides or dilations must be 1. "+("Got strides "+x+" and dilations '"+w+"'")}),T!=null&&n.assert(n.isInt(S),function(){return"Error in maxPool: pad must be an integer when using, "+("dimRoundingMode "+T+" but got pad "+S+".")});var W=t.computePool2DInfo(R.shape,p,x,w,S,T);if(W.filterWidth===1&&W.filterHeight===1&&n.arraysEqual(W.inShape,W.outShape))return C.clone();var j=function(oe,se){var ne=se[0],V=se[1];return{x:function(){return i(oe,ne,V,p,x,w,S)}}},ee=[R],U=r.ENGINE.runKernelFunc(function(oe,se){var ne=oe.maxPool(R,W);return se([R,ne]),ne},{x:R},j,"MaxPool",W,ee);return N?U.as3D(U.shape[1],U.shape[2],U.shape[3]):U}function l(_,p,x,w,S){return d(_,p,x,1,w,S)}function s(_,p,x,w,S,T){var C=a.convertToTensor(_,"x","avgPool","float32");n.assert(t.eitherStridesOrDilationsAreOne(x,w),function(){return"Error in avgPool: Either strides or dilations must be 1. "+("Got strides "+x+" and dilations '"+w+"'")});var R=C,N=!1;C.rank===3&&(N=!0,R=C.as4D(1,C.shape[0],C.shape[1],C.shape[2])),n.assert(R.rank===4,function(){return"Error in avgPool: x must be rank 4 but got rank "+R.rank+"."}),T!=null&&n.assert(n.isInt(S),function(){return"Error in avgPool: pad must be an integer when using, "+("dimRoundingMode "+T+" but got pad "+S+".")});var W=t.computePool2DInfo(R.shape,p,x,w,S,T);if(W.filterWidth===1&&W.filterHeight===1&&n.arraysEqual(W.inShape,W.outShape))return C.clone();var j=function(U){return{x:function(){return u(U,R,p,x,w,S)}}},ee=r.ENGINE.runKernelFunc(function(U){return U.avgPool(R,W)},{x:R},j,"AvgPool",W);return ee=ee.cast(C.dtype),N?ee.as3D(ee.shape[1],ee.shape[2],ee.shape[3]):ee}function f(_,p,x,w,S){return s(_,p,x,1,w,S)}function c(_,p,x,w,S,T){S==null&&(S=[1,1]),T==null&&(T=1),w===0&&(w="valid");var C=a.convertToTensor(_,"x","maxPool"),R=C,N=!1;C.rank===3&&(N=!0,R=C.as4D(1,C.shape[0],C.shape[1],C.shape[2])),n.assert(t.eitherStridesOrDilationsAreOne(T,S),function(){return"Error in pool: Either strides or dilations must be 1. "+("Got strides "+T+" and dilations '"+S+"'")});var W=t.computePool2DInfo(R.shape,p,T,S,w),j=[W.dilationHeight,W.dilationWidth],ee;w==="same"?ee=v([W.filterHeight,W.filterWidth],j):ee=[[0,0],[0,0]];var U=j[0]===1&&j[1]===1,oe=b([W.inHeight,W.inWidth],j,ee),se=oe[0],ne=oe[1],V=U?w:"valid",E=U?R:e.spaceToBatchND(R,j,se),A=x==="avg"?function(){return s(E,p,T,1,V)}:function(){return d(E,p,T,1,V)},D=A(),k=U?D:e.batchToSpaceND(D,j,ne);return N?k.as3D(k.shape[1],k.shape[2],k.shape[3]):k}function i(_,p,x,w,S,T,C,R){var N=a.convertToTensor(_,"dy","maxPoolBackprop"),W=a.convertToTensor(p,"input","maxPoolBackprop"),j=a.convertToTensor(x,"output","maxPoolBackprop");n.assert(W.rank===N.rank,function(){return"Rank of input ("+W.rank+") does not match rank of dy "+("("+N.rank+")")}),n.assert(t.eitherStridesOrDilationsAreOne(S,T),function(){return"Error in maxPoolBackProp: Either strides or dilations must be 1. "+("Got strides "+S+" and dilations '"+T+"'")}),n.assert(N.rank===4,function(){return"Error in maxPoolBackprop: dy must be rank 4 but got rank "+(N.rank+".")}),n.assert(W.rank===4,function(){return"Error in maxPoolBackprop: input must be rank 4 but got rank "+(W.rank+".")});var ee=t.computePool2DInfo(W.shape,w,S,T,C,R),U=r.ENGINE.runKernelFunc(function(oe){return oe.maxPoolBackprop(N,W,j,ee)},{$dy:N,$input:W});return U}function u(_,p,x,w,S,T){var C=a.convertToTensor(_,"dy","avgPoolBackprop"),R=a.convertToTensor(p,"input","avgPoolBackprop");n.assert(R.rank===C.rank,function(){return"Rank of input ("+R.rank+") does not match rank of dy ("+C.rank+")"}),n.assert(t.eitherStridesOrDilationsAreOne(w,S),function(){return"Error in avgPoolBackprop: Either strides or dilations must be 1. "+("Got strides "+w+" and dilations '"+S+"'")});var N=R,W=C,j=!1;R.rank===3&&(j=!0,N=R.as4D(1,R.shape[0],R.shape[1],R.shape[2]),W=C.as4D(1,C.shape[0],C.shape[1],C.shape[2])),n.assert(W.rank===4,function(){return"Error in avgPoolBackprop: dy must be rank 4 but got rank "+(W.rank+".")}),n.assert(N.rank===4,function(){return"Error in avgPoolBackprop: input must be rank 4 but got rank "+(N.rank+".")});var ee=t.computePool2DInfo(N.shape,x,w,S,T),U=r.ENGINE.runKernelFunc(function(oe){return oe.avgPoolBackprop(W,N,ee)},{dy4D:W,input4D:N});return j?U.as3D(U.shape[1],U.shape[2],U.shape[3]):U}function b(_,p,x){var w=x.map(function(j){return j[0]}),S=x.map(function(j){return j[1]}),T=_.concat(w,S),C=p.map(function(j,ee){return(j-T[ee]%j)%j}),R=S.map(function(j,ee){return j+C[ee]}),N=p.map(function(j,ee){return[w[ee],R[ee]]}),W=p.map(function(j,ee){return[0,C[ee]]});return[N,W]}function v(_,p){var x=_.map(function(C,R){return C+(C-1)*(p[R]-1)}),w=x.map(function(C){return C-1}),S=w.map(function(C){return Math.floor(C/2)}),T=w.map(function(C,R){return C-S[R]});return w.map(function(C,R){return[S[R],T[R]]})}function g(_,p,x,w,S,T,C){T===void 0&&(T="NDHWC");var R=a.convertToTensor(_,"x","avgPool3d","float32"),N=R,W=!1;R.rank===4&&(W=!0,N=R.as5D(1,R.shape[0],R.shape[1],R.shape[2],R.shape[3])),C==null&&(C=[1,1,1]),n.assert(N.rank===5,function(){return"Error in avgPool3d: x must be rank 5 but got rank "+N.rank+"."}),n.assert(T==="NDHWC",function(){return"Error in avgPool3d: Only NDHWC is currently supported, "+("but got dataFormat of "+T)}),n.assert(t.eitherStridesOrDilationsAreOne(x,C),function(){return"Error in avgPool3d: Either strides or dilations must be 1. "+("Got strides "+x+" and dilations '"+C+"'")}),S!=null&&n.assert(n.isInt(w),function(){return"Error in avgPool3d: pad must be an integer when using, "+("dimRoundingMode "+S+" but got pad "+w+".")});var j=t.computePool3DInfo(N.shape,p,x,C,w,S,T),ee=function(oe){return{x:function(){return m(oe,N,p,x,C,w,S)}}},U=r.ENGINE.runKernelFunc(function(oe){return oe.avgPool3d(N,j)},{x:N},ee);return U=U.cast(N.dtype),W?U.as4D(U.shape[1],U.shape[2],U.shape[3],U.shape[4]):U}function m(_,p,x,w,S,T,C){var R=a.convertToTensor(_,"dy","avgPool3dBackprop"),N=a.convertToTensor(p,"input","avgPool3dBackprop"),W=R,j=N,ee=!1;N.rank===4&&(ee=!0,W=R.as5D(1,R.shape[0],R.shape[1],R.shape[2],R.shape[3]),j=N.as5D(1,N.shape[0],N.shape[1],N.shape[2],N.shape[3])),n.assert(W.rank===5,function(){return"Error in avgPool3dBackprop: dy must be rank 5 but got rank "+(W.rank+".")}),n.assert(j.rank===5,function(){return"Error in avgPool3dBackprop: input must be rank 5 but got rank "+(j.rank+".")}),S==null&&(S=[1,1,1]),n.assert(t.eitherStridesOrDilationsAreOne(w,S),function(){return"Error in avgPool3dBackprop: Either strides or dilations "+("must be 1. Got strides "+w+" and dilations '"+S+"'")}),C!=null&&n.assert(n.isInt(T),function(){return"Error in maxPool3dBackprop: pad must be an integer when "+("using, dimRoundingMode "+C+" but got pad "+T+".")});var U=t.computePool3DInfo(j.shape,x,w,S,T,C),oe=r.ENGINE.runKernelFunc(function(se){return se.avgPool3dBackprop(W,j,U)},{dy5D:W,input5D:j});return ee?oe.as4D(oe.shape[1],oe.shape[2],oe.shape[3],oe.shape[4]):oe}function y(_,p,x,w,S,T,C){T===void 0&&(T="NDHWC");var R=a.convertToTensor(_,"x","maxPool3d"),N=R,W=!1;R.rank===4&&(W=!0,N=R.as5D(1,R.shape[0],R.shape[1],R.shape[2],R.shape[3])),C==null&&(C=[1,1,1]),n.assert(N.rank===5,function(){return"Error in maxPool3d: x must be rank 5 but got rank "+N.rank+"."}),n.assert(T==="NDHWC",function(){return"Error in maxPool3d: Only NDHWC is currently supported, "+("but got dataFormat of "+T)}),n.assert(t.eitherStridesOrDilationsAreOne(x,C),function(){return"Error in maxPool3d: Either strides or dilations must be 1. "+("Got strides "+x+" and dilations '"+C+"'")}),S!=null&&n.assert(n.isInt(w),function(){return"Error in maxPool3d: pad must be an integer when using, "+("dimRoundingMode "+S+" but got pad "+w+".")});var j=t.computePool3DInfo(N.shape,p,x,C,w,S,T),ee=function(oe,se){var ne=se[0],V=se[1];return{x:function(){return h(oe,ne,V,p,x,C,w,S)}}},U=r.ENGINE.runKernelFunc(function(oe,se){var ne=oe.maxPool3d(N,j);return se([N,ne]),ne},{x:N},ee);return W?U.as4D(U.shape[1],U.shape[2],U.shape[3],U.shape[4]):U}function h(_,p,x,w,S,T,C,R){var N=a.convertToTensor(_,"dy","maxPool3dBackprop"),W=a.convertToTensor(p,"input","maxPool3dBackprop"),j=a.convertToTensor(x,"output","maxPool3dBackprop"),ee=N,U=W,oe=j,se=!1;W.rank===4&&(se=!0,ee=N.as5D(1,N.shape[0],N.shape[1],N.shape[2],N.shape[3]),U=W.as5D(1,W.shape[0],W.shape[1],W.shape[2],W.shape[3]),oe=j.as5D(1,j.shape[0],j.shape[1],j.shape[2],j.shape[3])),n.assert(ee.rank===5,function(){return"Error in maxPool3dBackprop: dy must be rank 5 but got rank "+(ee.rank+".")}),n.assert(U.rank===5,function(){return"Error in maxPool3dBackprop: input must be rank 5 but got rank "+(U.rank+".")}),n.assert(oe.rank===5,function(){return"Error in maxPool3dBackprop: output must be rank 5 but got rank "+(oe.rank+".")}),T==null&&(T=[1,1,1]),n.assert(t.eitherStridesOrDilationsAreOne(S,T),function(){return"Error in maxPool3dBackprop: Either strides or dilations "+("must be 1. Got strides "+S+" and dilations '"+T+"'")}),R!=null&&n.assert(n.isInt(C),function(){return"Error in maxPool3dBackprop: pad must be an integer when "+("using, dimRoundingMode "+R+" but got pad "+C+".")});var ne=t.computePool3DInfo(U.shape,w,S,T,C,R),V=r.ENGINE.runKernelFunc(function(E){return E.maxPool3dBackprop(ee,U,oe,ne)},{dy5D:ee,input5D:U});return se?V.as4D(V.shape[1],V.shape[2],V.shape[3],V.shape[4]):V}return Kt.maxPool=o.op({maxPool_:l}),Kt.avgPool=o.op({avgPool_:f}),Kt.pool=o.op({pool_:c}),Kt.maxPool3d=o.op({maxPool3d_:y}),Kt.avgPool3d=o.op({avgPool3d_:g}),Kt}var _s={},Rf;function Js(){return Rf||(Rf=1,(function(r){/**
 * @license
 * Copyright 2018 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(r,"__esModule",{value:!0});var a=Le(),n=Ve(),e=Pe(),t=$e(),o=wa();function d(i,u,b){var v=n.convertToTensor(i,"x","slice1d");return e.assert(v.rank===1,function(){return"slice1d expects a rank-1 tensor, but got a rank-"+v.rank+" tensor"}),r.slice(v,[u],[b])}function l(i,u,b){var v=n.convertToTensor(i,"x","slice2d");return e.assert(v.rank===2,function(){return"slice2d expects a rank-2 tensor, but got a rank-"+v.rank+" tensor"}),r.slice(v,u,b)}function s(i,u,b){var v=n.convertToTensor(i,"x","slice3d");return e.assert(v.rank===3,function(){return"slice3d expects a rank-3 tensor, but got a rank-"+v.rank+" tensor"}),r.slice(v,u,b)}function f(i,u,b){var v=n.convertToTensor(i,"x","slice4d");return e.assert(v.rank===4,function(){return"slice4d expects a rank-4 tensor, but got a rank-"+v.rank+" tensor"}),r.slice(v,u,b)}function c(i,u,b){var v=n.convertToTensor(i,"x","slice");if(v.rank===0)throw new Error("Slicing scalar is not possible");var g;typeof u=="number"?g=[u].concat(new Array(v.rank-1).fill(0)):u.length<v.rank?g=u.concat(new Array(v.rank-u.length).fill(0)):g=u.slice(),g.forEach(function(p){e.assert(p!==-1,function(){return"slice() does not support negative begin indexing."})});var m;b==null?m=new Array(v.rank).fill(-1):typeof b=="number"?m=[b].concat(new Array(v.rank-1).fill(-1)):b.length<v.rank?m=b.concat(new Array(v.rank-b.length).fill(-1)):m=b,m=m.map(function(p,x){return p>=0?p:(e.assert(p===-1,function(){return"Negative size values should be exactly -1 but got "+(p+" for the slice() size at index "+x+".")}),v.shape[x]-g[x])}),o.assertParamsValid(v,g,m);var y=v.shape,h=function(p){for(var x=[],w=0;w<p.rank;w++)x.push([g[w],y[w]-g[w]-m[w]]);return{x:function(){return p.pad(x)}}},_={begin:g,size:m};return a.ENGINE.runKernelFunc(function(p){return p.slice(v,g,m)},{x:v},h,"Slice",_)}r.slice=t.op({slice_:c}),r.slice1d=t.op({slice1d_:d}),r.slice2d=t.op({slice2d_:l}),r.slice3d=t.op({slice3d_:s}),r.slice4d=t.op({slice4d_:f})})(_s)),_s}var Fr={},Nf;function Eh(){if(Nf)return Fr;Nf=1;/**
 * @license
 * Copyright 2018 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(Fr,"__esModule",{value:!0});var r=Le(),a=Ea(),n=Ve(),e=Pe(),t=Ft(),o=$e(),d=ur();function l(_,p,x){p===void 0&&(p=null),x===void 0&&(x=!1);var w=n.convertToTensor(_,"x","logSumExp"),S=e.parseAxisParam(p,w.shape),T=w.max(S,!0),C=w.sub(T),R=C.exp(),N=R.sum(S),W=N.log(),j=T.reshape(W.shape).add(W);if(x){var ee=t.expandShapeToKeepDim(j.shape,S);return j.reshape(ee)}return j}function s(_,p,x){p===void 0&&(p=null),x===void 0&&(x=!1);var w=n.convertToTensor(_,"x","sum");w.dtype==="bool"&&(w=w.toInt());var S=e.parseAxisParam(p,w.shape),T=a.customGrad(function(C){var R=t.getAxesPermutation(S,C.rank),N=S,W=C;R!=null&&(W=C.transpose(R),N=t.getInnerMostAxes(N.length,C.rank));var j=function(ne){var V=C.shape.slice();S.forEach(function(D){V[D]=1});var E=ne.reshape(V),A=E.mul(d.ones(C.shape,"float32"));return A},ee=function(ne){return{x:function(){return j(ne)}}},U={axes:N},oe=r.ENGINE.runKernelFunc(function(ne){return ne.sum(W,N)},{x:W},ee,"Sum",U);if(x){var se=t.expandShapeToKeepDim(oe.shape,S);oe=oe.reshape(se)}return{value:oe,gradFunc:j}});return T(w)}function f(_,p,x){p===void 0&&(p=null),x===void 0&&(x=!1);var w=n.convertToTensor(_,"x","prod");w.dtype==="bool"&&(w=w.toInt());var S=e.parseAxisParam(p,w.shape),T=t.getAxesPermutation(S,w.rank),C=S,R=w;T!=null&&(R=w.transpose(T),C=t.getInnerMostAxes(C.length,w.rank));var N=r.ENGINE.runKernelFunc(function(j){return j.prod(R,C)},{permutedX:R});if(x){var W=t.expandShapeToKeepDim(N.shape,S);N=N.reshape(W)}return N}function c(_,p,x){p===void 0&&(p=null),x===void 0&&(x=!1);var w=n.convertToTensor(_,"x","mean"),S=e.parseAxisParam(p,w.shape),T=t.computeOutAndReduceShapes(w.shape,S),C=T[1],R=e.sizeFromShape(C),N=a.customGrad(function(W){var j=d.scalar(R),ee=j.dtype===W.dtype?W:W.cast(j.dtype),U=ee.div(j),oe=U.sum(p,x),se=function(ne){var V=W.shape.slice();S.forEach(function(D){V[D]=1});var E=ne.reshape(V),A=E.mul(d.ones(W.shape,"float32")).div(R);return A};return{value:oe,gradFunc:se}});return N(w)}function i(_,p,x,w,S){return p.rank<x.rank&&(p=p.reshape(t.expandShapeToKeepDim(p.shape,w))),_.rank<x.rank&&(_=_.reshape(t.expandShapeToKeepDim(_.shape,w))),{x:function(){var T=_.mul(x.equal(p).cast(_.dtype));return S==null?T:T.transpose(S)}}}function u(_,p,x){p===void 0&&(p=null),x===void 0&&(x=!1);var w=n.convertToTensor(_,"x","min"),S=w,T=e.parseAxisParam(p,w.shape),C=T,R=t.getAxesPermutation(C,w.rank);R!=null&&(w=w.transpose(R),C=t.getInnerMostAxes(C.length,w.rank));var N=function(oe,se){return i(oe,se[1],se[0],T,R)},W=[w],j=[!0],ee=r.ENGINE.runKernelFunc(function(oe,se){var ne=oe.min(w,C);return se([S,ne]),ne},{x:w},N,"Min",{axes:C},W,j);if(x){var U=t.expandShapeToKeepDim(ee.shape,T);ee=ee.reshape(U)}return ee}function b(_,p,x){p===void 0&&(p=null),x===void 0&&(x=!1);var w=n.convertToTensor(_,"x","max"),S=w,T=e.parseAxisParam(p,w.shape),C=T,R=t.getAxesPermutation(C,w.rank);R!=null&&(w=w.transpose(R),C=t.getInnerMostAxes(C.length,w.rank));var N=function(oe,se){return i(oe,se[1],se[0],T,R)},W=[w],j=[!0],ee=r.ENGINE.runKernelFunc(function(oe,se){var ne=oe.max(w,C);return se([S,ne]),ne},{x:w},N,"Max",{axes:C},W,j);if(x){var U=t.expandShapeToKeepDim(ee.shape,T);ee=ee.reshape(U)}return ee}function v(_,p){p===void 0&&(p=0);var x=n.convertToTensor(_,"x","argMin");p==null&&(p=0);var w=e.parseAxisParam(p,x.shape),S=t.getAxesPermutation(w,x.rank);S!=null&&(x=x.transpose(S),w=t.getInnerMostAxes(w.length,x.rank));var T=function(C,R){var N=R[0];return{$x:function(){return d.zerosLike(N)}}};return r.ENGINE.runKernelFunc(function(C,R){var N=C.argMin(x,w[0]);return R([x]),N},{$x:x},T)}function g(_,p){p===void 0&&(p=0);var x=n.convertToTensor(_,"x","argMax");p==null&&(p=0);var w=e.parseAxisParam(p,x.shape),S=t.getAxesPermutation(w,x.rank);S!=null&&(x=x.transpose(S),w=t.getInnerMostAxes(w.length,x.rank));var T=function(N,W){var j=W[0];return{x:function(){return d.zerosLike(j)}}},C={axis:w[0]},R=[x];return r.ENGINE.runKernelFunc(function(N,W){var j=N.argMax(x,w[0]);return W([x]),j},{x},T,"ArgMax",C,R)}function m(_,p,x){p===void 0&&(p=null),x===void 0&&(x=!1);var w=n.convertToTensor(_,"x","all","bool"),S=e.parseAxisParam(p,w.shape),T=S,C=t.getAxesPermutation(T,w.rank);C!=null&&(w=w.transpose(C),T=t.getInnerMostAxes(T.length,w.rank));var R=r.ENGINE.runKernelFunc(function(W){return W.all(w,T)},{$x:w});if(x){var N=t.expandShapeToKeepDim(R.shape,S);return R.reshape(N)}return R}function y(_,p,x){p===void 0&&(p=null),x===void 0&&(x=!1);var w=n.convertToTensor(_,"x","any","bool"),S=e.parseAxisParam(p,w.shape),T=S,C=t.getAxesPermutation(T,w.rank);C!=null&&(w=w.transpose(C),T=t.getInnerMostAxes(T.length,w.rank));var R=r.ENGINE.runKernelFunc(function(W){return W.any(w,T)},{$x:w});if(x){var N=t.expandShapeToKeepDim(R.shape,S);return R.reshape(N)}return R}function h(_,p,x){p===void 0&&(p=null),x===void 0&&(x=!1),_=n.convertToTensor(_,"x","moments");var w=e.parseAxisParam(p,_.shape),S=_.mean(w,x),T=S.shape;x||(T=t.expandShapeToKeepDim(S.shape,w));var C=_.toFloat().sub(S.reshape(T)).square(),R=C.mean(w,x);return{mean:S,variance:R}}return Fr.all=o.op({all_:m}),Fr.any=o.op({any_:y}),Fr.argMax=o.op({argMax_:g}),Fr.argMin=o.op({argMin_:v}),Fr.logSumExp=o.op({logSumExp_:l}),Fr.max=o.op({max_:b}),Fr.mean=o.op({mean_:c}),Fr.min=o.op({min_:u}),Fr.moments=o.op({moments_:h}),Fr.sum=o.op({sum_:s}),Fr.prod=o.op({prod_:f}),Fr}var Pt={},Of;function Th(){if(Of)return Pt;Of=1;/**
 * @license
 * Copyright 2018 Google LLC. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(Pt,"__esModule",{value:!0});var r=Le(),a=Ve(),n=It(),e=Or(),t=qn(),o=$e(),d=Ys(),l=ur();function s(v){var g=a.convertToTensor(v,"x","relu");if(g.dtype==="bool")return g.toInt();var m=function(y,h){var _=h[0];return{x:function(){return y.mulStrict(_.step().toFloat())}}};return r.ENGINE.runKernelFunc(function(y,h){var _=y.relu(g);return h([g]),_},{x:g},m,"Relu")}function f(v){var g=a.convertToTensor(v,"x","relu6");if(g.dtype==="bool")return g.toInt();var m=function(y,h){var _=h[0],p=_.lessEqual(6).mul(_.step());return{x:function(){return y.mulStrict(p.toFloat())}}};return r.ENGINE.runKernelFunc(function(y,h){var _=y.relu6(g);return h([g]),_},{x:g},m,"Relu6")}function c(v){var g=a.convertToTensor(v,"x","elu"),m=function(y,h){var _=h[0];return{$x:function(){return r.ENGINE.runKernelFunc(function(p){return p.eluDer(y,_)},{dy:y,y:_})}}};return r.ENGINE.runKernelFunc(function(y,h){var _=y.elu(g);return h([_]),_},{$x:g},m)}function i(v){var g=a.convertToTensor(v,"x","selu"),m=function(y,h){var _=h[0];return{$x:function(){var p=_.greater(l.scalar(0)),x=l.scalar(d.SELU_SCALEALPHA),w=l.scalar(d.SELU_SCALE),S=y.mul(w),T=y.mul(x).mul(_.toFloat().exp());return t.where(p,S,T)}}};return r.ENGINE.runKernelFunc(function(y,h){var _=y.selu(g);return h([g]),_},{$x:g},m)}function u(v,g){g===void 0&&(g=.2);var m=a.convertToTensor(v,"x","leakyRelu");return n.maximum(l.scalar(g).mul(m),m)}function b(v,g){var m=a.convertToTensor(v,"x","prelu"),y=a.convertToTensor(g,"alpha","prelu"),h=function(_,p){var x=p[0],w=p[1],S=x.greater(0);return{x:function(){return t.where(S,_,_.mul(w))},alpha:function(){var T=t.where(S,l.zerosLike(_),_.mul(x)),C=e.getReductionAxes(w.shape,_.shape);return C.length>0&&(T=T.sum(C)),T.reshape(w.shape)}}};return r.ENGINE.runKernelFunc(function(_,p){var x=_.prelu(m,y);return p([m,y]),x},{x:m,alpha:y},h,"Prelu")}return Pt.elu=o.op({elu_:c}),Pt.leakyRelu=o.op({leakyRelu_:u}),Pt.prelu=o.op({prelu_:b}),Pt.relu=o.op({relu_:s}),Pt.relu6=o.op({relu6_:f}),Pt.selu=o.op({selu_:i}),Pt}var Uo={},Ff;function pm(){if(Ff)return Uo;Ff=1;/**
 * @license
 * Copyright 2018 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(Uo,"__esModule",{value:!0});var r=Le(),a=Ve(),n=Pe(),e=Ft(),t=$e();function o(d,l){var s=a.convertToTensor(d,"x","transpose");if(l==null&&(l=s.shape.map(function(i,u){return u}).reverse()),n.assert(s.rank===l.length,function(){return"Error in transpose: rank of input "+s.rank+" "+("must match length of perm "+l+".")}),l.forEach(function(i){n.assert(i>=0&&i<s.rank,function(){return"All entries in 'perm' must be between 0 and "+(s.rank-1)+(" but got "+l)})}),s.rank<=1)return s.clone();var f=function(i){var u=e.getUndoAxesPermutation(l);return{x:function(){return i.transpose(u)}}},c={perm:l};return r.ENGINE.runKernelFunc(function(i){return i.transpose(s,l)},{x:s},f,"Transpose",c)}return Uo.transpose=t.op({transpose_:o}),Uo}var Vo={},Mf;function mm(){if(Mf)return Vo;Mf=1;/**
 * @license
 * Copyright 2018 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(Vo,"__esModule",{value:!0});var r=Le(),a=Ve(),n=Pe(),e=$e();function t(o,d,l,s,f){d===void 0&&(d=5),l===void 0&&(l=1),s===void 0&&(s=1),f===void 0&&(f=.5);var c=a.convertToTensor(o,"x","localResponseNormalization");n.assert(c.rank===4||c.rank===3,function(){return`Error in localResponseNormalization: x must be rank 3 or 4 but got
               rank `+c.rank+"."}),n.assert(n.isInt(d),function(){return"Error in localResponseNormalization: depthRadius must be an "+("integer but got depthRadius "+d+".")});var i=c,u=!1;c.rank===3&&(u=!0,i=c.as4D(1,c.shape[0],c.shape[1],c.shape[2]));var b=function(g,m){var y=m[0],h=m[1];return{x4D:function(){return r.ENGINE.runKernelFunc(function(_){return _.LRNGrad(g,y,h,d,l,s,f)},{})}}},v=r.ENGINE.runKernelFunc(function(g,m){var y=g.localResponseNormalization4D(i,d,l,s,f);return m([i,y]),y},{x4D:i},b);return u?v.as3D(v.shape[1],v.shape[2],v.shape[3]):v}return Vo.localResponseNormalization=e.op({localResponseNormalization_:t}),Vo}var Ho={},If;function Sh(){if(If)return Ho;If=1;/**
 * @license
 * Copyright 2018 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(Ho,"__esModule",{value:!0});var r=Ve(),a=Pe(),n=Ft(),e=$e(),t=ur();function o(l,s,f,c){s===void 0&&(s="euclidean"),f===void 0&&(f=null),c===void 0&&(c=!1),l=r.convertToTensor(l,"x","norm");var i=d(l,s,f),u=i.shape;if(c){var b=a.parseAxisParam(f,l.shape);u=n.expandShapeToKeepDim(i.shape,b)}return i.reshape(u)}function d(l,s,f){if(f===void 0&&(f=null),l.rank===0)return l.abs();if(l.rank!==1&&f===null)return d(l.reshape([-1]),s,f);if(l.rank===1||typeof f=="number"||Array.isArray(f)&&f.length===1){if(s===1)return l.abs().sum(f);if(s===1/0)return l.abs().max(f);if(s===-1/0)return l.abs().min(f);if(s==="euclidean"||s===2)return l.abs().pow(t.scalar(2,"int32")).sum(f).sqrt();throw new Error("Error in norm: invalid ord value: "+s)}if(Array.isArray(f)&&f.length===2){if(s===1)return l.abs().sum(f[0]).max(f[1]-1);if(s===1/0)return l.abs().sum(f[1]).max(f[0]);if(s===-1/0)return l.abs().sum(f[1]).min(f[0]);if(s==="fro"||s==="euclidean")return l.square().sum(f).sqrt();throw new Error("Error in norm: invalid ord value: "+s)}throw new Error("Error in norm: invalid axis: "+f)}return Ho.norm=e.op({norm_:o}),Ho}var ha={},Bf;function gm(){if(Bf)return ha;Bf=1;/**
 * @license
 * Copyright 2018 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(ha,"__esModule",{value:!0});var r=Ve(),a=$e();function n(t,o,d,l){for(var s=r.convertToTensor(o,"data","multiRNNCell"),f=r.convertToTensorArray(d,"c","multiRNNCell"),c=r.convertToTensorArray(l,"h","multiRNNCell"),i=s,u=[],b=0;b<t.length;b++){var v=t[b](i,f[b],c[b]);u.push(v[0]),u.push(v[1]),i=v[1]}for(var g=[],m=[],b=0;b<u.length;b+=2)g.push(u[b]),m.push(u[b+1]);return[g,m]}function e(t,o,d,l,s,f){var c=r.convertToTensor(t,"forgetBias","basicLSTMCell"),i=r.convertToTensor(o,"lstmKernel","basicLSTMCell"),u=r.convertToTensor(d,"lstmBias","basicLSTMCell"),b=r.convertToTensor(l,"data","basicLSTMCell"),v=r.convertToTensor(s,"c","basicLSTMCell"),g=r.convertToTensor(f,"h","basicLSTMCell"),m=b.concat(g,1),y=m.matMul(i),h=y.add(u),_=h.shape[0],p=h.shape[1]/4,x=[_,p],w=h.slice([0,0],x),S=h.slice([0,p],x),T=h.slice([0,p*2],x),C=h.slice([0,p*3],x),R=w.sigmoid().mulStrict(S.tanh()).addStrict(v.mulStrict(c.add(T).sigmoid())),N=R.tanh().mulStrict(C.sigmoid());return[R,N]}return ha.basicLSTMCell=a.op({basicLSTMCell_:e}),ha.multiRNNCell=a.op({multiRNNCell_:n}),ha}var $o={},Lf;function ym(){if(Lf)return $o;Lf=1;/**
 * @license
 * Copyright 2018 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty($o,"__esModule",{value:!0});var r=Ot(),a=Ve(),n=Pe(),e=It(),t=$e(),o=ur();function d(l,s,f,c,i){i===void 0&&(i=!0);var u=a.convertToTensor(l,"v","movingAverage"),b=a.convertToTensor(s,"x","movingAverage"),v=a.convertToTensor(f,"decay","movingAverage");r.assertTypesMatch(u,b),n.assert(n.arraysEqual(u.shape,b.shape),function(){return"Shape mismatch in v and x"});var g=o.scalar(1),m=g.sub(v),y=b.sub(u).mul(m);if(i){n.assert(c!=null,function(){return"When using zeroDebias: true, step is required."});var h=a.convertToTensor(c,"step","movingAverage");y=y.div(g.sub(e.pow(v,h)))}return u.add(y)}return $o.movingAverage=t.op({movingAverage_:d}),$o}var jo={},Wf;function _m(){if(Wf)return jo;Wf=1;/**
 * @license
 * Copyright 2018 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(jo,"__esModule",{value:!0});var r=Le(),a=Ve(),n=$e(),e=Js(),t=wa();function o(d,l,s,f,c,i,u,b,v){if(c===void 0&&(c=0),i===void 0&&(i=0),u===void 0&&(u=0),b===void 0&&(b=0),v===void 0&&(v=0),f==null&&(f=new Array(l.length)),u!==0)throw new Error("ellipsis mask is not yet supported");var g=a.convertToTensor(d,"x","stridedSlice"),m=t.maskToAxes(b),y=g.shape.slice();m.forEach(function(T){l[T]=0,s[T]=1,y.splice(T,0,1)}),g=g.reshape(y);for(var h=0;h<g.rank;h++)l[h]=t.startForAxis(c,l,f,g.shape,h),s[h]=t.stopForAxis(i,s,f,g.shape,h),f[h]=f[h]||1;var _=t.maskToAxes(v);_.forEach(function(T){s[T]=l[T]+1,f[T]=1});var p=t.computeOutShape(l,s,f),x=p.filter(function(T,C){return _.indexOf(C)===-1}),w=f.every(function(T){return T===1});if(w)return e.slice(g,l,p).reshape(x);var S=r.ENGINE.runKernelFunc(function(T){return T.stridedSlice(g,l,s,f)},{$x:g});return S.reshape(x)}return jo.stridedSlice=n.op({stridedSlice_:o}),jo}var Ko={},Gf;function bm(){if(Gf)return Ko;Gf=1;/**
 * @license
 * Copyright 2018 Google LLC. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(Ko,"__esModule",{value:!0});var r=Le(),a=Ve(),n=$e();function e(t,o,d){o===void 0&&(o=1),d===void 0&&(d=!0);var l=a.convertToTensor(t,"x","topk");if(l.rank===0)throw new Error("topk() expects the input to be of rank 1 or higher");var s=l.shape[l.shape.length-1];if(o>s)throw new Error("'k' passed to topk() must be <= the last dimension ("+s+") "+("but got "+o));var f=r.ENGINE.runKernelFunc(function(u){return u.topk(l,o,d)},{$x:l}),c=f[0],i=f[1];return{values:c,indices:i}}return Ko.topk=n.op({topk_:e}),Ko}var Xo={},qf;function xm(){if(qf)return Xo;qf=1;/**
 * @license
 * Copyright 2018 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(Xo,"__esModule",{value:!0});var r=Le(),a=Ve(),n=$e(),e=Gi();function t(o,d,l){var s=a.convertToTensor(o,"indices","scatterND","int32"),f=a.convertToTensor(d,"updates","scatterND");return e.validateInput(f,s,l),r.ENGINE.runKernelFunc(function(c){return c.scatterND(s,f,l)},{indices:s,updates:f},null,"ScatterNd",{shape:l})}return Xo.scatterND=n.op({scatterND_:t}),Xo}var bs={},zf;function Ls(){return zf||(zf=1,(function(r){/**
 * @license
 * Copyright 2018 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(r,"__esModule",{value:!0});var a=Le(),n=xa(),e=$e(),t=Pe(),o=ur();function d(c){t.assert(c.dtype==="complex64",function(){return"The dtype for tf.spectral.fft() must be complex64 "+("but got "+c.dtype+".")});var i=c.shape[c.shape.length-1],u=c.size/i,b=c.as2D(u,i),v=a.ENGINE.runKernelFunc(function(g){return g.fft(b)},{input:c});return v.reshape(c.shape)}function l(c){t.assert(c.dtype==="complex64",function(){return"The dtype for tf.spectral.ifft() must be complex64 "+("but got "+c.dtype+".")});var i=c.shape[c.shape.length-1],u=c.size/i,b=c.as2D(u,i),v=a.ENGINE.runKernelFunc(function(g){return g.ifft(b)},{input:c});return v.reshape(c.shape)}function s(c,i){t.assert(c.dtype==="float32",function(){return"The dtype for rfft() must be real value but got "+c.dtype});var u=c.shape[c.shape.length-1],b=c.size/u,v;if(i!=null&&i<u){var g=c.shape.map(function(N){return 0}),m=c.shape.map(function(N){return N});m[c.shape.length-1]=i,v=c.slice(g,m),u=i}else if(i!=null&&i>u){var y=c.shape.map(function(N){return N});y[c.shape.length-1]=i-u,v=c.concat(o.zeros(y),c.shape.length-1),u=i}else v=c;var h=v.zerosLike(),_=n.complex(v,h).as2D(b,u),p=r.fft(_),x=Math.floor(u/2)+1,w=n.real(p),S=n.imag(p),T=w.split([x,u-x],w.shape.length-1),C=S.split([x,u-x],S.shape.length-1),R=v.shape.slice();return R[v.shape.length-1]=x,n.complex(T[0],C[0]).reshape(R)}function f(c){var i=c.shape[c.shape.length-1],u=c.size/i;if(i<=2){var b=c.as2D(u,i),v=r.ifft(b);return n.real(v)}else{var g=[u,2*(i-1)],m=n.real(c).as2D(u,i),y=n.imag(c).as2D(u,i),h=m.slice([0,1],[u,i-2]).reverse(1),_=y.slice([0,1],[u,i-2]).reverse(1).mul(o.scalar(-1)),p=m.concat(h,1),x=y.concat(_,1),b=n.complex(p,x).as2D(g[0],g[1]),v=r.ifft(b);return n.real(v)}}r.fft=e.op({fft_:d}),r.ifft=e.op({ifft_:l}),r.rfft=e.op({rfft_:s}),r.irfft=e.op({irfft_:f})})(bs)),bs}var Yo={},Qo={},Uf;function wm(){if(Uf)return Qo;Uf=1,Object.defineProperty(Qo,"__esModule",{value:!0});function r(a,n,e,t){if(a.dtype!=="int32")throw new Error("tf.sparseToDense() expects the indices to be int32 type,"+(" but the dtype was "+a.dtype+"."));if(a.rank>2)throw new Error("sparseIndices should be a scalar, vector, or matrix,"+(" but got shape "+a.shape+"."));var o=a.rank>0?a.shape[0]:1,d=a.rank>1?a.shape[1]:1;if(e.length!==d)throw new Error("outputShape has incorrect number of elements:,"+(" "+e.length+", should be: "+d+"."));var l=n.size;if(!(n.rank===0||n.rank===1&&l===o))throw new Error("sparseValues has incorrect shape "+(n.shape+", should be [] or ["+o+"]"));if(n.dtype!==t.dtype)throw new Error("sparseValues.dtype must match defaultValues.dtype")}return Qo.validateInput=r,Qo}var Vf;function Em(){if(Vf)return Yo;Vf=1;/**
 * @license
 * Copyright 2018 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(Yo,"__esModule",{value:!0});var r=Le(),a=wm(),n=Ve(),e=$e();function t(o,d,l,s){s===void 0&&(s=0);var f=n.convertToTensor(o,"sparseIndices","sparseToDense","int32"),c=n.convertToTensor(d,"sparseValues","sparseToDense"),i=n.convertToTensor(s,"defaultValue","sparseToDense",c.dtype);return a.validateInput(f,c,l,i),r.ENGINE.runKernelFunc(function(u){return u.sparseToDense(f,c,l,i)},{$sparseIndices:f,$sparseValues:c,$defaultValue:i})}return Yo.sparseToDense=e.op({sparseToDense_:t}),Yo}var Jo={},Hf;function Tm(){if(Hf)return Jo;Hf=1,Object.defineProperty(Jo,"__esModule",{value:!0});/**
 * @license
 * Copyright 2018 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */var r=Le(),a=Ve(),n=$e();function e(t,o){var d=a.convertToTensor(o,"indices","gatherND","int32"),l=a.convertToTensor(t,"x","gatherND");return r.ENGINE.runKernelFunc(function(s){return s.gatherND(l,d)},{x:l,indices:d},null,"GatherNd")}return Jo.gatherND=n.op({gatherND_:e}),Jo}var Zo={},$f;function Sm(){if($f)return Zo;$f=1;/**
 * @license
 * Copyright 2019 Google LLC. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(Zo,"__esModule",{value:!0});var r=Le(),a=Ve(),n=$e();function e(t){var o=a.convertToTensor(t,"x","diag").flatten(),d=t.shape.concat(t.shape);return r.ENGINE.runKernelFunc(function(l){return l.diag(o)},{$x:o}).reshape(d)}return Zo.diag=n.op({diag_:e}),Zo}var ei={},ri={},jf;function Cm(){if(jf)return ri;jf=1;/**
 * @license
 * Copyright 2019 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(ri,"__esModule",{value:!0});var r=Pe();function a(n,e){if(e==null)return n.shape.slice();if(r.arraysEqual(n.shape,e))return e;if(n.shape.length===e.length){for(var t=[],o=0;o<n.shape.length;o++)e[o]==null&&n.shape[o]!=null?t.push(n.shape[o]):t.push(e[o]);return t}return e}return ri.getNoiseShape=a,ri}var Kf;function Pm(){if(Kf)return ei;Kf=1;/**
 * @license
 * Copyright 2018 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(ei,"__esModule",{value:!0});var r=qr(),a=Ve(),n=Pe(),e=gt(),t=Cm(),o=$e();function d(l,s,f,c){var i=a.convertToTensor(l,"x","dropout");if(n.assert(i.dtype==="float32",function(){return"x has to be a floating point tensor since it's going to be "+("scaled, but got a "+i.dtype+" tensor instead.")}),n.assert(s>=0&&s<1,function(){return"rate must be a float in the range [0, 1), but got "+s+"."}),s===0)return l instanceof r.Tensor?i.clone():i;var u=t.getNoiseShape(i,f),b=1-s,v=e.randomUniform(u,0,1,"float32",c).add(b).floor().div(b);return i.mul(v)}return ei.dropout=o.op({dropout_:d}),ei}var xs={},Xf;function Yf(){return Xf||(Xf=1,(function(r){/**
 * @license
 * Copyright 2019 Google LLC. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(r,"__esModule",{value:!0});var a=$e(),n=It(),e=Wi(),t=Js(),o=Ls(),d=ur();function l(b){return u(b,.5,.5)}function s(b){return u(b,.54,.46)}function f(b,v,g,m,y){m===void 0&&(m=!1),y===void 0&&(y=0);for(var h=0,_=[];h+v<=b.size;)_.push(t.slice(b,h,v)),h+=g;if(m)for(;h<b.size;){var p=h+v-b.size,x=e.concat([t.slice(b,h,v-p),d.fill([p],y)]);_.push(x),h+=g}return _.length===0?d.tensor2d([],[0,v]):e.concat(_).as2D(_.length,v)}function c(b,v,g,m,y){y===void 0&&(y=r.hannWindow),m==null&&(m=i(v));for(var h=r.frame(b,v,g),_=n.mul(h,y(v)),p=[],x=0;x<h.shape[0];x++)p.push(o.rfft(_.slice([x,0],[1,v]),m));return e.concat(p)}function i(b){return Math.floor(Math.pow(2,Math.ceil(Math.log(b)/Math.log(2))))}function u(b,v,g){for(var m=1-b%2,y=new Float32Array(b),h=0;h<b;++h){var _=2*Math.PI*h/(b+m-1);y[h]=v-g*Math.cos(_)}return d.tensor1d(y,"float32")}r.hannWindow=a.op({hannWindow_:l}),r.hammingWindow=a.op({hammingWindow_:s}),r.frame=a.op({frame_:f}),r.stft=a.op({stft_:c})})(xs)),xs}var Xt={},Qf;function Dm(){if(Qf)return Xt;Qf=1;/**
 * @license
 * Copyright 2019 Google LLC. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */var r=Xt&&Xt.__awaiter||function(d,l,s,f){return new(s||(s=Promise))(function(c,i){function u(g){try{v(f.next(g))}catch(m){i(m)}}function b(g){try{v(f.throw(g))}catch(m){i(m)}}function v(g){g.done?c(g.value):new s(function(m){m(g.value)}).then(u,b)}v((f=f.apply(d,l||[])).next())})},a=Xt&&Xt.__generator||function(d,l){var s={label:0,sent:function(){if(i[0]&1)throw i[1];return i[1]},trys:[],ops:[]},f,c,i,u;return u={next:b(0),throw:b(1),return:b(2)},typeof Symbol=="function"&&(u[Symbol.iterator]=function(){return this}),u;function b(g){return function(m){return v([g,m])}}function v(g){if(f)throw new TypeError("Generator is already executing.");for(;s;)try{if(f=1,c&&(i=g[0]&2?c.return:g[0]?c.throw||((i=c.return)&&i.call(c),0):c.next)&&!(i=i.call(c,g[1])).done)return i;switch(c=0,i&&(g=[g[0]&2,i.value]),g[0]){case 0:case 1:i=g;break;case 4:return s.label++,{value:g[1],done:!1};case 5:s.label++,c=g[1],g=[0];continue;case 7:g=s.ops.pop(),s.trys.pop();continue;default:if(i=s.trys,!(i=i.length>0&&i[i.length-1])&&(g[0]===6||g[0]===2)){s=0;continue}if(g[0]===3&&(!i||g[1]>i[0]&&g[1]<i[3])){s.label=g[1];break}if(g[0]===6&&s.label<i[1]){s.label=i[1],i=g;break}if(i&&s.label<i[2]){s.label=i[2],s.ops.push(g);break}i[2]&&s.ops.pop(),s.trys.pop();continue}g=l.call(d,s)}catch(m){g=[6,m],c=0}finally{f=i=0}if(g[0]&5)throw g[1];return{value:g[0]?g[1]:void 0,done:!0}}};Object.defineProperty(Xt,"__esModule",{value:!0});var n=Ve(),e=Pe(),t=ur();function o(d,l,s){return s===void 0&&(s=1),r(this,void 0,void 0,function(){var f,c,i,u,b,v,g,m,y,h,_,p,x,w,w;return a(this,function(S){switch(S.label){case 0:return f=n.convertToTensor(d,"predictions","inTopK"),c=n.convertToTensor(l,"targets","inTopK"),e.assert(f.rank>1,function(){return"inTopK() expects the predictions to be of rank 2 or higher, "+("but got "+f.rank)}),e.assert(f.rank-1===c.rank,function(){return"predictions rank should be 1 larger than targets rank, but got predictions rank "+(f.rank+" and targets rank "+c.rank)}),e.assertShapesMatch(f.shape.slice(0,f.shape.length-1),c.shape,"predictions's shape should be align with the targets' shape, except the last dimension."),i=f.shape[f.shape.length-1],e.assert(s>0&&s<=i,function(){return"'k' passed to inTopK() must be > 0 && <= the predictions last "+("dimension ("+i+"), but got "+s)}),[4,f.data()];case 1:return u=S.sent(),[4,c.data()];case 2:for(b=S.sent(),v=[u.length/i,i],g=v[0],m=v[1],y=e.getTypedArrayFromDType("bool",g),h=0;h<g;h++){for(_=h*m,p=u.subarray(_,_+m),x=[],w=0;w<p.length;w++)x.push({value:p[w],index:w});for(x.sort(function(T,C){return C.value-T.value}),y[h]=0,w=0;w<s;w++)if(x[w].index===b[h]){y[h]=1;break}}return d!==f&&f.dispose(),l!==c&&c.dispose(),[2,t.tensor(y,c.shape,"bool")]}})})}return Xt.inTopKAsync=o,Xt}var ws={},Jf;function Ch(){return Jf||(Jf=1,(function(r){/**
 * @license
 * Copyright 2018 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(r,"__esModule",{value:!0});var a=Ea(),n=Ve(),e=Pe(),t=Ft(),o=It(),d=$e(),l=ur(),s;(function(p){p[p.NONE=0]="NONE",p[p.MEAN=1]="MEAN",p[p.SUM=2]="SUM",p[p.SUM_BY_NONZERO_WEIGHTS=3]="SUM_BY_NONZERO_WEIGHTS"})(s=r.Reduction||(r.Reduction={}));function f(p,x,w){w===void 0&&(w=s.SUM_BY_NONZERO_WEIGHTS);var S=n.convertToTensor(p,"losses","computeWeightedLoss"),T=null;x!=null&&(T=n.convertToTensor(x,"weights","computeWeightedLoss"));var C=T==null?S:S.mul(T);if(w===s.NONE)return C;if(w===s.SUM)return C.sum();if(w===s.MEAN){if(T==null)return C.mean();var R=S.size/T.size,N=C.sum().div(T.sum());return R>1?N.div(l.scalar(R)):N}if(w===s.SUM_BY_NONZERO_WEIGHTS){if(T==null)return C.sum().div(l.scalar(S.size));var W=T.mul(l.ones(S.shape)),j=W.notEqual(l.scalar(0)).sum().toFloat();return C.sum().div(j)}throw Error("Unknown reduction: "+w)}function c(p,x,w,S){S===void 0&&(S=s.SUM_BY_NONZERO_WEIGHTS);var T=n.convertToTensor(p,"labels","absoluteDifference"),C=n.convertToTensor(x,"predictions","absoluteDifference"),R=null;w!=null&&(R=n.convertToTensor(w,"weights","absoluteDifference")),e.assertShapesMatch(T.shape,C.shape,"Error in absoluteDifference: ");var N=T.sub(C).abs();return r.computeWeightedLoss(N,R,S)}function i(p,x,w,S){S===void 0&&(S=s.SUM_BY_NONZERO_WEIGHTS);var T=n.convertToTensor(p,"labels","meanSquaredError"),C=n.convertToTensor(x,"predictions","meanSquaredError"),R=null;w!=null&&(R=n.convertToTensor(w,"weights","meanSquaredError")),e.assertShapesMatch(T.shape,C.shape,"Error in meanSquaredError: ");var N=T.squaredDifference(C);return r.computeWeightedLoss(N,R,S)}function u(p,x,w,S,T){T===void 0&&(T=s.SUM_BY_NONZERO_WEIGHTS);var C=n.convertToTensor(p,"labels","cosineDistance"),R=n.convertToTensor(x,"predictions","cosineDistance"),N=null;S!=null&&(N=n.convertToTensor(S,"weights","cosineDistance")),e.assertShapesMatch(C.shape,R.shape,"Error in cosineDistance: ");var W=l.scalar(1),j=W.sub(C.mul(R).sum(w,!0));return r.computeWeightedLoss(j,N,T)}function b(p,x,w,S){S===void 0&&(S=s.SUM_BY_NONZERO_WEIGHTS);var T=n.convertToTensor(p,"labels","hingeLoss"),C=n.convertToTensor(x,"predictions","hingeLoss"),R=null;w!=null&&(R=n.convertToTensor(w,"weights","hingeLoss")),e.assertShapesMatch(T.shape,C.shape,"Error in hingeLoss: ");var N=l.scalar(1);T=l.scalar(2).mul(T).sub(N);var W=N.sub(T.mul(C)).relu();return r.computeWeightedLoss(W,R,S)}function v(p,x,w,S,T){S===void 0&&(S=1e-7),T===void 0&&(T=s.SUM_BY_NONZERO_WEIGHTS);var C=n.convertToTensor(p,"labels","logLoss"),R=n.convertToTensor(x,"predictions","logLoss"),N=null;w!=null&&(N=n.convertToTensor(w,"weights","logLoss")),e.assertShapesMatch(C.shape,R.shape,"Error in logLoss: ");var W=l.scalar(1),j=l.scalar(S),ee=C.mul(R.add(j).log()).neg().sub(W.sub(C).mul(W.sub(R).add(j).log()));return r.computeWeightedLoss(ee,N,T)}function g(p,x){var w=n.convertToTensor(p,"labels","sigmoidCrossEntropyWithLogits"),S=n.convertToTensor(x,"logits","sigmoidCrossEntropyWithLogits");e.assertShapesMatch(w.shape,S.shape,"Error in sigmoidCrossEntropyWithLogits: ");var T=S.relu(),C=S.mul(w),R=S.abs().neg().exp().log1p();return T.sub(C).add(R)}function m(p,x,w,S,T){S===void 0&&(S=0),T===void 0&&(T=s.SUM_BY_NONZERO_WEIGHTS);var C=n.convertToTensor(p,"multiClassLabels","sigmoidCrossEntropy"),R=n.convertToTensor(x,"logits","sigmoidCrossEntropy"),N=null;if(w!=null&&(N=n.convertToTensor(w,"weights","sigmoidCrossEntropy")),e.assertShapesMatch(C.shape,R.shape,"Error in sigmoidCrossEntropy: "),S>0){var W=l.scalar(S),j=l.scalar(1),ee=l.scalar(.5);C=C.mul(j.sub(W)).add(ee.mul(W))}var U=g(C,R);return r.computeWeightedLoss(U,N,T)}function y(p,x,w,S,T){S===void 0&&(S=1),T===void 0&&(T=s.SUM_BY_NONZERO_WEIGHTS);var C=n.convertToTensor(p,"labels","huberLoss"),R=n.convertToTensor(x,"predictions","huberLoss"),N=null;w!=null&&(N=n.convertToTensor(w,"weights","huberLoss")),e.assertShapesMatch(C.shape,R.shape,"Error in huberLoss: ");var W=l.scalar(S),j=R.sub(C).abs(),ee=o.minimum(j,W),U=j.sub(ee),oe=l.scalar(.5).mul(ee.square()).add(W.mul(U));return r.computeWeightedLoss(oe,N,T)}function h(p,x,w){if(w===void 0&&(w=-1),w===-1&&(w=x.rank-1),w!==x.rank-1)throw Error("Softmax cross entropy along a non-last dimension is not yet "+("supported. Labels / logits was rank "+x.rank+" ")+("and dim was "+w));var S=a.customGrad(function(T,C,R){var N=!0,W=C.logSumExp([w],N),j=C.toFloat().sub(W);R([T,j]);var ee=j.mul(T).neg(),U=ee.sum([w]),oe=function(se,ne){var V=ne[0],E=ne[1],A=t.expandShapeToKeepDim(se.shape,[w]);return[se.reshape(A).mul(V.toFloat().sub(E.exp())),se.reshape(A).mul(E.exp().sub(V.toFloat()))]};return{value:U,gradFunc:oe}});return S(p,x)}function _(p,x,w,S,T){S===void 0&&(S=0),T===void 0&&(T=s.SUM_BY_NONZERO_WEIGHTS);var C=n.convertToTensor(p,"onehotLabels","softmaxCrossEntropy"),R=n.convertToTensor(x,"logits","softmaxCrossEntropy"),N=null;if(w!=null&&(N=n.convertToTensor(w,"weights","softmaxCrossEntropy")),e.assertShapesMatch(C.shape,R.shape,"Error in softmaxCrossEntropy: "),S>0){var W=l.scalar(S),j=l.scalar(1),ee=l.scalar(C.shape[1]);C=C.mul(j.sub(W)).add(W.div(ee))}var U=h(C,R);return r.computeWeightedLoss(U,N,T)}r.absoluteDifference=d.op({absoluteDifference_:c}),r.computeWeightedLoss=d.op({computeWeightedLoss_:f}),r.cosineDistance=d.op({cosineDistance_:u}),r.hingeLoss=d.op({hingeLoss_:b}),r.huberLoss=d.op({huberLoss_:y}),r.logLoss=d.op({logLoss_:v}),r.meanSquaredError=d.op({meanSquaredError_:i}),r.sigmoidCrossEntropy=d.op({sigmoidCrossEntropy_:m}),r.softmaxCrossEntropy=d.op({softmaxCrossEntropy_:_})})(ws)),ws}var Rn={},Zf;function km(){if(Zf)return Rn;Zf=1;/**
 * @license
 * Copyright 2018 Google LLC. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(Rn,"__esModule",{value:!0});var r=Le(),a=Ur(),n=Ve(),e=Pe(),t=gt(),o=It(),d=Wi(),l=qn(),s=Sh(),f=$e(),c=Eh(),i=ur();function u(m,y,h){if(y%1!==0)throw new Error("bandPart(): numLower must be an integer, got "+y+".");if(h%1!==0)throw new Error("bandPart(): numUpper must be an integer, got "+h+".");var _=n.convertToTensor(m,"a","bandPart");if(_.rank<2)throw new Error("bandPart(): Rank must be at least 2, got "+_.rank+".");var p=_.shape,x=_.shape.slice(-2),w=x[0],S=x[1];if(!(y<=w))throw new Error("bandPart(): numLower ("+y+")"+(" must not be greater than the number of rows ("+w+")."));if(!(h<=S))throw new Error("bandPart(): numUpper ("+h+")"+(" must not be greater than the number of columns ("+S+")."));y<0&&(y=w),h<0&&(h=S);var T=i.range(0,w,1,"int32").reshape([-1,1]),C=i.range(0,S,1,"int32"),R=o.sub(T,C),N=l.logicalAnd(R.lessEqual(i.scalar(+y,"int32")),R.greaterEqual(i.scalar(-h,"int32"))),W=i.zeros([w,S],_.dtype);return t.stack(t.unstack(_.reshape([-1,w,S])).map(function(j){return l.where(N,j,W)})).reshape(p)}function b(m){var y;if(Array.isArray(m)){y=!1,e.assert(m!=null&&m.length>0,function(){return"Gram-Schmidt process: input must not be null, undefined, or empty"});for(var h=m[0].shape[0],_=function(T){e.assert(m[T].shape[0]===h,function(){return"Gram-Schmidt: Non-unique lengths found in the input vectors: "+("("+m[T].shape[0]+" vs. "+h+")")})},p=1;p<m.length;++p)_(p)}else y=!0,m=d.split(m,m.shape[0],0).map(function(T){return t.squeeze(T,[0])});e.assert(m.length<=m[0].shape[0],function(){return"Gram-Schmidt: Number of vectors ("+m.length+") exceeds "+("number of dimensions ("+m[0].shape[0]+").")});for(var x=[],w=m,S=function(T){x.push(r.ENGINE.tidy(function(){var C=w[T];if(T>0)for(var R=0;R<T;++R){var N=c.sum(x[R].mulStrict(C)).mul(x[R]);C=C.sub(N)}return C.div(s.norm(C,"euclidean"))}))},p=0;p<m.length;++p)S(p);return y?t.stack(x,0):x}function v(m,y){if(y===void 0&&(y=!1),m.rank<2)throw new Error("qr() requires input tensor to have a rank >= 2, but got rank "+m.rank);if(m.rank===2)return g(m,y);var h=m.shape.slice(0,m.shape.length-2).reduce(function(T,C){return T*C}),_=t.unstack(m.reshape([h,m.shape[m.shape.length-2],m.shape[m.shape.length-1]]),0),p=[],x=[];_.forEach(function(T){var C=g(T,y),R=C[0],N=C[1];p.push(R),x.push(N)});var w=t.stack(p,0).reshape(m.shape),S=t.stack(x,0).reshape(m.shape);return[w,S]}function g(m,y){return y===void 0&&(y=!1),r.ENGINE.tidy(function(){if(m.shape.length!==2)throw new Error("qr2d() requires a 2D Tensor, but got a "+m.shape.length+"D Tensor.");for(var h=m.shape[0],_=m.shape[1],p=t.eye(h),x=m.clone(),w=i.tensor2d([[1]],[1,1]),S=w.clone(),T=h>=_?_:h,C=function(N){var W,j=x,ee=S,U=p;W=r.ENGINE.tidy(function(){var oe=x.slice([N,N],[h-N,1]),se=oe.norm(),ne=x.slice([N,N],[1,1]),V=i.tensor2d([[-1]]).where(ne.greater(0),i.tensor2d([[1]])),E=ne.sub(V.mul(se)),A=oe.div(E);A.shape[0]===1?S=w.clone():S=w.concat(A.slice([1,0],[A.shape[0]-1,A.shape[1]]),0);var D=V.matMul(E).div(se).neg(),k=x.slice([N,0],[h-N,_]),B=D.mul(S);if(N===0)x=k.sub(B.matMul(S.transpose().matMul(k)));else{var I=k.sub(B.matMul(S.transpose().matMul(k)));x=x.slice([0,0],[N,_]).concat(I,0)}var O=p.slice([0,N],[h,p.shape[1]-N]);if(N===0)p=O.sub(O.matMul(S).matMul(B.transpose()));else{var M=O.sub(O.matMul(S).matMul(B.transpose()));p=p.slice([0,0],[h,N]).concat(M,1)}return[S,x,p]}),S=W[0],x=W[1],p=W[2],a.dispose([j,ee,U])},R=0;R<T;++R)C(R);return!y&&h>_&&(p=p.slice([0,0],[h,_]),x=x.slice([0,0],[_,_])),[p,x]})}return Rn.bandPart=f.op({bandPart_:u}),Rn.gramSchmidt=f.op({gramSchmidt_:b}),Rn.qr=f.op({qr_:v}),Rn}var Mr={},ed;function Am(){if(ed)return Mr;ed=1;/**
 * @license
 * Copyright 2018 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */var r=Mr&&Mr.__awaiter||function(g,m,y,h){return new(y||(y=Promise))(function(_,p){function x(T){try{S(h.next(T))}catch(C){p(C)}}function w(T){try{S(h.throw(T))}catch(C){p(C)}}function S(T){T.done?_(T.value):new y(function(C){C(T.value)}).then(x,w)}S((h=h.apply(g,m||[])).next())})},a=Mr&&Mr.__generator||function(g,m){var y={label:0,sent:function(){if(p[0]&1)throw p[1];return p[1]},trys:[],ops:[]},h,_,p,x;return x={next:w(0),throw:w(1),return:w(2)},typeof Symbol=="function"&&(x[Symbol.iterator]=function(){return this}),x;function w(T){return function(C){return S([T,C])}}function S(T){if(h)throw new TypeError("Generator is already executing.");for(;y;)try{if(h=1,_&&(p=T[0]&2?_.return:T[0]?_.throw||((p=_.return)&&p.call(_),0):_.next)&&!(p=p.call(_,T[1])).done)return p;switch(_=0,p&&(T=[T[0]&2,p.value]),T[0]){case 0:case 1:p=T;break;case 4:return y.label++,{value:T[1],done:!1};case 5:y.label++,_=T[1],T=[0];continue;case 7:T=y.ops.pop(),y.trys.pop();continue;default:if(p=y.trys,!(p=p.length>0&&p[p.length-1])&&(T[0]===6||T[0]===2)){y=0;continue}if(T[0]===3&&(!p||T[1]>p[0]&&T[1]<p[3])){y.label=T[1];break}if(T[0]===6&&y.label<p[1]){y.label=p[1],p=T;break}if(p&&y.label<p[2]){y.label=p[2],y.ops.push(T);break}p[2]&&y.ops.pop(),y.trys.pop();continue}T=m.call(g,y)}catch(C){T=[6,C],_=0}finally{h=p=0}if(T[0]&5)throw T[1];return{value:T[0]?T[1]:void 0,done:!0}}};Object.defineProperty(Mr,"__esModule",{value:!0});var n=Ta(),e=Le(),t=Ve(),o=Pe(),d=$e();function l(g,m,y){y===void 0&&(y=!1);var h=t.convertToTensor(g,"images","resizeBilinear");o.assert(h.rank===3||h.rank===4,function(){return"Error in resizeBilinear: x must be rank 3 or 4, but got "+("rank "+h.rank+".")}),o.assert(m.length===2,function(){return"Error in resizeBilinear: new shape must 2D, but got shape "+(m+".")});var _=h,p=!1;h.rank===3&&(p=!0,_=h.as4D(1,h.shape[0],h.shape[1],h.shape[2]));var x=m[0],w=m[1],S=function(R,N){return N([_]),R.resizeBilinear(_,x,w,y)},T=function(R,N){return{x:function(){return e.ENGINE.runKernelFunc(function(W){return W.resizeBilinearBackprop(R,N[0],y)},{})}}},C=e.ENGINE.runKernelFunc(S,{x:_},T,"ResizeBilinear",{alignCorners:y,newHeight:x,newWidth:w});return p?C.as3D(C.shape[1],C.shape[2],C.shape[3]):C}function s(g,m,y){y===void 0&&(y=!1);var h=t.convertToTensor(g,"images","resizeNearestNeighbor");o.assert(h.rank===3||h.rank===4,function(){return"Error in resizeNearestNeighbor: x must be rank 3 or 4, but got "+("rank "+h.rank+".")}),o.assert(m.length===2,function(){return"Error in resizeNearestNeighbor: new shape must 2D, but got shape "+(m+".")}),o.assert(h.dtype==="float32"||h.dtype==="int32",function(){return"`images` must have `int32` or `float32` as dtype"});var _=h,p=!1;h.rank===3&&(p=!0,_=h.as4D(1,h.shape[0],h.shape[1],h.shape[2]));var x=m[0],w=m[1],S=function(R,N){return N([_]),R.resizeNearestNeighbor(_,x,w,y)},T=function(R,N){return{batchImages:function(){return e.ENGINE.runKernelFunc(function(W){return W.resizeNearestNeighborBackprop(R,N[0],y)},{})}}},C=e.ENGINE.runKernelFunc(S,{batchImages:_},T);return p?C.as3D(C.shape[1],C.shape[2],C.shape[3]):C}function f(g,m,y,h,_){h===void 0&&(h=.5),_===void 0&&(_=Number.NEGATIVE_INFINITY);var p=t.convertToTensor(g,"boxes","nonMaxSuppression"),x=t.convertToTensor(m,"scores","nonMaxSuppression"),w=b(p,x,y,h,_);y=w.maxOutputSize,h=w.iouThreshold,_=w.scoreThreshold;var S={maxOutputSize:y,iouThreshold:h,scoreThreshold:_};return e.ENGINE.runKernelFunc(function(T){return T.nonMaxSuppression(p,x,y,h,_)},{boxes:p,scores:x},null,"NonMaxSuppressionV3",S)}function c(g,m,y,h,_){return h===void 0&&(h=.5),_===void 0&&(_=Number.NEGATIVE_INFINITY),r(this,void 0,void 0,function(){var p,x,w,S,T,C,R;return a(this,function(N){switch(N.label){case 0:return p=t.convertToTensor(g,"boxes","nonMaxSuppressionAsync"),x=t.convertToTensor(m,"scores","nonMaxSuppressionAsync"),w=b(p,x,y,h,_),y=w.maxOutputSize,h=w.iouThreshold,_=w.scoreThreshold,[4,Promise.all([p.data(),x.data()])];case 1:return S=N.sent(),T=S[0],C=S[1],R=n.nonMaxSuppressionV3(T,C,y,h,_),p!==g&&p.dispose(),x!==m&&x.dispose(),[2,R]}})})}function i(g,m,y,h,_,p){h===void 0&&(h=.5),_===void 0&&(_=Number.NEGATIVE_INFINITY),p===void 0&&(p=0);var x=t.convertToTensor(g,"boxes","nonMaxSuppression"),w=t.convertToTensor(m,"scores","nonMaxSuppression"),S=b(x,w,y,h,_,p);y=S.maxOutputSize,h=S.iouThreshold,_=S.scoreThreshold,p=S.softNmsSigma;var T={maxOutputSize:y,iouThreshold:h,scoreThreshold:_,softNmsSigma:p},C=e.ENGINE.runKernel("NonMaxSuppressionV5",{boxes:x,scores:w},T);return{selectedIndices:C[0],selectedScores:C[1]}}function u(g,m,y,h,_,p){return h===void 0&&(h=.5),_===void 0&&(_=Number.NEGATIVE_INFINITY),p===void 0&&(p=0),r(this,void 0,void 0,function(){var x,w,S,T,C,R,N;return a(this,function(W){switch(W.label){case 0:return x=t.convertToTensor(g,"boxes","nonMaxSuppressionAsync"),w=t.convertToTensor(m,"scores","nonMaxSuppressionAsync"),S=b(x,w,y,h,_,p),y=S.maxOutputSize,h=S.iouThreshold,_=S.scoreThreshold,p=S.softNmsSigma,[4,Promise.all([x.data(),w.data()])];case 1:return T=W.sent(),C=T[0],R=T[1],N=n.nonMaxSuppressionV5(C,R,y,h,_,p),x!==g&&x.dispose(),w!==m&&w.dispose(),[2,N]}})})}function b(g,m,y,h,_,p){h==null&&(h=.5),_==null&&(_=Number.NEGATIVE_INFINITY),p==null&&(p=0);var x=g.shape[0];return y=Math.min(y,x),o.assert(0<=h&&h<=1,function(){return"iouThreshold must be in [0, 1], but was '"+h+"'"}),o.assert(g.rank===2,function(){return"boxes must be a 2D tensor, but was of rank '"+g.rank+"'"}),o.assert(g.shape[1]===4,function(){return"boxes must have 4 columns, but 2nd dimension was "+g.shape[1]}),o.assert(m.rank===1,function(){return"scores must be a 1D tensor"}),o.assert(m.shape[0]===x,function(){return"scores has incompatible shape with boxes. Expected "+x+", "+("but was "+m.shape[0])}),o.assert(0<=p&&p<=1,function(){return"softNmsSigma must be in [0, 1], but was '"+p+"'"}),{maxOutputSize:y,iouThreshold:h,scoreThreshold:_,softNmsSigma:p}}function v(g,m,y,h,_,p){var x=t.convertToTensor(g,"image","cropAndResize"),w=t.convertToTensor(m,"boxes","cropAndResize","float32"),S=t.convertToTensor(y,"boxInd","cropAndResize","int32");_=_||"bilinear",p=p||0;var T=w.shape[0];o.assert(x.rank===4,function(){return"Error in cropAndResize: image must be rank 4,"+("but got rank "+x.rank+".")}),o.assert(w.rank===2&&w.shape[1]===4,function(){return"Error in cropAndResize: boxes must be have size ["+T+",4] "+("but had shape "+w.shape+".")}),o.assert(S.rank===1&&S.shape[0]===T,function(){return"Error in cropAndResize: boxInd must be have size ["+T+"] "+("but had shape "+w.shape+".")}),o.assert(h.length===2,function(){return"Error in cropAndResize: cropSize must be of length 2, but got "+("length "+h.length+".")}),o.assert(h[0]>=1&&h[1]>=1,function(){return"cropSize must be atleast [1,1], but was "+h}),o.assert(_==="bilinear"||_==="nearest",function(){return"method must be bilinear or nearest, but was "+_});var C=function(N,W){return N.cropAndResize(x,w,S,h,_,p)},R=e.ENGINE.runKernelFunc(C,{images:x,boxes:w,boxInd:S},null,"CropAndResize",{method:_,extrapolationValue:p,cropSize:h});return R}return Mr.resizeBilinear=d.op({resizeBilinear_:l}),Mr.resizeNearestNeighbor=d.op({resizeNearestNeighbor_:s}),Mr.nonMaxSuppression=d.op({nonMaxSuppression_:f}),Mr.nonMaxSuppressionAsync=c,Mr.nonMaxSuppressionWithScore=d.op({nonMaxSuppressionWithScore_:i}),Mr.nonMaxSuppressionWithScoreAsync=u,Mr.cropAndResize=d.op({cropAndResize_:v}),Mr}var Nn={},ti={},rd;function Rm(){if(rd)return ti;rd=1;/**
 * @license
 * Copyright 2019 Google LLC. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */return Object.defineProperty(ti,"__esModule",{value:!0}),ti.shouldFuse=function(r,a){var n=r>0;return!n||a==="linear"},ti}var td;function Nm(){if(td)return Nn;td=1;/**
 * @license
 * Copyright 2019 Google LLC. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(Nn,"__esModule",{value:!0});var r=Le(),a=Bs(),n=qi(),e=$e(),t=Ot(),o=Ve(),d=Pe(),l=It(),s=Or(),f=Bs(),c=Rm(),i=wh(),u=Th(),b=function(_,p,x){if(x==null||x==="linear")return _;if(x==="relu")return _.mul(p.step());throw new Error("Gradient for activation "+x+" has not been implemented yet.")},v=function(_,p){var x=p,w=s.getReductionAxes(_.shape,p.shape);return w.length>0&&(x=x.sum(w)),x.reshape(_.shape)},g=function(_,p,x){if(p==="linear")return _;if(p==="relu")return u.relu(_);if(p==="elu")return u.elu(_);if(p==="relu6")return u.relu6(_);if(p==="prelu")return u.prelu(_,x);throw new Error("Unknown fused activation "+p+".")};function m(_){var p,x=_.a,w=_.b,S=_.transposeA,T=S===void 0?!1:S,C=_.transposeB,R=C===void 0?!1:C,N=_.bias,W=_.activation,j=W===void 0?"linear":W,ee=_.preluActivationWeights;if(c.shouldFuse(r.ENGINE.state.gradientDepth,j)===!1){var U=i.matMul(x,w,T,R);return N!=null&&(U=l.add(U,N)),g(U,j,ee)}var oe=o.convertToTensor(x,"a","fused matMul"),se=o.convertToTensor(w,"b","fused matMul");p=t.makeTypesMatch(oe,se),oe=p[0],se=p[1];var ne=T?oe.shape[oe.rank-2]:oe.shape[oe.rank-1],V=R?se.shape[se.rank-1]:se.shape[se.rank-2],E=T?oe.shape[oe.rank-1]:oe.shape[oe.rank-2],A=R?se.shape[se.rank-2]:se.shape[se.rank-1],D=oe.shape.slice(0,-2),k=se.shape.slice(0,-2),B=d.sizeFromShape(D),I=d.sizeFromShape(k);d.assert(oe.rank>=2&&se.rank>=2&&oe.rank===se.rank,function(){return"Error in fused matMul: inputs must have the same rank of at least "+("2, got ranks "+oe.rank+" and "+se.rank+".")}),d.assert(d.arraysEqual(D,k),function(){return"Error in fused matMul: outer dimensions ("+D+") and ("+(k+") of Tensors with shapes "+oe.shape+" and ")+(se.shape+" must match.")}),d.assert(ne===V,function(){return"Error in fused matMul: inner shapes ("+ne+") and ("+(V+") of Tensors with shapes "+oe.shape+" and ")+(se.shape+" and transposeA="+T)+(" and transposeB="+R+" must match.")});var O=oe.shape.slice(0,-2).concat([E,A]),M=T?oe.as3D(B,ne,E):oe.as3D(B,E,ne),L=R?se.as3D(I,A,V):se.as3D(I,V,A),K;N!=null&&(K=o.convertToTensor(N,"bias","fused matMul"),K=t.makeTypesMatch(K,oe)[0],s.assertAndGetBroadcastShape(O,K.shape));var Y;ee!=null&&(Y=o.convertToTensor(ee,"prelu weights","fused matMul"));var ae=function(X,Z){var ie=Z[0],ue=Z[1],pe=Z[2],G=b(X,pe,j),te={};return N!=null&&(te={bias:function(){return v(K,G)}}),Object.assign(!T&&!R?{a:function(){return G.matMul(ue,!1,!0)},b:function(){return ie.matMul(G,!0,!1)}}:!T&&R?{a:function(){return G.matMul(ue,!1,!1)},b:function(){return G.matMul(ie,!0,!1)}}:T&&!R?{a:function(){return ue.matMul(G,!1,!0)},b:function(){return ie.matMul(G,!1,!1)}}:{a:function(){return ue.matMul(G,!0,!0)},b:function(){return G.matMul(ie,!0,!0)}},te)},z={a:M,b:L};N!=null&&(z.bias=K),ee!=null&&(z.preluActivationWeights=Y);var $=[M,L],Q=[!0],q=r.ENGINE.runKernelFunc(function(X,Z){var ie=X.fusedBatchMatMul({a:M,b:L,transposeA:T,transposeB:R,bias:K,activation:j,preluActivationWeights:Y});return Z([M,L,ie]),ie},z,ae,"_FusedMatMul",{transposeA:T,transposeB:R,activation:j},$,Q);return q.reshape(O)}function y(_){var p=_.x,x=_.filter,w=_.strides,S=_.pad,T=_.dataFormat,C=T===void 0?"NHWC":T,R=_.dilations,N=R===void 0?[1,1]:R,W=_.dimRoundingMode,j=_.bias,ee=_.activation,U=ee===void 0?"linear":ee,oe=_.preluActivationWeights;if(U=U||"linear",c.shouldFuse(r.ENGINE.state.gradientDepth,U)===!1){var se=f.conv2d(p,x,w,S,C,N,W);return j!=null&&(se=l.add(se,j)),g(se,U,oe)}var ne=o.convertToTensor(p,"x","conv2d"),V=o.convertToTensor(x,"filter","conv2d"),E=ne,A=!1;ne.rank===3&&(A=!0,E=ne.as4D(1,ne.shape[0],ne.shape[1],ne.shape[2])),d.assert(E.rank===4,function(){return"Error in fused conv2d: input must be rank 4, but got rank "+(E.rank+".")}),d.assert(V.rank===4,function(){return"Error in fused conv2d: filter must be rank 4, but got rank "+(V.rank+".")}),W!=null&&d.assert(d.isInt(S),function(){return"Error in fused conv2d: pad must be an integer when using, "+("dimRoundingMode "+W+" but got pad "+S+".")}),d.assert(E.shape[3]===V.shape[2],function(){return"Error in conv2d: depth of input ("+E.shape[3]+") must match "+("input depth for filter "+V.shape[2]+".")}),d.assert(n.eitherStridesOrDilationsAreOne(w,N),function(){return"Error in conv2D: Either strides or dilations must be 1. "+("Got strides "+w+" and dilations '"+N+"'")}),d.assert(C==="NHWC",function(){return"Error in conv2d: got dataFormat of "+C+" but only NHWC is currently supported."});var D=n.computeConv2DInfo(E.shape,V.shape,w,N,S,W),k;j!=null&&(k=o.convertToTensor(j,"bias","fused conv2d"),k=t.makeTypesMatch(k,ne)[0],s.assertAndGetBroadcastShape(D.outShape,k.shape));var B;oe!=null&&(B=o.convertToTensor(oe,"prelu weights","fused conv2d"));var I=function(Y,ae){var z=ae,$=z[0],Q=z[1],q=z[2],X=b(Y,q,U);d.assert(n.tupleValuesAreOne(N),function(){return"Error in gradient of fused conv2D: dilation rates greater than 1 "+("are not yet supported in gradients. Got dilations '"+N+"'")});var Z={};return j!=null&&(Z={bias:function(){return v(k,X)}}),Object.assign({x:function(){return a.conv2dDerInput(Q.shape,X,$,w,S)},filter:function(){return a.conv2dDerFilter(Q,X,$.shape,w,S)}},Z)},O={x:E,filter:V};j!=null&&(O.bias=k),oe!=null&&(O.preluActivationWeights=B);var M=[V,E],L=[!0],K=r.ENGINE.runKernelFunc(function(Y,ae){var z=Y.fusedConv2d({input:E,filter:V,convInfo:D,bias:k,activation:U,preluActivationWeights:B});return ae([V,E,z]),z},O,I,"FusedConv2D",{convInfo:D,activation:U},M,L);return A?K.as3D(K.shape[1],K.shape[2],K.shape[3]):K}function h(_){var p=_.x,x=_.filter,w=_.strides,S=_.pad,T=_.dataFormat,C=T===void 0?"NHWC":T,R=_.dilations,N=R===void 0?[1,1]:R,W=_.dimRoundingMode,j=_.bias,ee=_.activation,U=ee===void 0?"linear":ee,oe=_.preluActivationWeights;if(c.shouldFuse(r.ENGINE.state.gradientDepth,U)===!1){var se=f.depthwiseConv2d(p,x,w,S,C,N,W);return j!=null&&(se=l.add(se,j)),g(se,U,oe)}var ne=o.convertToTensor(p,"x","depthwiseConv2d"),V=o.convertToTensor(x,"filter","depthwiseConv2d"),E=ne,A=!1;ne.rank===3&&(A=!0,E=ne.as4D(1,ne.shape[0],ne.shape[1],ne.shape[2])),d.assert(E.rank===4,function(){return"Error in fused depthwiseConv2d: input must be rank 4, but got "+("rank "+E.rank+".")}),d.assert(V.rank===4,function(){return"Error in fused depthwiseConv2d: filter must be rank 4, "+("but got rank "+V.rank+".")}),d.assert(E.shape[3]===V.shape[2],function(){return"Error in fused depthwiseConv2d: number of input channels "+("("+E.shape[3]+") must match the inChannels dimension in ")+("filter "+V.shape[2]+".")}),N==null&&(N=[1,1]),d.assert(n.eitherStridesOrDilationsAreOne(w,N),function(){return"Error in fused depthwiseConv2d: Either strides or dilations must "+("be 1. Got strides "+w+" and dilations '"+N+"'")}),W!=null&&d.assert(d.isInt(S),function(){return"Error in fused depthwiseConv2d: pad must be an integer when "+("using dimRoundingMode "+W+" but got pad "+S+".")});var D=n.computeConv2DInfo(E.shape,V.shape,w,N,S,W,!0),k;j!=null&&(k=o.convertToTensor(j,"bias","fused conv2d"),k=t.makeTypesMatch(k,ne)[0],s.assertAndGetBroadcastShape(D.outShape,k.shape));var B;oe!=null&&(B=o.convertToTensor(oe,"prelu weights","fused depthwiseConv2d"));var I=function(Y,ae){d.assert(n.tupleValuesAreOne(N),function(){return"Error in gradient of fused depthwiseConv2d: dilation rates greater than 1 are not yet supported. Got dilations "+("'"+N+"'")});var z=ae[0],$=ae[1],Q=ae[2],q=b(Y,Q,U),X={};return j!=null&&(X={bias:function(){return v(k,q)}}),Object.assign({x:function(){return a.depthwiseConv2dDerInput($.shape,q,z,D)},filter:function(){return a.depthwiseConv2dDerFilter($,q,z.shape,D)}},X)},O={x:E,filter:V};j!=null&&(O.bias=k),oe!=null&&(O.preluActivationWeights=B);var M=[V,E],L=[!0],K=r.ENGINE.runKernelFunc(function(Y,ae){var z=Y.fusedDepthwiseConv2D({input:E,filter:V,convInfo:D,bias:k,activation:U,preluActivationWeights:B});return ae([V,E,z]),z},O,I,"FusedDepthwiseConv2D",{convInfo:D,activation:U},M,L);return A?K.as3D(K.shape[1],K.shape[2],K.shape[3]):K}return Nn.matMul=e.op({fusedMatMul_:m}),Nn.conv2d=e.op({fusedConv2d_:y}),Nn.depthwiseConv2d=e.op({fusedDepthwiseConv2d_:h}),Nn}var nd;function zr(){return nd||(nd=1,(function(r){/**
 * @license
 * Copyright 2018 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */function a(u){for(var b in u)r.hasOwnProperty(b)||(r[b]=u[b])}Object.defineProperty(r,"__esModule",{value:!0});var n=lm();r.square=n.square;var e=_h();r.squaredDifference=e.squaredDifference,a(fm()),a(dm()),a(xa()),a(Wi());var t=Bs();r.conv1d=t.conv1d,r.conv2d=t.conv2d,r.conv3d=t.conv3d,r.depthwiseConv2d=t.depthwiseConv2d,r.separableConv2d=t.separableConv2d,r.conv2dTranspose=t.conv2dTranspose,r.conv3dTranspose=t.conv3dTranspose,a(wh()),a(hm()),a(vm()),a(Js()),a(Qs()),a(Eh()),a(bh()),a(It()),a(Th()),a(qn()),a(gt()),a(ur()),a(pm()),a(lh()),a(mm()),a(Sh()),a(xh()),a(gm()),a(ym()),a(_m()),a(bm()),a(xm()),a(Ls()),a(Em()),a(Tm()),a(Sm()),a(Pm()),a(Yf()),a(Dm());var o=$e();r.op=o.op;var d=Ch();r.losses=d;var l=km();r.linalg=l;var s=Am();r.image=s;var f=Ls();r.spectral=f;var c=Nm();r.fused=c;var i=Yf();r.signal=i})(vs)),vs}var ni={},ad;function Ui(){if(ad)return ni;ad=1;/**
 * @license
 * Copyright 2019 Google LLC. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(ni,"__esModule",{value:!0});var r=Pe();function a(n,e){Array.isArray(n)||(n=[n]),n.forEach(function(t){t!=null&&r.assert(t.dtype!=="complex64",function(){return e+" does not support complex64 tensors."})})}return ni.assertNotComplex=a,ni}var od;function Om(){if(od)return tt;od=1;/**
 * @license
 * Copyright 2017 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */var r=tt&&tt.__extends||(function(){var ne=function(V,E){return ne=Object.setPrototypeOf||{__proto__:[]}instanceof Array&&function(A,D){A.__proto__=D}||function(A,D){for(var k in D)D.hasOwnProperty(k)&&(A[k]=D[k])},ne(V,E)};return function(V,E){ne(V,E);function A(){this.constructor=V}V.prototype=E===null?Object.create(E):(A.prototype=E.prototype,new A)}})(),a=tt&&tt.__awaiter||function(ne,V,E,A){return new(E||(E=Promise))(function(D,k){function B(M){try{O(A.next(M))}catch(L){k(L)}}function I(M){try{O(A.throw(M))}catch(L){k(L)}}function O(M){M.done?D(M.value):new E(function(L){L(M.value)}).then(B,I)}O((A=A.apply(ne,V||[])).next())})},n=tt&&tt.__generator||function(ne,V){var E={label:0,sent:function(){if(k[0]&1)throw k[1];return k[1]},trys:[],ops:[]},A,D,k,B;return B={next:I(0),throw:I(1),return:I(2)},typeof Symbol=="function"&&(B[Symbol.iterator]=function(){return this}),B;function I(M){return function(L){return O([M,L])}}function O(M){if(A)throw new TypeError("Generator is already executing.");for(;E;)try{if(A=1,D&&(k=M[0]&2?D.return:M[0]?D.throw||((k=D.return)&&k.call(D),0):D.next)&&!(k=k.call(D,M[1])).done)return k;switch(D=0,k&&(M=[M[0]&2,k.value]),M[0]){case 0:case 1:k=M;break;case 4:return E.label++,{value:M[1],done:!1};case 5:E.label++,D=M[1],M=[0];continue;case 7:M=E.ops.pop(),E.trys.pop();continue;default:if(k=E.trys,!(k=k.length>0&&k[k.length-1])&&(M[0]===6||M[0]===2)){E=0;continue}if(M[0]===3&&(!k||M[1]>k[0]&&M[1]<k[3])){E.label=M[1];break}if(M[0]===6&&E.label<k[1]){E.label=k[1],k=M;break}if(k&&E.label<k[2]){E.label=k[2],E.ops.push(M);break}k[2]&&E.ops.pop(),E.trys.pop();continue}M=V.call(ne,E)}catch(L){M=[6,L],D=0}finally{A=k=0}if(M[0]&5)throw M[1];return{value:M[0]?M[1]:void 0,done:!0}}};Object.defineProperty(tt,"__esModule",{value:!0});var e=sh(),t=Le(),o=sr(),d=Hs(),l=uh(),s=Ft(),f=Or(),c=xa(),i=Gn(),u=gh(),b=$s(),v=zr(),g=zr(),m=Gi(),y=Ys(),h=wa(),_=qr(),p=_a(),x=Pe(),w=Pe(),S=Ks(),T=zi(),C=fh(),R=Ta(),N=dh(),W=hh(),j=vh(),ee=Xs(),U=Ui();function oe(ne,V,E,A){if(E==="linear")return ne.linear(V);if(E==="relu")return ne.relu(V);if(E==="elu")return ne.elu(V);if(E==="relu6")return ne.relu6(V);if(E==="prelu")return ne.prelu(V,A);throw new Error("Activation "+E+" has not been implemented for the CPU backend.")}var se=(function(ne){r(V,ne);function V(){var E=ne.call(this)||this;return E.blockSize=48,E.firstUse=!0,E.data=new S.DataStorage(E,t.ENGINE),E}return V.prototype.write=function(E,A,D){this.firstUse&&(this.firstUse=!1,o.env().get("IS_NODE")&&d.warn(`
============================
Hi there 👋. Looks like you are running TensorFlow.js in Node.js. To speed things up dramatically, install our node backend, which binds to TensorFlow C++, by running npm i @tensorflow/tfjs-node, or npm i @tensorflow/tfjs-node-gpu if you have CUDA. Then call require('@tensorflow/tfjs-node'); (-gpu suffix for CUDA) at the start of your program. Visit https://github.com/tensorflow/tfjs-node for more details.
============================`));var k={};return this.data.set(k,{values:E,dtype:D}),k},V.prototype.move=function(E,A,D,k){this.data.set(E,{values:A,dtype:k})},V.prototype.numDataIds=function(){return this.data.numDataIds()},V.prototype.read=function(E){return a(this,void 0,void 0,function(){return n(this,function(A){return[2,this.readSync(E)]})})},V.prototype.readSync=function(E){var A=this.data.get(E),D=A.dtype,k=A.complexTensors;if(D==="complex64"){var B=this.readSync(k.real.dataId),I=this.readSync(k.imag.dataId);return C.mergeRealAndImagArrays(B,I)}return this.data.get(E).values},V.prototype.bufferSync=function(E){var A=this.readSync(E.dataId),D=A;if(E.dtype==="string")try{D=A.map(function(k){return x.decodeString(k)})}catch{throw new Error("Failed to decode encoded string bytes into utf-8")}return g.buffer(E.shape,E.dtype,D)},V.prototype.makeOutput=function(E,A,D){var k=this.write(E,A,D);return t.ENGINE.makeTensorFromDataId(k,A,D,this)},V.prototype.disposeData=function(E){if(this.data.has(E)){var A=this.data.get(E).complexTensors;A!=null&&(A.real.dispose(),A.imag.dispose()),this.data.delete(E)}},V.prototype.time=function(E){return a(this,void 0,void 0,function(){var A,D;return n(this,function(k){return A=w.now(),E(),D=w.now()-A,[2,{kernelMs:D}]})})},V.prototype.memory=function(){return{unreliable:!0,reasons:["The reported memory is an upper bound. Due to automatic garbage collection, the true allocated memory may be less."]}},V.prototype.complex=function(E,A){var D=this.makeOutput(null,E.shape,"complex64"),k=this.data.get(D.dataId);return k.complexTensors={real:t.ENGINE.keep(E.clone()),imag:t.ENGINE.keep(A.clone())},D},V.prototype.real=function(E){var A=this.data.get(E.dataId);return A.complexTensors.real.clone()},V.prototype.imag=function(E){var A=this.data.get(E.dataId);return A.complexTensors.imag.clone()},V.prototype.slice=function(E,A,D){U.assertNotComplex(E,"slice");var k=h.isSliceContinous(E.shape,A,D);if(k){var B=h.computeFlatOffset(A,E.strides),I=x.sizeFromShape(D),O=this.readSync(E.dataId);return g.tensor(O.subarray(B,B+I),D,E.dtype)}for(var M=v.buffer(D,E.dtype),L=this.bufferSync(E),K=0;K<M.size;++K){var Y=M.indexToLoc(K),ae=Y.map(function(z,$){return z+A[$]});M.values[K]=L.get.apply(L,ae)}return M.toTensor()},V.prototype.stridedSlice=function(E,A,D,k){U.assertNotComplex(E,"stridedSlice");var B=h.computeOutShape(A,D,k);if(B.some(function(ae){return ae===0}))return v.tensor([],B);for(var I=v.buffer(B,E.dtype),O=this.bufferSync(E),M=0;M<I.size;M++){for(var L=I.indexToLoc(M),K=new Array(L.length),Y=0;Y<K.length;Y++)K[Y]=L[Y]*k[Y]+A[Y];I.set.apply(I,[O.get.apply(O,K)].concat(L))}return I.toTensor()},V.prototype.diag=function(E){for(var A=this.readSync(E.dataId),D=v.buffer([E.size,E.size],E.dtype),k=D.values,B=0;B<A.length;B++)k[B*E.size+B]=A[B];return D.toTensor()},V.prototype.unstack=function(E,A){for(var D=E.shape[A],k=new Array(E.rank-1),B=0,I=0;I<E.rank;I++)I!==A&&(k[B++]=E.shape[I]);var O=new Array(E.rank).fill(0),M=E.shape.slice();M[A]=1;for(var L=new Array(D),I=0;I<L.length;I++)O[A]=I,L[I]=this.slice(E,O,M).reshape(k);return L},V.prototype.reverse=function(E,A){U.assertNotComplex(E,"reverse");for(var D=v.buffer(E.shape,E.dtype),k=this.bufferSync(E),B=function(O){var M=D.indexToLoc(O),L=M.slice();A.forEach(function(K){return L[K]=E.shape[K]-1-L[K]}),D.set.apply(D,[k.get.apply(k,L)].concat(M))},I=0;I<D.size;I++)B(I);return D.toTensor()},V.prototype.concat=function(E,A){var D=this;if(E[0].dtype==="complex64"){var k=E.map(function(ae){return c.real(ae)}),B=E.map(function(ae){return c.imag(ae)});return c.complex(this.concat(k,A),this.concat(B,A))}var I=E.map(function(ae){var z=x.sizeFromShape(ae.shape.slice(A));return ae.as2D(-1,z)}),O=i.computeOutShape(I.map(function(ae){return ae.shape}),1),M=v.buffer(O,E[0].dtype).values;if(I[0].shape[0]===1){var L=0;I.forEach(function(ae){M.set(D.readSync(ae.dataId),L),L+=ae.size})}else{var K=0;I.forEach(function(ae){for(var z=D.readSync(ae.dataId),$=0,Q=0;Q<ae.shape[0];++Q)for(var q=Q*O[1]+K,X=0;X<ae.shape[1];++X)M[q+X]=z[$++];K+=ae.shape[1]})}var Y=i.computeOutShape(E.map(function(ae){return ae.shape}),A);return g.tensor(M,Y,E[0].dtype)},V.prototype.neg=function(E){return U.assertNotComplex(E,"neg"),this.multiply(v.scalar(-1),E)},V.prototype.add=function(E,A){return E.dtype==="complex64"||A.dtype==="complex64"?this.broadcastedBinaryComplexOp(E.cast("complex64"),A.cast("complex64"),function(D,k,B,I){return{real:D+B,imag:k+I}}):this.broadcastedBinaryOp(E,A,p.upcastType(E.dtype,A.dtype),function(D,k){return D+k})},V.prototype.addN=function(E){var A=this;U.assertNotComplex(E,"addN");for(var D=E.map(function(L){return A.readSync(L.dataId)}),k=v.buffer(E[0].shape,E[0].dtype),B=k.values,I=0;I<E.length;I++)for(var O=D[I],M=0;M<B.length;M++)B[M]+=O[M];return k.toTensor()},V.prototype.softmax=function(E,A){var D=x.parseAxisParam([A],E.shape),k=this.max(E,D),B=s.expandShapeToKeepDim(k.shape,D),I=this.subtract(E,k.reshape(B)),O=this.exp(I),M=this.sum(O,D).reshape(B);return this.realDivide(O,M)},V.prototype.subtract=function(E,A){return E.dtype==="complex64"||A.dtype==="complex64"?this.broadcastedBinaryComplexOp(E.cast("complex64"),A.cast("complex64"),function(D,k,B,I){return{real:D-B,imag:k-I}}):this.broadcastedBinaryOp(E,A,p.upcastType(E.dtype,A.dtype),function(D,k){return D-k})},V.prototype.pow=function(E,A){return U.assertNotComplex([E,A],"pow"),this.broadcastedBinaryOp(E,A,E.dtype,function(D,k){return Math.pow(D,k)})},V.prototype.batchMatMul=function(E,A,D,k){U.assertNotComplex([E,A],"matMul");for(var B=D?E.shape[1]:E.shape[2],I=D?E.shape[2]:E.shape[1],O=k?A.shape[1]:A.shape[2],M=E.shape[0],L=this.readSync(E.dataId),K=this.readSync(A.dataId),Y=D?[E.strides[0],1,E.strides[1]]:[E.strides[0],E.strides[1],1],ae=Y[0],z=Y[1],$=Y[2],Q=k?[1,A.strides[1],A.strides[0]]:[A.strides[1],1,A.strides[0]],q=Q[0],X=Q[1],Z=Q[2],ie=I*O,ue=g.buffer([M,I,O],E.dtype),pe=ue.values,G=this.blockSize,te=0;te<M;te++)for(var le=0;le<I;le+=G)for(var de=0;de<O;de+=G)for(var ge=0;ge<B;ge+=G)for(var ye=Math.min(le+G,I),be=Math.min(de+G,O),we=Math.min(ge+G,B),Ee=le;Ee<ye;Ee++)for(var De=de;De<be;De++){for(var Te=0,xe=ge;xe<we;xe++)Te+=L[te*ae+Ee*z+xe*$]*K[xe*q+De*X+te*Z];pe[te*ie+(Ee*O+De)]+=Te}return ue.toTensor()},V.prototype.fusedBatchMatMul=function(E){var A=E.a,D=E.b,k=E.transposeA,B=E.transposeB,I=E.bias,O=E.activation,M=E.preluActivationWeights,L=this.batchMatMul(A,D,k,B);return I&&(L=this.add(L,I)),O&&(L=oe(this,L,O,M)),L},V.prototype.multiply=function(E,A){return E.dtype==="complex64"||A.dtype==="complex64"?this.broadcastedBinaryComplexOp(E.cast("complex64"),A.cast("complex64"),function(D,k,B,I){return{real:D*B-k*I,imag:D*I+k*B}}):this.broadcastedBinaryOp(E,A,p.upcastType(E.dtype,A.dtype),function(D,k){return D*k})},V.prototype.realDivide=function(E,A){U.assertNotComplex([E,A],"realDivide");var D=function(B,I){return B/I},k="float32";return this.broadcastedBinaryOp(E,A,k,D)},V.prototype.floorDiv=function(E,A){U.assertNotComplex([E,A],"floorDiv");var D=function(B,I){return Math.floor(B/I)},k="int32";return this.broadcastedBinaryOp(E,A,k,D)},V.prototype.sum=function(E,A){U.assertNotComplex(E,"sum"),s.assertAxesAreInnerMostDims("sum",A,E.rank);for(var D=s.computeOutAndReduceShapes(E.shape,A),k=D[0],B=D[1],I=p.upcastType(E.dtype,"int32"),O=v.zeros(k,I),M=x.sizeFromShape(B),L=this.readSync(O.dataId),K=this.readSync(E.dataId),Y=0;Y<L.length;++Y){for(var ae=Y*M,z=0,$=0;$<M;++$)z+=K[ae+$];L[Y]=z}return O},V.prototype.prod=function(E,A){U.assertNotComplex(E,"sum");for(var D=s.computeOutAndReduceShapes(E.shape,A),k=D[0],B=D[1],I=p.upcastType(E.dtype,"int32"),O=v.zeros(k,I),M=x.sizeFromShape(B),L=this.readSync(O.dataId),K=this.readSync(E.dataId),Y=0;Y<L.length;++Y){for(var ae=Y*M,z=1,$=0;$<M;++$)z*=K[ae+$];L[Y]=z}return O},V.prototype.unsortedSegmentSum=function(E,A,D){U.assertNotComplex(E,"unsortedSegmentSum");for(var k=[],B=E.rank-A.rank,I=0;I<B;++I)A=A.expandDims(I+1);for(var I=0;I<D;++I){var O=v.scalar(I,"int32"),M=v.equal(O,A).asType("float32"),L=M.mul(E).sum(0);k.push(L)}return v.stack(k)},V.prototype.argMin=function(E,A){U.assertNotComplex(E,"argMin");var D=[A];s.assertAxesAreInnerMostDims("argMin",D,E.rank);for(var k=s.computeOutAndReduceShapes(E.shape,D),B=k[0],I=k[1],O=v.zeros(B,"int32"),M=x.sizeFromShape(I),L=this.readSync(O.dataId),K=this.readSync(E.dataId),Y=0;Y<L.length;++Y){for(var ae=Y*M,z=K[ae],$=0,Q=0;Q<M;++Q){var q=K[ae+Q];q<z&&(z=q,$=Q)}L[Y]=$}return O},V.prototype.argMax=function(E,A){U.assertNotComplex(E,"argMax");var D=[A];s.assertAxesAreInnerMostDims("argMax",D,E.rank);for(var k=s.computeOutAndReduceShapes(E.shape,D),B=k[0],I=k[1],O=v.zeros(B,"int32"),M=x.sizeFromShape(I),L=this.readSync(O.dataId),K=this.readSync(E.dataId),Y=0;Y<L.length;++Y){for(var ae=Y*M,z=K[ae],$=0,Q=0;Q<M;++Q){var q=K[ae+Q];q>z&&(z=q,$=Q)}L[Y]=$}return O},V.prototype.cumsum=function(E,A,D,k){if(U.assertNotComplex(E,"cumsum"),A!==E.rank-1)throw new Error("backend.cumsum in CPU expects an inner-most axis="+(E.rank-1)+" "+("but got axis="+A));for(var B=p.upcastType(E.dtype,"int32"),I=v.zeros(E.shape,B),O=this.readSync(I.dataId),M=this.readSync(E.dataId),L=E.shape[E.rank-1],K=k?function(Q,q){return Q+L-q-1}:function(Q,q){return Q+q},Y=0;Y<M.length;Y+=L)for(var ae=0;ae<L;ae++){var z=K(Y,ae);if(ae===0)O[z]=D?0:M[z];else{var $=K(Y,ae-1);O[z]=D?M[$]+O[$]:M[z]+O[$]}}return I},V.prototype.equal=function(E,A){return U.assertNotComplex([E,A],"equal"),this.broadcastedBinaryOp(E,A,"bool",function(D,k){return D===k?1:0})},V.prototype.notEqual=function(E,A){return U.assertNotComplex([E,A],"notEqual"),this.broadcastedBinaryOp(E,A,"bool",function(D,k){return D!==k?1:0})},V.prototype.less=function(E,A){return U.assertNotComplex([E,A],"less"),this.broadcastedBinaryOp(E,A,"bool",function(D,k){return D<k?1:0})},V.prototype.lessEqual=function(E,A){return U.assertNotComplex([E,A],"lessEqual"),this.broadcastedBinaryOp(E,A,"bool",function(D,k){return D<=k?1:0})},V.prototype.greater=function(E,A){return U.assertNotComplex([E,A],"greater"),this.broadcastedBinaryOp(E,A,"bool",function(D,k){return D>k?1:0})},V.prototype.greaterEqual=function(E,A){return U.assertNotComplex([E,A],"greaterEqual"),this.broadcastedBinaryOp(E,A,"bool",function(D,k){return D>=k?1:0})},V.prototype.logicalNot=function(E){U.assertNotComplex(E,"logicalNot");for(var A=this.readSync(E.dataId),D=new Uint8Array(A.length),k=0;k<A.length;++k)D[k]=A[k]?0:1;return this.makeOutput(D,E.shape,"bool")},V.prototype.logicalAnd=function(E,A){return U.assertNotComplex([E,A],"logicalAnd"),this.broadcastedBinaryOp(E,A,"bool",function(D,k){return D&&k})},V.prototype.logicalOr=function(E,A){return U.assertNotComplex([E,A],"logicalOr"),this.broadcastedBinaryOp(E,A,"bool",function(D,k){return D||k})},V.prototype.select=function(E,A,D){U.assertNotComplex([E,A,D],"select");for(var k=this.readSync(E.dataId),B=this.readSync(A.dataId),I=this.readSync(D.dataId),O=v.zeros(A.shape,p.upcastType(A.dtype,D.dtype)),M=this.readSync(O.dataId),L=0,K=E.rank===0||E.rank>1||A.rank===1?1:x.sizeFromShape(A.shape.slice(1)),Y=0;Y<k.length;Y++)for(var ae=0;ae<K;ae++)k[Y]===1?M[L++]=B[Y]:M[L++]=I[Y];return O},V.prototype.where=function(E){U.assertNotComplex([E],"where");var A=this.readSync(E.dataId);return ee.whereImpl(E.shape,A)},V.prototype.topk=function(E,A,D){U.assertNotComplex(E,"topk");var k=this.readSync(E.dataId);return j.topkImpl(k,E.shape,E.dtype,A,D)},V.prototype.min=function(E,A){U.assertNotComplex(E,"min"),s.assertAxesAreInnerMostDims("min",A,E.rank);for(var D=s.computeOutAndReduceShapes(E.shape,A),k=D[0],B=D[1],I=v.zeros(k,E.dtype),O=x.sizeFromShape(B),M=this.readSync(I.dataId),L=this.readSync(E.dataId),K=0;K<M.length;++K){for(var Y=K*O,ae=L[Y],z=0;z<O;++z){var $=L[Y+z];$<ae&&(ae=$)}M[K]=ae}return I},V.prototype.minimum=function(E,A){return U.assertNotComplex([E,A],"minimum"),this.broadcastedBinaryOp(E,A,E.dtype,function(D,k){return Math.min(D,k)})},V.prototype.mod=function(E,A){return U.assertNotComplex([E,A],"mod"),this.broadcastedBinaryOp(E,A,E.dtype,function(D,k){var B=D%k;return D<0&&k<0||D>=0&&k>=0?B:(B+k)%k})},V.prototype.max=function(E,A){U.assertNotComplex(E,"max"),s.assertAxesAreInnerMostDims("max",A,E.rank);for(var D=s.computeOutAndReduceShapes(E.shape,A),k=D[0],B=D[1],I=v.zeros(k,E.dtype),O=x.sizeFromShape(B),M=this.readSync(I.dataId),L=this.readSync(E.dataId),K=0;K<M.length;++K){for(var Y=K*O,ae=L[Y],z=0;z<O;++z){var $=L[Y+z];$>ae&&(ae=$)}M[K]=ae}return I},V.prototype.maximum=function(E,A){return U.assertNotComplex([E,A],"maximum"),this.broadcastedBinaryOp(E,A,E.dtype,function(D,k){return Math.max(D,k)})},V.prototype.all=function(E,A){U.assertNotComplex(E,"all"),s.assertAxesAreInnerMostDims("all",A,E.rank);for(var D=s.computeOutAndReduceShapes(E.shape,A),k=D[0],B=D[1],I=v.zeros(k,E.dtype),O=x.sizeFromShape(B),M=this.readSync(I.dataId),L=this.readSync(E.dataId),K=0;K<M.length;++K){for(var Y=K*O,ae=L[Y],z=0;z<O;++z){var $=L[Y+z];ae=ae&&$}M[K]=ae}return I},V.prototype.any=function(E,A){U.assertNotComplex(E,"any"),s.assertAxesAreInnerMostDims("any",A,E.rank);for(var D=s.computeOutAndReduceShapes(E.shape,A),k=D[0],B=D[1],I=v.zeros(k,E.dtype),O=x.sizeFromShape(B),M=this.readSync(I.dataId),L=this.readSync(E.dataId),K=0;K<M.length;++K){for(var Y=K*O,ae=L[Y],z=0;z<O;++z){var $=L[Y+z];ae=ae||$}M[K]=ae}return I},V.prototype.squaredDifference=function(E,A){return U.assertNotComplex([E,A],"squaredDifference"),this.broadcastedBinaryOp(E,A,E.dtype,function(D,k){var B=D-k;return B*B})},V.prototype.ceil=function(E){U.assertNotComplex(E,"ceil");for(var A=this.readSync(E.dataId),D=new Float32Array(A.length),k=0;k<A.length;++k)D[k]=Math.ceil(A[k]);return this.makeOutput(D,E.shape,"float32")},V.prototype.floor=function(E){U.assertNotComplex(E,"floor");for(var A=this.readSync(E.dataId),D=new Float32Array(A.length),k=0;k<A.length;++k)D[k]=Math.floor(A[k]);return this.makeOutput(D,E.shape,"float32")},V.prototype.sign=function(E){U.assertNotComplex(E,"x");for(var A=this.readSync(E.dataId),D=new Float32Array(A.length),k=0;k<A.length;++k)A[k]<0?D[k]=-1:A[k]>0?D[k]=1:D[k]=0;return this.makeOutput(D,E.shape,"float32")},V.prototype.isNaN=function(E){U.assertNotComplex(E,"x");for(var A=this.readSync(E.dataId),D=new Uint8Array(A.length),k=0;k<A.length;++k)Number.isNaN(A[k])&&(D[k]=1);return this.makeOutput(D,E.shape,"bool")},V.prototype.isInf=function(E){U.assertNotComplex(E,"x");for(var A=this.readSync(E.dataId),D=new Uint8Array(A.length),k=0;k<A.length;++k)Math.abs(A[k])===1/0&&(D[k]=1);return this.makeOutput(D,E.shape,"bool")},V.prototype.isFinite=function(E){U.assertNotComplex(E,"x");for(var A=this.readSync(E.dataId),D=new Uint8Array(A.length),k=0;k<A.length;++k)Number.isFinite(A[k])&&(D[k]=1);return this.makeOutput(D,E.shape,"bool")},V.prototype.round=function(E){U.assertNotComplex(E,"round");for(var A=this.readSync(E.dataId),D=new Float32Array(A.length),k=0;k<A.length;++k){var B=Math.floor(A[k]);A[k]-B<.5?D[k]=Math.floor(A[k]):A[k]-B>.5?D[k]=Math.ceil(A[k]):B%2===0?D[k]=B:D[k]=B+1}return this.makeOutput(D,E.shape,"float32")},V.prototype.exp=function(E){U.assertNotComplex(E,"exp");for(var A=this.readSync(E.dataId),D=new Float32Array(A.length),k=0;k<A.length;++k)D[k]=Math.exp(A[k]);return this.makeOutput(D,E.shape,"float32")},V.prototype.expm1=function(E){U.assertNotComplex(E,"expm1");for(var A=this.readSync(E.dataId),D=new Float32Array(A.length),k=0;k<A.length;++k)D[k]=Math.expm1(A[k]);return this.makeOutput(D,E.shape,"float32")},V.prototype.log=function(E){U.assertNotComplex(E,"log");for(var A=this.readSync(E.dataId),D=new Float32Array(A.length),k=0;k<A.length;++k){var B=A[k];D[k]=Math.log(B)}return this.makeOutput(D,E.shape,"float32")},V.prototype.log1p=function(E){U.assertNotComplex(E,"log1p");for(var A=this.readSync(E.dataId),D=new Float32Array(A.length),k=0;k<A.length;++k){var B=A[k];D[k]=Math.log1p(B)}return this.makeOutput(D,E.shape,"float32")},V.prototype.sqrt=function(E){U.assertNotComplex(E,"sqrt");for(var A=this.readSync(E.dataId),D=new Float32Array(A.length),k=0;k<A.length;++k){var B=A[k];D[k]=Math.sqrt(B)}return this.makeOutput(D,E.shape,"float32")},V.prototype.rsqrt=function(E){U.assertNotComplex(E,"rsqrt");for(var A=this.readSync(E.dataId),D=new Float32Array(A.length),k=0;k<A.length;++k){var B=A[k];D[k]=1/Math.sqrt(B)}return this.makeOutput(D,E.shape,"float32")},V.prototype.reciprocal=function(E){U.assertNotComplex(E,"reciprocal");for(var A=this.readSync(E.dataId),D=new Float32Array(A.length),k=0;k<A.length;++k)D[k]=1/A[k];return this.makeOutput(D,E.shape,"float32")},V.prototype.linear=function(E){return E},V.prototype.relu=function(E){U.assertNotComplex(E,"relu");for(var A=v.zeros(E.shape,E.dtype),D=this.readSync(A.dataId),k=this.readSync(E.dataId),B=0;B<k.length;++B)D[B]=Math.max(0,k[B]);return A},V.prototype.relu6=function(E){U.assertNotComplex(E,"relu");for(var A=v.zeros(E.shape,E.dtype),D=this.readSync(A.dataId),k=this.readSync(E.dataId),B=0;B<k.length;++B)D[B]=Math.min(Math.max(0,k[B]),6);return A},V.prototype.prelu=function(E,A){return U.assertNotComplex([E,A],"prelu"),this.broadcastedBinaryOp(E,A,E.dtype,function(D,k){return D<0?k*D:D})},V.prototype.elu=function(E){U.assertNotComplex(E,"elu");for(var A=new Float32Array(E.size),D=this.readSync(E.dataId),k=0;k<D.length;++k){var B=D[k];B>=0?A[k]=B:A[k]=Math.exp(B)-1}return this.makeOutput(A,E.shape,"float32")},V.prototype.eluDer=function(E,A){U.assertNotComplex([E,A],"eluDer");for(var D=new Float32Array(A.size),k=this.readSync(A.dataId),B=this.readSync(E.dataId),I=0;I<k.length;++I){var O=k[I];O>=1?D[I]=B[I]:D[I]=B[I]*(O+1)}return this.makeOutput(D,A.shape,"float32")},V.prototype.selu=function(E){U.assertNotComplex(E,"selu");for(var A=y.SELU_SCALEALPHA,D=y.SELU_SCALE,k=new Float32Array(E.size),B=this.readSync(E.dataId),I=0;I<B.length;++I){var O=B[I];O>=0?k[I]=D*O:k[I]=A*(Math.exp(O)-1)}return this.makeOutput(k,E.shape,"float32")},V.prototype.clip=function(E,A,D){U.assertNotComplex(E,"clip");for(var k=new Float32Array(E.size),B=this.readSync(E.dataId),I=0;I<B.length;++I){var O=B[I];k[I]=O>D?D:O<A?A:O}return this.makeOutput(k,E.shape,"float32")},V.prototype.abs=function(E){for(var A=new Float32Array(E.size),D=this.readSync(E.dataId),k=0;k<D.length;++k)A[k]=Math.abs(D[k]);return this.makeOutput(A,E.shape,"float32")},V.prototype.complexAbs=function(E){for(var A=new Float32Array(E.size),D=this.readSync(E.dataId),k=0;k<E.size;++k){var B=D[k*2],I=D[k*2+1];A[k]=Math.hypot(B,I)}return this.makeOutput(A,E.shape,"float32")},V.prototype.int=function(E){U.assertNotComplex(E,"int");for(var A=new Int32Array(E.size),D=this.readSync(E.dataId),k=0;k<D.length;++k)A[k]=D[k];return this.makeOutput(A,E.shape,"int32")},V.prototype.sigmoid=function(E){U.assertNotComplex(E,"sigmoid");for(var A=new Float32Array(E.size),D=this.readSync(E.dataId),k=0;k<D.length;++k)A[k]=1/(1+Math.exp(-D[k]));return this.makeOutput(A,E.shape,"float32")},V.prototype.softplus=function(E){U.assertNotComplex(E,"softplus");for(var A=11920928955078125e-23,D=Math.log(A)+2,k=new Float32Array(E.size),B=this.readSync(E.dataId),I=0;I<B.length;++I){var O=B[I]>-D,M=B[I]<D,L=Math.exp(B[I]),K=void 0;M?K=L:O?K=B[I]:K=Math.log(1+L),k[I]=K}return this.makeOutput(k,E.shape,"float32")},V.prototype.sin=function(E){U.assertNotComplex(E,"sin");for(var A=new Float32Array(E.size),D=this.readSync(E.dataId),k=0;k<D.length;++k)A[k]=Math.sin(D[k]);return this.makeOutput(A,E.shape,"float32")},V.prototype.cos=function(E){U.assertNotComplex(E,"cos");for(var A=new Float32Array(E.size),D=this.readSync(E.dataId),k=0;k<D.length;++k)A[k]=Math.cos(D[k]);return this.makeOutput(A,E.shape,"float32")},V.prototype.tan=function(E){U.assertNotComplex(E,"tan");for(var A=new Float32Array(E.size),D=this.readSync(E.dataId),k=0;k<D.length;++k)A[k]=Math.tan(D[k]);return this.makeOutput(A,E.shape,"float32")},V.prototype.asin=function(E){U.assertNotComplex(E,"asin");for(var A=new Float32Array(E.size),D=this.readSync(E.dataId),k=0;k<D.length;++k)A[k]=Math.asin(D[k]);return this.makeOutput(A,E.shape,"float32")},V.prototype.acos=function(E){U.assertNotComplex(E,"acos");for(var A=new Float32Array(E.size),D=this.readSync(E.dataId),k=0;k<D.length;++k)A[k]=Math.acos(D[k]);return this.makeOutput(A,E.shape,"float32")},V.prototype.atan=function(E){U.assertNotComplex(E,"atan");for(var A=new Float32Array(E.size),D=this.readSync(E.dataId),k=0;k<D.length;++k)A[k]=Math.atan(D[k]);return this.makeOutput(A,E.shape,"float32")},V.prototype.atan2=function(E,A){return U.assertNotComplex([E,A],"atan2"),this.broadcastedBinaryOp(E,A,E.dtype,function(D,k){return Math.atan2(D,k)})},V.prototype.sinh=function(E){U.assertNotComplex(E,"sinh");for(var A=new Float32Array(E.size),D=this.readSync(E.dataId),k=0;k<D.length;++k)A[k]=Math.sinh(D[k]);return this.makeOutput(A,E.shape,"float32")},V.prototype.cosh=function(E){U.assertNotComplex(E,"cosh");for(var A=new Float32Array(E.size),D=this.readSync(E.dataId),k=0;k<D.length;++k)A[k]=Math.cosh(D[k]);return this.makeOutput(A,E.shape,"float32")},V.prototype.tanh=function(E){U.assertNotComplex(E,"tanh");for(var A=new Float32Array(E.size),D=this.readSync(E.dataId),k=0;k<D.length;++k)A[k]=x.tanh(D[k]);return this.makeOutput(A,E.shape,"float32")},V.prototype.asinh=function(E){U.assertNotComplex(E,"asinh");for(var A=new Float32Array(E.size),D=this.readSync(E.dataId),k=0;k<D.length;++k)A[k]=Math.asinh(D[k]);return this.makeOutput(A,E.shape,"float32")},V.prototype.acosh=function(E){U.assertNotComplex(E,"acosh");for(var A=new Float32Array(E.size),D=this.readSync(E.dataId),k=0;k<D.length;++k)A[k]=Math.acosh(D[k]);return this.makeOutput(A,E.shape,"float32")},V.prototype.atanh=function(E){U.assertNotComplex(E,"atanh");for(var A=new Float32Array(E.size),D=this.readSync(E.dataId),k=0;k<D.length;++k)A[k]=Math.atanh(D[k]);return this.makeOutput(A,E.shape,"float32")},V.prototype.erf=function(E){U.assertNotComplex(E,"erf");for(var A=new Float32Array(E.size),D=this.readSync(E.dataId),k=u.ERF_P,B=u.ERF_A1,I=u.ERF_A2,O=u.ERF_A3,M=u.ERF_A4,L=u.ERF_A5,K=0;K<D.length;++K){var Y=Math.sign(D[K]),ae=Math.abs(D[K]),z=1/(1+k*ae);A[K]=Y*(1-((((L*z+M)*z+O)*z+I)*z+B)*z*Math.exp(-ae*ae))}return this.makeOutput(A,E.shape,"float32")},V.prototype.step=function(E,A){A===void 0&&(A=0),U.assertNotComplex(E,"step");for(var D=new Float32Array(E.size),k=this.readSync(E.dataId),B=0;B<k.length;++B){var I=k[B];isNaN(I)?D[B]=NaN:D[B]=I>0?1:A}return this.makeOutput(D,E.shape,"float32")},V.prototype.fusedConv2d=function(E){var A=E.input,D=E.filter,k=E.convInfo,B=E.bias,I=E.activation,O=E.preluActivationWeights,M=this.conv2d(A,D,k);return B&&(M=this.add(M,B)),I&&(M=oe(this,M,I,O)),M},V.prototype.conv2d=function(E,A,D){U.assertNotComplex([E,A],"conv2d");for(var k=D.filterHeight,B=D.filterWidth,I=D.dilationHeight,O=D.dilationWidth,M=D.padInfo.left,L=D.padInfo.top,K=D.dataFormat==="channelsLast",Y=v.buffer(D.outShape,E.dtype),ae=E.strides[0],z=K?E.strides[1]:E.strides[2],$=K?E.strides[2]:1,Q=K?1:E.strides[1],q=Y.strides[0],X=K?Y.strides[1]:Y.strides[2],Z=K?Y.strides[2]:1,ie=K?1:Y.strides[1],ue=this.readSync(E.dataId),pe=this.readSync(A.dataId),G=Y.values,te=0;te<D.batchSize;++te)for(var le=te*ae,de=te*q,ge=0;ge<D.outHeight;++ge)for(var ye=de+ge*X,be=ge*D.strideHeight-L,we=0;we<k;we++){var Ee=be+we*I;if(!(Ee<0||Ee>=D.inHeight))for(var De=we*A.strides[0],Te=le+Ee*z,xe=0;xe<D.outWidth;++xe)for(var Ce=ye+xe*Z,Ne=xe*D.strideWidth-M,Oe=0;Oe<B;Oe++){var Ie=Ne+Oe*O;if(!(Ie<0||Ie>=D.inWidth))for(var Ge=De+Oe*A.strides[1],Ye=Te+Ie*$,je=Ge,Je=0;Je<D.inChannels;++Je){for(var er=ue[Ye+Je*Q],Xe=0;Xe<D.outChannels;++Xe)G[Ce+Xe*ie]+=er*pe[je+Xe];je+=D.outChannels}}}return Y.toTensor()},V.prototype.conv3d=function(E,A,D){for(var k=D.filterDepth,B=D.filterHeight,I=D.filterWidth,O=D.dilationDepth,M=D.dilationHeight,L=D.dilationWidth,K=D.padInfo.front,Y=D.padInfo.left,ae=D.padInfo.top,z=v.buffer(D.outShape,E.dtype),$=this.readSync(E.dataId),Q=this.readSync(A.dataId),q=z.values,X=0;X<D.batchSize;++X)for(var Z=X*E.strides[0],ie=X*z.strides[0],ue=0;ue<D.outDepth;++ue)for(var pe=ie+ue*z.strides[1],G=ue*D.strideDepth-K,te=0;te<k;te++){var le=G+te*O;if(!(le<0||le>=D.inDepth))for(var de=te*A.strides[0],ge=Z+le*E.strides[1],ye=0;ye<D.outHeight;++ye)for(var be=pe+ye*z.strides[2],we=ye*D.strideHeight-ae,Ee=0;Ee<B;Ee++){var De=we+Ee*M;if(!(De<0||De>=D.inHeight))for(var Te=de+Ee*A.strides[1],xe=ge+De*E.strides[2],Ce=0;Ce<D.outWidth;++Ce)for(var Ne=be+Ce*D.outChannels,Oe=Ce*D.strideWidth-Y,Ie=0;Ie<I;Ie++){var Ge=Oe+Ie*L;if(!(Ge<0||Ge>=D.inWidth))for(var Ye=Te+Ie*A.strides[2],je=xe+Ge*D.inChannels,Je=Ye,er=0;er<D.inChannels;++er){for(var Xe=$[je+er],rr=0;rr<D.outChannels;++rr)q[Ne+rr]+=Xe*Q[Je+rr];Je+=D.outChannels}}}}return z.toTensor()},V.prototype.conv2dDerInput=function(E,A,D){U.assertNotComplex([E,A],"conv2dDerInput");for(var k=v.buffer(D.inShape,"float32"),B=k.values,I=this.readSync(E.dataId),O=this.readSync(A.dataId),M=A.strides,L=M[0],K=M[1],Y=M[2],ae=D.batchSize,z=D.filterHeight,$=D.filterWidth,Q=D.inChannels,q=D.inHeight,X=D.inWidth,Z=D.outChannels,ie=D.outHeight,ue=D.outWidth,pe=D.strideHeight,G=D.strideWidth,te=D.dataFormat,le=z-1-D.padInfo.top,de=$-1-D.padInfo.left,ge=te==="channelsLast",ye=k.strides[0],be=ge?k.strides[1]:k.strides[2],we=ge?k.strides[2]:1,Ee=ge?1:k.strides[1],De=E.strides[0],Te=ge?E.strides[1]:E.strides[2],xe=ge?E.strides[2]:1,Ce=ge?1:E.strides[1],Ne=0;Ne<ae;++Ne)for(var Oe=0;Oe<Q;++Oe)for(var Ie=0;Ie<q;++Ie)for(var Ge=Ie-le,Ye=Math.max(0,Math.ceil(Ge/pe)),je=Math.min(ie,(z+Ge)/pe),Je=0;Je<X;++Je){for(var er=Je-de,Xe=Math.max(0,Math.ceil(er/G)),rr=Math.min(ue,($+er)/G),xr=0,hr=Ye;hr<je;++hr)for(var yr=hr*pe-Ge,fr=Xe;fr<rr;++fr)for(var wr=fr*G-er,kr=De*Ne+Te*hr+xe*fr,vr=L*(z-1-yr)+K*($-1-wr)+Y*Oe,Er=0;Er<Z;++Er){var Vr=I[kr+Ce*Er],_t=O[vr+Er];xr+=Vr*_t}var Hr=ye*Ne+be*Ie+we*Je+Ee*Oe;B[Hr]=xr}return k.toTensor()},V.prototype.conv3dDerInput=function(E,A,D){for(var k=v.buffer(D.inShape,"float32"),B=k.values,I=k.strides,O=I[0],M=I[1],L=I[2],K=I[3],Y=this.readSync(E.dataId),ae=E.strides,z=ae[0],$=ae[1],Q=ae[2],q=ae[3],X=this.readSync(A.dataId),Z=A.strides,ie=Z[0],ue=Z[1],pe=Z[2],G=Z[3],te=D.batchSize,le=D.filterDepth,de=D.filterHeight,ge=D.filterWidth,ye=D.inChannels,be=D.inDepth,we=D.inHeight,Ee=D.inWidth,De=D.outChannels,Te=D.outDepth,xe=D.outHeight,Ce=D.outWidth,Ne=D.strideDepth,Oe=D.strideHeight,Ie=D.strideWidth,Ge=le-1-D.padInfo.front,Ye=de-1-D.padInfo.top,je=ge-1-D.padInfo.left,Je=0;Je<te;++Je)for(var er=0;er<ye;++er)for(var Xe=0;Xe<be;++Xe)for(var rr=Xe-Ge,xr=Math.max(0,Math.ceil(rr/Ne)),hr=Math.min(Te,(le+rr)/Ne),yr=0;yr<we;++yr)for(var fr=yr-Ye,wr=Math.max(0,Math.ceil(fr/Oe)),kr=Math.min(xe,(de+fr)/Oe),vr=0;vr<Ee;++vr){for(var Er=vr-je,Vr=Math.max(0,Math.ceil(Er/Ie)),_t=Math.min(Ce,(ge+Er)/Ie),Hr=0,qt=xr;qt<hr;++qt)for(var $n=qt*Ne-rr,zt=wr;zt<kr;++zt)for(var bt=zt*Oe-fr,Ut=Vr;Ut<_t;++Ut)for(var jn=Ut*Ie-Er,Kn=z*Je+$*qt+Q*zt+q*Ut,Zi=ie*(le-1-$n)+ue*(de-1-bt)+pe*(ge-1-jn)+G*er,yn=0;yn<De;++yn){var nn=Y[Kn+yn],_n=X[Zi+yn];Hr+=nn*_n}B[O*Je+M*Xe+L*yr+K*vr+er]=Hr}return k.toTensor()},V.prototype.conv2dDerFilter=function(E,A,D){U.assertNotComplex([E,A],"conv2dDerFilter");for(var k=D.strideHeight,B=D.strideWidth,I=D.filterHeight,O=D.filterWidth,M=D.dataFormat==="channelsLast",L=v.buffer(D.filterShape,"float32"),K=D.padInfo.left,Y=D.padInfo.top,ae=this.bufferSync(E),z=this.bufferSync(A),$=0;$<I;++$)for(var Q=Math.max(0,Math.ceil((Y-$)/k)),q=Math.min(D.outHeight,(D.inHeight+Y-$)/k),X=0;X<O;++X)for(var Z=Math.max(0,Math.ceil((K-X)/B)),ie=Math.min(D.outWidth,(D.inWidth+K-X)/B),ue=0;ue<D.inChannels;++ue)for(var pe=0;pe<D.outChannels;++pe){for(var G=0,te=0;te<D.batchSize;++te)for(var le=Q;le<q;++le)for(var de=$+le*k-Y,ge=Z;ge<ie;++ge){var ye=X+ge*B-K;M?G+=ae.get(te,de,ye,ue)*z.get(te,le,ge,pe):G+=ae.get(te,ue,de,ye)*z.get(te,pe,le,ge)}L.set(G,$,X,ue,pe)}return L.toTensor()},V.prototype.conv3dDerFilter=function(E,A,D){for(var k=D.strideDepth,B=D.strideHeight,I=D.strideWidth,O=D.filterDepth,M=D.filterHeight,L=D.filterWidth,K=v.buffer(D.filterShape,"float32"),Y=K.values,ae=K.strides,z=ae[0],$=ae[1],Q=ae[2],q=ae[3],X=this.readSync(A.dataId),Z=A.strides,ie=Z[0],ue=Z[1],pe=Z[2],G=Z[3],te=this.readSync(E.dataId),le=E.strides,de=le[0],ge=le[1],ye=le[2],be=le[3],we=D.padInfo.front,Ee=D.padInfo.left,De=D.padInfo.top,Te=0;Te<O;++Te)for(var xe=Math.max(0,Math.ceil((we-Te)/k)),Ce=Math.min(D.outDepth,(D.inDepth+we-Te)/k),Ne=Te*z,Oe=0;Oe<M;++Oe)for(var Ie=Math.max(0,Math.ceil((De-Oe)/B)),Ge=Math.min(D.outHeight,(D.inHeight+De-Oe)/B),Ye=Oe*$+Ne,je=0;je<L;++je)for(var Je=Math.max(0,Math.ceil((Ee-je)/I)),er=Math.min(D.outWidth,(D.inWidth+Ee-je)/I),Xe=je*Q+Ye,rr=0;rr<D.inChannels;++rr)for(var xr=rr*q+Xe,hr=0;hr<D.outChannels;++hr){for(var yr=0,fr=0;fr<D.batchSize;++fr)for(var wr=fr*de,kr=fr*ie,vr=xe;vr<Ce;++vr)for(var Er=Te+vr*k-we,Vr=Er*ge+wr,_t=vr*ue+kr,Hr=Ie;Hr<Ge;++Hr)for(var qt=Oe+Hr*B-De,$n=qt*ye+Vr,zt=Hr*pe+_t,bt=Je;bt<er;++bt){var Ut=je+bt*I-Ee,jn=Ut*be+$n,Kn=bt*G+zt;yr+=te[jn+rr]*X[Kn+hr]}Y[xr+hr]=yr}return K.toTensor()},V.prototype.fusedDepthwiseConv2D=function(E){var A=E.input,D=E.filter,k=E.convInfo,B=E.bias,I=E.activation,O=E.preluActivationWeights,M=this.depthwiseConv2D(A,D,k);return B&&(M=this.add(M,B)),I&&(M=oe(this,M,I,O)),M},V.prototype.depthwiseConv2D=function(E,A,D){U.assertNotComplex([E,A],"depthwiseConv2D");for(var k=D.filterHeight,B=D.filterWidth,I=D.dilationHeight,O=D.dilationWidth,M=D.padInfo.left,L=D.padInfo.top,K=D.outChannels/D.inChannels,Y=v.buffer(D.outShape,E.dtype),ae=this.readSync(E.dataId),z=this.readSync(A.dataId),$=Y.values,Q=0;Q<D.batchSize;++Q)for(var q=Q*E.strides[0],X=Q*Y.strides[0],Z=0;Z<D.outHeight;++Z)for(var ie=X+Z*Y.strides[1],ue=Z*D.strideHeight-M,pe=0;pe<k;++pe){var G=ue+pe*I;if(!(G<0||G>=D.inHeight))for(var te=pe*A.strides[0],le=q+G*E.strides[1],de=0;de<D.outWidth;++de)for(var ge=ie+de*Y.strides[2],ye=de*D.strideWidth-L,be=0;be<B;++be){var we=ye+be*O;if(!(we<0||we>=D.inWidth))for(var Ee=te+be*A.strides[1],De=le+we*D.inChannels,Te=ge,xe=Ee,Ce=0;Ce<D.inChannels;++Ce){for(var Ne=ae[De+Ce],Oe=0;Oe<K;++Oe)$[Te+Oe]+=Ne*z[xe+Oe];Te+=K,xe+=K}}}return Y.toTensor()},V.prototype.depthwiseConv2DDerInput=function(E,A,D){U.assertNotComplex([E,A],"depthwiseConv2DDerInput");for(var k=v.buffer(D.inShape,"float32"),B=k.values,I=k.strides,O=I[0],M=I[1],L=I[2],K=this.readSync(E.dataId),Y=E.strides,ae=Y[0],z=Y[1],$=Y[2],Q=this.readSync(A.dataId),q=A.strides,X=q[0],Z=q[1],ie=q[2],ue=D.batchSize,pe=D.filterHeight,G=D.filterWidth,te=D.inChannels,le=D.inHeight,de=D.inWidth,ge=D.outChannels,ye=D.outHeight,be=D.outWidth,we=D.strideHeight,Ee=D.strideWidth,De=pe-1-D.padInfo.top,Te=G-1-D.padInfo.left,xe=ge/te,Ce=0;Ce<ue;++Ce)for(var Ne=0;Ne<te;++Ne)for(var Oe=0;Oe<le;++Oe)for(var Ie=Oe-De,Ge=Math.max(0,Math.ceil(Ie/we)),Ye=Math.min(ye,(pe+Ie)/we),je=0;je<de;++je){for(var Je=je-Te,er=Math.max(0,Math.ceil(Je/Ee)),Xe=Math.min(be,(G+Je)/Ee),rr=0,xr=Ge;xr<Ye;++xr)for(var hr=xr*we-Ie,yr=er;yr<Xe;++yr)for(var fr=yr*Ee-Je,wr=ae*Ce+z*xr+$*yr,kr=X*(pe-1-hr)+Z*(G-1-fr)+ie*Ne,vr=0;vr<xe;++vr){var Er=Ne*xe+vr,Vr=K[wr+Er],_t=Q[kr+vr];rr+=Vr*_t}B[O*Ce+M*Oe+L*je+Ne]=rr}return k.toTensor()},V.prototype.depthwiseConv2DDerFilter=function(E,A,D){U.assertNotComplex([E,A],"depthwiseConv2DDerFilter");for(var k=D.strideHeight,B=D.strideWidth,I=D.filterHeight,O=D.filterWidth,M=v.buffer(D.filterShape,"float32"),L=D.padInfo.left,K=D.padInfo.top,Y=D.outChannels/D.inChannels,ae=this.bufferSync(E),z=this.bufferSync(A),$=0;$<I;++$)for(var Q=Math.max(0,Math.ceil((K-$)/k)),q=Math.min(D.outHeight,(D.inHeight+K-$)/k),X=0;X<O;++X)for(var Z=Math.max(0,Math.ceil((L-X)/B)),ie=Math.min(D.outWidth,(D.inWidth+L-X)/B),ue=0;ue<D.outChannels;++ue){for(var pe=Math.trunc(ue/Y),G=ue%Y,te=0,le=0;le<D.batchSize;++le)for(var de=Q;de<q;++de)for(var ge=$+de*k-K,ye=Z;ye<ie;++ye){var be=X+ye*B-L;te+=ae.get(le,ge,be,pe)*z.get(le,de,ye,ue)}M.set(te,$,X,pe,G)}return M.toTensor()},V.prototype.tile=function(E,A){return U.assertNotComplex(E,"tile"),W.tile(this.bufferSync(E),A)},V.prototype.pad=function(E,A,D){U.assertNotComplex(E,"pad");var k=A.map(function(Y,ae){return Y[0]+E.shape[ae]+Y[1]}),B=A.map(function(Y){return Y[0]}),I=this.bufferSync(E),O=v.buffer(k,E.dtype);D!==0&&O.values.fill(D);for(var M=0;M<E.size;M++){var L=I.indexToLoc(M),K=L.map(function(Y,ae){return Y+B[ae]});O.set.apply(O,[I.get.apply(I,L)].concat(K))}return O.toTensor()},V.prototype.transpose=function(E,A){U.assertNotComplex(E,"transpose");for(var D=new Array(E.rank),k=0;k<D.length;k++)D[k]=E.shape[A[k]];for(var B=this.readSync(E.dataId),I=g.buffer(D,E.dtype),O=this.bufferSync(E),k=0;k<E.size;++k){for(var M=O.indexToLoc(k),L=new Array(M.length),K=0;K<L.length;K++)L[K]=M[A[K]];var Y=I.locToIndex(L);I.values[Y]=B[k]}return I.toTensor()},V.prototype.gather=function(E,A,D){U.assertNotComplex([E,A],"gather");var k=E.shape.slice(),B=this.readSync(A.dataId);k[D]=B.length;for(var I=g.buffer(k,E.dtype),O=this.bufferSync(E),M=0;M<I.size;++M){var L=I.indexToLoc(M),K=L.slice();K[D]=B[L[D]];var Y=O.locToIndex(K);I.values[M]=O.values[Y]}return I.toTensor()},V.prototype.batchToSpaceND=function(E,A,D){U.assertNotComplex([E],"batchToSpaceND");var k=A.reduce(function(K,Y){return K*Y}),B=l.getReshaped(E.shape,A,k),I=l.getPermuted(B.length,A.length),O=l.getReshapedPermuted(E.shape,A,k),M=l.getSliceBeginCoords(D,A.length),L=l.getSliceSize(O,D,A.length);return E.reshape(B).transpose(I).reshape(O).slice(M,L)},V.prototype.spaceToBatchND=function(E,A,D){U.assertNotComplex([E],"spaceToBatchND");var k=A.reduce(function(Y,ae){return Y*ae}),B=[[0,0]];B.push.apply(B,D);for(var I=1+A.length;I<E.shape.length;++I)B.push([0,0]);var O=E.pad(B),M=l.getReshaped(O.shape,A,k,!1),L=l.getPermuted(M.length,A.length,!1),K=l.getReshapedPermuted(O.shape,A,k,!1);return O.reshape(M).transpose(L).reshape(K)},V.prototype.pool=function(E,A,D){U.assertNotComplex(E,"pool");for(var k=A.strideHeight,B=A.strideWidth,I=A.dilationHeight,O=A.dilationWidth,M=A.effectiveFilterHeight,L=A.effectiveFilterWidth,K=A.padInfo.top,Y=A.padInfo.left,ae=D==="max"?Number.NEGATIVE_INFINITY:Number.POSITIVE_INFINITY,z=this.readSync(E.dataId),$=v.buffer(A.outShape,E.dtype),Q=$.values,q=A.outShape[1]*A.outShape[2]*A.outShape[3],X=A.outShape[2]*A.outShape[3],Z=A.outShape[3],ie=0;ie<A.batchSize;++ie)for(var ue=ie*q,pe=ie*E.strides[0],G=0;G<A.inChannels;++G)for(var te=0;te<A.outHeight;++te)for(var le=te*k-K,de=Math.max(0,le),ge=Math.min(A.inHeight,M+le),ye=ue+te*X,be=0;be<A.outWidth;++be){for(var we=be*B-Y,Ee=Math.max(0,we),De=Math.min(A.inWidth,L+we),Te=ae,xe=0,Ce=0,Ne=de;Ne<ge;Ne+=I){for(var Oe=pe+Ne*E.strides[1],Ie=Ee;Ie<De;Ie+=O){var Ge=Oe+Ie*E.strides[2],Ye=z[Ge+G];D==="max"&&Ye>Te?Te=Ye:D==="avg"&&(xe+=Ye,Ce++)}if(isNaN(Te))break}var je=ye+be*Z+G;Q[je]=D==="avg"?xe/Ce:Te}return $.toTensor()},V.prototype.maxPool=function(E,A){return this.pool(E,A,"max")},V.prototype.maxPoolPositions=function(E,A){for(var D=v.buffer(A.outShape,"int32"),k=A.strideHeight,B=A.strideWidth,I=A.dilationHeight,O=A.dilationWidth,M=A.effectiveFilterHeight,L=A.effectiveFilterWidth,K=A.padInfo.top,Y=A.padInfo.left,ae=this.bufferSync(E),z=0;z<A.batchSize;++z)for(var $=0;$<A.inChannels;++$)for(var Q=0;Q<A.outHeight;++Q){for(var q=Q*k-K,X=q;X<0;)X+=I;for(var Z=Math.min(A.inHeight,M+q),ie=0;ie<A.outWidth;++ie){for(var ue=ie*B-Y,pe=ue;pe<0;)pe+=O;for(var G=Math.min(A.inWidth,L+ue),te=Number.NEGATIVE_INFINITY,le=-1,de=X;de<Z;de+=I)for(var ge=de-q,ye=pe;ye<G;ye+=O){var be=ye-ue,we=ae.get(z,de,ye,$);we>te&&(te=we,le=ge*L+be)}D.set(le,z,Q,ie,$)}}return D.toTensor()},V.prototype.maxPoolBackprop=function(E,A,D,k){U.assertNotComplex([A,D],"maxPoolBackprop");for(var B=this.maxPoolPositions(A,k),I=k.strideHeight,O=k.strideWidth,M=k.dilationHeight,L=k.dilationWidth,K=k.effectiveFilterHeight,Y=k.effectiveFilterWidth,ae=Y-1-k.padInfo.left,z=K-1-k.padInfo.top,$=v.buffer(A.shape,"float32"),Q=this.bufferSync(B),q=this.bufferSync(E),X=0;X<k.batchSize;++X)for(var Z=0;Z<k.inChannels;++Z)for(var ie=0;ie<k.inHeight;++ie)for(var ue=0;ue<k.inWidth;++ue){for(var pe=ie-z,G=ue-ae,te=0,le=0;le<K;le+=M){var de=(pe+le)/I;if(!(de<0||de>=k.outHeight||Math.floor(de)!==de))for(var ge=0;ge<Y;ge+=L){var ye=(G+ge)/O;if(!(ye<0||ye>=k.outWidth||Math.floor(ye)!==ye)){var be=K*Y-1-Q.get(X,de,ye,Z),we=le*Y+ge,Ee=be===we?1:0;if(Ee!==0){var De=q.get(X,de,ye,Z);te+=De*Ee}}}}$.set(te,X,ie,ue,Z)}return $.toTensor()},V.prototype.avgPoolBackprop=function(E,A,D){U.assertNotComplex([E,A],"avgPoolBackprop");for(var k=D.strideHeight,B=D.strideWidth,I=D.filterHeight,O=D.filterWidth,M=D.dilationHeight,L=D.dilationWidth,K=D.effectiveFilterHeight,Y=D.effectiveFilterWidth,ae=Y-1-D.padInfo.left,z=K-1-D.padInfo.top,$=v.buffer(A.shape,"float32"),Q=1/(I*O),q=this.bufferSync(E),X=0;X<D.batchSize;++X)for(var Z=0;Z<D.inChannels;++Z)for(var ie=0;ie<D.inHeight;++ie)for(var ue=0;ue<D.inWidth;++ue){for(var pe=ie-z,G=ue-ae,te=0,le=0;le<K;le+=M){var de=(pe+le)/k;if(!(de<0||de>=D.outHeight||Math.floor(de)!==de))for(var ge=0;ge<Y;ge+=L){var ye=(G+ge)/B;if(!(ye<0||ye>=D.outWidth||Math.floor(ye)!==ye)){var be=q.get(X,de,ye,Z);te+=be}}}$.set(te*Q,X,ie,ue,Z)}return $.toTensor()},V.prototype.pool3d=function(E,A,D){U.assertNotComplex(E,"pool3d");for(var k=A.strideDepth,B=A.strideHeight,I=A.strideWidth,O=A.dilationDepth,M=A.dilationHeight,L=A.dilationWidth,K=A.effectiveFilterDepth,Y=A.effectiveFilterHeight,ae=A.effectiveFilterWidth,z=A.padInfo.front,$=A.padInfo.top,Q=A.padInfo.left,q=D==="max"?Number.NEGATIVE_INFINITY:Number.POSITIVE_INFINITY,X=this.readSync(E.dataId),Z=v.buffer(A.outShape,E.dtype),ie=Z.values,ue=A.outShape[1]*A.outShape[2]*A.outShape[3]*A.outShape[4],pe=A.outShape[2]*A.outShape[3]*A.outShape[4],G=A.outShape[3]*A.outShape[4],te=A.outShape[4],le=0;le<A.batchSize;++le)for(var de=le*ue,ge=le*E.strides[0],ye=0;ye<A.inChannels;++ye)for(var be=0;be<A.outDepth;++be){for(var we=be*k-z,Ee=we;Ee<0;)Ee+=O;for(var De=Math.min(A.inDepth,K+we),Te=de+be*pe,xe=0;xe<A.outHeight;++xe){for(var Ce=xe*B-$,Ne=Ce;Ne<0;)Ne+=M;for(var Oe=Math.min(A.inHeight,Y+Ce),Ie=Te+xe*G,Ge=0;Ge<A.outWidth;++Ge){for(var Ye=Ge*I-Q,je=Ye;je<0;)je+=L;for(var Je=Math.min(A.inWidth,ae+Ye),er=Ie+Ge*te,Xe=q,rr=0,xr=0,hr=Ee;hr<De;hr+=O){for(var yr=ge+hr*E.strides[1],fr=Ne;fr<Oe;fr+=M){for(var wr=yr+fr*E.strides[2],kr=je;kr<Je;kr+=L){var vr=wr+kr*E.strides[3],Er=X[vr+ye];if(D==="max"&&Er>Xe?Xe=Er:D==="avg"&&(rr+=Er,xr++),isNaN(Xe))break}if(isNaN(Xe))break}if(isNaN(Xe))break}var Vr=er+ye;ie[Vr]=D==="avg"?rr/xr:Xe}}}return Z.toTensor()},V.prototype.avgPool3d=function(E,A){return U.assertNotComplex(E,"avgPool3d"),this.pool3d(E,A,"avg").toFloat()},V.prototype.avgPool3dBackprop=function(E,A,D){U.assertNotComplex([E,A],"avgPool3dBackprop");for(var k=D.strideDepth,B=D.strideHeight,I=D.strideWidth,O=D.filterDepth,M=D.filterHeight,L=D.filterWidth,K=D.dilationDepth,Y=D.dilationHeight,ae=D.dilationWidth,z=D.effectiveFilterDepth,$=D.effectiveFilterHeight,Q=D.effectiveFilterWidth,q=z-1-D.padInfo.front,X=Q-1-D.padInfo.left,Z=$-1-D.padInfo.top,ie=v.buffer(A.shape,"float32"),ue=1/(O*M*L),pe=this.bufferSync(E),G=0;G<D.batchSize;++G)for(var te=0;te<D.inChannels;++te)for(var le=0;le<D.inDepth;++le)for(var de=0;de<D.inHeight;++de)for(var ge=0;ge<D.inWidth;++ge){for(var ye=le-q,be=de-Z,we=ge-X,Ee=0,De=0;De<z;De+=K){var Te=(ye+De)/k;if(!(Te<0||Te>=D.outDepth||Math.floor(Te)!==Te))for(var xe=0;xe<$;xe+=Y){var Ce=(be+xe)/B;if(!(Ce<0||Ce>=D.outHeight||Math.floor(Ce)!==Ce))for(var Ne=0;Ne<Q;Ne+=ae){var Oe=(we+Ne)/I;if(!(Oe<0||Oe>=D.outWidth||Math.floor(Oe)!==Oe)){var Ie=pe.get(G,Te,Ce,Oe,te);Ee+=Ie}}}}ie.set(Ee*ue,G,le,de,ge,te)}return ie.toTensor()},V.prototype.maxPool3d=function(E,A){return U.assertNotComplex(E,"maxPool3d"),this.pool3d(E,A,"max").toFloat()},V.prototype.maxPool3dPositions=function(E,A){for(var D=v.buffer(A.outShape,"int32"),k=A.strideDepth,B=A.strideHeight,I=A.strideWidth,O=A.dilationDepth,M=A.dilationHeight,L=A.dilationWidth,K=A.effectiveFilterDepth,Y=A.effectiveFilterHeight,ae=A.effectiveFilterWidth,z=A.padInfo.front,$=A.padInfo.top,Q=A.padInfo.left,q=this.bufferSync(E),X=0;X<A.batchSize;++X)for(var Z=0;Z<A.inChannels;++Z)for(var ie=0;ie<A.outDepth;++ie){for(var ue=ie*k-z,pe=ue;pe<0;)pe+=O;for(var G=Math.min(A.inDepth,K+ue),te=0;te<A.outHeight;++te){for(var le=te*B-$,de=le;de<0;)de+=M;for(var ge=Math.min(A.inHeight,Y+le),ye=0;ye<A.outWidth;++ye){for(var be=ye*I-Q,we=be;we<0;)we+=L;for(var Ee=Math.min(A.inWidth,ae+be),De=Number.NEGATIVE_INFINITY,Te=-1,xe=pe;xe<G;xe+=O)for(var Ce=xe-ue,Ne=de;Ne<ge;Ne+=M)for(var Oe=Ne-le,Ie=we;Ie<Ee;Ie+=L){var Ge=Ie-be,Ye=q.get(X,xe,Ne,Ie,Z);Ye>=De&&(De=Ye,Te=Ce*Y*ae+Oe*Y+Ge)}D.set(Te,X,ie,te,ye,Z)}}}return D.toTensor()},V.prototype.maxPool3dBackprop=function(E,A,D,k){U.assertNotComplex([A,D],"maxPool3dBackprop");for(var B=this.maxPool3dPositions(A,k),I=k.strideDepth,O=k.strideHeight,M=k.strideWidth,L=k.dilationDepth,K=k.dilationHeight,Y=k.dilationWidth,ae=k.effectiveFilterDepth,z=k.effectiveFilterHeight,$=k.effectiveFilterWidth,Q=ae-1-k.padInfo.front,q=$-1-k.padInfo.left,X=z-1-k.padInfo.top,Z=v.buffer(A.shape,"float32"),ie=this.bufferSync(B),ue=this.bufferSync(E),pe=0;pe<k.batchSize;++pe)for(var G=0;G<k.inChannels;++G)for(var te=0;te<k.inDepth;++te)for(var le=0;le<k.inHeight;++le)for(var de=0;de<k.inWidth;++de){for(var ge=te-Q,ye=le-X,be=de-q,we=0,Ee=0;Ee<ae;Ee+=L){var De=(ge+Ee)/I;if(!(De<0||De>=k.outDepth||Math.floor(De)!==De))for(var Te=0;Te<z;Te+=K){var xe=(ye+Te)/O;if(!(xe<0||xe>=k.outHeight||Math.floor(xe)!==xe))for(var Ce=0;Ce<$;Ce+=Y){var Ne=(be+Ce)/M;if(!(Ne<0||Ne>=k.outWidth||Math.floor(Ne)!==Ne)){var Oe=ae*z*$-1-ie.get(pe,De,xe,Ne,G),Ie=Ee*z*$+Te*$+Ce,Ge=Oe===Ie?1:0;if(Ge!==0){var Ye=ue.get(pe,De,xe,Ne,G);we+=Ye*Ge}}}}}Z.set(we,pe,te,le,de,G)}return Z.toTensor()},V.prototype.cast=function(E,A){return T.castTensor(E,A,this)},V.prototype.reshape=function(E,A){return T.reshapeTensor(E,A)},V.prototype.avgPool=function(E,A){return U.assertNotComplex(E,"avgPool"),this.pool(E,A,"avg").toFloat()},V.prototype.resizeBilinear=function(E,A,D,k){U.assertNotComplex(E,"resizeBilinear");for(var B=E.shape,I=B[0],O=B[1],M=B[2],L=B[3],K=this.readSync(E.dataId),Y=new Float32Array(x.sizeFromShape([I,A,D,L])),ae=[k&&A>1?O-1:O,k&&D>1?M-1:M],z=[k&&A>1?A-1:A,k&&D>1?D-1:D],$=0,Q=ae[0]/z[0],q=ae[1]/z[1],X=0;X<I;X++)for(var Z=0;Z<A;Z++)for(var ie=Q*Z,ue=Math.floor(ie),pe=ie-ue,G=Math.min(O-1,Math.ceil(ie)),te=X*E.strides[0]+ue*E.strides[1],le=X*E.strides[0]+G*E.strides[1],de=0;de<D;de++)for(var ge=q*de,ye=Math.floor(ge),be=ge-ye,we=Math.min(M-1,Math.ceil(ge)),Ee=te+ye*E.strides[2],De=le+ye*E.strides[2],Te=te+we*E.strides[2],xe=le+we*E.strides[2],Ce=0;Ce<L;Ce++){var Ne=K[Ee+Ce],Oe=K[De+Ce],Ie=K[Te+Ce],Ge=K[xe+Ce],Ye=Ne+(Ie-Ne)*be,je=Oe+(Ge-Oe)*be,Je=Ye+(je-Ye)*pe;Y[$++]=Je}return v.tensor(Y,[I,A,D,L])},V.prototype.resizeBilinearBackprop=function(E,A,D){U.assertNotComplex([E,A],"resizeBilinearBackprop");for(var k=A.shape,B=k[0],I=k[1],O=k[2],M=k[3],L=E.shape,K=L[1],Y=L[2],ae=new Float32Array(B*I*O*M),z=[D&&K>1?I-1:I,D&&Y>1?O-1:O],$=[D&&K>1?K-1:K,D&&Y>1?Y-1:Y],Q=z[0]/$[0],q=z[1]/$[1],X=this.readSync(E.dataId),Z=0,ie=0;ie<B;ie++)for(var ue=ie*A.strides[0],pe=0;pe<K;pe++)for(var G=pe*Q,te=Math.floor(G),le=Math.min(Math.ceil(G),I-1),de=ue+te*A.strides[1],ge=ue+le*A.strides[1],ye=G-te,be=1-ye,we=0;we<Y;we++)for(var Ee=we*q,De=Math.floor(Ee),Te=Math.min(Math.ceil(Ee),O-1),xe=Ee-De,Ce=1-xe,Ne=de+De*A.strides[2],Oe=de+Te*A.strides[2],Ie=ge+De*A.strides[2],Ge=ge+Te*A.strides[2],Ye=be*Ce,je=be*xe,Je=ye*Ce,er=ye*xe,Xe=0;Xe<M;Xe++){var rr=X[Z++];ae[Ne+Xe]+=rr*Ye,ae[Oe+Xe]+=rr*je,ae[Ie+Xe]+=rr*Je,ae[Ge+Xe]+=rr*er}return v.tensor4d(ae,[B,O,I,M],A.dtype)},V.prototype.resizeNearestNeighbor=function(E,A,D,k){U.assertNotComplex(E,"resizeNearestNeighbor");for(var B=E.shape,I=B[0],O=B[1],M=B[2],L=B[3],K=this.readSync(E.dataId),Y=new Float32Array(I*A*D*L),ae=[k&&A>1?O-1:O,k&&D>1?M-1:M],z=[k&&A>1?A-1:A,k&&D>1?D-1:D],$=ae[0]/z[0],Q=ae[1]/z[1],q=0,X=0;X<I;X++)for(var Z=X*E.strides[0],ie=0;ie<A;ie++)for(var ue=$*ie,pe=Math.min(O-1,k?Math.round(ue):Math.floor(ue)),G=Z+pe*E.strides[1],te=0;te<D;te++)for(var le=Q*te,de=Math.min(M-1,k?Math.round(le):Math.floor(le)),ge=G+de*E.strides[2],ye=0;ye<L;ye++){var be=K[ge+ye];Y[q++]=be}return v.tensor(Y,[I,A,D,L],E.dtype)},V.prototype.resizeNearestNeighborBackprop=function(E,A,D){U.assertNotComplex([E,A],"resizeNearestNeighborBackprop");for(var k=A.shape,B=k[0],I=k[1],O=k[2],M=k[3],L=E.shape,K=L[1],Y=L[2],ae=new Float32Array(B*I*O*M),z=this.readSync(E.dataId),$=[D&&K>1?I-1:I,D&&Y>1?O-1:O],Q=[D&&K>1?K-1:K,D&&Y>1?Y-1:Y],q=$[0]/Q[0],X=$[1]/Q[1],Z=1/q,ie=1/X,ue=Math.ceil(Z)*2+2,pe=Math.ceil(ie)*2+2,G=0;G<B;G++)for(var te=G*A.strides[0],le=0;le<I;le++)for(var de=te+le*A.strides[1],ge=Math.floor(le*Z),ye=Math.floor(ge-ue/2),be=0;be<O;be++)for(var we=de+be*A.strides[2],Ee=Math.floor(be*ie),De=Math.floor(Ee-pe/2),Te=0;Te<M;Te++){for(var xe=0,Ce=0;Ce<ue;Ce++){var Ne=Ce+ye;if(!(Ne<0||Ne>=K)){var Oe=te+Ne*E.strides[1],Ie=Ne*q,Ge=Math.min(I-1,D?Math.round(Ie):Math.floor(Ie));if(le===Ge)for(var Ye=0;Ye<pe;Ye++){var je=Ye+De;if(!(je<0||je>=Y)){var Je=Oe+je*E.strides[2],er=je*X,Xe=Math.min(O-1,D?Math.round(er):Math.floor(er));be===Xe&&(xe+=z[Je+Te])}}}}ae[we+Te]=xe}return v.tensor4d(ae,A.shape,A.dtype)},V.prototype.batchNormalization=function(E,A,D,k,B,I){U.assertNotComplex([E,A,D,B,I],"batchNorm");for(var O=this.readSync(E.dataId),M=this.readSync(A.dataId),L=this.readSync(D.dataId),K=B?this.readSync(B.dataId):new Float32Array([1]),Y=I?this.readSync(I.dataId):new Float32Array([0]),ae=new Float32Array(O.length),z=Y.length,$=K.length,Q=L.length,q=M.length,X=0,Z=0,ie=0,ue=0,pe=0;pe<O.length;++pe)ae[pe]=Y[X++]+(O[pe]-M[Z++])*K[ie++]/Math.sqrt(L[ue++]+k),X>=z&&(X=0),Z>=q&&(Z=0),ie>=$&&(ie=0),ue>=Q&&(ue=0);return g.tensor4d(ae,E.shape)},V.prototype.localResponseNormalization4D=function(E,A,D,k,B){U.assertNotComplex(E,"localResponseNormalization4D");var I=E.shape[3],O=I-1,M=this.readSync(E.dataId),L=E.size,K=new Float32Array(L);function Y(Q){for(var q=Q%I,X=Q-q+Math.max(0,q-A),Z=Q-q+Math.min(q+A,O),ie=0;X<=Z;X++){var ue=M[X];ie+=ue*ue}return ie}for(var ae=0;ae<L;ae++){var z=Y(ae),$=M[ae]*Math.pow(D+k*z,-B);K[ae]=$}return v.tensor4d(K,E.shape)},V.prototype.LRNGrad=function(E,A,D,k,B,I,O){U.assertNotComplex(E,"LRNGrad");for(var M=E.shape[3],L=this.readSync(E.dataId),K=this.readSync(A.dataId),Y=this.readSync(D.dataId),ae=new Float32Array(E.size),z=E.size,$=0;$<z;$++){for(var Q=$%M,q=$-Q+Math.max(0,Q-k),X=$-Q+Math.min(M,Q+k+1),Z=0,ie=q;ie<X;ie++)Z+=Math.pow(K[ie],2);Z=I*Z+B;for(var ie=q;ie<X;ie++){var ue=-2*I*O*K[ie]*Y[$]/Z;$===ie&&(ue+=Math.pow(Z,-O)),ue*=L[$],ae[ie]+=ue}}return v.tensor4d(ae,E.shape)},V.prototype.multinomial=function(E,A,D,k){U.assertNotComplex(E,"multinomial");for(var B=A?E:v.softmax(E),I=B.shape[0],O=B.shape[1],M=v.zeros([I,D],"int32"),L=this.readSync(M.dataId),K=this.readSync(B.dataId),Y=0;Y<I;++Y){var ae=Y*O,z=new Float32Array(O-1);z[0]=K[ae];for(var $=1;$<z.length;++$)z[$]=z[$-1]+K[ae+$];for(var Q=e.alea(k.toString()),q=Y*D,X=0;X<D;++X){var Z=Q();L[q+X]=z.length;for(var ie=0;ie<z.length;ie++)if(Z<z[ie]){L[q+X]=ie;break}}}return M},V.prototype.oneHot=function(E,A,D,k){U.assertNotComplex(E,"oneHot");var B=new Float32Array(E.size*A);B.fill(k);for(var I=this.readSync(E.dataId),O=0;O<E.size;++O)I[O]>=0&&I[O]<A&&(B[O*A+I[O]]=D);return v.tensor2d(B,[E.size,A],"int32")},V.prototype.nonMaxSuppression=function(E,A,D,k,B){U.assertNotComplex(E,"nonMaxSuppression");var I=this.readSync(E.dataId),O=this.readSync(A.dataId);return R.nonMaxSuppressionV3(I,O,D,k,B)},V.prototype.fft=function(E){return this.fftBatch(E,!1)},V.prototype.ifft=function(E){return this.fftBatch(E,!0)},V.prototype.fftBatch=function(E,A){for(var D=E.shape[0],k=E.shape[1],B=v.buffer(E.shape,"float32"),I=v.buffer(E.shape,"float32"),O=v.real(E).as2D(D,k),M=v.imag(E).as2D(D,k),L=0;L<D;L++)for(var K=O.slice([L,0],[1,k]),Y=M.slice([L,0],[1,k]),ae=v.complex(K,Y),z=this.readSync(this.fftImpl(ae,A).dataId),$=0;$<k;$++){var Q=C.getComplexWithIndex(z,$);B.values[L*k+$]=Q.real,I.values[L*k+$]=Q.imag}var q=v.complex(B.toTensor(),I.toTensor());return q.as2D(D,k)},V.prototype.fftImpl=function(E,A){var D=E.as1D(),k=D.size;if(this.isExponentOf2(k)){var B=this.fftRadix2(D,k,A).as2D(E.shape[0],E.shape[1]);return A&&(B=v.complex(v.real(B).div(g.scalar(k)),v.imag(B).div(g.scalar(k)))),B}else{var I=this.readSync(E.dataId),O=this.fourierTransformByMatmul(I,k,A),M=C.splitRealAndImagArrays(O);return v.complex(M.real,M.imag).as2D(E.shape[0],E.shape[1])}},V.prototype.isExponentOf2=function(E){return(E&E-1)===0},V.prototype.fftRadix2=function(E,A,D){if(A===1)return E;var k=this.readSync(E.dataId),B=A/2,I=C.complexWithEvenIndex(k),O=v.complex(I.real,I.imag).as1D(),M=C.complexWithOddIndex(k),L=v.complex(M.real,M.imag).as1D();O=this.fftRadix2(O,B,D),L=this.fftRadix2(L,B,D);var K=C.exponents(A,D),Y=v.complex(K.real,K.imag).mul(L),ae=O.add(Y),z=O.sub(Y),$=v.real(ae).concat(v.real(z)),Q=v.imag(ae).concat(v.imag(z));return v.complex($,Q).as1D()},V.prototype.fourierTransformByMatmul=function(E,A,D){for(var k=new Float32Array(A*2),B=0;B<A;B++){for(var I=0,O=0,M=0;M<A;M++){var L=C.exponent(B*M,A,D),K=C.getComplexWithIndex(E,M);I+=K.real*L.real-K.imag*L.imag,O+=K.real*L.imag+K.imag*L.real}D&&(I/=A,O/=A),C.assignToTypedArray(k,I,O,B)}return k},V.prototype.depthToSpace=function(E,A,D){x.assert(D==="NHWC",function(){return"Only NHWC dataFormat supported on CPU for depthToSpace. Got "+D}),x.assert(A>1,function(){return"blockSize should be > 1 for depthToSpace, but was: "+A});for(var k=E.shape[0],B=E.shape[1],I=E.shape[2],O=E.shape[3],M=B*A,L=I*A,K=O/(A*A),Y=this.readSync(E.dataId),ae=new Float32Array(k*M*L*K),z=0,$=0;$<k;++$)for(var Q=0;Q<M;++Q)for(var q=Math.floor(Q/A),X=Q%A,Z=0;Z<L;++Z)for(var ie=Math.floor(Z/A),ue=Z%A,pe=(X*A+ue)*K,G=0;G<K;++G){var te=G+pe,le=te+O*(ie+I*(q+B*$));ae[z++]=Y[le]}return v.tensor4d(ae,[k,M,L,K])},V.prototype.broadcastedBinaryOp=function(E,A,D,k){var B=f.assertAndGetBroadcastShape(E.shape,A.shape),I=v.buffer(B,D),O=this.readSync(E.dataId),M=this.readSync(A.dataId),L=f.getBroadcastDims(E.shape,B),K=f.getBroadcastDims(A.shape,B),Y=I.values;if(L.length+K.length===0)for(var ae=0;ae<Y.length;++ae)Y[ae]=k(O[ae%O.length],M[ae%M.length]);else for(var z=this.bufferSync(E),$=this.bufferSync(A),Q=function(q){var X=I.indexToLoc(q),Z=X.slice(-E.rank);L.forEach(function(G){return Z[G]=0});var ie=z.locToIndex(Z),ue=X.slice(-A.rank);K.forEach(function(G){return ue[G]=0});var pe=$.locToIndex(ue);Y[q]=k(O[ie],M[pe])},ae=0;ae<Y.length;++ae)Q(ae);return I.toTensor()},V.prototype.broadcastedBinaryComplexOp=function(E,A,D){var k=f.assertAndGetBroadcastShape(E.shape,A.shape),B=v.buffer(k,"float32"),I=v.buffer(k,"float32"),O=this.readSync(E.dataId),M=this.readSync(A.dataId),L=f.getBroadcastDims(E.shape,k),K=f.getBroadcastDims(A.shape,k),Y=B.values,ae=I.values;if(L.length+K.length===0)for(var z=0;z<Y.length;z++){var $=z%O.length,Q=z%M.length,q=D(O[$*2],O[$*2+1],M[Q*2],M[Q*2+1]);Y[z]=q.real,ae[z]=q.imag}else for(var X=this.bufferSync(this.data.get(E.dataId).complexTensors.real),Z=this.bufferSync(this.data.get(A.dataId).complexTensors.real),ie=function(ue){var pe=B.indexToLoc(ue),G=pe.slice(-E.rank);L.forEach(function(ye){return G[ye]=0});var te=X.locToIndex(G),le=pe.slice(-A.rank);K.forEach(function(ye){return le[ye]=0});var de=Z.locToIndex(le),ge=D(O[te*2],O[te*2+1],M[de*2],M[de*2+1]);Y[ue]=ge.real,ae[ue]=ge.imag},z=0;z<Y.length;z++)ie(z);return this.complex(B.toTensor(),I.toTensor())},V.prototype.split=function(E,A,D){return N.split(E,A,D)},V.prototype.dispose=function(){},V.prototype.floatPrecision=function(){return 32},V.prototype.epsilon=function(){return S.EPSILON_FLOAT32},V.prototype.cropAndResize=function(E,A,D,k,B,I){for(var O=E.shape,M=O[0],L=O[1],K=O[2],Y=O[3],ae=A.shape[0],z=k[0],$=k[1],Q=v.buffer([ae,z,$,Y],"float32"),q=this.readSync(A.dataId),X=this.readSync(D.dataId),Z=this.readSync(E.dataId),ie=E.strides,ue=Q.strides,pe=0;pe<ae;pe++){var G=pe*4,te=q[G],le=q[G+1],de=q[G+2],ge=q[G+3],ye=X[pe];if(!(ye>=M))for(var be=z>1?(de-te)*(L-1)/(z-1):0,we=$>1?(ge-le)*(K-1)/($-1):0,Ee=0;Ee<z;Ee++){var De=z>1?te*(L-1)+Ee*be:.5*(te+de)*(L-1);if(De<0||De>L-1){for(var Te=0;Te<$;Te++)for(var xe=0;xe<Y;xe++){var Ce=xe+Te*ue[2]+Ee*ue[1]+pe*ue[0];Q.values[Ce]=I}continue}if(B==="bilinear")for(var Ne=Math.floor(De),Oe=Math.ceil(De),Ie=De-Ne,Te=0;Te<$;Te++){var Ge=$>1?le*(K-1)+Te*we:.5*(le+ge)*(K-1);if(Ge<0||Ge>K-1){for(var xe=0;xe<Y;xe++){var Ce=xe+Te*ue[2]+Ee*ue[1]+pe*ue[0];Q.values[Ce]=I}continue}for(var Ye=Math.floor(Ge),je=Math.ceil(Ge),Je=Ge-Ye,xe=0;xe<Y;xe++){var Ce=xe+Ye*ie[2]+Ne*ie[1]+ye*ie[0],er=Z[Ce];Ce=xe+je*ie[2]+Ne*ie[1]+ye*ie[0];var Xe=Z[Ce];Ce=xe+Ye*ie[2]+Oe*ie[1]+ye*ie[0];var rr=Z[Ce];Ce=xe+je*ie[2]+Oe*ie[1]+ye*ie[0];var xr=Z[Ce],hr=er+(Xe-er)*Je,yr=rr+(xr-rr)*Je;Ce=xe+Te*ue[2]+Ee*ue[1]+pe*ue[0],Q.values[Ce]=hr+(yr-hr)*Ie}}else for(var Te=0;Te<$;++Te){var Ge=$>1?le*(K-1)+Te*we:.5*(le+ge)*(K-1);if(Ge<0||Ge>K-1){for(var xe=0;xe<Y;xe++){var Ce=xe+Te*ue[2]+Ee*ue[1]+pe*ue[0];Q.values[Ce]=I}continue}for(var fr=Math.round(Ge),wr=Math.round(De),xe=0;xe<Y;xe++){var kr=xe+fr*ie[2]+wr*ie[1]+ye*ie[0],vr=xe+Te*ue[2]+Ee*ue[1]+pe*ue[0];Q.values[vr]=Z[kr]}}}}return Q.toTensor()},V.prototype.sparseToDense=function(E,A,D,k){var B=m.calculateShapes(A,E,D),I=B.sliceRank,O=B.numUpdates,M=B.sliceSize,L=B.strides,K=B.outputSize,Y=!1;return this.scatter(E,A,D,K,M,O,I,L,k,Y)},V.prototype.gatherND=function(E,A){var D=A.shape,k=D[D.length-1],B=b.prepareAndValidate(E,A),I=B[0],O=B[1],M=B[2],L=B[3];if(O===0)return g.tensor([],I,E.dtype);for(var K=new _.TensorBuffer([O,M],E.dtype),Y=this.readSync(A.dataId),ae=this.readSync(E.dataId),z=0;z<O;z++){for(var $=[],Q=0,q=0;q<k;q++){var X=Y[z*k+q];Q+=X*L[q],$.push(X)}if(Q<0||Q>=E.size/M)throw new Error("Invalid indices: "+$+" does not index into "+E.shape);for(var Z=0;Z<M;Z++)K.values[z*M+Z]=ae[Q*M+Z]}return K.toTensor().reshape(I)},V.prototype.scatterND=function(E,A,D){var k=m.calculateShapes(A,E,D),B=k.sliceRank,I=k.numUpdates,O=k.sliceSize,M=k.strides,L=k.outputSize,K=g.scalar(0),Y=!0;return this.scatter(E,A,D,L,O,I,B,M,K,Y)},V.prototype.fill=function(E,A,D){D=D||w.inferDtype(A);var k=w.getArrayFromDType(D,w.sizeFromShape(E));return k.fill(A),t.ENGINE.makeTensor(k,E,D,this)},V.prototype.onesLike=function(E){if(E.dtype==="string")throw new Error("onesLike is not supported for string tensors");return this.fill(E.shape,1,E.dtype)},V.prototype.zerosLike=function(E){var A=w.getArrayFromDType(E.dtype,w.sizeFromShape(E.shape));return this.makeOutput(A,E.shape,E.dtype)},V.prototype.linspace=function(E,A,D){return T.linspaceImpl(E,A,D)},V.prototype.scatter=function(E,A,D,k,B,I,O,M,L,K){var Y=[k/B,B],ae=this.readSync(E.dataId),z=this.readSync(A.dataId);if(k===0)return g.tensor([],D,A.dtype);var $=new _.TensorBuffer(Y,A.dtype);$.values.fill(this.readSync(L.dataId)[0]);for(var Q=0;Q<I;Q++){for(var q=[],X=0,Z=0;Z<O;Z++){var ie=ae[Q*O+Z];q.push(ie),X+=ie*M[Z]}if(X<0||X>=k/B)throw new Error("Invalid indices: "+q+" does not index into "+D);for(var ue=0;ue<B;ue++)K?$.values[X*B+ue]+=z[Q*B+ue]:$.values[X*B+ue]=A.rank===0?z[0]:z[Q*B+ue]}return $.toTensor().reshape(D)},V})(S.KernelBackend);return tt.MathBackendCPU=se,t.ENGINE.registerBackend("cpu",function(){return new se},1),tt}var Es={},ai={},id;function Fm(){if(id)return ai;id=1;/**
 * @license
 * Copyright 2019 Google LLC. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(ai,"__esModule",{value:!0});var r=yt(),a=Ta(),n=Ui();return ai.nonMaxSuppressionV5Config={kernelName:r.NonMaxSuppressionV5,backendName:"cpu",kernelFunc:function(e){var t=e.inputs,o=e.backend,d=e.attrs,l=t,s=l.boxes,f=l.scores,c=d,i=c.maxOutputSize,u=c.iouThreshold,b=c.scoreThreshold,v=c.softNmsSigma,g=o;n.assertNotComplex(s,"NonMaxSuppressionWithScore");var m=g.data.get(s.dataId).values,y=g.data.get(f.dataId).values,h=i,_=u,p=b,x=v,w=a.nonMaxSuppressionV5(m,y,h,_,p,x),S=w.selectedIndices,T=w.selectedScores;return[S,T]}},ai}var oi={},sd;function Mm(){if(sd)return oi;sd=1;/**
 * @license
 * Copyright 2019 Google LLC. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(oi,"__esModule",{value:!0});var r=yt(),a=Ui();return oi.squareConfig={kernelName:r.Square,backendName:"cpu",kernelFunc:function(n){var e=n.inputs,t=n.backend,o=e.x,d=t;a.assertNotComplex(o,"square");for(var l=d.data.get(o.dataId).values,s=new Float32Array(l.length),f=0;f<l.length;++f){var c=l[f];s[f]=c*c}var i=d.write(s,o.shape,o.dtype);return{dataId:i,shape:o.shape,dtype:o.dtype}}},oi}var ii={},si={},ud;function Im(){if(ud)return si;ud=1;/**
 * @license
 * Copyright 2020 Google LLC. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(si,"__esModule",{value:!0});var r=zi(),a=Pe();function n(e,t,o,d,l,s){var f=r.assertAndGetBroadcastShape(e,t),c=f.length,i=a.computeStrides(f),u=a.sizeFromShape(f),b=a.getTypedArrayFromDType(l,u),v=e.length,g=t.length,m=a.computeStrides(e),y=a.computeStrides(t),h=r.getBroadcastDims(e,f),_=r.getBroadcastDims(t,f);if(h.length+_.length===0)for(var p=0;p<b.length;++p)b[p]=s(o[p%o.length],d[p%d.length]);else for(var x=function(w){var S=a.indexToLoc(w,c,i),T=S.slice(-v);h.forEach(function(W){return T[W]=0});var C=a.locToIndex(T,v,m),R=S.slice(-g);_.forEach(function(W){return R[W]=0});var N=a.locToIndex(R,g,y);b[w]=s(o[C],d[N])},p=0;p<b.length;++p)x(p);return[b,f]}return si.broadcastedBinaryOp=n,si}var cd;function Bm(){if(cd)return ii;cd=1;/**
 * @license
 * Copyright 2020 Google LLC. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(ii,"__esModule",{value:!0});var r=yt(),a=Ui(),n=Im();return ii.squaredDifferenceConfig={kernelName:r.SquaredDifference,backendName:"cpu",kernelFunc:function(e){var t=e.inputs,o=e.backend,d=t,l=d.a,s=d.b,f=o;a.assertNotComplex([l,s],r.SquaredDifference);var c=f.data.get(l.dataId).values,i=f.data.get(s.dataId).values,u=n.broadcastedBinaryOp(l.shape,s.shape,c,i,l.dtype,function(m,y){var h=m-y;return h*h}),b=u[0],v=u[1],g=f.write(b,v,l.dtype);return{dataId:g,shape:v,dtype:l.dtype}}},ii}var ld;function Lm(){if(ld)return Es;ld=1,Object.defineProperty(Es,"__esModule",{value:!0});/**
 * @license
 * Copyright 2020 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */for(var r=Wn(),a=Fm(),n=Mm(),e=Bm(),t=[a.nonMaxSuppressionV5Config,n.squareConfig,e.squaredDifferenceConfig],o=0,d=t;o<d.length;o++){var l=d[o];r.registerKernel(l)}return Es}var Ts={},ui={},ci={},fd;function Wm(){if(fd)return ci;fd=1;/**
 * @license
 * Copyright 2018 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(ci,"__esModule",{value:!0});var r=Zr(),a=(function(){function n(e){this.variableNames=["A"];var t=r.getGlslDifferences(),o=e[0],d=e[1];this.outputShape=e,this.userCode=`
      void main() {
        ivec3 coords = getOutputCoords();
        int texR = coords[0];
        int texC = coords[1];
        int depth = coords[2];
        vec2 uv = (vec2(texC, texR) + halfCR) / vec2(`+d+".0, "+o+`.0);

        vec4 values = `+t.texture2D+`(A, uv);
        float value;
        if (depth == 0) {
          value = values.r;
        } else if (depth == 1) {
          value = values.g;
        } else if (depth == 2) {
          value = values.b;
        } else if (depth == 3) {
          value = values.a;
        }

        setOutput(floor(value * 255.0 + 0.5));
      }
    `}return n})();return ci.FromPixelsProgram=a,ci}var li={},dd;function Gm(){if(dd)return li;dd=1;/**
 * @license
 * Copyright 2018 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(li,"__esModule",{value:!0});var r=Zr(),a=(function(){function n(e){this.variableNames=["A"],this.packedInputs=!1,this.packedOutput=!0;var t=r.getGlslDifferences(),o=e[0],d=e[1];this.outputShape=e,this.userCode=`
      void main() {
        ivec3 coords = getOutputCoords();
        int texR = coords[0];
        int texC = coords[1];
        int depth = coords[2];

        vec4 result = vec4(0.);

        for(int row=0; row<=1; row++) {
          for(int col=0; col<=1; col++) {
            texC = coords[1] + row;
            depth = coords[2] + col;

            vec2 uv = (vec2(texC, texR) + halfCR) /
                       vec2(`+d+".0, "+o+`.0);
            vec4 values = `+t.texture2D+`(A, uv);
            float value;
            if (depth == 0) {
              value = values.r;
            } else if (depth == 1) {
              value = values.g;
            } else if (depth == 2) {
              value = values.b;
            } else if (depth == 3) {
              value = values.a;
            }

            result[row * 2 + col] = floor(value * 255.0 + 0.5);
          }
        }

        `+t.output+` = result;
      }
    `}return n})();return li.FromPixelsPackedProgram=a,li}var hd;function qm(){if(hd)return ui;hd=1;/**
 * @license
 * Copyright 2019 Google LLC. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(ui,"__esModule",{value:!0});var r=sr(),a=yt(),n=Jr(),e=Wm(),t=Gm();ui.fromPixelsConfig={kernelName:a.FromPixels,backendName:"webgl",kernelFunc:d};var o;function d(l){var s=l.inputs,f=l.backend,c=l.attrs,i=s.pixels,u=c.numChannels,b=typeof HTMLVideoElement<"u"&&i instanceof HTMLVideoElement,v=typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement,g=b?[i.videoWidth,i.videoHeight]:[i.width,i.height],m=g[0],y=g[1],h=[y,m],_=[y,m,u];(v||b)&&(o==null&&(o=document.createElement("canvas").getContext("2d")),o.canvas.width=m,o.canvas.height=y,o.drawImage(i,0,0,m,y),i=o.canvas);var p=f.makeTensorInfo(h,"int32");f.texData.get(p.dataId).usage=n.TextureUsage.PIXELS,f.gpgpu.uploadPixelDataToTexture(f.getTexture(p.dataId),i);var x=r.env().getBool("WEBGL_PACK")?new t.FromPixelsPackedProgram(_):new e.FromPixelsProgram(_),w=f.runWebGLProgram(x,[p],"int32");return f.disposeData(p.dataId),w}return ui}var fi={},vd;function zm(){if(vd)return fi;vd=1;/**
 * @license
 * Copyright 2019 Google LLC. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(fi,"__esModule",{value:!0});var r=yt(),a=Hs(),n=Ta();return fi.nonMaxSuppressionV5Config={kernelName:r.NonMaxSuppressionV5,backendName:"webgl",kernelFunc:function(e){var t=e.inputs,o=e.backend,d=e.attrs;a.warn("tf.nonMaxSuppression() in webgl locks the UI thread. Call tf.nonMaxSuppressionAsync() instead");var l=t,s=l.boxes,f=l.scores,c=d,i=c.maxOutputSize,u=c.iouThreshold,b=c.scoreThreshold,v=c.softNmsSigma,g=o,m=g.readSync(s.dataId),y=g.readSync(f.dataId),h=i,_=u,p=b,x=v,w=n.nonMaxSuppressionV5(m,y,h,_,p,x),S=w.selectedIndices,T=w.selectedScores;return[S,T]}},fi}var di={},pd;function Um(){if(pd)return di;pd=1;/**
 * @license
 * Copyright 2019 Google LLC. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(di,"__esModule",{value:!0});var r=yt(),a=Is();return di.squareConfig={kernelName:r.Square,backendName:"webgl",kernelFunc:function(n){var e=n.inputs,t=n.backend,o=e.x,d=t,l=new a.UnaryOpProgram(o.shape,a.SQUARE);return d.runWebGLProgram(l,[o],o.dtype)}},di}var hi={},md;function Vm(){if(md)return hi;md=1;/**
 * @license
 * Copyright 2020 Google LLC. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(hi,"__esModule",{value:!0});var r=sr(),a=yt(),n=Fs(),e=Ms();return hi.squaredDifferenceConfig={kernelName:a.SquaredDifference,backendName:"webgl",kernelFunc:function(t){var o=t.inputs,d=t.backend,l=o,s=l.a,f=l.b,c="return (a - b) * (a - b);",i=d,u=r.env().getBool("WEBGL_PACK_BINARY_OPERATIONS")?new e.BinaryOpPackedProgram(c,s.shape,f.shape):new n.BinaryOpProgram(c,s.shape,f.shape);return i.compileAndRun(u,[s,f])}},hi}var gd;function Hm(){if(gd)return Ts;gd=1,Object.defineProperty(Ts,"__esModule",{value:!0});/**
 * @license
 * Copyright 2020 Google LLC. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */for(var r=Wn(),a=qm(),n=zm(),e=Um(),t=Vm(),o=[a.fromPixelsConfig,n.nonMaxSuppressionV5Config,e.squareConfig,t.squaredDifferenceConfig],d=0,l=o;d<l.length;d++){var s=l[d];r.registerKernel(s)}return Ts}var Ss={},vi={},yd;function $m(){if(yd)return vi;yd=1;/**
 * @license
 * Copyright 2019 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(vi,"__esModule",{value:!0});var r=yt();return vi.squareGradConfig={kernelName:r.Square,gradFunc:function(a,n){var e=n[0];return{x:function(){return a.mul(e.toFloat().mul(2))}}}},vi}var pi={},_d;function jm(){if(_d)return pi;_d=1;/**
 * @license
 * Copyright 2020 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(pi,"__esModule",{value:!0});var r=yt(),a=It(),n=ur();return pi.squaredDifferenceGradConfig={kernelName:r.SquaredDifference,gradFunc:function(e,t){var o=t[0],d=t[1],l=n.scalar(2),s=function(){return a.mul(e,a.mul(l,a.sub(o,d)))},f=function(){return a.mul(e,a.mul(l,a.sub(d,o)))};return{a:s,b:f}}},pi}var bd;function Km(){if(bd)return Ss;bd=1,Object.defineProperty(Ss,"__esModule",{value:!0});/**
 * @license
 * Copyright 2020 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */for(var r=$m(),a=jm(),n=Wn(),e=[r.squareGradConfig,a.squaredDifferenceGradConfig],t=0,o=e;t<o.length;t++){var d=o[t];n.registerGradient(d)}return Ss}var mi={},xd;function Xm(){if(xd)return mi;xd=1;/**
 * @license
 * Copyright 2019 Google LLC. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(mi,"__esModule",{value:!0});var r=sr(),a=(function(){function n(){}return n.prototype.fetch=function(e,t){return fetch(e,t)},n.prototype.now=function(){return performance.now()},n.prototype.encode=function(e,t){if(t!=="utf-8"&&t!=="utf8")throw new Error("Browser's encoder only supports utf-8, but got "+t);return this.textEncoder==null&&(this.textEncoder=new TextEncoder),this.textEncoder.encode(e)},n.prototype.decode=function(e,t){return new TextDecoder(t).decode(e)},n})();return mi.PlatformBrowser=a,r.env().get("IS_BROWSER")&&r.env().setPlatform("browser",new a),mi}var Cs={},wd;function Ym(){return wd||(wd=1,(function(r){Object.defineProperty(r,"__esModule",{value:!0});/**
 * @license
 * Copyright 2019 Google LLC. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */var a=sr();r.getNodeFetch={importFetch:function(){return Os}};var n;function e(){n=null}r.resetSystemFetch=e;function t(l){n=l}r.setSystemFetch=t;function o(){return n}r.getSystemFetch=o;var d=(function(){function l(){this.util=Os,this.textEncoder=new this.util.TextEncoder}return l.prototype.fetch=function(s,f){return a.env().global.fetch!=null?a.env().global.fetch(s,f):(n==null&&(n=r.getNodeFetch.importFetch()),n(s,f))},l.prototype.now=function(){var s=process.hrtime();return s[0]*1e3+s[1]/1e6},l.prototype.encode=function(s,f){if(f!=="utf-8"&&f!=="utf8")throw new Error("Node built-in encoder only supports utf-8, but got "+f);return this.textEncoder.encode(s)},l.prototype.decode=function(s,f){return s.length===0?"":new this.util.TextDecoder(f).decode(s)},l})();r.PlatformNode=d,a.env().get("IS_NODE")&&a.env().setPlatform("node",new d)})(Cs)),Cs}var dr={},dn={},Pr={},gi={},Ed;function Ph(){if(Ed)return gi;Ed=1;/**
 * @license
 * Copyright 2018 Google LLC. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */return Object.defineProperty(gi,"__esModule",{value:!0}),gi.DTYPE_VALUE_SIZE_MAP={float32:4,int32:4,uint16:2,uint8:1,bool:1},gi}var Td;function zn(){if(Td)return Pr;Td=1;/**
 * @license
 * Copyright 2018 Google LLC. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */var r=Pr&&Pr.__awaiter||function(m,y,h,_){return new(h||(h=Promise))(function(p,x){function w(C){try{T(_.next(C))}catch(R){x(R)}}function S(C){try{T(_.throw(C))}catch(R){x(R)}}function T(C){C.done?p(C.value):new h(function(R){R(C.value)}).then(w,S)}T((_=_.apply(m,y||[])).next())})},a=Pr&&Pr.__generator||function(m,y){var h={label:0,sent:function(){if(x[0]&1)throw x[1];return x[1]},trys:[],ops:[]},_,p,x,w;return w={next:S(0),throw:S(1),return:S(2)},typeof Symbol=="function"&&(w[Symbol.iterator]=function(){return this}),w;function S(C){return function(R){return T([C,R])}}function T(C){if(_)throw new TypeError("Generator is already executing.");for(;h;)try{if(_=1,p&&(x=C[0]&2?p.return:C[0]?p.throw||((x=p.return)&&x.call(p),0):p.next)&&!(x=x.call(p,C[1])).done)return x;switch(p=0,x&&(C=[C[0]&2,x.value]),C[0]){case 0:case 1:x=C;break;case 4:return h.label++,{value:C[1],done:!1};case 5:h.label++,p=C[1],C=[0];continue;case 7:C=h.ops.pop(),h.trys.pop();continue;default:if(x=h.trys,!(x=x.length>0&&x[x.length-1])&&(C[0]===6||C[0]===2)){h=0;continue}if(C[0]===3&&(!x||C[1]>x[0]&&C[1]<x[3])){h.label=C[1];break}if(C[0]===6&&h.label<x[1]){h.label=x[1],x=C;break}if(x&&h.label<x[2]){h.label=x[2],h.ops.push(C);break}x[2]&&h.ops.pop(),h.trys.pop();continue}C=y.call(m,h)}catch(R){C=[6,R],p=0}finally{_=x=0}if(C[0]&5)throw C[1];return{value:C[0]?C[1]:void 0,done:!0}}};Object.defineProperty(Pr,"__esModule",{value:!0});var n=ur(),e=Pe(),t=Ph(),o=4;function d(m,y){return r(this,void 0,void 0,function(){var h,_,p,x,w,S,T=this;return a(this,function(C){switch(C.label){case 0:for(h=[],_=[],p=Array.isArray(m)?m.map(function(R){return R.name}):Object.keys(m),x=function(R){var N=p[R],W=Array.isArray(m)?m[R].tensor:m[N];if(W.dtype!=="float32"&&W.dtype!=="int32"&&W.dtype!=="bool"&&W.dtype!=="string")throw new Error("Unsupported dtype in weight '"+N+"': "+W.dtype);var j={name:N,shape:W.shape,dtype:W.dtype};if(W.dtype==="string"){var ee=new Promise(function(U){return r(T,void 0,void 0,function(){var oe,se,ne,V,E,A,D;return a(this,function(k){switch(k.label){case 0:return[4,W.bytes()];case 1:for(oe=k.sent(),se=oe.reduce(function(B,I){return B+I.length},0)+o*oe.length,ne=new Uint8Array(se),V=0,E=0;E<oe.length;E++)A=oe[E],D=new Uint8Array(new Uint32Array([A.length]).buffer),ne.set(D,V),V+=o,ne.set(A,V),V+=A.length;return U(ne),[2]}})})});_.push(ee)}else _.push(W.data());y!=null&&(j.group=y),h.push(j)},w=0;w<p.length;++w)x(w);return[4,Promise.all(_)];case 1:return S=C.sent(),[2,{data:s(S),specs:h}]}})})}Pr.encodeWeights=d;function l(m,y){for(var h={},_=0,p=function(T){var C=T.name,R=T.dtype,N=T.shape,W=e.sizeFromShape(N),j=void 0;if("quantization"in T){var ee=T.quantization;if(ee.dtype!=="uint8"&&ee.dtype!=="uint16")throw new Error("Weight "+T.name+" has unknown "+("quantization dtype "+ee.dtype+". ")+"Supported quantization dtypes are: 'uint8' and 'uint16'.");var U=t.DTYPE_VALUE_SIZE_MAP[ee.dtype],oe=m.slice(_,_+W*U),se=ee.dtype==="uint8"?new Uint8Array(oe):new Uint16Array(oe);if(R==="float32")j=Float32Array.from(se,function(k){return k*ee.scale+ee.min});else if(R==="int32")j=Int32Array.from(se,function(k){return Math.round(k*ee.scale+ee.min)});else throw new Error("Unsupported dtype in weight '"+C+"': "+R);_+=W*U}else if(R==="string"){var ne=e.sizeFromShape(T.shape);j=[];for(var V=0;V<ne;V++){var E=new Uint32Array(m.slice(_,_+o))[0];_+=o;var A=new Uint8Array(m.slice(_,_+E));j.push(A),_+=E}}else{var D=t.DTYPE_VALUE_SIZE_MAP[R],oe=m.slice(_,_+W*D);if(R==="float32")j=new Float32Array(oe);else if(R==="int32")j=new Int32Array(oe);else if(R==="bool")j=new Uint8Array(oe);else throw new Error("Unsupported dtype in weight '"+C+"': "+R);_+=W*D}h[C]=n.tensor(j,N,R)},x=0,w=y;x<w.length;x++){var S=w[x];p(S)}return h}Pr.decodeWeights=l;function s(m){if(m===null)throw new Error("Invalid input value: "+JSON.stringify(m));var y=0,h=[];m.forEach(function(x){if(y+=x.byteLength,h.push(x.byteLength===x.buffer.byteLength?x:new x.constructor(x)),!(x instanceof Float32Array||x instanceof Int32Array||x instanceof Uint8Array))throw new Error("Unsupported TypedArray subtype: "+x.constructor.name)});var _=new Uint8Array(y),p=0;return h.forEach(function(x){_.set(new Uint8Array(x.buffer),p),p+=x.byteLength}),_.buffer}Pr.concatenateTypedArrays=s;var f=typeof Buffer<"u"&&(typeof Blob>"u"||typeof atob>"u"||typeof btoa>"u");function c(m){return f?Buffer.byteLength(m):new Blob([m]).size}Pr.stringByteLength=c;function i(m){if(f)return Buffer.from(m).toString("base64");for(var y=new Uint8Array(m),h="",_=0,p=y.length;_<p;_++)h+=String.fromCharCode(y[_]);return btoa(h)}Pr.arrayBufferToBase64String=i;function u(m){if(f){var y=Buffer.from(m,"base64");return y.buffer.slice(y.byteOffset,y.byteOffset+y.byteLength)}for(var h=atob(m),_=new Uint8Array(h.length),p=0;p<h.length;++p)_.set([h.charCodeAt(p)],p);return _.buffer}Pr.base64StringToArrayBuffer=u;function b(m){var y=0;m.forEach(function(p){y+=p.byteLength});var h=new Uint8Array(y),_=0;return m.forEach(function(p){h.set(new Uint8Array(p),_),_+=p.byteLength}),h.buffer}Pr.concatenateArrayBuffers=b;function v(m){var y="/";for(m=m.trim();m.endsWith(y);)m=m.slice(0,m.length-1);var h=m.split(y);return h[h.length-1]}Pr.basename=v;function g(m){if(m.modelTopology instanceof ArrayBuffer)throw new Error("Expected JSON model topology, received ArrayBuffer.");return{dateSaved:new Date,modelTopologyType:"JSON",modelTopologyBytes:m.modelTopology==null?0:c(JSON.stringify(m.modelTopology)),weightSpecsBytes:m.weightSpecs==null?0:c(JSON.stringify(m.weightSpecs)),weightDataBytes:m.weightData==null?0:m.weightData.byteLength}}return Pr.getModelArtifactsInfoForJSON=g,Pr}var Gr={},Yt={},Sd;function Un(){if(Sd)return Yt;Sd=1;/**
 * @license
 * Copyright 2018 Google LLC. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(Yt,"__esModule",{value:!0});var r=(function(){function a(){this.saveRouters=[],this.loadRouters=[]}return a.getInstance=function(){return a.instance==null&&(a.instance=new a),a.instance},a.registerSaveRouter=function(n){a.getInstance().saveRouters.push(n)},a.registerLoadRouter=function(n){a.getInstance().loadRouters.push(n)},a.getSaveHandlers=function(n){return a.getHandlers(n,"save")},a.getLoadHandlers=function(n,e){return a.getHandlers(n,"load",e)},a.getHandlers=function(n,e,t){var o=[],d=e==="load"?a.getInstance().loadRouters:a.getInstance().saveRouters;return d.forEach(function(l){var s=l(n,t);s!==null&&o.push(s)}),o},a})();return Yt.IORouterRegistry=r,Yt.registerSaveRouter=function(a){return r.registerSaveRouter(a)},Yt.registerLoadRouter=function(a){return r.registerLoadRouter(a)},Yt.getSaveHandlers=function(a){return r.getSaveHandlers(a)},Yt.getLoadHandlers=function(a,n){return r.getLoadHandlers(a,n)},Yt}var Cd;function Zs(){if(Cd)return Gr;Cd=1;/**
 * @license
 * Copyright 2018 Google LLC. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */var r=Gr&&Gr.__awaiter||function(u,b,v,g){return new(v||(v=Promise))(function(m,y){function h(x){try{p(g.next(x))}catch(w){y(w)}}function _(x){try{p(g.throw(x))}catch(w){y(w)}}function p(x){x.done?m(x.value):new v(function(w){w(x.value)}).then(h,_)}p((g=g.apply(u,b||[])).next())})},a=Gr&&Gr.__generator||function(u,b){var v={label:0,sent:function(){if(y[0]&1)throw y[1];return y[1]},trys:[],ops:[]},g,m,y,h;return h={next:_(0),throw:_(1),return:_(2)},typeof Symbol=="function"&&(h[Symbol.iterator]=function(){return this}),h;function _(x){return function(w){return p([x,w])}}function p(x){if(g)throw new TypeError("Generator is already executing.");for(;v;)try{if(g=1,m&&(y=x[0]&2?m.return:x[0]?m.throw||((y=m.return)&&y.call(m),0):m.next)&&!(y=y.call(m,x[1])).done)return y;switch(m=0,y&&(x=[x[0]&2,y.value]),x[0]){case 0:case 1:y=x;break;case 4:return v.label++,{value:x[1],done:!1};case 5:v.label++,m=x[1],x=[0];continue;case 7:x=v.ops.pop(),v.trys.pop();continue;default:if(y=v.trys,!(y=y.length>0&&y[y.length-1])&&(x[0]===6||x[0]===2)){v=0;continue}if(x[0]===3&&(!y||x[1]>y[0]&&x[1]<y[3])){v.label=x[1];break}if(x[0]===6&&v.label<y[1]){v.label=y[1],y=x;break}if(y&&v.label<y[2]){v.label=y[2],v.ops.push(x);break}y[2]&&v.ops.pop(),v.trys.pop();continue}x=b.call(u,v)}catch(w){x=[6,w],m=0}finally{g=y=0}if(x[0]&5)throw x[1];return{value:x[0]?x[1]:void 0,done:!0}}};Object.defineProperty(Gr,"__esModule",{value:!0});var n=Pe(),e=Un(),t="://",o=(function(){function u(){this.managers={}}return u.getInstance=function(){return u.instance==null&&(u.instance=new u),u.instance},u.registerManager=function(b,v){n.assert(b!=null,function(){return"scheme must not be undefined or null."}),b.endsWith(t)&&(b=b.slice(0,b.indexOf(t))),n.assert(b.length>0,function(){return"scheme must not be an empty string."});var g=u.getInstance();n.assert(g.managers[b]==null,function(){return"A model store manager is already registered for scheme '"+b+"'."}),g.managers[b]=v},u.getManager=function(b){var v=this.getInstance().managers[b];if(v==null)throw new Error("Cannot find model manager for scheme '"+b+"'");return v},u.getSchemes=function(){return Object.keys(this.getInstance().managers)},u})();Gr.ModelStoreManagerRegistry=o;function d(u){if(u.indexOf(t)===-1)throw new Error("The url string provided does not contain a scheme. Supported schemes are: "+(""+o.getSchemes().join(",")));return{scheme:u.split(t)[0],path:u.split(t)[1]}}function l(u,b,v){return v===void 0&&(v=!1),r(this,void 0,void 0,function(){var g,m,y,h,_,p,x,w,S;return a(this,function(T){switch(T.label){case 0:return n.assert(u!==b,function(){return"Old path and new path are the same: '"+u+"'"}),g=e.IORouterRegistry.getLoadHandlers(u),n.assert(g.length>0,function(){return"Copying failed because no load handler is found for source URL "+u+"."}),n.assert(g.length<2,function(){return"Copying failed because more than one ("+g.length+") "+("load handlers for source URL "+u+".")}),m=g[0],y=e.IORouterRegistry.getSaveHandlers(b),n.assert(y.length>0,function(){return"Copying failed because no save handler is found for destination "+("URL "+b+".")}),n.assert(y.length<2,function(){return"Copying failed because more than one ("+g.length+") "+("save handlers for destination URL "+b+".")}),h=y[0],_=d(u).scheme,p=d(u).path,x=_===d(u).scheme,[4,m.load()];case 1:return w=T.sent(),v&&x?[4,o.getManager(_).removeModel(p)]:[3,3];case 2:T.sent(),T.label=3;case 3:return[4,h.save(w)];case 4:return S=T.sent(),v&&!x?[4,o.getManager(_).removeModel(p)]:[3,6];case 5:T.sent(),T.label=6;case 6:return[2,S.modelArtifactsInfo]}})})}function s(){return r(this,void 0,void 0,function(){var u,b,v,g,m,y,h,_;return a(this,function(p){switch(p.label){case 0:u=o.getSchemes(),b={},v=0,g=u,p.label=1;case 1:return v<g.length?(m=g[v],[4,o.getManager(m).listModels()]):[3,4];case 2:y=p.sent();for(h in y)_=m+t+h,b[_]=y[h];p.label=3;case 3:return v++,[3,1];case 4:return[2,b]}})})}Gr.listModels=s;function f(u){return r(this,void 0,void 0,function(){var b,v;return a(this,function(g){return b=d(u),v=o.getManager(b.scheme),[2,v.removeModel(b.path)]})})}Gr.removeModel=f;function c(u,b){return r(this,void 0,void 0,function(){var v;return a(this,function(g){return v=!1,[2,l(u,b,v)]})})}Gr.copyModel=c;function i(u,b){return r(this,void 0,void 0,function(){var v;return a(this,function(g){return v=!0,[2,l(u,b,v)]})})}return Gr.moveModel=i,Gr}var Pd;function Qm(){return Pd||(Pd=1,(function(r){/**
 * @license
 * Copyright 2018 Google LLC. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */var a=dn&&dn.__awaiter||function(h,_,p,x){return new(p||(p=Promise))(function(w,S){function T(N){try{R(x.next(N))}catch(W){S(W)}}function C(N){try{R(x.throw(N))}catch(W){S(W)}}function R(N){N.done?w(N.value):new p(function(W){W(N.value)}).then(T,C)}R((x=x.apply(h,_||[])).next())})},n=dn&&dn.__generator||function(h,_){var p={label:0,sent:function(){if(S[0]&1)throw S[1];return S[1]},trys:[],ops:[]},x,w,S,T;return T={next:C(0),throw:C(1),return:C(2)},typeof Symbol=="function"&&(T[Symbol.iterator]=function(){return this}),T;function C(N){return function(W){return R([N,W])}}function R(N){if(x)throw new TypeError("Generator is already executing.");for(;p;)try{if(x=1,w&&(S=N[0]&2?w.return:N[0]?w.throw||((S=w.return)&&S.call(w),0):w.next)&&!(S=S.call(w,N[1])).done)return S;switch(w=0,S&&(N=[N[0]&2,S.value]),N[0]){case 0:case 1:S=N;break;case 4:return p.label++,{value:N[1],done:!1};case 5:p.label++,w=N[1],N=[0];continue;case 7:N=p.ops.pop(),p.trys.pop();continue;default:if(S=p.trys,!(S=S.length>0&&S[S.length-1])&&(N[0]===6||N[0]===2)){p=0;continue}if(N[0]===3&&(!S||N[1]>S[0]&&N[1]<S[3])){p.label=N[1];break}if(N[0]===6&&p.label<S[1]){p.label=S[1],S=N;break}if(S&&p.label<S[2]){p.label=S[2],p.ops.push(N);break}S[2]&&p.ops.pop(),p.trys.pop();continue}N=_.call(h,p)}catch(W){N=[6,W],w=0}finally{x=S=0}if(N[0]&5)throw N[1];return{value:N[0]?N[1]:void 0,done:!0}}};Object.defineProperty(r,"__esModule",{value:!0});var e=sr(),t=zn(),o=Zs(),d=Un(),l="tensorflowjs",s=1,f="models_store",c="model_info_store";function i(){return a(this,void 0,void 0,function(){var h;return n(this,function(_){return h=u(),[2,new Promise(function(p,x){var w=h.deleteDatabase(l);w.onsuccess=function(){return p()},w.onerror=function(S){return x(S)}})]})})}r.deleteDatabase=i;function u(){if(!e.env().getBool("IS_BROWSER"))throw new Error("Failed to obtain IndexedDB factory because the current environmentis not a web browser.");var h=window||self,_=h.indexedDB||h.mozIndexedDB||h.webkitIndexedDB||h.msIndexedDB||h.shimIndexedDB;if(_==null)throw new Error("The current browser does not appear to support IndexedDB.");return _}function b(h){var _=h.result;_.createObjectStore(f,{keyPath:"modelPath"}),_.createObjectStore(c,{keyPath:"modelPath"})}var v=(function(){function h(_){if(this.indexedDB=u(),_==null||!_)throw new Error("For IndexedDB, modelPath must not be null, undefined or empty.");this.modelPath=_}return h.prototype.save=function(_){return a(this,void 0,void 0,function(){return n(this,function(p){if(_.modelTopology instanceof ArrayBuffer)throw new Error("BrowserLocalStorage.save() does not support saving model topology in binary formats yet.");return[2,this.databaseAction(this.modelPath,_)]})})},h.prototype.load=function(){return a(this,void 0,void 0,function(){return n(this,function(_){return[2,this.databaseAction(this.modelPath)]})})},h.prototype.databaseAction=function(_,p){var x=this;return new Promise(function(w,S){var T=x.indexedDB.open(l,s);T.onupgradeneeded=function(){return b(T)},T.onsuccess=function(){var C=T.result;if(p==null){var R=C.transaction(f,"readonly"),N=R.objectStore(f),W=N.get(x.modelPath);W.onsuccess=function(){if(W.result==null)return C.close(),S(new Error("Cannot find model with path '"+x.modelPath+"' in IndexedDB."));w(W.result.modelArtifacts)},W.onerror=function(ne){return C.close(),S(W.error)},R.oncomplete=function(){return C.close()}}else{var j=t.getModelArtifactsInfoForJSON(p),ee=C.transaction(c,"readwrite"),U=ee.objectStore(c),oe=U.put({modelPath:x.modelPath,modelArtifactsInfo:j}),se;oe.onsuccess=function(){se=C.transaction(f,"readwrite");var ne=se.objectStore(f),V=ne.put({modelPath:x.modelPath,modelArtifacts:p,modelArtifactsInfo:j});V.onsuccess=function(){return w({modelArtifactsInfo:j})},V.onerror=function(E){U=ee.objectStore(c);var A=U.delete(x.modelPath);A.onsuccess=function(){return C.close(),S(V.error)},A.onerror=function(D){return C.close(),S(V.error)}}},oe.onerror=function(ne){return C.close(),S(oe.error)},ee.oncomplete=function(){se==null?C.close():se.oncomplete=function(){return C.close()}}}},T.onerror=function(C){return S(T.error)}})},h.URL_SCHEME="indexeddb://",h})();r.BrowserIndexedDB=v,r.indexedDBRouter=function(h){return e.env().getBool("IS_BROWSER")&&!Array.isArray(h)&&h.startsWith(v.URL_SCHEME)?g(h.slice(v.URL_SCHEME.length)):null},d.IORouterRegistry.registerSaveRouter(r.indexedDBRouter),d.IORouterRegistry.registerLoadRouter(r.indexedDBRouter);function g(h){return new v(h)}r.browserIndexedDB=g;function m(h){return h.startsWith(v.URL_SCHEME)?h.slice(v.URL_SCHEME.length):h}var y=(function(){function h(){this.indexedDB=u()}return h.prototype.listModels=function(){return a(this,void 0,void 0,function(){var _=this;return n(this,function(p){return[2,new Promise(function(x,w){var S=_.indexedDB.open(l,s);S.onupgradeneeded=function(){return b(S)},S.onsuccess=function(){var T=S.result,C=T.transaction(c,"readonly"),R=C.objectStore(c),N=R.getAll();N.onsuccess=function(){for(var W={},j=0,ee=N.result;j<ee.length;j++){var U=ee[j];W[U.modelPath]=U.modelArtifactsInfo}x(W)},N.onerror=function(W){return T.close(),w(N.error)},C.oncomplete=function(){return T.close()}},S.onerror=function(T){return w(S.error)}})]})})},h.prototype.removeModel=function(_){return a(this,void 0,void 0,function(){var p=this;return n(this,function(x){return _=m(_),[2,new Promise(function(w,S){var T=p.indexedDB.open(l,s);T.onupgradeneeded=function(){return b(T)},T.onsuccess=function(){var C=T.result,R=C.transaction(c,"readwrite"),N=R.objectStore(c),W=N.get(_),j;W.onsuccess=function(){if(W.result==null)return C.close(),S(new Error("Cannot find model with path '"+_+"' in IndexedDB."));var ee=N.delete(_),U=function(){j=C.transaction(f,"readwrite");var oe=j.objectStore(f),se=oe.delete(_);se.onsuccess=function(){return w(W.result.modelArtifactsInfo)},se.onerror=function(ne){return S(W.error)}};ee.onsuccess=U,ee.onerror=function(oe){return U(),C.close(),S(W.error)}},W.onerror=function(ee){return C.close(),S(W.error)},R.oncomplete=function(){j==null?C.close():j.oncomplete=function(){return C.close()}}},T.onerror=function(C){return S(T.error)}})]})})},h})();if(r.BrowserIndexedDBManager=y,e.env().getBool("IS_BROWSER"))try{o.ModelStoreManagerRegistry.registerManager(v.URL_SCHEME,new y)}catch{}})(dn)),dn}var hn={},Dd;function Jm(){return Dd||(Dd=1,(function(r){/**
 * @license
 * Copyright 2018 Google LLC. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */var a=hn&&hn.__awaiter||function(w,S,T,C){return new(T||(T=Promise))(function(R,N){function W(U){try{ee(C.next(U))}catch(oe){N(oe)}}function j(U){try{ee(C.throw(U))}catch(oe){N(oe)}}function ee(U){U.done?R(U.value):new T(function(oe){oe(U.value)}).then(W,j)}ee((C=C.apply(w,S||[])).next())})},n=hn&&hn.__generator||function(w,S){var T={label:0,sent:function(){if(N[0]&1)throw N[1];return N[1]},trys:[],ops:[]},C,R,N,W;return W={next:j(0),throw:j(1),return:j(2)},typeof Symbol=="function"&&(W[Symbol.iterator]=function(){return this}),W;function j(U){return function(oe){return ee([U,oe])}}function ee(U){if(C)throw new TypeError("Generator is already executing.");for(;T;)try{if(C=1,R&&(N=U[0]&2?R.return:U[0]?R.throw||((N=R.return)&&N.call(R),0):R.next)&&!(N=N.call(R,U[1])).done)return N;switch(R=0,N&&(U=[U[0]&2,N.value]),U[0]){case 0:case 1:N=U;break;case 4:return T.label++,{value:U[1],done:!1};case 5:T.label++,R=U[1],U=[0];continue;case 7:U=T.ops.pop(),T.trys.pop();continue;default:if(N=T.trys,!(N=N.length>0&&N[N.length-1])&&(U[0]===6||U[0]===2)){T=0;continue}if(U[0]===3&&(!N||U[1]>N[0]&&U[1]<N[3])){T.label=U[1];break}if(U[0]===6&&T.label<N[1]){T.label=N[1],N=U;break}if(N&&T.label<N[2]){T.label=N[2],T.ops.push(U);break}N[2]&&T.ops.pop(),T.trys.pop();continue}U=S.call(w,T)}catch(oe){U=[6,oe],R=0}finally{C=N=0}if(U[0]&5)throw U[1];return{value:U[0]?U[1]:void 0,done:!0}}};Object.defineProperty(r,"__esModule",{value:!0});var e=sr(),t=Pe(),o=zn(),d=Zs(),l=Un(),s="/",f="tensorflowjs_models",c="info",i="model_topology",u="weight_specs",b="weight_data",v="model_metadata";function g(){if(!e.env().getBool("IS_BROWSER")||typeof window>"u"||typeof window.localStorage>"u")throw new Error("purgeLocalStorageModels() cannot proceed because local storage is unavailable in the current environment.");for(var w=window.localStorage,S=[],T=0;T<w.length;++T){var C=w.key(T),R=f+s;if(C.startsWith(R)&&C.length>R.length){w.removeItem(C);var N=y(C);S.indexOf(N)===-1&&S.push(N)}}return S}r.purgeLocalStorageArtifacts=g;function m(w){return{info:[f,w,c].join(s),topology:[f,w,i].join(s),weightSpecs:[f,w,u].join(s),weightData:[f,w,b].join(s),modelMetadata:[f,w,v].join(s)}}function y(w){var S=w.split(s);if(S.length<3)throw new Error("Invalid key format: "+w);return S.slice(1,S.length-1).join(s)}function h(w){return w.startsWith(_.URL_SCHEME)?w.slice(_.URL_SCHEME.length):w}var _=(function(){function w(S){if(!e.env().getBool("IS_BROWSER")||typeof window>"u"||typeof window.localStorage>"u")throw new Error("The current environment does not support local storage.");if(this.LS=window.localStorage,S==null||!S)throw new Error("For local storage, modelPath must not be null, undefined or empty.");this.modelPath=S,this.keys=m(this.modelPath)}return w.prototype.save=function(S){return a(this,void 0,void 0,function(){var T,C,R;return n(this,function(N){if(S.modelTopology instanceof ArrayBuffer)throw new Error("BrowserLocalStorage.save() does not support saving model topology in binary formats yet.");T=JSON.stringify(S.modelTopology),C=JSON.stringify(S.weightSpecs),R=o.getModelArtifactsInfoForJSON(S);try{return this.LS.setItem(this.keys.info,JSON.stringify(R)),this.LS.setItem(this.keys.topology,T),this.LS.setItem(this.keys.weightSpecs,C),this.LS.setItem(this.keys.weightData,o.arrayBufferToBase64String(S.weightData)),this.LS.setItem(this.keys.modelMetadata,JSON.stringify({format:S.format,generatedBy:S.generatedBy,convertedBy:S.convertedBy,userDefinedMetadata:S.userDefinedMetadata})),[2,{modelArtifactsInfo:R}]}catch{throw this.LS.removeItem(this.keys.info),this.LS.removeItem(this.keys.topology),this.LS.removeItem(this.keys.weightSpecs),this.LS.removeItem(this.keys.weightData),this.LS.removeItem(this.keys.modelMetadata),new Error("Failed to save model '"+this.modelPath+"' to local storage: size quota being exceeded is a possible cause of this failure: "+("modelTopologyBytes="+R.modelTopologyBytes+", ")+("weightSpecsBytes="+R.weightSpecsBytes+", ")+("weightDataBytes="+R.weightDataBytes+"."))}return[2]})})},w.prototype.load=function(){return a(this,void 0,void 0,function(){var S,T,C,R,N,W,j;return n(this,function(ee){if(S=JSON.parse(this.LS.getItem(this.keys.info)),S==null)throw new Error("In local storage, there is no model with name '"+this.modelPath+"'");if(S.modelTopologyType!=="JSON")throw new Error("BrowserLocalStorage does not support loading non-JSON model topology yet.");if(T={},C=JSON.parse(this.LS.getItem(this.keys.topology)),C==null)throw new Error("In local storage, the topology of model '"+this.modelPath+"' is missing.");if(T.modelTopology=C,R=JSON.parse(this.LS.getItem(this.keys.weightSpecs)),R==null)throw new Error("In local storage, the weight specs of model '"+this.modelPath+"' are missing.");if(T.weightSpecs=R,N=this.LS.getItem(this.keys.modelMetadata),N!=null&&(W=JSON.parse(N),T.format=W.format,T.generatedBy=W.generatedBy,T.convertedBy=W.convertedBy,T.userDefinedMetadata=W.userDefinedMetadata),j=this.LS.getItem(this.keys.weightData),j==null)throw new Error("In local storage, the binary weight values of model "+("'"+this.modelPath+"' are missing."));return T.weightData=o.base64StringToArrayBuffer(j),[2,T]})})},w.URL_SCHEME="localstorage://",w})();r.BrowserLocalStorage=_,r.localStorageRouter=function(w){return e.env().getBool("IS_BROWSER")&&!Array.isArray(w)&&w.startsWith(_.URL_SCHEME)?p(w.slice(_.URL_SCHEME.length)):null},l.IORouterRegistry.registerSaveRouter(r.localStorageRouter),l.IORouterRegistry.registerLoadRouter(r.localStorageRouter);function p(w){return new _(w)}r.browserLocalStorage=p;var x=(function(){function w(){t.assert(e.env().getBool("IS_BROWSER"),function(){return"Current environment is not a web browser"}),t.assert(typeof window>"u"||typeof window.localStorage<"u",function(){return"Current browser does not appear to support localStorage"}),this.LS=window.localStorage}return w.prototype.listModels=function(){return a(this,void 0,void 0,function(){var S,T,C,R,N,W;return n(this,function(j){for(S={},T=f+s,C=s+c,R=0;R<this.LS.length;++R)N=this.LS.key(R),N.startsWith(T)&&N.endsWith(C)&&(W=y(N),S[W]=JSON.parse(this.LS.getItem(N)));return[2,S]})})},w.prototype.removeModel=function(S){return a(this,void 0,void 0,function(){var T,C;return n(this,function(R){if(S=h(S),T=m(S),this.LS.getItem(T.info)==null)throw new Error("Cannot find model at path '"+S+"'");return C=JSON.parse(this.LS.getItem(T.info)),this.LS.removeItem(T.info),this.LS.removeItem(T.topology),this.LS.removeItem(T.weightSpecs),this.LS.removeItem(T.weightData),[2,C]})})},w})();if(r.BrowserLocalStorageManager=x,e.env().getBool("IS_BROWSER"))try{d.ModelStoreManagerRegistry.registerManager(_.URL_SCHEME,new x)}catch{}})(hn)),hn}var vn={},kd;function Zm(){return kd||(kd=1,(function(r){/**
 * @license
 * Copyright 2018 Google LLC. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */var a=vn&&vn.__awaiter||function(v,g,m,y){return new(m||(m=Promise))(function(h,_){function p(S){try{w(y.next(S))}catch(T){_(T)}}function x(S){try{w(y.throw(S))}catch(T){_(T)}}function w(S){S.done?h(S.value):new m(function(T){T(S.value)}).then(p,x)}w((y=y.apply(v,g||[])).next())})},n=vn&&vn.__generator||function(v,g){var m={label:0,sent:function(){if(_[0]&1)throw _[1];return _[1]},trys:[],ops:[]},y,h,_,p;return p={next:x(0),throw:x(1),return:x(2)},typeof Symbol=="function"&&(p[Symbol.iterator]=function(){return this}),p;function x(S){return function(T){return w([S,T])}}function w(S){if(y)throw new TypeError("Generator is already executing.");for(;m;)try{if(y=1,h&&(_=S[0]&2?h.return:S[0]?h.throw||((_=h.return)&&_.call(h),0):h.next)&&!(_=_.call(h,S[1])).done)return _;switch(h=0,_&&(S=[S[0]&2,_.value]),S[0]){case 0:case 1:_=S;break;case 4:return m.label++,{value:S[1],done:!1};case 5:m.label++,h=S[1],S=[0];continue;case 7:S=m.ops.pop(),m.trys.pop();continue;default:if(_=m.trys,!(_=_.length>0&&_[_.length-1])&&(S[0]===6||S[0]===2)){m=0;continue}if(S[0]===3&&(!_||S[1]>_[0]&&S[1]<_[3])){m.label=S[1];break}if(S[0]===6&&m.label<_[1]){m.label=_[1],_=S;break}if(_&&m.label<_[2]){m.label=_[2],m.ops.push(S);break}_[2]&&m.ops.pop(),m.trys.pop();continue}S=g.call(v,m)}catch(T){S=[6,T],h=0}finally{y=_=0}if(S[0]&5)throw S[1];return{value:S[0]?S[1]:void 0,done:!0}}};Object.defineProperty(r,"__esModule",{value:!0});var e=sr(),t=zn(),o=Un(),d="model",l=".json",s=".weights.bin";function f(v){return new Promise(function(g){return setTimeout(g)}).then(v)}var c=(function(){function v(g){if(!e.env().getBool("IS_BROWSER"))throw new Error("browserDownloads() cannot proceed because the current environment is not a browser.");g.startsWith(v.URL_SCHEME)&&(g=g.slice(v.URL_SCHEME.length)),(g==null||g.length===0)&&(g=d),this.modelTopologyFileName=g+l,this.weightDataFileName=g+s}return v.prototype.save=function(g){return a(this,void 0,void 0,function(){var m,y,h,_,p,x;return n(this,function(w){switch(w.label){case 0:if(typeof document>"u")throw new Error("Browser downloads are not supported in this environment since `document` is not present");if(m=window.URL.createObjectURL(new Blob([g.weightData],{type:"application/octet-stream"})),!(g.modelTopology instanceof ArrayBuffer))return[3,1];throw new Error("BrowserDownloads.save() does not support saving model topology in binary formats yet.");case 1:return y=[{paths:["./"+this.weightDataFileName],weights:g.weightSpecs}],h={modelTopology:g.modelTopology,format:g.format,generatedBy:g.generatedBy,convertedBy:g.convertedBy,weightsManifest:y},_=window.URL.createObjectURL(new Blob([JSON.stringify(h)],{type:"application/json"})),p=this.jsonAnchor==null?document.createElement("a"):this.jsonAnchor,p.download=this.modelTopologyFileName,p.href=_,[4,f(function(){return p.dispatchEvent(new MouseEvent("click"))})];case 2:return w.sent(),g.weightData==null?[3,4]:(x=this.weightDataAnchor==null?document.createElement("a"):this.weightDataAnchor,x.download=this.weightDataFileName,x.href=m,[4,f(function(){return x.dispatchEvent(new MouseEvent("click"))})]);case 3:w.sent(),w.label=4;case 4:return[2,{modelArtifactsInfo:t.getModelArtifactsInfoForJSON(g)}]}})})},v.URL_SCHEME="downloads://",v})();r.BrowserDownloads=c;var i=(function(){function v(g){if(g==null||g.length<1)throw new Error("When calling browserFiles, at least 1 file is required, "+("but received "+g));this.files=g}return v.prototype.load=function(){return a(this,void 0,void 0,function(){var g,m,y=this;return n(this,function(h){return g=this.files[0],m=this.files.slice(1),[2,new Promise(function(_,p){var x=new FileReader;x.onload=function(w){var S=JSON.parse(w.target.result),T=S.modelTopology;if(T==null){p(new Error("modelTopology field is missing from file "+g.name));return}m.length===0&&_({modelTopology:T});var C=S.weightsManifest;if(C==null){p(new Error("weightManifest field is missing from file "+g.name));return}var R;try{R=y.checkManifestAndWeightFiles(C,m)}catch(ee){p(ee);return}var N=[],W=[],j=[];C.forEach(function(ee){ee.paths.forEach(function(U){W.push(U),j.push(null)}),N.push.apply(N,ee.weights)}),C.forEach(function(ee){ee.paths.forEach(function(U){var oe=new FileReader;oe.onload=function(se){var ne=se.target.result,V=W.indexOf(U);j[V]=ne,j.indexOf(null)===-1&&_({modelTopology:T,weightSpecs:N,weightData:t.concatenateArrayBuffers(j),format:S.format,generatedBy:S.generatedBy,convertedBy:S.convertedBy,userDefinedMetadata:S.userDefinedMetadata})},oe.onerror=function(se){return p("Failed to weights data from file of path '"+U+"'.")},oe.readAsArrayBuffer(R[U])})})},x.onerror=function(w){return p("Failed to read model topology and weights manifest JSON "+("from file '"+g.name+"'. BrowserFiles supports loading ")+"Keras-style tf.Model artifacts only.")},x.readAsText(g)})]})})},v.prototype.checkManifestAndWeightFiles=function(g,m){for(var y=[],h=m.map(function(S){return t.basename(S.name)}),_={},p=0,x=g;p<x.length;p++){var w=x[p];w.paths.forEach(function(S){var T=t.basename(S);if(y.indexOf(T)!==-1)throw new Error("Duplicate file basename found in weights manifest: "+("'"+T+"'"));if(y.push(T),h.indexOf(T)===-1)throw new Error("Weight file with basename '"+T+"' is not provided.");_[S]=m[h.indexOf(T)]})}if(y.length!==m.length)throw new Error("Mismatch in the number of files in weights manifest "+("("+y.length+") and the number of weight files provided ")+("("+m.length+")."));return _},v})();r.browserDownloadsRouter=function(v){return e.env().getBool("IS_BROWSER")&&!Array.isArray(v)&&v.startsWith(c.URL_SCHEME)?u(v.slice(c.URL_SCHEME.length)):null},o.IORouterRegistry.registerSaveRouter(r.browserDownloadsRouter);function u(v){return v===void 0&&(v="model"),new c(v)}r.browserDownloads=u;function b(v){return new i(v)}r.browserFiles=b})(vn)),vn}var pn={},nt={},yi={},Ad;function eg(){if(Ad)return yi;Ad=1;/**
 * @license
 * Copyright 2019 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(yi,"__esModule",{value:!0});var r=Pe();function a(n,e,t,o){s(n),t=t??0,o=o??1,f(t,o);var d=0,l=function(c){return c.then(function(i){var u=t+ ++d/n.length*(o-t);return e(u),i}),c};function s(c){r.assert(c!=null&&Array.isArray(c)&&c.length>0,function(){return"promises must be a none empty array"})}function f(c,i){r.assert(c>=0&&c<=1,function(){return"Progress fraction must be in range [0, 1], but "+("got startFraction "+c)}),r.assert(i>=0&&i<=1,function(){return"Progress fraction must be in range [0, 1], but "+("got endFraction "+i)}),r.assert(i>=c,function(){return"startFraction must be no more than endFraction, but "+("got startFraction "+c+" and endFraction ")+(""+i)})}return Promise.all(n.map(l))}return yi.monitorPromisesProgress=a,yi}var Rd;function Dh(){if(Rd)return nt;Rd=1;/**
 * @license
 * Copyright 2018 Google LLC. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */var r=nt&&nt.__awaiter||function(c,i,u,b){return new(u||(u=Promise))(function(v,g){function m(_){try{h(b.next(_))}catch(p){g(p)}}function y(_){try{h(b.throw(_))}catch(p){g(p)}}function h(_){_.done?v(_.value):new u(function(p){p(_.value)}).then(m,y)}h((b=b.apply(c,i||[])).next())})},a=nt&&nt.__generator||function(c,i){var u={label:0,sent:function(){if(g[0]&1)throw g[1];return g[1]},trys:[],ops:[]},b,v,g,m;return m={next:y(0),throw:y(1),return:y(2)},typeof Symbol=="function"&&(m[Symbol.iterator]=function(){return this}),m;function y(_){return function(p){return h([_,p])}}function h(_){if(b)throw new TypeError("Generator is already executing.");for(;u;)try{if(b=1,v&&(g=_[0]&2?v.return:_[0]?v.throw||((g=v.return)&&g.call(v),0):v.next)&&!(g=g.call(v,_[1])).done)return g;switch(v=0,g&&(_=[_[0]&2,g.value]),_[0]){case 0:case 1:g=_;break;case 4:return u.label++,{value:_[1],done:!1};case 5:u.label++,v=_[1],_=[0];continue;case 7:_=u.ops.pop(),u.trys.pop();continue;default:if(g=u.trys,!(g=g.length>0&&g[g.length-1])&&(_[0]===6||_[0]===2)){u=0;continue}if(_[0]===3&&(!g||_[1]>g[0]&&_[1]<g[3])){u.label=_[1];break}if(_[0]===6&&u.label<g[1]){u.label=g[1],g=_;break}if(g&&u.label<g[2]){u.label=g[2],u.ops.push(_);break}g[2]&&u.ops.pop(),u.trys.pop();continue}_=i.call(c,u)}catch(p){_=[6,p],v=0}finally{b=g=0}if(_[0]&5)throw _[1];return{value:_[0]?_[1]:void 0,done:!0}}};Object.defineProperty(nt,"__esModule",{value:!0});var n=sr(),e=Pe(),t=zn(),o=eg(),d=Ph();function l(c,i){return r(this,void 0,void 0,function(){var u,b,v,g,m,y,h,_,p,x,w;return a(this,function(S){switch(S.label){case 0:return i==null&&(i={}),u=i.fetchFunc==null?n.env().platform.fetch:i.fetchFunc,b=c.map(function(T){return u(T,i.requestInit,{isBinary:!0})}),v=0,g=.5,i.onProgress!=null?[3,2]:[4,Promise.all(b)];case 1:return y=S.sent(),[3,4];case 2:return[4,o.monitorPromisesProgress(b,i.onProgress,v,g)];case 3:y=S.sent(),S.label=4;case 4:return m=y,h=m.map(function(T){return T.arrayBuffer()}),_=.5,p=1,i.onProgress!=null?[3,6]:[4,Promise.all(h)];case 5:return w=S.sent(),[3,8];case 6:return[4,o.monitorPromisesProgress(h,i.onProgress,_,p)];case 7:w=S.sent(),S.label=8;case 8:return x=w,[2,x]}})})}nt.loadWeightsAsArrayBuffer=l;function s(c,i,u,b){return i===void 0&&(i=""),r(this,void 0,void 0,function(){var v,g;return a(this,function(m){return v=function(y){return l(y,{requestInit:b})},g=f(v),[2,g(c,i,u)]})})}nt.loadWeights=s;function f(c){var i=this;return function(u,b,v){return b===void 0&&(b=""),r(i,void 0,void 0,function(){var g,m,y,h,_,p,x,w,S,T;return a(this,function(C){switch(C.label){case 0:if(g=u.map(function(){return!1}),m={},y=v!=null?v.map(function(){return!1}):[],h=[],u.forEach(function(R,N){var W=0;R.weights.forEach(function(j){var ee="quantization"in j?j.quantization.dtype:j.dtype,U=d.DTYPE_VALUE_SIZE_MAP[ee]*e.sizeFromShape(j.shape),oe=function(){g[N]=!0,m[N]==null&&(m[N]=[]),m[N].push({manifestEntry:j,groupOffset:W,sizeBytes:U})};v!=null?v.forEach(function(se,ne){se===j.name&&(oe(),y[ne]=!0)}):oe(),h.push(j.name),W+=U})}),!y.every(function(R){return R}))throw _=v.filter(function(R,N){return!y[N]}),new Error("Could not find weights in manifest with names: "+(_.join(", ")+`. 
`)+"Manifest JSON has weights with names: "+(h.join(", ")+"."));return p=g.reduce(function(R,N,W){return N&&R.push(W),R},[]),x=[],p.forEach(function(R){u[R].paths.forEach(function(N){var W=b+(b.endsWith("/")?"":"/")+N;x.push(W)})}),[4,c(x)];case 1:return w=C.sent(),S={},T=0,p.forEach(function(R){for(var N=u[R].paths.length,W=0,j=0;j<N;j++)W+=w[T+j].byteLength;for(var ee=new ArrayBuffer(W),U=new Uint8Array(ee),oe=0,se=0;se<N;se++){var ne=new Uint8Array(w[T+se]);U.set(ne,oe),oe+=ne.byteLength}var V=m[R];V.forEach(function(E){var A=ee.slice(E.groupOffset,E.groupOffset+E.sizeBytes),D=t.decodeWeights(A,[E.manifestEntry]);for(var k in D)S[k]=D[k]}),T+=N}),[2,S]}})})}}return nt.weightsLoaderFactory=f,nt}var Nd;function rg(){return Nd||(Nd=1,(function(r){/**
 * @license
 * Copyright 2018 Google LLC. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */var a=pn&&pn.__awaiter||function(g,m,y,h){return new(y||(y=Promise))(function(_,p){function x(T){try{S(h.next(T))}catch(C){p(C)}}function w(T){try{S(h.throw(T))}catch(C){p(C)}}function S(T){T.done?_(T.value):new y(function(C){C(T.value)}).then(x,w)}S((h=h.apply(g,m||[])).next())})},n=pn&&pn.__generator||function(g,m){var y={label:0,sent:function(){if(p[0]&1)throw p[1];return p[1]},trys:[],ops:[]},h,_,p,x;return x={next:w(0),throw:w(1),return:w(2)},typeof Symbol=="function"&&(x[Symbol.iterator]=function(){return this}),x;function w(T){return function(C){return S([T,C])}}function S(T){if(h)throw new TypeError("Generator is already executing.");for(;y;)try{if(h=1,_&&(p=T[0]&2?_.return:T[0]?_.throw||((p=_.return)&&p.call(_),0):_.next)&&!(p=p.call(_,T[1])).done)return p;switch(_=0,p&&(T=[T[0]&2,p.value]),T[0]){case 0:case 1:p=T;break;case 4:return y.label++,{value:T[1],done:!1};case 5:y.label++,_=T[1],T=[0];continue;case 7:T=y.ops.pop(),y.trys.pop();continue;default:if(p=y.trys,!(p=p.length>0&&p[p.length-1])&&(T[0]===6||T[0]===2)){y=0;continue}if(T[0]===3&&(!p||T[1]>p[0]&&T[1]<p[3])){y.label=T[1];break}if(T[0]===6&&y.label<p[1]){y.label=p[1],p=T;break}if(p&&y.label<p[2]){y.label=p[2],y.ops.push(T);break}p[2]&&y.ops.pop(),y.trys.pop();continue}T=m.call(g,y)}catch(C){T=[6,C],_=0}finally{h=p=0}if(T[0]&5)throw T[1];return{value:T[0]?T[1]:void 0,done:!0}}};Object.defineProperty(r,"__esModule",{value:!0});var e=sr(),t=Pe(),o=zn(),d=Un(),l=Dh(),s="application/octet-stream",f="application/json",c=(function(){function g(m,y){if(this.DEFAULT_METHOD="POST",y==null&&(y={}),this.weightPathPrefix=y.weightPathPrefix,this.onProgress=y.onProgress,y.fetchFunc!=null?(t.assert(typeof y.fetchFunc=="function",function(){return"Must pass a function that matches the signature of `fetch` (see https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API)"}),this.fetch=y.fetchFunc):this.fetch=e.env().platform.fetch,t.assert(m!=null&&m.length>0,function(){return"URL path for http must not be null, undefined or empty."}),Array.isArray(m)&&t.assert(m.length===2,function(){return"URL paths for http must have a length of 2, "+("(actual length is "+m.length+").")}),this.path=m,y.requestInit!=null&&y.requestInit.body!=null)throw new Error("requestInit is expected to have no pre-existing body, but has one.");this.requestInit=y.requestInit||{}}return g.prototype.save=function(m){return a(this,void 0,void 0,function(){var y,h,_,p;return n(this,function(x){switch(x.label){case 0:if(m.modelTopology instanceof ArrayBuffer)throw new Error("BrowserHTTPRequest.save() does not support saving model topology in binary formats yet.");return y=Object.assign({method:this.DEFAULT_METHOD},this.requestInit),y.body=new FormData,h=[{paths:["./model.weights.bin"],weights:m.weightSpecs}],_={modelTopology:m.modelTopology,format:m.format,generatedBy:m.generatedBy,convertedBy:m.convertedBy,userDefinedMetadata:m.userDefinedMetadata,weightsManifest:h},y.body.append("model.json",new Blob([JSON.stringify(_)],{type:f}),"model.json"),m.weightData!=null&&y.body.append("model.weights.bin",new Blob([m.weightData],{type:s}),"model.weights.bin"),[4,this.fetch(this.path,y)];case 1:if(p=x.sent(),p.ok)return[2,{modelArtifactsInfo:o.getModelArtifactsInfoForJSON(m),responses:[p]}];throw new Error("BrowserHTTPRequest.save() failed due to HTTP response status "+(p.status+"."))}})})},g.prototype.load=function(){return a(this,void 0,void 0,function(){var m,y,h,_,p,x,w,S,T,C,R,N;return n(this,function(W){switch(W.label){case 0:return[4,this.fetch(this.path,this.requestInit)];case 1:if(m=W.sent(),!m.ok)throw new Error("Request to "+this.path+" failed with status code "+(m.status+". Please verify this URL points to ")+"the model JSON of the model to load.");W.label=2;case 2:return W.trys.push([2,4,,5]),[4,m.json()];case 3:return y=W.sent(),[3,5];case 4:throw W.sent(),h="Failed to parse model JSON of response from "+this.path+".",this.path.endsWith(".pb")?h+=" Your path contains a .pb file extension. Support for .pb models have been removed in TensorFlow.js 1.0 in favor of .json models. You can re-convert your Python TensorFlow model using the TensorFlow.js 1.0 conversion scripts or you can convert your.pb models with the 'pb2json'NPM script in the tensorflow/tfjs-converter repository.":h+=" Please make sure the server is serving valid JSON for this request.",new Error(h);case 5:if(_=y.modelTopology,p=y.weightsManifest,x=y.generatedBy,w=y.convertedBy,S=y.format,T=y.userDefinedMetadata,_==null&&p==null)throw new Error("The JSON from HTTP path "+this.path+" contains neither model topology or manifest for weights.");return p==null?[3,7]:[4,this.loadWeights(p)];case 6:N=W.sent(),C=N[0],R=N[1],W.label=7;case 7:return[2,{modelTopology:_,weightSpecs:C,weightData:R,userDefinedMetadata:T,generatedBy:x,convertedBy:w,format:S}]}})})},g.prototype.loadWeights=function(m){return a(this,void 0,void 0,function(){var y,h,_,p,x,w,S,T,C,R,N;return n(this,function(W){switch(W.label){case 0:for(y=Array.isArray(this.path)?this.path[1]:this.path,h=i(y),_=h[0],p=h[1],x=this.weightPathPrefix||_,w=[],S=0,T=m;S<T.length;S++)C=T[S],w.push.apply(w,C.weights);return R=[],m.forEach(function(j){j.paths.forEach(function(ee){R.push(x+ee+p)})}),[4,l.loadWeightsAsArrayBuffer(R,{requestInit:this.requestInit,fetchFunc:this.fetch,onProgress:this.onProgress})];case 1:return N=W.sent(),[2,[w,o.concatenateArrayBuffers(N)]]}})})},g.URL_SCHEME_REGEX=/^https?:\/\//,g})();r.HTTPRequest=c;function i(g){var m=g.lastIndexOf("/"),y=g.lastIndexOf("?"),h=g.substring(0,m),_=y>m?g.substring(y):"";return[h+"/",_]}r.parseUrl=i;function u(g){return g.match(c.URL_SCHEME_REGEX)!=null}r.isHTTPScheme=u,r.httpRouter=function(g,m){if(typeof fetch>"u")return null;var y=!0;return Array.isArray(g)?y=g.every(function(h){return u(h)}):y=u(g),y?b(g,{onProgress:m}):null},d.IORouterRegistry.registerSaveRouter(r.httpRouter),d.IORouterRegistry.registerLoadRouter(r.httpRouter);function b(g,m){return new c(g,m)}r.http=b;function v(g,m){return b(g,m)}r.browserHTTPRequest=v})(pn)),pn}var Dt={},Od;function tg(){if(Od)return Dt;Od=1;/**
 * @license
 * Copyright 2018 Google LLC. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */var r=Dt&&Dt.__awaiter||function(d,l,s,f){return new(s||(s=Promise))(function(c,i){function u(g){try{v(f.next(g))}catch(m){i(m)}}function b(g){try{v(f.throw(g))}catch(m){i(m)}}function v(g){g.done?c(g.value):new s(function(m){m(g.value)}).then(u,b)}v((f=f.apply(d,l||[])).next())})},a=Dt&&Dt.__generator||function(d,l){var s={label:0,sent:function(){if(i[0]&1)throw i[1];return i[1]},trys:[],ops:[]},f,c,i,u;return u={next:b(0),throw:b(1),return:b(2)},typeof Symbol=="function"&&(u[Symbol.iterator]=function(){return this}),u;function b(g){return function(m){return v([g,m])}}function v(g){if(f)throw new TypeError("Generator is already executing.");for(;s;)try{if(f=1,c&&(i=g[0]&2?c.return:g[0]?c.throw||((i=c.return)&&i.call(c),0):c.next)&&!(i=i.call(c,g[1])).done)return i;switch(c=0,i&&(g=[g[0]&2,i.value]),g[0]){case 0:case 1:i=g;break;case 4:return s.label++,{value:g[1],done:!1};case 5:s.label++,c=g[1],g=[0];continue;case 7:g=s.ops.pop(),s.trys.pop();continue;default:if(i=s.trys,!(i=i.length>0&&i[i.length-1])&&(g[0]===6||g[0]===2)){s=0;continue}if(g[0]===3&&(!i||g[1]>i[0]&&g[1]<i[3])){s.label=g[1];break}if(g[0]===6&&s.label<i[1]){s.label=i[1],i=g;break}if(i&&s.label<i[2]){s.label=i[2],s.ops.push(g);break}i[2]&&s.ops.pop(),s.trys.pop();continue}g=l.call(d,s)}catch(m){g=[6,m],c=0}finally{f=i=0}if(g[0]&5)throw g[1];return{value:g[0]?g[1]:void 0,done:!0}}};Object.defineProperty(Dt,"__esModule",{value:!0});var n=(function(){function d(l){this.modelArtifacts=l}return d.prototype.load=function(){return r(this,void 0,void 0,function(){return a(this,function(l){return[2,this.modelArtifacts]})})},d})(),e=(function(){function d(l){this.saveHandler=l}return d.prototype.save=function(l){return r(this,void 0,void 0,function(){return a(this,function(s){return[2,this.saveHandler(l)]})})},d})();function t(d,l,s,f){if(arguments.length===1){var c=d.modelTopology!=null||d.weightSpecs!=null;return c?new n(d):(console.warn("Please call tf.io.fromMemory() with only one argument. The argument should be of type ModelArtifacts. The multi-argument signature of tf.io.fromMemory() has been deprecated and will be removed in a future release."),new n({modelTopology:d}))}else return console.warn("Please call tf.io.fromMemory() with only one argument. The argument should be of type ModelArtifacts. The multi-argument signature of tf.io.fromMemory() has been deprecated and will be removed in a future release."),new n({modelTopology:d,weightSpecs:l,weightData:s,trainingConfig:f})}Dt.fromMemory=t;function o(d){return new e(d)}return Dt.withSaveHandler=o,Dt}var Fd;function ng(){if(Fd)return dr;Fd=1;/**
 * @license
 * Copyright 2018 Google LLC. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(dr,"__esModule",{value:!0}),Qm(),Jm();var r=Zm();dr.browserFiles=r.browserFiles;var a=rg();dr.browserHTTPRequest=a.browserHTTPRequest,dr.http=a.http,dr.isHTTPScheme=a.isHTTPScheme;var n=zn();dr.concatenateArrayBuffers=n.concatenateArrayBuffers,dr.decodeWeights=n.decodeWeights,dr.encodeWeights=n.encodeWeights,dr.getModelArtifactsInfoForJSON=n.getModelArtifactsInfoForJSON;var e=tg();dr.fromMemory=e.fromMemory,dr.withSaveHandler=e.withSaveHandler;var t=Un();dr.getLoadHandlers=t.getLoadHandlers,dr.getSaveHandlers=t.getSaveHandlers,dr.registerLoadRouter=t.registerLoadRouter,dr.registerSaveRouter=t.registerSaveRouter;var o=Dh();dr.loadWeights=o.loadWeights,dr.weightsLoaderFactory=o.weightsLoaderFactory;var d=Zs();return dr.copyModel=d.copyModel,dr.listModels=d.listModels,dr.moveModel=d.moveModel,dr.removeModel=d.removeModel,dr}var _i={},va={},Md;function ag(){if(Md)return va;Md=1;/**
 * @license
 * Copyright 2018 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(va,"__esModule",{value:!0});var r=Ve(),a=Pe(),n=gt(),e=$e();function t(o,d,l){var s=r.convertToTensor(o,"labels","confusionMatrix"),f=r.convertToTensor(d,"predictions","confusionMatrix");a.assert(l==null||l>0&&Number.isInteger(l),function(){return"If provided, numClasses must be a positive integer, "+("but got "+l)}),a.assert(s.rank===1,function(){return"Expected the rank of labels to be 1, but got "+s.rank}),a.assert(f.rank===1,function(){return"Expected the rank of predictions to be 1, "+("but got "+f.rank)}),a.assert(s.shape[0]===f.shape[0],function(){return"Mismatch in the number of examples: "+(s.shape[0]+" vs. "+f.shape[0]+". ")+"Labels and predictions should have the same number of elements."}),a.assert(l>0&&Number.isInteger(l),function(){return"numClasses is required to be a positive integer, but got "+(""+l)});var c=n.oneHot(s.asType("int32"),l),i=n.oneHot(f.asType("int32"),l);return c.transpose().matMul(i).asType("int32")}return va.confusionMatrix_=t,va.confusionMatrix=e.op({confusionMatrix_:t}),va}var Id;function og(){if(Id)return _i;Id=1;/**
 * @license
 * Copyright 2018 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(_i,"__esModule",{value:!0});var r=ag();return _i.confusionMatrix=r.confusionMatrix,_i}var kt={},Bd;function ig(){if(Bd)return kt;Bd=1;/**
 * @license
 * Copyright 2019 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */var r=kt&&kt.__awaiter||function(i,u,b,v){return new(b||(b=Promise))(function(g,m){function y(p){try{_(v.next(p))}catch(x){m(x)}}function h(p){try{_(v.throw(p))}catch(x){m(x)}}function _(p){p.done?g(p.value):new b(function(x){x(p.value)}).then(y,h)}_((v=v.apply(i,u||[])).next())})},a=kt&&kt.__generator||function(i,u){var b={label:0,sent:function(){if(m[0]&1)throw m[1];return m[1]},trys:[],ops:[]},v,g,m,y;return y={next:h(0),throw:h(1),return:h(2)},typeof Symbol=="function"&&(y[Symbol.iterator]=function(){return this}),y;function h(p){return function(x){return _([p,x])}}function _(p){if(v)throw new TypeError("Generator is already executing.");for(;b;)try{if(v=1,g&&(m=p[0]&2?g.return:p[0]?g.throw||((m=g.return)&&m.call(g),0):g.next)&&!(m=m.call(g,p[1])).done)return m;switch(g=0,m&&(p=[p[0]&2,m.value]),p[0]){case 0:case 1:m=p;break;case 4:return b.label++,{value:p[1],done:!1};case 5:b.label++,g=p[1],p=[0];continue;case 7:p=b.ops.pop(),b.trys.pop();continue;default:if(m=b.trys,!(m=m.length>0&&m[m.length-1])&&(p[0]===6||p[0]===2)){b=0;continue}if(p[0]===3&&(!m||p[1]>m[0]&&p[1]<m[3])){b.label=p[1];break}if(p[0]===6&&b.label<m[1]){b.label=m[1],m=p;break}if(m&&b.label<m[2]){b.label=m[2],b.ops.push(p);break}m[2]&&b.ops.pop(),b.trys.pop();continue}p=u.call(i,b)}catch(x){p=[6,x],g=0}finally{v=m=0}if(p[0]&5)throw p[1];return{value:p[0]?p[1]:void 0,done:!0}}};Object.defineProperty(kt,"__esModule",{value:!0});var n=Le(),e=Wn(),t=qr(),o=Ve(),d=$e(),l=ur(),s;function f(i,u){if(u===void 0&&(u=3),u>4)throw new Error("Cannot construct Tensor with more than 4 channels from pixels.");if(i==null)throw new Error("pixels passed to tf.browser.fromPixels() can not be null");var b=!1,v=!1,g=!1,m=!1,y=!1;if(i.data instanceof Uint8Array)b=!0;else if(typeof ImageData<"u"&&i instanceof ImageData)v=!0;else if(typeof HTMLVideoElement<"u"&&i instanceof HTMLVideoElement)g=!0;else if(typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement)m=!0;else if(i.getContext!=null)y=!0;else throw new Error("pixels passed to tf.browser.fromPixels() must be either an HTMLVideoElement, HTMLImageElement, HTMLCanvasElement, ImageData in browser, or OffscreenCanvas, ImageData in webworker or {data: Uint32Array, width: number, height: number}, "+("but was "+i.constructor.name));if(g){var h=2;if(g&&i.readyState<h)throw new Error("The video element has not loaded data yet. Please wait for `loadeddata` event on the <video> element.")}var _=e.getKernel("FromPixels",n.ENGINE.backendName);if(_!=null)return n.ENGINE.runKernel("FromPixels",{pixels:i},{numChannels:u});var p=g?[i.videoWidth,i.videoHeight]:[i.width,i.height],x=p[0],w=p[1],S;y?S=i.getContext("2d").getImageData(0,0,x,w).data:v||b?S=i.data:(m||g)&&(s==null&&(s=document.createElement("canvas").getContext("2d")),s.canvas.width=x,s.canvas.height=w,s.drawImage(i,0,0,x,w),S=s.getImageData(0,0,x,w).data);var T;if(u===4)T=new Int32Array(S);else{var C=x*w;T=new Int32Array(C*u);for(var R=0;R<C;R++)for(var N=0;N<u;++N)T[R*u+N]=S[R*4+N]}var W=[w,x,u];return l.tensor3d(T,W,"int32")}function c(i,u){return r(this,void 0,void 0,function(){var b,v,g,m,y,h,_,p,x,w,S,T,C,R,N,W,j,ee,U,oe,se,ne,V;return a(this,function(E){switch(E.label){case 0:if(b=o.convertToTensor(i,"img","toPixels"),i instanceof t.Tensor||(b=b.toInt()),b.rank!==2&&b.rank!==3)throw new Error("toPixels only supports rank 2 or 3 tensors, got rank "+b.rank+".");if(v=b.shape.slice(0,2),g=v[0],m=v[1],y=b.rank===2?1:b.shape[2],y>4||y===2)throw new Error("toPixels only supports depth of size "+("1, 3 or 4 but got "+y));return[4,b.data()];case 1:return h=E.sent(),_=b.min(),p=b.max(),[4,Promise.all([_.data(),p.data()])];case 2:if(x=E.sent(),w=x[0],S=x[1],T=w[0],C=S[0],_.dispose(),p.dispose(),b.dtype==="float32"){if(T<0||C>1)throw new Error("Tensor values for a float32 Tensor must be in the "+("range [0 - 1] but got range ["+T+" - "+C+"]."))}else if(b.dtype==="int32"){if(T<0||C>255)throw new Error("Tensor values for a int32 Tensor must be in the "+("range [0 - 255] but got range ["+T+" - "+C+"]."))}else throw new Error("Unsupported type for toPixels: "+b.dtype+". Please use float32 or int32 tensors.");for(R=b.dtype==="float32"?255:1,N=new Uint8ClampedArray(m*g*4),W=0;W<g*m;++W)j=void 0,ee=void 0,U=void 0,oe=void 0,y===1?(j=h[W]*R,ee=h[W]*R,U=h[W]*R,oe=255):y===3?(j=h[W*3]*R,ee=h[W*3+1]*R,U=h[W*3+2]*R,oe=255):y===4&&(j=h[W*4]*R,ee=h[W*4+1]*R,U=h[W*4+2]*R,oe=h[W*4+3]*R),se=W*4,N[se+0]=Math.round(j),N[se+1]=Math.round(ee),N[se+2]=Math.round(U),N[se+3]=Math.round(oe);return u!=null&&(u.width=m,u.height=g,ne=u.getContext("2d"),V=new ImageData(N,m,g),ne.putImageData(V,0,0)),b!==i&&b.dispose(),[2,N]}})})}return kt.toPixels=c,kt.fromPixels=d.op({fromPixels_:f}),kt}var On={},Ld;function Bt(){if(Ld)return On;Ld=1;/**
 * @license
 * Copyright 2018 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(On,"__esModule",{value:!0});var r=Pe(),a=(function(){function t(){}return t.prototype.getClassName=function(){return this.constructor.className},t.fromConfig=function(o,d){return new o(d)},t})();On.Serializable=a;var n=(function(){function t(){this.classNameMap={}}return t.getMap=function(){return t.instance==null&&(t.instance=new t),t.instance},t.register=function(o){t.getMap().classNameMap[o.className]=[o,o.fromConfig]},t})();On.SerializationMap=n;function e(t){r.assert(t.className!=null,function(){return"Class being registered does not have the static className property defined."}),r.assert(typeof t.className=="string",function(){return"className is required to be a string, but got type "+typeof t.className}),r.assert(t.className.length>0,function(){return"Class being registered has an empty-string as its className, which is disallowed."}),n.register(t)}return On.registerClass=e,On}var Ps={},Wd;function sg(){return Wd||(Wd=1,(function(r){/**
 * @license
 * Copyright 2017 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(r,"__esModule",{value:!0});var a=Le(),n=Ve(),e=Pe(),t=.001;r.TEST_EPSILON_FLOAT16=.1;function o(v,g,m){return m==null&&(m=d()),l(v,g,function(y,h){return i(y,h,m)})}r.expectArraysClose=o;function d(){return a.ENGINE.backend.floatPrecision()===32?t:r.TEST_EPSILON_FLOAT16}r.testEpsilon=d;function l(v,g,m){var y=!0;if((e.isTypedArray(v)||e.isTypedArray(g))&&(y=!1),e.isTypedArray(v)&&e.isTypedArray(g)&&(y=!0),y){var h=v.constructor.name,_=g.constructor.name;if(h!==_)throw new Error("Arrays are of different type. Actual: "+h+". "+("Expected: "+_))}if(Array.isArray(v)&&Array.isArray(g)){var p=n.inferShape(v),x=n.inferShape(g);if(!e.arraysEqual(p,x))throw new Error("Arrays have different shapes. "+("Actual: ["+p+"]. Expected: ["+x+"]"))}var w=e.isTypedArray(v)?v:e.flatten(v),S=e.isTypedArray(g)?g:e.flatten(g);if(w.length!==S.length)throw new Error("Arrays have different lengths actual: "+w.length+" vs "+("expected: "+S.length+`.
`)+("Actual:   "+w+`.
`)+("Expected: "+S+"."));for(var T=0;T<S.length;++T){var C=w[T],R=S[T];if(!m(C,R))throw new Error("Arrays differ: actual["+T+"] = "+C+", expected["+T+"] = "+R+`.
`+("Actual:   "+w+`.
`)+("Expected: "+S+"."))}}function s(v,g){v().then(function(){return g.fail()},function(){return g()})}r.expectPromiseToFail=s;function f(v,g){var m=typeof g=="string"||typeof g=="number"||typeof g=="boolean"?[g]:g;return e.isString(v)||e.isString(v[0])||e.isString(g)||e.isString(g[0])?l(v,m,function(y,h){return y==h}):l(v,g,function(y,h){return i(y,h,0)})}r.expectArraysEqual=f;function c(v,g,m){if(m==null&&(m=d()),!i(v,g,m))throw new Error("Numbers differ: actual === "+v+", expected === "+g)}r.expectNumbersClose=c;function i(v,g,m){return!isFinite(v)&&!isFinite(g)?!0:!(isNaN(v)||isNaN(g)||Math.abs(v-g)>m)}function u(v,g,m){for(var y=0;y<v.length;y++)if(v[y]<g||v[y]>m)throw new Error("Value out of range:"+v[y]+" low: "+g+", high: "+m)}r.expectValuesInRange=u;function b(v,g){expect(new Float32Array(v)).toEqual(new Float32Array(g))}r.expectArrayBuffersEqual=b})(Ps)),Ps}var bi={},Gd;function ug(){if(Gd)return bi;Gd=1;/** @license See the LICENSE file. */Object.defineProperty(bi,"__esModule",{value:!0});var r="1.7.0";return bi.version=r,bi}var At={},qd;function cg(){if(qd)return At;qd=1;/**
 * @license
 * Copyright 2019 Google LLC. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(At,"__esModule",{value:!0});var r=ph();At.gpgpu_util=r;var a=ba();At.webgl_util=a;var n=sr(),e=yh();At.MathBackendWebGL=e.MathBackendWebGL;var t=Li();At.setWebGLContext=t.setWebGLContext;var o=mh();At.GPGPUContext=o.GPGPUContext;function d(){n.env().set("WEBGL_FORCE_F16_TEXTURES",!0)}return At.forceHalfFloat=d,At}var at={},ot={},zd;function gn(){if(zd)return ot;zd=1;/**
 * @license
 * Copyright 2018 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */var r=ot&&ot.__extends||(function(){var s=function(f,c){return s=Object.setPrototypeOf||{__proto__:[]}instanceof Array&&function(i,u){i.__proto__=u}||function(i,u){for(var b in u)u.hasOwnProperty(b)&&(i[b]=u[b])},s(f,c)};return function(f,c){s(f,c);function i(){this.constructor=f}f.prototype=c===null?Object.create(c):(i.prototype=c.prototype,new i)}})(),a=ot&&ot.__awaiter||function(s,f,c,i){return new(c||(c=Promise))(function(u,b){function v(y){try{m(i.next(y))}catch(h){b(h)}}function g(y){try{m(i.throw(y))}catch(h){b(h)}}function m(y){y.done?u(y.value):new c(function(h){h(y.value)}).then(v,g)}m((i=i.apply(s,f||[])).next())})},n=ot&&ot.__generator||function(s,f){var c={label:0,sent:function(){if(b[0]&1)throw b[1];return b[1]},trys:[],ops:[]},i,u,b,v;return v={next:g(0),throw:g(1),return:g(2)},typeof Symbol=="function"&&(v[Symbol.iterator]=function(){return this}),v;function g(y){return function(h){return m([y,h])}}function m(y){if(i)throw new TypeError("Generator is already executing.");for(;c;)try{if(i=1,u&&(b=y[0]&2?u.return:y[0]?u.throw||((b=u.return)&&b.call(u),0):u.next)&&!(b=b.call(u,y[1])).done)return b;switch(u=0,b&&(y=[y[0]&2,b.value]),y[0]){case 0:case 1:b=y;break;case 4:return c.label++,{value:y[1],done:!1};case 5:c.label++,u=y[1],y=[0];continue;case 7:y=c.ops.pop(),c.trys.pop();continue;default:if(b=c.trys,!(b=b.length>0&&b[b.length-1])&&(y[0]===6||y[0]===2)){c=0;continue}if(y[0]===3&&(!b||y[1]>b[0]&&y[1]<b[3])){c.label=y[1];break}if(y[0]===6&&c.label<b[1]){c.label=b[1],b=y;break}if(b&&c.label<b[2]){c.label=b[2],c.ops.push(y);break}b[2]&&c.ops.pop(),c.trys.pop();continue}y=f.call(s,c)}catch(h){y=[6,h],u=0}finally{i=b=0}if(y[0]&5)throw y[1];return{value:y[0]?y[1]:void 0,done:!0}}};Object.defineProperty(ot,"__esModule",{value:!0});var e=Ur(),t=Ea(),o=zr(),d=Bt(),l=(function(s){r(f,s);function f(){return s!==null&&s.apply(this,arguments)||this}return f.prototype.minimize=function(c,i,u){i===void 0&&(i=!1);var b=this.computeGradients(c,u),v=b.value,g=b.grads;if(u!=null){var m=u.map(function(y){return{name:y.name,tensor:g[y.name]}});this.applyGradients(m)}else this.applyGradients(g);return e.dispose(g),i?v:(v.dispose(),null)},Object.defineProperty(f.prototype,"iterations",{get:function(){return this.iterations_==null&&(this.iterations_=0),this.iterations_},enumerable:!0,configurable:!0}),f.prototype.incrementIterations=function(){this.iterations_=this.iterations+1},f.prototype.computeGradients=function(c,i){return t.variableGrads(c,i)},f.prototype.dispose=function(){this.iterations_!=null&&e.dispose(this.iterations_)},f.prototype.saveIterations=function(){return a(this,void 0,void 0,function(){return n(this,function(c){return this.iterations_==null&&(this.iterations_=0),[2,{name:"iter",tensor:o.scalar(this.iterations_,"int32")}]})})},f.prototype.getWeights=function(){return a(this,void 0,void 0,function(){return n(this,function(c){throw new Error("getWeights() is not implemented for this optimizer yet.")})})},f.prototype.setWeights=function(c){return a(this,void 0,void 0,function(){return n(this,function(i){throw new Error("setWeights() is not implemented for this optimizer class "+(""+this.getClassName()))})})},f.prototype.extractIterations=function(c){return a(this,void 0,void 0,function(){var i;return n(this,function(u){switch(u.label){case 0:return i=this,[4,c[0].tensor.data()];case 1:return i.iterations_=u.sent()[0],[2,c.slice(1)]}})})},f})(d.Serializable);return ot.Optimizer=l,Object.defineProperty(l,Symbol.hasInstance,{value:function(s){return s.minimize!=null&&s.computeGradients!=null&&s.applyGradients!=null}}),ot}var Ud;function eu(){if(Ud)return at;Ud=1;/**
 * @license
 * Copyright 2018 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */var r=at&&at.__extends||(function(){var f=function(c,i){return f=Object.setPrototypeOf||{__proto__:[]}instanceof Array&&function(u,b){u.__proto__=b}||function(u,b){for(var v in b)b.hasOwnProperty(v)&&(u[v]=b[v])},f(c,i)};return function(c,i){f(c,i);function u(){this.constructor=c}c.prototype=i===null?Object.create(i):(u.prototype=i.prototype,new u)}})(),a=at&&at.__awaiter||function(f,c,i,u){return new(i||(i=Promise))(function(b,v){function g(h){try{y(u.next(h))}catch(_){v(_)}}function m(h){try{y(u.throw(h))}catch(_){v(_)}}function y(h){h.done?b(h.value):new i(function(_){_(h.value)}).then(g,m)}y((u=u.apply(f,c||[])).next())})},n=at&&at.__generator||function(f,c){var i={label:0,sent:function(){if(v[0]&1)throw v[1];return v[1]},trys:[],ops:[]},u,b,v,g;return g={next:m(0),throw:m(1),return:m(2)},typeof Symbol=="function"&&(g[Symbol.iterator]=function(){return this}),g;function m(h){return function(_){return y([h,_])}}function y(h){if(u)throw new TypeError("Generator is already executing.");for(;i;)try{if(u=1,b&&(v=h[0]&2?b.return:h[0]?b.throw||((v=b.return)&&v.call(b),0):b.next)&&!(v=v.call(b,h[1])).done)return v;switch(b=0,v&&(h=[h[0]&2,v.value]),h[0]){case 0:case 1:v=h;break;case 4:return i.label++,{value:h[1],done:!1};case 5:i.label++,b=h[1],h=[0];continue;case 7:h=i.ops.pop(),i.trys.pop();continue;default:if(v=i.trys,!(v=v.length>0&&v[v.length-1])&&(h[0]===6||h[0]===2)){i=0;continue}if(h[0]===3&&(!v||h[1]>v[0]&&h[1]<v[3])){i.label=h[1];break}if(h[0]===6&&i.label<v[1]){i.label=v[1],v=h;break}if(v&&i.label<v[2]){i.label=v[2],i.ops.push(h);break}v[2]&&i.ops.pop(),i.trys.pop();continue}h=c.call(f,i)}catch(_){h=[6,_],b=0}finally{u=v=0}if(h[0]&5)throw h[1];return{value:h[0]?h[1]:void 0,done:!0}}};Object.defineProperty(at,"__esModule",{value:!0});var e=Le(),t=Ur(),o=zr(),d=Bt(),l=gn(),s=(function(f){r(c,f);function c(i,u,b){b===void 0&&(b=null);var v=f.call(this)||this;return v.learningRate=i,v.rho=u,v.epsilon=b,v.accumulatedGrads=[],v.accumulatedUpdates=[],b==null&&(v.epsilon=e.ENGINE.backend.epsilon()),v}return c.prototype.applyGradients=function(i){var u=this,b=Array.isArray(i)?i.map(function(v){return v.name}):Object.keys(i);b.forEach(function(v,g){var m=e.ENGINE.registeredVariables[v],y=!1;u.accumulatedGrads[g]==null&&(u.accumulatedGrads[g]={originalName:v+"/accum_grad",variable:t.tidy(function(){return o.zerosLike(m).variable(y)})}),u.accumulatedUpdates[g]==null&&(u.accumulatedUpdates[g]={originalName:v+"/accum_var",variable:t.tidy(function(){return o.zerosLike(m).variable(y)})});var h=Array.isArray(i)?i[g].tensor:i[v];if(h!=null){var _=u.accumulatedGrads[g].variable,p=u.accumulatedUpdates[g].variable;t.tidy(function(){var x=_.mul(u.rho).add(h.square().mul(1-u.rho)),w=p.add(u.epsilon).sqrt().div(_.add(u.epsilon).sqrt()).mul(h),S=p.mul(u.rho).add(w.square().mul(1-u.rho));_.assign(x),p.assign(S);var T=w.mul(-u.learningRate).add(m);m.assign(T)})}}),this.incrementIterations()},c.prototype.dispose=function(){this.accumulatedUpdates!=null&&(t.dispose(this.accumulatedGrads.map(function(i){return i.variable})),t.dispose(this.accumulatedUpdates.map(function(i){return i.variable})))},c.prototype.getWeights=function(){return a(this,void 0,void 0,function(){var i;return n(this,function(u){switch(u.label){case 0:return i=this.accumulatedGrads.concat(this.accumulatedUpdates),[4,this.saveIterations()];case 1:return[2,[u.sent()].concat(i.map(function(b){return{name:b.originalName,tensor:b.variable}}))]}})})},c.prototype.setWeights=function(i){return a(this,void 0,void 0,function(){var u,b;return n(this,function(v){switch(v.label){case 0:return[4,this.extractIterations(i)];case 1:return i=v.sent(),u=i.length/2,b=!1,this.accumulatedGrads=i.slice(0,u).map(function(g){return{originalName:g.name,variable:g.tensor.variable(b)}}),this.accumulatedUpdates=i.slice(u,u*2).map(function(g){return{originalName:g.name,variable:g.tensor.variable(b)}}),[2]}})})},c.prototype.getConfig=function(){return{learningRate:this.learningRate,rho:this.rho,epsilon:this.epsilon}},c.fromConfig=function(i,u){return new i(u.learningRate,u.rho,u.epsilon)},c.className="Adadelta",c})(l.Optimizer);return at.AdadeltaOptimizer=s,d.registerClass(s),at}var it={},Vd;function ru(){if(Vd)return it;Vd=1;/**
 * @license
 * Copyright 2018 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */var r=it&&it.__extends||(function(){var f=function(c,i){return f=Object.setPrototypeOf||{__proto__:[]}instanceof Array&&function(u,b){u.__proto__=b}||function(u,b){for(var v in b)b.hasOwnProperty(v)&&(u[v]=b[v])},f(c,i)};return function(c,i){f(c,i);function u(){this.constructor=c}c.prototype=i===null?Object.create(i):(u.prototype=i.prototype,new u)}})(),a=it&&it.__awaiter||function(f,c,i,u){return new(i||(i=Promise))(function(b,v){function g(h){try{y(u.next(h))}catch(_){v(_)}}function m(h){try{y(u.throw(h))}catch(_){v(_)}}function y(h){h.done?b(h.value):new i(function(_){_(h.value)}).then(g,m)}y((u=u.apply(f,c||[])).next())})},n=it&&it.__generator||function(f,c){var i={label:0,sent:function(){if(v[0]&1)throw v[1];return v[1]},trys:[],ops:[]},u,b,v,g;return g={next:m(0),throw:m(1),return:m(2)},typeof Symbol=="function"&&(g[Symbol.iterator]=function(){return this}),g;function m(h){return function(_){return y([h,_])}}function y(h){if(u)throw new TypeError("Generator is already executing.");for(;i;)try{if(u=1,b&&(v=h[0]&2?b.return:h[0]?b.throw||((v=b.return)&&v.call(b),0):b.next)&&!(v=v.call(b,h[1])).done)return v;switch(b=0,v&&(h=[h[0]&2,v.value]),h[0]){case 0:case 1:v=h;break;case 4:return i.label++,{value:h[1],done:!1};case 5:i.label++,b=h[1],h=[0];continue;case 7:h=i.ops.pop(),i.trys.pop();continue;default:if(v=i.trys,!(v=v.length>0&&v[v.length-1])&&(h[0]===6||h[0]===2)){i=0;continue}if(h[0]===3&&(!v||h[1]>v[0]&&h[1]<v[3])){i.label=h[1];break}if(h[0]===6&&i.label<v[1]){i.label=v[1],v=h;break}if(v&&i.label<v[2]){i.label=v[2],i.ops.push(h);break}v[2]&&i.ops.pop(),i.trys.pop();continue}h=c.call(f,i)}catch(_){h=[6,_],b=0}finally{u=v=0}if(h[0]&5)throw h[1];return{value:h[0]?h[1]:void 0,done:!0}}};Object.defineProperty(it,"__esModule",{value:!0});var e=Le(),t=Ur(),o=zr(),d=Bt(),l=gn(),s=(function(f){r(c,f);function c(i,u){u===void 0&&(u=.1);var b=f.call(this)||this;return b.learningRate=i,b.initialAccumulatorValue=u,b.accumulatedGrads=[],b}return c.prototype.applyGradients=function(i){var u=this,b=Array.isArray(i)?i.map(function(v){return v.name}):Object.keys(i);b.forEach(function(v,g){var m=e.ENGINE.registeredVariables[v];if(u.accumulatedGrads[g]==null){var y=!1;u.accumulatedGrads[g]={originalName:v+"/accumulator",variable:t.tidy(function(){return o.fill(m.shape,u.initialAccumulatorValue).variable(y)})}}var h=Array.isArray(i)?i[g].tensor:i[v];if(h!=null){var _=u.accumulatedGrads[g].variable;t.tidy(function(){var p=_.add(h.square());_.assign(p);var x=h.div(p.add(e.ENGINE.backend.epsilon()).sqrt()).mul(-u.learningRate).add(m);m.assign(x)})}}),this.incrementIterations()},c.prototype.dispose=function(){this.accumulatedGrads!=null&&t.dispose(this.accumulatedGrads.map(function(i){return i.variable}))},c.prototype.getWeights=function(){return a(this,void 0,void 0,function(){return n(this,function(i){switch(i.label){case 0:return[4,this.saveIterations()];case 1:return[2,[i.sent()].concat(this.accumulatedGrads.map(function(u){return{name:u.originalName,tensor:u.variable}}))]}})})},c.prototype.setWeights=function(i){return a(this,void 0,void 0,function(){var u;return n(this,function(b){switch(b.label){case 0:return[4,this.extractIterations(i)];case 1:return i=b.sent(),u=!1,this.accumulatedGrads=i.map(function(v){return{originalName:v.name,variable:v.tensor.variable(u)}}),[2]}})})},c.prototype.getConfig=function(){return{learningRate:this.learningRate,initialAccumulatorValue:this.initialAccumulatorValue}},c.fromConfig=function(i,u){return new i(u.learningRate,u.initialAccumulatorValue)},c.className="Adagrad",c})(l.Optimizer);return it.AdagradOptimizer=s,d.registerClass(s),it}var st={},Hd;function tu(){if(Hd)return st;Hd=1;/**
 * @license
 * Copyright 2018 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */var r=st&&st.__extends||(function(){var f=function(c,i){return f=Object.setPrototypeOf||{__proto__:[]}instanceof Array&&function(u,b){u.__proto__=b}||function(u,b){for(var v in b)b.hasOwnProperty(v)&&(u[v]=b[v])},f(c,i)};return function(c,i){f(c,i);function u(){this.constructor=c}c.prototype=i===null?Object.create(i):(u.prototype=i.prototype,new u)}})(),a=st&&st.__awaiter||function(f,c,i,u){return new(i||(i=Promise))(function(b,v){function g(h){try{y(u.next(h))}catch(_){v(_)}}function m(h){try{y(u.throw(h))}catch(_){v(_)}}function y(h){h.done?b(h.value):new i(function(_){_(h.value)}).then(g,m)}y((u=u.apply(f,c||[])).next())})},n=st&&st.__generator||function(f,c){var i={label:0,sent:function(){if(v[0]&1)throw v[1];return v[1]},trys:[],ops:[]},u,b,v,g;return g={next:m(0),throw:m(1),return:m(2)},typeof Symbol=="function"&&(g[Symbol.iterator]=function(){return this}),g;function m(h){return function(_){return y([h,_])}}function y(h){if(u)throw new TypeError("Generator is already executing.");for(;i;)try{if(u=1,b&&(v=h[0]&2?b.return:h[0]?b.throw||((v=b.return)&&v.call(b),0):b.next)&&!(v=v.call(b,h[1])).done)return v;switch(b=0,v&&(h=[h[0]&2,v.value]),h[0]){case 0:case 1:v=h;break;case 4:return i.label++,{value:h[1],done:!1};case 5:i.label++,b=h[1],h=[0];continue;case 7:h=i.ops.pop(),i.trys.pop();continue;default:if(v=i.trys,!(v=v.length>0&&v[v.length-1])&&(h[0]===6||h[0]===2)){i=0;continue}if(h[0]===3&&(!v||h[1]>v[0]&&h[1]<v[3])){i.label=h[1];break}if(h[0]===6&&i.label<v[1]){i.label=v[1],v=h;break}if(v&&i.label<v[2]){i.label=v[2],i.ops.push(h);break}v[2]&&i.ops.pop(),i.trys.pop();continue}h=c.call(f,i)}catch(_){h=[6,_],b=0}finally{u=v=0}if(h[0]&5)throw h[1];return{value:h[0]?h[1]:void 0,done:!0}}};Object.defineProperty(st,"__esModule",{value:!0});var e=Le(),t=Ur(),o=zr(),d=Bt(),l=gn(),s=(function(f){r(c,f);function c(i,u,b,v){v===void 0&&(v=null);var g=f.call(this)||this;return g.learningRate=i,g.beta1=u,g.beta2=b,g.epsilon=v,g.accumulatedFirstMoment=[],g.accumulatedSecondMoment=[],t.tidy(function(){g.accBeta1=o.scalar(u).variable(),g.accBeta2=o.scalar(b).variable()}),v==null&&(g.epsilon=e.ENGINE.backend.epsilon()),g}return c.prototype.applyGradients=function(i){var u=this,b=Array.isArray(i)?i.map(function(v){return v.name}):Object.keys(i);t.tidy(function(){var v=o.sub(1,u.accBeta1),g=o.sub(1,u.accBeta2);b.forEach(function(m,y){var h=e.ENGINE.registeredVariables[m],_=!1;u.accumulatedFirstMoment[y]==null&&(u.accumulatedFirstMoment[y]={originalName:m+"/m",variable:t.tidy(function(){return o.zerosLike(h).variable(_)})}),u.accumulatedSecondMoment[y]==null&&(u.accumulatedSecondMoment[y]={originalName:m+"/v",variable:t.tidy(function(){return o.zerosLike(h).variable(_)})});var p=Array.isArray(i)?i[y].tensor:i[m];if(p!=null){var x=u.accumulatedFirstMoment[y].variable,w=u.accumulatedSecondMoment[y].variable,S=x.mul(u.beta1).add(p.mul(1-u.beta1)),T=w.mul(u.beta2).add(p.square().mul(1-u.beta2)),C=S.div(v),R=T.div(g);x.assign(S),w.assign(T);var N=C.div(R.sqrt().add(u.epsilon)).mul(-u.learningRate).add(h);h.assign(N)}}),u.accBeta1.assign(u.accBeta1.mul(u.beta1)),u.accBeta2.assign(u.accBeta2.mul(u.beta2))}),this.incrementIterations()},c.prototype.dispose=function(){this.accBeta1.dispose(),this.accBeta2.dispose(),this.accumulatedFirstMoment!=null&&t.dispose(this.accumulatedFirstMoment.map(function(i){return i.variable})),this.accumulatedSecondMoment!=null&&t.dispose(this.accumulatedSecondMoment.map(function(i){return i.variable}))},c.prototype.getWeights=function(){return a(this,void 0,void 0,function(){var i;return n(this,function(u){switch(u.label){case 0:return i=this.accumulatedFirstMoment.concat(this.accumulatedSecondMoment),[4,this.saveIterations()];case 1:return[2,[u.sent()].concat(i.map(function(b){return{name:b.originalName,tensor:b.variable}}))]}})})},c.prototype.setWeights=function(i){return a(this,void 0,void 0,function(){var u,b,v=this;return n(this,function(g){switch(g.label){case 0:return[4,this.extractIterations(i)];case 1:return i=g.sent(),t.tidy(function(){v.accBeta1.assign(o.pow(v.beta1,v.iterations_+1)),v.accBeta2.assign(o.pow(v.beta2,v.iterations_+1))}),u=i.length/2,b=!1,this.accumulatedFirstMoment=i.slice(0,u).map(function(m){return{originalName:m.name,variable:m.tensor.variable(b)}}),this.accumulatedSecondMoment=i.slice(u,u*2).map(function(m){return{originalName:m.name,variable:m.tensor.variable(b)}}),[2]}})})},c.prototype.getConfig=function(){return{learningRate:this.learningRate,beta1:this.beta1,beta2:this.beta2,epsilon:this.epsilon}},c.fromConfig=function(i,u){return new i(u.learningRate,u.beta1,u.beta2,u.epsilon)},c.className="Adam",c})(l.Optimizer);return st.AdamOptimizer=s,d.registerClass(s),st}var ut={},$d;function nu(){if($d)return ut;$d=1;/**
 * @license
 * Copyright 2018 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */var r=ut&&ut.__extends||(function(){var f=function(c,i){return f=Object.setPrototypeOf||{__proto__:[]}instanceof Array&&function(u,b){u.__proto__=b}||function(u,b){for(var v in b)b.hasOwnProperty(v)&&(u[v]=b[v])},f(c,i)};return function(c,i){f(c,i);function u(){this.constructor=c}c.prototype=i===null?Object.create(i):(u.prototype=i.prototype,new u)}})(),a=ut&&ut.__awaiter||function(f,c,i,u){return new(i||(i=Promise))(function(b,v){function g(h){try{y(u.next(h))}catch(_){v(_)}}function m(h){try{y(u.throw(h))}catch(_){v(_)}}function y(h){h.done?b(h.value):new i(function(_){_(h.value)}).then(g,m)}y((u=u.apply(f,c||[])).next())})},n=ut&&ut.__generator||function(f,c){var i={label:0,sent:function(){if(v[0]&1)throw v[1];return v[1]},trys:[],ops:[]},u,b,v,g;return g={next:m(0),throw:m(1),return:m(2)},typeof Symbol=="function"&&(g[Symbol.iterator]=function(){return this}),g;function m(h){return function(_){return y([h,_])}}function y(h){if(u)throw new TypeError("Generator is already executing.");for(;i;)try{if(u=1,b&&(v=h[0]&2?b.return:h[0]?b.throw||((v=b.return)&&v.call(b),0):b.next)&&!(v=v.call(b,h[1])).done)return v;switch(b=0,v&&(h=[h[0]&2,v.value]),h[0]){case 0:case 1:v=h;break;case 4:return i.label++,{value:h[1],done:!1};case 5:i.label++,b=h[1],h=[0];continue;case 7:h=i.ops.pop(),i.trys.pop();continue;default:if(v=i.trys,!(v=v.length>0&&v[v.length-1])&&(h[0]===6||h[0]===2)){i=0;continue}if(h[0]===3&&(!v||h[1]>v[0]&&h[1]<v[3])){i.label=h[1];break}if(h[0]===6&&i.label<v[1]){i.label=v[1],v=h;break}if(v&&i.label<v[2]){i.label=v[2],i.ops.push(h);break}v[2]&&i.ops.pop(),i.trys.pop();continue}h=c.call(f,i)}catch(_){h=[6,_],b=0}finally{u=v=0}if(h[0]&5)throw h[1];return{value:h[0]?h[1]:void 0,done:!0}}};Object.defineProperty(ut,"__esModule",{value:!0});var e=Le(),t=Ur(),o=zr(),d=Bt(),l=gn(),s=(function(f){r(c,f);function c(i,u,b,v,g){v===void 0&&(v=null),g===void 0&&(g=0);var m=f.call(this)||this;return m.learningRate=i,m.beta1=u,m.beta2=b,m.epsilon=v,m.decay=g,m.accumulatedFirstMoment=[],m.accumulatedWeightedInfNorm=[],t.tidy(function(){m.iteration=o.scalar(0).variable(),m.accBeta1=o.scalar(u).variable()}),v==null&&(m.epsilon=e.ENGINE.backend.epsilon()),m}return c.prototype.applyGradients=function(i){var u=this,b=Array.isArray(i)?i.map(function(v){return v.name}):Object.keys(i);t.tidy(function(){var v=o.sub(1,u.accBeta1),g=o.div(-u.learningRate,u.iteration.mul(u.decay).add(1));b.forEach(function(m,y){var h=e.ENGINE.registeredVariables[m],_=!1;u.accumulatedFirstMoment[y]==null&&(u.accumulatedFirstMoment[y]={originalName:m+"/m",variable:o.zerosLike(h).variable(_)}),u.accumulatedWeightedInfNorm[y]==null&&(u.accumulatedWeightedInfNorm[y]={originalName:m+"/v",variable:o.zerosLike(h).variable(_)});var p=Array.isArray(i)?i[y].tensor:i[m];if(p!=null){var x=u.accumulatedFirstMoment[y].variable,w=u.accumulatedWeightedInfNorm[y].variable,S=x.mul(u.beta1).add(p.mul(1-u.beta1)),T=w.mul(u.beta2),C=p.abs(),R=T.maximum(C);x.assign(S),w.assign(R);var N=g.div(v).mul(S.div(R.add(u.epsilon))).add(h);h.assign(N)}}),u.iteration.assign(u.iteration.add(1)),u.accBeta1.assign(u.accBeta1.mul(u.beta1))}),this.incrementIterations()},c.prototype.dispose=function(){this.accBeta1.dispose(),this.iteration.dispose(),this.accumulatedFirstMoment!=null&&t.dispose(this.accumulatedFirstMoment.map(function(i){return i.variable})),this.accumulatedWeightedInfNorm!=null&&t.dispose(this.accumulatedWeightedInfNorm.map(function(i){return i.variable}))},c.prototype.getWeights=function(){return a(this,void 0,void 0,function(){return n(this,function(i){throw new Error("getWeights() is not implemented for Adamax yet.")})})},c.prototype.setWeights=function(i){return a(this,void 0,void 0,function(){return n(this,function(u){throw new Error("setWeights() is not implemented for Adamax yet.")})})},c.prototype.getConfig=function(){return{learningRate:this.learningRate,beta1:this.beta1,beta2:this.beta2,epsilon:this.epsilon,decay:this.decay}},c.fromConfig=function(i,u){return new i(u.learningRate,u.beta1,u.beta2,u.epsilon,u.decay)},c.className="Adamax",c})(l.Optimizer);return ut.AdamaxOptimizer=s,d.registerClass(s),ut}var ct={},lt={},jd;function Vi(){if(jd)return lt;jd=1;/**
 * @license
 * Copyright 2018 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */var r=lt&&lt.__extends||(function(){var f=function(c,i){return f=Object.setPrototypeOf||{__proto__:[]}instanceof Array&&function(u,b){u.__proto__=b}||function(u,b){for(var v in b)b.hasOwnProperty(v)&&(u[v]=b[v])},f(c,i)};return function(c,i){f(c,i);function u(){this.constructor=c}c.prototype=i===null?Object.create(i):(u.prototype=i.prototype,new u)}})(),a=lt&&lt.__awaiter||function(f,c,i,u){return new(i||(i=Promise))(function(b,v){function g(h){try{y(u.next(h))}catch(_){v(_)}}function m(h){try{y(u.throw(h))}catch(_){v(_)}}function y(h){h.done?b(h.value):new i(function(_){_(h.value)}).then(g,m)}y((u=u.apply(f,c||[])).next())})},n=lt&&lt.__generator||function(f,c){var i={label:0,sent:function(){if(v[0]&1)throw v[1];return v[1]},trys:[],ops:[]},u,b,v,g;return g={next:m(0),throw:m(1),return:m(2)},typeof Symbol=="function"&&(g[Symbol.iterator]=function(){return this}),g;function m(h){return function(_){return y([h,_])}}function y(h){if(u)throw new TypeError("Generator is already executing.");for(;i;)try{if(u=1,b&&(v=h[0]&2?b.return:h[0]?b.throw||((v=b.return)&&v.call(b),0):b.next)&&!(v=v.call(b,h[1])).done)return v;switch(b=0,v&&(h=[h[0]&2,v.value]),h[0]){case 0:case 1:v=h;break;case 4:return i.label++,{value:h[1],done:!1};case 5:i.label++,b=h[1],h=[0];continue;case 7:h=i.ops.pop(),i.trys.pop();continue;default:if(v=i.trys,!(v=v.length>0&&v[v.length-1])&&(h[0]===6||h[0]===2)){i=0;continue}if(h[0]===3&&(!v||h[1]>v[0]&&h[1]<v[3])){i.label=h[1];break}if(h[0]===6&&i.label<v[1]){i.label=v[1],v=h;break}if(v&&i.label<v[2]){i.label=v[2],i.ops.push(h);break}v[2]&&i.ops.pop(),i.trys.pop();continue}h=c.call(f,i)}catch(_){h=[6,_],b=0}finally{u=v=0}if(h[0]&5)throw h[1];return{value:h[0]?h[1]:void 0,done:!0}}};Object.defineProperty(lt,"__esModule",{value:!0});var e=Le(),t=Ur(),o=zr(),d=Bt(),l=gn(),s=(function(f){r(c,f);function c(i){var u=f.call(this)||this;return u.learningRate=i,u.setLearningRate(i),u}return c.prototype.applyGradients=function(i){var u=this,b=Array.isArray(i)?i.map(function(v){return v.name}):Object.keys(i);b.forEach(function(v,g){var m=Array.isArray(i)?i[g].tensor:i[v];if(m!=null){var y=e.ENGINE.registeredVariables[v];t.tidy(function(){var h=u.c.mul(m).add(y);y.assign(h)})}}),this.incrementIterations()},c.prototype.setLearningRate=function(i){this.learningRate=i,this.c!=null&&this.c.dispose(),this.c=t.keep(o.scalar(-i))},c.prototype.dispose=function(){this.c.dispose()},c.prototype.getWeights=function(){return a(this,void 0,void 0,function(){return n(this,function(i){switch(i.label){case 0:return[4,this.saveIterations()];case 1:return[2,[i.sent()]]}})})},c.prototype.setWeights=function(i){return a(this,void 0,void 0,function(){return n(this,function(u){switch(u.label){case 0:return[4,this.extractIterations(i)];case 1:if(i=u.sent(),i.length!==0)throw new Error("SGD optimizer does not have settable weights.");return[2]}})})},c.prototype.getConfig=function(){return{learningRate:this.learningRate}},c.fromConfig=function(i,u){return new i(u.learningRate)},c.className="SGD",c})(l.Optimizer);return lt.SGDOptimizer=s,d.registerClass(s),lt}var Kd;function au(){if(Kd)return ct;Kd=1;/**
 * @license
 * Copyright 2018 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */var r=ct&&ct.__extends||(function(){var f=function(c,i){return f=Object.setPrototypeOf||{__proto__:[]}instanceof Array&&function(u,b){u.__proto__=b}||function(u,b){for(var v in b)b.hasOwnProperty(v)&&(u[v]=b[v])},f(c,i)};return function(c,i){f(c,i);function u(){this.constructor=c}c.prototype=i===null?Object.create(i):(u.prototype=i.prototype,new u)}})(),a=ct&&ct.__awaiter||function(f,c,i,u){return new(i||(i=Promise))(function(b,v){function g(h){try{y(u.next(h))}catch(_){v(_)}}function m(h){try{y(u.throw(h))}catch(_){v(_)}}function y(h){h.done?b(h.value):new i(function(_){_(h.value)}).then(g,m)}y((u=u.apply(f,c||[])).next())})},n=ct&&ct.__generator||function(f,c){var i={label:0,sent:function(){if(v[0]&1)throw v[1];return v[1]},trys:[],ops:[]},u,b,v,g;return g={next:m(0),throw:m(1),return:m(2)},typeof Symbol=="function"&&(g[Symbol.iterator]=function(){return this}),g;function m(h){return function(_){return y([h,_])}}function y(h){if(u)throw new TypeError("Generator is already executing.");for(;i;)try{if(u=1,b&&(v=h[0]&2?b.return:h[0]?b.throw||((v=b.return)&&v.call(b),0):b.next)&&!(v=v.call(b,h[1])).done)return v;switch(b=0,v&&(h=[h[0]&2,v.value]),h[0]){case 0:case 1:v=h;break;case 4:return i.label++,{value:h[1],done:!1};case 5:i.label++,b=h[1],h=[0];continue;case 7:h=i.ops.pop(),i.trys.pop();continue;default:if(v=i.trys,!(v=v.length>0&&v[v.length-1])&&(h[0]===6||h[0]===2)){i=0;continue}if(h[0]===3&&(!v||h[1]>v[0]&&h[1]<v[3])){i.label=h[1];break}if(h[0]===6&&i.label<v[1]){i.label=v[1],v=h;break}if(v&&i.label<v[2]){i.label=v[2],i.ops.push(h);break}v[2]&&i.ops.pop(),i.trys.pop();continue}h=c.call(f,i)}catch(_){h=[6,_],b=0}finally{u=v=0}if(h[0]&5)throw h[1];return{value:h[0]?h[1]:void 0,done:!0}}};Object.defineProperty(ct,"__esModule",{value:!0});var e=Le(),t=Ur(),o=zr(),d=Bt(),l=Vi(),s=(function(f){r(c,f);function c(i,u,b){b===void 0&&(b=!1);var v=f.call(this,i)||this;return v.learningRate=i,v.momentum=u,v.useNesterov=b,v.accumulations=[],v.m=o.scalar(v.momentum),v}return c.prototype.applyGradients=function(i){var u=this,b=Array.isArray(i)?i.map(function(v){return v.name}):Object.keys(i);b.forEach(function(v,g){var m=e.ENGINE.registeredVariables[v];if(u.accumulations[g]==null){var y=!1;u.accumulations[g]={originalName:v+"/momentum",variable:t.tidy(function(){return o.zerosLike(m).variable(y)})}}var h=u.accumulations[g].variable,_=Array.isArray(i)?i[g].tensor:i[v];_!=null&&t.tidy(function(){var p,x=u.m.mul(h).add(_);u.useNesterov?p=u.c.mul(_.add(x.mul(u.m))).add(m):p=u.c.mul(x).add(m),h.assign(x),m.assign(p)})}),this.incrementIterations()},c.prototype.dispose=function(){this.m.dispose(),this.accumulations!=null&&t.dispose(this.accumulations.map(function(i){return i.variable}))},c.prototype.setMomentum=function(i){this.momentum=i},c.prototype.getWeights=function(){return a(this,void 0,void 0,function(){return n(this,function(i){switch(i.label){case 0:return[4,this.saveIterations()];case 1:return[2,[i.sent()].concat(this.accumulations.map(function(u){return{name:u.originalName,tensor:u.variable}}))]}})})},c.prototype.setWeights=function(i){return a(this,void 0,void 0,function(){var u;return n(this,function(b){switch(b.label){case 0:return[4,this.extractIterations(i)];case 1:return i=b.sent(),u=!1,this.accumulations=i.map(function(v){return{originalName:v.name,variable:v.tensor.variable(u)}}),[2]}})})},c.prototype.getConfig=function(){return{learningRate:this.learningRate,momentum:this.momentum,useNesterov:this.useNesterov}},c.fromConfig=function(i,u){return new i(u.learningRate,u.momentum,u.useNesterov)},c.className="Momentum",c})(l.SGDOptimizer);return ct.MomentumOptimizer=s,d.registerClass(s),ct}var ft={},Xd;function ou(){if(Xd)return ft;Xd=1;/**
 * @license
 * Copyright 2018 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */var r=ft&&ft.__extends||(function(){var f=function(c,i){return f=Object.setPrototypeOf||{__proto__:[]}instanceof Array&&function(u,b){u.__proto__=b}||function(u,b){for(var v in b)b.hasOwnProperty(v)&&(u[v]=b[v])},f(c,i)};return function(c,i){f(c,i);function u(){this.constructor=c}c.prototype=i===null?Object.create(i):(u.prototype=i.prototype,new u)}})(),a=ft&&ft.__awaiter||function(f,c,i,u){return new(i||(i=Promise))(function(b,v){function g(h){try{y(u.next(h))}catch(_){v(_)}}function m(h){try{y(u.throw(h))}catch(_){v(_)}}function y(h){h.done?b(h.value):new i(function(_){_(h.value)}).then(g,m)}y((u=u.apply(f,c||[])).next())})},n=ft&&ft.__generator||function(f,c){var i={label:0,sent:function(){if(v[0]&1)throw v[1];return v[1]},trys:[],ops:[]},u,b,v,g;return g={next:m(0),throw:m(1),return:m(2)},typeof Symbol=="function"&&(g[Symbol.iterator]=function(){return this}),g;function m(h){return function(_){return y([h,_])}}function y(h){if(u)throw new TypeError("Generator is already executing.");for(;i;)try{if(u=1,b&&(v=h[0]&2?b.return:h[0]?b.throw||((v=b.return)&&v.call(b),0):b.next)&&!(v=v.call(b,h[1])).done)return v;switch(b=0,v&&(h=[h[0]&2,v.value]),h[0]){case 0:case 1:v=h;break;case 4:return i.label++,{value:h[1],done:!1};case 5:i.label++,b=h[1],h=[0];continue;case 7:h=i.ops.pop(),i.trys.pop();continue;default:if(v=i.trys,!(v=v.length>0&&v[v.length-1])&&(h[0]===6||h[0]===2)){i=0;continue}if(h[0]===3&&(!v||h[1]>v[0]&&h[1]<v[3])){i.label=h[1];break}if(h[0]===6&&i.label<v[1]){i.label=v[1],v=h;break}if(v&&i.label<v[2]){i.label=v[2],i.ops.push(h);break}v[2]&&i.ops.pop(),i.trys.pop();continue}h=c.call(f,i)}catch(_){h=[6,_],b=0}finally{u=v=0}if(h[0]&5)throw h[1];return{value:h[0]?h[1]:void 0,done:!0}}};Object.defineProperty(ft,"__esModule",{value:!0});var e=Le(),t=Ur(),o=zr(),d=Bt(),l=gn(),s=(function(f){r(c,f);function c(i,u,b,v,g){u===void 0&&(u=.9),b===void 0&&(b=0),v===void 0&&(v=null),g===void 0&&(g=!1);var m=f.call(this)||this;if(m.learningRate=i,m.decay=u,m.momentum=b,m.epsilon=v,m.accumulatedMeanSquares=[],m.accumulatedMoments=[],m.accumulatedMeanGrads=[],m.centered=g,v==null&&(m.epsilon=e.ENGINE.backend.epsilon()),i==null)throw new Error("learningRate for RMSPropOptimizer must be defined.");return m}return c.prototype.applyGradients=function(i){var u=this,b=Array.isArray(i)?i.map(function(v){return v.name}):Object.keys(i);b.forEach(function(v,g){var m=e.ENGINE.registeredVariables[v],y=!1;u.accumulatedMeanSquares[g]==null&&(u.accumulatedMeanSquares[g]={originalName:v+"/rms",variable:t.tidy(function(){return o.zerosLike(m).variable(y)})}),u.accumulatedMoments[g]==null&&(u.accumulatedMoments[g]={originalName:v+"/momentum",variable:t.tidy(function(){return o.zerosLike(m).variable(y)})}),u.accumulatedMeanGrads[g]==null&&u.centered&&(u.accumulatedMeanGrads[g]={originalName:v+"/mg",variable:t.tidy(function(){return o.zerosLike(m).variable(y)})});var h=Array.isArray(i)?i[g].tensor:i[v];if(h!=null){var _=u.accumulatedMeanSquares[g].variable,p=u.accumulatedMoments[g].variable;t.tidy(function(){var x=_.mul(u.decay).add(h.square().mul(1-u.decay));if(u.centered){var w=u.accumulatedMeanGrads[g].variable,S=w.mul(u.decay).add(h.mul(1-u.decay)),T=p.mul(u.momentum).add(h.mul(u.learningRate).div(x.sub(S.square().add(u.epsilon)).sqrt()));_.assign(x),w.assign(S),p.assign(T);var C=m.sub(T);m.assign(C)}else{var R=_.mul(u.decay).add(h.square().mul(1-u.decay)),T=p.mul(u.momentum).add(h.mul(u.learningRate).div(R.add(u.epsilon).sqrt()));_.assign(R),p.assign(T);var C=m.sub(T);m.assign(C)}})}}),this.incrementIterations()},c.prototype.dispose=function(){this.accumulatedMeanSquares!=null&&t.dispose(this.accumulatedMeanSquares.map(function(i){return i.variable})),this.accumulatedMeanGrads!=null&&this.centered&&t.dispose(this.accumulatedMeanGrads.map(function(i){return i.variable})),this.accumulatedMoments!=null&&t.dispose(this.accumulatedMoments.map(function(i){return i.variable}))},c.prototype.getWeights=function(){return a(this,void 0,void 0,function(){var i;return n(this,function(u){switch(u.label){case 0:return i=this.accumulatedMeanSquares.concat(this.accumulatedMoments),this.centered&&i.push.apply(i,this.accumulatedMeanGrads),[4,this.saveIterations()];case 1:return[2,[u.sent()].concat(i.map(function(b){return{name:b.originalName,tensor:b.variable}}))]}})})},c.prototype.setWeights=function(i){return a(this,void 0,void 0,function(){var u,b;return n(this,function(v){switch(v.label){case 0:return[4,this.extractIterations(i)];case 1:return i=v.sent(),u=this.centered?i.length/3:i.length/2,b=!1,this.accumulatedMeanSquares=i.slice(0,u).map(function(g){return{originalName:g.name,variable:g.tensor.variable(b)}}),this.accumulatedMoments=i.slice(u,u*2).map(function(g){return{originalName:g.name,variable:g.tensor.variable(b)}}),this.centered&&(this.accumulatedMeanGrads=i.slice(u*2,u*3).map(function(g){return{originalName:g.name,variable:g.tensor.variable(b)}})),[2]}})})},c.prototype.getConfig=function(){return{learningRate:this.learningRate,decay:this.decay,momentum:this.momentum,epsilon:this.epsilon,centered:this.centered}},c.fromConfig=function(i,u){return new i(u.learningRate,u.decay,u.momentum,u.epsilon,u.centered)},c.className="RMSProp",c})(l.Optimizer);return ft.RMSPropOptimizer=s,d.registerClass(s),ft}var xi={},wi={},Yd;function lg(){if(Yd)return wi;Yd=1;/**
 * @license
 * Copyright 2018 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(wi,"__esModule",{value:!0});var r=eu(),a=ru(),n=tu(),e=nu(),t=au(),o=ou(),d=Vi(),l=(function(){function s(){}return s.sgd=function(f){return new d.SGDOptimizer(f)},s.momentum=function(f,c,i){return i===void 0&&(i=!1),new t.MomentumOptimizer(f,c,i)},s.rmsprop=function(f,c,i,u,b){return c===void 0&&(c=.9),i===void 0&&(i=0),u===void 0&&(u=null),b===void 0&&(b=!1),new o.RMSPropOptimizer(f,c,i,u,b)},s.adam=function(f,c,i,u){return f===void 0&&(f=.001),c===void 0&&(c=.9),i===void 0&&(i=.999),u===void 0&&(u=null),new n.AdamOptimizer(f,c,i,u)},s.adadelta=function(f,c,i){return f===void 0&&(f=.001),c===void 0&&(c=.95),i===void 0&&(i=null),new r.AdadeltaOptimizer(f,c,i)},s.adamax=function(f,c,i,u,b){return f===void 0&&(f=.002),c===void 0&&(c=.9),i===void 0&&(i=.999),u===void 0&&(u=null),b===void 0&&(b=0),new e.AdamaxOptimizer(f,c,i,u,b)},s.adagrad=function(f,c){return c===void 0&&(c=.1),new a.AdagradOptimizer(f,c)},s})();return wi.OptimizerConstructors=l,wi}var Qd;function fg(){if(Qd)return xi;Qd=1;/**
 * @license
 * Copyright 2018 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(xi,"__esModule",{value:!0});var r=eu(),a=ru(),n=tu(),e=nu(),t=au(),o=lg(),d=ou(),l=Vi();return t.MomentumOptimizer,l.SGDOptimizer,r.AdadeltaOptimizer,a.AdagradOptimizer,d.RMSPropOptimizer,e.AdamaxOptimizer,n.AdamOptimizer,xi.train={sgd:o.OptimizerConstructors.sgd,momentum:o.OptimizerConstructors.momentum,adadelta:o.OptimizerConstructors.adadelta,adagrad:o.OptimizerConstructors.adagrad,rmsprop:o.OptimizerConstructors.rmsprop,adamax:o.OptimizerConstructors.adamax,adam:o.OptimizerConstructors.adam},xi}var Ei={},Jd;function dg(){if(Jd)return Ei;Jd=1;/**
 * @license
 * Copyright 2017 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(Ei,"__esModule",{value:!0});var r=(function(){return typeof requestAnimationFrame<"u"?requestAnimationFrame:typeof setImmediate<"u"?setImmediate:function(n){return n()}})();function a(){return new Promise(function(n){return r(function(){return n()})})}return Ei.nextFrame=a,Ei}var Ds={},ks={},Zd;function hg(){if(Zd)return ks;Zd=1;/**
 * @license
 * Copyright 2020 Google LLC. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */Object.defineProperty(ks,"__esModule",{value:!0});var r=_h(),a=qr();return a.Tensor.prototype.squaredDifference=function(n){return r.squaredDifference(this,n)},ks}var eh;function vg(){if(eh)return Ds;eh=1;/**
 * @license
 * Copyright 2020 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */return Object.defineProperty(Ds,"__esModule",{value:!0}),hg(),Ds}var rh;function pg(){return rh||(rh=1,(function(r){/**
 * @license
 * Copyright 2017 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */function a(oe){for(var se in oe)r.hasOwnProperty(se)||(r[se]=oe[se])}Object.defineProperty(r,"__esModule",{value:!0}),Le(),Iv(),yh(),Om(),Lm(),Hm(),Km(),Xm(),Ym();var n=zi();r.backend_util=n;var e=ng();r.io=e;var t=og();r.math=t;var o=ig();r.browser=o;var d=$s();r.gather_util=d;var l=Gi();r.scatter_util=l;var s=wa();r.slice_util=s;var f=Bt();r.serialization=f;var c=qr(),i=Ot();r.tensor_util=i;var u=sg();r.test_util=u;var b=Pe();r.util=b;var v=ug();r.version_core=v.version;var g=cg();r.webgl=g;var m=eu();r.AdadeltaOptimizer=m.AdadeltaOptimizer;var y=ru();r.AdagradOptimizer=y.AdagradOptimizer;var h=tu();r.AdamOptimizer=h.AdamOptimizer;var _=nu();r.AdamaxOptimizer=_.AdamaxOptimizer;var p=au();r.MomentumOptimizer=p.MomentumOptimizer;var x=gn();r.Optimizer=x.Optimizer;var w=ou();r.RMSPropOptimizer=w.RMSPropOptimizer;var S=Vi();r.SGDOptimizer=S.SGDOptimizer;var T=qr();r.Tensor=T.Tensor,r.TensorBuffer=T.TensorBuffer,r.Variable=T.Variable;var C=_a();r.Rank=C.Rank,r.sumOutType=C.sumOutType,a(zr());var R=Ch();r.Reduction=R.Reduction,a(fg()),a(Ur()),a(Wn());var N=Ea();r.customGrad=N.customGrad,r.grad=N.grad,r.grads=N.grads,r.valueAndGrad=N.valueAndGrad,r.valueAndGrads=N.valueAndGrads,r.variableGrads=N.variableGrads;var W=sr();r.Environment=W.Environment,r.env=W.env,r.ENV=W.ENV;var j=dg();r.nextFrame=j.nextFrame;var ee=Ks();r.KernelBackend=ee.KernelBackend,r.DataStorage=ee.DataStorage;var U=zr();c.setOpHandler(U),vg()})(rs)),rs}var J=pg();const mg=Rv(J),s_=Nv({__proto__:null,default:mg},[J]);function Zt(r,a,n){if(n===void 0&&(n=!1),r.beginPath(),a.slice(1).forEach(function(o,d){var l=o.x,s=o.y,f=a[d];r.moveTo(f.x,f.y),r.lineTo(l,s)}),n){var e=a[a.length-1],t=a[0];if(!e||!t)return;r.moveTo(e.x,e.y),r.lineTo(t.x,t.y)}r.stroke()}/*! *****************************************************************************
Copyright (c) Microsoft Corporation.

Permission to use, copy, modify, and/or distribute this software for any
purpose with or without fee is hereby granted.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY
AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM
LOSS OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR
OTHER TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR
PERFORMANCE OF THIS SOFTWARE.
***************************************************************************** */var Ws=function(r,a){return Ws=Object.setPrototypeOf||{__proto__:[]}instanceof Array&&function(n,e){n.__proto__=e}||function(n,e){for(var t in e)e.hasOwnProperty(t)&&(n[t]=e[t])},Ws(r,a)};function ze(r,a){Ws(r,a);function n(){this.constructor=r}r.prototype=a===null?Object.create(a):(n.prototype=a.prototype,new n)}var Dr=function(){return Dr=Object.assign||function(a){for(var n,e=1,t=arguments.length;e<t;e++){n=arguments[e];for(var o in n)Object.prototype.hasOwnProperty.call(n,o)&&(a[o]=n[o])}return a},Dr.apply(this,arguments)};function Ae(r,a,n,e){function t(o){return o instanceof n?o:new n(function(d){d(o)})}return new(n||(n=Promise))(function(o,d){function l(c){try{f(e.next(c))}catch(i){d(i)}}function s(c){try{f(e.throw(c))}catch(i){d(i)}}function f(c){c.done?o(c.value):t(c.value).then(l,s)}f((e=e.apply(r,[])).next())})}function Re(r,a){var n={label:0,sent:function(){if(o[0]&1)throw o[1];return o[1]},trys:[],ops:[]},e,t,o,d;return d={next:l(0),throw:l(1),return:l(2)},typeof Symbol=="function"&&(d[Symbol.iterator]=function(){return this}),d;function l(f){return function(c){return s([f,c])}}function s(f){if(e)throw new TypeError("Generator is already executing.");for(;n;)try{if(e=1,t&&(o=f[0]&2?t.return:f[0]?t.throw||((o=t.return)&&o.call(t),0):t.next)&&!(o=o.call(t,f[1])).done)return o;switch(t=0,o&&(f=[f[0]&2,o.value]),f[0]){case 0:case 1:o=f;break;case 4:return n.label++,{value:f[1],done:!1};case 5:n.label++,t=f[1],f=[0];continue;case 7:f=n.ops.pop(),n.trys.pop();continue;default:if(o=n.trys,!(o=o.length>0&&o[o.length-1])&&(f[0]===6||f[0]===2)){n=0;continue}if(f[0]===3&&(!o||f[1]>o[0]&&f[1]<o[3])){n.label=f[1];break}if(f[0]===6&&n.label<o[1]){n.label=o[1],o=f;break}if(o&&n.label<o[2]){n.label=o[2],n.ops.push(f);break}o[2]&&n.ops.pop(),n.trys.pop();continue}f=a.call(r,n)}catch(c){f=[6,c],t=0}finally{e=o=0}if(f[0]&5)throw f[1];return{value:f[0]?f[1]:void 0,done:!0}}}function pa(){for(var r=0,a=0,n=arguments.length;a<n;a++)r+=arguments[a].length;for(var e=Array(r),t=0,a=0;a<n;a++)for(var o=arguments[a],d=0,l=o.length;d<l;d++,t++)e[t]=o[d];return e}var mn=(function(){function r(a,n){if(!en(a)||!en(n))throw new Error("Dimensions.constructor - expected width and height to be valid numbers, instead have "+JSON.stringify({width:a,height:n}));this._width=a,this._height=n}return Object.defineProperty(r.prototype,"width",{get:function(){return this._width},enumerable:!0,configurable:!0}),Object.defineProperty(r.prototype,"height",{get:function(){return this._height},enumerable:!0,configurable:!0}),r.prototype.reverse=function(){return new r(1/this.width,1/this.height)},r})();function Vn(r,a){return r instanceof J.Tensor&&r.shape.length===a}function gg(r){return Vn(r,1)}function kh(r){return Vn(r,2)}function Sa(r){return Vn(r,3)}function Nt(r){return Vn(r,4)}function Ah(r){return r%1!==0}function Gs(r){return r%2===0}function Hi(r,a){a===void 0&&(a=2);var n=Math.pow(10,a);return Math.floor(r*n)/n}function qs(r){return r&&r.width&&r.height}function Rh(r,a){var n=r.width,e=r.height,t=a/Math.max(e,n);return new mn(Math.round(n*t),Math.round(e*t))}function $i(r){return r.reduce(function(a,n){return a.add(n)},new Ze(0,0)).div(new Ze(r.length,r.length))}function In(r,a,n){return Array(r).fill(0).map(function(e,t){return a+t*n})}function en(r){return!!r&&r!==1/0&&r!==-1/0&&!isNaN(r)||r===0}function Mi(r){return en(r)&&0<=r&&r<=1}const u_=Object.freeze(Object.defineProperty({__proto__:null,computeReshapedDimensions:Rh,getCenterPoint:$i,isDimensions:qs,isEven:Gs,isFloat:Ah,isTensor:Vn,isTensor1D:gg,isTensor2D:kh,isTensor3D:Sa,isTensor4D:Nt,isValidNumber:en,isValidProbablitiy:Mi,range:In,round:Hi},Symbol.toStringTag,{value:"Module"}));var Ze=(function(){function r(a,n){this._x=a,this._y=n}return Object.defineProperty(r.prototype,"x",{get:function(){return this._x},enumerable:!0,configurable:!0}),Object.defineProperty(r.prototype,"y",{get:function(){return this._y},enumerable:!0,configurable:!0}),r.prototype.add=function(a){return new r(this.x+a.x,this.y+a.y)},r.prototype.sub=function(a){return new r(this.x-a.x,this.y-a.y)},r.prototype.mul=function(a){return new r(this.x*a.x,this.y*a.y)},r.prototype.div=function(a){return new r(this.x/a.x,this.y/a.y)},r.prototype.abs=function(){return new r(Math.abs(this.x),Math.abs(this.y))},r.prototype.magnitude=function(){return Math.sqrt(Math.pow(this.x,2)+Math.pow(this.y,2))},r.prototype.floor=function(){return new r(Math.floor(this.x),Math.floor(this.y))},r})(),pt=(function(){function r(a,n){n===void 0&&(n=!0);var e=a||{},t=[e.left,e.top,e.right,e.bottom].every(en),o=[e.x,e.y,e.width,e.height].every(en);if(!o&&!t)throw new Error("Box.constructor - expected box to be IBoundingBox | IRect, instead have "+JSON.stringify(e));var d=o?[e.x,e.y,e.width,e.height]:[e.left,e.top,e.right-e.left,e.bottom-e.top],l=d[0],s=d[1],f=d[2],c=d[3];r.assertIsValidBox({x:l,y:s,width:f,height:c},"Box.constructor",n),this._x=l,this._y=s,this._width=f,this._height=c}return r.isRect=function(a){return!!a&&[a.x,a.y,a.width,a.height].every(en)},r.assertIsValidBox=function(a,n,e){if(e===void 0&&(e=!1),!r.isRect(a))throw new Error(n+" - invalid box: "+JSON.stringify(a)+", expected object with properties x, y, width, height");if(!e&&(a.width<0||a.height<0))throw new Error(n+" - width ("+a.width+") and height ("+a.height+") must be positive numbers")},Object.defineProperty(r.prototype,"x",{get:function(){return this._x},enumerable:!0,configurable:!0}),Object.defineProperty(r.prototype,"y",{get:function(){return this._y},enumerable:!0,configurable:!0}),Object.defineProperty(r.prototype,"width",{get:function(){return this._width},enumerable:!0,configurable:!0}),Object.defineProperty(r.prototype,"height",{get:function(){return this._height},enumerable:!0,configurable:!0}),Object.defineProperty(r.prototype,"left",{get:function(){return this.x},enumerable:!0,configurable:!0}),Object.defineProperty(r.prototype,"top",{get:function(){return this.y},enumerable:!0,configurable:!0}),Object.defineProperty(r.prototype,"right",{get:function(){return this.x+this.width},enumerable:!0,configurable:!0}),Object.defineProperty(r.prototype,"bottom",{get:function(){return this.y+this.height},enumerable:!0,configurable:!0}),Object.defineProperty(r.prototype,"area",{get:function(){return this.width*this.height},enumerable:!0,configurable:!0}),Object.defineProperty(r.prototype,"topLeft",{get:function(){return new Ze(this.left,this.top)},enumerable:!0,configurable:!0}),Object.defineProperty(r.prototype,"topRight",{get:function(){return new Ze(this.right,this.top)},enumerable:!0,configurable:!0}),Object.defineProperty(r.prototype,"bottomLeft",{get:function(){return new Ze(this.left,this.bottom)},enumerable:!0,configurable:!0}),Object.defineProperty(r.prototype,"bottomRight",{get:function(){return new Ze(this.right,this.bottom)},enumerable:!0,configurable:!0}),r.prototype.round=function(){var a=[this.x,this.y,this.width,this.height].map(function(d){return Math.round(d)}),n=a[0],e=a[1],t=a[2],o=a[3];return new r({x:n,y:e,width:t,height:o})},r.prototype.floor=function(){var a=[this.x,this.y,this.width,this.height].map(function(d){return Math.floor(d)}),n=a[0],e=a[1],t=a[2],o=a[3];return new r({x:n,y:e,width:t,height:o})},r.prototype.toSquare=function(){var a=this,n=a.x,e=a.y,t=a.width,o=a.height,d=Math.abs(t-o);return t<o&&(n-=d/2,t+=d),o<t&&(e-=d/2,o+=d),new r({x:n,y:e,width:t,height:o})},r.prototype.rescale=function(a){var n=qs(a)?a.width:a,e=qs(a)?a.height:a;return new r({x:this.x*n,y:this.y*e,width:this.width*n,height:this.height*e})},r.prototype.pad=function(a,n){var e=[this.x-a/2,this.y-n/2,this.width+a,this.height+n],t=e[0],o=e[1],d=e[2],l=e[3];return new r({x:t,y:o,width:d,height:l})},r.prototype.clipAtImageBorders=function(a,n){var e=this,t=e.x,o=e.y,d=e.right,l=e.bottom,s=Math.max(t,0),f=Math.max(o,0),c=d-s,i=l-f,u=Math.min(c,a-s),b=Math.min(i,n-f);return new r({x:s,y:f,width:u,height:b}).floor()},r.prototype.shift=function(a,n){var e=this,t=e.width,o=e.height,d=this.x+a,l=this.y+n;return new r({x:d,y:l,width:t,height:o})},r.prototype.padAtBorders=function(a,n){var e=this.width+1,t=this.height+1,o=1,d=1,l=e,s=t,f=this.left,c=this.top,i=this.right,u=this.bottom;return i>n&&(l=-i+n+e,i=n),u>a&&(s=-u+a+t,u=a),f<1&&(s=2-f,f=1),c<1&&(s=2-c,c=1),{dy:d,edy:s,dx:o,edx:l,y:c,ey:u,x:f,ex:i,w:e,h:t}},r.prototype.calibrate=function(a){return new r({left:this.left+a.left*this.width,top:this.top+a.top*this.height,right:this.right+a.right*this.width,bottom:this.bottom+a.bottom*this.height}).toSquare().round()},r})(),ji=(function(r){ze(a,r);function a(n,e,t,o,d){return d===void 0&&(d=!1),r.call(this,{left:n,top:e,right:t,bottom:o},d)||this}return a})(pt),Nh=(function(){function r(a,n,e,t,o){this._imageDims=new mn(o.width,o.height),this._score=a,this._classScore=n,this._className=e,this._box=new pt(t).rescale(this._imageDims)}return Object.defineProperty(r.prototype,"score",{get:function(){return this._score},enumerable:!0,configurable:!0}),Object.defineProperty(r.prototype,"classScore",{get:function(){return this._classScore},enumerable:!0,configurable:!0}),Object.defineProperty(r.prototype,"className",{get:function(){return this._className},enumerable:!0,configurable:!0}),Object.defineProperty(r.prototype,"box",{get:function(){return this._box},enumerable:!0,configurable:!0}),Object.defineProperty(r.prototype,"imageDims",{get:function(){return this._imageDims},enumerable:!0,configurable:!0}),Object.defineProperty(r.prototype,"imageWidth",{get:function(){return this.imageDims.width},enumerable:!0,configurable:!0}),Object.defineProperty(r.prototype,"imageHeight",{get:function(){return this.imageDims.height},enumerable:!0,configurable:!0}),Object.defineProperty(r.prototype,"relativeBox",{get:function(){return new pt(this._box).rescale(this.imageDims.reverse())},enumerable:!0,configurable:!0}),r.prototype.forSize=function(a,n){return new r(this.score,this.classScore,this.className,this.relativeBox,{width:a,height:n})},r})(),Lr=(function(r){ze(a,r);function a(n,e,t){return r.call(this,n,n,"",e,t)||this}return a.prototype.forSize=function(n,e){var t=r.prototype.forSize.call(this,n,e),o=t.score,d=t.relativeBox,l=t.imageDims;return new a(o,d,l)},a})(Nh);function yg(r,a,n){n===void 0&&(n=!0);var e=Math.max(0,Math.min(r.right,a.right)-Math.max(r.left,a.left)),t=Math.max(0,Math.min(r.bottom,a.bottom)-Math.max(r.top,a.top)),o=e*t;return n?o/(r.area+a.area-o):o/Math.min(r.area,a.area)}function _g(r){var a=r.map(function(l){return l.x}),n=r.map(function(l){return l.y}),e=a.reduce(function(l,s){return s<l?s:l},1/0),t=n.reduce(function(l,s){return s<l?s:l},1/0),o=a.reduce(function(l,s){return l<s?s:l},0),d=n.reduce(function(l,s){return l<s?s:l},0);return new ji(e,t,o,d)}function ma(r,a,n,e){e===void 0&&(e=!0);for(var t=a.map(function(l,s){return{score:l,boxIndex:s}}).sort(function(l,s){return l.score-s.score}).map(function(l){return l.boxIndex}),o=[],d=function(){var l=t.pop();o.push(l);for(var s=t,f=[],c=0;c<s.length;c++){var i=s[c],u=r[l],b=r[i];f.push(yg(u,b,e))}t=t.filter(function(v,g){return f[g]<=n})};t.length>0;)d();return o}function Ca(r,a){return J.tidy(function(){var n=a[0],e=a[1],t=a[2],o=J.fill(pa(r.shape.slice(0,3),[1]),n),d=J.fill(pa(r.shape.slice(0,3),[1]),e),l=J.fill(pa(r.shape.slice(0,3),[1]),t),s=J.concat([o,d,l],3);return J.sub(r,s)})}function bg(r,a){return a===void 0&&(a=!1),J.tidy(function(){var n=r.shape.slice(1),e=n[0],t=n[1];if(e===t)return r;var o=Math.abs(e-t),d=Math.round(o*(a?.5:1)),l=e>t?2:1,s=function(b){var v=r.shape.slice();return v[l]=b,J.fill(v,0)},f=s(d),c=o-f.shape[l],i=a&&c?s(c):null,u=[i,r,f].filter(function(b){return!!b}).map(function(b){return b.toFloat()});return J.concat(u,l)})}function c_(r){for(var a=r.slice(),n=a.length-1;n>0;n--){var e=Math.floor(Math.random()*(n+1)),t=a[n];a[n]=a[e],a[e]=t}return a}function As(r){return 1/(1+Math.exp(-r))}function l_(r){return Math.log(r/(1-r))}var iu=(function(r){ze(a,r);function a(n,e,t,o,d){return d===void 0&&(d=!1),r.call(this,{x:n,y:e,width:t,height:o},d)||this}return a})(pt),xg=.5,wg=.43,Eg=.45,Bn=(function(){function r(a,n,e){e===void 0&&(e=new Ze(0,0));var t=n.width,o=n.height;this._imgDims=new mn(t,o),this._shift=e,this._positions=a.map(function(d){return d.mul(new Ze(t,o)).add(e)})}return Object.defineProperty(r.prototype,"shift",{get:function(){return new Ze(this._shift.x,this._shift.y)},enumerable:!0,configurable:!0}),Object.defineProperty(r.prototype,"imageWidth",{get:function(){return this._imgDims.width},enumerable:!0,configurable:!0}),Object.defineProperty(r.prototype,"imageHeight",{get:function(){return this._imgDims.height},enumerable:!0,configurable:!0}),Object.defineProperty(r.prototype,"positions",{get:function(){return this._positions},enumerable:!0,configurable:!0}),Object.defineProperty(r.prototype,"relativePositions",{get:function(){var a=this;return this._positions.map(function(n){return n.sub(a._shift).div(new Ze(a.imageWidth,a.imageHeight))})},enumerable:!0,configurable:!0}),r.prototype.forSize=function(a,n){return new this.constructor(this.relativePositions,{width:a,height:n})},r.prototype.shiftBy=function(a,n){return new this.constructor(this.relativePositions,this._imgDims,new Ze(a,n))},r.prototype.shiftByPoint=function(a){return this.shiftBy(a.x,a.y)},r.prototype.align=function(a,n){if(n===void 0&&(n={}),a){var e=a instanceof Lr?a.box.floor():new pt(a);return this.shiftBy(e.x,e.y).align(null,n)}var t=Object.assign({},{useDlibAlignment:!1,minBoxPadding:.2},n),o=t.useDlibAlignment,d=t.minBoxPadding;return o?this.alignDlib():this.alignMinBbox(d)},r.prototype.alignDlib=function(){var a=this.getRefPointsForAlignment(),n=a[0],e=a[1],t=a[2],o=function(i){return t.sub(i).magnitude()},d=(o(n)+o(e))/2,l=Math.floor(d/Eg),s=$i(a),f=Math.floor(Math.max(0,s.x-xg*l)),c=Math.floor(Math.max(0,s.y-wg*l));return new iu(f,c,Math.min(l,this.imageWidth+f),Math.min(l,this.imageHeight+c))},r.prototype.alignMinBbox=function(a){var n=_g(this.positions);return n.pad(n.width*a,n.height*a)},r.prototype.getRefPointsForAlignment=function(){throw new Error("getRefPointsForAlignment not implemented by base class")},r})(),Tg=(function(r){ze(a,r);function a(){return r!==null&&r.apply(this,arguments)||this}return a.prototype.getRefPointsForAlignment=function(){var n=this.positions;return[n[0],n[1],$i([n[3],n[4]])]},a})(Bn),Oh=(function(r){ze(a,r);function a(){return r!==null&&r.apply(this,arguments)||this}return a.prototype.getJawOutline=function(){return this.positions.slice(0,17)},a.prototype.getLeftEyeBrow=function(){return this.positions.slice(17,22)},a.prototype.getRightEyeBrow=function(){return this.positions.slice(22,27)},a.prototype.getNose=function(){return this.positions.slice(27,36)},a.prototype.getLeftEye=function(){return this.positions.slice(36,42)},a.prototype.getRightEye=function(){return this.positions.slice(42,48)},a.prototype.getMouth=function(){return this.positions.slice(48,68)},a.prototype.getRefPointsForAlignment=function(){return[this.getLeftEye(),this.getRightEye(),this.getMouth()].map($i)},a})(Bn),th=(function(){function r(a,n){this._label=a,this._distance=n}return Object.defineProperty(r.prototype,"label",{get:function(){return this._label},enumerable:!0,configurable:!0}),Object.defineProperty(r.prototype,"distance",{get:function(){return this._distance},enumerable:!0,configurable:!0}),r.prototype.toString=function(a){return a===void 0&&(a=!0),""+this.label+(a?" ("+Hi(this.distance)+")":"")},r})(),nh=(function(r){ze(a,r);function a(n,e){var t=r.call(this,n)||this;return t._label=e,t}return a.assertIsValidLabeledBox=function(n,e){if(pt.assertIsValidBox(n,e),!en(n.label))throw new Error(e+" - expected property label ("+n.label+") to be a number")},Object.defineProperty(a.prototype,"label",{get:function(){return this._label},enumerable:!0,configurable:!0}),a})(pt),Ti=(function(){function r(a,n){if(typeof a!="string")throw new Error("LabeledFaceDescriptors - constructor expected label to be a string");if(!Array.isArray(n)||n.some(function(e){return!(e instanceof Float32Array)}))throw new Error("LabeledFaceDescriptors - constructor expected descriptors to be an array of Float32Array");this._label=a,this._descriptors=n}return Object.defineProperty(r.prototype,"label",{get:function(){return this._label},enumerable:!0,configurable:!0}),Object.defineProperty(r.prototype,"descriptors",{get:function(){return this._descriptors},enumerable:!0,configurable:!0}),r.prototype.toJSON=function(){return{label:this.label,descriptors:this.descriptors.map(function(a){return Array.from(a)})}},r.fromJSON=function(a){var n=a.descriptors.map(function(e){return new Float32Array(e)});return new r(a.label,n)},r})(),f_=(function(r){ze(a,r);function a(n,e,t,o){var d=r.call(this,n,e)||this;return d._score=t,d._classScore=o,d}return a.assertIsValidPredictedBox=function(n,e){if(nh.assertIsValidLabeledBox(n,e),!Mi(n.score)||!Mi(n.classScore))throw new Error(e+" - expected properties score ("+n.score+") and ("+n.classScore+") to be a number between [0, 1]")},Object.defineProperty(a.prototype,"score",{get:function(){return this._score},enumerable:!0,configurable:!0}),Object.defineProperty(a.prototype,"classScore",{get:function(){return this._classScore},enumerable:!0,configurable:!0}),a})(nh);function ga(r){return r.detection instanceof Lr}function ya(r,a){var n={detection:a};return Object.assign({},r,n)}function Fh(){var r=window.fetch||function(){throw new Error("fetch - missing fetch implementation for browser environment")},a=function(){throw new Error("readFile - filesystem not available for browser environment")};return{Canvas:HTMLCanvasElement,CanvasRenderingContext2D,Image:HTMLImageElement,ImageData,Video:HTMLVideoElement,createCanvasElement:function(){return document.createElement("canvas")},createImageElement:function(){return document.createElement("img")},fetch:r,readFile:a}}function Mh(r){var a="";if(!r)try{r=require("fs")}catch(e){a=e.toString()}var n=r?function(e){return new Promise(function(t,o){r.readFile(e,function(d,l){return d?o(d):t(l)})})}:function(){throw new Error("readFile - failed to require fs in nodejs environment with error: "+a)};return{readFile:n}}function Ih(){var r=global.Canvas||global.HTMLCanvasElement,a=global.Image||global.HTMLImageElement,n=function(){if(r)return new r;throw new Error("createCanvasElement - missing Canvas implementation for nodejs environment")},e=function(){if(a)return new a;throw new Error("createImageElement - missing Image implementation for nodejs environment")},t=global.fetch||function(){throw new Error("fetch - missing fetch implementation for nodejs environment")},o=Mh();return Dr({Canvas:r||(function(){function d(){}return d})(),CanvasRenderingContext2D:global.CanvasRenderingContext2D||(function(){function d(){}return d})(),Image:a||(function(){function d(){}return d})(),ImageData:global.ImageData||(function(){function d(){}return d})(),Video:global.HTMLVideoElement||(function(){function d(){}return d})(),createCanvasElement:n,createImageElement:e,fetch:t},o)}function Bh(){return typeof window=="object"&&typeof document<"u"&&typeof HTMLImageElement<"u"&&typeof HTMLCanvasElement<"u"&&typeof HTMLVideoElement<"u"&&typeof ImageData<"u"&&typeof CanvasRenderingContext2D<"u"}function Lh(){return typeof global=="object"&&typeof require=="function"&&typeof module<"u"&&typeof process<"u"&&!!process.version}var br;function Sg(){if(!br)throw new Error("getEnv - environment is not defined, check isNodejs() and isBrowser()");return br}function zs(r){br=r}function su(){Bh()&&zs(Fh()),Lh()&&zs(Ih())}function Cg(r){if(br||su(),!br)throw new Error("monkeyPatch - environment is not defined, check isNodejs() and isBrowser()");var a=r.Canvas,n=a===void 0?br.Canvas:a,e=r.Image,t=e===void 0?br.Image:e;br.Canvas=n,br.Image=t,br.createCanvasElement=r.createCanvasElement||(function(){return new n}),br.createImageElement=r.createImageElement||(function(){return new t}),br.ImageData=r.ImageData||br.ImageData,br.Video=r.Video||br.Video,br.fetch=r.fetch||br.fetch,br.readFile=r.readFile||br.readFile}var Cr={getEnv:Sg,setEnv:zs,initialize:su,createBrowserEnv:Fh,createFileSystem:Mh,createNodejsEnv:Ih,monkeyPatch:Cg,isBrowser:Bh,isNodejs:Lh};su();function uu(r){return!Cr.isNodejs()&&typeof r=="string"?document.getElementById(r):r}function mt(r){var a=Cr.getEnv(),n=a.Canvas,e=a.CanvasRenderingContext2D;if(r instanceof e)return r;var t=uu(r);if(!(t instanceof n))throw new Error("resolveContext2d - expected canvas to be of instance of Canvas");var o=t.getContext("2d");if(!o)throw new Error("resolveContext2d - canvas 2d context is null");return o}var Rt;(function(r){r.TOP_LEFT="TOP_LEFT",r.TOP_RIGHT="TOP_RIGHT",r.BOTTOM_LEFT="BOTTOM_LEFT",r.BOTTOM_RIGHT="BOTTOM_RIGHT"})(Rt||(Rt={}));var cu=(function(){function r(a){a===void 0&&(a={});var n=a.anchorPosition,e=a.backgroundColor,t=a.fontColor,o=a.fontSize,d=a.fontStyle,l=a.padding;this.anchorPosition=n||Rt.TOP_LEFT,this.backgroundColor=e||"rgba(0, 0, 0, 0.5)",this.fontColor=t||"rgba(255, 255, 255, 1)",this.fontSize=o||14,this.fontStyle=d||"Georgia",this.padding=l||4}return r})(),lu=(function(){function r(a,n,e){e===void 0&&(e={}),this.text=typeof a=="string"?[a]:a instanceof r?a.text:a,this.anchor=n,this.options=new cu(e)}return r.prototype.measureWidth=function(a){var n=this.options.padding;return this.text.map(function(e){return a.measureText(e).width}).reduce(function(e,t){return e<t?t:e},0)+2*n},r.prototype.measureHeight=function(){var a=this.options,n=a.fontSize,e=a.padding;return this.text.length*n+2*e},r.prototype.getUpperLeft=function(a,n){var e=this.options.anchorPosition,t=e===Rt.BOTTOM_RIGHT||e===Rt.TOP_RIGHT,o=e===Rt.BOTTOM_LEFT||e===Rt.BOTTOM_RIGHT,d=this.measureWidth(a),l=this.measureHeight(),s=t?this.anchor.x-d:this.anchor.x,f=o?this.anchor.y-l:this.anchor.y;if(n){var c=n.width,i=n.height,u=Math.max(Math.min(s,c-d),0),b=Math.max(Math.min(f,i-l),0);return{x:u,y:b}}return{x:s,y:f}},r.prototype.draw=function(a){var n=uu(a),e=mt(n),t=this.options,o=t.backgroundColor,d=t.fontColor,l=t.fontSize,s=t.fontStyle,f=t.padding;e.font=l+"px "+s;var c=this.measureWidth(e),i=this.measureHeight();e.fillStyle=o;var u=this.getUpperLeft(e,n);e.fillRect(u.x,u.y,c,i),e.fillStyle=d,this.text.forEach(function(b,v){var g=f+u.x,m=f+u.y+(v+1)*l;e.fillText(b,g,m)})},r})(),Wh=(function(){function r(a){a===void 0&&(a={});var n=a.boxColor,e=a.lineWidth,t=a.label,o=a.drawLabelOptions;this.boxColor=n||"rgba(0, 0, 255, 1)",this.lineWidth=e||2,this.label=t;var d={anchorPosition:Rt.BOTTOM_LEFT,backgroundColor:this.boxColor};this.drawLabelOptions=new cu(Object.assign({},d,o))}return r})(),Gh=(function(){function r(a,n){n===void 0&&(n={}),this.box=new pt(a),this.options=new Wh(n)}return r.prototype.draw=function(a){var n=mt(a),e=this.options,t=e.boxColor,o=e.lineWidth,d=this.box,l=d.x,s=d.y,f=d.width,c=d.height;n.strokeStyle=t,n.lineWidth=o,n.strokeRect(l,s,f,c);var i=this.options.label;i&&new lu([i],{x:l-o/2,y:s},this.options.drawLabelOptions).draw(a)},r})();function Pg(r,a){var n=Array.isArray(a)?a:[a];n.forEach(function(e){var t=e instanceof Lr?e.score:ga(e)?e.detection.score:void 0,o=e instanceof Lr?e.box:ga(e)?e.detection.box:new pt(e),d=t?""+Hi(t):void 0;new Gh(o,{label:d}).draw(r)})}function qh(r){var a=Cr.getEnv(),n=a.Image,e=a.Video;return r instanceof n&&r.complete||r instanceof e&&r.readyState>=3}function Dg(r){return new Promise(function(a,n){if(r instanceof Cr.getEnv().Canvas||qh(r))return a();function e(o){o.currentTarget&&(o.currentTarget.removeEventListener("load",e),o.currentTarget.removeEventListener("error",t),a(o))}function t(o){o.currentTarget&&(o.currentTarget.removeEventListener("load",e),o.currentTarget.removeEventListener("error",t),n(o))}r.addEventListener("load",e),r.addEventListener("error",t)})}function kg(r){return new Promise(function(a,n){if(!(r instanceof Blob))return n("bufferToImage - expected buf to be of type: Blob");var e=new FileReader;e.onload=function(){if(typeof e.result!="string")return n("bufferToImage - expected reader.result to be a string, in onload");var t=Cr.getEnv().createImageElement();t.onload=function(){return a(t)},t.onerror=n,t.src=e.result},e.onerror=n,e.readAsDataURL(r)})}function fu(r){var a=Cr.getEnv(),n=a.Image,e=a.Video;return r instanceof n?new mn(r.naturalWidth,r.naturalHeight):r instanceof e?new mn(r.videoWidth,r.videoHeight):new mn(r.width,r.height)}function Ki(r){var a=r.width,n=r.height,e=Cr.getEnv().createCanvasElement,t=e();return t.width=a,t.height=n,t}function du(r,a){var n=Cr.getEnv().ImageData;if(!(r instanceof n)&&!qh(r))throw new Error("createCanvasFromMedia - media has not finished loading yet");var e=a||fu(r),t=e.width,o=e.height,d=Ki({width:t,height:o});return r instanceof n?mt(d).putImageData(r,0,0):mt(d).drawImage(r,0,0,t,o),d}function Ag(r,a){return Ae(this,void 0,void 0,function(){var n,e,t,o,d,l;return Re(this,function(s){switch(s.label){case 0:return n=a||Cr.getEnv().createCanvasElement(),e=r.shape.slice(Nt(r)?1:0),t=e[0],o=e[1],d=e[2],l=J.tidy(function(){return r.as3D(t,o,d).toInt()}),[4,J.browser.toPixels(l,n)];case 1:return s.sent(),l.dispose(),[2,n]}})})}function ah(r){var a=Cr.getEnv(),n=a.Image,e=a.Canvas,t=a.Video;return r instanceof n||r instanceof e||r instanceof t}function Rg(r,a,n){n===void 0&&(n=!1);var e=Cr.getEnv(),t=e.Image,o=e.Canvas;if(!(r instanceof t||r instanceof o))throw new Error("imageToSquare - expected arg0 to be HTMLImageElement | HTMLCanvasElement");var d=fu(r),l=a/Math.max(d.height,d.width),s=l*d.width,f=l*d.height,c=Ki({width:a,height:a}),i=r instanceof o?r:du(r),u=Math.abs(s-f)/2,b=n&&s<f?u:0,v=n&&f<s?u:0;return mt(c).drawImage(i,b,v,s,f),c}var Ii=(function(){function r(a,n){var e=this;if(n===void 0&&(n=!1),this._imageTensors=[],this._canvases=[],this._treatAsBatchInput=!1,this._inputDimensions=[],!Array.isArray(a))throw new Error("NetInput.constructor - expected inputs to be an Array of TResolvedNetInput or to be instanceof tf.Tensor4D, instead have "+a);this._treatAsBatchInput=n,this._batchSize=a.length,a.forEach(function(t,o){if(Sa(t)){e._imageTensors[o]=t,e._inputDimensions[o]=t.shape;return}if(Nt(t)){var d=t.shape[0];if(d!==1)throw new Error("NetInput - tf.Tensor4D with batchSize "+d+" passed, but not supported in input array");e._imageTensors[o]=t,e._inputDimensions[o]=t.shape.slice(1);return}var l=t instanceof Cr.getEnv().Canvas?t:du(t);e._canvases[o]=l,e._inputDimensions[o]=[l.height,l.width,3]})}return Object.defineProperty(r.prototype,"imageTensors",{get:function(){return this._imageTensors},enumerable:!0,configurable:!0}),Object.defineProperty(r.prototype,"canvases",{get:function(){return this._canvases},enumerable:!0,configurable:!0}),Object.defineProperty(r.prototype,"isBatchInput",{get:function(){return this.batchSize>1||this._treatAsBatchInput},enumerable:!0,configurable:!0}),Object.defineProperty(r.prototype,"batchSize",{get:function(){return this._batchSize},enumerable:!0,configurable:!0}),Object.defineProperty(r.prototype,"inputDimensions",{get:function(){return this._inputDimensions},enumerable:!0,configurable:!0}),Object.defineProperty(r.prototype,"inputSize",{get:function(){return this._inputSize},enumerable:!0,configurable:!0}),Object.defineProperty(r.prototype,"reshapedInputDimensions",{get:function(){var a=this;return In(this.batchSize,0,1).map(function(n,e){return a.getReshapedInputDimensions(e)})},enumerable:!0,configurable:!0}),r.prototype.getInput=function(a){return this.canvases[a]||this.imageTensors[a]},r.prototype.getInputDimensions=function(a){return this._inputDimensions[a]},r.prototype.getInputHeight=function(a){return this._inputDimensions[a][0]},r.prototype.getInputWidth=function(a){return this._inputDimensions[a][1]},r.prototype.getReshapedInputDimensions=function(a){if(typeof this.inputSize!="number")throw new Error("getReshapedInputDimensions - inputSize not set, toBatchTensor has not been called yet");var n=this.getInputWidth(a),e=this.getInputHeight(a);return Rh({width:n,height:e},this.inputSize)},r.prototype.toBatchTensor=function(a,n){var e=this;return n===void 0&&(n=!0),this._inputSize=a,J.tidy(function(){var t=In(e.batchSize,0,1).map(function(d){var l=e.getInput(d);if(l instanceof J.Tensor){var s=Nt(l)?l:l.expandDims();return s=bg(s,n),(s.shape[1]!==a||s.shape[2]!==a)&&(s=J.image.resizeBilinear(s,[a,a])),s.as3D(a,a,3)}if(l instanceof Cr.getEnv().Canvas)return J.browser.fromPixels(Rg(l,a,n));throw new Error("toBatchTensor - at batchIdx "+d+", expected input to be instanceof tf.Tensor or instanceof HTMLCanvasElement, instead have "+l)}),o=J.stack(t.map(function(d){return d.toFloat()})).as4D(e.batchSize,a,a,3);return o})},r})();function Tr(r){return Ae(this,void 0,void 0,function(){var a,n,e;return Re(this,function(t){switch(t.label){case 0:if(r instanceof Ii)return[2,r];if(a=Array.isArray(r)?r:[r],!a.length)throw new Error("toNetInput - empty array passed as input");return n=function(o){return Array.isArray(r)?" at input index "+o+":":""},e=a.map(uu),e.forEach(function(o,d){if(!ah(o)&&!Sa(o)&&!Nt(o))throw typeof a[d]=="string"?new Error("toNetInput -"+n(d)+" string passed, but could not resolve HTMLElement for element id "+a[d]):new Error("toNetInput -"+n(d)+" expected media to be of type HTMLImageElement | HTMLVideoElement | HTMLCanvasElement | tf.Tensor3D, or to be an element id");if(Nt(o)){var l=o.shape[0];if(l!==1)throw new Error("toNetInput -"+n(d)+" tf.Tensor4D with batchSize "+l+" passed, but not supported in input array")}}),[4,Promise.all(e.map(function(o){return ah(o)&&Dg(o)}))];case 1:return t.sent(),[2,new Ii(e,Array.isArray(r))]}})})}function hu(r,a){return Ae(this,void 0,void 0,function(){var n,e,t,o,d,l,s;return Re(this,function(f){switch(f.label){case 0:return n=Cr.getEnv().Canvas,e=r,r instanceof n?[3,5]:[4,Tr(r)];case 1:if(t=f.sent(),t.batchSize>1)throw new Error("extractFaces - batchSize > 1 not supported");return o=t.getInput(0),o instanceof n?(d=o,[3,4]):[3,2];case 2:return[4,Ag(o)];case 3:d=f.sent(),f.label=4;case 4:e=d,f.label=5;case 5:return l=mt(e),s=a.map(function(c){return c instanceof Lr?c.forSize(e.width,e.height).box.floor():c}).map(function(c){return c.clipAtImageBorders(e.width,e.height)}),[2,s.map(function(c){var i=c.x,u=c.y,b=c.width,v=c.height,g=Ki({width:b,height:v});return mt(g).putImageData(l.getImageData(i,u,b,v),0,0),g})]}})})}function vu(r,a){return Ae(this,void 0,void 0,function(){return Re(this,function(n){if(!Sa(r)&&!Nt(r))throw new Error("extractFaceTensors - expected image tensor to be 3D or 4D");if(Nt(r)&&r.shape[0]>1)throw new Error("extractFaceTensors - batchSize > 1 not supported");return[2,J.tidy(function(){var e=r.shape.slice(Nt(r)?1:0),t=e[0],o=e[1],d=e[2],l=a.map(function(f){return f instanceof Lr?f.forSize(o,t).box:f}).map(function(f){return f.clipAtImageBorders(o,t)}),s=l.map(function(f){var c=f.x,i=f.y,u=f.width,b=f.height;return J.slice3d(r.as3D(t,o,d),[i,c,0],[b,u,d])});return s})]})})}function pu(r,a){return Ae(this,void 0,void 0,function(){var n,e;return Re(this,function(t){switch(t.label){case 0:return n=Cr.getEnv().fetch,[4,n(r,a)];case 1:if(e=t.sent(),!(e.status<400))throw new Error("failed to fetch: ("+e.status+") "+e.statusText+", from url: "+e.url);return[2,e]}})})}function d_(r){return Ae(this,void 0,void 0,function(){var a,n;return Re(this,function(e){switch(e.label){case 0:return[4,pu(r)];case 1:return a=e.sent(),[4,a.blob()];case 2:if(n=e.sent(),!n.type.startsWith("image/"))throw new Error("fetchImage - expected blob type to be of type image/*, instead have: "+n.type+", for url: "+a.url);return[2,kg(n)]}})})}function Ng(r){return Ae(this,void 0,void 0,function(){return Re(this,function(a){switch(a.label){case 0:return[4,pu(r)];case 1:return[2,a.sent().json()]}})})}function h_(r){return Ae(this,void 0,void 0,function(){var a;return Re(this,function(n){switch(n.label){case 0:return a=Float32Array.bind,[4,pu(r)];case 1:return[4,n.sent().arrayBuffer()];case 2:return[2,new(a.apply(Float32Array,[void 0,n.sent()]))]}})})}function zh(r,a){var n=a+"-weights_manifest.json";if(!r)return{modelBaseUri:"",manifestUri:n};if(r==="/")return{modelBaseUri:"/",manifestUri:"/"+n};var e=r.startsWith("http://")?"http://":r.startsWith("https://")?"https://":"";r=r.replace(e,"");var t=r.split("/").filter(function(l){return l}),o=r.endsWith(".json")?t[t.length-1]:n,d=e+(r.endsWith(".json")?t.slice(0,t.length-1):t).join("/");return d=r.startsWith("/")?"/"+d:d,{modelBaseUri:d,manifestUri:d==="/"?"/"+o:d+"/"+o}}function Og(r,a){return Ae(this,void 0,void 0,function(){var n,e,t,o;return Re(this,function(d){switch(d.label){case 0:return n=zh(r,a),e=n.manifestUri,t=n.modelBaseUri,[4,Ng(e)];case 1:return o=d.sent(),[2,J.io.loadWeights(o,t)]}})})}function v_(r,a,n){n===void 0&&(n=!1);var e=n?fu(a):a,t=e.width,o=e.height;return r.width=t,r.height=o,{width:t,height:o}}var Lt=(function(){function r(a){this._name=a,this._params=void 0,this._paramMappings=[]}return Object.defineProperty(r.prototype,"params",{get:function(){return this._params},enumerable:!0,configurable:!0}),Object.defineProperty(r.prototype,"paramMappings",{get:function(){return this._paramMappings},enumerable:!0,configurable:!0}),Object.defineProperty(r.prototype,"isLoaded",{get:function(){return!!this.params},enumerable:!0,configurable:!0}),r.prototype.getParamFromPath=function(a){var n=this.traversePropertyPath(a),e=n.obj,t=n.objProp;return e[t]},r.prototype.reassignParamFromPath=function(a,n){var e=this.traversePropertyPath(a),t=e.obj,o=e.objProp;t[o].dispose(),t[o]=n},r.prototype.getParamList=function(){var a=this;return this._paramMappings.map(function(n){var e=n.paramPath;return{path:e,tensor:a.getParamFromPath(e)}})},r.prototype.getTrainableParams=function(){return this.getParamList().filter(function(a){return a.tensor instanceof J.Variable})},r.prototype.getFrozenParams=function(){return this.getParamList().filter(function(a){return!(a.tensor instanceof J.Variable)})},r.prototype.variable=function(){var a=this;this.getFrozenParams().forEach(function(n){var e=n.path,t=n.tensor;a.reassignParamFromPath(e,t.variable())})},r.prototype.freeze=function(){var a=this;this.getTrainableParams().forEach(function(n){var e=n.path,t=n.tensor,o=J.tensor(t.dataSync());t.dispose(),a.reassignParamFromPath(e,o)})},r.prototype.dispose=function(a){a===void 0&&(a=!0),this.getParamList().forEach(function(n){if(a&&n.tensor.isDisposed)throw new Error("param tensor has already been disposed for path "+n.path);n.tensor.dispose()}),this._params=void 0},r.prototype.serializeParams=function(){return new Float32Array(this.getParamList().map(function(a){var n=a.tensor;return Array.from(n.dataSync())}).reduce(function(a,n){return a.concat(n)}))},r.prototype.load=function(a){return Ae(this,void 0,void 0,function(){return Re(this,function(n){switch(n.label){case 0:return a instanceof Float32Array?(this.extractWeights(a),[2]):[4,this.loadFromUri(a)];case 1:return n.sent(),[2]}})})},r.prototype.loadFromUri=function(a){return Ae(this,void 0,void 0,function(){var n;return Re(this,function(e){switch(e.label){case 0:if(a&&typeof a!="string")throw new Error(this._name+".loadFromUri - expected model uri");return[4,Og(a,this.getDefaultModelName())];case 1:return n=e.sent(),this.loadFromWeightMap(n),[2]}})})},r.prototype.loadFromDisk=function(a){return Ae(this,void 0,void 0,function(){var n,e,t,o,d,l,s,f,c,i;return Re(this,function(u){switch(u.label){case 0:if(a&&typeof a!="string")throw new Error(this._name+".loadFromDisk - expected model file path");return n=Cr.getEnv().readFile,e=zh(a,this.getDefaultModelName()),t=e.manifestUri,o=e.modelBaseUri,d=function(b){return Promise.all(b.map(function(v){return n(v).then(function(g){return g.buffer})}))},l=J.io.weightsLoaderFactory(d),c=(f=JSON).parse,[4,n(t)];case 1:return s=c.apply(f,[u.sent().toString()]),[4,l(s,o)];case 2:return i=u.sent(),this.loadFromWeightMap(i),[2]}})})},r.prototype.loadFromWeightMap=function(a){var n=this.extractParamsFromWeigthMap(a),e=n.paramMappings,t=n.params;this._paramMappings=e,this._params=t},r.prototype.extractWeights=function(a){var n=this.extractParams(a),e=n.paramMappings,t=n.params;this._paramMappings=e,this._params=t},r.prototype.traversePropertyPath=function(a){if(!this.params)throw new Error("traversePropertyPath - model has no loaded params");var n=a.split("/").reduce(function(o,d){if(!o.nextObj.hasOwnProperty(d))throw new Error("traversePropertyPath - object does not have property "+d+", for path "+a);return{obj:o.nextObj,objProp:d,nextObj:o.nextObj[d]}},{nextObj:this.params}),e=n.obj,t=n.objProp;if(!e||!t||!(e[t]instanceof J.Tensor))throw new Error("traversePropertyPath - parameter is not a tensor, for path "+a);return{obj:e,objProp:t}},r})();function Br(r,a,n){return J.tidy(function(){var e=J.separableConv2d(r,a.depthwise_filter,a.pointwise_filter,n,"same");return e=J.add(e,a.bias),e})}function Rs(r,a,n){return n===void 0&&(n=!1),J.tidy(function(){var e=J.relu(n?J.add(J.conv2d(r,a.conv0.filters,[2,2],"same"),a.conv0.bias):Br(r,a.conv0,[2,2])),t=Br(e,a.conv1,[1,1]),o=J.relu(J.add(e,t)),d=Br(o,a.conv2,[1,1]);return J.relu(J.add(e,J.add(t,d)))})}function Si(r,a,n,e){return n===void 0&&(n=!1),e===void 0&&(e=!0),J.tidy(function(){var t=J.relu(n?J.add(J.conv2d(r,a.conv0.filters,e?[2,2]:[1,1],"same"),a.conv0.bias):Br(r,a.conv0,e?[2,2]:[1,1])),o=Br(t,a.conv1,[1,1]),d=J.relu(J.add(t,o)),l=Br(d,a.conv2,[1,1]),s=J.relu(J.add(t,J.add(o,l))),f=Br(s,a.conv3,[1,1]);return J.relu(J.add(t,J.add(o,J.add(l,f))))})}function Qr(r,a,n,e){return n===void 0&&(n="same"),e===void 0&&(e=!1),J.tidy(function(){var t=J.add(J.conv2d(r,a.filters,[1,1],n),a.bias);return e?J.relu(t):t})}function Wt(r,a){Object.keys(r).forEach(function(n){a.some(function(e){return e.originalPath===n})||r[n].dispose()})}function Xi(r,a){return function(n,e,t,o){var d=J.tensor4d(r(n*e*t*t),[t,t,n,e]),l=J.tensor1d(r(e));return a.push({paramPath:o+"/filters"},{paramPath:o+"/bias"}),{filters:d,bias:l}}}function mu(r,a){return function(n,e,t){var o=J.tensor2d(r(n*e),[n,e]),d=J.tensor1d(r(e));return a.push({paramPath:t+"/weights"},{paramPath:t+"/bias"}),{weights:o,bias:d}}}var Uh=(function(){function r(a,n,e){this.depthwise_filter=a,this.pointwise_filter=n,this.bias=e}return r})();function gu(r,a){return function(n,e,t){var o=J.tensor4d(r(9*n),[3,3,n,1]),d=J.tensor4d(r(n*e),[1,1,n,e]),l=J.tensor1d(r(e));return a.push({paramPath:t+"/depthwise_filter"},{paramPath:t+"/pointwise_filter"},{paramPath:t+"/bias"}),new Uh(o,d,l)}}function yu(r){return function(a){var n=r(a+"/depthwise_filter",4),e=r(a+"/pointwise_filter",4),t=r(a+"/bias",1);return new Uh(n,e,t)}}function tn(r,a){return function(n,e,t){var o=r[n];if(!Vn(o,e))throw new Error("expected weightMap["+n+"] to be a Tensor"+e+"D, instead have "+o);return a.push({originalPath:n,paramPath:t||n}),o}}function Gt(r){var a=r;function n(t){var o=a.slice(0,t);return a=a.slice(t),o}function e(){return a}return{extractWeights:n,getRemainingWeights:e}}function Vh(r,a){var n=Xi(r,a),e=gu(r,a);function t(d,l,s,f){f===void 0&&(f=!1);var c=f?n(d,l,3,s+"/conv0"):e(d,l,s+"/conv0"),i=e(l,l,s+"/conv1"),u=e(l,l,s+"/conv2");return{conv0:c,conv1:i,conv2:u}}function o(d,l,s,f){f===void 0&&(f=!1);var c=t(d,l,s,f),i=c.conv0,u=c.conv1,b=c.conv2,v=e(l,l,s+"/conv3");return{conv0:i,conv1:u,conv2:b,conv3:v}}return{extractDenseBlock3Params:t,extractDenseBlock4Params:o}}function Fg(r){var a=[],n=Gt(r),e=n.extractWeights,t=n.getRemainingWeights,o=Vh(e,a).extractDenseBlock4Params,d=o(3,32,"dense0",!0),l=o(32,64,"dense1"),s=o(64,128,"dense2"),f=o(128,256,"dense3");if(t().length!==0)throw new Error("weights remaing after extract: "+t().length);return{paramMappings:a,params:{dense0:d,dense1:l,dense2:s,dense3:f}}}function Hh(r){return function(a){var n=r(a+"/filters",4),e=r(a+"/bias",1);return{filters:n,bias:e}}}function $h(r,a){var n=tn(r,a),e=Hh(n),t=yu(n);function o(l,s){s===void 0&&(s=!1);var f=s?e(l+"/conv0"):t(l+"/conv0"),c=t(l+"/conv1"),i=t(l+"/conv2");return{conv0:f,conv1:c,conv2:i}}function d(l,s){s===void 0&&(s=!1);var f=s?e(l+"/conv0"):t(l+"/conv0"),c=t(l+"/conv1"),i=t(l+"/conv2"),u=t(l+"/conv3");return{conv0:f,conv1:c,conv2:i,conv3:u}}return{extractDenseBlock3Params:o,extractDenseBlock4Params:d}}function Mg(r){var a=[],n=$h(r,a).extractDenseBlock4Params,e={dense0:n("dense0",!0),dense1:n("dense1"),dense2:n("dense2"),dense3:n("dense3")};return Wt(r,a),{params:e,paramMappings:a}}var jh=(function(r){ze(a,r);function a(){return r.call(this,"FaceFeatureExtractor")||this}return a.prototype.forwardInput=function(n){var e=this.params;if(!e)throw new Error("FaceFeatureExtractor - load model before inference");return J.tidy(function(){var t=n.toBatchTensor(112,!0),o=[122.782,117.001,104.298],d=Ca(t,o).div(J.scalar(255)),l=Si(d,e.dense0,!0);return l=Si(l,e.dense1),l=Si(l,e.dense2),l=Si(l,e.dense3),l=J.avgPool(l,[7,7],[2,2],"valid"),l})},a.prototype.forward=function(n){return Ae(this,void 0,void 0,function(){var e;return Re(this,function(t){switch(t.label){case 0:return e=this.forwardInput,[4,Tr(n)];case 1:return[2,e.apply(this,[t.sent()])]}})})},a.prototype.getDefaultModelName=function(){return"face_feature_extractor_model"},a.prototype.extractParamsFromWeigthMap=function(n){return Mg(n)},a.prototype.extractParams=function(n){return Fg(n)},a})(Lt);function vt(r,a){return J.tidy(function(){return J.add(J.matMul(r,a.weights),a.bias)})}function Ig(r,a,n){var e=[],t=Gt(r),o=t.extractWeights,d=t.getRemainingWeights,l=mu(o,e),s=l(a,n,"fc");if(d().length!==0)throw new Error("weights remaing after extract: "+d().length);return{paramMappings:e,params:{fc:s}}}function Bg(r){var a=[],n=tn(r,a);function e(o){var d=n(o+"/weights",2),l=n(o+"/bias",1);return{weights:d,bias:l}}var t={fc:e("fc")};return Wt(r,a),{params:t,paramMappings:a}}function Kh(r){var a={},n={};return Object.keys(r).forEach(function(e){var t=e.startsWith("fc")?n:a;t[e]=r[e]}),{featureExtractorMap:a,classifierMap:n}}var Xh=(function(r){ze(a,r);function a(n,e){var t=r.call(this,n)||this;return t._faceFeatureExtractor=e,t}return Object.defineProperty(a.prototype,"faceFeatureExtractor",{get:function(){return this._faceFeatureExtractor},enumerable:!0,configurable:!0}),a.prototype.runNet=function(n){var e=this,t=this.params;if(!t)throw new Error(this._name+" - load model before inference");return J.tidy(function(){var o=n instanceof Ii?e.faceFeatureExtractor.forwardInput(n):n;return vt(o.as2D(o.shape[0],-1),t.fc)})},a.prototype.dispose=function(n){n===void 0&&(n=!0),this.faceFeatureExtractor.dispose(n),r.prototype.dispose.call(this,n)},a.prototype.loadClassifierParams=function(n){var e=this.extractClassifierParams(n),t=e.params,o=e.paramMappings;this._params=t,this._paramMappings=o},a.prototype.extractClassifierParams=function(n){return Ig(n,this.getClassifierChannelsIn(),this.getClassifierChannelsOut())},a.prototype.extractParamsFromWeigthMap=function(n){var e=Kh(n),t=e.featureExtractorMap,o=e.classifierMap;return this.faceFeatureExtractor.loadFromWeightMap(t),Bg(o)},a.prototype.extractParams=function(n){var e=this.getClassifierChannelsIn(),t=this.getClassifierChannelsOut(),o=t*e+t,d=n.slice(0,n.length-o),l=n.slice(n.length-o);return this.faceFeatureExtractor.extractWeights(d),this.extractClassifierParams(l)},a})(Lt),oh=["neutral","happy","sad","angry","fearful","disgusted","surprised"],_u=(function(){function r(a){var n=this;if(a.length!==7)throw new Error("FaceExpressions.constructor - expected probabilities.length to be 7, have: "+a.length);oh.forEach(function(e,t){n[e]=a[t]})}return r.prototype.asSortedArray=function(){var a=this;return oh.map(function(n){return{expression:n,probability:a[n]}}).sort(function(n,e){return e.probability-n.probability})},r})(),Lg=(function(r){ze(a,r);function a(n){return n===void 0&&(n=new jh),r.call(this,"FaceExpressionNet",n)||this}return a.prototype.forwardInput=function(n){var e=this;return J.tidy(function(){return J.softmax(e.runNet(n))})},a.prototype.forward=function(n){return Ae(this,void 0,void 0,function(){var e;return Re(this,function(t){switch(t.label){case 0:return e=this.forwardInput,[4,Tr(n)];case 1:return[2,e.apply(this,[t.sent()])]}})})},a.prototype.predictExpressions=function(n){return Ae(this,void 0,void 0,function(){var e,t,o,d,l=this;return Re(this,function(s){switch(s.label){case 0:return[4,Tr(n)];case 1:return e=s.sent(),[4,this.forwardInput(e)];case 2:return t=s.sent(),[4,Promise.all(J.unstack(t).map(function(f){return Ae(l,void 0,void 0,function(){var c;return Re(this,function(i){switch(i.label){case 0:return[4,f.data()];case 1:return c=i.sent(),f.dispose(),[2,c]}})})}))];case 3:return o=s.sent(),t.dispose(),d=o.map(function(f){return new _u(f)}),[2,e.isBatchInput?d:d[0]]}})})},a.prototype.getDefaultModelName=function(){return"face_expression_model"},a.prototype.getClassifierChannelsIn=function(){return 256},a.prototype.getClassifierChannelsOut=function(){return 7},a})(Xh);function Wg(r){return r.expressions instanceof _u}function Yh(r,a){var n={expressions:a};return Object.assign({},r,n)}function Gg(r,a,n,e){n===void 0&&(n=.1);var t=Array.isArray(a)?a:[a];t.forEach(function(o){var d=o instanceof _u?o:Wg(o)?o.expressions:void 0;if(!d)throw new Error("drawFaceExpressions - expected faceExpressions to be FaceExpressions | WithFaceExpressions<{}> or array thereof");var l=d.asSortedArray(),s=l.filter(function(i){return i.probability>n}),f=ga(o)?o.detection.box.bottomLeft:e||new Ze(0,0),c=new lu(s.map(function(i){return i.expression+" ("+Hi(i.probability)+")"}),f);c.draw(r)})}function bu(r){return ga(r)&&r.landmarks instanceof Bn&&r.unshiftedLandmarks instanceof Bn&&r.alignedRect instanceof Lr}function Yi(r,a){var n=r.detection.box,e=a.shiftBy(n.x,n.y),t=e.align(),o=r.detection.imageDims,d=new Lr(r.detection.score,t.rescale(o.reverse()),o),l={landmarks:e,unshiftedLandmarks:a,alignedRect:d};return Object.assign({},r,l)}var Qh=(function(){function r(a){a===void 0&&(a={});var n=a.drawLines,e=n===void 0?!0:n,t=a.drawPoints,o=t===void 0?!0:t,d=a.lineWidth,l=a.lineColor,s=a.pointSize,f=a.pointColor;this.drawLines=e,this.drawPoints=o,this.lineWidth=d||1,this.pointSize=s||2,this.lineColor=l||"rgba(0, 255, 255, 1)",this.pointColor=f||"rgba(255, 0, 255, 1)"}return r})(),Jh=(function(){function r(a,n){n===void 0&&(n={}),this.faceLandmarks=a,this.options=new Qh(n)}return r.prototype.draw=function(a){var n=mt(a),e=this.options,t=e.drawLines,o=e.drawPoints,d=e.lineWidth,l=e.lineColor,s=e.pointSize,f=e.pointColor;if(t&&this.faceLandmarks instanceof Oh&&(n.strokeStyle=l,n.lineWidth=d,Zt(n,this.faceLandmarks.getJawOutline()),Zt(n,this.faceLandmarks.getLeftEyeBrow()),Zt(n,this.faceLandmarks.getRightEyeBrow()),Zt(n,this.faceLandmarks.getNose()),Zt(n,this.faceLandmarks.getLeftEye(),!0),Zt(n,this.faceLandmarks.getRightEye(),!0),Zt(n,this.faceLandmarks.getMouth(),!0)),o){n.strokeStyle=f,n.fillStyle=f;var c=function(i){n.beginPath(),n.arc(i.x,i.y,s,0,2*Math.PI),n.fill()};this.faceLandmarks.positions.forEach(c)}},r})();function qg(r,a){var n=Array.isArray(a)?a:[a];n.forEach(function(e){var t=e instanceof Bn?e:bu(e)?e.landmarks:void 0;if(!t)throw new Error("drawFaceLandmarks - expected faceExpressions to be FaceLandmarks | WithFaceLandmarks<WithFaceDetection<{}>> or array thereof");new Jh(t).draw(r)})}const p_=Object.freeze(Object.defineProperty({__proto__:null,get AnchorPosition(){return Rt},DrawBox:Gh,DrawBoxOptions:Wh,DrawFaceLandmarks:Jh,DrawFaceLandmarksOptions:Qh,DrawTextField:lu,DrawTextFieldOptions:cu,drawContour:Zt,drawDetections:Pg,drawFaceExpressions:Gg,drawFaceLandmarks:qg},Symbol.toStringTag,{value:"Module"}));function zg(r,a){var n=Xi(r,a),e=gu(r,a);function t(d,l,s){var f=e(d,l,s+"/separable_conv0"),c=e(l,l,s+"/separable_conv1"),i=n(d,l,1,s+"/expansion_conv");return{separable_conv0:f,separable_conv1:c,expansion_conv:i}}function o(d,l){var s=e(d,d,l+"/separable_conv0"),f=e(d,d,l+"/separable_conv1"),c=e(d,d,l+"/separable_conv2");return{separable_conv0:s,separable_conv1:f,separable_conv2:c}}return{extractConvParams:n,extractSeparableConvParams:e,extractReductionBlockParams:t,extractMainBlockParams:o}}function Ug(r,a){var n=[],e=Gt(r),t=e.extractWeights,o=e.getRemainingWeights,d=zg(t,n),l=d.extractConvParams,s=d.extractSeparableConvParams,f=d.extractReductionBlockParams,c=d.extractMainBlockParams,i=l(3,32,3,"entry_flow/conv_in"),u=f(32,64,"entry_flow/reduction_block_0"),b=f(64,128,"entry_flow/reduction_block_1"),v={conv_in:i,reduction_block_0:u,reduction_block_1:b},g={};In(a,0,1).forEach(function(_){g["main_block_"+_]=c(128,"middle_flow/main_block_"+_)});var m=f(128,256,"exit_flow/reduction_block"),y=s(256,512,"exit_flow/separable_conv"),h={reduction_block:m,separable_conv:y};if(o().length!==0)throw new Error("weights remaing after extract: "+o().length);return{paramMappings:n,params:{entry_flow:v,middle_flow:g,exit_flow:h}}}function Vg(r,a){var n=tn(r,a),e=Hh(n),t=yu(n);function o(l){var s=t(l+"/separable_conv0"),f=t(l+"/separable_conv1"),c=e(l+"/expansion_conv");return{separable_conv0:s,separable_conv1:f,expansion_conv:c}}function d(l){var s=t(l+"/separable_conv0"),f=t(l+"/separable_conv1"),c=t(l+"/separable_conv2");return{separable_conv0:s,separable_conv1:f,separable_conv2:c}}return{extractConvParams:e,extractSeparableConvParams:t,extractReductionBlockParams:o,extractMainBlockParams:d}}function Hg(r,a){var n=[],e=Vg(r,n),t=e.extractConvParams,o=e.extractSeparableConvParams,d=e.extractReductionBlockParams,l=e.extractMainBlockParams,s=t("entry_flow/conv_in"),f=d("entry_flow/reduction_block_0"),c=d("entry_flow/reduction_block_1"),i={conv_in:s,reduction_block_0:f,reduction_block_1:c},u={};In(a,0,1).forEach(function(m){u["main_block_"+m]=l("middle_flow/main_block_"+m)});var b=d("exit_flow/reduction_block"),v=o("exit_flow/separable_conv"),g={reduction_block:b,separable_conv:v};return Wt(r,n),{params:{entry_flow:i,middle_flow:u,exit_flow:g},paramMappings:n}}function Zh(r,a,n){return J.add(J.conv2d(r,a.filters,n,"same"),a.bias)}function Ns(r,a,n){n===void 0&&(n=!0);var e=n?J.relu(r):r;return e=Br(e,a.separable_conv0,[1,1]),e=Br(J.relu(e),a.separable_conv1,[1,1]),e=J.maxPool(e,[3,3],[2,2],"same"),e=J.add(e,Zh(r,a.expansion_conv,[2,2])),e}function $g(r,a){var n=Br(J.relu(r),a.separable_conv0,[1,1]);return n=Br(J.relu(n),a.separable_conv1,[1,1]),n=Br(J.relu(n),a.separable_conv2,[1,1]),n=J.add(n,r),n}var jg=(function(r){ze(a,r);function a(n){var e=r.call(this,"TinyXception")||this;return e._numMainBlocks=n,e}return a.prototype.forwardInput=function(n){var e=this,t=this.params;if(!t)throw new Error("TinyXception - load model before inference");return J.tidy(function(){var o=n.toBatchTensor(112,!0),d=[122.782,117.001,104.298],l=Ca(o,d).div(J.scalar(256)),s=J.relu(Zh(l,t.entry_flow.conv_in,[2,2]));return s=Ns(s,t.entry_flow.reduction_block_0,!1),s=Ns(s,t.entry_flow.reduction_block_1),In(e._numMainBlocks,0,1).forEach(function(f){s=$g(s,t.middle_flow["main_block_"+f])}),s=Ns(s,t.exit_flow.reduction_block),s=J.relu(Br(s,t.exit_flow.separable_conv,[1,1])),s})},a.prototype.forward=function(n){return Ae(this,void 0,void 0,function(){var e;return Re(this,function(t){switch(t.label){case 0:return e=this.forwardInput,[4,Tr(n)];case 1:return[2,e.apply(this,[t.sent()])]}})})},a.prototype.getDefaultModelName=function(){return"tiny_xception_model"},a.prototype.extractParamsFromWeigthMap=function(n){return Hg(n,this._numMainBlocks)},a.prototype.extractParams=function(n){return Ug(n,this._numMainBlocks)},a})(Lt);function Kg(r){var a=[],n=Gt(r),e=n.extractWeights,t=n.getRemainingWeights,o=mu(e,a),d=o(512,1,"fc/age"),l=o(512,2,"fc/gender");if(t().length!==0)throw new Error("weights remaing after extract: "+t().length);return{paramMappings:a,params:{fc:{age:d,gender:l}}}}function Xg(r){var a=[],n=tn(r,a);function e(o){var d=n(o+"/weights",2),l=n(o+"/bias",1);return{weights:d,bias:l}}var t={fc:{age:e("fc/age"),gender:e("fc/gender")}};return Wt(r,a),{params:t,paramMappings:a}}var Ln;(function(r){r.FEMALE="female",r.MALE="male"})(Ln||(Ln={}));var Yg=(function(r){ze(a,r);function a(n){n===void 0&&(n=new jg(2));var e=r.call(this,"AgeGenderNet")||this;return e._faceFeatureExtractor=n,e}return Object.defineProperty(a.prototype,"faceFeatureExtractor",{get:function(){return this._faceFeatureExtractor},enumerable:!0,configurable:!0}),a.prototype.runNet=function(n){var e=this,t=this.params;if(!t)throw new Error(this._name+" - load model before inference");return J.tidy(function(){var o=n instanceof Ii?e.faceFeatureExtractor.forwardInput(n):n,d=J.avgPool(o,[7,7],[2,2],"valid").as2D(o.shape[0],-1),l=vt(d,t.fc.age).as1D(),s=vt(d,t.fc.gender);return{age:l,gender:s}})},a.prototype.forwardInput=function(n){var e=this;return J.tidy(function(){var t=e.runNet(n),o=t.age,d=t.gender;return{age:o,gender:J.softmax(d)}})},a.prototype.forward=function(n){return Ae(this,void 0,void 0,function(){var e;return Re(this,function(t){switch(t.label){case 0:return e=this.forwardInput,[4,Tr(n)];case 1:return[2,e.apply(this,[t.sent()])]}})})},a.prototype.predictAgeAndGender=function(n){return Ae(this,void 0,void 0,function(){var e,t,o,d,l,s,f=this;return Re(this,function(c){switch(c.label){case 0:return[4,Tr(n)];case 1:return e=c.sent(),[4,this.forwardInput(e)];case 2:return t=c.sent(),o=J.unstack(t.age),d=J.unstack(t.gender),l=o.map(function(i,u){return{ageTensor:i,genderTensor:d[u]}}),[4,Promise.all(l.map(function(i){var u=i.ageTensor,b=i.genderTensor;return Ae(f,void 0,void 0,function(){var v,g,m,y,h;return Re(this,function(_){switch(_.label){case 0:return[4,u.data()];case 1:return v=_.sent()[0],[4,b.data()];case 2:return g=_.sent()[0],m=g>.5,y=m?Ln.MALE:Ln.FEMALE,h=m?g:1-g,u.dispose(),b.dispose(),[2,{age:v,gender:y,genderProbability:h}]}})})}))];case 3:return s=c.sent(),t.age.dispose(),t.gender.dispose(),[2,e.isBatchInput?s:s[0]]}})})},a.prototype.getDefaultModelName=function(){return"age_gender_model"},a.prototype.dispose=function(n){n===void 0&&(n=!0),this.faceFeatureExtractor.dispose(n),r.prototype.dispose.call(this,n)},a.prototype.loadClassifierParams=function(n){var e=this.extractClassifierParams(n),t=e.params,o=e.paramMappings;this._params=t,this._paramMappings=o},a.prototype.extractClassifierParams=function(n){return Kg(n)},a.prototype.extractParamsFromWeigthMap=function(n){var e=Kh(n),t=e.featureExtractorMap,o=e.classifierMap;return this.faceFeatureExtractor.loadFromWeightMap(t),Xg(o)},a.prototype.extractParams=function(n){var e=1539,t=n.slice(0,n.length-e),o=n.slice(n.length-e);return this.faceFeatureExtractor.extractWeights(t),this.extractClassifierParams(o)},a})(Lt),ev=(function(r){ze(a,r);function a(){return r!==null&&r.apply(this,arguments)||this}return a.prototype.postProcess=function(n,e,t){var o=t.map(function(l){var s=l.width,f=l.height,c=e/Math.max(f,s);return{width:s*c,height:f*c}}),d=o.length;return J.tidy(function(){var l=function(u,b){return J.stack([J.fill([68],u),J.fill([68],b)],1).as2D(1,136).as1D()},s=function(u,b){var v=o[u],g=v.width,m=v.height;return b(g,m)?Math.abs(g-m)/2:0},f=function(u){return s(u,function(b,v){return b<v})},c=function(u){return s(u,function(b,v){return v<b})},i=n.mul(J.fill([d,136],e)).sub(J.stack(Array.from(Array(d),function(u,b){return l(f(b),c(b))}))).div(J.stack(Array.from(Array(d),function(u,b){return l(o[b].width,o[b].height)})));return i})},a.prototype.forwardInput=function(n){var e=this;return J.tidy(function(){var t=e.runNet(n);return e.postProcess(t,n.inputSize,n.inputDimensions.map(function(o){var d=o[0],l=o[1];return{height:d,width:l}}))})},a.prototype.forward=function(n){return Ae(this,void 0,void 0,function(){var e;return Re(this,function(t){switch(t.label){case 0:return e=this.forwardInput,[4,Tr(n)];case 1:return[2,e.apply(this,[t.sent()])]}})})},a.prototype.detectLandmarks=function(n){return Ae(this,void 0,void 0,function(){var e,t,o,d=this;return Re(this,function(l){switch(l.label){case 0:return[4,Tr(n)];case 1:return e=l.sent(),t=J.tidy(function(){return J.unstack(d.forwardInput(e))}),[4,Promise.all(t.map(function(s,f){return Ae(d,void 0,void 0,function(){var c,i,u,b,v;return Re(this,function(g){switch(g.label){case 0:return u=(i=Array).from,[4,s.data()];case 1:return c=u.apply(i,[g.sent()]),b=c.filter(function(m,y){return Gs(y)}),v=c.filter(function(m,y){return!Gs(y)}),[2,new Oh(Array(68).fill(0).map(function(m,y){return new Ze(b[y],v[y])}),{height:e.getInputHeight(f),width:e.getInputWidth(f)})]}})})}))];case 2:return o=l.sent(),t.forEach(function(s){return s.dispose()}),[2,e.isBatchInput?o:o[0]]}})})},a.prototype.getClassifierChannelsOut=function(){return 136},a})(Xh),rv=(function(r){ze(a,r);function a(n){return n===void 0&&(n=new jh),r.call(this,"FaceLandmark68Net",n)||this}return a.prototype.getDefaultModelName=function(){return"face_landmark_68_model"},a.prototype.getClassifierChannelsIn=function(){return 256},a})(ev);function Qg(r){var a=[],n=$h(r,a).extractDenseBlock3Params,e={dense0:n("dense0",!0),dense1:n("dense1"),dense2:n("dense2")};return Wt(r,a),{params:e,paramMappings:a}}function Jg(r){var a=[],n=Gt(r),e=n.extractWeights,t=n.getRemainingWeights,o=Vh(e,a).extractDenseBlock3Params,d=o(3,32,"dense0",!0),l=o(32,64,"dense1"),s=o(64,128,"dense2");if(t().length!==0)throw new Error("weights remaing after extract: "+t().length);return{paramMappings:a,params:{dense0:d,dense1:l,dense2:s}}}var Zg=(function(r){ze(a,r);function a(){return r.call(this,"TinyFaceFeatureExtractor")||this}return a.prototype.forwardInput=function(n){var e=this.params;if(!e)throw new Error("TinyFaceFeatureExtractor - load model before inference");return J.tidy(function(){var t=n.toBatchTensor(112,!0),o=[122.782,117.001,104.298],d=Ca(t,o).div(J.scalar(255)),l=Rs(d,e.dense0,!0);return l=Rs(l,e.dense1),l=Rs(l,e.dense2),l=J.avgPool(l,[14,14],[2,2],"valid"),l})},a.prototype.forward=function(n){return Ae(this,void 0,void 0,function(){var e;return Re(this,function(t){switch(t.label){case 0:return e=this.forwardInput,[4,Tr(n)];case 1:return[2,e.apply(this,[t.sent()])]}})})},a.prototype.getDefaultModelName=function(){return"face_feature_extractor_tiny_model"},a.prototype.extractParamsFromWeigthMap=function(n){return Qg(n)},a.prototype.extractParams=function(n){return Jg(n)},a})(Lt),ey=(function(r){ze(a,r);function a(n){return n===void 0&&(n=new Zg),r.call(this,"FaceLandmark68TinyNet",n)||this}return a.prototype.getDefaultModelName=function(){return"face_landmark_68_tiny_model"},a.prototype.getClassifierChannelsIn=function(){return 128},a})(ev),m_=(function(r){ze(a,r);function a(){return r!==null&&r.apply(this,arguments)||this}return a})(rv);function ry(r,a){return J.add(J.mul(r,a.weights),a.biases)}function xu(r,a,n,e,t){t===void 0&&(t="same");var o=a.conv,d=o.filters,l=o.bias,s=J.conv2d(r,d,n,t);return s=J.add(s,l),s=ry(s,a.scale),e?J.relu(s):s}function ty(r,a){return xu(r,a,[1,1],!0)}function tv(r,a){return xu(r,a,[1,1],!1)}function nv(r,a){return xu(r,a,[2,2],!0,"valid")}function ny(r,a){function n(l,s,f){var c=r(l),i=c.length/(s*f*f);if(Ah(i))throw new Error("depth has to be an integer: "+i+", weights.length: "+c.length+", numFilters: "+s+", filterSize: "+f);return J.tidy(function(){return J.transpose(J.tensor4d(c,[s,i,f,f]),[2,3,1,0])})}function e(l,s,f,c){var i=n(l,s,f),u=J.tensor1d(r(s));return a.push({paramPath:c+"/filters"},{paramPath:c+"/bias"}),{filters:i,bias:u}}function t(l,s){var f=J.tensor1d(r(l)),c=J.tensor1d(r(l));return a.push({paramPath:s+"/weights"},{paramPath:s+"/biases"}),{weights:f,biases:c}}function o(l,s,f,c){var i=e(l,s,f,c+"/conv"),u=t(s,c+"/scale");return{conv:i,scale:u}}function d(l,s,f,c,i){i===void 0&&(i=!1);var u=o((i?.5:1)*l,s,f,c+"/conv1"),b=o(l,s,f,c+"/conv2");return{conv1:u,conv2:b}}return{extractConvLayerParams:o,extractResidualLayerParams:d}}function ay(r){var a=Gt(r),n=a.extractWeights,e=a.getRemainingWeights,t=[],o=ny(n,t),d=o.extractConvLayerParams,l=o.extractResidualLayerParams,s=d(4704,32,7,"conv32_down"),f=l(9216,32,3,"conv32_1"),c=l(9216,32,3,"conv32_2"),i=l(9216,32,3,"conv32_3"),u=l(36864,64,3,"conv64_down",!0),b=l(36864,64,3,"conv64_1"),v=l(36864,64,3,"conv64_2"),g=l(36864,64,3,"conv64_3"),m=l(147456,128,3,"conv128_down",!0),y=l(147456,128,3,"conv128_1"),h=l(147456,128,3,"conv128_2"),_=l(589824,256,3,"conv256_down",!0),p=l(589824,256,3,"conv256_1"),x=l(589824,256,3,"conv256_2"),w=l(589824,256,3,"conv256_down_out"),S=J.tidy(function(){return J.transpose(J.tensor2d(n(256*128),[128,256]),[1,0])});if(t.push({paramPath:"fc"}),e().length!==0)throw new Error("weights remaing after extract: "+e().length);var T={conv32_down:s,conv32_1:f,conv32_2:c,conv32_3:i,conv64_down:u,conv64_1:b,conv64_2:v,conv64_3:g,conv128_down:m,conv128_1:y,conv128_2:h,conv256_down:_,conv256_1:p,conv256_2:x,conv256_down_out:w,fc:S};return{params:T,paramMappings:t}}function oy(r,a){var n=tn(r,a);function e(d){var l=n(d+"/scale/weights",1),s=n(d+"/scale/biases",1);return{weights:l,biases:s}}function t(d){var l=n(d+"/conv/filters",4),s=n(d+"/conv/bias",1),f=e(d);return{conv:{filters:l,bias:s},scale:f}}function o(d){return{conv1:t(d+"/conv1"),conv2:t(d+"/conv2")}}return{extractConvLayerParams:t,extractResidualLayerParams:o}}function iy(r){var a=[],n=oy(r,a),e=n.extractConvLayerParams,t=n.extractResidualLayerParams,o=e("conv32_down"),d=t("conv32_1"),l=t("conv32_2"),s=t("conv32_3"),f=t("conv64_down"),c=t("conv64_1"),i=t("conv64_2"),u=t("conv64_3"),b=t("conv128_down"),v=t("conv128_1"),g=t("conv128_2"),m=t("conv256_down"),y=t("conv256_1"),h=t("conv256_2"),_=t("conv256_down_out"),p=r.fc;if(a.push({originalPath:"fc",paramPath:"fc"}),!kh(p))throw new Error("expected weightMap[fc] to be a Tensor2D, instead have "+p);var x={conv32_down:o,conv32_1:d,conv32_2:l,conv32_3:s,conv64_down:f,conv64_1:c,conv64_2:i,conv64_3:u,conv128_down:b,conv128_1:v,conv128_2:g,conv256_down:m,conv256_1:y,conv256_2:h,conv256_down_out:_,fc:p};return Wt(r,a),{params:x,paramMappings:a}}function dt(r,a){var n=ty(r,a.conv1);return n=tv(n,a.conv2),n=J.add(n,r),n=J.relu(n),n}function Ci(r,a){var n=nv(r,a.conv1);n=tv(n,a.conv2);var e=J.avgPool(r,2,2,"valid"),t=J.zeros(e.shape),o=e.shape[3]!==n.shape[3],d=e.shape[1]!==n.shape[1]||e.shape[2]!==n.shape[2];if(d){var l=pa(n.shape);l[1]=1;var s=J.zeros(l);n=J.concat([n,s],1);var f=pa(n.shape);f[2]=1;var c=J.zeros(f);n=J.concat([n,c],2)}return e=o?J.concat([e,t],3):e,n=J.add(e,n),n=J.relu(n),n}var av=(function(r){ze(a,r);function a(){return r.call(this,"FaceRecognitionNet")||this}return a.prototype.forwardInput=function(n){var e=this.params;if(!e)throw new Error("FaceRecognitionNet - load model before inference");return J.tidy(function(){var t=n.toBatchTensor(150,!0).toFloat(),o=[122.782,117.001,104.298],d=Ca(t,o).div(J.scalar(256)),l=nv(d,e.conv32_down);l=J.maxPool(l,3,2,"valid"),l=dt(l,e.conv32_1),l=dt(l,e.conv32_2),l=dt(l,e.conv32_3),l=Ci(l,e.conv64_down),l=dt(l,e.conv64_1),l=dt(l,e.conv64_2),l=dt(l,e.conv64_3),l=Ci(l,e.conv128_down),l=dt(l,e.conv128_1),l=dt(l,e.conv128_2),l=Ci(l,e.conv256_down),l=dt(l,e.conv256_1),l=dt(l,e.conv256_2),l=Ci(l,e.conv256_down_out);var s=l.mean([1,2]),f=J.matMul(s,e.fc);return f})},a.prototype.forward=function(n){return Ae(this,void 0,void 0,function(){var e;return Re(this,function(t){switch(t.label){case 0:return e=this.forwardInput,[4,Tr(n)];case 1:return[2,e.apply(this,[t.sent()])]}})})},a.prototype.computeFaceDescriptor=function(n){return Ae(this,void 0,void 0,function(){var e,t,o,d=this;return Re(this,function(l){switch(l.label){case 0:return[4,Tr(n)];case 1:return e=l.sent(),t=J.tidy(function(){return J.unstack(d.forwardInput(e))}),[4,Promise.all(t.map(function(s){return s.data()}))];case 2:return o=l.sent(),t.forEach(function(s){return s.dispose()}),[2,e.isBatchInput?o:o[0]]}})})},a.prototype.getDefaultModelName=function(){return"face_recognition_model"},a.prototype.extractParamsFromWeigthMap=function(n){return iy(n)},a.prototype.extractParams=function(n){return ay(n)},a})(Lt);function g_(r){var a=new av;return a.extractWeights(r),a}function ov(r,a){var n={descriptor:a};return Object.assign({},r,n)}function y_(r){return typeof r.age=="number"}function iv(r,a){var n={age:a};return Object.assign({},r,n)}function __(r){return(r.gender===Ln.MALE||r.gender===Ln.FEMALE)&&Mi(r.genderProbability)}function sv(r,a,n){var e={gender:a,genderProbability:n};return Object.assign({},r,e)}var wu=(function(){function r(a){var n=a===void 0?{}:a,e=n.minFaceSize,t=n.scaleFactor,o=n.maxNumScales,d=n.scoreThresholds,l=n.scaleSteps;if(this._name="MtcnnOptions",this._minFaceSize=e||20,this._scaleFactor=t||.709,this._maxNumScales=o||10,this._scoreThresholds=d||[.6,.7,.7],this._scaleSteps=l,typeof this._minFaceSize!="number"||this._minFaceSize<0)throw new Error(this._name+" - expected minFaceSize to be a number > 0");if(typeof this._scaleFactor!="number"||this._scaleFactor<=0||this._scaleFactor>=1)throw new Error(this._name+" - expected scaleFactor to be a number between 0 and 1");if(typeof this._maxNumScales!="number"||this._maxNumScales<0)throw new Error(this._name+" - expected maxNumScales to be a number > 0");if(!Array.isArray(this._scoreThresholds)||this._scoreThresholds.length!==3||this._scoreThresholds.some(function(s){return typeof s!="number"}))throw new Error(this._name+" - expected scoreThresholds to be an array of numbers of length 3");if(this._scaleSteps&&(!Array.isArray(this._scaleSteps)||this._scaleSteps.some(function(s){return typeof s!="number"})))throw new Error(this._name+" - expected scaleSteps to be an array of numbers")}return Object.defineProperty(r.prototype,"minFaceSize",{get:function(){return this._minFaceSize},enumerable:!0,configurable:!0}),Object.defineProperty(r.prototype,"scaleFactor",{get:function(){return this._scaleFactor},enumerable:!0,configurable:!0}),Object.defineProperty(r.prototype,"maxNumScales",{get:function(){return this._maxNumScales},enumerable:!0,configurable:!0}),Object.defineProperty(r.prototype,"scoreThresholds",{get:function(){return this._scoreThresholds},enumerable:!0,configurable:!0}),Object.defineProperty(r.prototype,"scaleSteps",{get:function(){return this._scaleSteps},enumerable:!0,configurable:!0}),r})();function sy(r,a){function n(s,f){var c=J.tensor4d(r(9*s),[3,3,s,1]),i=J.tensor1d(r(s)),u=J.tensor1d(r(s)),b=J.tensor1d(r(s)),v=J.tensor1d(r(s));return a.push({paramPath:f+"/filters"},{paramPath:f+"/batch_norm_scale"},{paramPath:f+"/batch_norm_offset"},{paramPath:f+"/batch_norm_mean"},{paramPath:f+"/batch_norm_variance"}),{filters:c,batch_norm_scale:i,batch_norm_offset:u,batch_norm_mean:b,batch_norm_variance:v}}function e(s,f,c,i,u){var b=J.tensor4d(r(s*f*c*c),[c,c,s,f]),v=J.tensor1d(r(f));return a.push({paramPath:i+"/filters"},{paramPath:i+"/"+(u?"batch_norm_offset":"bias")}),{filters:b,bias:v}}function t(s,f,c,i){var u=e(s,f,c,i,!0),b=u.filters,v=u.bias;return{filters:b,batch_norm_offset:v}}function o(s,f,c){var i=n(s,c+"/depthwise_conv"),u=t(s,f,1,c+"/pointwise_conv");return{depthwise_conv:i,pointwise_conv:u}}function d(){var s=t(3,32,3,"mobilenetv1/conv_0"),f=o(32,64,"mobilenetv1/conv_1"),c=o(64,128,"mobilenetv1/conv_2"),i=o(128,128,"mobilenetv1/conv_3"),u=o(128,256,"mobilenetv1/conv_4"),b=o(256,256,"mobilenetv1/conv_5"),v=o(256,512,"mobilenetv1/conv_6"),g=o(512,512,"mobilenetv1/conv_7"),m=o(512,512,"mobilenetv1/conv_8"),y=o(512,512,"mobilenetv1/conv_9"),h=o(512,512,"mobilenetv1/conv_10"),_=o(512,512,"mobilenetv1/conv_11"),p=o(512,1024,"mobilenetv1/conv_12"),x=o(1024,1024,"mobilenetv1/conv_13");return{conv_0:s,conv_1:f,conv_2:c,conv_3:i,conv_4:u,conv_5:b,conv_6:v,conv_7:g,conv_8:m,conv_9:y,conv_10:h,conv_11:_,conv_12:p,conv_13:x}}function l(){var s=t(1024,256,1,"prediction_layer/conv_0"),f=t(256,512,3,"prediction_layer/conv_1"),c=t(512,128,1,"prediction_layer/conv_2"),i=t(128,256,3,"prediction_layer/conv_3"),u=t(256,128,1,"prediction_layer/conv_4"),b=t(128,256,3,"prediction_layer/conv_5"),v=t(256,64,1,"prediction_layer/conv_6"),g=t(64,128,3,"prediction_layer/conv_7"),m=e(512,12,1,"prediction_layer/box_predictor_0/box_encoding_predictor"),y=e(512,9,1,"prediction_layer/box_predictor_0/class_predictor"),h=e(1024,24,1,"prediction_layer/box_predictor_1/box_encoding_predictor"),_=e(1024,18,1,"prediction_layer/box_predictor_1/class_predictor"),p=e(512,24,1,"prediction_layer/box_predictor_2/box_encoding_predictor"),x=e(512,18,1,"prediction_layer/box_predictor_2/class_predictor"),w=e(256,24,1,"prediction_layer/box_predictor_3/box_encoding_predictor"),S=e(256,18,1,"prediction_layer/box_predictor_3/class_predictor"),T=e(256,24,1,"prediction_layer/box_predictor_4/box_encoding_predictor"),C=e(256,18,1,"prediction_layer/box_predictor_4/class_predictor"),R=e(128,24,1,"prediction_layer/box_predictor_5/box_encoding_predictor"),N=e(128,18,1,"prediction_layer/box_predictor_5/class_predictor"),W={box_encoding_predictor:m,class_predictor:y},j={box_encoding_predictor:h,class_predictor:_},ee={box_encoding_predictor:p,class_predictor:x},U={box_encoding_predictor:w,class_predictor:S},oe={box_encoding_predictor:T,class_predictor:C},se={box_encoding_predictor:R,class_predictor:N};return{conv_0:s,conv_1:f,conv_2:c,conv_3:i,conv_4:u,conv_5:b,conv_6:v,conv_7:g,box_predictor_0:W,box_predictor_1:j,box_predictor_2:ee,box_predictor_3:U,box_predictor_4:oe,box_predictor_5:se}}return{extractMobilenetV1Params:d,extractPredictionLayerParams:l}}function uy(r){var a=[],n=Gt(r),e=n.extractWeights,t=n.getRemainingWeights,o=sy(e,a),d=o.extractMobilenetV1Params,l=o.extractPredictionLayerParams,s=d(),f=l(),c=J.tensor3d(e(5118*4),[1,5118,4]),i={extra_dim:c};if(a.push({paramPath:"output_layer/extra_dim"}),t().length!==0)throw new Error("weights remaing after extract: "+t().length);return{params:{mobilenetv1:s,prediction_layer:f,output_layer:i},paramMappings:a}}function cy(r,a){var n=tn(r,a);function e(f,c,i){var u=n(f+"/Conv2d_"+c+"_pointwise/weights",4,i+"/filters"),b=n(f+"/Conv2d_"+c+"_pointwise/convolution_bn_offset",1,i+"/batch_norm_offset");return{filters:u,batch_norm_offset:b}}function t(f){var c="mobilenetv1/conv_"+f,i="MobilenetV1/Conv2d_"+f+"_depthwise",u=c+"/depthwise_conv",b=c+"/pointwise_conv",v=n(i+"/depthwise_weights",4,u+"/filters"),g=n(i+"/BatchNorm/gamma",1,u+"/batch_norm_scale"),m=n(i+"/BatchNorm/beta",1,u+"/batch_norm_offset"),y=n(i+"/BatchNorm/moving_mean",1,u+"/batch_norm_mean"),h=n(i+"/BatchNorm/moving_variance",1,u+"/batch_norm_variance");return{depthwise_conv:{filters:v,batch_norm_scale:g,batch_norm_offset:m,batch_norm_mean:y,batch_norm_variance:h},pointwise_conv:e("MobilenetV1",f,b)}}function o(){return{conv_0:e("MobilenetV1",0,"mobilenetv1/conv_0"),conv_1:t(1),conv_2:t(2),conv_3:t(3),conv_4:t(4),conv_5:t(5),conv_6:t(6),conv_7:t(7),conv_8:t(8),conv_9:t(9),conv_10:t(10),conv_11:t(11),conv_12:t(12),conv_13:t(13)}}function d(f,c){var i=n(f+"/weights",4,c+"/filters"),u=n(f+"/biases",1,c+"/bias");return{filters:i,bias:u}}function l(f){var c=d("Prediction/BoxPredictor_"+f+"/BoxEncodingPredictor","prediction_layer/box_predictor_"+f+"/box_encoding_predictor"),i=d("Prediction/BoxPredictor_"+f+"/ClassPredictor","prediction_layer/box_predictor_"+f+"/class_predictor");return{box_encoding_predictor:c,class_predictor:i}}function s(){return{conv_0:e("Prediction",0,"prediction_layer/conv_0"),conv_1:e("Prediction",1,"prediction_layer/conv_1"),conv_2:e("Prediction",2,"prediction_layer/conv_2"),conv_3:e("Prediction",3,"prediction_layer/conv_3"),conv_4:e("Prediction",4,"prediction_layer/conv_4"),conv_5:e("Prediction",5,"prediction_layer/conv_5"),conv_6:e("Prediction",6,"prediction_layer/conv_6"),conv_7:e("Prediction",7,"prediction_layer/conv_7"),box_predictor_0:l(0),box_predictor_1:l(1),box_predictor_2:l(2),box_predictor_3:l(3),box_predictor_4:l(4),box_predictor_5:l(5)}}return{extractMobilenetV1Params:o,extractPredictionLayerParams:s}}function ly(r){var a=[],n=cy(r,a),e=n.extractMobilenetV1Params,t=n.extractPredictionLayerParams,o=r["Output/extra_dim"];if(a.push({originalPath:"Output/extra_dim",paramPath:"output_layer/extra_dim"}),!Sa(o))throw new Error("expected weightMap['Output/extra_dim'] to be a Tensor3D, instead have "+o);var d={mobilenetv1:e(),prediction_layer:t(),output_layer:{extra_dim:o}};return Wt(r,a),{params:d,paramMappings:a}}function ht(r,a,n){return J.tidy(function(){var e=J.conv2d(r,a.filters,n,"same");return e=J.add(e,a.batch_norm_offset),J.clipByValue(e,0,6)})}var fy=.0010000000474974513;function dy(r,a,n){return J.tidy(function(){var e=J.depthwiseConv2d(r,a.filters,n,"same");return e=J.batchNorm(e,a.batch_norm_mean,a.batch_norm_variance,a.batch_norm_offset,a.batch_norm_scale,fy),J.clipByValue(e,0,6)})}function hy(r){return[2,4,6,12].some(function(a){return a===r})?[2,2]:[1,1]}function vy(r,a){return J.tidy(function(){var n=null,e=ht(r,a.conv_0,[2,2]),t=[a.conv_1,a.conv_2,a.conv_3,a.conv_4,a.conv_5,a.conv_6,a.conv_7,a.conv_8,a.conv_9,a.conv_10,a.conv_11,a.conv_12,a.conv_13];if(t.forEach(function(o,d){var l=d+1,s=hy(l);e=dy(e,o.depthwise_conv,s),e=ht(e,o.pointwise_conv,[1,1]),l===11&&(n=e)}),n===null)throw new Error("mobileNetV1 - output of conv layer 11 is null");return{out:e,conv11:n}})}function py(r,a,n,e,t){var o=r.shape[0],d=Math.min(n,o),l=a.map(function(c,i){return{score:c,boxIndex:i}}).filter(function(c){return c.score>t}).sort(function(c,i){return i.score-c.score}),s=function(c){return c<=e?1:0},f=[];return l.forEach(function(c){if(!(f.length>=d)){for(var i=c.score,u=f.length-1;u>=0;--u){var b=my(r,c.boxIndex,f[u]);if(b!==0&&(c.score*=s(b),c.score<=t))break}i===c.score&&f.push(c.boxIndex)}}),f}function my(r,a,n){var e=r.arraySync(),t=Math.min(e[a][0],e[a][2]),o=Math.min(e[a][1],e[a][3]),d=Math.max(e[a][0],e[a][2]),l=Math.max(e[a][1],e[a][3]),s=Math.min(e[n][0],e[n][2]),f=Math.min(e[n][1],e[n][3]),c=Math.max(e[n][0],e[n][2]),i=Math.max(e[n][1],e[n][3]),u=(d-t)*(l-o),b=(c-s)*(i-f);if(u<=0||b<=0)return 0;var v=Math.max(t,s),g=Math.max(o,f),m=Math.min(d,c),y=Math.min(l,i),h=Math.max(m-v,0)*Math.max(y-g,0);return h/(u+b-h)}function gy(r){var a=J.unstack(J.transpose(r,[1,0])),n=[J.sub(a[2],a[0]),J.sub(a[3],a[1])],e=[J.add(a[0],J.div(n[0],J.scalar(2))),J.add(a[1],J.div(n[1],J.scalar(2)))];return{sizes:n,centers:e}}function yy(r,a){var n=gy(r),e=n.sizes,t=n.centers,o=J.unstack(J.transpose(a,[1,0])),d=J.div(J.mul(J.exp(J.div(o[2],J.scalar(5))),e[0]),J.scalar(2)),l=J.add(J.mul(J.div(o[0],J.scalar(10)),e[0]),t[0]),s=J.div(J.mul(J.exp(J.div(o[3],J.scalar(5))),e[1]),J.scalar(2)),f=J.add(J.mul(J.div(o[1],J.scalar(10)),e[1]),t[1]);return J.transpose(J.stack([J.sub(l,d),J.sub(f,s),J.add(l,d),J.add(f,s)]),[1,0])}function _y(r,a,n){return J.tidy(function(){var e=r.shape[0],t=yy(J.reshape(J.tile(n.extra_dim,[e,1,1]),[-1,4]),J.reshape(r,[-1,4]));t=J.reshape(t,[e,t.shape[0]/e,4]);var o=J.sigmoid(J.slice(a,[0,0,1],[-1,-1,-1])),d=J.slice(o,[0,0,0],[-1,-1,1]);d=J.reshape(d,[e,d.shape[1]]);var l=J.unstack(t),s=J.unstack(d);return{boxes:l,scores:s}})}function Fn(r,a){return J.tidy(function(){var n=r.shape[0],e=J.reshape(Qr(r,a.box_encoding_predictor),[n,-1,1,4]),t=J.reshape(Qr(r,a.class_predictor),[n,-1,3]);return{boxPredictionEncoding:e,classPrediction:t}})}function by(r,a,n){return J.tidy(function(){var e=ht(r,n.conv_0,[1,1]),t=ht(e,n.conv_1,[2,2]),o=ht(t,n.conv_2,[1,1]),d=ht(o,n.conv_3,[2,2]),l=ht(d,n.conv_4,[1,1]),s=ht(l,n.conv_5,[2,2]),f=ht(s,n.conv_6,[1,1]),c=ht(f,n.conv_7,[2,2]),i=Fn(a,n.box_predictor_0),u=Fn(r,n.box_predictor_1),b=Fn(t,n.box_predictor_2),v=Fn(d,n.box_predictor_3),g=Fn(s,n.box_predictor_4),m=Fn(c,n.box_predictor_5),y=J.concat([i.boxPredictionEncoding,u.boxPredictionEncoding,b.boxPredictionEncoding,v.boxPredictionEncoding,g.boxPredictionEncoding,m.boxPredictionEncoding],1),h=J.concat([i.classPrediction,u.classPrediction,b.classPrediction,v.classPrediction,g.classPrediction,m.classPrediction],1);return{boxPredictions:y,classPredictions:h}})}var Hn=(function(){function r(a){var n=a===void 0?{}:a,e=n.minConfidence,t=n.maxResults;if(this._name="SsdMobilenetv1Options",this._minConfidence=e||.5,this._maxResults=t||100,typeof this._minConfidence!="number"||this._minConfidence<=0||this._minConfidence>=1)throw new Error(this._name+" - expected minConfidence to be a number between 0 and 1");if(typeof this._maxResults!="number")throw new Error(this._name+" - expected maxResults to be a number")}return Object.defineProperty(r.prototype,"minConfidence",{get:function(){return this._minConfidence},enumerable:!0,configurable:!0}),Object.defineProperty(r.prototype,"maxResults",{get:function(){return this._maxResults},enumerable:!0,configurable:!0}),r})(),Eu=(function(r){ze(a,r);function a(){return r.call(this,"SsdMobilenetv1")||this}return a.prototype.forwardInput=function(n){var e=this.params;if(!e)throw new Error("SsdMobilenetv1 - load model before inference");return J.tidy(function(){var t=n.toBatchTensor(512,!1).toFloat(),o=J.sub(J.mul(t,J.scalar(.007843137718737125)),J.scalar(1)),d=vy(o,e.mobilenetv1),l=by(d.out,d.conv11,e.prediction_layer),s=l.boxPredictions,f=l.classPredictions;return _y(s,f,e.output_layer)})},a.prototype.forward=function(n){return Ae(this,void 0,void 0,function(){var e;return Re(this,function(t){switch(t.label){case 0:return e=this.forwardInput,[4,Tr(n)];case 1:return[2,e.apply(this,[t.sent()])]}})})},a.prototype.locateFaces=function(n,e){return e===void 0&&(e={}),Ae(this,void 0,void 0,function(){var t,o,d,l,s,f,c,i,u,b,v,g,m,y,h,_,p,x,w,S,T;return Re(this,function(C){switch(C.label){case 0:return t=new Hn(e),o=t.maxResults,d=t.minConfidence,[4,Tr(n)];case 1:for(l=C.sent(),s=this.forwardInput(l),f=s.boxes,c=s.scores,i=f[0],u=c[0],b=1;b<f.length;b++)f[b].dispose(),c[b].dispose();return m=(g=Array).from,[4,u.data()];case 2:return v=m.apply(g,[C.sent()]),y=.5,h=py(i,v,o,y,d),_=l.getReshapedInputDimensions(0),p=l.inputSize,x=p/_.width,w=p/_.height,S=i.arraySync(),T=h.map(function(R){var N=[Math.max(0,S[R][0]),Math.min(1,S[R][2])].map(function(se){return se*w}),W=N[0],j=N[1],ee=[Math.max(0,S[R][1]),Math.min(1,S[R][3])].map(function(se){return se*x}),U=ee[0],oe=ee[1];return new Lr(v[R],new iu(U,W,oe-U,j-W),{height:l.getInputHeight(0),width:l.getInputWidth(0)})}),i.dispose(),u.dispose(),[2,T]}})})},a.prototype.getDefaultModelName=function(){return"ssd_mobilenetv1_model"},a.prototype.extractParamsFromWeigthMap=function(n){return ly(n)},a.prototype.extractParams=function(n){return uy(n)},a})(Lt);function xy(r){var a=new Eu;return a.extractWeights(r),a}function b_(r){return xy(r)}var x_=(function(r){ze(a,r);function a(){return r!==null&&r.apply(this,arguments)||this}return a})(Eu),wy=.4,Ey=[new Ze(.738768,.874946),new Ze(2.42204,2.65704),new Ze(4.30971,7.04493),new Ze(10.246,4.59428),new Ze(12.6868,11.8741)],Ty=[new Ze(1.603231,2.094468),new Ze(6.041143,7.080126),new Ze(2.882459,3.518061),new Ze(4.266906,5.178857),new Ze(9.041765,10.66308)],Sy=[117.001,114.697,97.404],Cy="tiny_yolov2_model",Py="tiny_yolov2_separable_conv_model",Pi=function(r){return typeof r=="number"};function Dy(r){if(!r)throw new Error("invalid config: "+r);if(typeof r.withSeparableConvs!="boolean")throw new Error("config.withSeparableConvs has to be a boolean, have: "+r.withSeparableConvs);if(!Pi(r.iouThreshold)||r.iouThreshold<0||r.iouThreshold>1)throw new Error("config.iouThreshold has to be a number between [0, 1], have: "+r.iouThreshold);if(!Array.isArray(r.classes)||!r.classes.length||!r.classes.every(function(a){return typeof a=="string"}))throw new Error("config.classes has to be an array class names: string[], have: "+JSON.stringify(r.classes));if(!Array.isArray(r.anchors)||!r.anchors.length||!r.anchors.map(function(a){return a||{}}).every(function(a){return Pi(a.x)&&Pi(a.y)}))throw new Error("config.anchors has to be an array of { x: number, y: number }, have: "+JSON.stringify(r.anchors));if(r.meanRgb&&(!Array.isArray(r.meanRgb)||r.meanRgb.length!==3||!r.meanRgb.every(Pi)))throw new Error("config.meanRgb has to be an array of shape [number, number, number], have: "+JSON.stringify(r.meanRgb))}function Tu(r){return J.tidy(function(){var a=J.mul(r,J.scalar(.10000000149011612));return J.add(J.relu(J.sub(r,a)),a)})}function Qt(r,a){return J.tidy(function(){var n=J.pad(r,[[0,0],[1,1],[1,1],[0,0]]);return n=J.conv2d(n,a.conv.filters,[1,1],"valid"),n=J.sub(n,a.bn.sub),n=J.mul(n,a.bn.truediv),n=J.add(n,a.conv.bias),Tu(n)})}function Jt(r,a){return J.tidy(function(){var n=J.pad(r,[[0,0],[1,1],[1,1],[0,0]]);return n=J.separableConv2d(n,a.depthwise_filter,a.pointwise_filter,[1,1],"valid"),n=J.add(n,a.bias),Tu(n)})}function ky(r,a){var n=Xi(r,a);function e(d,l){var s=J.tensor1d(r(d)),f=J.tensor1d(r(d));return a.push({paramPath:l+"/sub"},{paramPath:l+"/truediv"}),{sub:s,truediv:f}}function t(d,l,s){var f=n(d,l,3,s+"/conv"),c=e(l,s+"/bn");return{conv:f,bn:c}}var o=gu(r,a);return{extractConvParams:n,extractConvWithBatchNormParams:t,extractSeparableConvParams:o}}function Ay(r,a,n,e){var t=Gt(r),o=t.extractWeights,d=t.getRemainingWeights,l=[],s=ky(o,l),f=s.extractConvParams,c=s.extractConvWithBatchNormParams,i=s.extractSeparableConvParams,u;if(a.withSeparableConvs){var b=e[0],v=e[1],g=e[2],m=e[3],y=e[4],h=e[5],_=e[6],p=e[7],x=e[8],w=a.isFirstLayerConv2d?f(b,v,3,"conv0"):i(b,v,"conv0"),S=i(v,g,"conv1"),T=i(g,m,"conv2"),C=i(m,y,"conv3"),R=i(y,h,"conv4"),N=i(h,_,"conv5"),W=p?i(_,p,"conv6"):void 0,j=x?i(p,x,"conv7"):void 0,ee=f(x||p||_,5*n,1,"conv8");u={conv0:w,conv1:S,conv2:T,conv3:C,conv4:R,conv5:N,conv6:W,conv7:j,conv8:ee}}else{var b=e[0],v=e[1],g=e[2],m=e[3],y=e[4],h=e[5],_=e[6],p=e[7],x=e[8],w=c(b,v,"conv0"),S=c(v,g,"conv1"),T=c(g,m,"conv2"),C=c(m,y,"conv3"),R=c(y,h,"conv4"),N=c(h,_,"conv5"),W=c(_,p,"conv6"),j=c(p,x,"conv7"),ee=f(x,5*n,1,"conv8");u={conv0:w,conv1:S,conv2:T,conv3:C,conv4:R,conv5:N,conv6:W,conv7:j,conv8:ee}}if(d().length!==0)throw new Error("weights remaing after extract: "+d().length);return{params:u,paramMappings:l}}function Ry(r,a){var n=tn(r,a);function e(l){var s=n(l+"/sub",1),f=n(l+"/truediv",1);return{sub:s,truediv:f}}function t(l){var s=n(l+"/filters",4),f=n(l+"/bias",1);return{filters:s,bias:f}}function o(l){var s=t(l+"/conv"),f=e(l+"/bn");return{conv:s,bn:f}}var d=yu(n);return{extractConvParams:t,extractConvWithBatchNormParams:o,extractSeparableConvParams:d}}function Ny(r,a){var n=[],e=Ry(r,n),t=e.extractConvParams,o=e.extractConvWithBatchNormParams,d=e.extractSeparableConvParams,l;if(a.withSeparableConvs){var s=a.filterSizes&&a.filterSizes.length||9;l={conv0:a.isFirstLayerConv2d?t("conv0"):d("conv0"),conv1:d("conv1"),conv2:d("conv2"),conv3:d("conv3"),conv4:d("conv4"),conv5:d("conv5"),conv6:s>7?d("conv6"):void 0,conv7:s>8?d("conv7"):void 0,conv8:t("conv8")}}else l={conv0:o("conv0"),conv1:o("conv1"),conv2:o("conv2"),conv3:o("conv3"),conv4:o("conv4"),conv5:o("conv5"),conv6:o("conv6"),conv7:o("conv7"),conv8:t("conv8")};return Wt(r,n),{params:l,paramMappings:n}}var ih;(function(r){r[r.XS=224]="XS",r[r.SM=320]="SM",r[r.MD=416]="MD",r[r.LG=608]="LG"})(ih||(ih={}));var Qi=(function(){function r(a){var n=a===void 0?{}:a,e=n.inputSize,t=n.scoreThreshold;if(this._name="TinyYolov2Options",this._inputSize=e||416,this._scoreThreshold=t||.5,typeof this._inputSize!="number"||this._inputSize%32!==0)throw new Error(this._name+" - expected inputSize to be a number divisible by 32");if(typeof this._scoreThreshold!="number"||this._scoreThreshold<=0||this._scoreThreshold>=1)throw new Error(this._name+" - expected scoreThreshold to be a number between 0 and 1")}return Object.defineProperty(r.prototype,"inputSize",{get:function(){return this._inputSize},enumerable:!0,configurable:!0}),Object.defineProperty(r.prototype,"scoreThreshold",{get:function(){return this._scoreThreshold},enumerable:!0,configurable:!0}),r})(),uv=(function(r){ze(a,r);function a(n){var e=r.call(this,"TinyYolov2")||this;return Dy(n),e._config=n,e}return Object.defineProperty(a.prototype,"config",{get:function(){return this._config},enumerable:!0,configurable:!0}),Object.defineProperty(a.prototype,"withClassScores",{get:function(){return this.config.withClassScores||this.config.classes.length>1},enumerable:!0,configurable:!0}),Object.defineProperty(a.prototype,"boxEncodingSize",{get:function(){return 5+(this.withClassScores?this.config.classes.length:0)},enumerable:!0,configurable:!0}),a.prototype.runTinyYolov2=function(n,e){var t=Qt(n,e.conv0);return t=J.maxPool(t,[2,2],[2,2],"same"),t=Qt(t,e.conv1),t=J.maxPool(t,[2,2],[2,2],"same"),t=Qt(t,e.conv2),t=J.maxPool(t,[2,2],[2,2],"same"),t=Qt(t,e.conv3),t=J.maxPool(t,[2,2],[2,2],"same"),t=Qt(t,e.conv4),t=J.maxPool(t,[2,2],[2,2],"same"),t=Qt(t,e.conv5),t=J.maxPool(t,[2,2],[1,1],"same"),t=Qt(t,e.conv6),t=Qt(t,e.conv7),Qr(t,e.conv8,"valid",!1)},a.prototype.runMobilenet=function(n,e){var t=this.config.isFirstLayerConv2d?Tu(Qr(n,e.conv0,"valid",!1)):Jt(n,e.conv0);return t=J.maxPool(t,[2,2],[2,2],"same"),t=Jt(t,e.conv1),t=J.maxPool(t,[2,2],[2,2],"same"),t=Jt(t,e.conv2),t=J.maxPool(t,[2,2],[2,2],"same"),t=Jt(t,e.conv3),t=J.maxPool(t,[2,2],[2,2],"same"),t=Jt(t,e.conv4),t=J.maxPool(t,[2,2],[2,2],"same"),t=Jt(t,e.conv5),t=J.maxPool(t,[2,2],[1,1],"same"),t=e.conv6?Jt(t,e.conv6):t,t=e.conv7?Jt(t,e.conv7):t,Qr(t,e.conv8,"valid",!1)},a.prototype.forwardInput=function(n,e){var t=this,o=this.params;if(!o)throw new Error("TinyYolov2 - load model before inference");return J.tidy(function(){var d=n.toBatchTensor(e,!1).toFloat();return d=t.config.meanRgb?Ca(d,t.config.meanRgb):d,d=d.div(J.scalar(256)),t.config.withSeparableConvs?t.runMobilenet(d,o):t.runTinyYolov2(d,o)})},a.prototype.forward=function(n,e){return Ae(this,void 0,void 0,function(){var t;return Re(this,function(o){switch(o.label){case 0:return t=this.forwardInput,[4,Tr(n)];case 1:return[4,t.apply(this,[o.sent(),e])];case 2:return[2,o.sent()]}})})},a.prototype.detect=function(n,e){return e===void 0&&(e={}),Ae(this,void 0,void 0,function(){var t,o,d,l,s,f,c,i,u,b,v,g,m,y,h=this;return Re(this,function(_){switch(_.label){case 0:return t=new Qi(e),o=t.inputSize,d=t.scoreThreshold,[4,Tr(n)];case 1:return l=_.sent(),[4,this.forwardInput(l,o)];case 2:return s=_.sent(),f=J.tidy(function(){return J.unstack(s)[0].expandDims()}),c={width:l.getInputWidth(0),height:l.getInputHeight(0)},[4,this.extractBoxes(f,l.getReshapedInputDimensions(0),d)];case 3:return i=_.sent(),s.dispose(),f.dispose(),u=i.map(function(p){return p.box}),b=i.map(function(p){return p.score}),v=i.map(function(p){return p.classScore}),g=i.map(function(p){return h.config.classes[p.label]}),m=ma(u.map(function(p){return p.rescale(o)}),b,this.config.iouThreshold,!0),y=m.map(function(p){return new Nh(b[p],v[p],g[p],u[p],c)}),[2,y]}})})},a.prototype.getDefaultModelName=function(){return""},a.prototype.extractParamsFromWeigthMap=function(n){return Ny(n,this.config)},a.prototype.extractParams=function(n){var e=this.config.filterSizes||a.DEFAULT_FILTER_SIZES,t=e?e.length:void 0;if(t!==7&&t!==8&&t!==9)throw new Error("TinyYolov2 - expected 7 | 8 | 9 convolutional filters, but found "+t+" filterSizes in config");return Ay(n,this.config,this.boxEncodingSize,e)},a.prototype.extractBoxes=function(n,e,t){return Ae(this,void 0,void 0,function(){var o,d,l,s,f,c,i,u,b,v,g,m,y,h,_,p,x,w,S,T,C,R,N,W,j,ee,U,oe,se,ne=this;return Re(this,function(V){switch(V.label){case 0:return o=e.width,d=e.height,l=Math.max(o,d),s=l/o,f=l/d,c=n.shape[1],i=this.config.anchors.length,u=J.tidy(function(){var E=n.reshape([c,c,i,ne.boxEncodingSize]),A=E.slice([0,0,0,0],[c,c,i,4]),D=E.slice([0,0,0,4],[c,c,i,1]),k=ne.withClassScores?J.softmax(E.slice([0,0,0,5],[c,c,i,ne.config.classes.length]),3):J.scalar(0);return[A,D,k]}),b=u[0],v=u[1],g=u[2],m=[],[4,v.array()];case 1:return y=V.sent(),[4,b.array()];case 2:h=V.sent(),_=0,V.label=3;case 3:if(!(_<c))return[3,12];p=0,V.label=4;case 4:if(!(p<c))return[3,11];x=0,V.label=5;case 5:return x<i?(w=As(y[_][p][x][0]),!t||w>t?(S=(p+As(h[_][p][x][0]))/c*s,T=(_+As(h[_][p][x][1]))/c*f,C=Math.exp(h[_][p][x][2])*this.config.anchors[x].x/c*s,R=Math.exp(h[_][p][x][3])*this.config.anchors[x].y/c*f,N=S-C/2,W=T-R/2,j={row:_,col:p,anchor:x},this.withClassScores?[4,this.extractPredictedClass(g,j)]:[3,7]):[3,9]):[3,10];case 6:return se=V.sent(),[3,8];case 7:se={classScore:1,label:0},V.label=8;case 8:ee=se,U=ee.classScore,oe=ee.label,m.push(Dr({box:new ji(N,W,N+C,W+R),score:w,classScore:w*U,label:oe},j)),V.label=9;case 9:return x++,[3,5];case 10:return p++,[3,4];case 11:return _++,[3,3];case 12:return b.dispose(),v.dispose(),g.dispose(),[2,m]}})})},a.prototype.extractPredictedClass=function(n,e){return Ae(this,void 0,void 0,function(){var t,o,d,l;return Re(this,function(s){switch(s.label){case 0:return t=e.row,o=e.col,d=e.anchor,[4,n.array()];case 1:return l=s.sent(),[2,Array(this.config.classes.length).fill(0).map(function(f,c){return l[t][o][d][c]}).map(function(f,c){return{classScore:f,label:c}}).reduce(function(f,c){return f.classScore>c.classScore?f:c})]}})})},a.DEFAULT_FILTER_SIZES=[3,16,32,64,128,256,512,1024,1024],a})(Lt),cv=(function(r){ze(a,r);function a(n){n===void 0&&(n=!0);var e=this,t=Object.assign({},{withSeparableConvs:n,iouThreshold:wy,classes:["face"]},n?{anchors:Ty,meanRgb:Sy}:{anchors:Ey,withClassScores:!0});return e=r.call(this,t)||this,e}return Object.defineProperty(a.prototype,"withSeparableConvs",{get:function(){return this.config.withSeparableConvs},enumerable:!0,configurable:!0}),Object.defineProperty(a.prototype,"anchors",{get:function(){return this.config.anchors},enumerable:!0,configurable:!0}),a.prototype.locateFaces=function(n,e){return Ae(this,void 0,void 0,function(){var t;return Re(this,function(o){switch(o.label){case 0:return[4,this.detect(n,e)];case 1:return t=o.sent(),[2,t.map(function(d){return new Lr(d.score,d.relativeBox,{width:d.imageWidth,height:d.imageHeight})})]}})})},a.prototype.getDefaultModelName=function(){return this.withSeparableConvs?Py:Cy},a.prototype.extractParamsFromWeigthMap=function(n){return r.prototype.extractParamsFromWeigthMap.call(this,n)},a})(uv);function w_(r,a){a===void 0&&(a=!0);var n=new cv(a);return n.extractWeights(r),n}var Oy=(function(r){ze(a,r);function a(){var n=r!==null&&r.apply(this,arguments)||this;return n._name="TinyFaceDetectorOptions",n}return a})(Qi),Pa=(function(){function r(){}return r.prototype.then=function(a){return Ae(this,void 0,void 0,function(){var n;return Re(this,function(e){switch(e.label){case 0:return n=a,[4,this.run()];case 1:return[2,n.apply(void 0,[e.sent()])]}})})},r.prototype.run=function(){return Ae(this,void 0,void 0,function(){return Re(this,function(a){throw new Error("ComposableTask - run is not implemented")})})},r})();function Ji(r,a,n,e,t){return t===void 0&&(t=function(o){var d=o.alignedRect;return d}),Ae(this,void 0,void 0,function(){var o,d,l,s,f;return Re(this,function(c){switch(c.label){case 0:return o=r.map(function(i){return bu(i)?t(i):i.detection}),l=e,l?[3,5]:a instanceof J.Tensor?[4,vu(a,o)]:[3,2];case 1:return s=c.sent(),[3,4];case 2:return[4,hu(a,o)];case 3:s=c.sent(),c.label=4;case 4:l=s,c.label=5;case 5:return d=l,[4,n(d)];case 6:return f=c.sent(),d.forEach(function(i){return i instanceof J.Tensor&&i.dispose()}),[2,f]}})})}function Su(r,a,n,e,t){return Ae(this,void 0,void 0,function(){var o=this;return Re(this,function(d){return[2,Ji([r],a,function(l){return Ae(o,void 0,void 0,function(){return Re(this,function(s){return[2,n(l[0])]})})},e,t)]})})}function Fy(r){return J.tidy(function(){return J.stack(J.unstack(r,3).reverse(),3)})}var Di=2,Bi=12;function My(r,a){var n=Xi(r,a),e=mu(r,a);function t(f,c){var i=J.tensor1d(r(f));return a.push({paramPath:c}),i}function o(f,c,i){i===void 0&&(i=!1);var u=n(f[0],f[1],3,c+"/conv1"),b=t(f[1],c+"/prelu1_alpha"),v=n(f[1],f[2],3,c+"/conv2"),g=t(f[2],c+"/prelu2_alpha"),m=n(f[2],f[3],i?2:3,c+"/conv3"),y=t(f[3],c+"/prelu3_alpha");return{conv1:u,prelu1_alpha:b,conv2:v,prelu2_alpha:g,conv3:m,prelu3_alpha:y}}function d(){var f=o([3,10,16,32],"pnet"),c=n(32,2,1,"pnet/conv4_1"),i=n(32,4,1,"pnet/conv4_2");return Dr(Dr({},f),{conv4_1:c,conv4_2:i})}function l(){var f=o([3,28,48,64],"rnet",!0),c=e(576,128,"rnet/fc1"),i=t(128,"rnet/prelu4_alpha"),u=e(128,2,"rnet/fc2_1"),b=e(128,4,"rnet/fc2_2");return Dr(Dr({},f),{fc1:c,prelu4_alpha:i,fc2_1:u,fc2_2:b})}function s(){var f=o([3,32,64,64],"onet"),c=n(64,128,2,"onet/conv4"),i=t(128,"onet/prelu4_alpha"),u=e(1152,256,"onet/fc1"),b=t(256,"onet/prelu5_alpha"),v=e(256,2,"onet/fc2_1"),g=e(256,4,"onet/fc2_2"),m=e(256,10,"onet/fc2_3");return Dr(Dr({},f),{conv4:c,prelu4_alpha:i,fc1:u,prelu5_alpha:b,fc2_1:v,fc2_2:g,fc2_3:m})}return{extractPNetParams:d,extractRNetParams:l,extractONetParams:s}}function Iy(r){var a=Gt(r),n=a.extractWeights,e=a.getRemainingWeights,t=[],o=My(n,t),d=o.extractPNetParams,l=o.extractRNetParams,s=o.extractONetParams,f=d(),c=l(),i=s();if(e().length!==0)throw new Error("weights remaing after extract: "+e().length);return{params:{pnet:f,rnet:c,onet:i},paramMappings:t}}function By(r,a){var n=tn(r,a);function e(c){var i=n(c+"/weights",4,c+"/filters"),u=n(c+"/bias",1);return{filters:i,bias:u}}function t(c){var i=n(c+"/weights",2),u=n(c+"/bias",1);return{weights:i,bias:u}}function o(c){return n(c,1)}function d(c){var i=e(c+"/conv1"),u=o(c+"/prelu1_alpha"),b=e(c+"/conv2"),v=o(c+"/prelu2_alpha"),g=e(c+"/conv3"),m=o(c+"/prelu3_alpha");return{conv1:i,prelu1_alpha:u,conv2:b,prelu2_alpha:v,conv3:g,prelu3_alpha:m}}function l(){var c=d("pnet"),i=e("pnet/conv4_1"),u=e("pnet/conv4_2");return Dr(Dr({},c),{conv4_1:i,conv4_2:u})}function s(){var c=d("rnet"),i=t("rnet/fc1"),u=o("rnet/prelu4_alpha"),b=t("rnet/fc2_1"),v=t("rnet/fc2_2");return Dr(Dr({},c),{fc1:i,prelu4_alpha:u,fc2_1:b,fc2_2:v})}function f(){var c=d("onet"),i=e("onet/conv4"),u=o("onet/prelu4_alpha"),b=t("onet/fc1"),v=o("onet/prelu5_alpha"),g=t("onet/fc2_1"),m=t("onet/fc2_2"),y=t("onet/fc2_3");return Dr(Dr({},c),{conv4:i,prelu4_alpha:u,fc1:b,prelu5_alpha:v,fc2_1:g,fc2_2:m,fc2_3:y})}return{extractPNetParams:l,extractRNetParams:s,extractONetParams:f}}function Ly(r){var a=[],n=By(r,a),e=n.extractPNetParams,t=n.extractRNetParams,o=n.extractONetParams,d=e(),l=t(),s=o();return Wt(r,a),{params:{pnet:d,rnet:l,onet:s},paramMappings:a}}function Us(r,a){var n=a[0],e=a[1];return{height:Math.floor(n*r),width:Math.floor(e*r)}}function Wy(r,a,n){for(var e=n[0],t=n[1],o=Bi/r,d=[],l=Math.min(e,t)*o,s=0;l>=12;)d.push(o*Math.pow(a,s)),l=l*a,s+=1;return d}var Cu=(function(r){ze(a,r);function a(n,e,t,o){return r.call(this,{left:n,top:e,right:t,bottom:o},!0)||this}return a})(pt);function lv(r){return J.tidy(function(){return J.mul(J.sub(r,J.scalar(127.5)),J.scalar(.0078125))})}function Mn(r,a){return J.tidy(function(){return J.add(J.relu(r),J.mul(a,J.neg(J.relu(J.neg(r)))))})}function Pu(r,a,n){return n===void 0&&(n=!1),J.tidy(function(){var e=Qr(r,a.conv1,"valid");return e=Mn(e,a.prelu1_alpha),e=J.maxPool(e,n?[2,2]:[3,3],[2,2],"same"),e=Qr(e,a.conv2,"valid"),e=Mn(e,a.prelu2_alpha),e=n?e:J.maxPool(e,[3,3],[2,2],"valid"),e=Qr(e,a.conv3,"valid"),e=Mn(e,a.prelu3_alpha),e})}function Gy(r,a){return J.tidy(function(){var n=Pu(r,a,!0),e=Qr(n,a.conv4_1,"valid"),t=J.expandDims(J.max(e,3),3),o=J.softmax(J.sub(e,t),3),d=Qr(n,a.conv4_2,"valid");return{prob:o,regions:d}})}function qy(r,a){return J.tidy(function(){var n=Us(a,r.shape.slice(1)),e=n.height,t=n.width,o=J.image.resizeBilinear(r,[e,t]),d=lv(o);return J.transpose(d,[0,2,1,3])})}function zy(r,a,n,e){for(var t=[],o=r.arraySync(),d=0;d<r.shape[0];d++)for(var l=0;l<r.shape[1];l++)o[d][l]>=e&&t.push(new Ze(l,d));var s=t.map(function(f){var c=new ji(Math.round((f.y*Di+1)/n),Math.round((f.x*Di+1)/n),Math.round((f.y*Di+Bi)/n),Math.round((f.x*Di+Bi)/n)),i=o[f.y][f.x],u=a.arraySync(),b=new Cu(u[f.y][f.x][0],u[f.y][f.x][1],u[f.y][f.x][2],u[f.y][f.x][3]);return{cell:c,score:i,region:b}});return s}function Uy(r,a,n,e,t){t.stage1=[];var o=a.map(function(u){return J.tidy(function(){var b={scale:u},v=qy(r,u),g=Date.now(),m=Gy(v,e),y=m.prob,h=m.regions;b.pnet=Date.now()-g;var _=J.unstack(J.unstack(y,3)[1])[0],p=J.unstack(h)[0];return{scoresTensor:_,regionsTensor:p,scale:u,statsForScale:b}})}),d=o.map(function(u){var b=u.scoresTensor,v=u.regionsTensor,g=u.scale,m=u.statsForScale,y=zy(b,v,g,n);if(b.dispose(),v.dispose(),!y.length)return t.stage1.push(m),[];var h=Date.now(),_=ma(y.map(function(p){return p.cell}),y.map(function(p){return p.score}),.5);return m.nms=Date.now()-h,m.numBoxes=_.length,t.stage1.push(m),_.map(function(p){return y[p]})}),l=d.reduce(function(u,b){return u.concat(b)},[]),s=[],f=[];if(l.length>0){var c=Date.now(),i=ma(l.map(function(u){return u.cell}),l.map(function(u){return u.score}),.7);t.stage1_nms=Date.now()-c,f=i.map(function(u){return l[u].score}),s=i.map(function(u){return l[u]}).map(function(u){var b=u.cell,v=u.region;return new ji(b.left+v.left*b.width,b.top+v.top*b.height,b.right+v.right*b.width,b.bottom+v.bottom*b.height).toSquare().round()})}return{boxes:s,scores:f}}function fv(r,a,n){var e=n.width,t=n.height;return Ae(this,void 0,void 0,function(){var o,d,l,s=this;return Re(this,function(f){switch(f.label){case 0:return o=mt(r),[4,Promise.all(a.map(function(c){return Ae(s,void 0,void 0,function(){var i,u,b,v,g,m,y,h;return Re(this,function(_){return i=c.padAtBorders(r.height,r.width),u=i.y,b=i.ey,v=i.x,g=i.ex,m=v-1,y=u-1,h=o.getImageData(m,y,g-m,b-y),[2,Cr.isNodejs()?du(h):createImageBitmap(h)]})})}))];case 1:return d=f.sent(),l=[],d.forEach(function(c){var i=Ki({width:e,height:t}),u=mt(i);u.drawImage(c,0,0,e,t);for(var b=u.getImageData(0,0,e,t).data,v=[],g=0;g<b.length;g+=4)v.push(b[g+2]),v.push(b[g+1]),v.push(b[g]);l.push(v)}),[2,l.map(function(c){var i=J.tidy(function(){var u=J.transpose(J.tensor4d(c,[1,e,t,3]),[0,2,1,3]).toFloat();return lv(u)});return i})]}})})}function Vy(r,a){return J.tidy(function(){var n=Pu(r,a),e=J.reshape(n,[n.shape[0],a.fc1.weights.shape[0]]),t=vt(e,a.fc1),o=Mn(t,a.prelu4_alpha),d=vt(o,a.fc2_1),l=J.expandDims(J.max(d,1),1),s=J.softmax(J.sub(d,l),1),f=vt(o,a.fc2_2),c=J.unstack(s,1)[1];return{scores:c,regions:f}})}function Hy(r,a,n,e,t){return Ae(this,void 0,void 0,function(){var o,d,l,s,f,c,i,u,b,v,g,m,y,h;return Re(this,function(_){switch(_.label){case 0:return o=Date.now(),[4,fv(r,a,{width:24,height:24})];case 1:return d=_.sent(),t.stage2_extractImagePatches=Date.now()-o,o=Date.now(),l=d.map(function(p){var x=Vy(p,e);return p.dispose(),x}),t.stage2_rnet=Date.now()-o,s=l.length>1?J.concat(l.map(function(p){return p.scores})):l[0].scores,i=(c=Array).from,[4,s.data()];case 2:return f=i.apply(c,[_.sent()]),s.dispose(),u=f.map(function(p,x){return{score:p,idx:x}}).filter(function(p){return p.score>n}).map(function(p){var x=p.idx;return x}),b=u.map(function(p){return a[p]}),v=u.map(function(p){return f[p]}),g=[],m=[],b.length>0&&(o=Date.now(),y=ma(b,v,.7),t.stage2_nms=Date.now()-o,h=y.map(function(p){var x=l[u[p]].regions.arraySync();return new Cu(x[0][0],x[0][1],x[0][2],x[0][3])}),m=y.map(function(p){return v[p]}),g=y.map(function(p,x){return b[p].calibrate(h[x])})),l.forEach(function(p){p.regions.dispose(),p.scores.dispose()}),[2,{boxes:g,scores:m}]}})})}function $y(r,a){return J.tidy(function(){var n=Pu(r,a);n=J.maxPool(n,[2,2],[2,2],"same"),n=Qr(n,a.conv4,"valid"),n=Mn(n,a.prelu4_alpha);var e=J.reshape(n,[n.shape[0],a.fc1.weights.shape[0]]),t=vt(e,a.fc1),o=Mn(t,a.prelu5_alpha),d=vt(o,a.fc2_1),l=J.expandDims(J.max(d,1),1),s=J.softmax(J.sub(d,l),1),f=vt(o,a.fc2_2),c=vt(o,a.fc2_3),i=J.unstack(s,1)[1];return{scores:i,regions:f,points:c}})}function jy(r,a,n,e,t){return Ae(this,void 0,void 0,function(){var o,d,l,s,f,c,i,u,b,v,g,m,y,h,_;return Re(this,function(p){switch(p.label){case 0:return o=Date.now(),[4,fv(r,a,{width:48,height:48})];case 1:return d=p.sent(),t.stage3_extractImagePatches=Date.now()-o,o=Date.now(),l=d.map(function(x){var w=$y(x,e);return x.dispose(),w}),t.stage3_onet=Date.now()-o,s=l.length>1?J.concat(l.map(function(x){return x.scores})):l[0].scores,i=(c=Array).from,[4,s.data()];case 2:return f=i.apply(c,[p.sent()]),s.dispose(),u=f.map(function(x,w){return{score:x,idx:w}}).filter(function(x){return x.score>n}).map(function(x){var w=x.idx;return w}),b=u.map(function(x){var w=l[x].regions.arraySync();return new Cu(w[0][0],w[0][1],w[0][2],w[0][3])}),v=u.map(function(x,w){return a[x].calibrate(b[w])}),g=u.map(function(x){return f[x]}),m=[],y=[],h=[],v.length>0&&(o=Date.now(),_=ma(v,g,.7,!1),t.stage3_nms=Date.now()-o,m=_.map(function(x){return v[x]}),y=_.map(function(x){return g[x]}),h=_.map(function(x,w){return Array(5).fill(0).map(function(S,T){var C=l[x].points.arraySync();return new Ze(C[0][T]*(m[w].width+1)+m[w].left,C[0][T+5]*(m[w].height+1)+m[w].top)})})),l.forEach(function(x){x.regions.dispose(),x.scores.dispose(),x.points.dispose()}),[2,{boxes:m,scores:y,points:h}]}})})}var dv=(function(r){ze(a,r);function a(){return r.call(this,"Mtcnn")||this}return a.prototype.load=function(n){return Ae(this,void 0,void 0,function(){return Re(this,function(e){return console.warn("mtcnn is deprecated and will be removed soon"),[2,r.prototype.load.call(this,n)]})})},a.prototype.loadFromDisk=function(n){return Ae(this,void 0,void 0,function(){return Re(this,function(e){return console.warn("mtcnn is deprecated and will be removed soon"),[2,r.prototype.loadFromDisk.call(this,n)]})})},a.prototype.forwardInput=function(n,e){return e===void 0&&(e={}),Ae(this,void 0,void 0,function(){var t,o,d,l,s,f,c,i,u,b,v,g,m,y,h,_,p,x,w,S,T;return Re(this,function(C){switch(C.label){case 0:if(t=this.params,!t)throw new Error("Mtcnn - load model before inference");if(o=n.canvases[0],!o)throw new Error("Mtcnn - inputCanvas is not defined, note that passing tensors into Mtcnn.forwardInput is not supported yet.");return d={},l=Date.now(),s=J.tidy(function(){return Fy(J.expandDims(J.browser.fromPixels(o)).toFloat())}),f=function(R){return s.dispose(),d.total=Date.now()-l,R},c=s.shape.slice(1),i=c[0],u=c[1],b=new wu(e),v=b.minFaceSize,g=b.scaleFactor,m=b.maxNumScales,y=b.scoreThresholds,h=b.scaleSteps,_=(h||Wy(v,g,[i,u])).filter(function(R){var N=Us(R,[i,u]);return Math.min(N.width,N.height)>Bi}).slice(0,m),d.scales=_,d.pyramid=_.map(function(R){return Us(R,[i,u])}),p=Date.now(),[4,Uy(s,_,y[0],t.pnet,d)];case 1:return x=C.sent(),d.total_stage1=Date.now()-p,x.boxes.length?(d.stage2_numInputBoxes=x.boxes.length,p=Date.now(),[4,Hy(o,x.boxes,y[1],t.rnet,d)]):[2,f({results:[],stats:d})];case 2:return w=C.sent(),d.total_stage2=Date.now()-p,w.boxes.length?(d.stage3_numInputBoxes=w.boxes.length,p=Date.now(),[4,jy(o,w.boxes,y[2],t.onet,d)]):[2,f({results:[],stats:d})];case 3:return S=C.sent(),d.total_stage3=Date.now()-p,T=S.boxes.map(function(R,N){return Yi(ya({},new Lr(S.scores[N],new iu(R.left/u,R.top/i,R.width/u,R.height/i),{height:i,width:u})),new Tg(S.points[N].map(function(W){return W.sub(new Ze(R.left,R.top)).div(new Ze(R.width,R.height))}),{width:R.width,height:R.height}))}),[2,f({results:T,stats:d})]}})})},a.prototype.forward=function(n,e){return e===void 0&&(e={}),Ae(this,void 0,void 0,function(){var t;return Re(this,function(o){switch(o.label){case 0:return t=this.forwardInput,[4,Tr(n)];case 1:return[4,t.apply(this,[o.sent(),e])];case 2:return[2,o.sent().results]}})})},a.prototype.forwardWithStats=function(n,e){return e===void 0&&(e={}),Ae(this,void 0,void 0,function(){var t;return Re(this,function(o){switch(o.label){case 0:return t=this.forwardInput,[4,Tr(n)];case 1:return[2,t.apply(this,[o.sent(),e])]}})})},a.prototype.getDefaultModelName=function(){return"mtcnn_model"},a.prototype.extractParamsFromWeigthMap=function(n){return Ly(n)},a.prototype.extractParams=function(n){return Iy(n)},a})(Lt),Ky=.4,Xy=[new Ze(1.603231,2.094468),new Ze(6.041143,7.080126),new Ze(2.882459,3.518061),new Ze(4.266906,5.178857),new Ze(9.041765,10.66308)],Yy=[117.001,114.697,97.404],hv=(function(r){ze(a,r);function a(){var n=this,e={withSeparableConvs:!0,iouThreshold:Ky,classes:["face"],anchors:Xy,meanRgb:Yy,isFirstLayerConv2d:!0,filterSizes:[3,16,32,64,128,256,512]};return n=r.call(this,e)||this,n}return Object.defineProperty(a.prototype,"anchors",{get:function(){return this.config.anchors},enumerable:!0,configurable:!0}),a.prototype.locateFaces=function(n,e){return Ae(this,void 0,void 0,function(){var t;return Re(this,function(o){switch(o.label){case 0:return[4,this.detect(n,e)];case 1:return t=o.sent(),[2,t.map(function(d){return new Lr(d.score,d.relativeBox,{width:d.imageWidth,height:d.imageHeight})})]}})})},a.prototype.getDefaultModelName=function(){return"tiny_face_detector_model"},a.prototype.extractParamsFromWeigthMap=function(n){return r.prototype.extractParamsFromWeigthMap.call(this,n)},a})(uv),nr={ssdMobilenetv1:new Eu,tinyFaceDetector:new hv,tinyYolov2:new cv,mtcnn:new dv,faceLandmark68Net:new rv,faceLandmark68TinyNet:new ey,faceRecognitionNet:new av,faceExpressionNet:new Lg,ageGenderNet:new Yg},Qy=function(r,a){return nr.ssdMobilenetv1.locateFaces(r,a)},E_=function(r,a){return nr.tinyFaceDetector.locateFaces(r,a)},T_=function(r,a){return nr.tinyYolov2.locateFaces(r,a)},S_=function(r,a){return nr.mtcnn.forward(r,a)},Jy=function(r){return nr.faceLandmark68Net.detectLandmarks(r)},C_=function(r){return nr.faceLandmark68TinyNet.detectLandmarks(r)},P_=function(r){return nr.faceRecognitionNet.computeFaceDescriptor(r)},D_=function(r){return nr.faceExpressionNet.predictExpressions(r)},k_=function(r){return nr.ageGenderNet.predictAgeAndGender(r)},Zy=function(r){return nr.ssdMobilenetv1.load(r)},A_=function(r){return nr.tinyFaceDetector.load(r)},R_=function(r){return nr.mtcnn.load(r)},N_=function(r){return nr.tinyYolov2.load(r)},O_=function(r){return nr.faceLandmark68Net.load(r)},F_=function(r){return nr.faceLandmark68TinyNet.load(r)},M_=function(r){return nr.faceRecognitionNet.load(r)},I_=function(r){return nr.faceExpressionNet.load(r)},B_=function(r){return nr.ageGenderNet.load(r)},L_=Zy,W_=Qy,G_=Jy,vv=(function(r){ze(a,r);function a(n,e,t){var o=r.call(this)||this;return o.parentTask=n,o.input=e,o.extractedFaces=t,o}return a})(Pa),Du=(function(r){ze(a,r);function a(){return r!==null&&r.apply(this,arguments)||this}return a.prototype.run=function(){return Ae(this,void 0,void 0,function(){var n,e,t=this;return Re(this,function(o){switch(o.label){case 0:return[4,this.parentTask];case 1:return n=o.sent(),[4,Ji(n,this.input,function(d){return Ae(t,void 0,void 0,function(){return Re(this,function(l){switch(l.label){case 0:return[4,Promise.all(d.map(function(s){return nr.faceExpressionNet.predictExpressions(s)}))];case 1:return[2,l.sent()]}})})},this.extractedFaces)];case 2:return e=o.sent(),[2,n.map(function(d,l){return Yh(d,e[l])})]}})})},a.prototype.withAgeAndGender=function(){return new Nu(this,this.input)},a})(vv),ku=(function(r){ze(a,r);function a(){return r!==null&&r.apply(this,arguments)||this}return a.prototype.run=function(){return Ae(this,void 0,void 0,function(){var n,e;return Re(this,function(t){switch(t.label){case 0:return[4,this.parentTask];case 1:return n=t.sent(),n?[4,Su(n,this.input,function(o){return nr.faceExpressionNet.predictExpressions(o)},this.extractedFaces)]:[2];case 2:return e=t.sent(),[2,Yh(n,e)]}})})},a.prototype.withAgeAndGender=function(){return new Ou(this,this.input)},a})(vv),Au=(function(r){ze(a,r);function a(){return r!==null&&r.apply(this,arguments)||this}return a.prototype.withAgeAndGender=function(){return new Fu(this,this.input)},a.prototype.withFaceDescriptors=function(){return new Iu(this,this.input)},a})(Du),Ru=(function(r){ze(a,r);function a(){return r!==null&&r.apply(this,arguments)||this}return a.prototype.withAgeAndGender=function(){return new Mu(this,this.input)},a.prototype.withFaceDescriptor=function(){return new Bu(this,this.input)},a})(ku),pv=(function(r){ze(a,r);function a(n,e,t){var o=r.call(this)||this;return o.parentTask=n,o.input=e,o.extractedFaces=t,o}return a})(Pa),Nu=(function(r){ze(a,r);function a(){return r!==null&&r.apply(this,arguments)||this}return a.prototype.run=function(){return Ae(this,void 0,void 0,function(){var n,e,t=this;return Re(this,function(o){switch(o.label){case 0:return[4,this.parentTask];case 1:return n=o.sent(),[4,Ji(n,this.input,function(d){return Ae(t,void 0,void 0,function(){return Re(this,function(l){switch(l.label){case 0:return[4,Promise.all(d.map(function(s){return nr.ageGenderNet.predictAgeAndGender(s)}))];case 1:return[2,l.sent()]}})})},this.extractedFaces)];case 2:return e=o.sent(),[2,n.map(function(d,l){var s=e[l],f=s.age,c=s.gender,i=s.genderProbability;return iv(sv(d,c,i),f)})]}})})},a.prototype.withFaceExpressions=function(){return new Du(this,this.input)},a})(pv),Ou=(function(r){ze(a,r);function a(){return r!==null&&r.apply(this,arguments)||this}return a.prototype.run=function(){return Ae(this,void 0,void 0,function(){var n,e,t,o,d;return Re(this,function(l){switch(l.label){case 0:return[4,this.parentTask];case 1:return n=l.sent(),n?[4,Su(n,this.input,function(s){return nr.ageGenderNet.predictAgeAndGender(s)},this.extractedFaces)]:[2];case 2:return e=l.sent(),t=e.age,o=e.gender,d=e.genderProbability,[2,iv(sv(n,o,d),t)]}})})},a.prototype.withFaceExpressions=function(){return new ku(this,this.input)},a})(pv),Fu=(function(r){ze(a,r);function a(){return r!==null&&r.apply(this,arguments)||this}return a.prototype.withFaceExpressions=function(){return new Au(this,this.input)},a.prototype.withFaceDescriptors=function(){return new Iu(this,this.input)},a})(Nu),Mu=(function(r){ze(a,r);function a(){return r!==null&&r.apply(this,arguments)||this}return a.prototype.withFaceExpressions=function(){return new Ru(this,this.input)},a.prototype.withFaceDescriptor=function(){return new Bu(this,this.input)},a})(Ou),mv=(function(r){ze(a,r);function a(n,e){var t=r.call(this)||this;return t.parentTask=n,t.input=e,t}return a})(Pa),Iu=(function(r){ze(a,r);function a(){return r!==null&&r.apply(this,arguments)||this}return a.prototype.run=function(){return Ae(this,void 0,void 0,function(){var n,e;return Re(this,function(t){switch(t.label){case 0:return[4,this.parentTask];case 1:return n=t.sent(),[4,Ji(n,this.input,function(o){return Promise.all(o.map(function(d){return nr.faceRecognitionNet.computeFaceDescriptor(d)}))},null,function(o){return o.landmarks.align(null,{useDlibAlignment:!0})})];case 2:return e=t.sent(),[2,e.map(function(o,d){return ov(n[d],o)})]}})})},a.prototype.withFaceExpressions=function(){return new Au(this,this.input)},a.prototype.withAgeAndGender=function(){return new Fu(this,this.input)},a})(mv),Bu=(function(r){ze(a,r);function a(){return r!==null&&r.apply(this,arguments)||this}return a.prototype.run=function(){return Ae(this,void 0,void 0,function(){var n,e;return Re(this,function(t){switch(t.label){case 0:return[4,this.parentTask];case 1:return n=t.sent(),n?[4,Su(n,this.input,function(o){return nr.faceRecognitionNet.computeFaceDescriptor(o)},null,function(o){return o.landmarks.align(null,{useDlibAlignment:!0})})]:[2];case 2:return e=t.sent(),[2,ov(n,e)]}})})},a.prototype.withFaceExpressions=function(){return new Ru(this,this.input)},a.prototype.withAgeAndGender=function(){return new Mu(this,this.input)},a})(mv),gv=(function(r){ze(a,r);function a(n,e,t){var o=r.call(this)||this;return o.parentTask=n,o.input=e,o.useTinyLandmarkNet=t,o}return Object.defineProperty(a.prototype,"landmarkNet",{get:function(){return this.useTinyLandmarkNet?nr.faceLandmark68TinyNet:nr.faceLandmark68Net},enumerable:!0,configurable:!0}),a})(Pa),e_=(function(r){ze(a,r);function a(){return r!==null&&r.apply(this,arguments)||this}return a.prototype.run=function(){return Ae(this,void 0,void 0,function(){var n,e,t,o,d,l=this;return Re(this,function(s){switch(s.label){case 0:return[4,this.parentTask];case 1:return n=s.sent(),e=n.map(function(f){return f.detection}),this.input instanceof J.Tensor?[4,vu(this.input,e)]:[3,3];case 2:return o=s.sent(),[3,5];case 3:return[4,hu(this.input,e)];case 4:o=s.sent(),s.label=5;case 5:return t=o,[4,Promise.all(t.map(function(f){return l.landmarkNet.detectLandmarks(f)}))];case 6:return d=s.sent(),t.forEach(function(f){return f instanceof J.Tensor&&f.dispose()}),[2,n.map(function(f,c){return Yi(f,d[c])})]}})})},a.prototype.withFaceExpressions=function(){return new Au(this,this.input)},a.prototype.withAgeAndGender=function(){return new Fu(this,this.input)},a.prototype.withFaceDescriptors=function(){return new Iu(this,this.input)},a})(gv),r_=(function(r){ze(a,r);function a(){return r!==null&&r.apply(this,arguments)||this}return a.prototype.run=function(){return Ae(this,void 0,void 0,function(){var n,e,t,o,d;return Re(this,function(l){switch(l.label){case 0:return[4,this.parentTask];case 1:return n=l.sent(),n?(e=n.detection,this.input instanceof J.Tensor?[4,vu(this.input,[e])]:[3,3]):[2];case 2:return o=l.sent(),[3,5];case 3:return[4,hu(this.input,[e])];case 4:o=l.sent(),l.label=5;case 5:return t=o,[4,this.landmarkNet.detectLandmarks(t[0])];case 6:return d=l.sent(),t.forEach(function(s){return s instanceof J.Tensor&&s.dispose()}),[2,Yi(n,d)]}})})},a.prototype.withFaceExpressions=function(){return new Ru(this,this.input)},a.prototype.withAgeAndGender=function(){return new Mu(this,this.input)},a.prototype.withFaceDescriptor=function(){return new Bu(this,this.input)},a})(gv),yv=(function(r){ze(a,r);function a(n,e){e===void 0&&(e=new Hn);var t=r.call(this)||this;return t.input=n,t.options=e,t}return a})(Pa),_v=(function(r){ze(a,r);function a(){return r!==null&&r.apply(this,arguments)||this}return a.prototype.run=function(){return Ae(this,void 0,void 0,function(){var n,e,t,o;return Re(this,function(d){switch(d.label){case 0:return n=this,e=n.input,t=n.options,t instanceof wu?[4,nr.mtcnn.forward(e,t)]:[3,2];case 1:return[2,d.sent().map(function(l){return l.detection})];case 2:if(o=t instanceof Oy?function(l){return nr.tinyFaceDetector.locateFaces(l,t)}:t instanceof Hn?function(l){return nr.ssdMobilenetv1.locateFaces(l,t)}:t instanceof Qi?function(l){return nr.tinyYolov2.locateFaces(l,t)}:null,!o)throw new Error("detectFaces - expected options to be instance of TinyFaceDetectorOptions | SsdMobilenetv1Options | MtcnnOptions | TinyYolov2Options");return[2,o(e)]}})})},a.prototype.runAndExtendWithFaceDetections=function(){var n=this;return new Promise(function(e){return Ae(n,void 0,void 0,function(){var t;return Re(this,function(o){switch(o.label){case 0:return[4,this.run()];case 1:return t=o.sent(),[2,e(t.map(function(d){return ya({},d)}))]}})})})},a.prototype.withFaceLandmarks=function(n){return n===void 0&&(n=!1),new e_(this.runAndExtendWithFaceDetections(),this.input,n)},a.prototype.withFaceExpressions=function(){return new Du(this.runAndExtendWithFaceDetections(),this.input)},a.prototype.withAgeAndGender=function(){return new Nu(this.runAndExtendWithFaceDetections(),this.input)},a})(yv),t_=(function(r){ze(a,r);function a(){return r!==null&&r.apply(this,arguments)||this}return a.prototype.run=function(){return Ae(this,void 0,void 0,function(){var n,e;return Re(this,function(t){switch(t.label){case 0:return[4,new _v(this.input,this.options)];case 1:return n=t.sent(),e=n[0],n.forEach(function(o){o.score>e.score&&(e=o)}),[2,e]}})})},a.prototype.runAndExtendWithFaceDetection=function(){var n=this;return new Promise(function(e){return Ae(n,void 0,void 0,function(){var t;return Re(this,function(o){switch(o.label){case 0:return[4,this.run()];case 1:return t=o.sent(),[2,e(t?ya({},t):void 0)]}})})})},a.prototype.withFaceLandmarks=function(n){return n===void 0&&(n=!1),new r_(this.runAndExtendWithFaceDetection(),this.input,n)},a.prototype.withFaceExpressions=function(){return new ku(this.runAndExtendWithFaceDetection(),this.input)},a.prototype.withAgeAndGender=function(){return new Ou(this.runAndExtendWithFaceDetection(),this.input)},a})(yv);function q_(r,a){return a===void 0&&(a=new Hn),new t_(r,a)}function Lu(r,a){return a===void 0&&(a=new Hn),new _v(r,a)}function n_(r,a){return Ae(this,void 0,void 0,function(){return Re(this,function(n){switch(n.label){case 0:return console.warn("allFacesSsdMobilenetv1 is deprecated and will be removed soon, use the high level api instead"),[4,Lu(r,new Hn(a?{minConfidence:a}:{})).withFaceLandmarks().withFaceDescriptors()];case 1:return[2,n.sent()]}})})}function z_(r,a){return a===void 0&&(a={}),Ae(this,void 0,void 0,function(){return Re(this,function(n){switch(n.label){case 0:return console.warn("allFacesTinyYolov2 is deprecated and will be removed soon, use the high level api instead"),[4,Lu(r,new Qi(a)).withFaceLandmarks().withFaceDescriptors()];case 1:return[2,n.sent()]}})})}function U_(r,a){return a===void 0&&(a={}),Ae(this,void 0,void 0,function(){return Re(this,function(n){switch(n.label){case 0:return console.warn("allFacesMtcnn is deprecated and will be removed soon, use the high level api instead"),[4,Lu(r,new wu(a)).withFaceLandmarks().withFaceDescriptors()];case 1:return[2,n.sent()]}})})}var V_=n_;function a_(r,a){if(r.length!==a.length)throw new Error("euclideanDistance: arr1.length !== arr2.length");var n=Array.from(r),e=Array.from(a);return Math.sqrt(n.map(function(t,o){return t-e[o]}).reduce(function(t,o){return t+Math.pow(o,2)},0))}var H_=(function(){function r(a,n){n===void 0&&(n=.6),this._distanceThreshold=n;var e=Array.isArray(a)?a:[a];if(!e.length)throw new Error("FaceRecognizer.constructor - expected atleast one input");var t=1,o=function(){return"person "+t++};this._labeledDescriptors=e.map(function(d){if(d instanceof Ti)return d;if(d instanceof Float32Array)return new Ti(o(),[d]);if(d.descriptor&&d.descriptor instanceof Float32Array)return new Ti(o(),[d.descriptor]);throw new Error("FaceRecognizer.constructor - expected inputs to be of type LabeledFaceDescriptors | WithFaceDescriptor<any> | Float32Array | Array<LabeledFaceDescriptors | WithFaceDescriptor<any> | Float32Array>")})}return Object.defineProperty(r.prototype,"labeledDescriptors",{get:function(){return this._labeledDescriptors},enumerable:!0,configurable:!0}),Object.defineProperty(r.prototype,"distanceThreshold",{get:function(){return this._distanceThreshold},enumerable:!0,configurable:!0}),r.prototype.computeMeanDistance=function(a,n){return n.map(function(e){return a_(e,a)}).reduce(function(e,t){return e+t},0)/(n.length||1)},r.prototype.matchDescriptor=function(a){var n=this;return this.labeledDescriptors.map(function(e){var t=e.descriptors,o=e.label;return new th(o,n.computeMeanDistance(a,t))}).reduce(function(e,t){return e.distance<t.distance?e:t})},r.prototype.findBestMatch=function(a){var n=this.matchDescriptor(a);return n.distance<this.distanceThreshold?n:new th("unknown",n.distance)},r.prototype.toJSON=function(){return{distanceThreshold:this.distanceThreshold,labeledDescriptors:this.labeledDescriptors.map(function(a){return a.toJSON()})}},r.fromJSON=function(a){var n=a.labeledDescriptors.map(function(e){return Ti.fromJSON(e)});return new r(n,a.distanceThreshold)},r})();function $_(r){var a=new dv;return a.extractWeights(r),a}function j_(r){var a=new hv;return a.extractWeights(r),a}function o_(r,a){var n=new mn(a.width,a.height),e=n.width,t=n.height;if(e<=0||t<=0)throw new Error("resizeResults - invalid dimensions: "+JSON.stringify({width:e,height:t}));if(Array.isArray(r))return r.map(function(l){return o_(l,{width:e,height:t})});if(bu(r)){var o=r.detection.forSize(e,t),d=r.unshiftedLandmarks.forSize(o.box.width,o.box.height);return Yi(ya(r,o),d)}return ga(r)?ya(r,r.detection.forSize(e,t)):r instanceof Bn||r instanceof Lr?r.forSize(e,t):r}export{Yg as AgeGenderNet,ji as BoundingBox,pt as Box,Pa as ComposableTask,Iu as ComputeAllFaceDescriptorsTask,mv as ComputeFaceDescriptorsTaskBase,Bu as ComputeSingleFaceDescriptorTask,e_ as DetectAllFaceLandmarksTask,_v as DetectAllFacesTask,gv as DetectFaceLandmarksTaskBase,yv as DetectFacesTaskBase,r_ as DetectSingleFaceLandmarksTask,t_ as DetectSingleFaceTask,mn as Dimensions,oh as FACE_EXPRESSION_LABELS,Lr as FaceDetection,x_ as FaceDetectionNet,Lg as FaceExpressionNet,_u as FaceExpressions,rv as FaceLandmark68Net,ey as FaceLandmark68TinyNet,m_ as FaceLandmarkNet,Bn as FaceLandmarks,Tg as FaceLandmarks5,Oh as FaceLandmarks68,th as FaceMatch,H_ as FaceMatcher,av as FaceRecognitionNet,Ln as Gender,nh as LabeledBox,Ti as LabeledFaceDescriptors,dv as Mtcnn,wu as MtcnnOptions,Ii as NetInput,Lt as NeuralNetwork,Nh as ObjectDetection,Ze as Point,f_ as PredictedBox,iu as Rect,Eu as SsdMobilenetv1,Hn as SsdMobilenetv1Options,hv as TinyFaceDetector,Oy as TinyFaceDetectorOptions,cv as TinyYolov2,Qi as TinyYolov2Options,ih as TinyYolov2SizeType,V_ as allFaces,U_ as allFacesMtcnn,n_ as allFacesSsdMobilenetv1,z_ as allFacesTinyYolov2,Dg as awaitMediaLoaded,kg as bufferToImage,P_ as computeFaceDescriptor,Ki as createCanvas,du as createCanvasFromMedia,b_ as createFaceDetectionNet,g_ as createFaceRecognitionNet,$_ as createMtcnn,xy as createSsdMobilenetv1,j_ as createTinyFaceDetector,w_ as createTinyYolov2,Lu as detectAllFaces,Jy as detectFaceLandmarks,C_ as detectFaceLandmarksTiny,G_ as detectLandmarks,q_ as detectSingleFace,p_ as draw,Cr as env,a_ as euclideanDistance,iv as extendWithAge,ov as extendWithFaceDescriptor,ya as extendWithFaceDetection,Yh as extendWithFaceExpressions,Yi as extendWithFaceLandmarks,sv as extendWithGender,vu as extractFaceTensors,hu as extractFaces,d_ as fetchImage,Ng as fetchJson,h_ as fetchNetWeights,pu as fetchOrThrow,mt as getContext2dOrThrow,fu as getMediaDimensions,Ag as imageTensorToCanvas,Rg as imageToSquare,l_ as inverseSigmoid,yg as iou,ah as isMediaElement,qh as isMediaLoaded,y_ as isWithAge,ga as isWithFaceDetection,Wg as isWithFaceExpressions,bu as isWithFaceLandmarks,__ as isWithGender,B_ as loadAgeGenderModel,L_ as loadFaceDetectionModel,I_ as loadFaceExpressionModel,O_ as loadFaceLandmarkModel,F_ as loadFaceLandmarkTinyModel,M_ as loadFaceRecognitionModel,R_ as loadMtcnnModel,Zy as loadSsdMobilenetv1Model,A_ as loadTinyFaceDetectorModel,N_ as loadTinyYolov2Model,Og as loadWeightMap,W_ as locateFaces,v_ as matchDimensions,_g as minBbox,S_ as mtcnn,nr as nets,ma as nonMaxSuppression,Ca as normalize,bg as padToSquare,k_ as predictAgeAndGender,D_ as recognizeFaceExpressions,o_ as resizeResults,uu as resolveInput,c_ as shuffleArray,As as sigmoid,Qy as ssdMobilenetv1,s_ as tf,E_ as tinyFaceDetector,T_ as tinyYolov2,Tr as toNetInput,u_ as utils,Dy as validateConfig};
