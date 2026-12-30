import{$i as e,$n as t,$t as n,Ai as r,An as i,Ar as a,Bi as o,Bn as s,Br as c,C as l,Ca as u,Ci as d,Cn as f,Cr as p,Ct as m,Dn as h,Dr as g,E as _,Ea as v,Ei as y,En as b,Er as x,Fn as S,Fr as C,Gi as w,Gn as T,Hi as E,Hn as D,Hr as O,Ii as k,In as A,Ir as j,Ji as ee,Ki as te,Kn as M,Kr as ne,Li as N,Ln as re,Lr as ie,Mn as ae,Mr as oe,Nn as se,Nr as P,Nt as F,Oi as ce,On as le,Or as ue,P as de,Pn as fe,Pr as pe,Qi as me,Qn as he,Ri as ge,Rn as _e,Rr as et,Sa as tt,Sn as I,Sr as nt,Ta as L,Ti as rt,Tn as it,Tr as at,Ui as ot,Un as st,Ut as ct,Vn as lt,Wi as R,Wn as ut,Xi as dt,Xn as ft,Yi as z,Yn as pt,Yt as B,Zi as V,Zn as mt,Zt as ht,_ as gt,_a as _t,_n as en,_r as H,_t as tn,a as nn,aa as rn,an,ar as on,b as sn,ba as cn,bn as ln,br as un,c as dn,ca as U,cn as fn,cr as pn,d as mn,da as hn,dr as gn,ea as _n,er,f as tr,fa as nr,fn as rr,fr as ir,g as ar,ga as or,gn as W,gr as sr,h as cr,ha as lr,hi as ur,hn as dr,hr as G,i as fr,ia as pr,in as mr,ir as hr,ji as gr,jn as _r,jr as ei,ki as ti,kn as ni,kr as ri,l as ii,la as K,ln as ai,lr as oi,m as si,ma as ci,mn as li,mr as ui,n as di,na as fi,nr as pi,o as mi,oa as hi,on as gi,or as _i,p as ea,pa as ta,pn as na,pr as ra,qi as ia,qn as aa,qr as oa,r as sa,rn as ca,rr as la,s as ua,sa as da,sn as fa,sr as pa,t as ma,ta as ha,tn as ga,tr as _a,u as eo,ua as to,un as no,ur as ro,v as io,va as ao,vn as oo,vr as so,wa as co,wi as lo,wn as uo,wr as fo,wt as po,xa as mo,xn as ho,ya as go,yn as _o,yr as es,zi as ts,zr as ns}from"./layout-BcbCGd5q.js";import{a as q,n as rs,t as is}from"./buildings-nYkGlk0n.js";function as(){let e=null,t=!1,n=null,r=null;function i(t,a){r=e.requestAnimationFrame(i),n(t,a)}return{start:function(){t!==!0&&n!==null&&e!==null&&(r=e.requestAnimationFrame(i),t=!0)},stop:function(){e!==null&&e.cancelAnimationFrame(r),t=!1},setAnimationLoop:function(e){n=e},setContext:function(t){e=t}}}function os(e){let t=new WeakMap;function n(t,n){let r=t.array,i=t.usage,a=r.byteLength,o=e.createBuffer(),s;if(e.bindBuffer(n,o),e.bufferData(n,r,i),t.onUploadCallback(),r instanceof Float32Array)s=e.FLOAT;else if(typeof Float16Array<`u`&&r instanceof Float16Array)s=e.HALF_FLOAT;else if(r instanceof Uint16Array)s=t.isFloat16BufferAttribute?e.HALF_FLOAT:e.UNSIGNED_SHORT;else if(r instanceof Int16Array)s=e.SHORT;else if(r instanceof Uint32Array)s=e.UNSIGNED_INT;else if(r instanceof Int32Array)s=e.INT;else if(r instanceof Int8Array)s=e.BYTE;else if(r instanceof Uint8Array)s=e.UNSIGNED_BYTE;else if(r instanceof Uint8ClampedArray)s=e.UNSIGNED_BYTE;else throw Error(`THREE.WebGLAttributes: Unsupported buffer data format: `+r);return{buffer:o,type:s,bytesPerElement:r.BYTES_PER_ELEMENT,version:t.version,size:a}}function r(t,n,r){let i=n.array,a=n.updateRanges;if(e.bindBuffer(r,t),a.length===0)e.bufferSubData(r,0,i);else{a.sort((e,t)=>e.start-t.start);let t=0;for(let e=1;e<a.length;e++){let n=a[t],r=a[e];r.start<=n.start+n.count+1?n.count=Math.max(n.count,r.start+r.count-n.start):(++t,a[t]=r)}a.length=t+1;for(let t=0,n=a.length;t<n;t++){let n=a[t];e.bufferSubData(r,n.start*i.BYTES_PER_ELEMENT,i,n.start,n.count)}n.clearUpdateRanges()}n.onUploadCallback()}return{get:function(e){return e.isInterleavedBufferAttribute&&(e=e.data),t.get(e)},remove:function(n){n.isInterleavedBufferAttribute&&(n=n.data);let r=t.get(n);r&&(e.deleteBuffer(r.buffer),t.delete(n))},update:function(e,i){if(e.isInterleavedBufferAttribute&&(e=e.data),e.isGLBufferAttribute){let n=t.get(e);(!n||n.version<e.version)&&t.set(e,{buffer:e.buffer,type:e.type,bytesPerElement:e.elementSize,version:e.version});return}let a=t.get(e);if(a===void 0)t.set(e,n(e,i));else if(a.version<e.version){if(a.size!==e.array.byteLength)throw Error(`THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.`);r(a.buffer,e,i),a.version=e.version}}}}var J={alphahash_fragment:`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,alphahash_pars_fragment:`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,alphamap_fragment:`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,alphamap_pars_fragment:`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,alphatest_fragment:`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,alphatest_pars_fragment:`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,aomap_fragment:`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,aomap_pars_fragment:`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,batching_pars_vertex:`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,batching_vertex:`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,begin_vertex:`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,beginnormal_vertex:`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,bsdfs:`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,iridescence_fragment:`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,bumpmap_pars_fragment:`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,clipping_planes_fragment:`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,clipping_planes_pars_fragment:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,clipping_planes_pars_vertex:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,clipping_planes_vertex:`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,color_fragment:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,color_pars_fragment:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,color_pars_vertex:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,color_vertex:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,common:`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,defaultnormal_vertex:`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,displacementmap_pars_vertex:`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,displacementmap_vertex:`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,emissivemap_fragment:`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,emissivemap_pars_fragment:`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,colorspace_fragment:`gl_FragColor = linearToOutputTexel( gl_FragColor );`,colorspace_pars_fragment:`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,envmap_fragment:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,envmap_common_pars_fragment:`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,envmap_pars_fragment:`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,envmap_pars_vertex:`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,envmap_physical_pars_fragment:`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					vec3 bentNormal = cross( bitangent, viewDir );
					bentNormal = normalize( cross( bentNormal, bitangent ) );
					bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
					return getIBLRetroRadiance( viewDir, bentNormal, roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,envmap_vertex:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,fog_vertex:`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,fog_pars_vertex:`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,fog_fragment:`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,fog_pars_fragment:`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,gradientmap_pars_fragment:`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,lightmap_pars_fragment:`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,lights_lambert_fragment:`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,lights_lambert_pars_fragment:`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,lights_pars_begin:`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif
#include <lightprobes_pars_fragment>`,lights_toon_fragment:`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,lights_toon_pars_fragment:`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,lights_phong_fragment:`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,lights_phong_pars_fragment:`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,lights_physical_fragment:`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,lights_physical_pars_fragment:`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = max( material.clearcoatRoughness, 0.045 );
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = texture2D( ltc_1, uvClearcoat );
			vec4 t2Clearcoat = texture2D( ltc_2, uvClearcoat );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness ) * RECIPROCAL_PI;
 	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 totalScatteringDielectric = singleScatteringDielectric + multiScatteringDielectric;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuse = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness ) * ( 1.0 - totalScatteringDielectric );
	#else
		vec3 diffuse = material.diffuseContribution * ( 1.0 - totalScatteringDielectric );
	#endif
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	vec3 indirectSpecular = radiance * singleScattering;
	indirectSpecular += multiScattering * cosineWeightedIrradiance;
	vec3 indirectDiffuse = diffuse * cosineWeightedIrradiance;
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
		indirectDiffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
	reflectedLight.indirectDiffuse += indirectDiffuse;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,lights_fragment_begin:`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = texture2D( dfgLUT, vec2( material.roughness, dotNVms ) ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,lights_fragment_maps:`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			iblIrradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,lights_fragment_end:`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,lightprobes_pars_fragment:`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5;
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = texture( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ) );
	vec4 s1 = texture( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ) );
	vec4 s2 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s3 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s4 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s5 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s6 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ) );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,logdepthbuf_fragment:`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,logdepthbuf_pars_fragment:`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_pars_vertex:`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_vertex:`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,map_fragment:`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,map_pars_fragment:`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,map_particle_fragment:`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,map_particle_pars_fragment:`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,metalnessmap_fragment:`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,metalnessmap_pars_fragment:`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,morphinstance_vertex:`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,morphcolor_vertex:`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,morphnormal_vertex:`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,morphtarget_pars_vertex:`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,morphtarget_vertex:`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,normal_fragment_begin:`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,normal_fragment_maps:`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,normal_pars_fragment:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_pars_vertex:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_vertex:`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,normalmap_pars_fragment:`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,clearcoat_normal_fragment_begin:`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,clearcoat_normal_fragment_maps:`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,clearcoat_pars_fragment:`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,iridescence_pars_fragment:`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,opaque_fragment:`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,packing:`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,premultiplied_alpha_fragment:`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,project_vertex:`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,dithering_fragment:`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,dithering_pars_fragment:`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,roughnessmap_fragment:`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,roughnessmap_pars_fragment:`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,shadowmap_pars_fragment:`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = texture2D( shadowMap, shadowCoord.xy ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = texture2D( shadowMap, shadowCoord.xy ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureCube( shadowMap, bd3D ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,shadowmap_pars_vertex:`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,shadowmap_vertex:`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,shadowmask_pars_fragment:`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,skinbase_vertex:`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,skinning_pars_vertex:`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,skinning_vertex:`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,skinnormal_vertex:`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,specularmap_fragment:`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,specularmap_pars_fragment:`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,tonemapping_fragment:`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,tonemapping_pars_fragment:`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,transmission_fragment:`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,transmission_pars_fragment:`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,uv_pars_fragment:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uv_pars_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uv_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,worldpos_vertex:`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,background_vert:`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,background_frag:`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,backgroundCube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,backgroundCube_frag:`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec4 texColor = textureCube( envMap, backgroundRotation * vWorldDirection );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,cube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,cube_frag:`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,depth_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,depth_frag:`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,distance_vert:`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,distance_frag:`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,equirect_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,equirect_frag:`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,linedashed_vert:`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,linedashed_frag:`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,meshbasic_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,meshbasic_frag:`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshlambert_vert:`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshlambert_frag:`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshmatcap_vert:`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,meshmatcap_frag:`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshnormal_vert:`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,meshnormal_frag:`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,meshphong_vert:`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshphong_frag:`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshphysical_vert:`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,meshphysical_frag:`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshtoon_vert:`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshtoon_frag:`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,points_vert:`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,points_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,shadow_vert:`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,shadow_frag:`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,sprite_vert:`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,sprite_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`},Y={common:{diffuse:{value:new W(0xffffff)},opacity:{value:1},map:{value:null},mapTransform:{value:new G},alphaMap:{value:null},alphaMapTransform:{value:new G},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new G}},envmap:{envMap:{value:null},envMapRotation:{value:new G},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new G}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new G}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new G},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new G},normalScale:{value:new U(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new G},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new G}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new G}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new G}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new W(0xffffff)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]}},points:{diffuse:{value:new W(0xffffff)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new G},alphaTest:{value:0},uvTransform:{value:new G}},sprite:{diffuse:{value:new W(0xffffff)},opacity:{value:1},center:{value:new U(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new G},alphaMap:{value:null},alphaMapTransform:{value:new G},alphaTest:{value:0}}},ss={basic:{uniforms:u([Y.common,Y.specularmap,Y.envmap,Y.aomap,Y.lightmap,Y.fog]),vertexShader:J.meshbasic_vert,fragmentShader:J.meshbasic_frag},lambert:{uniforms:u([Y.common,Y.specularmap,Y.envmap,Y.aomap,Y.lightmap,Y.emissivemap,Y.bumpmap,Y.normalmap,Y.displacementmap,Y.fog,Y.lights,{emissive:{value:new W(0)},envMapIntensity:{value:1}}]),vertexShader:J.meshlambert_vert,fragmentShader:J.meshlambert_frag},phong:{uniforms:u([Y.common,Y.specularmap,Y.envmap,Y.aomap,Y.lightmap,Y.emissivemap,Y.bumpmap,Y.normalmap,Y.displacementmap,Y.fog,Y.lights,{emissive:{value:new W(0)},specular:{value:new W(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:J.meshphong_vert,fragmentShader:J.meshphong_frag},standard:{uniforms:u([Y.common,Y.envmap,Y.aomap,Y.lightmap,Y.emissivemap,Y.bumpmap,Y.normalmap,Y.displacementmap,Y.roughnessmap,Y.metalnessmap,Y.fog,Y.lights,{emissive:{value:new W(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:J.meshphysical_vert,fragmentShader:J.meshphysical_frag},toon:{uniforms:u([Y.common,Y.aomap,Y.lightmap,Y.emissivemap,Y.bumpmap,Y.normalmap,Y.displacementmap,Y.gradientmap,Y.fog,Y.lights,{emissive:{value:new W(0)}}]),vertexShader:J.meshtoon_vert,fragmentShader:J.meshtoon_frag},matcap:{uniforms:u([Y.common,Y.bumpmap,Y.normalmap,Y.displacementmap,Y.fog,{matcap:{value:null}}]),vertexShader:J.meshmatcap_vert,fragmentShader:J.meshmatcap_frag},points:{uniforms:u([Y.points,Y.fog]),vertexShader:J.points_vert,fragmentShader:J.points_frag},dashed:{uniforms:u([Y.common,Y.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:J.linedashed_vert,fragmentShader:J.linedashed_frag},depth:{uniforms:u([Y.common,Y.displacementmap]),vertexShader:J.depth_vert,fragmentShader:J.depth_frag},normal:{uniforms:u([Y.common,Y.bumpmap,Y.normalmap,Y.displacementmap,{opacity:{value:1}}]),vertexShader:J.meshnormal_vert,fragmentShader:J.meshnormal_frag},sprite:{uniforms:u([Y.sprite,Y.fog]),vertexShader:J.sprite_vert,fragmentShader:J.sprite_frag},background:{uniforms:{uvTransform:{value:new G},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:J.background_vert,fragmentShader:J.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new G}},vertexShader:J.backgroundCube_vert,fragmentShader:J.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:J.cube_vert,fragmentShader:J.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:J.equirect_vert,fragmentShader:J.equirect_frag},distance:{uniforms:u([Y.common,Y.displacementmap,{referencePosition:{value:new K},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:J.distance_vert,fragmentShader:J.distance_frag},shadow:{uniforms:u([Y.lights,Y.fog,{color:{value:new W(0)},opacity:{value:1}}]),vertexShader:J.shadow_vert,fragmentShader:J.shadow_frag}};ss.physical={uniforms:u([ss.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new G},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new G},clearcoatNormalScale:{value:new U(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new G},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new G},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new G},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new G},sheen:{value:0},sheenColor:{value:new W(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new G},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new G},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new G},transmissionSamplerSize:{value:new U},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new G},attenuationDistance:{value:0},attenuationColor:{value:new W(0)},specularColor:{value:new W(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new G},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new G},anisotropyVector:{value:new U},anisotropyMap:{value:null},anisotropyMapTransform:{value:new G}}]),vertexShader:J.meshphysical_vert,fragmentShader:J.meshphysical_frag};var cs={r:0,b:0,g:0},ls=new sr,us=new G;us.set(-1,0,0,0,1,0,0,0,1);function ds(e,t,n,r,i,a){let o=new W(0),s=i===!0?0:1,c,l,u=null,d=0,f=null;function p(e){let n=e.isScene===!0?e.background:null;if(n&&n.isTexture){let r=e.backgroundBlurriness>0;n=t.get(n,r)}return n}function m(t,r){t.getRGB(cs,mo(e)),n.buffers.color.setClear(cs.r,cs.g,cs.b,r,a)}return{getClearColor:function(){return o},setClearColor:function(e,t=1){o.set(e),s=t,m(o,s)},getClearAlpha:function(){return s},setClearAlpha:function(e){s=e,m(o,s)},render:function(t){let r=!1,i=p(t);i===null?m(o,s):i&&i.isColor&&(m(i,1),r=!0);let c=e.xr.getEnvironmentBlendMode();c===`additive`?n.buffers.color.setClear(0,0,0,1,a):c===`alpha-blend`&&n.buffers.color.setClear(0,0,0,0,a),(e.autoClear||r)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil))},addToRenderList:function(t,n){let i=p(n);i&&i.isCubeTexture?(l===void 0&&(l=new H(new fn(1,1,1),new ts({name:`BackgroundCubeMaterial`,uniforms:lr(ss.backgroundCube.uniforms),vertexShader:ss.backgroundCube.vertexShader,fragmentShader:ss.backgroundCube.fragmentShader,side:1,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute(`normal`),l.geometry.deleteAttribute(`uv`),l.onBeforeRender=function(e,t,n){this.matrixWorld.copyPosition(n.matrixWorld)},Object.defineProperty(l.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),r.update(l)),l.material.uniforms.envMap.value=i,l.material.uniforms.backgroundBlurriness.value=n.backgroundBlurriness,l.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,l.material.uniforms.backgroundRotation.value.setFromMatrix4(ls.makeRotationFromEuler(n.backgroundRotation)).transpose(),i.isRenderTargetTexture===!1&&l.material.uniforms.backgroundRotation.value.premultiply(us),l.material.toneMapped=en.getTransfer(i.colorSpace)!==N,(u!==i||d!==i.version||f!==e.toneMapping)&&(l.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),l.layers.enableAll(),t.unshift(l,l.geometry,l.material,0,0,null)):i&&i.isTexture&&(c===void 0&&(c=new H(new pe(2,2),new ts({name:`BackgroundMaterial`,uniforms:lr(ss.background.uniforms),vertexShader:ss.background.vertexShader,fragmentShader:ss.background.fragmentShader,side:0,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute(`normal`),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),r.update(c)),c.material.uniforms.t2D.value=i,c.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,c.material.toneMapped=en.getTransfer(i.colorSpace)!==N,i.matrixAutoUpdate===!0&&i.updateMatrix(),c.material.uniforms.uvTransform.value.copy(i.matrix),(u!==i||d!==i.version||f!==e.toneMapping)&&(c.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),c.layers.enableAll(),t.unshift(c,c.geometry,c.material,0,0,null))},dispose:function(){l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}}}function fs(e,t){let n=e.getParameter(e.MAX_VERTEX_ATTRIBS),r={},i=u(null),a=i,o=!1;function s(t){return e.bindVertexArray(t)}function c(t){return e.deleteVertexArray(t)}function l(t,n,i,a){let o=a.wireframe===!0,s=r[n.id];s===void 0&&(s={},r[n.id]=s);let c=t.isInstancedMesh===!0?t.id:0,l=s[c];l===void 0&&(l={},s[c]=l);let d=l[i.id];d===void 0&&(d={},l[i.id]=d);let f=d[o];return f===void 0&&(f=u(e.createVertexArray()),d[o]=f),f}function u(e){let t=[],r=[],i=[];for(let e=0;e<n;e++)t[e]=0,r[e]=0,i[e]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:t,enabledAttributes:r,attributeDivisors:i,object:e,attributes:{},index:null}}function d(e,t,n,r){let i=a.attributes,o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=i[t],r=o[t];if(r===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(r=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(r=e.instanceColor)),n===void 0||n.attribute!==r||r&&n.data!==r.data)return!0;s++}return a.attributesNum!==s||a.index!==r}function f(e,t,n,r){let i={},o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=o[t];n===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(n=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(n=e.instanceColor));let r={};r.attribute=n,n&&n.data&&(r.data=n.data),i[t]=r,s++}a.attributes=i,a.attributesNum=s,a.index=r}function p(){let e=a.newAttributes;for(let t=0,n=e.length;t<n;t++)e[t]=0}function m(e){h(e,0)}function h(t,n){let r=a.newAttributes,i=a.enabledAttributes,o=a.attributeDivisors;r[t]=1,i[t]===0&&(e.enableVertexAttribArray(t),i[t]=1),o[t]!==n&&(e.vertexAttribDivisor(t,n),o[t]=n)}function g(){let t=a.newAttributes,n=a.enabledAttributes;for(let r=0,i=n.length;r<i;r++)n[r]!==t[r]&&(e.disableVertexAttribArray(r),n[r]=0)}function _(t,n,r,i,a,o,s){s===!0?e.vertexAttribIPointer(t,n,r,a,o):e.vertexAttribPointer(t,n,r,i,a,o)}function v(n,r,i,a){p();let o=a.attributes,s=i.getAttributes(),c=r.defaultAttributeValues;for(let r in s){let i=s[r];if(i.location>=0){let s=o[r];if(s===void 0&&(r===`instanceMatrix`&&n.instanceMatrix&&(s=n.instanceMatrix),r===`instanceColor`&&n.instanceColor&&(s=n.instanceColor)),s!==void 0){let r=s.normalized,o=s.itemSize,c=t.get(s);if(c===void 0)continue;let l=c.buffer,u=c.type,d=c.bytesPerElement,f=u===e.INT||u===e.UNSIGNED_INT||s.gpuType===1013;if(s.isInterleavedBufferAttribute){let t=s.data,c=t.isInterleavedBuffer===!0?t.stride:t.itemSize,p=s.offset;if(t.isInstancedInterleavedBuffer||t.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)h(i.location+e,t.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=t.meshPerAttribute*t.count)}else for(let e=0;e<i.locationSize;e++)m(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)_(i.location+e,o/i.locationSize,u,r,c*d,(p+o/i.locationSize*e)*d,f)}else{if(s.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)h(i.location+e,s.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=s.meshPerAttribute*s.count)}else for(let e=0;e<i.locationSize;e++)m(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)_(i.location+e,o/i.locationSize,u,r,o*d,o/i.locationSize*e*d,f)}}else if(c!==void 0){let t=c[r];if(t!==void 0)switch(t.length){case 2:e.vertexAttrib2fv(i.location,t);break;case 3:e.vertexAttrib3fv(i.location,t);break;case 4:e.vertexAttrib4fv(i.location,t);break;default:e.vertexAttrib1fv(i.location,t)}}}}g()}function y(){b(),o=!0,a!==i&&(a=i,s(a.object))}function b(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:function(n,r,i,c,u){let p=!1,m=l(n,c,i,r);a!==m&&(a=m,s(a.object)),(p=d(n,c,i,u))&&f(n,c,i,u),u!==null&&t.update(u,e.ELEMENT_ARRAY_BUFFER),(p||o)&&(o=!1,v(n,r,i,c),u!==null&&e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,t.get(u).buffer))},reset:y,resetDefaultState:b,dispose:function(){y();for(let e in r){let t=r[e];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)c(t[e].object),delete t[e];delete n[e]}}delete r[e]}},releaseStatesOfGeometry:function(e){if(r[e.id]===void 0)return;let t=r[e.id];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)c(t[e].object),delete t[e];delete n[e]}}delete r[e.id]},releaseStatesOfObject:function(e){for(let t in r){let n=r[t],i=e.isInstancedMesh===!0?e.id:0,a=n[i];if(a!==void 0){for(let e in a){let t=a[e];for(let e in t)c(t[e].object),delete t[e];delete a[e]}delete n[i],Object.keys(n).length===0&&delete r[t]}}},releaseStatesOfProgram:function(e){for(let t in r){let n=r[t];for(let t in n){let r=n[t];if(r[e.id]===void 0)continue;let i=r[e.id];for(let e in i)c(i[e].object),delete i[e];delete r[e.id]}}},initAttributes:p,enableAttribute:m,disableUnusedAttributes:g}}function ps(e,t,n){let r;this.setMode=function(e){r=e},this.render=function(t,i){e.drawArrays(r,t,i),n.update(i,r,1)},this.renderInstances=function(t,i,a){a!==0&&(e.drawArraysInstanced(r,t,i,a),n.update(i,r,a))},this.renderMultiDraw=function(e,i,a){if(a===0)return;t.get(`WEBGL_multi_draw`).multiDrawArraysWEBGL(r,e,0,i,0,a);let o=0;for(let e=0;e<a;e++)o+=i[e];n.update(o,r,1)}}function ms(e,t,n,r){let i;function a(t){if(t===`highp`){if(e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.HIGH_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.HIGH_FLOAT).precision>0)return`highp`;t=`mediump`}return t===`mediump`&&e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.MEDIUM_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.MEDIUM_FLOAT).precision>0?`mediump`:`lowp`}let o=n.precision===void 0?`highp`:n.precision,s=a(o);s!==o&&(L(`WebGLRenderer:`,o,`not supported, using`,s,`instead.`),o=s);let c=n.reversedDepthBuffer===!0&&t.has(`EXT_clip_control`),l=n.logarithmicDepthBuffer===!0&&c===!1;n.reversedDepthBuffer===!0&&c===!1&&L(`WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer.`),n.logarithmicDepthBuffer===!0&&c===!0&&L(`WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.`);let u=e.getParameter(e.MAX_TEXTURE_IMAGE_UNITS),d=e.getParameter(e.MAX_VERTEX_TEXTURE_IMAGE_UNITS),f=e.getParameter(e.MAX_TEXTURE_SIZE),p=e.getParameter(e.MAX_CUBE_MAP_TEXTURE_SIZE),m=e.getParameter(e.MAX_VERTEX_ATTRIBS),h=e.getParameter(e.MAX_VERTEX_UNIFORM_VECTORS),g=e.getParameter(e.MAX_VARYING_VECTORS),_=e.getParameter(e.MAX_FRAGMENT_UNIFORM_VECTORS),v=e.getParameter(e.MAX_SAMPLES),y=e.getParameter(e.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:function(){if(i!==void 0)return i;if(t.has(`EXT_texture_filter_anisotropic`)===!0){let n=t.get(`EXT_texture_filter_anisotropic`);i=e.getParameter(n.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i},getMaxPrecision:a,textureFormatReadable:function(t){return t===1023||r.convert(t)===e.getParameter(e.IMPLEMENTATION_COLOR_READ_FORMAT)},textureTypeReadable:function(n){let i=n===1016&&(t.has(`EXT_color_buffer_half_float`)||t.has(`EXT_color_buffer_float`));return!(n!==1009&&n!==1015&&!i&&r.convert(n)!==e.getParameter(e.IMPLEMENTATION_COLOR_READ_TYPE))},precision:o,logarithmicDepthBuffer:l,reversedDepthBuffer:c,maxTextures:u,maxVertexTextures:d,maxTextureSize:f,maxCubemapSize:p,maxAttributes:m,maxVertexUniforms:h,maxVaryings:g,maxFragmentUniforms:_,maxSamples:v,samples:y}}function hs(e){let t=this,n=null,r=0,i=!1,a=!1,o=new P,s=new G,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(e,t){let n=e.length!==0||t||r!==0||i;return i=t,r=e.length,n},this.beginShadows=function(){a=!0,l(null)},this.endShadows=function(){a=!1},this.setGlobalState=function(e,t){n=l(e,t,0)},this.setState=function(o,s,u){let d=o.clippingPlanes,f=o.clipIntersection,p=o.clipShadows,m=e.get(o);if(!i||d===null||d.length===0||a&&!p)a?l(null):(c.value!==n&&(c.value=n,c.needsUpdate=r>0),t.numPlanes=r,t.numIntersection=0);else{let e=a?0:r,t=e*4,i=m.clippingState||null;c.value=i,i=l(d,s,t,u);for(let e=0;e!==t;++e)i[e]=n[e];m.clippingState=i,this.numIntersection=f?this.numPlanes:0,this.numPlanes+=e}};function l(e,n,r,i){let a=e===null?0:e.length,l=null;if(a!==0){if(l=c.value,i!==!0||l===null){let t=r+a*4,i=n.matrixWorldInverse;s.getNormalMatrix(i),(l===null||l.length<t)&&(l=new Float32Array(t));for(let t=0,n=r;t!==a;++t,n+=4)o.copy(e[t]).applyMatrix4(i,s),o.normal.toArray(l,n),l[n+3]=o.constant}c.value=l,c.needsUpdate=!0}return t.numPlanes=a,t.numIntersection=0,l}}var gs=class extends ta{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},r=[n,n,n,n,n,n];this.texture=new ln(r),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},r=new fn(5,5,5),i=new ts({name:`CubemapFromEquirect`,uniforms:lr(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:1,blending:0});i.uniforms.tEquirect.value=t;let a=new H(r,i),o=t.minFilter;return t.minFilter===1008&&(t.minFilter=_i),new oo(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,n=!0,r=!0){let i=e.getRenderTarget();for(let i=0;i<6;i++)e.setRenderTarget(this,i),e.clear(t,n,r);e.setRenderTarget(i)}},_s=256,ec=3,tc=20,nc=256,rc=16,ic=3,ac=new K,oc=new W,sc=class e{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeCamera=new oo(1,10,null),this._boxMesh=new H(new fn(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,n=.1,r=100,i={}){let{size:a=256,position:o=ac}=i,s=this._renderer;this._setSize(a);let c=this._allocateTarget(),l=this._getSourceTarget(!0);t>0&&(l.texture.mipmapsAutoUpdate=!1);let u=s.autoClear,d=s.autoClearColor,f=s.autoClearDepth,p=s.autoClearStencil,m=e.background;s.autoClear=!0,s.autoClearColor=!0,s.autoClearDepth=!0,s.autoClearStencil=!0,m===null&&(e.background=s.getClearColor(oc));let h=new oo(n,r,l);return h.position.copy(o),h.update(s,e),s.autoClear=u,s.autoClearColor=d,s.autoClearDepth=f,s.autoClearStencil=p,e.background=m,t>0&&(l.texture.mipmapsAutoUpdate=!0,this._blur(c,t)),this._applyPMREM(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=mc(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=pc(),this._compileMaterial(this._equirectMaterial))}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._boxMesh.geometry.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(_s,go(e))}_fromTexture(e,t){e.mapping===301||e.mapping===302?this._setSize(e.image.length===0?_s:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);let n=t||this._allocateTarget();return this._textureToCubemap(e),this._applyPMREM(n),n}_allocateTarget(){let e=this._cubeSize,t=cc(e,!1,!1),n=Math.log2(e)-ec;for(let r=0;r<=n;r++)t.texture.mipmaps.push({width:e>>r,height:e>>r});return t.texture.name=`PMREM`,t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){let t=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==t||e&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=cc(t,!0,e)),this._sourceTarget}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}_renderCube(e,t,n){let r=this._boxMesh,i=this._cubeCamera;r.material=n,i.renderTarget=e,i.activeMipmapLevel=t;let a=e.width>>t;e.viewport.set(0,0,a,a),i.update(this._renderer,r),e.viewport.set(0,0,e.width,e.height)}_textureToCubemap(e){let t;e.mapping===301||e.mapping===302?(this._cubemapMaterial===null&&(this._cubemapMaterial=mc()),t=this._cubemapMaterial,t.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=pc()),t=this._equirectMaterial),t.uniforms.envMap.value=e,this._renderCube(this._getSourceTarget(),0,t)}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=uc(),this._integrationMaterial=dc());let n=this._cubeSize,r=t.texture.mipmaps.length-1,i=this._ggxMaterial.uniforms;i.envMap.value=this._sourceTarget.texture;let a=this._integrationMaterial.uniforms;a.envMap.value=this._sourceTarget.texture,a.sourceLod.value=Math.log2(n/rc);for(let o=0;o<=r;o++){let s=e.lodToRoughness(o,r);if(o>r-ic)a.roughness.value=s,this._renderCube(t,o,this._integrationMaterial);else{let e=s>0?Math.log2(n)+.5*Math.log2(6/(nc*s**4))+.5:0;i.roughness.value=s,i.lodBias.value=e,this._renderCube(t,o,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=fc());let n=this._blurMaterial,r=n.uniforms,i=this._sourceTarget;r.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,r.envMap.value=i.texture,this._renderCube(e,0,n),r.envMap.value=e.texture,this._renderCube(i,0,n)}};function cc(e,t,n){return new gs(e,{minFilter:pa,generateMipmaps:t,type:lt,colorSpace:oi,depthBuffer:n})}function lc(e,t,n){return new ts({name:e,uniforms:t,vertexShader:J.cube_vert,fragmentShader:n,side:1,blending:0,depthTest:!1,depthWrite:!1})}function uc(){return lc(`PMREMGGXConvolution`,{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${nc}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function dc(){return lc(`PMREMGGXIntegration`,{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:rc}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function fc(){return lc(`PMREMSphericalGaussianBlur`,{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${tc}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`)}function pc(){return lc(`PMREMEquirectangularToCubemap`,{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function mc(){return lc(`PMREMCubemapToCubemap`,{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) ).rgb, 1.0 );

		}
	`)}function hc(e){let t=new WeakMap,n=new WeakMap,r=null;function i(n){if(n&&n.isTexture){let r=n.mapping;if(r===303||r===304){if(t.has(n))return o(t.get(n).texture,n.mapping);{let r=n.image;if(r&&r.height>0){let i=new gs(r.height);return i.fromEquirectangularTexture(e,n),t.set(n,i),n.addEventListener(`dispose`,c),o(i.texture,n.mapping)}return null}}}return n}function a(t){if(t&&t.isTexture&&t.isPMREMTexture!==!0){let i=t.mapping,a=i===303||i===304,o=i===301||i===302;if(a||o){let i=n.get(t),c=i===void 0?0:i.texture.pmremVersion;if(t.isRenderTargetTexture&&t.pmremVersion!==c)return r===null&&(r=new sc(e)),i=a?r.fromEquirectangular(t,i):r.fromCubemap(t,i),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),i.texture;if(i!==void 0)return i.texture;{let c=t.image;return a&&c&&c.height>0||o&&c&&s(c)?(r===null&&(r=new sc(e)),i=a?r.fromEquirectangular(t):r.fromCubemap(t),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),t.addEventListener(`dispose`,l),i.texture):null}}}return t}function o(e,t){return t===303?e.mapping=301:t===304&&(e.mapping=302),e}function s(e){let t=0;for(let n=0;n<6;n++)e[n]!==void 0&&t++;return t===6}function c(e){let n=e.target;n.removeEventListener(`dispose`,c);let r=t.get(n);r!==void 0&&(t.delete(n),r.dispose())}function l(e){let t=e.target;t.removeEventListener(`dispose`,l);let r=n.get(t);r!==void 0&&(n.delete(t),r.dispose())}return{get:function(e,t=!1){return e==null?null:t?a(e):i(e)},dispose:function(){t=new WeakMap,n=new WeakMap,r!==null&&(r.dispose(),r=null)}}}function gc(e){let t={};function n(n){if(t[n]!==void 0)return t[n];let r=e.getExtension(n);return t[n]=r,r}return{has:function(e){return n(e)!==null},init:function(){n(`EXT_color_buffer_float`),n(`WEBGL_clip_cull_distance`),n(`OES_texture_float_linear`),n(`EXT_color_buffer_half_float`),n(`WEBGL_multisampled_render_to_texture`),n(`WEBGL_render_shared_exponent`)},get:function(e){let t=n(e);return t===null&&v(`WebGLRenderer: `+e+` extension not supported.`),t}}}function _c(e,t,n,r){let i={},a=new WeakMap,o=new FinalizationRegistry(e=>delete i[e]);function s(e){c(e.target)}function c(e){e.index!==null&&t.remove(e.index);for(let n in e.attributes)t.remove(e.attributes[n]);e.removeEventListener(`dispose`,s),delete i[e.id],o.unregister(e);let c=a.get(e);c&&(t.remove(c),a.delete(e)),r.releaseStatesOfGeometry(e),e.isInstancedBufferGeometry===!0&&delete e._maxInstanceCount,n.memory.geometries--}function l(e){let n=e.index,r=e.attributes.position,i=0;if(r===void 0)return;let o=n===null?r.array.length/3-1:n.array.length,s=new(r.count>=65535?me:V)(Math.ceil(o/3)*6,1),c=s.array;if(n!==null){let e=n.array;i=n.version;for(let t=0,n=0;t<o;t+=3){let r=e[t+0],i=e[t+1],a=e[t+2];c[n++]=r,c[n++]=i,c[n++]=i,c[n++]=a,c[n++]=a,c[n++]=r}}else{i=r.version;for(let e=0,t=0;e<o;e+=3){let n=e+0,r=e+1,i=e+2;c[t++]=n,c[t++]=r,c[t++]=r,c[t++]=i,c[t++]=i,c[t++]=n}}s.version=i;let l=a.get(e);l&&t.remove(l),a.set(e,s)}return{get:function(e,t){return i[t.id]===void 0&&(t.addEventListener(`dispose`,s),i[t.id]=new WeakRef(t),o.register(t,t.id,t),n.memory.geometries++),t},update:function(n){let r=n.attributes;for(let n in r)t.update(r[n],e.ARRAY_BUFFER)},getWireframeAttribute:function(e){let t=a.get(e);if(t){let n=e.index;n!==null&&t.version<n.version&&l(e)}else l(e);return a.get(e)},dispose:function(){for(let e in i){let t=i[e].deref();t!==void 0&&c(t)}}}}function el(e,t,n){let r,i,a;this.setMode=function(e){r=e},this.setIndex=function(e){i=e.type,a=e.bytesPerElement},this.render=function(t,o){e.drawElements(r,o,i,t*a),n.update(o,r,1)},this.renderInstances=function(t,o,s){s!==0&&(e.drawElementsInstanced(r,o,i,t*a,s),n.update(o,r,s))},this.renderMultiDraw=function(e,a,o){if(o===0)return;t.get(`WEBGL_multi_draw`).multiDrawElementsWEBGL(r,a,0,i,e,0,o);let s=0;for(let e=0;e<o;e++)s+=a[e];n.update(s,r,1)}}function tl(e){let t={geometries:0,textures:0},n={frame:0,calls:0,triangles:0,points:0,lines:0};return{memory:t,render:n,programs:null,autoReset:!0,reset:function(){n.calls=0,n.triangles=0,n.points=0,n.lines=0},update:function(t,r,i){switch(n.calls++,r){case e.TRIANGLES:n.triangles+=t/3*i;break;case e.LINES:n.lines+=t/2*i;break;case e.LINE_STRIP:n.lines+=i*(t-1);break;case e.LINE_LOOP:n.lines+=i*t;break;case e.POINTS:n.points+=i*t;break;default:ao(`WebGLInfo: Unknown draw mode:`,r)}}}}function nl(e,t,n){let r=new WeakMap,i=new to;return{update:function(a,o,s){let c=a.morphTargetInfluences,l=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=l===void 0?0:l.length,d=r.get(o);if(d===void 0||d.count!==u){d!==void 0&&d.texture.dispose();let e=o.morphAttributes.position!==void 0,n=o.morphAttributes.normal!==void 0,a=o.morphAttributes.color!==void 0,s=o.morphAttributes.position||[],c=o.morphAttributes.normal||[],l=o.morphAttributes.color||[],f=0;e===!0&&(f=1),n===!0&&(f=2),a===!0&&(f=3);let p=o.attributes.position.count*f,m=1;p>t.maxTextureSize&&(m=Math.ceil(p/t.maxTextureSize),p=t.maxTextureSize);let h=new Float32Array(p*m*4*u),g=new uo(h,p,m,u);g.type=A,g.needsUpdate=!0;let _=f*4;for(let t=0;t<u;t++){let r=s[t],o=c[t],u=l[t],d=p*m*4*t;for(let t=0;t<r.count;t++){let s=t*_;e===!0&&(i.fromBufferAttribute(r,t),h[d+s+0]=i.x,h[d+s+1]=i.y,h[d+s+2]=i.z,h[d+s+3]=0),n===!0&&(i.fromBufferAttribute(o,t),h[d+s+4]=i.x,h[d+s+5]=i.y,h[d+s+6]=i.z,h[d+s+7]=0),a===!0&&(i.fromBufferAttribute(u,t),h[d+s+8]=i.x,h[d+s+9]=i.y,h[d+s+10]=i.z,h[d+s+11]=u.itemSize===4?i.w:1)}}d={count:u,texture:g,size:new U(p,m)},r.set(o,d);function v(){g.dispose(),r.delete(o),o.removeEventListener(`dispose`,v)}o.addEventListener(`dispose`,v)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)s.getUniforms().setValue(e,`morphTexture`,a.morphTexture,n);else{let t=0;for(let e=0;e<c.length;e++)t+=c[e];let n=o.morphTargetsRelative?1:1-t;s.getUniforms().setValue(e,`morphTargetBaseInfluence`,n),s.getUniforms().setValue(e,`morphTargetInfluences`,c)}s.getUniforms().setValue(e,`morphTargetsTexture`,d.texture,n),s.getUniforms().setValue(e,`morphTargetsTextureSize`,d.size)}}}function rl(e,t,n,r,i){let a=new WeakMap;function o(e){let t=e.target;t.removeEventListener(`dispose`,o),r.releaseStatesOfObject(t),n.remove(t.instanceMatrix),t.instanceColor!==null&&n.remove(t.instanceColor)}return{update:function(r){let s=i.render.frame,c=r.geometry,l=t.get(r,c);if(a.get(l)!==s&&(t.update(l),a.set(l,s)),r.isInstancedMesh&&(r.hasEventListener(`dispose`,o)===!1&&r.addEventListener(`dispose`,o),a.get(r)!==s&&(n.update(r.instanceMatrix,e.ARRAY_BUFFER),r.instanceColor!==null&&n.update(r.instanceColor,e.ARRAY_BUFFER),a.set(r,s))),r.isSkinnedMesh){let e=r.skeleton;a.get(e)!==s&&(e.update(),a.set(e,s))}return l},dispose:function(){a=new WeakMap}}}var il={1:`LINEAR_TONE_MAPPING`,2:`REINHARD_TONE_MAPPING`,3:`CINEON_TONE_MAPPING`,4:`ACES_FILMIC_TONE_MAPPING`,6:`AGX_TONE_MAPPING`,7:`NEUTRAL_TONE_MAPPING`,5:`CUSTOM_TONE_MAPPING`};function al(e,t,n,r,i,o){let s=new ta(t,n,{type:e,depthBuffer:i,stencilBuffer:o,samples:r?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),c=null,l=null,u=null,d=new no;d.setAttribute(`position`,new S([-1,3,0,-1,-1,0,3,-1,0],3)),d.setAttribute(`uv`,new S([0,2,0,0,2,0],2));let f=new rt({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),p=new H(d,f),m=new a(-1,1,1,-1,0,1),g=null,_=null,v=!1,y,b=null,x=[],C=!1;this.setSize=function(e,t){s.setSize(e,t),c!==null&&c.setSize(e,t),l!==null&&l.setSize(e,t);for(let n=0;n<x.length;n++){let r=x[n];r.setSize&&r.setSize(e,t)}},this.setEffects=function(e){x=e,C=x.length>0&&x[0].isRenderPass===!0;let t=s.width,n=s.height;x.length>0&&c===null&&(c=new ta(t,n,{type:lt,depthBuffer:!1,stencilBuffer:!1}),l=new ta(t,n,{type:lt,depthBuffer:!1,stencilBuffer:!1}));let r=i===!0&&x.some(e=>e.needsDepthTexture===!0);r!==(s.depthTexture!==null)&&(r===!0&&u===null&&(u=new le(t,n),o===!0&&(u.format=h,u.type=fi)),s.dispose(),s.depthTexture=r?u:null,s.resolveDepthBuffer=r,s.storeMultisampledDepthBuffer=r);for(let e=0;e<x.length;e++){let i=x[e];i.setSize&&i.setSize(t,n),r&&i.needsDepthTexture===!0&&i.setDepthTexture&&i.setDepthTexture(u)}},this.begin=function(e,t){if(v||e.toneMapping===0&&x.length===0)return!1;if(b=t,t!==null){let e=t.width,n=t.height;(s.width!==e||s.height!==n)&&this.setSize(e,n)}return C===!1&&e.setRenderTarget(s),y=e.toneMapping,e.toneMapping=0,!0},this.hasRenderPass=function(){return C},this.end=function(e,t){e.toneMapping=y,v=!0;let n=s,r=c;for(let i=0;i<x.length;i++){let a=x[i];a.enabled!==!1&&(a.render(e,r,n,t),a.needsSwap!==!1&&(n=r,r=r===c?l:c))}if(g!==e.outputColorSpace||_!==e.toneMapping){g=e.outputColorSpace,_=e.toneMapping,f.defines={},en.getTransfer(g)===`srgb`&&(f.defines.SRGB_TRANSFER=``);let t=il[_];t&&(f.defines[t]=``),f.needsUpdate=!0}f.uniforms.tDiffuse.value=n.texture,e.setRenderTarget(b),e.render(p,m),b=null,v=!1},this.isCompositing=function(){return v},this.dispose=function(){s.dispose(),c!==null&&c.dispose(),l!==null&&l.dispose(),d.dispose(),f.dispose()}}var ol=new ia,sl=new le(1,1),cl=new _o(1),ll=new uo,ul=new f,dl=new ln,fl=[],pl=[],ml=new Float32Array(16),hl=new Float32Array(9),gl=new Float32Array(4);function _l(e,t,n){let r=e[0];if(r<=0||r>0)return e;let i=t*n,a=fl[i];if(a===void 0&&(a=new Float32Array(i),fl[i]=a),t!==0){r.toArray(a,0);for(let r=1,i=0;r!==t;++r)i+=n,e[r].toArray(a,i)}return a}function eu(e,t){if(e.length!==t.length)return!1;for(let n=0,r=e.length;n<r;n++)if(e[n]!==t[n])return!1;return!0}function tu(e,t){for(let n=0,r=t.length;n<r;n++)e[n]=t[n]}function nu(e,t){let n=pl[t];n===void 0&&(n=new Int32Array(t),pl[t]=n);for(let r=0;r!==t;++r)n[r]=e.allocateTextureUnit();return n}function ru(e,t){let n=this.cache;n[0]!==t&&(e.uniform1f(this.addr,t),n[0]=t)}function iu(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2f(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(eu(n,t))return;e.uniform2fv(this.addr,t),tu(n,t)}}function au(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3f(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else if(t.r!==void 0)(n[0]!==t.r||n[1]!==t.g||n[2]!==t.b)&&(e.uniform3f(this.addr,t.r,t.g,t.b),n[0]=t.r,n[1]=t.g,n[2]=t.b);else{if(eu(n,t))return;e.uniform3fv(this.addr,t),tu(n,t)}}function ou(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4f(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(eu(n,t))return;e.uniform4fv(this.addr,t),tu(n,t)}}function su(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(eu(n,t))return;e.uniformMatrix2fv(this.addr,!1,t),tu(n,t)}else{if(eu(n,r))return;gl.set(r),e.uniformMatrix2fv(this.addr,!1,gl),tu(n,r)}}function cu(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(eu(n,t))return;e.uniformMatrix3fv(this.addr,!1,t),tu(n,t)}else{if(eu(n,r))return;hl.set(r),e.uniformMatrix3fv(this.addr,!1,hl),tu(n,r)}}function lu(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(eu(n,t))return;e.uniformMatrix4fv(this.addr,!1,t),tu(n,t)}else{if(eu(n,r))return;ml.set(r),e.uniformMatrix4fv(this.addr,!1,ml),tu(n,r)}}function uu(e,t){let n=this.cache;n[0]!==t&&(e.uniform1i(this.addr,t),n[0]=t)}function du(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2i(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(eu(n,t))return;e.uniform2iv(this.addr,t),tu(n,t)}}function fu(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3i(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(eu(n,t))return;e.uniform3iv(this.addr,t),tu(n,t)}}function pu(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4i(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(eu(n,t))return;e.uniform4iv(this.addr,t),tu(n,t)}}function mu(e,t){let n=this.cache;n[0]!==t&&(e.uniform1ui(this.addr,t),n[0]=t)}function hu(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2ui(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(eu(n,t))return;e.uniform2uiv(this.addr,t),tu(n,t)}}function gu(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3ui(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(eu(n,t))return;e.uniform3uiv(this.addr,t),tu(n,t)}}function _u(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4ui(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(eu(n,t))return;e.uniform4uiv(this.addr,t),tu(n,t)}}function ed(e){return e.version===0&&(e.compareFunction=519,e.needsUpdate=!0),e}function td(e,t,n){let r=this.cache,i=n.allocateTextureUnit(),a;r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),a=this.type===e.SAMPLER_2D_SHADOW?ed(sl):ol,n.setTexture2D(t||a,i)}function nd(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture3D(t||ul,i)}function rd(e,t,n){let r=this.cache,i=n.allocateTextureUnit(),a;r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),a=this.type===e.SAMPLER_CUBE_SHADOW?ed(cl):dl,n.setTextureCube(t||a,i)}function id(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture2DArray(t||ll,i)}function ad(e){switch(e){case 5126:return ru;case 35664:return iu;case 35665:return au;case 35666:return ou;case 35674:return su;case 35675:return cu;case 35676:return lu;case 5124:case 35670:return uu;case 35667:case 35671:return du;case 35668:case 35672:return fu;case 35669:case 35673:return pu;case 5125:return mu;case 36294:return hu;case 36295:return gu;case 36296:return _u;case 35678:case 36198:case 36298:case 36306:case 35682:return td;case 35679:case 36299:case 36307:return nd;case 35680:case 36300:case 36308:case 36293:return rd;case 36289:case 36303:case 36311:case 36292:return id}}function od(e,t){e.uniform1fv(this.addr,t)}function sd(e,t){let n=_l(t,this.size,2);e.uniform2fv(this.addr,n)}function cd(e,t){let n=_l(t,this.size,3);e.uniform3fv(this.addr,n)}function ld(e,t){let n=_l(t,this.size,4);e.uniform4fv(this.addr,n)}function ud(e,t){let n=_l(t,this.size,4);e.uniformMatrix2fv(this.addr,!1,n)}function dd(e,t){let n=_l(t,this.size,9);e.uniformMatrix3fv(this.addr,!1,n)}function fd(e,t){let n=_l(t,this.size,16);e.uniformMatrix4fv(this.addr,!1,n)}function pd(e,t){e.uniform1iv(this.addr,t)}function md(e,t){e.uniform2iv(this.addr,t)}function hd(e,t){e.uniform3iv(this.addr,t)}function gd(e,t){e.uniform4iv(this.addr,t)}function _d(e,t){e.uniform1uiv(this.addr,t)}function ef(e,t){e.uniform2uiv(this.addr,t)}function tf(e,t){e.uniform3uiv(this.addr,t)}function nf(e,t){e.uniform4uiv(this.addr,t)}function rf(e,t,n){let r=this.cache,i=t.length,a=nu(n,i),o;eu(r,a)||(e.uniform1iv(this.addr,a),tu(r,a)),o=this.type===e.SAMPLER_2D_SHADOW?ed(sl):ol;for(let e=0;e!==i;++e)n.setTexture2D(t[e]||o,a[e])}function af(e,t,n){let r=this.cache,i=t.length,a=nu(n,i);eu(r,a)||(e.uniform1iv(this.addr,a),tu(r,a));for(let e=0;e!==i;++e)n.setTexture3D(t[e]||ul,a[e])}function of(e,t,n){let r=this.cache,i=t.length,a=nu(n,i),o;eu(r,a)||(e.uniform1iv(this.addr,a),tu(r,a)),o=this.type===e.SAMPLER_CUBE_SHADOW?ed(cl):dl;for(let e=0;e!==i;++e)n.setTextureCube(t[e]||o,a[e])}function sf(e,t,n){let r=this.cache,i=t.length,a=nu(n,i);eu(r,a)||(e.uniform1iv(this.addr,a),tu(r,a));for(let e=0;e!==i;++e)n.setTexture2DArray(t[e]||ll,a[e])}function cf(e){switch(e){case 5126:return od;case 35664:return sd;case 35665:return cd;case 35666:return ld;case 35674:return ud;case 35675:return dd;case 35676:return fd;case 5124:case 35670:return pd;case 35667:case 35671:return md;case 35668:case 35672:return hd;case 35669:case 35673:return gd;case 5125:return _d;case 36294:return ef;case 36295:return tf;case 36296:return nf;case 35678:case 36198:case 36298:case 36306:case 35682:return rf;case 35679:case 36299:case 36307:return af;case 35680:case 36300:case 36308:case 36293:return of;case 36289:case 36303:case 36311:case 36292:return sf}}var lf=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=ad(t.type)}},uf=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=cf(t.type)}},df=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let r=this.seq;for(let i=0,a=r.length;i!==a;++i){let a=r[i];a.setValue(e,t[a.id],n)}}},ff=/(\w+)(\])?(\[|\.)?/g;function pf(e,t){e.seq.push(t),e.map[t.id]=t}function mf(e,t,n){let r=e.name,i=r.length;for(ff.lastIndex=0;;){let a=ff.exec(r),o=ff.lastIndex,s=a[1],c=a[2]===`]`,l=a[3];if(c&&(s|=0),l===void 0||l===`[`&&o+2===i){pf(n,l===void 0?new lf(s,e,t):new uf(s,e,t));break}{let e=n.map[s];e===void 0&&(e=new df(s),pf(n,e)),n=e}}}var hf=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let r=0;r<n;++r){let n=e.getActiveUniform(t,r);mf(n,e.getUniformLocation(t,n.name),this)}let r=[],i=[];for(let t of this.seq)t.type===e.SAMPLER_2D_SHADOW||t.type===e.SAMPLER_CUBE_SHADOW||t.type===e.SAMPLER_2D_ARRAY_SHADOW?r.push(t):i.push(t);r.length>0&&(this.seq=r.concat(i))}setValue(e,t,n,r){let i=this.map[t];i!==void 0&&i.setValue(e,n,r)}setOptional(e,t,n){let r=t[n];r!==void 0&&this.setValue(e,n,r)}static upload(e,t,n,r){for(let i=0,a=t.length;i!==a;++i){let a=t[i],o=n[a.id];o.needsUpdate!==!1&&a.setValue(e,o.value,r)}}static seqWithValue(e,t){let n=[];for(let r=0,i=e.length;r!==i;++r){let i=e[r];i.id in t&&n.push(i)}return n}};function gf(e,t,n){let r=e.createShader(t);return e.shaderSource(r,n),e.compileShader(r),r}var _f=37297,ep=0;function tp(e,t){let n=e.split(`
`),r=[],i=Math.max(t-6,0),a=Math.min(t+6,n.length);for(let e=i;e<a;e++){let i=e+1;r.push(`${i===t?`>`:` `} ${i}: ${n[e]}`)}return r.join(`
`)}var np=new G;function rp(e){en._getMatrix(np,en.workingColorSpace,e);let t=`mat3( ${np.elements.map(e=>e.toFixed(4))} )`;switch(en.getTransfer(e)){case ro:return[t,`LinearTransferOETF`];case N:return[t,`sRGBTransferOETF`];default:return L(`WebGLProgram: Unsupported color space: `,e),[t,`LinearTransferOETF`]}}function ip(e,t,n){let r=e.getShaderParameter(t,e.COMPILE_STATUS),i=(e.getShaderInfoLog(t)||``).trim();if(r&&i===``)return``;let a=/ERROR: 0:(\d+)/.exec(i);if(a){let r=parseInt(a[1]);return n.toUpperCase()+`

`+i+`

`+tp(e.getShaderSource(t),r)}return i}var ap={1:`Linear`,2:`Reinhard`,3:`Cineon`,4:`ACESFilmic`,6:`AgX`,7:`Neutral`,5:`Custom`},op=new K;function sp(e){let t=[];for(let n in e){let r=e[n];r!==!1&&t.push(`#define `+n+` `+r)}return t.join(`
`)}function cp(e,t){let n={},r=e.getProgramParameter(t,e.ACTIVE_ATTRIBUTES);for(let i=0;i<r;i++){let r=e.getActiveAttrib(t,i),a=r.name,o=1;r.type===e.FLOAT_MAT2&&(o=2),r.type===e.FLOAT_MAT3&&(o=3),r.type===e.FLOAT_MAT4&&(o=4),n[a]={type:r.type,location:e.getAttribLocation(t,a),locationSize:o}}return n}function lp(e){return e!==``}function up(e,t){let n=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return e.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,n).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function dp(e,t){return e.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var fp=/^[ \t]*#include +<([\w\d./]+)>/gm;function pp(e){return e.replace(fp,mp)}function mp(e,t){let n=J[t];if(n===void 0)throw Error(`THREE.WebGLProgram: Can not resolve #include <`+t+`>`);return pp(n)}var hp=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function gp(e){return e.replace(hp,_p)}function _p(e,t,n,r){let i=``;for(let e=parseInt(t);e<parseInt(n);e++)i+=r.replace(/\[\s*i\s*\]/g,`[ `+e+` ]`).replace(/UNROLLED_LOOP_INDEX/g,e);return i}function em(e){let t=`precision ${e.precision} float;
	precision ${e.precision} int;
	precision ${e.precision} sampler2D;
	precision ${e.precision} samplerCube;
	precision ${e.precision} sampler3D;
	precision ${e.precision} sampler2DArray;
	precision ${e.precision} sampler2DShadow;
	precision ${e.precision} samplerCubeShadow;
	precision ${e.precision} sampler2DArrayShadow;
	precision ${e.precision} isampler2D;
	precision ${e.precision} isampler3D;
	precision ${e.precision} isamplerCube;
	precision ${e.precision} isampler2DArray;
	precision ${e.precision} usampler2D;
	precision ${e.precision} usampler3D;
	precision ${e.precision} usamplerCube;
	precision ${e.precision} usampler2DArray;
	`;return e.precision===`highp`?t+=`
#define HIGH_PRECISION`:e.precision===`mediump`?t+=`
#define MEDIUM_PRECISION`:e.precision===`lowp`&&(t+=`
#define LOW_PRECISION`),t}var tm={1:`SHADOWMAP_TYPE_PCF`,3:`SHADOWMAP_TYPE_VSM`},nm={302:`ENVMAP_MODE_REFRACTION`},rm={0:`ENVMAP_BLENDING_MULTIPLY`,1:`ENVMAP_BLENDING_MIX`,2:`ENVMAP_BLENDING_ADD`};function im(e,t,n,r){let i=e.getContext(),a=n.defines,o=n.vertexShader,s=n.fragmentShader,c=function(e){return tm[e.shadowMapType]||`SHADOWMAP_TYPE_BASIC`}(n),l=n.envMapPMREM===!0?`ENVMAP_TYPE_PMREM`:`ENVMAP_TYPE_CUBE`,u=n.envMap===!1?`ENVMAP_MODE_REFLECTION`:nm[n.envMapMode]||`ENVMAP_MODE_REFLECTION`,d=n.envMap===!1?`ENVMAP_BLENDING_NONE`:rm[n.combine]||`ENVMAP_BLENDING_NONE`,f=[n.extensionClipCullDistance?`#extension GL_ANGLE_clip_cull_distance : require`:``,n.extensionMultiDraw?`#extension GL_ANGLE_multi_draw : require`:``].filter(lp).join(`
`),p=sp(a),m=i.createProgram(),h,g,_=n.glslVersion?`#version `+n.glslVersion+`
`:``;n.isRawShaderMaterial?((h=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p].filter(lp).join(`
`)).length>0&&(h+=`
`),(g=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p].filter(lp).join(`
`)).length>0&&(g+=`
`)):(h=[em(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p,n.extensionClipCullDistance?`#define USE_CLIP_DISTANCE`:``,n.batching?`#define USE_BATCHING`:``,n.batchingColor?`#define USE_BATCHING_COLOR`:``,n.instancing?`#define USE_INSTANCING`:``,n.instancingColor?`#define USE_INSTANCING_COLOR`:``,n.instancingMorph?`#define USE_INSTANCING_MORPH`:``,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.map?`#define USE_MAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+u:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.displacementMap?`#define USE_DISPLACEMENTMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.diffuseRoughnessMap?`#define USE_DIFFUSE_ROUGHNESSMAP`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.mapUv?`#define MAP_UV `+n.mapUv:``,n.alphaMapUv?`#define ALPHAMAP_UV `+n.alphaMapUv:``,n.lightMapUv?`#define LIGHTMAP_UV `+n.lightMapUv:``,n.aoMapUv?`#define AOMAP_UV `+n.aoMapUv:``,n.emissiveMapUv?`#define EMISSIVEMAP_UV `+n.emissiveMapUv:``,n.bumpMapUv?`#define BUMPMAP_UV `+n.bumpMapUv:``,n.normalMapUv?`#define NORMALMAP_UV `+n.normalMapUv:``,n.displacementMapUv?`#define DISPLACEMENTMAP_UV `+n.displacementMapUv:``,n.metalnessMapUv?`#define METALNESSMAP_UV `+n.metalnessMapUv:``,n.roughnessMapUv?`#define ROUGHNESSMAP_UV `+n.roughnessMapUv:``,n.anisotropyMapUv?`#define ANISOTROPYMAP_UV `+n.anisotropyMapUv:``,n.clearcoatMapUv?`#define CLEARCOATMAP_UV `+n.clearcoatMapUv:``,n.clearcoatNormalMapUv?`#define CLEARCOAT_NORMALMAP_UV `+n.clearcoatNormalMapUv:``,n.clearcoatRoughnessMapUv?`#define CLEARCOAT_ROUGHNESSMAP_UV `+n.clearcoatRoughnessMapUv:``,n.diffuseRoughnessMapUv?`#define DIFFUSE_ROUGHNESSMAP_UV `+n.diffuseRoughnessMapUv:``,n.iridescenceMapUv?`#define IRIDESCENCEMAP_UV `+n.iridescenceMapUv:``,n.iridescenceThicknessMapUv?`#define IRIDESCENCE_THICKNESSMAP_UV `+n.iridescenceThicknessMapUv:``,n.sheenColorMapUv?`#define SHEEN_COLORMAP_UV `+n.sheenColorMapUv:``,n.sheenRoughnessMapUv?`#define SHEEN_ROUGHNESSMAP_UV `+n.sheenRoughnessMapUv:``,n.specularMapUv?`#define SPECULARMAP_UV `+n.specularMapUv:``,n.specularColorMapUv?`#define SPECULAR_COLORMAP_UV `+n.specularColorMapUv:``,n.specularIntensityMapUv?`#define SPECULAR_INTENSITYMAP_UV `+n.specularIntensityMapUv:``,n.transmissionMapUv?`#define TRANSMISSIONMAP_UV `+n.transmissionMapUv:``,n.thicknessMapUv?`#define THICKNESSMAP_UV `+n.thicknessMapUv:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexNormals?`#define HAS_NORMAL`:``,n.vertexColors?`#define USE_COLOR`:``,n.vertexAlphas?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.flatShading?`#define FLAT_SHADED`:``,n.skinning?`#define USE_SKINNING`:``,n.morphTargets?`#define USE_MORPHTARGETS`:``,n.morphNormals&&n.flatShading===!1?`#define USE_MORPHNORMALS`:``,n.morphColors?`#define USE_MORPHCOLORS`:``,n.morphTargetsCount>0?`#define MORPHTARGETS_TEXTURE_STRIDE `+n.morphTextureStride:``,n.morphTargetsCount>0?`#define MORPHTARGETS_COUNT `+n.morphTargetsCount:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.sizeAttenuation?`#define USE_SIZEATTENUATION`:``,n.numLightProbes>0?`#define USE_LIGHT_PROBES`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 modelMatrix;`,`uniform mat4 modelViewMatrix;`,`uniform mat4 projectionMatrix;`,`uniform mat4 viewMatrix;`,`uniform mat3 normalMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,`#ifdef USE_INSTANCING`,`	attribute mat4 instanceMatrix;`,`#endif`,`#ifdef USE_INSTANCING_COLOR`,`	attribute vec3 instanceColor;`,`#endif`,`#ifdef USE_INSTANCING_MORPH`,`	uniform sampler2D morphTexture;`,`#endif`,`attribute vec3 position;`,`attribute vec3 normal;`,`attribute vec2 uv;`,`#ifdef USE_UV1`,`	attribute vec2 uv1;`,`#endif`,`#ifdef USE_UV2`,`	attribute vec2 uv2;`,`#endif`,`#ifdef USE_UV3`,`	attribute vec2 uv3;`,`#endif`,`#ifdef USE_TANGENT`,`	attribute vec4 tangent;`,`#endif`,`#if defined( USE_COLOR_ALPHA )`,`	attribute vec4 color;`,`#elif defined( USE_COLOR )`,`	attribute vec3 color;`,`#endif`,`#ifdef USE_SKINNING`,`	attribute vec4 skinIndex;`,`	attribute vec4 skinWeight;`,`#endif`,`
`].filter(lp).join(`
`),g=[em(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.alphaToCoverage?`#define ALPHA_TO_COVERAGE`:``,n.map?`#define USE_MAP`:``,n.matcap?`#define USE_MATCAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+l:``,n.envMap?`#define `+u:``,n.envMap?`#define `+d:``,n.envMapPMREM?`#define ENVMAP_MAX_LOD `+n.envMapMaxLod+`.0`:``,n.envMapPMREM?`#define ENVMAP_SIZE `+n.envMapSize+`.0`:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.packedNormalMap?`#define USE_PACKED_NORMALMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoat?`#define USE_CLEARCOAT`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.diffuseRoughness?`#define USE_DIFFUSE_ROUGHNESS`:``,n.diffuseRoughnessMap?`#define USE_DIFFUSE_ROUGHNESSMAP`:``,n.dispersion?`#define USE_DISPERSION`:``,n.retroreflection?`#define USE_RETROREFLECTION`:``,n.iridescence?`#define USE_IRIDESCENCE`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaTest?`#define USE_ALPHATEST`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.sheen?`#define USE_SHEEN`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexColors||n.instancingColor?`#define USE_COLOR`:``,n.vertexAlphas||n.batchingColor?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.gradientMap?`#define USE_GRADIENTMAP`:``,n.flatShading?`#define FLAT_SHADED`:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.premultipliedAlpha?`#define PREMULTIPLIED_ALPHA`:``,n.numLightProbes>0?`#define USE_LIGHT_PROBES`:``,n.decodeVideoTexture?`#define DECODE_VIDEO_TEXTURE`:``,n.decodeVideoTextureEmissive?`#define DECODE_VIDEO_TEXTURE_EMISSIVE`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 viewMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,n.toneMapping===0?``:`#define TONE_MAPPING`,n.toneMapping===0?``:J.tonemapping_pars_fragment,n.toneMapping===0?``:function(e,t){let n=ap[t];return n===void 0?(L(`WebGLProgram: Unsupported toneMapping:`,t),`vec3 toneMapping( vec3 color ) { return LinearToneMapping( color ); }`):`vec3 toneMapping( vec3 color ) { return `+n+`ToneMapping( color ); }`}(`toneMapping`,n.toneMapping),n.dithering?`#define DITHERING`:``,n.opaque?`#define OPAQUE`:``,J.colorspace_pars_fragment,function(e,t){let n=rp(t);return[`vec4 ${e}( vec4 value ) {`,`	return ${n[1]}( vec4( ${n[0]} * value.rgb, value.a ) );`,`}`].join(`
`)}(`linearToOutputTexel`,n.outputColorSpace),(en.getLuminanceCoefficients(op),[`float luminance( const in vec3 rgb ) {`,`	const vec3 weights = vec3( ${op.x.toFixed(4)}, ${op.y.toFixed(4)}, ${op.z.toFixed(4)} );`,`	return dot( weights, rgb );`,`}`].join(`
`)),n.useDepthPacking?`#define DEPTH_PACKING `+n.depthPacking:``,`
`].filter(lp).join(`
`)),o=pp(o),o=up(o,n),o=dp(o,n),s=pp(s),s=up(s,n),s=dp(s,n),o=gp(o),s=gp(s),n.isRawShaderMaterial!==!0&&(_=`#version 300 es
`,h=[f,`#define attribute in`,`#define varying out`,`#define texture2D texture`].join(`
`)+`
`+h,g=[`#define varying in`,n.glslVersion===`300 es`?``:`layout(location = 0) out highp vec4 pc_fragColor;`,n.glslVersion===`300 es`?``:`#define gl_FragColor pc_fragColor`,`#define gl_FragDepthEXT gl_FragDepth`,`#define texture2D texture`,`#define textureCube texture`,`#define texture2DProj textureProj`,`#define texture2DLodEXT textureLod`,`#define texture2DProjLodEXT textureProjLod`,`#define textureCubeLodEXT textureLod`,`#define texture2DGradEXT textureGrad`,`#define texture2DProjGradEXT textureProjGrad`,`#define textureCubeGradEXT textureGrad`].join(`
`)+`
`+g);let v=_+h+o,y=_+g+s,b=gf(i,i.VERTEX_SHADER,v),x=gf(i,i.FRAGMENT_SHADER,y);i.attachShader(m,b),i.attachShader(m,x),n.index0AttributeName===void 0?n.hasPositionAttribute===!0&&i.bindAttribLocation(m,0,`position`):i.bindAttribLocation(m,0,n.index0AttributeName),i.linkProgram(m);function S(t){if(e.debug.checkShaderErrors){let n=i.getProgramInfoLog(m)||``,r=i.getShaderInfoLog(b)||``,a=i.getShaderInfoLog(x)||``,o=n.trim(),s=r.trim(),c=a.trim(),l=!0,u=!0;if(i.getProgramParameter(m,i.LINK_STATUS)===!1){if(l=!1,typeof e.debug.onShaderError==`function`)e.debug.onShaderError(i,m,b,x);else{let e=ip(i,b,`vertex`),n=ip(i,x,`fragment`);ao(`WebGLProgram: Shader Error `+i.getError()+` - VALIDATE_STATUS `+i.getProgramParameter(m,i.VALIDATE_STATUS)+`

Material Name: `+t.name+`
Material Type: `+t.type+`

Program Info Log: `+o+`
`+e+`
`+n)}}else o===``?(s===``||c===``)&&(u=!1):L(`WebGLProgram: Program Info Log:`,o);u&&(t.diagnostics={runnable:l,programLog:o,vertexShader:{log:s,prefix:h},fragmentShader:{log:c,prefix:g}})}i.deleteShader(b),i.deleteShader(x),C=new hf(i,m),w=cp(i,m)}let C;this.getUniforms=function(){return C===void 0&&S(this),C};let w;this.getAttributes=function(){return w===void 0&&S(this),w};let T=n.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return T===!1&&(T=i.getProgramParameter(m,_f)),T},this.destroy=function(){r.releaseStatesOfProgram(this),i.deleteProgram(m),this.program=void 0},this.type=n.shaderType,this.name=n.shaderName,this.id=ep++,this.cacheKey=t,this.usedTimes=1,this.program=m,this.vertexShader=b,this.fragmentShader=x,this}var am=0,om=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,n){let r=this._getShaderCacheForMaterial(e);return r.has(t)===!1&&(r.add(t),t.usedTimes++),r.has(n)===!1&&(r.add(n),n.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let e of t)e.usedTimes--,e.usedTimes===0&&this.shaderCache.delete(e.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new sm(e),t.set(e,n)),n}},sm=class{constructor(e){this.id=am++,this.code=e,this.usedTimes=0}};function cm(t,n,r,i,a,o){let s=new _a,c=new om,l=new Set,u=[],d=new Map,f=i.logarithmicDepthBuffer,p={MeshDepthMaterial:`depth`,MeshDistanceMaterial:`distance`,MeshNormalMaterial:`normal`,MeshBasicMaterial:`basic`,MeshLambertMaterial:`lambert`,MeshPhongMaterial:`phong`,MeshToonMaterial:`toon`,MeshStandardMaterial:`physical`,MeshPhysicalMaterial:`physical`,MeshMatcapMaterial:`matcap`,LineBasicMaterial:`basic`,LineDashedMaterial:`dashed`,PointsMaterial:`points`,ShadowMaterial:`shadow`,SpriteMaterial:`sprite`};function m(e){return l.add(e),e===0?`uv`:`uv${e}`}function h(e,t){e.push(t.precision),e.push(t.outputColorSpace),e.push(t.envMapMode),e.push(t.envMapPMREM),e.push(t.envMapMaxLod),e.push(t.envMapSize),e.push(t.mapUv),e.push(t.alphaMapUv),e.push(t.lightMapUv),e.push(t.aoMapUv),e.push(t.bumpMapUv),e.push(t.normalMapUv),e.push(t.displacementMapUv),e.push(t.emissiveMapUv),e.push(t.metalnessMapUv),e.push(t.roughnessMapUv),e.push(t.anisotropyMapUv),e.push(t.clearcoatMapUv),e.push(t.clearcoatNormalMapUv),e.push(t.clearcoatRoughnessMapUv),e.push(t.diffuseRoughnessMapUv),e.push(t.iridescenceMapUv),e.push(t.iridescenceThicknessMapUv),e.push(t.sheenColorMapUv),e.push(t.sheenRoughnessMapUv),e.push(t.specularMapUv),e.push(t.specularColorMapUv),e.push(t.specularIntensityMapUv),e.push(t.transmissionMapUv),e.push(t.thicknessMapUv),e.push(t.combine),e.push(t.fogExp2),e.push(t.sizeAttenuation),e.push(t.morphTargetsCount),e.push(t.numSunLights),e.push(t.numDirLights),e.push(t.numPointLights),e.push(t.numSpotLights),e.push(t.numSpotLightMaps),e.push(t.numHemiLights),e.push(t.numRectAreaLights),e.push(t.numSunLightShadows),e.push(t.numDirLightShadows),e.push(t.numPointLightShadows),e.push(t.numSpotLightShadows),e.push(t.numSpotLightShadowsWithMaps),e.push(t.numLightProbes),e.push(t.numLightProbeGrids),e.push(t.shadowMapType),e.push(t.toneMapping),e.push(t.numClippingPlanes),e.push(t.numClipIntersection),e.push(t.depthPacking)}function g(e,t){s.disableAll(),t.instancing&&s.enable(0),t.instancingColor&&s.enable(1),t.instancingMorph&&s.enable(2),t.matcap&&s.enable(3),t.envMap&&s.enable(4),t.normalMapObjectSpace&&s.enable(5),t.normalMapTangentSpace&&s.enable(6),t.clearcoat&&s.enable(7),t.iridescence&&s.enable(8),t.alphaTest&&s.enable(9),t.vertexColors&&s.enable(10),t.vertexAlphas&&s.enable(11),t.vertexUv1s&&s.enable(12),t.vertexUv2s&&s.enable(13),t.vertexUv3s&&s.enable(14),t.vertexTangents&&s.enable(15),t.anisotropy&&s.enable(16),t.alphaHash&&s.enable(17),t.batching&&s.enable(18),t.dispersion&&s.enable(19),t.retroreflection&&s.enable(24),t.diffuseRoughness&&s.enable(25),t.batchingColor&&s.enable(20),t.gradientMap&&s.enable(21),t.packedNormalMap&&s.enable(22),t.vertexNormals&&s.enable(23),e.push(s.mask),s.disableAll(),t.fog&&s.enable(0),t.useFog&&s.enable(1),t.flatShading&&s.enable(2),t.logarithmicDepthBuffer&&s.enable(3),t.reversedDepthBuffer&&s.enable(4),t.skinning&&s.enable(5),t.morphTargets&&s.enable(6),t.morphNormals&&s.enable(7),t.morphColors&&s.enable(8),t.premultipliedAlpha&&s.enable(9),t.shadowMapEnabled&&s.enable(10),t.doubleSided&&s.enable(11),t.flipSided&&s.enable(12),t.useDepthPacking&&s.enable(13),t.dithering&&s.enable(14),t.transmission&&s.enable(15),t.sheen&&s.enable(16),t.opaque&&s.enable(17),t.pointsUvs&&s.enable(18),t.decodeVideoTexture&&s.enable(19),t.decodeVideoTextureEmissive&&s.enable(20),t.alphaToCoverage&&s.enable(21),t.numLightProbeGrids>0&&s.enable(22),t.hasPositionAttribute&&s.enable(23),e.push(s.mask)}return{getParameters:function(e,a,s,u,d,h){var g;let _=u.fog,v=d.geometry,y=e.isMeshStandardMaterial||e.isMeshLambertMaterial||e.isMeshPhongMaterial?u.environment:null,b=e.isMeshStandardMaterial||e.isMeshLambertMaterial&&!e.envMap||e.isMeshPhongMaterial&&!e.envMap,x=n.get(e.envMap||y,b),S=p[e.type],C=i.precision;e.precision!==null&&(C=i.getMaxPrecision(e.precision))!==e.precision&&L(`WebGLProgram.getParameters:`,e.precision,`not supported, using`,C,`instead.`);let w=v.morphAttributes.position||v.morphAttributes.normal||v.morphAttributes.color,T=w===void 0?0:w.length,E=0,D,O,k,A;if(v.morphAttributes.position!==void 0&&(E=1),v.morphAttributes.normal!==void 0&&(E=2),v.morphAttributes.color!==void 0&&(E=3),S){let e=ss[S];D=e.vertexShader,O=e.fragmentShader}else{D=e.vertexShader,O=e.fragmentShader;let t=c.getVertexShaderStage(e),n=c.getFragmentShaderStage(e);c.update(e,t,n),k=t.id,A=n.id}let j=t.getRenderTarget(),ee=t.state.buffers.depth.getReversed(),te=d.isInstancedMesh===!0,M=d.isBatchedMesh===!0,ne=!!e.map,N=!!e.matcap,re=!!x,ie=re&&x.isPMREMTexture===!0,ae=!!e.aoMap,oe=!!e.lightMap,se=!!e.bumpMap&&e.wireframe===!1,P=!!e.normalMap,F=!!e.displacementMap,ce=!!e.emissiveMap,le=!!e.metalnessMap,ue=!!e.roughnessMap,de=e.anisotropy>0,fe=e.clearcoat>0,pe=e.diffuseRoughness>0,me=e.dispersion>0,he=e.retroreflectivity>0,ge=e.iridescence>0,_e=e.sheen>0,et=e.transmission>0,tt=de&&!!e.anisotropyMap,I=fe&&!!e.clearcoatMap,nt=fe&&!!e.clearcoatNormalMap,rt=fe&&!!e.clearcoatRoughnessMap,it=pe&&!!e.diffuseRoughnessMap,at=ge&&!!e.iridescenceMap,ot=ge&&!!e.iridescenceThicknessMap,st=_e&&!!e.sheenColorMap,ct=_e&&!!e.sheenRoughnessMap,lt=!!e.specularMap,R=!!e.specularColorMap,ut=!!e.specularIntensityMap,dt=et&&!!e.transmissionMap,ft=et&&!!e.thicknessMap,z=!!e.gradientMap,pt=!!e.alphaMap,B=e.alphaTest>0,V=!!e.alphaHash,mt=!!e.extensions,ht=0;e.toneMapped&&(j===null||j.isXRRenderTarget===!0)&&(ht=t.toneMapping);let gt=ie?x.isCompressedCubeTexture?x.image[0].mipmaps:x.mipmaps:null,_t={shaderID:S,shaderType:e.type,shaderName:e.name,vertexShader:D,fragmentShader:O,defines:e.defines,customVertexShaderID:k,customFragmentShaderID:A,isRawShaderMaterial:e.isRawShaderMaterial===!0,glslVersion:e.glslVersion,precision:C,batching:M,batchingColor:M&&d._colorsTexture!==null,instancing:te,instancingColor:te&&d.instanceColor!==null,instancingMorph:te&&d.morphTexture!==null,outputColorSpace:j===null?t.outputColorSpace:j.isXRRenderTarget===!0?j.texture.colorSpace:en.workingColorSpace,alphaToCoverage:!!e.alphaToCoverage,map:ne,matcap:N,envMap:re,envMapMode:re&&x.mapping,envMapPMREM:ie,envMapMaxLod:ie?gt.length-1:null,envMapSize:ie?gt[0].width:null,aoMap:ae,lightMap:oe,bumpMap:se,normalMap:P,displacementMap:F,emissiveMap:ce,normalMapObjectSpace:P&&e.normalMapType===1,normalMapTangentSpace:P&&e.normalMapType===0,packedNormalMap:P&&e.normalMapType===0&&((g=e.normalMap.format)===1030||g===37490||g===36285),metalnessMap:le,roughnessMap:ue,anisotropy:de,anisotropyMap:tt,clearcoat:fe,clearcoatMap:I,clearcoatNormalMap:nt,clearcoatRoughnessMap:rt,diffuseRoughness:pe,diffuseRoughnessMap:it,dispersion:me,retroreflection:he,iridescence:ge,iridescenceMap:at,iridescenceThicknessMap:ot,sheen:_e,sheenColorMap:st,sheenRoughnessMap:ct,specularMap:lt,specularColorMap:R,specularIntensityMap:ut,transmission:et,transmissionMap:dt,thicknessMap:ft,gradientMap:z,opaque:e.transparent===!1&&e.blending===1&&e.alphaToCoverage===!1,alphaMap:pt,alphaTest:B,alphaHash:V,combine:e.combine,mapUv:ne&&m(e.map.channel),aoMapUv:ae&&m(e.aoMap.channel),lightMapUv:oe&&m(e.lightMap.channel),bumpMapUv:se&&m(e.bumpMap.channel),normalMapUv:P&&m(e.normalMap.channel),displacementMapUv:F&&m(e.displacementMap.channel),emissiveMapUv:ce&&m(e.emissiveMap.channel),metalnessMapUv:le&&m(e.metalnessMap.channel),roughnessMapUv:ue&&m(e.roughnessMap.channel),anisotropyMapUv:tt&&m(e.anisotropyMap.channel),clearcoatMapUv:I&&m(e.clearcoatMap.channel),clearcoatNormalMapUv:nt&&m(e.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:rt&&m(e.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:it&&m(e.diffuseRoughnessMap.channel),iridescenceMapUv:at&&m(e.iridescenceMap.channel),iridescenceThicknessMapUv:ot&&m(e.iridescenceThicknessMap.channel),sheenColorMapUv:st&&m(e.sheenColorMap.channel),sheenRoughnessMapUv:ct&&m(e.sheenRoughnessMap.channel),specularMapUv:lt&&m(e.specularMap.channel),specularColorMapUv:R&&m(e.specularColorMap.channel),specularIntensityMapUv:ut&&m(e.specularIntensityMap.channel),transmissionMapUv:dt&&m(e.transmissionMap.channel),thicknessMapUv:ft&&m(e.thicknessMap.channel),alphaMapUv:pt&&m(e.alphaMap.channel),vertexTangents:!!v.attributes.tangent&&(P||de),vertexNormals:!!v.attributes.normal,vertexColors:e.vertexColors,vertexAlphas:e.vertexColors===!0&&!!v.attributes.color&&v.attributes.color.itemSize===4,pointsUvs:d.isPoints===!0&&!!v.attributes.uv&&(ne||pt),fog:!!_,useFog:e.fog===!0,fogExp2:!!_&&_.isFogExp2,flatShading:e.wireframe===!1&&(e.flatShading===!0||v.attributes.normal===void 0&&P===!1&&(e.isMeshLambertMaterial||e.isMeshPhongMaterial||e.isMeshStandardMaterial||e.isMeshPhysicalMaterial)),sizeAttenuation:e.sizeAttenuation===!0,logarithmicDepthBuffer:f,reversedDepthBuffer:ee,skinning:d.isSkinnedMesh===!0,hasPositionAttribute:v.attributes.position!==void 0,morphTargets:v.morphAttributes.position!==void 0,morphNormals:v.morphAttributes.normal!==void 0,morphColors:v.morphAttributes.color!==void 0,morphTargetsCount:T,morphTextureStride:E,numSunLights:a.sun.length,numDirLights:a.directional.length,numPointLights:a.point.length,numSpotLights:a.spot.length,numSpotLightMaps:a.spotLightMap.length,numRectAreaLights:a.rectArea.length,numHemiLights:a.hemi.length,numSunLightShadows:a.sunShadowMap.length,numDirLightShadows:a.directionalShadowMap.length,numPointLightShadows:a.pointShadowMap.length,numSpotLightShadows:a.spotShadowMap.length,numSpotLightShadowsWithMaps:a.numSpotLightShadowsWithMaps,numLightProbes:a.numLightProbes,numLightProbeGrids:h.filter(e=>e.texture!==null).length,numClippingPlanes:o.numPlanes,numClipIntersection:o.numIntersection,dithering:e.dithering,shadowMapEnabled:t.shadowMap.enabled&&s.length>0,shadowMapType:t.shadowMap.type,toneMapping:ht,decodeVideoTexture:ne&&e.map.isVideoTexture===!0&&en.getTransfer(e.map.colorSpace)===`srgb`,decodeVideoTextureEmissive:ce&&e.emissiveMap.isVideoTexture===!0&&en.getTransfer(e.emissiveMap.colorSpace)===`srgb`,premultipliedAlpha:e.premultipliedAlpha,doubleSided:e.side===2,flipSided:e.side===1,useDepthPacking:e.depthPacking>=0,depthPacking:e.depthPacking||0,index0AttributeName:e.index0AttributeName,extensionClipCullDistance:mt&&e.extensions.clipCullDistance===!0&&r.has(`WEBGL_clip_cull_distance`),extensionMultiDraw:(mt&&e.extensions.multiDraw===!0||M)&&r.has(`WEBGL_multi_draw`),rendererExtensionParallelShaderCompile:r.has(`KHR_parallel_shader_compile`),customProgramCacheKey:e.customProgramCacheKey()};return _t.vertexUv1s=l.has(1),_t.vertexUv2s=l.has(2),_t.vertexUv3s=l.has(3),l.clear(),_t},getProgramCacheKey:function(e){let n=[];if(e.shaderID?n.push(e.shaderID):(n.push(e.customVertexShaderID),n.push(e.customFragmentShaderID)),e.defines!==void 0)for(let t in e.defines)n.push(t),n.push(e.defines[t]);return e.isRawShaderMaterial===!1&&(h(n,e),g(n,e),n.push(t.outputColorSpace)),n.push(e.customProgramCacheKey),n.join()},getUniforms:function(t){let n=p[t.type],r;if(n){let t=ss[n];r=e.clone(t.uniforms)}else r=t.uniforms;return r},acquireProgram:function(e,n){let r=d.get(n);return r===void 0?(r=new im(t,n,e,a),u.push(r),d.set(n,r)):++r.usedTimes,r},releaseProgram:function(e){if(--e.usedTimes===0){let t=u.indexOf(e);u[t]=u[u.length-1],u.pop(),d.delete(e.cacheKey),e.destroy()}},releaseShaderCache:function(e){c.remove(e)},programs:u,dispose:function(){c.dispose()}}}function lm(){let e=new WeakMap;return{has:function(t){return e.has(t)},get:function(t){let n=e.get(t);return n===void 0&&(n={},e.set(t,n)),n},remove:function(t){e.delete(t)},update:function(t,n,r){e.get(t)[n]=r},dispose:function(){e=new WeakMap}}}function um(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.material.id===t.material.id?e.materialVariant===t.materialVariant?e.z===t.z?e.id-t.id:e.z-t.z:e.materialVariant-t.materialVariant:e.material.id-t.material.id:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function dm(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.z===t.z?e.id-t.id:t.z-e.z:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function fm(){let e=[],t=0,n=[],r=[],i=[];function a(e){let t=0;return e.isInstancedMesh&&(t+=2),e.isSkinnedMesh&&(t+=1),t}function o(n,r,i,o,s,c){let l=e[t];return l===void 0?(l={id:n.id,object:n,geometry:r,material:i,materialVariant:a(n),groupOrder:o,renderOrder:n.renderOrder,z:s,group:c},e[t]=l):(l.id=n.id,l.object=n,l.geometry=r,l.material=i,l.materialVariant=a(n),l.groupOrder=o,l.renderOrder=n.renderOrder,l.z=s,l.group=c),t++,l}return{opaque:n,transmissive:r,transparent:i,init:function(){t=0,n.length=0,r.length=0,i.length=0},push:function(e,t,a,s,c,l,u){u.reversedDepth===!0&&(c=-c);let d=o(e,t,a,s,c,l);a.transmission>0?r.push(d):a.transparent===!0?i.push(d):n.push(d)},unshift:function(e,t,a,s,c,l){let u=o(e,t,a,s,c,l);a.transmission>0?r.unshift(u):a.transparent===!0?i.unshift(u):n.unshift(u)},finish:function(){for(let n=t,r=e.length;n<r;n++){let t=e[n];if(t.id===null)break;t.id=null,t.object=null,t.geometry=null,t.material=null,t.group=null}},sort:function(e,t){n.length>1&&n.sort(e||um),r.length>1&&r.sort(t||dm),i.length>1&&i.sort(t||dm)}}}function pm(){let e=new WeakMap;return{get:function(t,n){let r=e.get(t),i;return r===void 0?(i=new fm,e.set(t,[i])):n>=r.length?(i=new fm,r.push(i)):i=r[n],i},dispose:function(){e=new WeakMap}}}function mm(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:n={direction:new K,color:new W};break;case`SpotLight`:n={position:new K,direction:new K,color:new W,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case`PointLight`:n={position:new K,color:new W,distance:0,decay:0};break;case`HemisphereLight`:n={direction:new K,skyColor:new W,groundColor:new W};break;case`RectAreaLight`:n={color:new W,position:new K,halfWidth:new K,halfHeight:new K}}return e[t.id]=n,n}}}function hm(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:case`SpotLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new U};break;case`PointLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new U,shadowCameraNear:1,shadowCameraFar:1e3}}return e[t.id]=n,n}}}var gm=0;function _m(e,t){return(t.castShadow?2:0)-(e.castShadow?2:0)+ +!!t.map-!!e.map}function eh(e){let t=new mm,n=hm(),r={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let e=0;e<9;e++)r.probe.push(new K);let i=new K,a=new sr,o=new sr;return{setup:function(i){let a=0,o=0,s=0;for(let e=0;e<9;e++)r.probe[e].set(0,0,0);let c=0,l=0,u=0,d=0,f=0,p=0,m=0,h=0,g=0,_=0,v=0,y=0,b=0,x=0;i.sort(_m);for(let e=0,S=i.length;e<S;e++){let S=i[e],C=S.color,w=S.intensity,T=S.distance,E=null;if(S.shadow&&S.shadow.map&&(E=S.shadow.map.texture.format===1030?S.shadow.map.texture:S.shadow.map.depthTexture||S.shadow.map.texture),S.isAmbientLight)a+=C.r*w,o+=C.g*w,s+=C.b*w;else if(S.isLightProbe){for(let e=0;e<9;e++)r.probe[e].addScaledVector(S.sh.coefficients[e],w);x++}else if(S.isSunLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize.copy(e.mapSize).multiply(e.getFrameExtents()),r.sunShadow[l]=t,r.sunShadowMap[l]=E;let i=e.getViewportCount();for(let t=0;t<i;t++)r.sunShadowMatrix[u+t]=e.getMatrix(t),r.sunShadowCascade[u+t]=e._cascadeData[t];u+=i,l++}r.sun[c]=e,c++}else if(S.isDirectionalLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,r.directionalShadow[d]=t,r.directionalShadowMap[d]=E,r.directionalShadowMatrix[d]=S.shadow.matrix,g++}r.directional[d]=e,d++}else if(S.isSpotLight){let e=t.get(S);e.position.setFromMatrixPosition(S.matrixWorld),e.color.copy(C).multiplyScalar(w),e.distance=T,e.coneCos=Math.cos(S.angle),e.penumbraCos=Math.cos(S.angle*(1-S.penumbra)),e.decay=S.decay,r.spot[p]=e;let i=S.shadow;if(S.map&&(r.spotLightMap[y]=S.map,y++,i.updateMatrices(S),S.castShadow&&b++),r.spotLightMatrix[p]=i.matrix,S.castShadow){let e=n.get(S);e.shadowIntensity=i.intensity,e.shadowBias=i.bias,e.shadowNormalBias=i.normalBias,e.shadowRadius=i.radius,e.shadowMapSize=i.mapSize,r.spotShadow[p]=e,r.spotShadowMap[p]=E,v++}p++}else if(S.isRectAreaLight){let e=t.get(S);e.color.copy(C).multiplyScalar(w),e.halfWidth.set(S.width*.5,0,0),e.halfHeight.set(0,S.height*.5,0),r.rectArea[m]=e,m++}else if(S.isPointLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),e.distance=S.distance,e.decay=S.decay,S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,t.shadowCameraNear=e.camera.near,t.shadowCameraFar=e.camera.far,r.pointShadow[f]=t,r.pointShadowMap[f]=E,r.pointShadowMatrix[f]=S.shadow.matrix,_++}r.point[f]=e,f++}else if(S.isHemisphereLight){let e=t.get(S);e.skyColor.copy(S.color).multiplyScalar(w),e.groundColor.copy(S.groundColor).multiplyScalar(w),r.hemi[h]=e,h++}}m>0&&(e.has(`OES_texture_float_linear`)===!0?(r.rectAreaLTC1=Y.LTC_FLOAT_1,r.rectAreaLTC2=Y.LTC_FLOAT_2):(r.rectAreaLTC1=Y.LTC_HALF_1,r.rectAreaLTC2=Y.LTC_HALF_2)),r.ambient[0]=a,r.ambient[1]=o,r.ambient[2]=s;let S=r.hash;(S.sunLength!==c||S.directionalLength!==d||S.pointLength!==f||S.spotLength!==p||S.rectAreaLength!==m||S.hemiLength!==h||S.numSunShadows!==l||S.numDirectionalShadows!==g||S.numPointShadows!==_||S.numSpotShadows!==v||S.numSpotMaps!==y||S.numLightProbes!==x)&&(r.sun.length=c,r.directional.length=d,r.spot.length=p,r.rectArea.length=m,r.point.length=f,r.hemi.length=h,r.sunShadow.length=l,r.sunShadowMap.length=l,r.sunShadowMatrix.length=u,r.sunShadowCascade.length=u,r.directionalShadow.length=g,r.directionalShadowMap.length=g,r.directionalShadowMatrix.length=g,r.pointShadow.length=_,r.pointShadowMap.length=_,r.pointShadowMatrix.length=_,r.spotShadow.length=v,r.spotShadowMap.length=v,r.spotLightMatrix.length=v+y-b,r.spotLightMap.length=y,r.numSpotLightShadowsWithMaps=b,r.numLightProbes=x,S.sunLength=c,S.directionalLength=d,S.pointLength=f,S.spotLength=p,S.rectAreaLength=m,S.hemiLength=h,S.numSunShadows=l,S.numDirectionalShadows=g,S.numPointShadows=_,S.numSpotShadows=v,S.numSpotMaps=y,S.numLightProbes=x,r.version=gm++)},setupView:function(e,t){let n=0,s=0,c=0,l=0,u=0,d=0,f=t.matrixWorldInverse;for(let t=0,p=e.length;t<p;t++){let p=e[t];if(p.isSunLight){let e=r.sun[n];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),n++}else if(p.isDirectionalLight){let e=r.directional[s];e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),s++}else if(p.isSpotLight){let e=r.spot[l];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),l++}else if(p.isRectAreaLight){let e=r.rectArea[u];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),o.identity(),a.copy(p.matrixWorld),a.premultiply(f),o.extractRotation(a),e.halfWidth.set(p.width*.5,0,0),e.halfHeight.set(0,p.height*.5,0),e.halfWidth.applyMatrix4(o),e.halfHeight.applyMatrix4(o),u++}else if(p.isPointLight){let e=r.point[c];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),c++}else if(p.isHemisphereLight){let e=r.hemi[d];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),d++}}},state:r}}function th(e){let t=new eh(e),n=[],r=[],i=[],a={lightsArray:n,shadowsArray:r,lightProbeGridArray:i,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:function(e){a.camera=e,n.length=0,r.length=0,i.length=0},state:a,setupLights:function(){t.setup(n),i.sort((e,t)=>e.priority-t.priority||e.id-t.id)},setupLightsView:function(e){t.setupView(n,e)},pushLight:function(e){e.isLightProbeGrid?i.push(e):n.push(e)},pushShadow:function(e){r.push(e)}}}function nh(e){let t=new WeakMap;return{get:function(n,r=0){let i=t.get(n),a;return i===void 0?(a=new th(e),t.set(n,[a])):r>=i.length?(a=new th(e),i.push(a)):a=i[r],a},dispose:function(){t=new WeakMap}}}var rh=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,ih=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,ah=[new K(1,0,0),new K(-1,0,0),new K(0,1,0),new K(0,-1,0),new K(0,0,1),new K(0,0,-1)],oh=[new K(0,-1,0),new K(0,-1,0),new K(0,0,1),new K(0,0,-1),new K(0,-1,0),new K(0,-1,0)],sh=new sr,ch=new K,lh=new K;function uh(e,t,n){let r=new re,i=new U,a=new U,o=new to,s=new es,c=new un,l={},u=n.maxTextureSize,f={0:1,1:0,2:2},p=new ts({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new U},radius:{value:4}},vertexShader:rh,fragmentShader:ih}),m=p.clone();m.defines.HORIZONTAL_PASS=1;let h=new no;h.setAttribute(`position`,new ai(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let g=new H(h,p),_=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=1;let v=this.type;this.render=function(t,n,s){if(_.enabled===!1||_.autoUpdate===!1&&_.needsUpdate===!1||t.length===0)return;this.type===2&&(L(`WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead.`),this.type=1);let c=e.getRenderTarget(),l=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),p=e.state;p.setBlending(0),p.buffers.depth.getReversed()===!0?p.buffers.color.setClear(0,0,0,0):p.buffers.color.setClear(1,1,1,1),p.buffers.depth.setTest(!0),p.setScissorTest(!1);let m=v!==this.type;m&&n.traverse(function(e){e.material&&(Array.isArray(e.material)?e.material.forEach(e=>e.needsUpdate=!0):e.material.needsUpdate=!0)});for(let c=0,l=t.length;c<l;c++){let l=t[c],f=l.shadow;if(f===void 0){L(`WebGLShadowMap:`,l,`has no shadow.`);continue}if(f.autoUpdate===!1&&f.needsUpdate===!1)continue;i.copy(f.mapSize);let h=f.getFrameExtents();i.multiply(h),a.copy(f.mapSize),(i.x>u||i.y>u)&&(i.x>u&&(a.x=Math.floor(u/h.x),i.x=a.x*h.x,f.mapSize.x=a.x),i.y>u&&(a.y=Math.floor(u/h.y),i.y=a.y*h.y,f.mapSize.y=a.y));let g=e.state.buffers.depth.getReversed();if(f.camera._reversedDepth=g,f.map===null||m===!0){if(f.map!==null&&(f.map.depthTexture!==null&&(f.map.depthTexture.dispose(),f.map.depthTexture=null),f.map.dispose()),this.type===3){if(l.isPointLight){L(`WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.`);continue}f.map=new ta(i.x,i.y,{format:d,type:lt,minFilter:_i,magFilter:_i,generateMipmaps:!1}),f.map.texture.name=l.name+`.shadowMap`,f.map.depthTexture=new le(i.x,i.y,A),f.map.depthTexture.name=l.name+`.shadowMapDepth`,f.map.depthTexture.format=b,f.map.depthTexture.compareFunction=null,f.map.depthTexture.minFilter=at,f.map.depthTexture.magFilter=at}else l.isPointLight?(f.map=new gs(i.x),f.map.depthTexture=new _o(i.x,pr)):(f.map=new ta(i.x,i.y),f.map.depthTexture=new le(i.x,i.y,pr)),f.map.depthTexture.name=l.name+`.shadowMap`,f.map.depthTexture.format=b,this.type===1?(f.map.depthTexture.compareFunction=g?518:515,f.map.depthTexture.minFilter=_i,f.map.depthTexture.magFilter=_i):(f.map.depthTexture.compareFunction=null,f.map.depthTexture.minFilter=at,f.map.depthTexture.magFilter=at);f.camera.updateProjectionMatrix()}f.map.isWebGLCubeRenderTarget!==!0&&(f.map.width!==i.x||f.map.height!==i.y)&&f.map.setSize(i.x,i.y);let _=f.map.isWebGLCubeRenderTarget?6:f.getViewportCount();l.isPointLight!==!0&&f.updateMatrices(l,s);let v=f.camera.layers.mask&0xfffffffe?f.camera.layers:s.layers;for(let t=0;t<_;t++){let i=f.getCamera(t);if(l.isPointLight){let e=f.camera,n=f.matrix,r=l.distance||e.far;r!==e.far&&(e.far=r,e.updateProjectionMatrix()),ch.setFromMatrixPosition(l.matrixWorld),e.position.copy(ch),lh.copy(e.position),lh.add(ah[t]),e.up.copy(oh[t]),e.lookAt(lh),e.updateMatrixWorld(),n.makeTranslation(-ch.x,-ch.y,-ch.z),sh.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),f._frustum.setFromProjectionMatrix(sh,e.coordinateSystem,e.reversedDepth)}if(f.map.isWebGLCubeRenderTarget)e.setRenderTarget(f.map,t),e.clear();else{t===0&&(e.setRenderTarget(f.map),e.clear());let n=f.getViewport(t);o.set(a.x*n.x,a.y*n.y,a.x*n.z,a.y*n.w),p.viewport(o)}r=f.getFrustum(t),S(n,s,i,l,v,this.type)}f.isPointLightShadow!==!0&&this.type===3&&y(f,s),f.needsUpdate=!1}v=this.type,_.needsUpdate=!1,e.setRenderTarget(c,l,f)};function y(n,r){let a=t.update(g);p.defines.VSM_SAMPLES!==n.blurSamples&&(p.defines.VSM_SAMPLES=n.blurSamples,m.defines.VSM_SAMPLES=n.blurSamples,p.needsUpdate=!0,m.needsUpdate=!0),n.mapPass===null?n.mapPass=new ta(i.x,i.y,{format:d,type:lt}):(n.mapPass.width!==n.map.width||n.mapPass.height!==n.map.height)&&n.mapPass.setSize(n.map.width,n.map.height),p.uniforms.shadow_pass.value=n.map.depthTexture,p.uniforms.resolution.value.set(n.map.width,n.map.height),p.uniforms.radius.value=n.radius,e.setRenderTarget(n.mapPass),e.clear(),e.renderBufferDirect(r,null,a,p,g,null),m.uniforms.shadow_pass.value=n.mapPass.texture,m.uniforms.resolution.value.set(n.map.width,n.map.height),m.uniforms.radius.value=n.radius,e.setRenderTarget(n.map),e.clear(),e.renderBufferDirect(r,null,a,m,g,null)}function x(t,n,r,i){let a=null,o=r.isPointLight===!0?t.customDistanceMaterial:t.customDepthMaterial;if(o!==void 0)a=o;else if(a=r.isPointLight===!0?c:s,e.localClippingEnabled&&n.clipShadows===!0&&Array.isArray(n.clippingPlanes)&&n.clippingPlanes.length!==0||n.displacementMap&&n.displacementScale!==0||n.alphaMap&&n.alphaTest>0||n.map&&n.alphaTest>0||n.alphaToCoverage===!0){let e=a.uuid,t=n.uuid,r=l[e];r===void 0&&(r={},l[e]=r);let i=r[t];i===void 0&&(i=a.clone(),r[t]=i,n.addEventListener(`dispose`,C)),a=i}if(a.visible=n.visible,a.wireframe=n.wireframe,i===3?a.side=n.shadowSide===null?n.side:n.shadowSide:a.side=n.shadowSide===null?f[n.side]:n.shadowSide,a.alphaMap=n.alphaMap,a.alphaTest=n.alphaToCoverage===!0?.5:n.alphaTest,a.map=n.map,a.clipShadows=n.clipShadows,a.clippingPlanes=n.clippingPlanes,a.clipIntersection=n.clipIntersection,a.displacementMap=n.displacementMap,a.displacementScale=n.displacementScale,a.displacementBias=n.displacementBias,a.wireframeLinewidth=n.wireframeLinewidth,a.linewidth=n.linewidth,r.isPointLight===!0&&a.isMeshDistanceMaterial===!0){let t=e.properties.get(a);t.light=r}return a}function S(n,i,a,o,s,c){if(n.visible===!1)return;if(n.layers.test(s)&&(n.isMesh||n.isLine||n.isPoints)&&(n.castShadow||n.receiveShadow&&c===3)&&(!n.frustumCulled||n.intersectsFrustum(r))){n.modelViewMatrix.multiplyMatrices(a.matrixWorldInverse,n.matrixWorld);let r=t.update(n),s=n.material;if(Array.isArray(s)){let t=r.groups;for(let l=0,u=t.length;l<u;l++){let u=t[l],d=s[u.materialIndex];if(d&&d.visible){let t=x(n,d,o,c);n.onBeforeShadow(e,n,i,a,r,t,u),e.renderBufferDirect(a,null,r,t,n,u),n.onAfterShadow(e,n,i,a,r,t,u)}}}else if(s.visible){let t=x(n,s,o,c);n.onBeforeShadow(e,n,i,a,r,t,null),e.renderBufferDirect(a,null,r,t,n,null),n.onAfterShadow(e,n,i,a,r,t,null)}}let l=n.children;for(let e=0,t=l.length;e<t;e++)S(l[e],i,a,o,s,c)}function C(e){e.target.removeEventListener(`dispose`,C);for(let t in l){let n=l[t],r=e.target.uuid;r in n&&(n[r].dispose(),delete n[r])}}}function dh(e,t){let n=new function(){let t=!1,n=new to,r=null,i=new to(0,0,0,0);return{setMask:function(n){r!==n&&!t&&(e.colorMask(n,n,n,n),r=n)},setLocked:function(e){t=e},setClear:function(t,r,a,o,s){s===!0&&(t*=o,r*=o,a*=o),n.set(t,r,a,o),i.equals(n)===!1&&(e.clearColor(t,r,a,o),i.copy(n))},reset:function(){t=!1,r=null,i.set(-1,0,0,0)}}},i=new function(){let n=!1,i=!1,a=null,o=null,s=null;return{setReversed:function(e){if(i!==e){let n=t.get(`EXT_clip_control`);e?n.clipControlEXT(n.LOWER_LEFT_EXT,n.ZERO_TO_ONE_EXT):n.clipControlEXT(n.LOWER_LEFT_EXT,n.NEGATIVE_ONE_TO_ONE_EXT),i=e;let r=s;s=null,this.setClear(r)}},getReversed:function(){return i},setTest:function(t){t?P(e.DEPTH_TEST):F(e.DEPTH_TEST)},setMask:function(t){a!==t&&!n&&(e.depthMask(t),a=t)},setFunc:function(t){if(i&&(t=r[t]),o!==t){switch(t){case 0:e.depthFunc(e.NEVER);break;case 1:e.depthFunc(e.ALWAYS);break;case 2:e.depthFunc(e.LESS);break;case 3:e.depthFunc(e.LEQUAL);break;case 4:e.depthFunc(e.EQUAL);break;case 5:e.depthFunc(e.GEQUAL);break;case 6:e.depthFunc(e.GREATER);break;case 7:e.depthFunc(e.NOTEQUAL);break;default:e.depthFunc(e.LEQUAL)}o=t}},setLocked:function(e){n=e},setClear:function(t){s!==t&&(s=t,i&&(t=1-t),e.clearDepth(t))},reset:function(){n=!1,a=null,o=null,s=null,i=!1}}},a=new function(){let t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null;return{setTest:function(n){t||(n?P(e.STENCIL_TEST):F(e.STENCIL_TEST))},setMask:function(r){n!==r&&!t&&(e.stencilMask(r),n=r)},setFunc:function(t,n,o){(r!==t||i!==n||a!==o)&&(e.stencilFunc(t,n,o),r=t,i=n,a=o)},setOp:function(t,n,r){(o!==t||s!==n||c!==r)&&(e.stencilOp(t,n,r),o=t,s=n,c=r)},setLocked:function(e){t=e},setClear:function(t){l!==t&&(e.clearStencil(t),l=t)},reset:function(){t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null}}},o={},s=new WeakMap,c={},l={},u={},d=new WeakMap,f=[],p=null,m=!1,h=null,g=null,_=null,v=null,y=null,b=null,x=null,S=new W(0,0,0),C=0,w=!1,T=null,E=null,D=null,O=null,k=null,A=e.getParameter(e.MAX_COMBINED_TEXTURE_IMAGE_UNITS),j=!1,ee=0,te=e.getParameter(e.VERSION);te.indexOf(`WebGL`)===-1?te.indexOf(`OpenGL ES`)!==-1&&(ee=parseFloat(/^OpenGL ES (\d)/.exec(te)[1]),j=ee>=2):(ee=parseFloat(/^WebGL (\d)/.exec(te)[1]),j=ee>=1);let M=null,ne={},N=e.getParameter(e.SCISSOR_BOX),re=e.getParameter(e.VIEWPORT),ie=new to().fromArray(N),ae=new to().fromArray(re);function oe(t,n,r,i){let a=new Uint8Array(4),o=e.createTexture();e.bindTexture(t,o),e.texParameteri(t,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(t,e.TEXTURE_MAG_FILTER,e.NEAREST);for(let o=0;o<r;o++)t===e.TEXTURE_3D||t===e.TEXTURE_2D_ARRAY?e.texImage3D(n,0,e.RGBA,1,1,i,0,e.RGBA,e.UNSIGNED_BYTE,a):e.texImage2D(n+o,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,a);return o}let se={};se[e.TEXTURE_2D]=oe(e.TEXTURE_2D,e.TEXTURE_2D,1),se[e.TEXTURE_CUBE_MAP]=oe(e.TEXTURE_CUBE_MAP,e.TEXTURE_CUBE_MAP_POSITIVE_X,6),se[e.TEXTURE_2D_ARRAY]=oe(e.TEXTURE_2D_ARRAY,e.TEXTURE_2D_ARRAY,1,1),se[e.TEXTURE_3D]=oe(e.TEXTURE_3D,e.TEXTURE_3D,1,1),n.setClear(0,0,0,1),i.setClear(1),a.setClear(0),P(e.DEPTH_TEST),i.setFunc(3),de(!1),fe(1),P(e.CULL_FACE),ue(0);function P(t){c[t]!==!0&&(e.enable(t),c[t]=!0)}function F(t){c[t]!==!1&&(e.disable(t),c[t]=!1)}let ce={100:e.FUNC_ADD,101:e.FUNC_SUBTRACT,102:e.FUNC_REVERSE_SUBTRACT};ce[103]=e.MIN,ce[104]=e.MAX;let le={200:e.ZERO,201:e.ONE,202:e.SRC_COLOR,204:e.SRC_ALPHA,210:e.SRC_ALPHA_SATURATE,208:e.DST_COLOR,206:e.DST_ALPHA,203:e.ONE_MINUS_SRC_COLOR,205:e.ONE_MINUS_SRC_ALPHA,209:e.ONE_MINUS_DST_COLOR,207:e.ONE_MINUS_DST_ALPHA,211:e.CONSTANT_COLOR,212:e.ONE_MINUS_CONSTANT_COLOR,213:e.CONSTANT_ALPHA,214:e.ONE_MINUS_CONSTANT_ALPHA};function ue(t,n,r,i,a,o,s,c,l,u){if(t===0)m===!0&&(F(e.BLEND),m=!1);else if(m===!1&&(P(e.BLEND),m=!0),t!==5){if(t!==h||u!==w){if((g!==100||y!==100)&&(e.blendEquation(e.FUNC_ADD),g=100,y=100),u)switch(t){case 1:e.blendFuncSeparate(e.ONE,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFunc(e.ONE,e.ONE);break;case 3:e.blendFuncSeparate(e.ZERO,e.ONE_MINUS_SRC_COLOR,e.ZERO,e.ONE);break;case 4:e.blendFuncSeparate(e.DST_COLOR,e.ONE_MINUS_SRC_ALPHA,e.ZERO,e.ONE);break;default:ao(`WebGLState: Invalid blending: `,t)}else switch(t){case 1:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE,e.ONE,e.ONE);break;case 3:ao(`WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true`);break;case 4:ao(`WebGLState: MultiplyBlending requires material.premultipliedAlpha = true`);break;default:ao(`WebGLState: Invalid blending: `,t)}_=null,v=null,b=null,x=null,S.set(0,0,0),C=0,h=t,w=u}}else a||=n,o||=r,s||=i,(n!==g||a!==y)&&(e.blendEquationSeparate(ce[n],ce[a]),g=n,y=a),(r!==_||i!==v||o!==b||s!==x)&&(e.blendFuncSeparate(le[r],le[i],le[o],le[s]),_=r,v=i,b=o,x=s),(c.equals(S)===!1||l!==C)&&(e.blendColor(c.r,c.g,c.b,l),S.copy(c),C=l),h=t,w=!1}function de(t){T!==t&&(t?e.frontFace(e.CW):e.frontFace(e.CCW),T=t)}function fe(t){t===0?F(e.CULL_FACE):(P(e.CULL_FACE),t!==E&&(t===1?e.cullFace(e.BACK):t===2?e.cullFace(e.FRONT):e.cullFace(e.FRONT_AND_BACK))),E=t}function pe(t,n,r){t?(P(e.POLYGON_OFFSET_FILL),(O!==n||k!==r)&&(O=n,k=r,i.getReversed()&&(n=-n,r=-r),e.polygonOffset(n,r))):F(e.POLYGON_OFFSET_FILL)}return{buffers:{color:n,depth:i,stencil:a},enable:P,disable:F,bindFramebuffer:function(t,n){return u[t]!==n&&(e.bindFramebuffer(t,n),u[t]=n,t===e.DRAW_FRAMEBUFFER&&(u[e.FRAMEBUFFER]=n),t===e.FRAMEBUFFER&&(u[e.DRAW_FRAMEBUFFER]=n),!0)},drawBuffers:function(t,n){let r=f,i=!1;if(t){(r=d.get(n))===void 0&&(r=[],d.set(n,r));let a=t.textures;if(r.length!==a.length||r[0]!==e.COLOR_ATTACHMENT0){for(let t=0,n=a.length;t<n;t++)r[t]=e.COLOR_ATTACHMENT0+t;r.length=a.length,i=!0}}else r[0]!==e.BACK&&(r[0]=e.BACK,i=!0);i&&e.drawBuffers(r)},useProgram:function(t){return p!==t&&(e.useProgram(t),p=t,!0)},setBlending:ue,setMaterial:function(t,r){t.side===2?F(e.CULL_FACE):P(e.CULL_FACE);let o=t.side===1;r&&(o=!o),de(o),t.blending===1&&t.transparent===!1?ue(0):ue(t.blending,t.blendEquation,t.blendSrc,t.blendDst,t.blendEquationAlpha,t.blendSrcAlpha,t.blendDstAlpha,t.blendColor,t.blendAlpha,t.premultipliedAlpha),i.setFunc(t.depthFunc),i.setTest(t.depthTest),i.setMask(t.depthWrite),n.setMask(t.colorWrite);let s=t.stencilWrite;a.setTest(s),s&&(a.setMask(t.stencilWriteMask),a.setFunc(t.stencilFunc,t.stencilRef,t.stencilFuncMask),a.setOp(t.stencilFail,t.stencilZFail,t.stencilZPass)),pe(t.polygonOffset,t.polygonOffsetFactor,t.polygonOffsetUnits),t.alphaToCoverage===!0?P(e.SAMPLE_ALPHA_TO_COVERAGE):F(e.SAMPLE_ALPHA_TO_COVERAGE)},setFlipSided:de,setCullFace:fe,setLineWidth:function(t){t!==D&&(j&&e.lineWidth(t),D=t)},setPolygonOffset:pe,setScissorTest:function(t){t?P(e.SCISSOR_TEST):F(e.SCISSOR_TEST)},activeTexture:function(t){t===void 0&&(t=e.TEXTURE0+A-1),M!==t&&(e.activeTexture(t),M=t)},bindTexture:function(t,n,r){r===void 0&&(r=M===null?e.TEXTURE0+A-1:M);let i=ne[r];i===void 0&&(i={type:void 0,texture:void 0},ne[r]=i),(i.type!==t||i.texture!==n)&&(M!==r&&(e.activeTexture(r),M=r),e.bindTexture(t,n||se[t]),i.type=t,i.texture=n)},unbindTexture:function(){let t=ne[M];t!==void 0&&t.type!==void 0&&(e.bindTexture(t.type,null),t.type=void 0,t.texture=void 0)},compressedTexImage2D:function(){try{e.compressedTexImage2D(...arguments)}catch(e){ao(`WebGLState:`,e)}},compressedTexImage3D:function(){try{e.compressedTexImage3D(...arguments)}catch(e){ao(`WebGLState:`,e)}},texImage2D:function(){try{e.texImage2D(...arguments)}catch(e){ao(`WebGLState:`,e)}},texImage3D:function(){try{e.texImage3D(...arguments)}catch(e){ao(`WebGLState:`,e)}},pixelStorei:function(t,n){l[t]!==n&&(e.pixelStorei(t,n),l[t]=n)},getParameter:function(t){return l[t]===void 0?e.getParameter(t):l[t]},updateUBOMapping:function(t,n){let r=s.get(n);r===void 0&&(r=new WeakMap,s.set(n,r));let i=r.get(t);i===void 0&&(i=e.getUniformBlockIndex(n,t.name),e.uniformBlockBinding(n,i,i),r.set(t,i))},uniformBlockBinding:function(t,n,r){let i=s.get(n).get(t);o[i]!==r&&(e.bindBufferBase(e.UNIFORM_BUFFER,i,r),o[i]=r)},texStorage2D:function(){try{e.texStorage2D(...arguments)}catch(e){ao(`WebGLState:`,e)}},texStorage3D:function(){try{e.texStorage3D(...arguments)}catch(e){ao(`WebGLState:`,e)}},texSubImage2D:function(){try{e.texSubImage2D(...arguments)}catch(e){ao(`WebGLState:`,e)}},texSubImage3D:function(){try{e.texSubImage3D(...arguments)}catch(e){ao(`WebGLState:`,e)}},compressedTexSubImage2D:function(){try{e.compressedTexSubImage2D(...arguments)}catch(e){ao(`WebGLState:`,e)}},compressedTexSubImage3D:function(){try{e.compressedTexSubImage3D(...arguments)}catch(e){ao(`WebGLState:`,e)}},scissor:function(t){ie.equals(t)===!1&&(e.scissor(t.x,t.y,t.z,t.w),ie.copy(t))},viewport:function(t){ae.equals(t)===!1&&(e.viewport(t.x,t.y,t.z,t.w),ae.copy(t))},reset:function(){e.disable(e.BLEND),e.disable(e.CULL_FACE),e.disable(e.DEPTH_TEST),e.disable(e.POLYGON_OFFSET_FILL),e.disable(e.SCISSOR_TEST),e.disable(e.STENCIL_TEST),e.disable(e.SAMPLE_ALPHA_TO_COVERAGE),e.blendEquation(e.FUNC_ADD),e.blendFunc(e.ONE,e.ZERO),e.blendFuncSeparate(e.ONE,e.ZERO,e.ONE,e.ZERO),e.blendColor(0,0,0,0),e.colorMask(!0,!0,!0,!0),e.clearColor(0,0,0,0),e.depthMask(!0),e.depthFunc(e.LESS),i.setReversed(!1),e.clearDepth(1),e.stencilMask(0xffffffff),e.stencilFunc(e.ALWAYS,0,0xffffffff),e.stencilOp(e.KEEP,e.KEEP,e.KEEP),e.clearStencil(0),e.cullFace(e.BACK),e.frontFace(e.CCW),e.polygonOffset(0,0),e.activeTexture(e.TEXTURE0),e.bindFramebuffer(e.FRAMEBUFFER,null),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),e.bindFramebuffer(e.READ_FRAMEBUFFER,null),e.useProgram(null),e.lineWidth(1),e.scissor(0,0,e.canvas.width,e.canvas.height),e.viewport(0,0,e.canvas.width,e.canvas.height),e.pixelStorei(e.PACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,e.BROWSER_DEFAULT_WEBGL),e.pixelStorei(e.PACK_ROW_LENGTH,0),e.pixelStorei(e.PACK_SKIP_PIXELS,0),e.pixelStorei(e.PACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_ROW_LENGTH,0),e.pixelStorei(e.UNPACK_IMAGE_HEIGHT,0),e.pixelStorei(e.UNPACK_SKIP_PIXELS,0),e.pixelStorei(e.UNPACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_SKIP_IMAGES,0),c={},l={},M=null,ne={},u={},o={},d=new WeakMap,f=[],p=null,m=!1,h=null,g=null,_=null,v=null,y=null,b=null,x=null,S=new W(0,0,0),C=0,w=!1,T=null,E=null,D=null,O=null,k=null,ie.set(0,0,e.canvas.width,e.canvas.height),ae.set(0,0,e.canvas.width,e.canvas.height),n.reset(),i.reset(),a.reset()}}}function fh(e,t,n,r,i,a,o){let s=t.has(`WEBGL_multisampled_render_to_texture`)?t.get(`WEBGL_multisampled_render_to_texture`):null,c=typeof navigator>`u`?!1:/OculusBrowser/g.test(navigator.userAgent),l=new U,u=new WeakMap,d=new Set,f,p=new WeakMap,m=new Set,_=new FinalizationRegistry(e=>m.delete(e)),v=!1;try{v=typeof OffscreenCanvas<`u`&&new OffscreenCanvas(1,1).getContext(`2d`)!==null}catch{}function y(e,t){return v?new OffscreenCanvas(e,t):_t(`canvas`)}function b(e,t,n){let r=1,i=rt(e);if((i.width>n||i.height>n)&&(r=n/Math.max(i.width,i.height)),r<1){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap||typeof VideoFrame<`u`&&e instanceof VideoFrame){let n=Math.floor(r*i.width),a=Math.floor(r*i.height);f===void 0&&(f=y(n,a));let o=t?y(n,a):f;return o.width=n,o.height=a,o.getContext(`2d`).drawImage(e,0,0,n,a),L(`WebGLRenderer: Texture has been resized from (`+i.width+`x`+i.height+`) to (`+n+`x`+a+`).`),o}return`data`in e&&L(`WebGLRenderer: Image in DataTexture is too big (`+i.width+`x`+i.height+`).`),e}return e}function S(e){return e.generateMipmaps}function C(t){e.generateMipmap(t)}function w(t){return t.isWebGLCubeRenderTarget?e.TEXTURE_CUBE_MAP:t.isWebGL3DRenderTarget?e.TEXTURE_3D:t.isWebGLArrayRenderTarget||t.isCompressedArrayTexture?e.TEXTURE_2D_ARRAY:e.TEXTURE_2D}function T(n,r,i,a,o,s=!1){if(n!==null){if(e[n]!==void 0)return e[n];L(`WebGLRenderer: Attempt to use non-existing WebGL internal format '`+n+`'`)}let c;a&&((c=t.get(`EXT_texture_norm16`))||L(`WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension`));let l=r;if(r===e.RED&&(i===e.FLOAT&&(l=e.R32F),i===e.HALF_FLOAT&&(l=e.R16F),i===e.UNSIGNED_BYTE&&(l=e.R8),i===e.UNSIGNED_SHORT&&c&&(l=c.R16_EXT),i===e.SHORT&&c&&(l=c.R16_SNORM_EXT)),r===e.RED_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.R8UI),i===e.UNSIGNED_SHORT&&(l=e.R16UI),i===e.UNSIGNED_INT&&(l=e.R32UI),i===e.BYTE&&(l=e.R8I),i===e.SHORT&&(l=e.R16I),i===e.INT&&(l=e.R32I)),r===e.RG&&(i===e.FLOAT&&(l=e.RG32F),i===e.HALF_FLOAT&&(l=e.RG16F),i===e.UNSIGNED_BYTE&&(l=e.RG8),i===e.UNSIGNED_SHORT&&c&&(l=c.RG16_EXT),i===e.SHORT&&c&&(l=c.RG16_SNORM_EXT)),r===e.RG_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RG8UI),i===e.UNSIGNED_SHORT&&(l=e.RG16UI),i===e.UNSIGNED_INT&&(l=e.RG32UI),i===e.BYTE&&(l=e.RG8I),i===e.SHORT&&(l=e.RG16I),i===e.INT&&(l=e.RG32I)),r===e.RGB_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RGB8UI),i===e.UNSIGNED_SHORT&&(l=e.RGB16UI),i===e.UNSIGNED_INT&&(l=e.RGB32UI),i===e.BYTE&&(l=e.RGB8I),i===e.SHORT&&(l=e.RGB16I),i===e.INT&&(l=e.RGB32I)),r===e.RGBA_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RGBA8UI),i===e.UNSIGNED_SHORT&&(l=e.RGBA16UI),i===e.UNSIGNED_INT&&(l=e.RGBA32UI),i===e.BYTE&&(l=e.RGBA8I),i===e.SHORT&&(l=e.RGBA16I),i===e.INT&&(l=e.RGBA32I)),r===e.RGB&&(i===e.UNSIGNED_SHORT&&c&&(l=c.RGB16_EXT),i===e.SHORT&&c&&(l=c.RGB16_SNORM_EXT),i===e.UNSIGNED_INT_5_9_9_9_REV&&(l=e.RGB9_E5),i===e.UNSIGNED_INT_10F_11F_11F_REV&&(l=e.R11F_G11F_B10F)),r===e.RGBA){let t=s?ro:en.getTransfer(o);i===e.FLOAT&&(l=e.RGBA32F),i===e.HALF_FLOAT&&(l=e.RGBA16F),i===e.UNSIGNED_BYTE&&(l=t===`srgb`?e.SRGB8_ALPHA8:e.RGBA8),i===e.UNSIGNED_SHORT&&c&&(l=c.RGBA16_EXT),i===e.SHORT&&c&&(l=c.RGBA16_SNORM_EXT),i===e.UNSIGNED_SHORT_4_4_4_4&&(l=e.RGBA4),i===e.UNSIGNED_SHORT_5_5_5_1&&(l=e.RGB5_A1)}return(l===e.R16F||l===e.R32F||l===e.RG16F||l===e.RG32F||l===e.RGBA16F||l===e.RGBA32F)&&t.get(`EXT_color_buffer_float`),l}function E(t,n){let r;return t?n===null||n===1014||n===1020?r=e.DEPTH24_STENCIL8:n===1015?r=e.DEPTH32F_STENCIL8:n===1012&&(r=e.DEPTH24_STENCIL8,L(`DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.`)):n===null||n===1014||n===1020?r=e.DEPTH_COMPONENT24:n===1015?r=e.DEPTH_COMPONENT32F:n===1012&&(r=e.DEPTH_COMPONENT16),r}function D(e,t){return S(e)===!0||e.isFramebufferTexture&&e.minFilter!==1003&&e.minFilter!==1006?Math.log2(Math.max(t.width,t.height))+1:e.mipmaps.length>0?e.mipmaps.length:e.isCompressedTexture&&Array.isArray(e.image)?t.mipmaps.length:1}function O(e){let t=new WeakRef(e);r.get(e).__ref=t,m.add(t),_.register(e,t,t)}function k(e){let t=r.get(e).__ref;t!==void 0&&(m.delete(t),_.unregister(t))}function A(e){ee(e.target)}function j(e){te(e.target)}function ee(e){e.removeEventListener(`dispose`,A),k(e),M(e),e.isVideoTexture&&u.delete(e),e.isHTMLTexture&&d.delete(e)}function te(e){e.removeEventListener(`dispose`,j),k(e),N(e)}function M(e){let t=r.get(e);if(t.__webglInit===void 0)return;let n=e.source,i=p.get(n);if(i){let r=i[t.__cacheKey];r.usedTimes--,r.usedTimes===0&&ne(e),Object.keys(i).length===0&&p.delete(n)}r.remove(e)}function ne(t){let n=r.get(t);e.deleteTexture(n.__webglTexture);let i=t.source,a=p.get(i);delete a[n.__cacheKey],o.memory.textures--}function N(t){let n=r.get(t);n.__depthDisposeCallback&&n.__depthDisposeCallback();let i=t.depthTexture;if(i&&i.renderTarget===t&&ee(i),t.isWebGLCubeRenderTarget)for(let t=0;t<6;t++){if(Array.isArray(n.__webglFramebuffer[t]))for(let r=0;r<n.__webglFramebuffer[t].length;r++)e.deleteFramebuffer(n.__webglFramebuffer[t][r]);else e.deleteFramebuffer(n.__webglFramebuffer[t]);n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer[t])}else{if(Array.isArray(n.__webglFramebuffer))for(let t=0;t<n.__webglFramebuffer.length;t++)e.deleteFramebuffer(n.__webglFramebuffer[t]);else e.deleteFramebuffer(n.__webglFramebuffer);if(n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer),n.__webglMultisampledFramebuffer&&e.deleteFramebuffer(n.__webglMultisampledFramebuffer),n.__webglColorRenderbuffer)for(let t=0;t<n.__webglColorRenderbuffer.length;t++)n.__webglColorRenderbuffer[t]&&e.deleteRenderbuffer(n.__webglColorRenderbuffer[t]);n.__webglDepthRenderbuffer&&e.deleteRenderbuffer(n.__webglDepthRenderbuffer)}let a=t.textures;for(let t=0,n=a.length;t<n;t++){let n=r.get(a[t]);n.__webglTexture&&(e.deleteTexture(n.__webglTexture),o.memory.textures--),r.remove(a[t])}r.remove(t)}let re=0;function ie(e){let t=[];return t.push(e.wrapS),t.push(e.wrapT),t.push(e.wrapR||0),t.push(e.magFilter),t.push(e.minFilter),t.push(e.anisotropy),t.push(e.internalFormat),t.push(e.format),t.push(e.type),t.push(e.generateMipmaps),t.push(e.mipmapsAutoUpdate),t.push(e.premultiplyAlpha),t.push(e.flipY),t.push(e.unpackAlignment),t.push(e.colorSpace),t.join()}function ae(t,i){let a=r.get(t);if(t.isVideoTexture&&function(e){let t=o.render.frame;u.get(e)!==t&&(u.set(e,t),e.update())}(t),t.isRenderTargetTexture===!1&&t.isExternalTexture!==!0&&t.version>0&&a.__version!==t.version){let e=t.image;if(e===null)L(`WebGLRenderer: Texture marked for update but no image data found.`);else if(e.complete===!1)L(`WebGLRenderer: Texture marked for update but image is incomplete`);else{fe(a,t,i);return}}else t.isExternalTexture&&(a.__webglTexture=t.sourceTexture?t.sourceTexture:null);n.bindTexture(e.TEXTURE_2D,a.__webglTexture,e.TEXTURE0+i)}function oe(t,i){let a=r.get(t);t.version>0&&a.__version!==t.version?pe(a,t,i):n.bindTexture(e.TEXTURE_CUBE_MAP,a.__webglTexture,e.TEXTURE0+i)}let se={[ti]:e.REPEAT,[dr]:e.CLAMP_TO_EDGE,[fo]:e.MIRRORED_REPEAT},P={[at]:e.NEAREST,[g]:e.NEAREST_MIPMAP_NEAREST,[x]:e.NEAREST_MIPMAP_LINEAR,[_i]:e.LINEAR,[pn]:e.LINEAR_MIPMAP_NEAREST,[pa]:e.LINEAR_MIPMAP_LINEAR},F={512:e.NEVER,519:e.ALWAYS,513:e.LESS,515:e.LEQUAL,514:e.EQUAL,518:e.GEQUAL,516:e.GREATER,517:e.NOTEQUAL};function ce(n,a){if(a.type===1015&&t.has(`OES_texture_float_linear`)===!1&&(a.magFilter===1006||a.magFilter===1007||a.magFilter===1005||a.magFilter===1008||a.minFilter===1006||a.minFilter===1007||a.minFilter===1005||a.minFilter===1008)&&L(`WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device.`),e.texParameteri(n,e.TEXTURE_WRAP_S,se[a.wrapS]),e.texParameteri(n,e.TEXTURE_WRAP_T,se[a.wrapT]),(n===e.TEXTURE_3D||n===e.TEXTURE_2D_ARRAY)&&e.texParameteri(n,e.TEXTURE_WRAP_R,se[a.wrapR]),e.texParameteri(n,e.TEXTURE_MAG_FILTER,P[a.magFilter]),e.texParameteri(n,e.TEXTURE_MIN_FILTER,P[a.minFilter]),a.compareFunction&&(e.texParameteri(n,e.TEXTURE_COMPARE_MODE,e.COMPARE_REF_TO_TEXTURE),e.texParameteri(n,e.TEXTURE_COMPARE_FUNC,F[a.compareFunction])),t.has(`EXT_texture_filter_anisotropic`)===!0){if(a.magFilter===1003||a.minFilter!==1005&&a.minFilter!==1008||a.type===1015&&t.has(`OES_texture_float_linear`)===!1)return;if(a.anisotropy>1||r.get(a).__currentAnisotropy){let o=t.get(`EXT_texture_filter_anisotropic`);e.texParameterf(n,o.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(a.anisotropy,i.getMaxAnisotropy())),r.get(a).__currentAnisotropy=a.anisotropy}}}function le(t,n){let r=!1;t.__webglInit===void 0&&(t.__webglInit=!0,n.addEventListener(`dispose`,A),O(n));let i=n.source,a=p.get(i);a===void 0&&(a={},p.set(i,a));let s=ie(n);if(s!==t.__cacheKey){a[s]===void 0&&(a[s]={texture:e.createTexture(),usedTimes:0},o.memory.textures++,r=!0),a[s].usedTimes++;let i=a[t.__cacheKey];i!==void 0&&(a[t.__cacheKey].usedTimes--,i.usedTimes===0&&ne(n)),t.__cacheKey=s,t.__webglTexture=a[s].texture}return r}function ue(e,t,n){return Math.floor(Math.floor(e/n)/t)}function de(t,r,i,a){let o=t.updateRanges;if(o.length===0)n.texSubImage2D(e.TEXTURE_2D,0,0,0,r.width,r.height,i,a,r.data);else{o.sort((e,t)=>e.start-t.start);let s=0;for(let e=1;e<o.length;e++){let t=o[s],n=o[e],i=t.start+t.count,a=ue(n.start,r.width,4),c=ue(t.start,r.width,4);n.start<=i+1&&a===c&&ue(n.start+n.count-1,r.width,4)===a?t.count=Math.max(t.count,n.start+n.count-t.start):(++s,o[s]=n)}o.length=s+1;let c=n.getParameter(e.UNPACK_ROW_LENGTH),l=n.getParameter(e.UNPACK_SKIP_PIXELS),u=n.getParameter(e.UNPACK_SKIP_ROWS);n.pixelStorei(e.UNPACK_ROW_LENGTH,r.width);for(let t=0,s=o.length;t<s;t++){let s=o[t],c=Math.floor(s.start/4),l=Math.ceil(s.count/4),u=c%r.width,d=Math.floor(c/r.width),f=l;n.pixelStorei(e.UNPACK_SKIP_PIXELS,u),n.pixelStorei(e.UNPACK_SKIP_ROWS,d),n.texSubImage2D(e.TEXTURE_2D,0,u,d,f,1,i,a,r.data)}t.clearUpdateRanges(),n.pixelStorei(e.UNPACK_ROW_LENGTH,c),n.pixelStorei(e.UNPACK_SKIP_PIXELS,l),n.pixelStorei(e.UNPACK_SKIP_ROWS,u)}}function fe(t,o,s){let c=e.TEXTURE_2D;(o.isDataArrayTexture||o.isCompressedArrayTexture)&&(c=e.TEXTURE_2D_ARRAY),o.isData3DTexture&&(c=e.TEXTURE_3D);let l=le(t,o),u=o.source;n.bindTexture(c,t.__webglTexture,e.TEXTURE0+s);let f=r.get(u);if(u.version!==f.__version||l===!0){if(n.activeTexture(e.TEXTURE0+s),!(typeof ImageBitmap<`u`&&o.image instanceof ImageBitmap)){let t=en.getPrimaries(en.workingColorSpace),r=o.colorSpace===``?null:en.getPrimaries(o.colorSpace),i=o.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;n.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,o.flipY),n.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,o.premultiplyAlpha),n.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,i)}n.pixelStorei(e.UNPACK_ALIGNMENT,o.unpackAlignment);let t=b(o.image,!1,i.maxTextureSize);t=nt(o,t);let r=a.convert(o.format,o.colorSpace),p=a.convert(o.type),m=T(o.internalFormat,r,p,o.normalized,o.colorSpace,o.isVideoTexture);ce(c,o);let g,_=o.mipmaps,v=o.isVideoTexture!==!0,y=f.__version===void 0||l===!0,x=u.dataReady,w=D(o,t);if(o.isDepthTexture)m=E(o.format===h,o.type),y&&(v?n.texStorage2D(e.TEXTURE_2D,1,m,t.width,t.height):n.texImage2D(e.TEXTURE_2D,0,m,t.width,t.height,0,r,p,null));else if(o.isDataTexture){if(_.length>0){v&&y&&n.texStorage2D(e.TEXTURE_2D,w,m,_[0].width,_[0].height);for(let t=0,i=_.length;t<i;t++)g=_[t],v?x&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,g.width,g.height,r,p,g.data):n.texImage2D(e.TEXTURE_2D,t,m,g.width,g.height,0,r,p,g.data);o.generateMipmaps=!1}else v?(y&&n.texStorage2D(e.TEXTURE_2D,w,m,t.width,t.height),x&&de(o,t,r,p)):n.texImage2D(e.TEXTURE_2D,0,m,t.width,t.height,0,r,p,t.data)}else if(o.isCompressedTexture){if(o.isCompressedArrayTexture){v&&y&&n.texStorage3D(e.TEXTURE_2D_ARRAY,w,m,_[0].width,_[0].height,t.depth);for(let i=0,a=_.length;i<a;i++)if(g=_[i],o.format!==1023){if(r!==null){if(v){if(x){if(o.layerUpdates.size>0){let t=cn(g.width,g.height,o.format,o.type);for(let a of o.layerUpdates){let o=g.data.subarray(a*t/g.data.BYTES_PER_ELEMENT,(a+1)*t/g.data.BYTES_PER_ELEMENT);n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,i,0,0,a,g.width,g.height,1,r,o)}}else n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,i,0,0,0,g.width,g.height,t.depth,r,g.data)}}else n.compressedTexImage3D(e.TEXTURE_2D_ARRAY,i,m,g.width,g.height,t.depth,0,g.data,0,0)}else L(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`)}else v?x&&n.texSubImage3D(e.TEXTURE_2D_ARRAY,i,0,0,0,g.width,g.height,t.depth,r,p,g.data):n.texImage3D(e.TEXTURE_2D_ARRAY,i,m,g.width,g.height,t.depth,0,r,p,g.data);o.layerUpdates.size>0&&o.clearLayerUpdates()}else{v&&y&&n.texStorage2D(e.TEXTURE_2D,w,m,_[0].width,_[0].height);for(let t=0,i=_.length;t<i;t++)g=_[t],o.format===1023?v?x&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,g.width,g.height,r,p,g.data):n.texImage2D(e.TEXTURE_2D,t,m,g.width,g.height,0,r,p,g.data):r===null?L(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`):v?x&&n.compressedTexSubImage2D(e.TEXTURE_2D,t,0,0,g.width,g.height,r,g.data):n.compressedTexImage2D(e.TEXTURE_2D,t,m,g.width,g.height,0,g.data)}}else if(o.isDataArrayTexture){if(v){if(y&&n.texStorage3D(e.TEXTURE_2D_ARRAY,w,m,t.width,t.height,t.depth),x){if(o.layerUpdates.size>0){let i=cn(t.width,t.height,o.format,o.type);for(let a of o.layerUpdates){let o=t.data.subarray(a*i/t.data.BYTES_PER_ELEMENT,(a+1)*i/t.data.BYTES_PER_ELEMENT);n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,a,t.width,t.height,1,r,p,o)}o.clearLayerUpdates()}else n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,0,t.width,t.height,t.depth,r,p,t.data)}}else n.texImage3D(e.TEXTURE_2D_ARRAY,0,m,t.width,t.height,t.depth,0,r,p,t.data)}else if(o.isData3DTexture)v?(y&&n.texStorage3D(e.TEXTURE_3D,w,m,t.width,t.height,t.depth),x&&n.texSubImage3D(e.TEXTURE_3D,0,0,0,0,t.width,t.height,t.depth,r,p,t.data)):n.texImage3D(e.TEXTURE_3D,0,m,t.width,t.height,t.depth,0,r,p,t.data);else if(o.isFramebufferTexture){if(y){if(v)n.texStorage2D(e.TEXTURE_2D,w,m,t.width,t.height);else{let i=t.width,a=t.height;for(let t=0;t<w;t++)n.texImage2D(e.TEXTURE_2D,t,m,i,a,0,r,p,null),i>>=1,a>>=1}}}else if(o.isHTMLTexture){if(`texElementImage2D`in e){let n=e.canvas;if(n.hasAttribute(`layoutsubtree`)||n.setAttribute(`layoutsubtree`,`true`),t.parentNode!==n){n.appendChild(t),d.add(o),n.onpaint=e=>{let t=e.changedElements;for(let e of d)t.includes(e.image)&&(e.needsUpdate=!0)},n.requestPaint();return}if(e.texElementImage2D.length===3)e.texElementImage2D(e.TEXTURE_2D,e.RGBA8,t);else{let n=e.RGBA,r=e.RGBA,i=e.UNSIGNED_BYTE;e.texElementImage2D(e.TEXTURE_2D,0,n,r,i,t)}e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE)}}else if(_.length>0){if(v&&y){let t=rt(_[0]);n.texStorage2D(e.TEXTURE_2D,w,m,t.width,t.height)}for(let t=0,i=_.length;t<i;t++)g=_[t],v?x&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,r,p,g):n.texImage2D(e.TEXTURE_2D,t,m,r,p,g);o.generateMipmaps=!1}else if(v){if(y){let r=rt(t);n.texStorage2D(e.TEXTURE_2D,w,m,r.width,r.height)}x&&n.texSubImage2D(e.TEXTURE_2D,0,0,0,r,p,t)}else n.texImage2D(e.TEXTURE_2D,0,m,r,p,t);S(o)&&o.mipmapsAutoUpdate===!0&&C(c),f.__version=u.version,o.onUpdate&&o.onUpdate(o)}t.__version=o.version}function pe(t,o,s){if(o.image.length!==6)return;let c=le(t,o),l=o.source;n.bindTexture(e.TEXTURE_CUBE_MAP,t.__webglTexture,e.TEXTURE0+s);let u=r.get(l);if(l.version!==u.__version||c===!0){n.activeTexture(e.TEXTURE0+s);let t=en.getPrimaries(en.workingColorSpace),r=o.colorSpace===``?null:en.getPrimaries(o.colorSpace),d=o.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;n.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,o.flipY),n.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,o.premultiplyAlpha),n.pixelStorei(e.UNPACK_ALIGNMENT,o.unpackAlignment),n.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,d);let f=o.isCompressedTexture||o.image[0].isCompressedTexture,p=o.image[0]&&o.image[0].isDataTexture,m=[];for(let e=0;e<6;e++)!f&&!p?m[e]=b(o.image[e],!0,i.maxCubemapSize):m[e]=p?o.image[e].image:o.image[e],m[e]=nt(o,m[e]);let g=m[0],_=a.convert(o.format,o.colorSpace),v=a.convert(o.type),y=T(o.internalFormat,_,v,o.normalized,o.colorSpace),x=o.isVideoTexture!==!0,w=u.__version===void 0||c===!0,O=l.dataReady,k=D(o,g),A;if(ce(e.TEXTURE_CUBE_MAP,o),o.isDepthTexture){if(y=E(o.format===h,o.type),w){if(x)n.texStorage2D(e.TEXTURE_CUBE_MAP,1,y,g.width,g.height);else for(let t=0;t<6;t++)n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,y,g.width,g.height,0,_,v,null)}}else if(f){x&&w&&n.texStorage2D(e.TEXTURE_CUBE_MAP,k,y,g.width,g.height);for(let t=0;t<6;t++){A=m[t].mipmaps;for(let r=0;r<A.length;r++){let i=A[r];o.format===1023?x?O&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,_,v,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,y,i.width,i.height,0,_,v,i.data):_===null?L(`WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()`):x?O&&n.compressedTexSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,_,i.data):n.compressedTexImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,y,i.width,i.height,0,i.data)}}}else{if(A=o.mipmaps,x&&w){A.length>0&&k++;let t=rt(m[0]);n.texStorage2D(e.TEXTURE_CUBE_MAP,k,y,t.width,t.height)}for(let t=0;t<6;t++)if(p){x?O&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,m[t].width,m[t].height,_,v,m[t].data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,y,m[t].width,m[t].height,0,_,v,m[t].data);for(let r=0;r<A.length;r++){let i=A[r].image[t].image;x?O&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,i.width,i.height,_,v,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,y,i.width,i.height,0,_,v,i.data)}}else{x?O&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,_,v,m[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,y,_,v,m[t]);for(let r=0;r<A.length;r++){let i=A[r];x?O&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,_,v,i.image[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,y,_,v,i.image[t])}}}S(o)&&o.mipmapsAutoUpdate===!0&&C(e.TEXTURE_CUBE_MAP),u.__version=l.version,o.onUpdate&&o.onUpdate(o)}t.__version=o.version}function me(t,i,o,c,l,u){let d=a.convert(o.format,o.colorSpace),f=a.convert(o.type),p=T(o.internalFormat,d,f,o.normalized,o.colorSpace),m=r.get(i),h=r.get(o);if(h.__renderTarget=i,!m.__hasExternalTextures){let t=Math.max(1,i.width>>u),r=Math.max(1,i.height>>u);l===e.TEXTURE_3D||l===e.TEXTURE_2D_ARRAY?n.texImage3D(l,u,p,t,r,i.depth,0,d,f,null):n.texImage2D(l,u,p,t,r,0,d,f,null)}n.bindFramebuffer(e.FRAMEBUFFER,t),I(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,c,l,h.__webglTexture,0,tt(i)):(l===e.TEXTURE_2D||l>=e.TEXTURE_CUBE_MAP_POSITIVE_X&&l<=e.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&e.framebufferTexture2D(e.FRAMEBUFFER,c,l,h.__webglTexture,u),n.bindFramebuffer(e.FRAMEBUFFER,null)}function he(t,n,r){if(e.bindRenderbuffer(e.RENDERBUFFER,t),n.depthBuffer){let i=n.depthTexture,a=i&&i.isDepthTexture?i.type:null,o=E(n.stencilBuffer,a),c=n.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;I(n)?s.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,tt(n),o,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,tt(n),o,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,o,n.width,n.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,c,e.RENDERBUFFER,t)}else{let t=n.textures;for(let i=0;i<t.length;i++){let o=t[i],c=a.convert(o.format,o.colorSpace),l=a.convert(o.type),u=T(o.internalFormat,c,l,o.normalized,o.colorSpace);I(n)?s.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,tt(n),u,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,tt(n),u,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,u,n.width,n.height)}}e.bindRenderbuffer(e.RENDERBUFFER,null)}function ge(t,i,a){let o=i.isWebGLCubeRenderTarget===!0;if(n.bindFramebuffer(e.FRAMEBUFFER,t),!(i.depthTexture&&i.depthTexture.isDepthTexture))throw Error(`THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.`);let c=r.get(i.depthTexture);c.__renderTarget=i;let l=o?i.depthTexture.image[0]:i.depthTexture.image;c.__webglTexture&&l.width===i.width&&l.height===i.height||(l.width=i.width,l.height=i.height,i.depthTexture.needsUpdate=!0),o?oe(i.depthTexture,0):ae(i.depthTexture,0);let u=c.__webglTexture,d=tt(i),f=o?e.TEXTURE_CUBE_MAP_POSITIVE_X+a:e.TEXTURE_2D,p=i.depthTexture.format===1027?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;if(i.depthTexture.format===1026)I(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,p,f,u,0,d):e.framebufferTexture2D(e.FRAMEBUFFER,p,f,u,0);else if(i.depthTexture.format===1027)I(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,p,f,u,0,d):e.framebufferTexture2D(e.FRAMEBUFFER,p,f,u,0);else throw Error(`THREE.WebGLTextures: Unknown depthTexture format.`)}function _e(t){let i=r.get(t),a=t.isWebGLCubeRenderTarget===!0;if(i.__boundDepthTexture!==t.depthTexture){let e=t.depthTexture;if(i.__depthDisposeCallback&&i.__depthDisposeCallback(),e){let t=()=>{delete i.__boundDepthTexture,delete i.__depthDisposeCallback,e.removeEventListener(`dispose`,t)};e.addEventListener(`dispose`,t),i.__depthDisposeCallback=t}i.__boundDepthTexture=e}if(t.depthTexture&&!i.__autoAllocateDepthBuffer){if(a)for(let e=0;e<6;e++)ge(i.__webglFramebuffer[e],t,e);else t.texture.mipmaps.length>0?ge(i.__webglFramebuffer[0],t,0):ge(i.__webglFramebuffer,t,0)}else if(a){i.__webglDepthbuffer=[];for(let r=0;r<6;r++)if(n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[r]),i.__webglDepthbuffer[r]===void 0)i.__webglDepthbuffer[r]=e.createRenderbuffer(),he(i.__webglDepthbuffer[r],t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,a=i.__webglDepthbuffer[r];e.bindRenderbuffer(e.RENDERBUFFER,a),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,a)}}else if(t.texture.mipmaps.length>0?n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[0]):n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer),i.__webglDepthbuffer===void 0)i.__webglDepthbuffer=e.createRenderbuffer(),he(i.__webglDepthbuffer,t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,r=i.__webglDepthbuffer;e.bindRenderbuffer(e.RENDERBUFFER,r),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,r)}n.bindFramebuffer(e.FRAMEBUFFER,null)}let et=[];function tt(e){return Math.min(i.maxSamples,e.samples)}function I(e){let n=r.get(e);return e.samples>0&&t.has(`WEBGL_multisampled_render_to_texture`)===!0&&n.__useRenderToTexture!==!1}function nt(e,t){let n=e.colorSpace,r=e.format,i=e.type;return e.isCompressedTexture===!0||e.isVideoTexture===!0||n!==`srgb-linear`&&n!==``&&(en.getTransfer(n)===`srgb`?(r!==1023||i!==1009)&&L(`WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType.`):ao(`WebGLTextures: Unsupported texture color space:`,n)),t}function rt(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement?(l.width=e.naturalWidth||e.width,l.height=e.naturalHeight||e.height):typeof VideoFrame<`u`&&e instanceof VideoFrame?(l.width=e.displayWidth,l.height=e.displayHeight):(l.width=e.width,l.height=e.height),l}this.allocateTextureUnit=function(){let e=re;return e>=i.maxTextures&&L(`WebGLTextures: Trying to use `+(e+1)+` texture units while this GPU supports only `+i.maxTextures),re+=1,e},this.resetTextureUnits=function(){re=0},this.getTextureUnits=function(){return re},this.setTextureUnits=function(e){re=e},this.setTexture2D=ae,this.setTexture2DArray=function(t,i){let a=r.get(t);t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version?fe(a,t,i):(t.isExternalTexture&&(a.__webglTexture=t.sourceTexture?t.sourceTexture:null),n.bindTexture(e.TEXTURE_2D_ARRAY,a.__webglTexture,e.TEXTURE0+i))},this.setTexture3D=function(t,i){let a=r.get(t);t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version?fe(a,t,i):n.bindTexture(e.TEXTURE_3D,a.__webglTexture,e.TEXTURE0+i)},this.setTextureCube=oe,this.rebindTextures=function(t,n,i){let a=r.get(t);n!==void 0&&me(a.__webglFramebuffer,t,t.texture,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,0),i!==void 0&&_e(t)},this.setupRenderTarget=function(t){let i=t.texture,s=r.get(t),c=r.get(i);t.addEventListener(`dispose`,j),O(t);let l=t.textures,u=t.isWebGLCubeRenderTarget===!0,d=l.length>1;if(d||(c.__webglTexture===void 0&&(c.__webglTexture=e.createTexture()),c.__version=i.version,o.memory.textures++),u){s.__webglFramebuffer=[];for(let t=0;t<6;t++)if(i.mipmaps.length>0){s.__webglFramebuffer[t]=[];for(let n=0;n<i.mipmaps.length;n++)s.__webglFramebuffer[t][n]=e.createFramebuffer()}else s.__webglFramebuffer[t]=e.createFramebuffer()}else{if(i.mipmaps.length>0){s.__webglFramebuffer=[];for(let t=0;t<i.mipmaps.length;t++)s.__webglFramebuffer[t]=e.createFramebuffer()}else s.__webglFramebuffer=e.createFramebuffer();if(d)for(let t=0,n=l.length;t<n;t++){let n=r.get(l[t]);n.__webglTexture===void 0&&(n.__webglTexture=e.createTexture(),o.memory.textures++)}if(t.samples>0&&I(t)===!1){s.__webglMultisampledFramebuffer=e.createFramebuffer(),s.__webglColorRenderbuffer=[],n.bindFramebuffer(e.FRAMEBUFFER,s.__webglMultisampledFramebuffer);for(let n=0;n<l.length;n++){let r=l[n];s.__webglColorRenderbuffer[n]=e.createRenderbuffer(),e.bindRenderbuffer(e.RENDERBUFFER,s.__webglColorRenderbuffer[n]);let i=a.convert(r.format,r.colorSpace),o=a.convert(r.type),c=T(r.internalFormat,i,o,r.normalized,r.colorSpace,t.isXRRenderTarget===!0),u=tt(t);e.renderbufferStorageMultisample(e.RENDERBUFFER,u,c,t.width,t.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+n,e.RENDERBUFFER,s.__webglColorRenderbuffer[n])}e.bindRenderbuffer(e.RENDERBUFFER,null),t.depthBuffer&&(s.__webglDepthRenderbuffer=e.createRenderbuffer(),he(s.__webglDepthRenderbuffer,t,!0)),n.bindFramebuffer(e.FRAMEBUFFER,null)}}if(u){n.bindTexture(e.TEXTURE_CUBE_MAP,c.__webglTexture),ce(e.TEXTURE_CUBE_MAP,i);for(let n=0;n<6;n++)if(i.mipmaps.length>0)for(let r=0;r<i.mipmaps.length;r++)me(s.__webglFramebuffer[n][r],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,r);else me(s.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,0);S(i)?C(e.TEXTURE_CUBE_MAP):i.mipmaps.length>0&&e.texParameteri(e.TEXTURE_CUBE_MAP,e.TEXTURE_MAX_LEVEL,i.mipmaps.length-1),n.unbindTexture()}else if(d){for(let i=0,a=l.length;i<a;i++){let a=l[i],o=r.get(a),c=e.TEXTURE_2D;(t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(c=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(c,o.__webglTexture),ce(c,a),me(s.__webglFramebuffer,t,a,e.COLOR_ATTACHMENT0+i,c,0),S(a)&&C(c)}n.unbindTexture()}else{let r=e.TEXTURE_2D;if((t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(r=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(r,c.__webglTexture),ce(r,i),i.mipmaps.length>0)for(let n=0;n<i.mipmaps.length;n++)me(s.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,r,n);else me(s.__webglFramebuffer,t,i,e.COLOR_ATTACHMENT0,r,0);S(i)?C(r):i.mipmaps.length>0&&e.texParameteri(r,e.TEXTURE_MAX_LEVEL,i.mipmaps.length-1),n.unbindTexture()}t.depthBuffer&&_e(t)},this.updateRenderTargetMipmap=function(e){let t=e.textures;for(let i=0,a=t.length;i<a;i++){let a=t[i];if(S(a)&&a.mipmapsAutoUpdate===!0){let t=w(e),i=r.get(a).__webglTexture;n.bindTexture(t,i),C(t),n.unbindTexture()}}},this.updateMultisampleRenderTarget=function(t){if(t.samples>0){if(I(t)===!1){let i=t.textures,a=t.width,o=t.height,s=e.COLOR_BUFFER_BIT,l=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,u=r.get(t),d=i.length>1;if(d)for(let t=0;t<i.length;t++)n.bindFramebuffer(e.FRAMEBUFFER,u.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,null),n.bindFramebuffer(e.FRAMEBUFFER,u.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,null,0);n.bindFramebuffer(e.READ_FRAMEBUFFER,u.__webglMultisampledFramebuffer),t.texture.mipmaps.length>0?n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglFramebuffer[0]):n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglFramebuffer);for(let n=0;n<i.length;n++){if(t.resolveDepthBuffer&&(t.depthBuffer&&(s|=e.DEPTH_BUFFER_BIT),t.stencilBuffer&&t.resolveStencilBuffer&&(s|=e.STENCIL_BUFFER_BIT)),d){e.framebufferRenderbuffer(e.READ_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.RENDERBUFFER,u.__webglColorRenderbuffer[n]);let t=r.get(i[n]).__webglTexture;e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,t,0)}e.blitFramebuffer(0,0,a,o,0,0,a,o,s,e.NEAREST),c===!0&&(et.length=0,et.push(e.COLOR_ATTACHMENT0+n),t.depthBuffer&&t.storeMultisampledDepthBuffer===!1&&et.push(l),e.invalidateFramebuffer(e.READ_FRAMEBUFFER,et))}if(n.bindFramebuffer(e.READ_FRAMEBUFFER,null),n.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),d)for(let t=0;t<i.length;t++){n.bindFramebuffer(e.FRAMEBUFFER,u.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,u.__webglColorRenderbuffer[t]);let a=r.get(i[t]).__webglTexture;n.bindFramebuffer(e.FRAMEBUFFER,u.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,a,0)}n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglMultisampledFramebuffer)}else if(t.depthBuffer&&t.storeMultisampledDepthBuffer===!1&&c){let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;e.invalidateFramebuffer(e.DRAW_FRAMEBUFFER,[n])}}},this.setupDepthRenderbuffer=_e,this.setupFrameBufferTexture=me,this.useMultisampledRTT=I,this.dispose=function(){for(let e of m){let t=e.deref();t!==void 0&&(t.isRenderTarget===!0?te(t):ee(t))}m.clear(),d.clear()}}function ph(e,t){return{convert:function(n,r=``){let i,a=en.getTransfer(r);if(n===1009)return e.UNSIGNED_BYTE;if(n===1017)return e.UNSIGNED_SHORT_4_4_4_4;if(n===1018)return e.UNSIGNED_SHORT_5_5_5_1;if(n===35902)return e.UNSIGNED_INT_5_9_9_9_REV;if(n===35899)return e.UNSIGNED_INT_10F_11F_11F_REV;if(n===1010)return e.BYTE;if(n===1011)return e.SHORT;if(n===1012)return e.UNSIGNED_SHORT;if(n===1013)return e.INT;if(n===1014)return e.UNSIGNED_INT;if(n===1015)return e.FLOAT;if(n===1016)return e.HALF_FLOAT;if(n===1021)return e.ALPHA;if(n===1022)return e.RGB;if(n===1023)return e.RGBA;if(n===1026)return e.DEPTH_COMPONENT;if(n===1027)return e.DEPTH_STENCIL;if(n===1028)return e.RED;if(n===1029)return e.RED_INTEGER;if(n===1030)return e.RG;if(n===1031)return e.RG_INTEGER;if(n===1033)return e.RGBA_INTEGER;if(n===33776||n===33777||n===33778||n===33779){if(a===`srgb`){if((i=t.get(`WEBGL_compressed_texture_s3tc_srgb`))!==null){if(n===33776)return i.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null}else if((i=t.get(`WEBGL_compressed_texture_s3tc`))!==null){if(n===33776)return i.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null}if(n===35840||n===35841||n===35842||n===35843){if((i=t.get(`WEBGL_compressed_texture_pvrtc`))!==null){if(n===35840)return i.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===35841)return i.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===35842)return i.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===35843)return i.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null}if(n===36196||n===37492||n===37496||n===37488||n===37489||n===37490||n===37491){if((i=t.get(`WEBGL_compressed_texture_etc`))!==null){if(n===36196||n===37492)return a===`srgb`?i.COMPRESSED_SRGB8_ETC2:i.COMPRESSED_RGB8_ETC2;if(n===37496)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:i.COMPRESSED_RGBA8_ETC2_EAC;if(n===37488)return i.COMPRESSED_R11_EAC;if(n===37489)return i.COMPRESSED_SIGNED_R11_EAC;if(n===37490)return i.COMPRESSED_RG11_EAC;if(n===37491)return i.COMPRESSED_SIGNED_RG11_EAC}else return null}if(n===37808||n===37809||n===37810||n===37811||n===37812||n===37813||n===37814||n===37815||n===37816||n===37817||n===37818||n===37819||n===37820||n===37821){if((i=t.get(`WEBGL_compressed_texture_astc`))!==null){if(n===37808)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:i.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===37809)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:i.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===37810)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:i.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===37811)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:i.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===37812)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:i.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===37813)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:i.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===37814)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:i.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===37815)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:i.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===37816)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:i.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===37817)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:i.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===37818)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:i.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===37819)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:i.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===37820)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:i.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===37821)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:i.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null}if(n===36492||n===36494||n===36495){if((i=t.get(`EXT_texture_compression_bptc`))!==null){if(n===36492)return a===`srgb`?i.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:i.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===36494)return i.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===36495)return i.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null}if(n===36283||n===36284||n===36285||n===36286){if((i=t.get(`EXT_texture_compression_rgtc`))!==null){if(n===36283)return i.COMPRESSED_RED_RGTC1_EXT;if(n===36284)return i.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===36285)return i.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===36286)return i.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null}return n===1020?e.UNSIGNED_INT_24_8:e[n]===void 0?null:e[n]}}}var mh=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,hh=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,gh=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new ae(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new ts({vertexShader:mh,fragmentShader:hh,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new H(new pe(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},_h=class extends _r{constructor(e,t){super();let n=this,r=null,i=1,a=null,o=`local-floor`,s=1,c=null,l=null,u=null,d=null,f=null,p=null,m=typeof XRWebGLBinding<`u`,g=new gh,_={},v=t.getContextAttributes(),y=null,x=null,S=[],C=[],w=new U,T=null,E=null,D=new oe;D.viewport=new to;let k=new oe;k.viewport=new to;let A=[D,k],j=new mr,ee=null,te=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(e){let t=S[e];return t===void 0&&(t=new ci,S[e]=t),t.getTargetRaySpace()},this.getControllerGrip=function(e){let t=S[e];return t===void 0&&(t=new ci,S[e]=t),t.getGripSpace()},this.getHand=function(e){let t=S[e];return t===void 0&&(t=new ci,S[e]=t),t.getHandSpace()};function M(e){let t=C.indexOf(e.inputSource);if(t===-1)return;let n=S[t];n!==void 0&&(n.update(e.inputSource,e.frame,c||a),n.dispatchEvent({type:e.type,data:e.inputSource}))}function N(){r.removeEventListener(`select`,M),r.removeEventListener(`selectstart`,M),r.removeEventListener(`selectend`,M),r.removeEventListener(`squeeze`,M),r.removeEventListener(`squeezestart`,M),r.removeEventListener(`squeezeend`,M),r.removeEventListener(`end`,N),r.removeEventListener(`inputsourceschange`,re);for(let e=0;e<S.length;e++){let t=C[e];t!==null&&(C[e]=null,S[e].disconnect(t))}ee=null,te=null,g.reset();for(let e in _)delete _[e];if(e.setRenderTarget(y),f=null,d=null,u=null,r=null,x=null,F.stop(),n.isPresenting=!1,e.setPixelRatio(T),e.setSize(w.width,w.height,!1),E!==null){let e=E.camera;e.fov=E.fov,e.zoom=E.zoom,e.updateProjectionMatrix(),E=null}n.dispatchEvent({type:`sessionend`})}this.setFramebufferScaleFactor=function(e){i=e,n.isPresenting===!0&&L(`WebXRManager: Cannot change framebuffer scale while presenting.`)},this.setReferenceSpaceType=function(e){o=e,n.isPresenting===!0&&L(`WebXRManager: Cannot change reference space type while presenting.`)},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(e){c=e},this.getBaseLayer=function(){return d===null?f:d},this.getBinding=function(){return u===null&&m&&(u=new XRWebGLBinding(r,t)),u},this.getFrame=function(){return p},this.getSession=function(){return r},this.setSession=async function(l){if((r=l)!==null){if(y=e.getRenderTarget(),r.addEventListener(`select`,M),r.addEventListener(`selectstart`,M),r.addEventListener(`selectend`,M),r.addEventListener(`squeeze`,M),r.addEventListener(`squeezestart`,M),r.addEventListener(`squeezeend`,M),r.addEventListener(`end`,N),r.addEventListener(`inputsourceschange`,re),v.xrCompatible!==!0&&await t.makeXRCompatible(),T=e.getPixelRatio(),e.getSize(w),m&&`createProjectionLayer`in XRWebGLBinding.prototype){let n=null,a=null,o=null;v.depth&&(o=v.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,n=v.stencil?h:b,a=v.stencil?fi:pr);let s={colorFormat:t.RGBA8,depthFormat:o,scaleFactor:i};u=this.getBinding(),d=u.createProjectionLayer(s),r.updateRenderState({layers:[d]}),e.setPixelRatio(1),e.setSize(d.textureWidth,d.textureHeight,!1),x=new ta(d.textureWidth,d.textureHeight,{format:ne,type:_n,depthTexture:new le(d.textureWidth,d.textureHeight,a,void 0,void 0,void 0,void 0,void 0,void 0,n),stencilBuffer:v.stencil,colorSpace:e.outputColorSpace,samples:v.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}else{let n={antialias:v.antialias,alpha:!0,depth:v.depth,stencil:v.stencil,framebufferScaleFactor:i};f=new XRWebGLLayer(r,t,n),r.updateRenderState({baseLayer:f}),e.setPixelRatio(1),e.setSize(f.framebufferWidth,f.framebufferHeight,!1),x=new ta(f.framebufferWidth,f.framebufferHeight,{format:ne,type:_n,colorSpace:e.outputColorSpace,stencilBuffer:v.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}x.isXRRenderTarget=!0,this.setFoveation(s),c=null,a=await r.requestReferenceSpace(o),F.setContext(r),F.start(),n.isPresenting=!0,n.dispatchEvent({type:`sessionstart`})}},this.getEnvironmentBlendMode=function(){if(r!==null)return r.environmentBlendMode},this.getDepthTexture=function(){return g.getDepthTexture()};function re(e){for(let t=0;t<e.removed.length;t++){let n=e.removed[t],r=C.indexOf(n);r>=0&&(C[r]=null,S[r].disconnect(n))}for(let t=0;t<e.added.length;t++){let n=e.added[t],r=C.indexOf(n);if(r===-1){for(let e=0;e<S.length;e++)if(e>=C.length){C.push(n),r=e;break}else if(C[e]===null){C[e]=n,r=e;break}if(r===-1)break}let i=S[r];i&&i.connect(n)}}function ie(e,t){t===null?e.matrixWorld.copy(e.matrix):e.matrixWorld.multiplyMatrices(t.matrixWorld,e.matrix),e.matrixWorldInverse.copy(e.matrixWorld).invert()}this.updateCamera=function(e){if(r===null)return;let t=e.near,n=e.far;g.texture!==null&&(g.depthNear>0&&(t=g.depthNear),g.depthFar>0&&(n=g.depthFar)),j.near=k.near=D.near=t,j.far=k.far=D.far=n,(ee!==j.near||te!==j.far)&&(r.updateRenderState({depthNear:j.near,depthFar:j.far}),ee=j.near,te=j.far),j.layers.mask=e.layers.mask|6,D.layers.mask=j.layers.mask&-5,k.layers.mask=j.layers.mask&-3;let i=e.parent,a=j.cameras;ie(j,i);for(let e=0;e<a.length;e++)ie(a[e],i);j.projectionMatrix.copy(D.projectionMatrix),j.projectionMatrixInverse.copy(D.projectionMatrixInverse),E===null&&e.isPerspectiveCamera&&(E={camera:e,fov:e.fov,zoom:e.zoom}),se(e,j,i)};function se(e,t,n){n===null?e.matrix.copy(t.matrixWorld):(e.matrix.copy(n.matrixWorld),e.matrix.invert(),e.matrix.multiply(t.matrixWorld)),e.matrix.decompose(e.position,e.quaternion,e.scale),e.updateMatrixWorld(!0),e.projectionMatrix.copy(t.projectionMatrix),e.projectionMatrixInverse.copy(t.projectionMatrixInverse),e.isPerspectiveCamera&&(e.fov=O*2*Math.atan(1/e.projectionMatrix.elements[5]),e.zoom=1)}this.getCamera=function(){return j},this.getFoveation=function(){if(d!==null||f!==null)return s},this.setFoveation=function(e){s=e,d!==null&&(d.fixedFoveation=e),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=e)},this.hasDepthSensing=function(){return g.texture!==null},this.getDepthSensingMesh=function(){return g.getMesh(j)},this.getCameraTexture=function(e){return _[e]};let P=null,F=new as;F.setAnimationLoop(function(t,i){if(l=i.getViewerPose(c||a),p=i,l!==null){let t=l.views;f!==null&&(e.setRenderTargetFramebuffer(x,f.framebuffer),e.setRenderTarget(x));let i=!1;t.length!==j.cameras.length&&(j.cameras.length=0,i=!0);for(let n=0;n<t.length;n++){let r=t[n],a=null;if(f!==null)a=f.getViewport(r);else{let t=u.getViewSubImage(d,r);a=t.viewport,n===0&&(e.setRenderTargetTextures(x,t.colorTexture,t.depthStencilTexture),e.setRenderTarget(x))}let o=A[n];o===void 0&&(o=new oe,o.layers.enable(n),o.viewport=new to,A[n]=o),o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.projectionMatrix.fromArray(r.projectionMatrix),o.projectionMatrixInverse.copy(o.projectionMatrix).invert(),o.viewport.set(a.x,a.y,a.width,a.height),n===0&&(j.matrix.copy(o.matrix),j.matrix.decompose(j.position,j.quaternion,j.scale)),i===!0&&j.cameras.push(o)}let a=r.enabledFeatures;if(a&&a.includes(`depth-sensing`)&&r.depthUsage==`gpu-optimized`&&m){u=n.getBinding();let e=u.getDepthInformation(t[0]);e&&e.isValid&&e.texture&&g.init(e,r.renderState)}if(a&&a.includes(`camera-access`)&&m){e.state.unbindTexture(),u=n.getBinding();for(let e=0;e<t.length;e++){let n=t[e].camera;if(n){let e=_[n];e||(e=new ae,_[n]=e);let t=u.getCameraImage(n);e.sourceTexture=t}}}}for(let e=0;e<S.length;e++){let t=C[e],n=S[e];t!==null&&n!==void 0&&n.update(t,i,c||a)}P&&P(t,i),i.detectedPlanes&&n.dispatchEvent({type:`planesdetected`,data:i}),p=null}),this.setAnimationLoop=function(e){P=e},this.dispose=function(){}}},eg=new sr,tg=new G;tg.set(-1,0,0,0,1,0,0,0,1);function ng(e,t){function n(e,t){e.matrixAutoUpdate===!0&&e.updateMatrix(),t.value.copy(e.matrix)}function r(e,r){e.opacity.value=r.opacity,r.color&&e.diffuse.value.copy(r.color),r.emissive&&e.emissive.value.copy(r.emissive).multiplyScalar(r.emissiveIntensity),r.map&&(e.map.value=r.map,n(r.map,e.mapTransform)),r.alphaMap&&(e.alphaMap.value=r.alphaMap,n(r.alphaMap,e.alphaMapTransform)),r.bumpMap&&(e.bumpMap.value=r.bumpMap,n(r.bumpMap,e.bumpMapTransform),e.bumpScale.value=r.bumpScale,r.side===1&&(e.bumpScale.value*=-1)),r.normalMap&&(e.normalMap.value=r.normalMap,n(r.normalMap,e.normalMapTransform),e.normalScale.value.copy(r.normalScale),r.side===1&&e.normalScale.value.negate()),r.displacementMap&&(e.displacementMap.value=r.displacementMap,n(r.displacementMap,e.displacementMapTransform),e.displacementScale.value=r.displacementScale,e.displacementBias.value=r.displacementBias),r.emissiveMap&&(e.emissiveMap.value=r.emissiveMap,n(r.emissiveMap,e.emissiveMapTransform)),r.specularMap&&(e.specularMap.value=r.specularMap,n(r.specularMap,e.specularMapTransform)),r.alphaTest>0&&(e.alphaTest.value=r.alphaTest);let i=t.get(r),a=i.envMap,o=i.envMapRotation;a&&(e.envMap.value=a,e.envMapRotation.value.setFromMatrix4(eg.makeRotationFromEuler(o)).transpose(),a.isCubeTexture&&a.isRenderTargetTexture===!1&&e.envMapRotation.value.premultiply(tg),e.reflectivity.value=r.reflectivity,e.ior.value=r.ior,e.refractionRatio.value=r.refractionRatio),r.lightMap&&(e.lightMap.value=r.lightMap,e.lightMapIntensity.value=r.lightMapIntensity,n(r.lightMap,e.lightMapTransform)),r.aoMap&&(e.aoMap.value=r.aoMap,e.aoMapIntensity.value=r.aoMapIntensity,n(r.aoMap,e.aoMapTransform))}function i(e,t,r,i){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.size.value=t.size*r,e.scale.value=i*.5,t.map&&(e.map.value=t.map,n(t.map,e.uvTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function a(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.rotation.value=t.rotation,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function o(e,t){e.metalness.value=t.metalness,t.metalnessMap&&(e.metalnessMap.value=t.metalnessMap,n(t.metalnessMap,e.metalnessMapTransform)),e.roughness.value=t.roughness,t.roughnessMap&&(e.roughnessMap.value=t.roughnessMap,n(t.roughnessMap,e.roughnessMapTransform)),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)}function s(e,t,r){e.ior.value=t.ior,t.diffuseRoughness>0&&(e.diffuseRoughness.value=t.diffuseRoughness,t.diffuseRoughnessMap&&(e.diffuseRoughnessMap.value=t.diffuseRoughnessMap,n(t.diffuseRoughnessMap,e.diffuseRoughnessMapTransform))),t.sheen>0&&(e.sheenColor.value.copy(t.sheenColor).multiplyScalar(t.sheen),e.sheenRoughness.value=t.sheenRoughness,t.sheenColorMap&&(e.sheenColorMap.value=t.sheenColorMap,n(t.sheenColorMap,e.sheenColorMapTransform)),t.sheenRoughnessMap&&(e.sheenRoughnessMap.value=t.sheenRoughnessMap,n(t.sheenRoughnessMap,e.sheenRoughnessMapTransform))),t.clearcoat>0&&(e.clearcoat.value=t.clearcoat,e.clearcoatRoughness.value=t.clearcoatRoughness,t.clearcoatMap&&(e.clearcoatMap.value=t.clearcoatMap,n(t.clearcoatMap,e.clearcoatMapTransform)),t.clearcoatRoughnessMap&&(e.clearcoatRoughnessMap.value=t.clearcoatRoughnessMap,n(t.clearcoatRoughnessMap,e.clearcoatRoughnessMapTransform)),t.clearcoatNormalMap&&(e.clearcoatNormalMap.value=t.clearcoatNormalMap,n(t.clearcoatNormalMap,e.clearcoatNormalMapTransform),e.clearcoatNormalScale.value.copy(t.clearcoatNormalScale),t.side===1&&e.clearcoatNormalScale.value.negate())),t.dispersion>0&&(e.dispersion.value=t.dispersion),t.retroreflectivity>0&&(e.retroreflectivity.value=t.retroreflectivity),t.iridescence>0&&(e.iridescence.value=t.iridescence,e.iridescenceIOR.value=t.iridescenceIOR,e.iridescenceThicknessMinimum.value=t.iridescenceThicknessMinimum,e.iridescenceThicknessMaximum.value=t.iridescenceThicknessMaximum,t.iridescenceMap&&(e.iridescenceMap.value=t.iridescenceMap,n(t.iridescenceMap,e.iridescenceMapTransform)),t.iridescenceThicknessMap&&(e.iridescenceThicknessMap.value=t.iridescenceThicknessMap,n(t.iridescenceThicknessMap,e.iridescenceThicknessMapTransform))),t.transmission>0&&(e.transmission.value=t.transmission,e.transmissionSamplerMap.value=r.texture,e.transmissionSamplerSize.value.set(r.width,r.height),t.transmissionMap&&(e.transmissionMap.value=t.transmissionMap,n(t.transmissionMap,e.transmissionMapTransform)),e.thickness.value=t.thickness,t.thicknessMap&&(e.thicknessMap.value=t.thicknessMap,n(t.thicknessMap,e.thicknessMapTransform)),e.attenuationDistance.value=t.attenuationDistance,e.attenuationColor.value.copy(t.attenuationColor)),t.anisotropy>0&&(e.anisotropyVector.value.set(t.anisotropy*Math.cos(t.anisotropyRotation),t.anisotropy*Math.sin(t.anisotropyRotation)),t.anisotropyMap&&(e.anisotropyMap.value=t.anisotropyMap,n(t.anisotropyMap,e.anisotropyMapTransform))),e.specularIntensity.value=t.specularIntensity,e.specularColor.value.copy(t.specularColor),t.specularColorMap&&(e.specularColorMap.value=t.specularColorMap,n(t.specularColorMap,e.specularColorMapTransform)),t.specularIntensityMap&&(e.specularIntensityMap.value=t.specularIntensityMap,n(t.specularIntensityMap,e.specularIntensityMapTransform))}return{refreshFogUniforms:function(t,n){n.color.getRGB(t.fogColor.value,mo(e)),n.isFog?(t.fogNear.value=n.near,t.fogFar.value=n.far):n.isFogExp2&&(t.fogDensity.value=n.density)},refreshMaterialUniforms:function(e,c,l,u,d){c.isNodeMaterial?c.uniformsNeedUpdate=!1:c.isMeshBasicMaterial?r(e,c):c.isMeshLambertMaterial?(r(e,c),c.envMap&&(e.envMapIntensity.value=c.envMapIntensity)):c.isMeshToonMaterial?(r(e,c),function(e,t){t.gradientMap&&(e.gradientMap.value=t.gradientMap)}(e,c)):c.isMeshPhongMaterial?(r(e,c),function(e,t){e.specular.value.copy(t.specular),e.shininess.value=Math.max(t.shininess,1e-4)}(e,c),c.envMap&&(e.envMapIntensity.value=c.envMapIntensity)):c.isMeshStandardMaterial?(r(e,c),o(e,c),c.isMeshPhysicalMaterial&&s(e,c,d)):c.isMeshMatcapMaterial?(r(e,c),function(e,t){t.matcap&&(e.matcap.value=t.matcap)}(e,c)):c.isMeshDepthMaterial?r(e,c):c.isMeshDistanceMaterial?(r(e,c),function(e,n){let r=t.get(n).light;e.referencePosition.value.setFromMatrixPosition(r.matrixWorld),e.nearDistance.value=r.shadow.camera.near,e.farDistance.value=r.shadow.camera.far}(e,c)):c.isMeshNormalMaterial?r(e,c):c.isLineBasicMaterial?(function(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform))}(e,c),c.isLineDashedMaterial&&function(e,t){e.dashSize.value=t.dashSize,e.totalSize.value=t.dashSize+t.gapSize,e.scale.value=t.scale}(e,c)):c.isPointsMaterial?i(e,c,l,u):c.isSpriteMaterial?a(e,c):c.isShadowMaterial?(e.color.value.copy(c.color),e.opacity.value=c.opacity):c.isShaderMaterial&&(c.uniformsNeedUpdate=!1)}}}function rg(e,t,n,r){let i={},a={};function o(t){let n=i[t.id],r=t.uniforms,a=t.__cache;e.bindBuffer(e.UNIFORM_BUFFER,n);for(let e=0,t=r.length;e<t;e++){let t=r[e];if(Array.isArray(t))for(let n=0,r=t.length;n<r;n++)s(t[n],e,n,a);else s(t,e,0,a)}e.bindBuffer(e.UNIFORM_BUFFER,null)}function s(t,n,r,i){if(l(t,n,r,i)===!0){let n=t.__offset,r=t.value;if(Array.isArray(r)){let e=0;for(let n=0;n<r.length;n++){let i=r[n],a=f(i,!0);c(i,t.__data,e),e+=a.storage/Float32Array.BYTES_PER_ELEMENT}}else c(r,t.__data,0);e.bufferSubData(e.UNIFORM_BUFFER,n,t.__data)}}function c(e,t,n){typeof e==`number`||typeof e==`boolean`?t[n]=e:e.isMatrix3?(t[n]=e.elements[0],t[n+1]=e.elements[1],t[n+2]=e.elements[2],t[n+3]=0,t[n+4]=e.elements[3],t[n+5]=e.elements[4],t[n+6]=e.elements[5],t[n+7]=0,t[n+8]=e.elements[6],t[n+9]=e.elements[7],t[n+10]=e.elements[8],t[n+11]=0):ArrayBuffer.isView(e)?t.set(e.subarray(0,t.length-n),n):e.toArray(t,n)}function l(e,t,n,r){let i=e.value,a=t+`_`+n;if(Array.isArray(i)){r[a]===void 0&&(r[a]=[]);let e=r[a],t=!1;for(let n=0;n<i.length;n++)u(i[n],e,n)===!0&&(t=!0);return t}return u(i,r,a)}function u(e,t,n){if(t[n]===void 0)return t[n]=typeof e==`number`||typeof e==`boolean`?e:ArrayBuffer.isView(e)?e.slice():e.clone(),!0;{let r=t[n];if(typeof e==`number`||typeof e==`boolean`){if(r!==e)return t[n]=e,!0}else if(ArrayBuffer.isView(e))return!0;else if(r.equals(e)===!1)return r.copy(e),!0}return!1}function d(e){let t=e.uniforms,n=0;for(let e=0,r=t.length;e<r;e++){let r=Array.isArray(t[e])?t[e]:[t[e]];for(let i=0,a=r.length;i<a;i++){let a=r[i],o=Array.isArray(a.value)?a.value:[a.value],s=Array.isArray(t[e])||Array.isArray(a.value),c=n;for(let e=0,t=o.length;e<t;e++){let t=f(o[e],s),r=n%16,i=r%t.boundary,a=r+i;n+=i,a!==0&&16-a<t.storage&&(n+=16-a),e===0&&(c=n),n+=t.storage}a.__data=new(a.type===`int`?Int32Array:a.type===`uint`?Uint32Array:Float32Array)((n-c)/Float32Array.BYTES_PER_ELEMENT),a.__offset=c}}let r=n%16;return r>0&&(n+=16-r),e.__size=n,e.__cache={},this}function f(e,t){let n={boundary:0,storage:0};return typeof e==`number`||typeof e==`boolean`?(n.boundary=4,n.storage=4):e.isVector2?(n.boundary=8,n.storage=8):e.isVector3||e.isColor?(n.boundary=16,n.storage=12):e.isVector4?(n.boundary=16,n.storage=16):e.isMatrix3?(n.boundary=16,n.storage=48):e.isMatrix4?(n.boundary=16,n.storage=64):e.isTexture?L(`WebGLRenderer: Texture samplers can not be part of an uniforms group.`):ArrayBuffer.isView(e)?(n.boundary=16,n.storage=e.byteLength):L(`WebGLRenderer: Unsupported uniform value type.`,e),t===!0&&(n.boundary=16,n.storage=Math.ceil(n.storage/16)*16),n}function p(t){let n=t.target;n.removeEventListener(`dispose`,p),e.deleteBuffer(i[n.id]),delete i[n.id],delete a[n.id]}return{bind:function(e,t){let n=t.program;r.uniformBlockBinding(e,n,i[e.id])},update:function(n,s){let c=i[n.id];c===void 0&&(d(n),c=function(t){let n=e.createBuffer(),r=t.__size,i=t.usage;return e.bindBuffer(e.UNIFORM_BUFFER,n),e.bufferData(e.UNIFORM_BUFFER,r,i),e.bindBuffer(e.UNIFORM_BUFFER,null),n}(n),i[n.id]=c,n.addEventListener(`dispose`,p));let l=s.program;r.updateUBOMapping(n,l);let u=t.render.frame;a[n.id]!==u&&(o(n),a[n.id]=u)},dispose:function(){for(let t in i)e.deleteBuffer(i[t]);i={},a={}}}}var ig=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),ag=null;function og(){return ag===null&&(ag=new it(ig,16,16,d,lt),ag.name=`DFG_LUT`,ag.minFilter=_i,ag.magFilter=_i,ag.wrapS=dr,ag.wrapT=dr,ag.generateMipmaps=!1,ag.needsUpdate=!0),ag}var sg=class{constructor(e={}){let{canvas:t=or(),context:n=null,depth:r=!0,stencil:i=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:s=!0,preserveDrawingBuffer:c=!1,powerPreference:l=`default`,failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:d=!1,outputBufferType:f=_n}=e;this.isWebGLRenderer=!0;let p;if(n!==null){if(typeof WebGLRenderingContext<`u`&&n instanceof WebGLRenderingContext)throw Error(`THREE.WebGLRenderer: WebGL 1 is not supported since r163.`);p=n.getContextAttributes().alpha}else p=a;let m=f,h=new Set([oa,lo,ce]),g=new Set([_n,pr,da,fi,rn,hi]),_=new Uint32Array(4),v=new Int32Array(4),y={textures:[],min:[],max:[],resolution:[]},b=null,x=null,S=[],C=[],w=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=0,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let T=this,E=!1,D=null,O=null,A=null,j=null;this._outputColorSpace=k;let ee=0,te=0,M=null,ne=-1,N=null,ie=new to,ae=new to,oe=null,se=new W(0),P=0,F=t.width,le=t.height,ue=1,de=null,fe=null,pe=new to(0,0,F,le),me=new to(0,0,F,le),he=!1,ge=new re,et=new _e,I=!1,nt=!1,rt=new sr,it=new K,at=new to,ot={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},st=!1;function ct(){return M===null?ue:1}let R=n;function ut(e,n){return t.getContext(e,n)}let dt,ft,z,pt,B,V,mt,ht,gt,_t,H,tn,nn,an,on,sn,cn,ln,un,dn,U,fn,pn;try{let e={alpha:!0,depth:r,stencil:i,antialias:o,premultipliedAlpha:s,preserveDrawingBuffer:c,powerPreference:l,failIfMajorPerformanceCaveat:u};if(`setAttribute`in t&&t.setAttribute(`data-engine`,`three.js r187`),t.addEventListener(`webglcontextlost`,gn,!1),t.addEventListener(`webglcontextrestored`,er,!1),t.addEventListener(`webglcontextcreationerror`,tr,!1),R===null){let t=`webgl2`;if((R=ut(t,e))===null)throw ut(t)?Error(`THREE.WebGLRenderer: Error creating WebGL context with your selected attributes.`):Error(`THREE.WebGLRenderer: Error creating WebGL context.`)}mn()}catch(e){throw t.removeEventListener(`webglcontextlost`,gn,!1),t.removeEventListener(`webglcontextrestored`,er,!1),t.removeEventListener(`webglcontextcreationerror`,tr,!1),ao(`WebGLRenderer: `+e.message),e}function mn(){dt=new gc(R),dt.init(),U=new ph(R,dt),ft=new ms(R,dt,e,U),z=new dh(R,dt),ft.reversedDepthBuffer&&d&&z.buffers.depth.setReversed(!0),O=R.createFramebuffer(),A=R.createFramebuffer(),j=R.createFramebuffer(),pt=new tl(R),B=new lm,V=new fh(R,dt,z,B,ft,U,pt),mt=new hc(T),ht=new os(R),fn=new fs(R,ht),gt=new _c(R,ht,pt,fn),_t=new rl(R,gt,ht,fn,pt),ln=new nl(R,ft,V),on=new hs(B),H=new cm(T,mt,dt,ft,fn,on),tn=new ng(T,B),nn=new pm,an=new nh(dt),cn=new ds(T,mt,z,_t,p,s),sn=new uh(T,_t,ft),pn=new rg(R,pt,ft,z),un=new ps(R,dt,pt),dn=new el(R,dt,pt),pt.programs=H.programs,T.capabilities=ft,T.extensions=dt,T.properties=B,T.renderLists=nn,T.shadowMap=sn,T.state=z,T.info=pt}m!==1009&&(w=new al(m,t.width,t.height,o,r,i));let hn=new _h(T,R);this.xr=hn,this.getContext=function(){return R},this.getContextAttributes=function(){return R.getContextAttributes()},this.forceContextLoss=function(){let e=dt.get(`WEBGL_lose_context`);e&&e.loseContext()},this.forceContextRestore=function(){let e=dt.get(`WEBGL_lose_context`);e&&e.restoreContext()},this.getPixelRatio=function(){return ue},this.setPixelRatio=function(e){e!==void 0&&(ue=e,this.setSize(F,le,!1))},this.getSize=function(e){return e.set(F,le)},this.setSize=function(e,n,r=!0){hn.isPresenting?L(`WebGLRenderer: Can't change size while VR device is presenting.`):(F=e,le=n,t.width=Math.floor(e*ue),t.height=Math.floor(n*ue),r===!0&&(t.style.width=e+`px`,t.style.height=n+`px`),w!==null&&w.setSize(t.width,t.height),this.setViewport(0,0,e,n))},this.getDrawingBufferSize=function(e){return e.set(F*ue,le*ue).floor()},this.setDrawingBufferSize=function(e,n,r){F=e,le=n,ue=r,t.width=Math.floor(e*r),t.height=Math.floor(n*r),this.setViewport(0,0,e,n)},this.setEffects=function(e){if(m===1009)ao(`WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.`);else{if(e){for(let t=0;t<e.length;t++)if(e[t].isOutputPass===!0){L(`WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.`);break}}w.setEffects(e||[])}},this.getCurrentViewport=function(e){return e.copy(ie)},this.getViewport=function(e){return e.copy(pe)},this.setViewport=function(e,t,n,r){e.isVector4?pe.set(e.x,e.y,e.z,e.w):pe.set(e,t,n,r),z.viewport(ie.copy(pe).multiplyScalar(ct()).round())},this.getScissor=function(e){return e.copy(me)},this.setScissor=function(e,t,n,r){e.isVector4?me.set(e.x,e.y,e.z,e.w):me.set(e,t,n,r),z.scissor(ae.copy(me).multiplyScalar(ct()).round())},this.getScissorTest=function(){return he},this.setScissorTest=function(e){z.setScissorTest(he=e)},this.setOpaqueSort=function(e){de=e},this.setTransparentSort=function(e){fe=e},this.getClearColor=function(e){return e.copy(cn.getClearColor())},this.setClearColor=function(){cn.setClearColor(...arguments)},this.getClearAlpha=function(){return cn.getClearAlpha()},this.setClearAlpha=function(){cn.setClearAlpha(...arguments)},this.clear=function(e=!0,t=!0,n=!0){let r=0;if(e){let e=!1;if(M!==null){let t=M.texture.format;e=h.has(t)}if(e){let e=M.texture.type,t=g.has(e),n=cn.getClearColor(),r=cn.getClearAlpha(),i=n.r,a=n.g,o=n.b;t?(_[0]=i,_[1]=a,_[2]=o,_[3]=r,R.clearBufferuiv(R.COLOR,0,_)):(v[0]=i,v[1]=a,v[2]=o,v[3]=r,R.clearBufferiv(R.COLOR,0,v))}else r|=R.COLOR_BUFFER_BIT}t&&(r|=R.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),n&&(r|=R.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(0xffffffff)),r!==0&&R.clear(r)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(e){e.setRenderer(this),D=e},this.dispose=function(){t.removeEventListener(`webglcontextlost`,gn,!1),t.removeEventListener(`webglcontextrestored`,er,!1),t.removeEventListener(`webglcontextcreationerror`,tr,!1),cn.dispose(),nn.dispose(),an.dispose(),V.dispose(),B.dispose(),mt.dispose(),_t.dispose(),gt.dispose(),fn.dispose(),pn.dispose(),H.dispose(),hn.dispose(),hn.removeEventListener(`sessionstart`,cr),hn.removeEventListener(`sessionend`,lr),ur.stop()};function gn(e){e.preventDefault(),tt(`WebGLRenderer: Context Lost.`),E=!0}function er(){tt(`WebGLRenderer: Context Restored.`),E=!1;let e=pt.autoReset,t=sn.enabled,n=sn.autoUpdate,r=sn.needsUpdate,i=sn.type;mn(),pt.autoReset=e,sn.enabled=t,sn.autoUpdate=n,sn.needsUpdate=r,sn.type=i}function tr(e){ao(`WebGLRenderer: A WebGL context could not be created. Reason: `,e.statusMessage)}function rr(e){let t=e.target;t.removeEventListener(`dispose`,rr),function(e){(function(e){let t=B.get(e).programs;t!==void 0&&(t.forEach(function(e){H.releaseProgram(e)}),e.isShaderMaterial&&H.releaseShaderCache(e))})(e),B.remove(e)}(t)}this.renderBufferDirect=function(e,t,n,r,i,a){t===null&&(t=ot);let o=i.isMesh&&i.matrixWorld.determinantAffine()<0,s=ri(e,t,n,r,i);z.setMaterial(r,o);let c=n.index,l=1;if(r.wireframe===!0){if((c=gt.getWireframeAttribute(n))===void 0)return;l=2}let u=n.drawRange,d=n.attributes.position,f=u.start*l,p=(u.start+u.count)*l;a!==null&&(f=Math.max(f,a.start*l),p=Math.min(p,(a.start+a.count)*l)),c===null?d!=null&&(f=Math.max(f,0),p=Math.min(p,d.count)):(f=Math.max(f,0),p=Math.min(p,c.count));let m=p-f;if(m<0||m===1/0)return;fn.setup(i,r,s,n,c);let h,g=un;if(c!==null&&(h=ht.get(c),(g=dn).setIndex(h)),i.isMesh)r.wireframe===!0?(z.setLineWidth(r.wireframeLinewidth*ct()),g.setMode(R.LINES)):g.setMode(R.TRIANGLES);else if(i.isLine){let e=r.linewidth;e===void 0&&(e=1),z.setLineWidth(e*ct()),i.isLineSegments?g.setMode(R.LINES):i.isLineLoop?g.setMode(R.LINE_LOOP):g.setMode(R.LINE_STRIP)}else i.isPoints?g.setMode(R.POINTS):i.isSprite&&g.setMode(R.TRIANGLES);if(i.isBatchedMesh){if(dt.get(`WEBGL_multi_draw`))g.renderMultiDraw(i._multiDrawStarts,i._multiDrawCounts,i._multiDrawCount);else{let e=i._multiDrawStarts,t=i._multiDrawCounts,n=i._multiDrawCount,a=c?ht.get(c).bytesPerElement:1,o=B.get(r).currentProgram.getUniforms();for(let r=0;r<n;r++)o.setValue(R,`_gl_DrawID`,r),g.render(e[r]/a,t[r])}}else if(i.isInstancedMesh)g.renderInstances(f,m,i.count);else if(n.isInstancedBufferGeometry){let e=n._maxInstanceCount===void 0?1/0:n._maxInstanceCount,t=Math.min(n.instanceCount,e);g.renderInstances(f,m,t)}else g.render(f,m)};function ir(e,t,n,r){D!==null&&e.isNodeMaterial&&D.setObject(r,e),I===!0&&on.setState(e,n,!1),e.transparent===!0&&e.side===2&&e.forceSinglePass===!1?(e.side=1,e.needsUpdate=!0,_r(e,t,r),e.side=0,e.needsUpdate=!0,_r(e,t,r),e.side=2):_r(e,t,r)}this.compile=function(e,t,n=null){n===null&&(n=e),D!==null&&D.renderStart(e,t,n),x=an.get(n),x.init(t),C.push(x),n.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(x.pushLight(e),e.castShadow&&x.pushShadow(e))}),e!==n&&e.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(x.pushLight(e),e.castShadow&&x.pushShadow(e))}),x.setupLights(),D!==null&&D.updateLights(x.state.lightsArray),nt=this.localClippingEnabled,(I=on.init(this.clippingPlanes,nt))===!0&&on.setGlobalState(this.clippingPlanes,t),D!==null&&sn.render(x.state.shadowsArray,n,t);let r=new Set;return e.traverse(function(e){if(!(e.isMesh||e.isPoints||e.isLine||e.isSprite))return;let i=e.material;if(i){if(Array.isArray(i))for(let a=0;a<i.length;a++){let o=i[a];ir(o,n,t,e),r.add(o)}else ir(i,n,t,e),r.add(i)}}),x=C.pop(),D!==null&&D.renderEnd(),r},this.compileAsync=function(e,t,n=null){let r=this.compile(e,t,n);return new Promise(t=>{function n(){r.forEach(function(e){let t=B.get(e).currentProgram;(t===void 0||t.isReady())&&r.delete(e)}),r.size===0?t(e):setTimeout(n,10)}dt.get(`KHR_parallel_shader_compile`)===null?setTimeout(n,10):n()})};let ar=null;function cr(){ur.stop()}function lr(){ur.start()}let ur=new as;ur.setAnimationLoop(function(e){ar&&ar(e)}),typeof self<`u`&&ur.setContext(self),this.setAnimationLoop=function(e){ar=e,hn.setAnimationLoop(e),e===null?ur.stop():ur.start()},hn.addEventListener(`sessionstart`,cr),hn.addEventListener(`sessionend`,lr),this.render=function(e,t){if(t!==void 0&&t.isCamera!==!0){ao(`WebGLRenderer.render: camera is not an instance of THREE.Camera.`);return}if(E===!0)return;D!==null&&D.renderStart(e,t);let n=hn.enabled===!0&&hn.isPresenting===!0,r=w!==null&&(M===null||n)&&w.begin(T,M);if(e.matrixWorldAutoUpdate===!0&&e.updateMatrixWorld(),t.parent===null&&t.matrixWorldAutoUpdate===!0&&t.updateMatrixWorld(),hn.enabled===!0&&hn.isPresenting===!0&&(w===null||w.isCompositing()===!1)&&(hn.cameraAutoUpdate===!0&&hn.updateCamera(t),t=hn.getCamera()),e.isScene===!0&&e.onBeforeRender(T,e,t,M),x=an.get(e,C.length),x.init(t),x.state.textureUnits=V.getTextureUnits(),C.push(x),rt.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),t.isArrayCamera?et.setFromArrayCamera(t):ge.setFromProjectionMatrix(rt,nr,t.reversedDepth),nt=this.localClippingEnabled,I=on.init(this.clippingPlanes,nt),b=nn.get(e,S.length),b.init(),S.push(b),this.info.render.frame++,hn.enabled===!0&&hn.isPresenting===!0){let e=T.xr.getDepthSensingMesh();e!==null&&dr(e,t,-1/0,T.sortObjects)}dr(e,t,0,T.sortObjects),b.finish(),D!==null&&D.updateLights(x.state.lightsArray),T.sortObjects===!0&&b.sort(de,fe),(st=hn.enabled===!1||hn.isPresenting===!1||hn.hasDepthSensing()===!1)&&cn.addToRenderList(b,e),this.info.autoReset===!0&&this.info.reset(),I===!0&&on.beginShadows();let i=x.state.shadowsArray;if(sn.render(i,e,t),I===!0&&on.endShadows(),(r&&w.hasRenderPass())===!1){let n=b.opaque,r=b.transmissive;if(x.setupLights(),t.isArrayCamera){let i=t.cameras;if(r.length>0)for(let t=0,a=i.length;t<a;t++)fr(n,r,e,i[t]);st&&cn.render(e);for(let t=0,n=i.length;t<n;t++){let n=i[t];G(b,e,n,n.viewport)}}else r.length>0&&fr(n,r,e,t),st&&cn.render(e),G(b,e,t)}M!==null&&te===0&&(V.updateMultisampleRenderTarget(M),V.updateRenderTargetMipmap(M)),r&&w.end(T),e.isScene===!0&&e.onAfterRender(T,e,t),fn.resetDefaultState(),ne=-1,N=null,C.pop(),C.length>0?(x=C[C.length-1],V.setTextureUnits(x.state.textureUnits),I===!0&&on.setGlobalState(T.clippingPlanes,x.state.camera)):x=null,S.pop(),b=S.length>0?S[S.length-1]:null,D!==null&&D.renderEnd()};function dr(e,t,n,r){if(e.visible===!1)return;if(e.layers.test(t.layers)){if(e.isGroup)n=e.renderOrder;else if(e.isLOD)e.autoUpdate===!0&&e.update(t);else if(e.isLight)x.pushLight(e),e.castShadow&&x.pushShadow(e);else if(e.isSprite){let i=t.isArrayCamera?et:ge;if(!e.frustumCulled||e.intersectsFrustum(i)){r&&at.setFromMatrixPosition(e.matrixWorld).applyMatrix4(rt);let i=_t.update(e),a=e.material;a.visible&&b.push(e,i,a,n,at.z,null,t)}}else if(e.isMesh||e.isLine||e.isPoints){let i=t.isArrayCamera?et:ge;if(!e.frustumCulled||e.intersectsFrustum(i)){let i=_t.update(e),a=e.material;if(r&&(e.boundingSphere===void 0?(i.boundingSphere===null&&i.computeBoundingSphere(),at.copy(i.boundingSphere.center)):(e.boundingSphere===null&&e.computeBoundingSphere(),at.copy(e.boundingSphere.center)),at.applyMatrix4(e.matrixWorld).applyMatrix4(rt)),Array.isArray(a)){let r=i.groups;for(let o=0,s=r.length;o<s;o++){let s=r[o],c=a[s.materialIndex];c&&c.visible&&b.push(e,i,c,n,at.z,s,t)}}else a.visible&&b.push(e,i,a,n,at.z,null,t)}}}let i=e.children;for(let e=0,a=i.length;e<a;e++)dr(i[e],t,n,r)}function G(e,t,n,r){let{opaque:i,transmissive:a,transparent:o}=e;x.setupLightsView(n),I===!0&&on.setGlobalState(T.clippingPlanes,n),r&&z.viewport(ie.copy(r)),i.length>0&&mr(i,t,n),a.length>0&&mr(a,t,n),o.length>0&&mr(o,t,n),z.buffers.depth.setTest(!0),z.buffers.depth.setMask(!0),z.buffers.color.setMask(!0),z.setPolygonOffset(!1)}function fr(e,t,n,r){if((n.isScene===!0?n.overrideMaterial:null)!==null)return;if(x.state.transmissionRenderTarget[r.id]===void 0){let e=dt.has(`EXT_color_buffer_half_float`)||dt.has(`EXT_color_buffer_float`);x.state.transmissionRenderTarget[r.id]=new ta(1,1,{generateMipmaps:!0,type:e?lt:_n,minFilter:pa,samples:Math.max(4,ft.samples),stencilBuffer:i,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:en.workingColorSpace})}let a=x.state.transmissionRenderTarget[r.id],o=r.viewport||ie;a.setSize(o.z*T.transmissionResolutionScale,o.w*T.transmissionResolutionScale);let s=T.getRenderTarget(),c=T.getActiveCubeFace(),l=T.getActiveMipmapLevel();T.setRenderTarget(a),T.getClearColor(se),(P=T.getClearAlpha())<1&&T.setClearColor(0xffffff,.5),T.clear(),st&&cn.render(n);let u=T.toneMapping;T.toneMapping=0;let d=r.viewport;if(r.viewport!==void 0&&(r.viewport=void 0),x.setupLightsView(r),I===!0&&on.setGlobalState(T.clippingPlanes,r),mr(e,n,r),V.updateMultisampleRenderTarget(a),V.updateRenderTargetMipmap(a),dt.has(`WEBGL_multisampled_render_to_texture`)===!1){let e=!1;for(let i=0,a=t.length;i<a;i++){let{object:a,geometry:o,material:s,group:c}=t[i];if(s.side===2&&a.layers.test(r.layers)){let t=s.side;s.side=1,s.needsUpdate=!0,hr(a,n,r,o,s,c),s.side=t,s.needsUpdate=!0,e=!0}}e===!0&&(V.updateMultisampleRenderTarget(a),V.updateRenderTargetMipmap(a))}T.setRenderTarget(s,c,l),T.setClearColor(se,P),d!==void 0&&(r.viewport=d),T.toneMapping=u}function mr(e,t,n){let r=t.isScene===!0?t.overrideMaterial:null;for(let i=0,a=e.length;i<a;i++){let a=e[i],{object:o,geometry:s,group:c}=a,l=a.material;l.allowOverride===!0&&r!==null&&(l=r),o.layers.test(n.layers)&&hr(o,t,n,s,l,c)}}function hr(e,t,n,r,i,a){D!==null&&i.isNodeMaterial&&D.setObject(e,i),e.onBeforeRender(T,t,n,r,i,a),e.modelViewMatrix.multiplyMatrices(n.matrixWorldInverse,e.matrixWorld),e.normalMatrix.getNormalMatrix(e.modelViewMatrix),i.onBeforeRender(T,t,n,r,e,a),i.transparent===!0&&i.side===2&&i.forceSinglePass===!1?(i.side=1,i.needsUpdate=!0,T.renderBufferDirect(n,t,r,i,e,a),i.side=0,i.needsUpdate=!0,T.renderBufferDirect(n,t,r,i,e,a),i.side=2):T.renderBufferDirect(n,t,r,i,e,a),e.onAfterRender(T,t,n,r,i,a)}function gr(e){let t=0;for(let n of e)n.texture!==null&&t++;return t}function _r(e,t,n){t.isScene!==!0&&(t=ot);let r=B.get(e),i=x.state.lights,a=x.state.shadowsArray,o=i.state.version,s=H.getParameters(e,i.state,a,t,n,x.state.lightProbeGridArray),c=H.getProgramCacheKey(s),l=r.programs;r.environment=e.isMeshStandardMaterial||e.isMeshLambertMaterial||e.isMeshPhongMaterial?t.environment:null,r.fog=t.fog;let u=e.isMeshStandardMaterial||e.isMeshLambertMaterial&&!e.envMap||e.isMeshPhongMaterial&&!e.envMap;r.envMap=mt.get(e.envMap||r.environment,u),r.envMapRotation=r.environment!==null&&e.envMap===null?t.environmentRotation:e.envMapRotation,l===void 0&&(e.addEventListener(`dispose`,rr),l=new Map,r.programs=l,r.programVariants=new Map);let d=l.get(c);if(d!==void 0){if(r.currentProgram===d&&r.lightsStateVersion===o)return ni(e,s),d}else s.uniforms=H.getUniforms(e),D!==null&&e.isNodeMaterial&&D.build(e,n,s),e.onBeforeCompile(s,T),d=H.acquireProgram(s,c),l.set(c,d),r.uniforms=s.uniforms;let f=r.uniforms;return(!e.isShaderMaterial&&!e.isRawShaderMaterial||e.clipping===!0)&&(f.clippingPlanes=on.uniform),ni(e,s),r.needsLights=e.isMeshLambertMaterial||e.isMeshToonMaterial||e.isMeshPhongMaterial||e.isMeshStandardMaterial||e.isShadowMaterial||e.isShaderMaterial&&e.lights===!0,r.lightsStateVersion=o,r.needsLights&&(f.ambientLightColor.value=i.state.ambient,f.lightProbe.value=i.state.probe,f.sunLights.value=i.state.sun,f.sunLightShadows.value=i.state.sunShadow,f.directionalLights.value=i.state.directional,f.directionalLightShadows.value=i.state.directionalShadow,f.spotLights.value=i.state.spot,f.spotLightShadows.value=i.state.spotShadow,f.rectAreaLights.value=i.state.rectArea,f.ltc_1.value=i.state.rectAreaLTC1,f.ltc_2.value=i.state.rectAreaLTC2,f.pointLights.value=i.state.point,f.pointLightShadows.value=i.state.pointShadow,f.hemisphereLights.value=i.state.hemi,f.sunShadowMatrix.value=i.state.sunShadowMatrix,f.sunShadowCascade.value=i.state.sunShadowCascade,f.directionalShadowMatrix.value=i.state.directionalShadowMatrix,f.spotLightMatrix.value=i.state.spotLightMatrix,f.spotLightMap.value=i.state.spotLightMap,f.pointShadowMatrix.value=i.state.pointShadowMatrix),r.numLightProbeGrids=gr(x.state.lightProbeGridArray),r.currentProgram=d,r.uniformsList=null,d}function ei(e,t,n,r,i){let a=B.get(e),o=a.currentProgram.id+`,`+r+`,`+i,s=a.programVariants.get(o);return s===void 0?(s=_r(e,t,n),a.programVariants.set(o,s)):(a.currentProgram=s,a.uniformsList=null,a.outputColorSpace=r,a.toneMapping=i),s}function ti(e){if(e.uniformsList===null){let t=e.currentProgram.getUniforms();e.uniformsList=hf.seqWithValue(t.seq,e.uniforms)}return e.uniformsList}function ni(e,t){let n=B.get(e);n.outputColorSpace=t.outputColorSpace,n.batching=t.batching,n.batchingColor=t.batchingColor,n.instancing=t.instancing,n.instancingColor=t.instancingColor,n.instancingMorph=t.instancingMorph,n.skinning=t.skinning,n.morphTargets=t.morphTargets,n.morphNormals=t.morphNormals,n.morphColors=t.morphColors,n.morphTargetsCount=t.morphTargetsCount,n.numClippingPlanes=t.numClippingPlanes,n.numIntersection=t.numClipIntersection,n.vertexAlphas=t.vertexAlphas,n.vertexTangents=t.vertexTangents,n.toneMapping=t.toneMapping}function ri(e,t,n,r,i){t.isScene!==!0&&(t=ot),V.resetTextureUnits();let a=t.fog,o=r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial?t.environment:null,s=M===null?T.outputColorSpace:M.isXRRenderTarget===!0?M.texture.colorSpace:en.workingColorSpace,c=r.isMeshStandardMaterial||r.isMeshLambertMaterial&&!r.envMap||r.isMeshPhongMaterial&&!r.envMap,l=mt.get(r.envMap||o,c),u=r.vertexColors===!0&&!!n.attributes.color&&n.attributes.color.itemSize===4,d=!!n.attributes.tangent&&(!!r.normalMap||r.anisotropy>0),f=!!n.morphAttributes.position,p=!!n.morphAttributes.normal,m=!!n.morphAttributes.color,h=0;r.toneMapped&&(M===null||M.isXRRenderTarget===!0)&&(h=T.toneMapping);let g=n.morphAttributes.position||n.morphAttributes.normal||n.morphAttributes.color,_=g===void 0?0:g.length,v=B.get(r),b=x.state.lights;if(I===!0&&(nt===!0||e!==N)){let t=e===N&&r.id===ne;on.setState(r,e,t)}let S=!1,C=!1;r.version===v.__version?v.needsLights&&v.lightsStateVersion!==b.state.version||i.isBatchedMesh&&v.batching===!1||!i.isBatchedMesh&&v.batching===!0||i.isBatchedMesh&&v.batchingColor===!0&&i._colorsTexture===null||i.isBatchedMesh&&v.batchingColor===!1&&i._colorsTexture!==null||i.isInstancedMesh&&v.instancing===!1||!i.isInstancedMesh&&v.instancing===!0||i.isSkinnedMesh&&v.skinning===!1||!i.isSkinnedMesh&&v.skinning===!0||i.isInstancedMesh&&v.instancingColor===!0&&i.instanceColor===null||i.isInstancedMesh&&v.instancingColor===!1&&i.instanceColor!==null||i.isInstancedMesh&&v.instancingMorph===!0&&i.morphTexture===null||i.isInstancedMesh&&v.instancingMorph===!1&&i.morphTexture!==null?S=!0:v.envMap===l?r.fog===!0&&v.fog!==a||v.numClippingPlanes!==void 0&&(v.numClippingPlanes!==on.numPlanes||v.numIntersection!==on.numIntersection)?S=!0:v.vertexAlphas===u&&v.vertexTangents===d&&v.morphTargets===f&&v.morphNormals===p&&v.morphColors===m&&v.morphTargetsCount===_&&v.numLightProbeGrids===gr(x.state.lightProbeGridArray)?(v.outputColorSpace!==s||v.toneMapping!==h)&&(C=!0):S=!0:S=!0:(S=!0,v.__version=r.version);let w=v.currentProgram;(S===!0||C===!0)&&(w=C===!0?ei(r,t,i,s,h):_r(r,t,i),D&&r.isNodeMaterial&&D.onUpdateProgram(r,w,v));let E=!1,O=!1,k=!1,A=w.getUniforms(),j=v.uniforms;if(z.useProgram(w.program)&&(k=O=E=!0),r.id!==ne&&(ne=r.id,O=!0),E||N!==e){z.buffers.depth.getReversed()&&e.reversedDepth!==!0&&(e._reversedDepth=!0,e.updateProjectionMatrix()),A.setValue(R,`projectionMatrix`,e.projectionMatrix),A.setValue(R,`viewMatrix`,e.matrixWorldInverse);let t=A.map.cameraPosition;t!==void 0&&t.setValue(R,it.setFromMatrixPosition(e.matrixWorld)),ft.logarithmicDepthBuffer&&A.setValue(R,`logDepthBufFC`,2/(Math.log(e.far+1)/Math.LN2)),(r.isMeshPhongMaterial||r.isMeshToonMaterial||r.isMeshLambertMaterial||r.isMeshBasicMaterial||r.isMeshStandardMaterial||r.isShaderMaterial)&&A.setValue(R,`isOrthographic`,e.isOrthographicCamera===!0),N!==e&&(N=e,k=O=!0)}if(v.needsLights&&(b.state.sunShadowMap.length>0&&A.setValue(R,`sunShadowMap`,b.state.sunShadowMap,V),b.state.directionalShadowMap.length>0&&A.setValue(R,`directionalShadowMap`,b.state.directionalShadowMap,V),b.state.spotShadowMap.length>0&&A.setValue(R,`spotShadowMap`,b.state.spotShadowMap,V),b.state.pointShadowMap.length>0&&A.setValue(R,`pointShadowMap`,b.state.pointShadowMap,V)),i.isSkinnedMesh){A.setOptional(R,i,`bindMatrix`),A.setOptional(R,i,`bindMatrixInverse`);let e=i.skeleton;e&&(e.boneTexture===null&&e.computeBoneTexture(),A.setValue(R,`boneTexture`,e.boneTexture,V))}i.isBatchedMesh&&(A.setOptional(R,i,`batchingTexture`),A.setValue(R,`batchingTexture`,i._matricesTexture,V),A.setOptional(R,i,`batchingIdTexture`),A.setValue(R,`batchingIdTexture`,i._indirectTexture,V),A.setOptional(R,i,`batchingColorTexture`),i._colorsTexture!==null&&A.setValue(R,`batchingColorTexture`,i._colorsTexture,V));let ee=n.morphAttributes;if((ee.position!==void 0||ee.normal!==void 0||ee.color!==void 0)&&ln.update(i,n,w),(O||v.receiveShadow!==i.receiveShadow)&&(v.receiveShadow=i.receiveShadow,A.setValue(R,`receiveShadow`,i.receiveShadow)),(r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial)&&r.envMap===null&&t.environment!==null&&(j.envMapIntensity.value=t.environmentIntensity),j.dfgLUT!==void 0&&(j.dfgLUT.value=og()),O){if(A.setValue(R,`toneMappingExposure`,T.toneMappingExposure),v.needsLights&&ii(j,k),a&&r.fog===!0&&tn.refreshFogUniforms(j,a),tn.refreshMaterialUniforms(j,r,ue,le,x.state.transmissionRenderTarget[e.id]),v.needsLights&&v.numLightProbeGrids>0){let e=y,t=0;for(let n of x.state.lightProbeGridArray)n.texture!==null&&(e.textures[t]=n.texture,e.min[t]=n.boundingBox.min,e.max[t]=n.boundingBox.max,e.resolution[t]=n.resolution,t++);for(let n in e)e[n].length=t;j.probesSH.value=e.textures,j.probesMin.value=e.min,j.probesMax.value=e.max,j.probesResolution.value=e.resolution}hf.upload(R,ti(v),j,V)}if(r.isShaderMaterial&&r.uniformsNeedUpdate===!0&&(hf.upload(R,ti(v),j,V),r.uniformsNeedUpdate=!1),r.isSpriteMaterial&&A.setValue(R,`center`,i.center),A.setValue(R,`modelViewMatrix`,i.modelViewMatrix),A.setValue(R,`normalMatrix`,i.normalMatrix),A.setValue(R,`modelMatrix`,i.matrixWorld),r.uniformsGroups!==void 0){let e=r.uniformsGroups;for(let t=0,n=e.length;t<n;t++){let n=e[t];pn.update(n,w),pn.bind(n,w)}}return w}function ii(e,t){e.ambientLightColor.needsUpdate=t,e.lightProbe.needsUpdate=t,e.sunLights.needsUpdate=t,e.sunLightShadows.needsUpdate=t,e.directionalLights.needsUpdate=t,e.directionalLightShadows.needsUpdate=t,e.pointLights.needsUpdate=t,e.pointLightShadows.needsUpdate=t,e.spotLights.needsUpdate=t,e.spotLightShadows.needsUpdate=t,e.rectAreaLights.needsUpdate=t,e.hemisphereLights.needsUpdate=t}this.getActiveCubeFace=function(){return ee},this.getActiveMipmapLevel=function(){return te},this.getRenderTarget=function(){return M},this.setRenderTargetTextures=function(e,t,n){let r=B.get(e);r.__autoAllocateDepthBuffer=e.resolveDepthBuffer===!1,r.__autoAllocateDepthBuffer===!1&&(r.__useRenderToTexture=!1),B.get(e.texture).__webglTexture=t,B.get(e.depthTexture).__webglTexture=r.__autoAllocateDepthBuffer?void 0:n,r.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(e,t){let n=B.get(e);n.__webglFramebuffer=t,n.__useDefaultFramebuffer=t===void 0},this.setRenderTarget=function(e,t=0,n=0){M=e,ee=t,te=n;let r=null,i=!1,a=!1;if(e){let o=B.get(e);if(o.__useDefaultFramebuffer!==void 0){z.bindFramebuffer(R.FRAMEBUFFER,o.__webglFramebuffer),ie.copy(e.viewport),ae.copy(e.scissor),oe=e.scissorTest,z.viewport(ie),z.scissor(ae),z.setScissorTest(oe),ne=-1;return}if(o.__webglFramebuffer===void 0)V.setupRenderTarget(e);else if(o.__hasExternalTextures)V.rebindTextures(e,B.get(e.texture).__webglTexture,B.get(e.depthTexture).__webglTexture);else if(e.depthBuffer){let t=e.depthTexture;if(o.__boundDepthTexture!==t){if(t!==null&&B.has(t)&&(e.width!==t.image.width||e.height!==t.image.height))throw Error(`THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.`);V.setupDepthRenderbuffer(e)}}let s=e.texture;(s.isData3DTexture||s.isDataArrayTexture||s.isCompressedArrayTexture)&&(a=!0);let c=B.get(e).__webglFramebuffer;e.isWebGLCubeRenderTarget?(r=Array.isArray(c[t])?c[t][n]:c[t],i=!0):r=e.samples>0&&V.useMultisampledRTT(e)===!1?B.get(e).__webglMultisampledFramebuffer:Array.isArray(c)?c[n]:c,ie.copy(e.viewport),ae.copy(e.scissor),oe=e.scissorTest}else ie.copy(pe).multiplyScalar(ue).floor(),ae.copy(me).multiplyScalar(ue).floor(),oe=he;if(n!==0&&(r=O),z.bindFramebuffer(R.FRAMEBUFFER,r)&&z.drawBuffers(e,r),z.viewport(ie),z.scissor(ae),z.setScissorTest(oe),i){let r=B.get(e.texture);R.framebufferTexture2D(R.FRAMEBUFFER,R.COLOR_ATTACHMENT0,R.TEXTURE_CUBE_MAP_POSITIVE_X+t,r.__webglTexture,n)}else if(a){let r=t;for(let t=0;t<e.textures.length;t++){let i=B.get(e.textures[t]);R.framebufferTextureLayer(R.FRAMEBUFFER,R.COLOR_ATTACHMENT0+t,i.__webglTexture,n,r)}}else if(e!==null&&n!==0){let t=B.get(e.texture);R.framebufferTexture2D(R.FRAMEBUFFER,R.COLOR_ATTACHMENT0,R.TEXTURE_2D,t.__webglTexture,n)}ne=-1};function ai(e){let t=B.get(e);return(t.__readFormat!==e.format||t.__readType!==e.type)&&(t.__readFormat=e.format,t.__readType=e.type,t.__formatReadable=ft.textureFormatReadable(e.format),t.__typeReadable=ft.textureTypeReadable(e.type)),t}this.readRenderTargetPixels=function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget)){ao(`WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);return}let c=B.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o],Array.isArray(c)&&(c=c[0])),c){z.bindFramebuffer(R.FRAMEBUFFER,c);try{let o=e.textures[s],c=o.format,l=o.type;e.textures.length>1&&R.readBuffer(R.COLOR_ATTACHMENT0+s);let u=ai(o);if(u.__formatReadable===!1){ao(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.`);return}if(u.__typeReadable===!1){ao(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.`);return}t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i&&R.readPixels(t,n,r,i,U.convert(c),U.convert(l),a)}finally{let e=M===null?null:B.get(M).__webglFramebuffer;z.bindFramebuffer(R.FRAMEBUFFER,e)}}},this.readRenderTargetPixelsAsync=async function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget))throw Error(`THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);let c=B.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o],Array.isArray(c)&&(c=c[0])),c){if(t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i){z.bindFramebuffer(R.FRAMEBUFFER,c);let o=e.textures[s],l=o.format,u=o.type;e.textures.length>1&&R.readBuffer(R.COLOR_ATTACHMENT0+s);let d=ai(o);if(d.__formatReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.`);if(d.__typeReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.`);let f=R.createBuffer();R.bindBuffer(R.PIXEL_PACK_BUFFER,f),R.bufferData(R.PIXEL_PACK_BUFFER,a.byteLength,R.STREAM_READ),R.readPixels(t,n,r,i,U.convert(l),U.convert(u),0),R.bindBuffer(R.PIXEL_PACK_BUFFER,null);let p=M===null?null:B.get(M).__webglFramebuffer;z.bindFramebuffer(R.FRAMEBUFFER,p);let m=R.fenceSync(R.SYNC_GPU_COMMANDS_COMPLETE,0);return R.flush(),await co(R,m,4),R.bindBuffer(R.PIXEL_PACK_BUFFER,f),R.getBufferSubData(R.PIXEL_PACK_BUFFER,0,a),R.bindBuffer(R.PIXEL_PACK_BUFFER,null),R.deleteBuffer(f),R.deleteSync(m),a}throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.`)}},this.copyFramebufferToTexture=function(e,t=null,n=0){let r=2**-n,i=Math.floor(e.image.width*r),a=Math.floor(e.image.height*r),o=t===null?0:t.x,s=t===null?0:t.y;V.setTexture2D(e,0),R.copyTexSubImage2D(R.TEXTURE_2D,n,0,0,o,s,i,a),z.unbindTexture()},this.copyTextureToTexture=function(e,t,n=null,r=null,i=0,a=0){let o,s,c,l,u,d,f,p,m,h=e.isCompressedTexture?e.mipmaps[a]:e.image;if(n!==null)o=n.max.x-n.min.x,s=n.max.y-n.min.y,c=n.isBox3?n.max.z-n.min.z:1,l=n.min.x,u=n.min.y,d=n.isBox3?n.min.z:0;else{let t=2**-i;o=Math.floor(h.width*t),s=Math.floor(h.height*t),c=e.isDataArrayTexture?h.depth:e.isData3DTexture?Math.floor(h.depth*t):1,d=u=l=0}r===null?m=p=f=0:(f=r.x,p=r.y,m=r.z);let g=U.convert(t.format),_=U.convert(t.type),v;t.isData3DTexture?(V.setTexture3D(t,0),v=R.TEXTURE_3D):t.isDataArrayTexture||t.isCompressedArrayTexture?(V.setTexture2DArray(t,0),v=R.TEXTURE_2D_ARRAY):(V.setTexture2D(t,0),v=R.TEXTURE_2D),z.activeTexture(R.TEXTURE0),z.pixelStorei(R.UNPACK_FLIP_Y_WEBGL,t.flipY),z.pixelStorei(R.UNPACK_PREMULTIPLY_ALPHA_WEBGL,t.premultiplyAlpha),z.pixelStorei(R.UNPACK_ALIGNMENT,t.unpackAlignment);let y=z.getParameter(R.UNPACK_ROW_LENGTH),b=z.getParameter(R.UNPACK_IMAGE_HEIGHT),x=z.getParameter(R.UNPACK_SKIP_PIXELS),S=z.getParameter(R.UNPACK_SKIP_ROWS),C=z.getParameter(R.UNPACK_SKIP_IMAGES);z.pixelStorei(R.UNPACK_ROW_LENGTH,h.width),z.pixelStorei(R.UNPACK_IMAGE_HEIGHT,h.height),z.pixelStorei(R.UNPACK_SKIP_PIXELS,l),z.pixelStorei(R.UNPACK_SKIP_ROWS,u),z.pixelStorei(R.UNPACK_SKIP_IMAGES,d);let w=e.isDataArrayTexture||e.isData3DTexture,T=t.isDataArrayTexture||t.isData3DTexture;if(e.isDepthTexture){let n=B.get(e),r=B.get(t),h=B.get(n.__renderTarget),g=B.get(r.__renderTarget);z.bindFramebuffer(R.READ_FRAMEBUFFER,h.__webglFramebuffer),z.bindFramebuffer(R.DRAW_FRAMEBUFFER,g.__webglFramebuffer);for(let n=0;n<c;n++)w&&(R.framebufferTextureLayer(R.READ_FRAMEBUFFER,R.COLOR_ATTACHMENT0,B.get(e).__webglTexture,i,d+n),R.framebufferTextureLayer(R.DRAW_FRAMEBUFFER,R.COLOR_ATTACHMENT0,B.get(t).__webglTexture,a,m+n)),R.blitFramebuffer(l,u,l+o,u+s,f,p,f+o,p+s,R.DEPTH_BUFFER_BIT,R.NEAREST);z.bindFramebuffer(R.READ_FRAMEBUFFER,null),z.bindFramebuffer(R.DRAW_FRAMEBUFFER,null)}else if(i!==0||e.isRenderTargetTexture||B.has(e)){let n=B.get(e),r=B.get(t);z.bindFramebuffer(R.READ_FRAMEBUFFER,A),z.bindFramebuffer(R.DRAW_FRAMEBUFFER,j);for(let e=0;e<c;e++)w?R.framebufferTextureLayer(R.READ_FRAMEBUFFER,R.COLOR_ATTACHMENT0,n.__webglTexture,i,d+e):R.framebufferTexture2D(R.READ_FRAMEBUFFER,R.COLOR_ATTACHMENT0,R.TEXTURE_2D,n.__webglTexture,i),T?R.framebufferTextureLayer(R.DRAW_FRAMEBUFFER,R.COLOR_ATTACHMENT0,r.__webglTexture,a,m+e):R.framebufferTexture2D(R.DRAW_FRAMEBUFFER,R.COLOR_ATTACHMENT0,R.TEXTURE_2D,r.__webglTexture,a),i===0?T?R.copyTexSubImage3D(v,a,f,p,m+e,l,u,o,s):R.copyTexSubImage2D(v,a,f,p,l,u,o,s):R.blitFramebuffer(l,u,l+o,u+s,f,p,f+o,p+s,R.COLOR_BUFFER_BIT,R.NEAREST);z.bindFramebuffer(R.READ_FRAMEBUFFER,null),z.bindFramebuffer(R.DRAW_FRAMEBUFFER,null)}else T?e.isDataTexture||e.isData3DTexture?R.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h.data):t.isCompressedArrayTexture?R.compressedTexSubImage3D(v,a,f,p,m,o,s,c,g,h.data):R.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h):e.isDataTexture?R.texSubImage2D(R.TEXTURE_2D,a,f,p,o,s,g,_,h.data):e.isCompressedTexture?R.compressedTexSubImage2D(R.TEXTURE_2D,a,f,p,h.width,h.height,g,h.data):R.texSubImage2D(R.TEXTURE_2D,a,f,p,o,s,g,_,h);z.pixelStorei(R.UNPACK_ROW_LENGTH,y),z.pixelStorei(R.UNPACK_IMAGE_HEIGHT,b),z.pixelStorei(R.UNPACK_SKIP_PIXELS,x),z.pixelStorei(R.UNPACK_SKIP_ROWS,S),z.pixelStorei(R.UNPACK_SKIP_IMAGES,C),a===0&&t.generateMipmaps===!0&&t.mipmapsAutoUpdate===!0&&R.generateMipmap(v),z.unbindTexture()},this.initRenderTarget=function(e){B.get(e).__webglFramebuffer===void 0&&V.setupRenderTarget(e)},this.initTexture=function(e){e.isCubeTexture?V.setTextureCube(e,0):e.isData3DTexture?V.setTexture3D(e,0):e.isDataArrayTexture||e.isCompressedArrayTexture?V.setTexture2DArray(e,0):V.setTexture2D(e,0),z.unbindTexture()},this.resetState=function(){ee=0,te=0,M=null,z.reset(),fn.reset()},typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}get coordinateSystem(){return nr}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=en._getDrawingBufferColorSpace(e),t.unpackColorSpace=en._getUnpackColorSpace()}};function cg(e,t=!1){let n=e[0].index!==null,r=new Set(Object.keys(e[0].attributes)),i=new Set(Object.keys(e[0].morphAttributes)),a={},o={},s=e[0].morphTargetsRelative,c=new no;c.morphTargetsRelative=s;let l=0;for(let u=0;u<e.length;++u){let d=e[u],f=0,p=0;if(n!==(d.index!==null))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them.`),null;for(let e in d.attributes){if(!r.has(e))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have compatible attributes; make sure "`+e+`" attribute exists among all geometries, or in none of them.`),null;a[e]===void 0&&(a[e]=[]),a[e].push(d.attributes[e]),f++}if(f!==r.size)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. Make sure all geometries have the same number of attributes.`),null;if(s!==d.morphTargetsRelative)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. .morphTargetsRelative must be consistent throughout all geometries.`),null;for(let t in d.morphAttributes){if(!i.has(t))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`.  .morphAttributes must be consistent throughout all geometries.`),null;if(d.morphAttributes[t].length!==e[0].morphAttributes[t].length)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have the same number of morph targets for the "`+t+`" morph attribute.`),null;o[t]===void 0&&(o[t]=[]),o[t].push(d.morphAttributes[t]),p++}if(p!==i.size)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. Make sure all geometries have the same number of morph attributes.`),null;if(t){let e;if(n)e=d.index.count;else if(d.attributes.position!==void 0)e=d.attributes.position.count;else return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. The geometry must have either an index or a position attribute`),null;c.addGroup(l,e,u),l+=e}}if(n){let t=0,n=[];for(let r=0;r<e.length;++r){let i=e[r].index;for(let e=0;e<i.count;++e)n.push(i.getX(e)+t);t+=e[r].attributes.position.count}c.setIndex(n)}for(let e in a){let t=lg(a[e]);if(!t)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the `+e+` attribute.`),null;c.setAttribute(e,t)}for(let e in o){let t=o[e][0].length;if(t!==0){c.morphAttributes=c.morphAttributes||{},c.morphAttributes[e]=[];for(let n=0;n<t;++n){let t=[];for(let r=0;r<o[e].length;++r)t.push(o[e][r][n]);let r=lg(t);if(!r)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the `+e+` morphAttribute.`),null;c.morphAttributes[e].push(r)}}}return c}function lg(e){let t,n,r,i=-1,a=0;for(let o=0;o<e.length;++o){let s=e[o];if(t===void 0&&(t=s.array.constructor),t!==s.array.constructor)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes.`),null;if(n===void 0&&(n=s.itemSize),n!==s.itemSize)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes.`),null;if(r===void 0&&(r=s.normalized),r!==s.normalized)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes.`),null;if(i===-1&&(i=s.gpuType),i!==s.gpuType)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes.`),null;a+=s.count*n}let o=new t(a),s=new ai(o,n,r),c=0;for(let t=0;t<e.length;++t){let r=e[t];if(r.isInterleavedBufferAttribute){let e=c/n;for(let t=0,i=r.count;t<i;t++)for(let i=0;i<n;i++){let n=r.getComponent(t,i);s.setComponent(t+e,i,n)}}else o.set(r.array,c);c+=r.count*n}return i!==void 0&&(s.gpuType=i),s}function ug(e,t=1e-4){t=Math.max(t,2**-52);let n={},r=e.getIndex(),i=e.getAttribute(`position`),a=r?r.count:i.count,o=0,s=Object.keys(e.attributes),c=[],l=new Map,u=[],d=[`getX`,`getY`,`getZ`,`getW`],f=t*.5,p=10**Math.log10(1/t),m=f*p;for(let t=0;t<a;t++){let i=r?r.getX(t):t,a=``;for(let t=0,n=s.length;t<n;t++){let n=s[t],r=e.getAttribute(n),o=r.itemSize;for(let e=0;e<o;e++)a+=`${Math.trunc(r[d[e]](i)*p+m)},`}a in n?u.push(n[a]):(c.push(i),n[a]=o,u.push(o),o++)}let h=e.clone();for(let t in e.attributes)h.setAttribute(t,fg(e.attributes[t],c,l));for(let t in e.morphAttributes)h.morphAttributes[t]=e.morphAttributes[t].map(e=>fg(e,c,l));return h.setIndex(u),h}function dg(e,t){if(t===0)return console.warn(`THREE.BufferGeometryUtils.toTrianglesDrawMode(): Geometry already defined as triangles.`),e;if(t===2||t===1){let n=e.getIndex();if(n===null){let t=[],r=e.getAttribute(`position`);if(r!==void 0){for(let e=0;e<r.count;e++)t.push(e);e.setIndex(t),n=e.getIndex()}else return console.error(`THREE.BufferGeometryUtils.toTrianglesDrawMode(): Undefined position attribute. Processing not possible.`),e}let r=n.count-2,i=[];if(t===2)for(let e=1;e<=r;e++)i.push(n.getX(0)),i.push(n.getX(e)),i.push(n.getX(e+1));else for(let e=0;e<r;e++)e%2==0?(i.push(n.getX(e)),i.push(n.getX(e+1)),i.push(n.getX(e+2))):(i.push(n.getX(e+2)),i.push(n.getX(e+1)),i.push(n.getX(e)));return i.length/3!==r&&console.error(`THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unable to generate correct amount of triangles.`),e.setIndex(i),e.clearGroups(),e}return console.error(`THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unknown draw mode:`,t),e}function fg(e,t,n=new Map){let r=e.isInterleavedBufferAttribute,i=r?e.data:e,a=r?i.stride:e.itemSize,o=r?n.get(i):void 0;if(o===void 0){let s=new i.array.constructor(t.length*a);for(let e=0;e<t.length;e++)for(let n=0;n<a;n++)s[e*a+n]=i.array[t[e]*a+n];(o=r?new i.constructor(s,a,i.meshPerAttribute):new e.constructor(s,e.itemSize,e.normalized,e.meshPerAttribute)).setUsage(i.usage),r&&n.set(i,o)}let s=r?new e.constructor(o,e.itemSize,e.offset,e.normalized):o;return s.name=e.name,r||(s.gpuType=e.gpuType),s}var pg={linear:e=>e,out:e=>1-(1-e)**3,in:e=>e**3,inOut:e=>e<.5?4*e**3:1-(-2*e+2)**3/2,back:e=>1+2.7*(e-1)**3+1.7*(e-1)**2},mg=class{stage;cancel=null;flush=null;constructor(e){this.stage=e}play(e,t,n,r){return this.stop(),new Promise(i=>{let a=0,o=0,s=()=>{this.cancel?.(),this.cancel=this.flush=null,r?.(t),i()};this.flush=()=>{for(;o<e.length;)n(e[o++],!0);s()},this.cancel=this.stage.animate(i=>{for(a+=i;o<e.length&&e[o].t<=a;)n(e[o++],!1);r?.(Math.min(a,t)),a>=t&&o>=e.length&&s()})})}get playing(){return this.cancel!==null}skip(){this.flush?.()}stop(){this.cancel?.(),this.cancel=this.flush=null}},hg={coin:`#ffe07a`,chime:`#bfe6ff`,coil:`#ffb98a`,growth:`#d6ff9a`},gg={icon:`arrow`,color:`#ffcf70`,small:!0},_g=B.map(e=>e.id),e_=(e={})=>_g.flatMap(t=>e[t]?[[t,e[t]]]:[]),t_=(e,t=``)=>e_(e).map(([e,n])=>({icon:e,text:t+ht(n)})),n_=e=>e*1.95,r_=(e,t)=>e.icon?t*(e.small?.85:1.62):0;function i_(e,t,n){return t.reduce((t,r)=>t+(r.text?e.measure(r.text,n):0)+r_(r,n),0)+(t.length-1)*n*.4+n*.95}function a_(e,t,n,r){let{x:i=0,y:a,size:o,alpha:s=1,kind:c=`enamel`,color:l}=r,u=i_(e,n,o);e.plaque(c,t,{x:i,y:a,w:u,size:n_(o),alpha:s,color:l});let d=i-u/2+o*.5;for(let r of n){let n=r_(r,o),i=r.dull||c===`dull`;r.text&&(d+=e.text(r.text,t,{x:d,y:a,size:o,color:r.color??(i?`#c9ccd9`:hg[r.icon??``]??`#fff4d6`),alpha:s,top:!0},0)),r.icon&&e.icon(r.icon,t,{x:d+n/2,y:a,size:n,alpha:s*(i?.65:1),color:r.small?r.color:i?`#a9acb8`:void 0,spin:r.spin,power:r.power,top:!0}),d+=n+o*.4}}var o_=new Map(n.map(e=>[e.id,e])),s_=Object.fromEntries(n.map(e=>[e.id,e.tint])),c_=ui.degToRad(13),l_=5.93,u_=1.75,d_=74,f_=e=>.78-.22*Math.cos(e),p_=54,m_=.5,h_=1,g_=.5,__=.55,e1=class extends ho{high;half;constructor(e,t){super(),this.high=e,this.half=t}getPoint(e,t=new K){let n=Math.PI*(1-e),r=ea(l_,Math.cos(n)*this.half);return t.set(r.x,.1+Math.sin(n)*this.high,r.z)}},t1=null;function n1(){if(!t1){let e=new e1(u_,c_),t=new e1(u_*.72,c_*.86),n=[new dt(e,48,.1,12),new dt(t,40,.05,8)];for(let e of[-1,1]){let t=ea(l_,e*c_);n.push(new I(.17,.2,.22,20).translate(t.x,.18,t.z),new I(.25,.27,.06,20).translate(t.x,.11,t.z))}for(let r=2;r<11;r++){let i=e.getPoint(r/12),a=t.getPoint(r/12),o=new I(.035,.035,i.distanceTo(a),6);o.applyQuaternion(new ns().setFromUnitVectors(new K(0,1,0),i.clone().sub(a).normalize())).translate((i.x+a.x)/2,(i.y+a.y)/2,(i.z+a.z)/2),n.push(o)}t1={shape:cg(n),metal:new p({color:`#e6b352`,metalness:.9,roughness:.3,emissive:`#8a5a18`,emissiveIntensity:.45})},t1.shape.userData.shared=!0}let e=new H(t1.shape,t1.metal);return e.castShadow=!0,e.renderOrder=di.models,e}var r1=class{mesh;light;power=0;to=0;constructor(e,t,n){this.light=new ts({uniforms:{uHalf:{value:n*t.step/2},uPower:{value:0},uFill:{value:.1},uColor:{value:new W},uEdge:{value:new U(t.inner,t.outer)}},transparent:!0,depthWrite:!1,blending:2,toneMapped:!1,vertexShader:`varying vec2 vAt; void main() { vAt = vec2(position.x, -position.z); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,fragmentShader:`
        varying vec2 vAt; uniform float uHalf, uPower, uFill; uniform vec3 uColor; uniform vec2 uEdge;
        void main() {
          float r = length(vAt), rim = min((uHalf - abs(atan(vAt.x, vAt.y))) * r, min(r - uEdge.x, uEdge.y - r)), inside = smoothstep(0.0, 0.05, rim);
          float a = inside * (uFill * (0.35 + 0.65 * smoothstep(uEdge.x, uEdge.y, r)) + 0.85 * (1.0 - smoothstep(0.04, 0.17, rim)) + 0.16 * (1.0 - smoothstep(0.1, 0.55, rim))) * uPower;
          if (a < 0.003) discard;
          gl_FragColor = vec4(uColor * a, 1.0);
          #include <colorspace_fragment>
        }`}),this.mesh=new H(e,this.light),this.mesh.position.y=.094,this.mesh.renderOrder=4,this.mesh.visible=!1}aim(e,t,n,r,i){this.mesh.rotation.y=-(ar(e,t)+(n-1)/2*e.step),this.light.uniforms.uColor.value.set(r),this.light.uniforms.uFill.value=i}update(e){let t=Math.abs(this.to-this.power)>.004;return this.power=t?this.power+(this.to-this.power)*e:this.to,this.light.uniforms.uPower.value=this.power,this.mesh.visible=this.power>.01,t}},i1=class{root=new s;floor=new s;l;wide;shape;signed;stands=[];lit=new Map;flights=[];at=0;gifts=[];tags=0;hidden=!1;constructor(e,t){this.l=e,this.signed=t,this.wide=po(e.sectors);let n=e.step*this.wide;this.shape=new gr(e.inner,e.outer,32,1,Math.PI/2-n/2,n).rotateX(-Math.PI/2)}angle(e){return ar(this.l,e)+(this.wide-1)/2*this.l.step}sector(e,t=this.at){return(e-t+this.l.sectors)%this.l.sectors}stand({place:e,bonus:t},n){let r=new s,i=new r1(this.shape,this.l,this.wide);return r.add(n1()),r.rotation.y=-this.angle(e),i.aim(this.l,e,this.wide,s_[t],.16),this.root.add(r,i.mesh),{place:e,bonus:t,node:r,beam:i,age:n,show:+!!n,gone:!1}}set(e){for(let e of this.stands)e.node.removeFromParent(),e.beam.mesh.removeFromParent();this.flights=[],this.at=e.turned??0,this.stands=this.hidden?[]:(e.arch?.gates??[]).map(e=>this.stand(e,9)),this.hold(e);for(let e of this.lit.values())e.wedge.power=e.wedge.to}hold({arch:e}){let t=new Map((e?.lit??[]).filter(e=>e.sector%this.wide===0).map(e=>[`${e.sector} ${e.bonus}`,e]));for(let[e,n]of this.lit)t.has(e)||(n.wedge.to=0);for(let e of t.values())this.light(e.sector,e.bonus)}light(e,t,n=!0){let r=`${e} ${t}`,i=this.lit.get(r);i||(i={sector:e,bonus:t,wedge:new r1(this.shape,this.l,this.wide)},this.lit.set(r,i),i.wedge.aim(this.l,e,this.wide,s_[t],.1),this.floor.add(i.wedge.mesh)),n&&(i.wedge.to=__)}sync(e){let{run:t,tool:n,playing:r}=e;if(!t||(this.at=n?.type===`city`?n.to:t.turned??0,this.hidden))return;if(!r){let e=t.arch?.gates??[];e.length===this.stands.filter(e=>!e.gone).length&&e.every(e=>this.stands.some(t=>!t.gone&&t.place===e.place&&t.bonus===e.bonus))||this.raise(e),this.hold(t)}let i=e.preview?.ok?e.preview.forecast:e.forecast,a=new Set(t.rings.flatMap(e=>e.flatMap((e,t)=>e?[t]:[])));this.gifts=r||!i||i.hidden||e.chain?[]:i.parts.gates;for(let e of this.stands)e.gone||(e.beam.to=Array.from({length:this.wide},(t,n)=>this.sector(e.place+n)).some(e=>a.has(e))?h_:g_)}veil(e){if(this.hidden=e,e)for(let e of this.stands)e.gone=!0}raise(e){if(this.hidden)return;for(let e of this.stands)e.gone=!0;let t=q.calm?9:0;for(let n of e){let e=this.stand(n,t);e.beam.to=g_,this.stands.push(e)}}take(){for(let e of this.stands)!e.gone&&!o_.get(e.bonus).level&&this.send(e,this.sector(e.place))}grant(e){let t=e-e%this.wide,n=this.stands.find(e=>!e.gone&&o_.get(e.bonus).level&&this.sector(e.place)===t);n&&this.flights.push({bonus:n.bonus,place:n.place,sector:t,t:q.calm?m_:0})}send({bonus:e,place:t},n){this.light(n,e,q.calm||this.lit.has(`${n} ${e}`)),q.calm||this.flights.push({bonus:e,place:t,sector:n,t:0})}dim(){this.flights=[];for(let e of this.lit.values())e.wedge.to=0}update(e){let t=1-Math.exp(-e*12),n=+!!this.gifts.length,r=!1;this.tags!==n&&(this.tags=Math.abs(n-this.tags)<.02||q.calm?n:this.tags+(n-this.tags)*t,r=!0);for(let n of this.stands){n.age<1&&(n.age+=e,r=!0);let i=+!n.gone;n.show!==i&&(n.show=Math.abs(i-n.show)<.01||q.calm?i:n.show+(i-n.show)*t,r=!0),n.gone&&(n.beam.to=0),n.beam.update(t)&&(r=!0),n.node.scale.y=Math.max(.01,n.show*f_(this.angle(n.place))),n.node.position.y=(n.show-1)*.2}this.stands=this.stands.filter(e=>{let t=e.gone&&e.show<.01;return t&&(e.node.removeFromParent(),e.beam.mesh.removeFromParent()),!t});for(let t of this.flights)if(t.t+=e,r=!0,t.t>=.5){let e=this.lit.get(`${t.sector} ${t.bonus}`);e&&(e.wedge.power=1.6,e.wedge.to=__)}this.flights=this.flights.filter(e=>e.t<m_);for(let[e,n]of this.lit)n.wedge.update(t)?r=!0:!n.wedge.to&&!this.flights.some(t=>`${t.sector} ${t.bonus}`===e)&&(n.wedge.mesh.removeFromParent(),this.lit.delete(e));return r}hook(e,t){let n=this.angle(t),r=ea(l_,n),i=new K(r.x,.1+u_*f_(n)*.74,r.z),{x:a,y:o}=e.at(i),s=Math.abs(a-e.wide/2),c=Math.min(0,-fr.low-d_/2-3-o)+(s<mi.half?Math.max(0,-mi.top+d_/2+4-o):0);return{p:i,x:a,y:o+c,shift:c}}spot(e,t){let{x:n,y:r}=this.hook(e,t);return{x:n,y:r}}under(e,t,n){for(let r of this.stands)if(!r.gone){let i=this.hook(e,r.place);if(Math.hypot(i.x-t,i.y-n)<d_/2)return{id:r.bonus,key:`gate`+r.place,x:i.x,y:i.y}}for(let[r,{sector:i,bonus:a,wedge:o}]of this.lit)if(o.to){let o=this.token(e,i,a);if(Math.hypot(o.x-t,o.y-n)<30)return{id:a,key:`lit`+r,x:o.x,y:o.y}}return null}token(e,t,n){let r=[...this.lit.values()].filter(e=>e.sector===t).findIndex(e=>e.bonus===n),i=(this.wide===1&&this.signed(t)?.92:0)+Math.max(0,r)*.76,a=ea(nn,this.angle(t)+this.l.spin+i/nn),o=new K(a.x,.2,a.z),{x:s,y:c}=e.at(o),l=Math.abs(s-e.wide/2)<mi.half?Math.max(0,-mi.top+p_/2+4-c):0;return{p:o,up:l,x:s,y:c+l}}medal(e,t,n,r){let{icon:i,badge:a}=o_.get(n),{x:o=0,y:s=0,size:c,alpha:l,power:u}=r,d={alpha:l,power:u,top:!0};e.icon(`medal`,t,{...d,x:o,y:s,size:c,color:s_[n]}),e.icon(i,t,{...d,x:o,y:s+c*.1,size:c*.55}),e.text(a,t,{...d,x:o,y:s-c*.25,size:c*.24})}draw(e){for(let{sector:t,bonus:n,wedge:r}of this.lit.values())if(r.power>.02){let{p:i,up:a}=this.token(e,t,n);this.medal(e,i,n,{y:a,size:p_,alpha:Math.min(1,r.power/__)})}for(let t of this.stands){let{p:n,shift:r}=this.hook(e,t.place),i=Math.min(1,t.age/.34),a=d_*t.show*pg.back(i),o=Math.max(0,(t.beam.power-g_)/.5);e.icon(`glow`,n,{y:r,size:a*2.1,color:s_[t.bonus],light:1,alpha:t.show*Math.max(1-i,.18+.42*o),top:!0}),this.medal(e,n,t.bonus,{y:r,size:a,alpha:t.show})}if(this.tags>.02)for(let{x:t,y:n,p:r,at:i,marks:a,size:o,id:s}of this.seats(e))a_(e,r,a,{x:t-i.x,y:n-i.y,size:o,alpha:this.tags,kind:`boon`,color:s_[s]});for(let t of this.flights){let n=this.hook(e,t.place),r=Math.min(1,t.t/m_),i=pg.inOut(r),a=e.at(n.p),o=this.token(e,t.sector,t.bonus),s=Math.sin(r*Math.PI)*26,c=(o.x-a.x)*i,l=n.shift+(o.y-a.y-n.shift)*i+s;e.icon(`glow`,n.p,{x:c,y:l,size:148,color:s_[t.bonus],light:1,alpha:.8,top:!0}),this.medal(e,n.p,t.bonus,{x:c,y:l,size:d_+-20*i+Math.sin(r*Math.PI)*16,alpha:1})}}boxes(e){return[...this.stands.filter(e=>!e.gone).map(t=>{let{x:n,y:r}=this.hook(e,t.place);return{x:n,y:r,w:d_,h:d_}}),...[...this.lit.values()].filter(e=>e.wedge.to).map(({sector:t,bonus:n})=>{let{x:r,y:i}=this.token(e,t,n);return{x:r,y:i,w:p_,h:p_}}),...this.seats(e).map(({x:e,y:t,w:n,h:r})=>({x:e,y:t,w:n,h:r}))]}seats(e){return this.stands.filter(e=>!e.gone).flatMap((t,n)=>{let r=this.gifts[n];if(!r)return[];let i=[{text:(r>0?`+`:`−`)+ht(Math.abs(r)),icon:`coin`}],a=i_(e,i,19),o=n_(19),{p:s,x:c,y:l}=this.hook(e,t.place),u=c<e.wide/2?-1:1,d=Math.abs(l-e.at(new K().copy(io(u))).y)<(96+o)/2;return[{x:d?c:c+u*((d_+a)/2-2),y:d?l-(d_+o)/2+5:l,w:a,h:o,p:s,at:e.at(s),marks:i,size:19,id:t.bonus}]})}},a1=new URL(`oranienbaum-cyrillic-400-normal-DJ9meR3m.woff2`,import.meta.url).href,o1=new URL(`oranienbaum-latin-400-normal-Pblm6D9w.woff2`,import.meta.url).href,s1=1024,c1=2048,l1=2,u1=new Map,d1=document.createElement(`canvas`),X=d1.getContext(`2d`);d1.width=s1,d1.height=c1;var f1=new rr(d1);f1.premultiplyAlpha=!0,f1.anisotropy=4,f1.generateMipmaps=!0,f1.minFilter=pa;var p1=0,m1=0,h1=0;function g1(e,t,n,r){if(p1+t>s1&&(p1=0,m1+=h1+l1,h1=0),m1+n>c1)throw Error(`Атлас сцены полон`);X.save(),X.translate(p1,m1),X.beginPath(),X.rect(0,0,t,n),X.clip(),r(X),X.restore(),u1.set(e,{u:p1/s1,v:1-(m1+n)/c1,w:t/s1,h:n/c1,ratio:t/n}),p1+=t+l1,h1=Math.max(h1,n)}function _1(e){return u1.get(e)??u1.get(`glow`)}var e0=e=>u1.has(e),t0=(e,t)=>{let n=X.createRadialGradient(e,e,0,e,e,e);for(let[e,r]of t)n.addColorStop(e,r);return n},n0=(e,t,n,r)=>{X.fillStyle=r,X.beginPath(),X.arc(e,t,n,0,7),X.fill()},r0={grain:`#ffcf5a`,flour:`#fff2dc`,bread:`#f0a04a`,pie:`#ff7a5c`,fish:`#8fc4ff`,apple:`#ff5a5a`,honey:`#ffb92e`,watch:`#ffe08a`,dream:`#c9b8ff`,herb:`#93e06a`,elixir:`#ff8ad8`,gold:`#ffd23a`};g1(`glow`,128,128,()=>{X.fillStyle=t0(64,[[0,`#fff`],[.16,`rgba(255,255,255,.72)`],[.42,`rgba(255,255,255,.22)`],[.72,`rgba(255,255,255,.05)`],[1,`rgba(255,255,255,0)`]]),X.fillRect(0,0,128,128)}),g1(`puff`,128,128,()=>{for(let e=0;e<9;e++){let t=e*2.4,n=e?26:0;X.save(),X.translate(64+Math.cos(t)*n-34,64+Math.sin(t)*n-34),X.fillStyle=t0(34,[[0,`rgba(255,255,255,.5)`],[.6,`rgba(255,255,255,.22)`],[1,`rgba(255,255,255,0)`]]),X.fillRect(0,0,68,68),X.restore()}}),g1(`spark`,128,128,()=>{X.fillStyle=t0(64,[[0,`#fff`],[.12,`rgba(255,255,255,.5)`],[.4,`rgba(255,255,255,.08)`],[1,`rgba(255,255,255,0)`]]),X.fillRect(0,0,128,128),X.fillStyle=`#fff`;for(let e=0;e<4;e++)X.save(),X.translate(64,64),X.rotate(e*Math.PI/2),X.beginPath(),X.moveTo(0,-62),X.quadraticCurveTo(3,-9,9,0),X.lineTo(-9,0),X.quadraticCurveTo(-3,-9,0,-62),X.fill(),X.restore()}),g1(`arrow`,96,96,()=>{X.lineJoin=`round`,X.fillStyle=`#fff`,X.beginPath(),X.moveTo(90,48),X.lineTo(14,12),X.lineTo(32,48),X.lineTo(14,84),X.closePath(),X.fill()}),g1(`disc`,128,128,()=>{n0(64,64,62,`rgba(8,10,34,.55)`),n0(64,64,58,`#7a5520`),n0(64,64,56,`#f0cb73`),n0(64,64,50,`#a87a2c`),X.save(),X.translate(17,17),n0(47,47,47,t0(47,[[0,`#34429c`],[.7,`#1b2358`],[1,`#0d1236`]])),X.restore(),X.strokeStyle=`rgba(255,240,200,.85)`,X.lineWidth=2.5,X.beginPath(),X.arc(64,64,56,3.5,5.6),X.stroke()}),g1(`medal`,128,128,()=>{n0(64,65,63,`rgba(8,10,34,.6)`),n0(64,64,59,`#ffffff`),n0(64,64,51,`#6f7396`),X.save(),X.translate(15,15),n0(49,49,48,t0(49,[[0,`#4a5596`],[.7,`#2b3370`],[1,`#1a2050`]])),X.restore()}),g1(`seal`,128,128,()=>{n0(64,66,61,`rgba(8,10,34,.6)`),n0(64,64,57,`#7a5520`),n0(64,64,55,`#f0cb73`),n0(64,64,48,`#9c6f28`),X.save(),X.translate(19,19),n0(45,45,45,t0(45,[[0,`#fffaf0`],[.75,`#f4ead2`],[1,`#d9c69c`]])),X.restore()});for(let[e,[t,n,r,i]]of Object.entries({gold:[`#fff6d2`,`#f6cd62`,`#c2872a`,`#6b4310`],silver:[`#ffffff`,`#cfd8e3`,`#8b97a8`,`#3f4a5e`],bronze:[`#ffe0c4`,`#dc9763`,`#9a5a30`,`#4f2a14`],enamel:[`#3c4aa0`,`#212c6c`,`#10163e`,`#d9ac52`],dull:[`#6d7186`,`#4a4e63`,`#31344a`,`#8a8fa6`],boon:[`#4d5590`,`#353c70`,`#232953`,`#ffffff`]})){g1(e,216,100,()=>{let a=e=>{X.beginPath(),X.roundRect(e,e,216-e*2,100-e*2,26-e*.6)};a(2),X.fillStyle=`rgba(8,10,34,.75)`,X.fill(),a(5),X.fillStyle=i,X.fill();let o=X.createLinearGradient(0,8,0,92);o.addColorStop(0,t),o.addColorStop(.42,n),o.addColorStop(1,r),a(9),X.fillStyle=o,X.fill();let s=e===`enamel`||e===`dull`||e===`boon`;a(15),X.strokeStyle=`rgba(255,255,255,${s?.14:.55})`,X.lineWidth=2,X.stroke(),s||(a(17.5),X.strokeStyle=i,X.globalAlpha=.35,X.stroke(),X.globalAlpha=1)});let a=u1.get(e),o=(t,n,r)=>u1.set(e+t,{...a,u:a.u+n/216*a.w,w:r/216*a.w,ratio:r/100});o(`-left`,0,46),o(`-mid`,100,16),o(`-right`,170,46)}g1(`crown`,150,118,()=>{let e=X.createLinearGradient(0,14,0,110);e.addColorStop(0,`#fff3c0`),e.addColorStop(.45,`#f6c84f`),e.addColorStop(1,`#b77722`),X.lineJoin=`round`,(()=>{X.beginPath(),X.moveTo(20,104);for(let[e,t]of[[8,38],[42,66],[75,18],[108,66],[142,38],[130,104]])X.lineTo(e,t);X.closePath()})(),X.strokeStyle=`rgba(8,10,34,.85)`,X.lineWidth=13,X.stroke(),X.strokeStyle=`#6b4310`,X.lineWidth=7,X.stroke(),X.fillStyle=e,X.fill(),X.fillStyle=`#8f5a1a`,X.fillRect(23,88,104,5),X.fillStyle=`rgba(255,255,255,.6)`,X.fillRect(24,94,102,2.5);for(let[e,t,n]of[[8,36,7],[75,15,9],[142,36,7]])n0(e,t,n+2.5,`#6b4310`),n0(e,t,n,`#ffe28a`);for(let[e,t,n,r]of[[75,74,9,`#d3264f`],[45,82,5.5,`#3f7de0`],[105,82,5.5,`#3f7de0`]])n0(e,t,n+2,`#6b4310`),n0(e,t,n,r),n0(e-n*.3,t-n*.35,n*.32,`rgba(255,255,255,.85)`)}),g1(`rays`,256,256,()=>{X.translate(128,128);for(let e=0;e<18;e++){X.save(),X.rotate(e/18*Math.PI*2);let t=e%2?92:126,n=X.createLinearGradient(0,0,t,0);n.addColorStop(.1,`rgba(255,255,255,.9)`),n.addColorStop(1,`rgba(255,255,255,0)`),X.fillStyle=n,X.beginPath(),X.moveTo(8,-2.5),X.lineTo(t,e%2?-8:-13),X.lineTo(t,e%2?8:13),X.lineTo(8,2.5),X.fill(),X.restore()}}),g1(`beam`,128,256,()=>{for(let e=0;e<128;e++){let t=Math.cos((e-64)/64*(Math.PI/2))**2,n=X.createLinearGradient(0,0,0,256);n.addColorStop(0,`rgba(255,255,255,0)`),n.addColorStop(.75,`rgba(255,255,255,${.75*t})`),n.addColorStop(1,`rgba(255,255,255,${.95*t})`),X.fillStyle=n,X.fillRect(e,0,1,256)}}),g1(`shade`,128,128,()=>{X.fillStyle=t0(64,[[0,`rgba(6,8,30,.85)`],[.5,`rgba(6,8,30,.62)`],[1,`rgba(6,8,30,0)`]]),X.fillRect(0,0,128,128)});for(let{id:e}of B)g1(e,128,128,()=>n0(64,64,44,r0[e]??`#fff`));var i0=[`coin`,`chime`,`coil`,`growth`,`forbid`,`level-2`,`level-3`,`launch`,`wait`,`pointer`,`basket`];for(let e of i0)g1(e,128,128,()=>n0(64,64,44,`#ffc83d`));for(let{id:e}of tn)g1(`sign-`+e,128,128,()=>n0(64,64,60,`#1f2a55`));var a0=76;function o0(){for(let e of`=~`)for(let t of`0123456789×+−,млнрдтиз`){if(e===`~`&&/[×+−]/.test(t))continue;X.font=`${a0}px Oranienbaum, Georgia, serif`;let n=Math.ceil(X.measureText(t).width)+18;g1(e+t,n,92,()=>{X.font=`${a0}px Oranienbaum, Georgia, serif`,X.textBaseline=`alphabetic`,X.lineJoin=`round`,e===`=`&&(X.strokeStyle=`rgba(8,10,34,.95)`,X.lineWidth=15,X.strokeText(t,9,72)),X.strokeStyle=X.fillStyle=`#fff`,X.lineWidth=3.4,X.strokeText(t,9,72),X.fillText(t,9,72)})}}var s0={line:92,side:9,cap:55};async function c0(e){let t=[new FontFace(`Oranienbaum`,`url(${o1})`,{unicodeRange:`U+0000-00FF, U+2000-22FF`}),new FontFace(`Oranienbaum`,`url(${a1})`,{unicodeRange:`U+0400-045F`})];await Promise.all(t.map(e=>e.load().then(e=>document.fonts.add(e),()=>{}))),o0(),f1.needsUpdate=!0,Promise.all([...B.map(e=>e.id),...i0,...tn.map(e=>`sign-`+e.id)].map(async e=>{let t=new Image,n=u1.get(e),r=n.u*s1,i=(1-n.v-n.h)*c1;t.src=`./ui/icons/${e}.webp`,await t.decode().then(()=>{X.clearRect(r,i,128,128),X.drawImage(t,r,i,128,128)},()=>{})})).then(()=>{f1.needsUpdate=!0,e()})}var l0=B.map(e=>e.id),u0=20,d0=class{have={};air={};pop={};side=1;rise=1;alpha=0;open=!1;left=0;at=new K;hand;constructor(e){this.hand=e}set(e){this.have=e,this.air={}}change(e,t){this.have=e;for(let[e,n]of Object.entries(t??{}))this.air[e]=(this.air[e]??0)+n}drop(e){this.have=Object.fromEntries(Object.entries(this.have).map(([t,n])=>[t,Math.max(0,n-(e[t]??0))]))}land(e,t){this.air[e]=Math.max(0,(this.air[e]??0)-t),this.pop[e]=1,this.hand.catch()}remind(){this.left=1}count(e){return Math.max(0,Math.round((this.have[e]??0)-(this.air[e]??0)))}update(e){let t=this.left>0;this.left=Math.max(0,this.left-e);for(let n of l0){let r=this.pop[n]??0;r>.01?(this.pop[n]=r*Math.exp(-e*9),t=!0):this.pop[n]=0}let n=this.hand.angle,r=Math.sin(n)>-.01?1:-1,i=Math.max(0,Math.cos(n)),a=this.open||l0.some(e=>this.count(e))?1:0,o=1-Math.exp(-e*12);return Math.abs(r-this.side)+Math.abs(i-this.rise)+Math.abs(a-this.alpha)>.01&&(t=!0),this.side+=(r-this.side)*o,this.rise+=(i-this.rise)*o,this.alpha+=(a-this.alpha)*o,t}draw(e){let t=l0.filter(e=>this.count(e));if(!t.length&&!this.open)return;this.hand.basket(this.at,.5);let n=t.flatMap(e=>Array(Math.min(5,Math.ceil(this.count(e)/3))).fill(e)).slice(0,9);n.forEach((t,r)=>{let i=r<4?0:r<7?1:2,a=[4,3,2][i],o=r-[0,4,7][i];e.icon(t,this.at,{x:(o-(Math.min(a,n.length-[0,4,7][i])-1)/2)*15,y:i*10-4,size:28,spin:r*37%9/9-.4,top:!0})});let r=this.left>0&&Math.sin(this.left*19)>-.3,i=t.map(e=>({icon:e,text:ht(this.count(e)),color:r?`#ffab4d`:(this.pop[e]??0)>.2?`#ffe49a`:void 0}));t.length||i.push({text:`0`,dull:!0});let a=i.length>4?Math.ceil(i.length/2):i.length,o=[[{icon:`basket`,power:1.5},...i.slice(0,a)],...i.length>a?[i.slice(a)]:[]],s=Math.max(0,...t.map(e=>this.pop[e]??0)),c=u0*(1+s*.14),l=Math.max(...o.map(t=>i_(e,t,u0))),u=this.side*(l/2+40),d=e.at(this.at),f=Math.min(1,this.alpha*1.4),p=Math.max(-24+this.rise*14+(1-Math.abs(this.side))*60,Math.abs(d.x+u-e.wide/2)-l/2<mi.half?o.length*u0+6-mi.top-d.y:-1/0);s>.02&&e.icon(`glow`,this.at,{x:u,y:p,size:110,wide:l*1.7,top:!0,light:1,color:`#ffd27a`,alpha:s*.7}),o.forEach((t,n)=>a_(e,this.at,t,{x:u,y:p+((o.length-1)/2-n)*u0*2,size:c,alpha:f}))}};function f0(e){let t=new K(0,0,.75),n=ui.degToRad(50),r=new K,i=new K,a=new U,o=new U,s=0,c=0;function l(){let n=s*s*.09;e.camera.position.copy(r),e.camera.position.x+=o.x*.75+Math.sin(c*61)*n,e.camera.position.y-=o.y*.35-Math.sin(c*47)*n,e.camera.lookAt(i.copy(t).addScalar(0).setX(o.x*.16+Math.sin(c*53)*n*.6)),e.camera.updateMatrixWorld()}return e.onResize((i,a)=>{let o=13.2/(i/a*.6)/(2*Math.tan(ui.degToRad(e.camera.fov/2))),s=Math.max(23.2,o);r.set(0,Math.sin(n)*s,Math.cos(n)*s).add(t),e.camera.setViewOffset(i,a,0,a*.012,i,a),l(),e.invalidate()}),{follow(e,t){q.calm?a.set(0,0):a.set(e,t)},kick(e){q.calm||(s=Math.min(1,s+e))},update(e){let t=o.distanceTo(a);return t<.002&&!s?!1:(c+=e,o.lerp(a,1-Math.exp(-e*5)),t<.004&&o.copy(a),s=Math.max(0,s-e*1.9),l(),!0)}}}var p0=new K;function m0(e,t,n,r,i,a){let o=2*Math.PI*i/4,s=Math.max(a-2*i,0),c=Math.PI/4;p0.copy(t),p0[r]=0,p0.normalize();let l=.5*o/(o+s),u=1-p0.angleTo(e)/c;return Math.sign(p0[n])===1?u*l:s/(o+s)+l+l*(1-u)}var h0=class e extends fn{constructor(e=1,t=1,n=1,r=2,i=.1){let a=r*2+1;if(i=Math.min(e/2,t/2,n/2,i),super(1,1,1,a,a,a),this.type=`RoundedBoxGeometry`,this.parameters={width:e,height:t,depth:n,segments:r,radius:i},a===1)return;let o=this.toNonIndexed();this.index=null,this.attributes.position=o.attributes.position,this.attributes.normal=o.attributes.normal,this.attributes.uv=o.attributes.uv;let s=new K,c=new K,l=new K(e,t,n).divideScalar(2).subScalar(i),u=this.attributes.position.array,d=this.attributes.normal.array,f=this.attributes.uv.array,p=u.length/6,m=new K,h=.5/a;for(let r=0,a=0;r<u.length;r+=3,a+=2)switch(s.fromArray(u,r),c.copy(s),c.x-=Math.sign(c.x)*h,c.y-=Math.sign(c.y)*h,c.z-=Math.sign(c.z)*h,c.normalize(),u[r+0]=l.x*Math.sign(s.x)+c.x*i,u[r+1]=l.y*Math.sign(s.y)+c.y*i,u[r+2]=l.z*Math.sign(s.z)+c.z*i,d[r+0]=c.x,d[r+1]=c.y,d[r+2]=c.z,Math.floor(r/p)){case 0:m.set(1,0,0),f[a+0]=m0(m,c,`z`,`y`,i,n),f[a+1]=1-m0(m,c,`y`,`z`,i,t);break;case 1:m.set(-1,0,0),f[a+0]=1-m0(m,c,`z`,`y`,i,n),f[a+1]=1-m0(m,c,`y`,`z`,i,t);break;case 2:m.set(0,1,0),f[a+0]=1-m0(m,c,`x`,`z`,i,e),f[a+1]=m0(m,c,`z`,`x`,i,n);break;case 3:m.set(0,-1,0),f[a+0]=1-m0(m,c,`x`,`z`,i,e),f[a+1]=1-m0(m,c,`z`,`x`,i,n);break;case 4:m.set(0,0,1),f[a+0]=1-m0(m,c,`x`,`y`,i,e),f[a+1]=1-m0(m,c,`y`,`x`,i,t);break;case 5:m.set(0,0,-1),f[a+0]=m0(m,c,`x`,`y`,i,e),f[a+1]=1-m0(m,c,`y`,`x`,i,t)}}static fromJSON(t){return new e(t.width,t.height,t.depth,t.segments,t.radius)}};function g0(e){let t=new Map,n=new Map,r=e.clone();return _0(e,r,function(e,r){t.set(r,e),n.set(e,r)}),r.traverse(function(e){if(!e.isSkinnedMesh)return;let r=e,i=t.get(e),a=i.skeleton.bones;r.skeleton=i.skeleton.clone(),r.bindMatrix.copy(i.bindMatrix),r.skeleton.bones=a.map(function(e){return n.get(e)}),r.bind(r.skeleton,r.bindMatrix)}),r}function _0(e,t,n){n(e,t);for(let r=0;r<e.children.length;r++)_0(e.children[r],t.children[r],n)}var ev=class extends gn{constructor(e){super(e),this.dracoLoader=null,this.ktx2Loader=null,this.meshoptDecoder=null,this.pluginCallbacks=[],this.register(function(e){return new ov(e)}),this.register(function(e){return new sv(e)}),this.register(function(e){return new cv(e)}),this.register(function(e){return new _v(e)}),this.register(function(e){return new ey(e)}),this.register(function(e){return new ty(e)}),this.register(function(e){return new uv(e)}),this.register(function(e){return new dv(e)}),this.register(function(e){return new fv(e)}),this.register(function(e){return new pv(e)}),this.register(function(e){return new av(e)}),this.register(function(e){return new mv(e)}),this.register(function(e){return new lv(e)}),this.register(function(e){return new gv(e)}),this.register(function(e){return new hv(e)}),this.register(function(e){return new rv(e)}),this.register(function(e){return new ny(e,Z.EXT_MESHOPT_COMPRESSION)}),this.register(function(e){return new ny(e,Z.KHR_MESHOPT_COMPRESSION)}),this.register(function(e){return new ry(e)})}load(e,t,n,r){let i=this,a;if(this.resourcePath!==``)a=this.resourcePath;else if(this.path!==``){let t=ir.extractUrlBase(e);a=ir.resolveURL(t,this.path)}else a=ir.extractUrlBase(e);this.manager.itemStart(e);let o=function(t){r?r(t):console.error(t),i.manager.itemError(e),i.manager.itemEnd(e)},s=new fe(this.manager);s.setPriority(this.priority),s.setCache(this.cache),s.setPath(this.path),s.setResponseType(`arraybuffer`),s.setRequestHeader(this.requestHeader),s.setWithCredentials(this.withCredentials),s.load(e,function(n){try{i.parse(n,a,function(n){t(n),i.manager.itemEnd(e)},o)}catch(e){o(e)}},n,o)}setDRACOLoader(e){return this.dracoLoader=e,this}setKTX2Loader(e){return this.ktx2Loader=e,this}setMeshoptDecoder(e){return this.meshoptDecoder=e,this}register(e){return this.pluginCallbacks.indexOf(e)===-1&&this.pluginCallbacks.push(e),this}unregister(e){return this.pluginCallbacks.indexOf(e)!==-1&&this.pluginCallbacks.splice(this.pluginCallbacks.indexOf(e),1),this}parse(e,t,n,r){let i,a={},o={},s=new TextDecoder;if(typeof e==`string`)i=JSON.parse(e);else if(e instanceof ArrayBuffer){if(s.decode(new Uint8Array(e,0,4))===iy){try{a[Z.KHR_BINARY_GLTF]=new sy(e)}catch(e){r&&r(e);return}i=JSON.parse(a[Z.KHR_BINARY_GLTF].content)}else i=JSON.parse(s.decode(e))}else i=e;if(i.asset===void 0||i.asset.version[0]<2){r&&r(Error(`THREE.GLTFLoader: Unsupported asset. glTF versions >=2.0 are supported.`));return}let c=new h2(i,{path:t||this.resourcePath||``,crossOrigin:this.crossOrigin,priority:this.priority,cache:this.cache,withCredentials:this.withCredentials,requestHeader:this.requestHeader,manager:this.manager,ktx2Loader:this.ktx2Loader,meshoptDecoder:this.meshoptDecoder});c.fileLoader.setRequestHeader(this.requestHeader);for(let e=0;e<this.pluginCallbacks.length;e++){let t=this.pluginCallbacks[e](c);t.name||console.error(`THREE.GLTFLoader: Invalid plugin found: missing name`),o[t.name]=t,a[t.name]=!0}if(i.extensionsUsed)for(let e=0;e<i.extensionsUsed.length;++e){let t=i.extensionsUsed[e],n=i.extensionsRequired||[];switch(t){case Z.KHR_MATERIALS_UNLIT:a[t]=new iv;break;case Z.KHR_DRACO_MESH_COMPRESSION:a[t]=new cy(i,this.dracoLoader);break;case Z.KHR_TEXTURE_TRANSFORM:a[t]=new ly;break;case Z.KHR_MESH_QUANTIZATION:a[t]=new uy;break;default:n.indexOf(t)>=0&&o[t]===void 0&&console.warn(`THREE.GLTFLoader: Unknown extension "`+t+`".`)}}c.setExtensions(a),c.setPlugins(o),c.parse(n,r)}parseAsync(e,t){let n=this;return new Promise(function(r,i){n.parse(e,t,r,i)})}};function tv(){let e={};return{get:function(t){return e[t]},add:function(t,n){e[t]=n},remove:function(t){delete e[t]},removeAll:function(){e={}}}}function nv(e,t,n){let r=e.json.materials[t];return r.extensions&&r.extensions[n]?r.extensions[n]:null}var Z={KHR_BINARY_GLTF:`KHR_binary_glTF`,KHR_DRACO_MESH_COMPRESSION:`KHR_draco_mesh_compression`,KHR_LIGHTS_PUNCTUAL:`KHR_lights_punctual`,KHR_MATERIALS_CLEARCOAT:`KHR_materials_clearcoat`,KHR_MATERIALS_DIFFUSE_ROUGHNESS:`KHR_materials_diffuse_roughness`,KHR_MATERIALS_DISPERSION:`KHR_materials_dispersion`,KHR_MATERIALS_IOR:`KHR_materials_ior`,KHR_MATERIALS_SHEEN:`KHR_materials_sheen`,KHR_MATERIALS_SPECULAR:`KHR_materials_specular`,KHR_MATERIALS_TRANSMISSION:`KHR_materials_transmission`,KHR_MATERIALS_IRIDESCENCE:`KHR_materials_iridescence`,KHR_MATERIALS_ANISOTROPY:`KHR_materials_anisotropy`,KHR_MATERIALS_UNLIT:`KHR_materials_unlit`,KHR_MATERIALS_VOLUME:`KHR_materials_volume`,KHR_TEXTURE_BASISU:`KHR_texture_basisu`,KHR_TEXTURE_TRANSFORM:`KHR_texture_transform`,KHR_MESH_QUANTIZATION:`KHR_mesh_quantization`,KHR_MATERIALS_EMISSIVE_STRENGTH:`KHR_materials_emissive_strength`,EXT_MATERIALS_BUMP:`EXT_materials_bump`,EXT_TEXTURE_WEBP:`EXT_texture_webp`,EXT_TEXTURE_AVIF:`EXT_texture_avif`,EXT_MESHOPT_COMPRESSION:`EXT_meshopt_compression`,KHR_MESHOPT_COMPRESSION:`KHR_meshopt_compression`,EXT_MESH_GPU_INSTANCING:`EXT_mesh_gpu_instancing`},rv=class{constructor(e){this.parser=e,this.name=Z.KHR_LIGHTS_PUNCTUAL,this.cache={refs:{},uses:{}}}_markDefs(){let e=this.parser,t=this.parser.json.nodes||[];for(let n=0,r=t.length;n<r;n++){let r=t[n];r.extensions&&r.extensions[this.name]&&r.extensions[this.name].light!==void 0&&e._addNodeRef(this.cache,r.extensions[this.name].light)}}_loadLight(e){let t=this.parser,n=`light:`+e,r=t.cache.get(n);if(r)return r;let i=t.json,a=((i.extensions&&i.extensions[this.name]||{}).lights||[])[e],o,s=new W(0xffffff);a.color!==void 0&&s.setRGB(a.color[0],a.color[1],a.color[2],oi);let c=a.range===void 0?0:a.range;switch(a.type){case`directional`:(o=new ni(s)).target.position.set(0,0,-1),o.add(o.target);break;case`point`:o=new C(s),o.distance=c;break;case`spot`:o=new te(s),o.distance=c,a.spot=a.spot||{},a.spot.innerConeAngle=a.spot.innerConeAngle===void 0?0:a.spot.innerConeAngle,a.spot.outerConeAngle=a.spot.outerConeAngle===void 0?Math.PI/4:a.spot.outerConeAngle,o.angle=a.spot.outerConeAngle,o.penumbra=1-a.spot.innerConeAngle/a.spot.outerConeAngle,o.target.position.set(0,0,-1),o.add(o.target);break;default:throw Error(`THREE.GLTFLoader: Unexpected light type: `+a.type)}return o.position.set(0,0,0),s2(o,a),a.intensity!==void 0&&(o.intensity=a.intensity),o.name=t.createUniqueName(a.name||`light_`+e),r=Promise.resolve(o),t.cache.add(n,r),r}getDependency(e,t){if(e===`light`)return this._loadLight(t)}createNodeAttachment(e){let t=this,n=this.parser,r=n.json.nodes[e],i=(r.extensions&&r.extensions[this.name]||{}).light;return i===void 0?null:this._loadLight(i).then(function(e){return n._getNodeRef(t.cache,i,e)})}},iv=class{constructor(){this.name=Z.KHR_MATERIALS_UNLIT}getMaterialType(){return so}extendParams(e,t,n){let r=[];e.color=new W(1,1,1),e.opacity=1;let i=t.pbrMetallicRoughness;if(i){if(Array.isArray(i.baseColorFactor)){let t=i.baseColorFactor;e.color.setRGB(t[0],t[1],t[2],oi),e.opacity=t[3]}i.baseColorTexture!==void 0&&r.push(n.assignTexture(e,`map`,i.baseColorTexture,k))}return Promise.all(r)}},av=class{constructor(e){this.parser=e,this.name=Z.KHR_MATERIALS_EMISSIVE_STRENGTH}extendMaterialParams(e,t){let n=nv(this.parser,e,this.name);return n===null||n.emissiveStrength!==void 0&&(t.emissiveIntensity=n.emissiveStrength),Promise.resolve()}},ov=class{constructor(e){this.parser=e,this.name=Z.KHR_MATERIALS_CLEARCOAT}getMaterialType(e){return nv(this.parser,e,this.name)===null?null:nt}extendMaterialParams(e,t){let n=nv(this.parser,e,this.name);if(n===null)return Promise.resolve();let r=[];if(n.clearcoatFactor!==void 0&&(t.clearcoat=n.clearcoatFactor),n.clearcoatTexture!==void 0&&r.push(this.parser.assignTexture(t,`clearcoatMap`,n.clearcoatTexture)),n.clearcoatRoughnessFactor!==void 0&&(t.clearcoatRoughness=n.clearcoatRoughnessFactor),n.clearcoatRoughnessTexture!==void 0&&r.push(this.parser.assignTexture(t,`clearcoatRoughnessMap`,n.clearcoatRoughnessTexture)),n.clearcoatNormalTexture!==void 0&&(r.push(this.parser.assignTexture(t,`clearcoatNormalMap`,n.clearcoatNormalTexture)),n.clearcoatNormalTexture.scale!==void 0)){let e=n.clearcoatNormalTexture.scale;t.clearcoatNormalScale=new U(e,e)}return Promise.all(r)}},sv=class{constructor(e){this.parser=e,this.name=Z.KHR_MATERIALS_DIFFUSE_ROUGHNESS}getMaterialType(e){return nv(this.parser,e,this.name)===null?null:nt}extendMaterialParams(e,t){let n=nv(this.parser,e,this.name);if(n===null)return Promise.resolve();let r=[];return t.diffuseRoughness=n.diffuseRoughnessFactor===void 0?0:n.diffuseRoughnessFactor,n.diffuseRoughnessTexture!==void 0&&r.push(this.parser.assignTexture(t,`diffuseRoughnessMap`,n.diffuseRoughnessTexture)),Promise.all(r)}},cv=class{constructor(e){this.parser=e,this.name=Z.KHR_MATERIALS_DISPERSION}getMaterialType(e){return nv(this.parser,e,this.name)===null?null:nt}extendMaterialParams(e,t){let n=nv(this.parser,e,this.name);return n===null||(t.dispersion=n.dispersion===void 0?0:n.dispersion),Promise.resolve()}},lv=class{constructor(e){this.parser=e,this.name=Z.KHR_MATERIALS_IRIDESCENCE}getMaterialType(e){return nv(this.parser,e,this.name)===null?null:nt}extendMaterialParams(e,t){let n=nv(this.parser,e,this.name);if(n===null)return Promise.resolve();let r=[];return n.iridescenceFactor!==void 0&&(t.iridescence=n.iridescenceFactor),n.iridescenceTexture!==void 0&&r.push(this.parser.assignTexture(t,`iridescenceMap`,n.iridescenceTexture)),n.iridescenceIor!==void 0&&(t.iridescenceIOR=n.iridescenceIor),n.iridescenceThicknessMinimum!==void 0&&(t.iridescenceThicknessMinimum=n.iridescenceThicknessMinimum),n.iridescenceThicknessMaximum!==void 0&&(t.iridescenceThicknessMaximum=n.iridescenceThicknessMaximum),n.iridescenceThicknessTexture!==void 0&&r.push(this.parser.assignTexture(t,`iridescenceThicknessMap`,n.iridescenceThicknessTexture)),Promise.all(r)}},uv=class{constructor(e){this.parser=e,this.name=Z.KHR_MATERIALS_SHEEN}getMaterialType(e){return nv(this.parser,e,this.name)===null?null:nt}extendMaterialParams(e,t){let n=nv(this.parser,e,this.name);if(n===null)return Promise.resolve();let r=[];if(t.sheenColor=new W(0,0,0),t.sheenRoughness=0,t.sheen=1,n.sheenColorFactor!==void 0){let e=n.sheenColorFactor;t.sheenColor.setRGB(e[0],e[1],e[2],oi)}return n.sheenRoughnessFactor!==void 0&&(t.sheenRoughness=n.sheenRoughnessFactor),n.sheenColorTexture!==void 0&&r.push(this.parser.assignTexture(t,`sheenColorMap`,n.sheenColorTexture,k)),n.sheenRoughnessTexture!==void 0&&r.push(this.parser.assignTexture(t,`sheenRoughnessMap`,n.sheenRoughnessTexture)),Promise.all(r)}},dv=class{constructor(e){this.parser=e,this.name=Z.KHR_MATERIALS_TRANSMISSION}getMaterialType(e){return nv(this.parser,e,this.name)===null?null:nt}extendMaterialParams(e,t){let n=nv(this.parser,e,this.name);if(n===null)return Promise.resolve();let r=[];return n.transmissionFactor!==void 0&&(t.transmission=n.transmissionFactor),n.transmissionTexture!==void 0&&r.push(this.parser.assignTexture(t,`transmissionMap`,n.transmissionTexture)),Promise.all(r)}},fv=class{constructor(e){this.parser=e,this.name=Z.KHR_MATERIALS_VOLUME}getMaterialType(e){return nv(this.parser,e,this.name)===null?null:nt}extendMaterialParams(e,t){let n=nv(this.parser,e,this.name);if(n===null)return Promise.resolve();let r=[];t.thickness=n.thicknessFactor===void 0?0:n.thicknessFactor,n.thicknessTexture!==void 0&&r.push(this.parser.assignTexture(t,`thicknessMap`,n.thicknessTexture)),t.attenuationDistance=n.attenuationDistance||1/0;let i=n.attenuationColor||[1,1,1];return t.attenuationColor=new W().setRGB(i[0],i[1],i[2],oi),Promise.all(r)}},pv=class{constructor(e){this.parser=e,this.name=Z.KHR_MATERIALS_IOR}getMaterialType(e){return nv(this.parser,e,this.name)===null?null:nt}extendMaterialParams(e,t){let n=nv(this.parser,e,this.name);return n===null||(t.ior=n.ior===void 0?1.5:n.ior,t.ior===0&&(t.ior=1e3)),Promise.resolve()}},mv=class{constructor(e){this.parser=e,this.name=Z.KHR_MATERIALS_SPECULAR}getMaterialType(e){return nv(this.parser,e,this.name)===null?null:nt}extendMaterialParams(e,t){let n=nv(this.parser,e,this.name);if(n===null)return Promise.resolve();let r=[];t.specularIntensity=n.specularFactor===void 0?1:n.specularFactor,n.specularTexture!==void 0&&r.push(this.parser.assignTexture(t,`specularIntensityMap`,n.specularTexture));let i=n.specularColorFactor||[1,1,1];return t.specularColor=new W().setRGB(i[0],i[1],i[2],oi),n.specularColorTexture!==void 0&&r.push(this.parser.assignTexture(t,`specularColorMap`,n.specularColorTexture,k)),Promise.all(r)}},hv=class{constructor(e){this.parser=e,this.name=Z.EXT_MATERIALS_BUMP}getMaterialType(e){return nv(this.parser,e,this.name)===null?null:nt}extendMaterialParams(e,t){let n=nv(this.parser,e,this.name);if(n===null)return Promise.resolve();let r=[];return t.bumpScale=n.bumpFactor===void 0?1:n.bumpFactor,n.bumpTexture!==void 0&&r.push(this.parser.assignTexture(t,`bumpMap`,n.bumpTexture)),Promise.all(r)}},gv=class{constructor(e){this.parser=e,this.name=Z.KHR_MATERIALS_ANISOTROPY}getMaterialType(e){return nv(this.parser,e,this.name)===null?null:nt}extendMaterialParams(e,t){let n=nv(this.parser,e,this.name);if(n===null)return Promise.resolve();let r=[];return n.anisotropyStrength!==void 0&&(t.anisotropy=n.anisotropyStrength),n.anisotropyRotation!==void 0&&(t.anisotropyRotation=n.anisotropyRotation),n.anisotropyTexture!==void 0&&r.push(this.parser.assignTexture(t,`anisotropyMap`,n.anisotropyTexture)),Promise.all(r)}},_v=class{constructor(e){this.parser=e,this.name=Z.KHR_TEXTURE_BASISU}loadTexture(e){let t=this.parser,n=t.json,r=n.textures[e];if(!r.extensions||!r.extensions[this.name])return null;let i=r.extensions[this.name],a=t.options.ktx2Loader;if(!a){if(n.extensionsRequired&&n.extensionsRequired.indexOf(this.name)>=0)throw Error(`THREE.GLTFLoader: setKTX2Loader must be called before loading KTX2 textures`);return null}return t.loadTextureImage(e,i.source,a)}},ey=class{constructor(e){this.parser=e,this.name=Z.EXT_TEXTURE_WEBP}loadTexture(e){let t=this.name,n=this.parser,r=n.json,i=r.textures[e];if(!i.extensions||!i.extensions[t])return null;let a=i.extensions[t],o=r.images[a.source],s=n.textureLoader;if(o.uri){let e=n.options.manager.getHandler(o.uri);e!==null&&(s=e)}return n.loadTextureImage(e,a.source,s)}},ty=class{constructor(e){this.parser=e,this.name=Z.EXT_TEXTURE_AVIF}loadTexture(e){let t=this.name,n=this.parser,r=n.json,i=r.textures[e];if(!i.extensions||!i.extensions[t])return null;let a=i.extensions[t],o=r.images[a.source],s=n.textureLoader;if(o.uri){let e=n.options.manager.getHandler(o.uri);e!==null&&(s=e)}return n.loadTextureImage(e,a.source,s)}},ny=class{constructor(e,t){this.name=t,this.parser=e}loadBufferView(e){let t=this.parser.json,n=t.bufferViews[e];if(n.extensions&&n.extensions[this.name]){let e=n.extensions[this.name],r=this.parser.getDependency(`buffer`,e.buffer),i=this.parser.options.meshoptDecoder;if(!i||!i.supported){if(t.extensionsRequired&&t.extensionsRequired.indexOf(this.name)>=0)throw Error(`THREE.GLTFLoader: setMeshoptDecoder must be called before loading compressed files`);return null}return r.then(function(t){let n=e.byteOffset||0,r=e.byteLength||0,a=e.count,o=e.byteStride,s=new Uint8Array(t,n,r);return i.decodeGltfBufferAsync?i.decodeGltfBufferAsync(a,o,s,e.mode,e.filter).then(function(e){return e.buffer}):i.ready.then(function(){let t=new ArrayBuffer(a*o);return i.decodeGltfBuffer(new Uint8Array(t),a,o,s,e.mode,e.filter),t})})}return null}},ry=class{constructor(e){this.name=Z.EXT_MESH_GPU_INSTANCING,this.parser=e}createNodeMesh(e){let t=this.parser.json,n=t.nodes[e];if(!n.extensions||!n.extensions[this.name]||n.mesh===void 0)return null;let r=t.meshes[n.mesh];for(let e of r.primitives)if(e.mode!==my.TRIANGLES&&e.mode!==my.TRIANGLE_STRIP&&e.mode!==my.TRIANGLE_FAN&&e.mode!==void 0)return null;let i=n.extensions[this.name].attributes,a=[],o={};for(let e in i)a.push(this.parser.getDependency(`accessor`,i[e]).then(t=>(o[e]=t,o[e])));return a.length<1?null:(a.push(this.parser.createNodeMesh(e)),Promise.all(a).then(e=>{let t=e.pop(),n=t.isGroup?t.children:[t],r=e[0].count,i=[];for(let e of n){let t=new sr,n=new K,a=new ns,s=new K(1,1,1),c=new aa(e.geometry,e.material,r);for(let e=0;e<r;e++)o.TRANSLATION&&n.fromBufferAttribute(o.TRANSLATION,e),o.ROTATION&&a.fromBufferAttribute(o.ROTATION,e),o.SCALE&&s.fromBufferAttribute(o.SCALE,e),c.setMatrixAt(e,t.compose(n,a,s));let l=null;for(let e in o)if(e===`_COLOR_0`){let t=o[e];c.instanceColor=new ut(t.array,t.itemSize,t.normalized)}else if(e!==`TRANSLATION`&&e!==`ROTATION`&&e!==`SCALE`){if(l===null){let e=c.geometry;l=new no,l.name=e.name;for(let t in e.attributes)l.setAttribute(t,e.attributes[t]);for(let t in e.morphAttributes)l.morphAttributes[t]=e.morphAttributes[t];e.index!==null&&l.setIndex(e.index),l.morphTargetsRelative=e.morphTargetsRelative;for(let t of e.groups)l.addGroup(t.start,t.count,t.materialIndex);e.boundingBox!==null&&(l.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(l.boundingSphere=e.boundingSphere.clone()),l.drawRange.start=e.drawRange.start,l.drawRange.count=e.drawRange.count,l.userData=Object.assign({},e.userData),c.geometry=l}let t=o[e];l.setAttribute(e,new ut(t.array,t.itemSize,t.normalized))}ri.prototype.copy.call(c,e),this.parser.assignFinalMaterial(c),i.push(c)}return t.isGroup?(t.clear(),t.add(...i),t):i[0]}))}},iy=`glTF`,ay=12,oy={JSON:0x4e4f534a,BIN:5130562},sy=class{constructor(e){this.name=Z.KHR_BINARY_GLTF,this.content=null,this.body=null;let t=new DataView(e,0,ay),n=new TextDecoder;if(this.header={magic:n.decode(new Uint8Array(e.slice(0,4))),version:t.getUint32(4,!0),length:t.getUint32(8,!0)},this.header.magic!==iy)throw Error(`THREE.GLTFLoader: Unsupported glTF-Binary header.`);if(this.header.version<2)throw Error(`THREE.GLTFLoader: Legacy binary file detected.`);let r=this.header.length-ay,i=new DataView(e,ay),a=0;for(;a<r;){let t=i.getUint32(a,!0);a+=4;let r=i.getUint32(a,!0);if(a+=4,r===oy.JSON){let r=new Uint8Array(e,ay+a,t);this.content=n.decode(r)}else if(r===oy.BIN){let n=ay+a;this.body=e.slice(n,n+t)}a+=t}if(this.content===null)throw Error(`THREE.GLTFLoader: JSON content not found.`)}},cy=class{constructor(e,t){if(!t)throw Error(`THREE.GLTFLoader: No DRACOLoader instance provided.`);this.name=Z.KHR_DRACO_MESH_COMPRESSION,this.json=e,this.dracoLoader=t,this.dracoLoader.preload()}decodePrimitive(e,t){let n=this.json,r=this.dracoLoader,i=e.extensions[this.name].bufferView,a=e.extensions[this.name].attributes,o={},s={},c={};for(let e in a){let t=t2[e]||e.toLowerCase();o[t]=a[e]}for(let t in e.attributes){let r=t2[t]||t.toLowerCase();if(a[t]!==void 0){let i=n.accessors[e.attributes[t]];c[r]=hy[i.componentType].name,s[r]=i.normalized===!0}}return t.getDependency(`bufferView`,i).then(function(e){return new Promise(function(t,n){r.decodeDracoFile(e,function(e){for(let t in e.attributes){let n=e.attributes[t],r=s[t];r!==void 0&&(n.normalized=r)}t(e)},o,c,oi,n)})})}},ly=class{constructor(){this.name=Z.KHR_TEXTURE_TRANSFORM}extendTexture(e,t){if((t.texCoord===void 0||t.texCoord===e.channel)&&t.offset===void 0&&t.rotation===void 0&&t.scale===void 0)return e;if(e=e.clone(),t.texCoord!==void 0&&(e.channel=t.texCoord),t.offset!==void 0&&e.offset.fromArray(t.offset),t.rotation!==void 0&&(e.rotation=t.rotation),t.scale!==void 0&&e.repeat.fromArray(t.scale),t.rotation!==void 0){let t=Math.cos(e.rotation),n=Math.sin(e.rotation);e.matrix.set(e.repeat.x*t,e.repeat.y*n,e.offset.x,-e.repeat.x*n,e.repeat.y*t,e.offset.y,0,0,1),e.matrixAutoUpdate=!1}return e.needsUpdate=!0,e}},uy=class{constructor(){this.name=Z.KHR_MESH_QUANTIZATION}},dy=class extends mt{constructor(e,t,n,r){super(e,t,n,r)}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,r=this.valueSize,i=e*r*3+r;for(let e=0;e!==r;e++)t[e]=n[i+e];return t}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=o*2,c=o*3,l=r-t,u=(n-t)/l,d=u*u,f=d*u,p=e*c,m=p-c,h=-2*f+3*d,g=f-d,_=1-h,v=g-d+u;for(let e=0;e!==o;e++){let t=a[m+e+o],n=a[m+e+s]*l,r=a[p+e+o],c=a[p+e]*l;i[e]=_*t+v*n+h*r+g*c}return i}},fy=new ns,py=class extends dy{interpolate_(e,t,n,r){let i=super.interpolate_(e,t,n,r);return fy.fromArray(i).normalize().toArray(i),i}},my={FLOAT:5126,FLOAT_MAT3:35675,FLOAT_MAT4:35676,FLOAT_VEC2:35664,FLOAT_VEC3:35665,FLOAT_VEC4:35666,LINEAR:9729,REPEAT:10497,SAMPLER_2D:35678,POINTS:0,LINES:1,LINE_LOOP:2,LINE_STRIP:3,TRIANGLES:4,TRIANGLE_STRIP:5,TRIANGLE_FAN:6,UNSIGNED_BYTE:5121,UNSIGNED_SHORT:5123},hy={5120:Int8Array,5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array},gy={9728:at,9729:_i,9984:g,9985:pn,9986:x,9987:pa},_y={33071:dr,33648:fo,10497:ti},e2={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT2:4,MAT3:9,MAT4:16},t2={POSITION:`position`,NORMAL:`normal`,TANGENT:`tangent`,TEXCOORD_0:`uv`,TEXCOORD_1:`uv1`,TEXCOORD_2:`uv2`,TEXCOORD_3:`uv3`,COLOR_0:`color`,WEIGHTS_0:`skinWeight`,JOINTS_0:`skinIndex`},n2={scale:`scale`,translation:`position`,rotation:`quaternion`,weights:`morphTargetInfluences`},r2={CUBICSPLINE:void 0,LINEAR:t,STEP:he},i2={OPAQUE:`OPAQUE`,MASK:`MASK`,BLEND:`BLEND`};function a2(e){return e.DefaultMaterial===void 0&&(e.DefaultMaterial=new p({color:0xffffff,emissive:0,metalness:1,roughness:1,transparent:!1,depthTest:!0,side:0})),e.DefaultMaterial}function o2(e,t,n){for(let r in n.extensions)e[r]===void 0&&(t.userData.gltfExtensions=t.userData.gltfExtensions||{},t.userData.gltfExtensions[r]=n.extensions[r])}function s2(e,t){t.extras!==void 0&&(typeof t.extras==`object`?Object.assign(e.userData,t.extras):console.warn(`THREE.GLTFLoader: Ignoring primitive type .extras, `+t.extras))}function c2(e,t,n){let r=!1,i=!1,a=!1;for(let e=0,n=t.length;e<n;e++){let n=t[e];if(n.POSITION!==void 0&&(r=!0),n.NORMAL!==void 0&&(i=!0),n.COLOR_0!==void 0&&(a=!0),r&&i&&a)break}if(!r&&!i&&!a)return Promise.resolve(e);let o=[],s=[],c=[];for(let l=0,u=t.length;l<u;l++){let u=t[l];if(r){let t=u.POSITION===void 0?e.attributes.position:n.getDependency(`accessor`,u.POSITION);o.push(t)}if(i){let t=u.NORMAL===void 0?e.attributes.normal:n.getDependency(`accessor`,u.NORMAL);s.push(t)}if(a){let t=u.COLOR_0===void 0?e.attributes.color:n.getDependency(`accessor`,u.COLOR_0);c.push(t)}}return Promise.all([Promise.all(o),Promise.all(s),Promise.all(c)]).then(function(t){let n=t[0],o=t[1],s=t[2];return r&&(e.morphAttributes.position=n),i&&(e.morphAttributes.normal=o),a&&(e.morphAttributes.color=s),e.morphTargetsRelative=!0,e})}function l2(e,t){if(e.updateMorphTargets(),t.weights!==void 0)for(let n=0,r=t.weights.length;n<r;n++)e.morphTargetInfluences[n]=t.weights[n];if(t.extras&&Array.isArray(t.extras.targetNames)){let n=t.extras.targetNames;if(e.morphTargetInfluences.length===n.length){e.morphTargetDictionary={};for(let t=0,r=n.length;t<r;t++)e.morphTargetDictionary[n[t]]=t}else console.warn(`THREE.GLTFLoader: Invalid extras.targetNames length. Ignoring names.`)}}function u2(e){let t,n=e.extensions&&e.extensions[Z.KHR_DRACO_MESH_COMPRESSION];if(t=n?`draco:`+n.bufferView+`:`+n.indices+`:`+d2(n.attributes):e.indices+`:`+d2(e.attributes)+`:`+e.mode,e.targets!==void 0)for(let n=0,r=e.targets.length;n<r;n++)t+=`:`+d2(e.targets[n]);return t}function d2(e){let t=``,n=Object.keys(e).sort();for(let r=0,i=n.length;r<i;r++)t+=n[r]+`:`+e[n[r]]+`;`;return t}function f2(e){switch(e){case Int8Array:return 1/127;case Uint8Array:return 1/255;case Int16Array:return 1/32767;case Uint16Array:return 1/65535;default:throw Error(`THREE.GLTFLoader: Unsupported normalized accessor component type.`)}}function p2(e){return e.search(/\.jpe?g($|\?)/i)>0||e.search(/^data\:image\/jpeg/)===0?`image/jpeg`:e.search(/\.webp($|\?)/i)>0||e.search(/^data\:image\/webp/)===0?`image/webp`:e.search(/\.ktx2($|\?)/i)>0||e.search(/^data\:image\/ktx2/)===0?`image/ktx2`:`image/png`}var m2=new sr,h2=class{constructor(e={},t={}){this.json=e,this.extensions={},this.plugins={},this.options=t,this.cache=new tv,this.associations=new Map,this.primitiveCache={},this.nodeCache={},this.meshCache={refs:{},uses:{}},this.cameraCache={refs:{},uses:{}},this.lightCache={refs:{},uses:{}},this.sourceCache={},this.textureCache={},this.nodeNamesUsed={};let n=!1,r=-1,i=!1,a=-1;if(typeof navigator<`u`&&navigator.userAgent!==void 0){let e=navigator.userAgent;n=/^((?!chrome|android).)*safari/i.test(e)===!0;let t=e.match(/Version\/(\d+)/);r=n&&t?parseInt(t[1],10):-1,i=e.indexOf(`Firefox`)>-1,a=i?e.match(/Firefox\/([0-9]+)\./)[1]:-1}typeof createImageBitmap>`u`||n&&r<17||i&&a<98?(this.textureLoader=new ee(this.options.manager),this.textureLoader.setPriority(this.options.priority),this.textureLoader.setCache(this.options.cache)):(this.textureLoader=new st(this.options.manager),this.textureLoader.setPriority(this.options.priority),this.textureLoader.setCache(this.options.cache)),this.textureLoader.setCrossOrigin(this.options.crossOrigin),this.textureLoader.setWithCredentials(this.options.withCredentials),this.textureLoader.setRequestHeader(this.options.requestHeader),this.fileLoader=new fe(this.options.manager),this.fileLoader.setPriority(this.options.priority),this.fileLoader.setCache(this.options.cache),this.fileLoader.setResponseType(`arraybuffer`),(this.options.withCredentials||this.options.crossOrigin===`use-credentials`)&&this.fileLoader.setWithCredentials(!0)}setExtensions(e){this.extensions=e}setPlugins(e){this.plugins=e}parse(e,t){let n=this,r=this.json,i=this.extensions;this.cache.removeAll(),this.nodeCache={},this._invokeAll(function(e){return e._markDefs&&e._markDefs()}),Promise.all(this._invokeAll(function(e){return e.beforeRoot&&e.beforeRoot()})).then(function(){return Promise.all([n.getDependencies(`scene`),n.getDependencies(`animation`),n.getDependencies(`camera`)])}).then(function(t){let a={scene:t[0][r.scene||0],scenes:t[0],animations:t[1],cameras:t[2],asset:r.asset,parser:n,userData:{}};return o2(i,a,r),s2(a,r),Promise.all(n._invokeAll(function(e){return e.afterRoot&&e.afterRoot(a)})).then(function(){for(let e of a.scenes)e.updateMatrixWorld();e(a)})}).catch(t)}_markDefs(){let e=this.json.nodes||[],t=this.json.skins||[],n=this.json.meshes||[];for(let n=0,r=t.length;n<r;n++){let r=t[n].joints;for(let t=0,n=r.length;t<n;t++)e[r[t]].isBone=!0}for(let t=0,r=e.length;t<r;t++){let r=e[t];r.mesh!==void 0&&(this._addNodeRef(this.meshCache,r.mesh),r.skin!==void 0&&(n[r.mesh].isSkinnedMesh=!0)),r.camera!==void 0&&this._addNodeRef(this.cameraCache,r.camera)}}_addNodeRef(e,t){t!==void 0&&(e.refs[t]===void 0&&(e.refs[t]=e.uses[t]=0),e.refs[t]++)}_getNodeRef(e,t,n){if(e.refs[t]<=1)return n;let r=n.clone(),i=(e,t)=>{let n=this.associations.get(e);n!=null&&this.associations.set(t,n);for(let[n,r]of e.children.entries())i(r,t.children[n])};return i(n,r),r.name+=`_instance_`+e.uses[t]++,r}_invokeOne(e){let t=Object.values(this.plugins);t.push(this);for(let n=0;n<t.length;n++){let r=e(t[n]);if(r)return r}return null}_invokeAll(e){let t=Object.values(this.plugins);t.unshift(this);let n=[];for(let r=0;r<t.length;r++){let i=e(t[r]);i&&n.push(i)}return n}getDependency(e,t){let n=e+`:`+t,r=this.cache.get(n);if(!r){switch(e){case`scene`:r=this.loadScene(t);break;case`node`:r=this._invokeOne(function(e){return e.loadNode&&e.loadNode(t)});break;case`mesh`:r=this._invokeOne(function(e){return e.loadMesh&&e.loadMesh(t)});break;case`accessor`:r=this.loadAccessor(t);break;case`bufferView`:r=this._invokeOne(function(e){return e.loadBufferView&&e.loadBufferView(t)});break;case`buffer`:r=this.loadBuffer(t);break;case`material`:r=this._invokeOne(function(e){return e.loadMaterial&&e.loadMaterial(t)});break;case`texture`:r=this._invokeOne(function(e){return e.loadTexture&&e.loadTexture(t)});break;case`skin`:r=this.loadSkin(t);break;case`animation`:r=this._invokeOne(function(e){return e.loadAnimation&&e.loadAnimation(t)});break;case`camera`:r=this.loadCamera(t);break;default:if(!(r=this._invokeOne(function(n){return n!=this&&n.getDependency&&n.getDependency(e,t)})))throw Error(`Unknown type: `+e)}this.cache.add(n,r)}return r}getDependencies(e){let t=this.cache.get(e);if(!t){let n=this,r=this.json[e+(e===`mesh`?`es`:`s`)]||[];t=Promise.all(r.map(function(t,r){return n.getDependency(e,r)})),this.cache.add(e,t)}return t}loadBuffer(e){let t=this.json.buffers[e],n=this.fileLoader;if(t.type&&t.type!==`arraybuffer`)throw Error(`THREE.GLTFLoader: `+t.type+` buffer type is not supported.`);if(t.uri===void 0&&e===0)return Promise.resolve(this.extensions[Z.KHR_BINARY_GLTF].body);let r=this.options;return new Promise(function(e,i){n.load(ir.resolveURL(t.uri,r.path),e,void 0,function(){i(Error(`THREE.GLTFLoader: Failed to load buffer "`+t.uri+`".`))})})}loadBufferView(e){let t=this.json.bufferViews[e];return this.getDependency(`buffer`,t.buffer).then(function(e){let n=t.byteLength||0,r=t.byteOffset||0;return e.slice(r,r+n)})}loadAccessor(e){let t=this,n=this.json,r=this.json.accessors[e];if(r.bufferView===void 0&&r.sparse===void 0){let e=e2[r.type],t=hy[r.componentType],n=r.normalized===!0,i=new t(r.count*e);return Promise.resolve(new ai(i,e,n))}let i=[];return r.bufferView===void 0?i.push(null):i.push(this.getDependency(`bufferView`,r.bufferView)),r.sparse!==void 0&&(i.push(this.getDependency(`bufferView`,r.sparse.indices.bufferView)),i.push(this.getDependency(`bufferView`,r.sparse.values.bufferView))),Promise.all(i).then(function(e){let i=e[0],a=e2[r.type],o=hy[r.componentType],s=o.BYTES_PER_ELEMENT,c=s*a,l=r.byteOffset||0,u=r.bufferView===void 0?void 0:n.bufferViews[r.bufferView].byteStride,d=r.normalized===!0,f,p;if(u&&u!==c){let e=Math.floor(l/u),n=`InterleavedBuffer:`+r.bufferView+`:`+r.componentType+`:`+e+`:`+r.count,c=t.cache.get(n);c||(f=new o(i,e*u,r.count*u/s),c=new pt(f,u/s),t.cache.add(n,c)),p=new ft(c,a,l%u/s,d)}else f=i===null?new o(r.count*a):new o(i,l,r.count*a),p=new ai(f,a,d);if(r.sparse!==void 0){let t=e2.SCALAR,n=hy[r.sparse.indices.componentType],s=r.sparse.indices.byteOffset||0,c=r.sparse.values.byteOffset||0,l=new n(e[1],s,r.sparse.count*t),u=new o(e[2],c,r.sparse.count*a);i!==null&&(p=new ai(p.array.slice(),p.itemSize,p.normalized)),p.normalized=!1;for(let e=0,t=l.length;e<t;e++){let t=l[e];if(p.setX(t,u[e*a]),a>=2&&p.setY(t,u[e*a+1]),a>=3&&p.setZ(t,u[e*a+2]),a>=4&&p.setW(t,u[e*a+3]),a>=5)throw Error(`THREE.GLTFLoader: Unsupported itemSize in sparse BufferAttribute.`)}p.normalized=d}return p})}loadTexture(e){let t=this.json,n=this.options,r=t.textures[e].source,i=t.images[r],a=this.textureLoader;if(i.uri){let e=n.manager.getHandler(i.uri);e!==null&&(a=e)}return this.loadTextureImage(e,r,a)}loadTextureImage(e,t,n){let r=this,i=this.json,a=i.textures[e],o=i.images[t],s=(o.uri||o.bufferView)+`:`+a.sampler;if(this.textureCache[s])return this.textureCache[s];let c=this.loadImageSource(t,n).then(function(t){t.flipY=!1,t.name=a.name||o.name||``,t.name===``&&typeof o.uri==`string`&&o.uri.startsWith(`data:image/`)===!1&&(t.name=o.uri);let n=(i.samplers||{})[a.sampler]||{};return t.magFilter=gy[n.magFilter]||1006,t.minFilter=gy[n.minFilter]||1008,t.wrapS=_y[n.wrapS]||1e3,t.wrapT=_y[n.wrapT]||1e3,t.generateMipmaps=!t.isCompressedTexture&&t.minFilter!==1003&&t.minFilter!==1006,r.associations.set(t,{textures:e}),t}).catch(function(){return null});return this.textureCache[s]=c,c}loadImageSource(e,t){let n=this,r=this.json,i=this.options;if(this.sourceCache[e]!==void 0)return this.sourceCache[e].then(e=>e.clone());let a=r.images[e],o=self.URL||self.webkitURL,s=a.uri||``,c=!1,l;if(t.isKTX2Loader===!0&&a.bufferView!==void 0)l=n.getDependency(`bufferView`,a.bufferView).then(function(e){return new Promise(function(n,r){t.parse(e,n,r)})});else{if(a.bufferView!==void 0)s=n.getDependency(`bufferView`,a.bufferView).then(function(e){c=!0;let t=new Blob([e],{type:a.mimeType});return s=o.createObjectURL(t)});else if(a.uri===void 0)throw Error(`THREE.GLTFLoader: Image `+e+` is missing URI and bufferView`);l=Promise.resolve(s).then(function(e){return new Promise(function(n,r){let a=n;t.isImageBitmapLoader===!0&&(a=function(e){let t=new ia(e);t.needsUpdate=!0,n(t)}),t.load(ir.resolveURL(e,i.path),a,void 0,r)})})}let u=l.then(function(e){return c===!0&&o.revokeObjectURL(s),s2(e,a),e.userData.mimeType=a.mimeType||p2(a.uri),e}).catch(function(e){throw console.error(`THREE.GLTFLoader: Couldn't load texture`,s),e});return this.sourceCache[e]=u,u}assignTexture(e,t,n,r){let i=this;return this.getDependency(`texture`,n.index).then(function(a){if(!a)return null;if(n.texCoord!==void 0&&n.texCoord>0&&(a=a.clone(),a.channel=n.texCoord),i.extensions[Z.KHR_TEXTURE_TRANSFORM]){let e=n.extensions===void 0?void 0:n.extensions[Z.KHR_TEXTURE_TRANSFORM];if(e){let t=i.associations.get(a);a=i.extensions[Z.KHR_TEXTURE_TRANSFORM].extendTexture(a,e),i.associations.set(a,t)}}return r!==void 0&&(a.colorSpace=r),e[t]=a,a})}assignFinalMaterial(e){let t=e.geometry,n=e.material,r=t.attributes.tangent===void 0,i=t.attributes.color!==void 0,a=t.attributes.normal===void 0;if(e.isPoints){let e=`PointsMaterial:`+n.uuid,t=this.cache.get(e);t||(t=new ie,ra.prototype.copy.call(t,n),t.color.copy(n.color),t.map=n.map,t.sizeAttenuation=!1,this.cache.add(e,t)),n=t}else if(e.isLine){let e=`LineBasicMaterial:`+n.uuid,t=this.cache.get(e);t||(t=new la,ra.prototype.copy.call(t,n),t.color.copy(n.color),t.map=n.map,this.cache.add(e,t)),n=t}if(r||i||a){let e=`ClonedMaterial:`+n.uuid+`:`;r&&(e+=`derivative-tangents:`),i&&(e+=`vertex-colors:`),a&&(e+=`flat-shading:`);let t=this.cache.get(e);t||(t=n.clone(),i&&(t.vertexColors=!0),a&&(t.flatShading=!0),r&&(t.normalScale&&(t.normalScale.y*=-1),t.clearcoatNormalScale&&(t.clearcoatNormalScale.y*=-1)),this.cache.add(e,t),this.associations.set(t,this.associations.get(n))),n=t}e.material=n}getMaterialType(){return p}loadMaterial(e){let t=this,n=this.json,r=this.extensions,i=n.materials[e],a,o={},s=i.extensions||{},c=[];if(s[Z.KHR_MATERIALS_UNLIT]){let e=r[Z.KHR_MATERIALS_UNLIT];a=e.getMaterialType(),c.push(e.extendParams(o,i,t))}else{let n=i.pbrMetallicRoughness||{};if(o.color=new W(1,1,1),o.opacity=1,Array.isArray(n.baseColorFactor)){let e=n.baseColorFactor;o.color.setRGB(e[0],e[1],e[2],oi),o.opacity=e[3]}n.baseColorTexture!==void 0&&c.push(t.assignTexture(o,`map`,n.baseColorTexture,k)),o.metalness=n.metallicFactor===void 0?1:n.metallicFactor,o.roughness=n.roughnessFactor===void 0?1:n.roughnessFactor,n.metallicRoughnessTexture!==void 0&&(c.push(t.assignTexture(o,`metalnessMap`,n.metallicRoughnessTexture)),c.push(t.assignTexture(o,`roughnessMap`,n.metallicRoughnessTexture))),a=this._invokeOne(function(t){return t.getMaterialType&&t.getMaterialType(e)}),c.push(Promise.all(this._invokeAll(function(t){return t.extendMaterialParams&&t.extendMaterialParams(e,o)})))}i.doubleSided===!0&&(o.side=2);let l=i.alphaMode||i2.OPAQUE;if(l===i2.BLEND?(o.transparent=!0,o.depthWrite=!1):(o.transparent=!1,l===i2.MASK&&(o.alphaTest=i.alphaCutoff===void 0?.5:i.alphaCutoff)),i.normalTexture!==void 0&&a!==so&&(c.push(t.assignTexture(o,`normalMap`,i.normalTexture)),o.normalScale=new U(1,1),i.normalTexture.scale!==void 0)){let e=i.normalTexture.scale;o.normalScale.set(e,e)}if(i.occlusionTexture!==void 0&&a!==so&&(c.push(t.assignTexture(o,`aoMap`,i.occlusionTexture)),i.occlusionTexture.strength!==void 0&&(o.aoMapIntensity=i.occlusionTexture.strength)),i.emissiveFactor!==void 0&&a!==so){let e=i.emissiveFactor;o.emissive=new W().setRGB(e[0],e[1],e[2],oi)}return i.emissiveTexture!==void 0&&a!==so&&c.push(t.assignTexture(o,`emissiveMap`,i.emissiveTexture,k)),Promise.all(c).then(function(){let n=new a(o);return i.name&&(n.name=i.name),s2(n,i),t.associations.set(n,{materials:e}),i.extensions&&o2(r,n,i),n})}createUniqueName(e){let t=et.sanitizeNodeName(e||``);return t in this.nodeNamesUsed?t+`_`+ ++this.nodeNamesUsed[t]:(this.nodeNamesUsed[t]=0,t)}loadGeometries(e){let t=this,n=this.extensions,r=this.primitiveCache;function i(e){return n[Z.KHR_DRACO_MESH_COMPRESSION].decodePrimitive(e,t).then(function(n){return _2(n,e,t)})}let a=[];for(let n=0,o=e.length;n<o;n++){let o=e[n],s=u2(o),c=r[s];if(c)a.push(c.promise);else{let e;e=o.extensions&&o.extensions[Z.KHR_DRACO_MESH_COMPRESSION]?i(o):_2(new no,o,t),o.mode===my.TRIANGLE_STRIP?e=e.then(e=>dg(e,1)):o.mode===my.TRIANGLE_FAN&&(e=e.then(e=>dg(e,2))),r[s]={primitive:o,promise:e},a.push(e)}}return Promise.all(a)}loadMesh(e){let t=this,n=this.json,r=this.extensions,i=n.meshes[e],a=i.primitives,o=[];for(let e=0,t=a.length;e<t;e++){let t=a[e].material===void 0?a2(this.cache):this.getDependency(`material`,a[e].material);o.push(t)}return o.push(t.loadGeometries(a)),Promise.all(o).then(async function(n){let o=n.slice(0,n.length-1),c=n[n.length-1],l=[];for(let n=0,s=c.length;n<s;n++){let s=c[n],u=a[n],d,f=o[n];if(u.mode===my.TRIANGLES||u.mode===my.TRIANGLE_STRIP||u.mode===my.TRIANGLE_FAN||u.mode===void 0){let e=i.isSkinnedMesh===!0,t=s.hasAttribute(`skinIndex`)&&s.hasAttribute(`skinWeight`);e&&t===!1&&console.warn(`THREE.GLTFLoader: Missing skinIndex or skinWeight attributes. Skinning disabled.`),d=e&&t?new ot(s,f):new H(s,f),d.isSkinnedMesh===!0&&d.normalizeSkinWeights()}else if(u.mode===my.LINES)d=new on(s,f);else if(u.mode===my.LINE_STRIP)d=new pi(s,f);else if(u.mode===my.LINE_LOOP)d=new hr(s,f);else if(u.mode===my.POINTS)d=new j(s,f);else throw Error(`THREE.GLTFLoader: Primitive mode unsupported: `+u.mode);Object.keys(d.geometry.morphAttributes).length>0&&l2(d,i),d.name=t.createUniqueName(i.name||`mesh_`+e),s2(d,i),u.extensions&&o2(r,d,u),t.assignFinalMaterial(d),l.push(d)}for(let n=0,r=l.length;n<r;n++)t.associations.set(l[n],{meshes:e,primitives:n});if(l.length===1)return i.extensions&&o2(r,l[0],i),l[0];let u=new s;i.extensions&&o2(r,u,i),t.associations.set(u,{meshes:e});for(let e=0,t=l.length;e<t;e++)u.add(l[e]);return u})}loadCamera(e){let t,n=this.json.cameras[e],r=n[n.type];if(!r)console.warn(`THREE.GLTFLoader: Missing camera parameters.`);else return n.type===`perspective`?t=new oe(ui.radToDeg(r.yfov),r.aspectRatio||1,r.znear||1,r.zfar||2e6):n.type===`orthographic`&&(t=new a(-r.xmag,r.xmag,r.ymag,-r.ymag,r.znear,r.zfar)),n.name&&(t.name=this.createUniqueName(n.name)),s2(t,n),Promise.resolve(t)}loadSkin(e){let t=this.json.skins[e],n=[];for(let e=0,r=t.joints.length;e<r;e++)n.push(this._loadNodeShallow(t.joints[e]));return t.inverseBindMatrices===void 0?n.push(null):n.push(this.getDependency(`accessor`,t.inverseBindMatrices)),Promise.all(n).then(function(e){let n=e.pop(),r=e,i=[],a=[];for(let e=0,o=r.length;e<o;e++){let o=r[e];if(o){i.push(o);let t=new sr;n!==null&&t.fromArray(n.array,e*16),a.push(t)}else console.warn(`THREE.GLTFLoader: Joint "%s" could not be found.`,t.joints[e])}return new E(i,a)})}loadAnimation(e){let t=this.json,n=this,r=t.animations[e],i=r.name?r.name:`animation_`+e,a=[],o=[],s=[],c=[],l=[];for(let e=0,t=r.channels.length;e<t;e++){let t=r.channels[e],n=r.samplers[t.sampler],i=t.target,u=i.node,d=r.parameters===void 0?n.input:r.parameters[n.input],f=r.parameters===void 0?n.output:r.parameters[n.output];i.node!==void 0&&(a.push(this.getDependency(`node`,u)),o.push(this.getDependency(`accessor`,d)),s.push(this.getDependency(`accessor`,f)),c.push(n),l.push(i))}return Promise.all([Promise.all(a),Promise.all(o),Promise.all(s),Promise.all(c),Promise.all(l)]).then(function(e){let t=e[0],a=e[1],o=e[2],s=e[3],c=e[4],l=[];for(let e=0,r=t.length;e<r;e++){let r=t[e],i=a[e],u=o[e],d=s[e],f=c[e];if(r===void 0)continue;r.updateMatrix&&r.updateMatrix();let p=n._createAnimationTracks(r,i,u,d,f);if(p)for(let e=0;e<p.length;e++)l.push(p[e])}let u=new ca(i,void 0,l);return s2(u,r),u})}createNodeMesh(e){let t=this.json,n=this,r=t.nodes[e];return r.mesh===void 0?null:n.getDependency(`mesh`,r.mesh).then(function(e){let t=n._getNodeRef(n.meshCache,r.mesh,e);return r.weights!==void 0&&t.traverse(function(e){if(e.isMesh)for(let t=0,n=r.weights.length;t<n;t++)e.morphTargetInfluences[t]=r.weights[t]}),t})}loadNode(e){let t=this.json,n=this,r=t.nodes[e],i=n._loadNodeShallow(e),a=[],o=r.children||[];for(let e=0,t=o.length;e<t;e++)a.push(n.getDependency(`node`,o[e]));let s=r.skin===void 0?Promise.resolve(null):n.getDependency(`skin`,r.skin);return Promise.all([i,Promise.all(a),s]).then(function(e){let t=e[0],n=e[1],r=e[2];r!==null&&t.traverse(function(e){e.isSkinnedMesh&&e.bind(r,m2)});for(let e=0,r=n.length;e<r;e++)t.add(n[e]);if(t.userData.pivot!==void 0&&n.length>0){let e=t.userData.pivot,r=n[0];t.pivot=new K().fromArray(e),t.position.x-=e[0],t.position.y-=e[1],t.position.z-=e[2],r.position.set(0,0,0),delete t.userData.pivot}return t})}_loadNodeShallow(e){let t=this.json,n=this.extensions,r=this;if(this.nodeCache[e]!==void 0)return this.nodeCache[e];let i=t.nodes[e],a=i.name?r.createUniqueName(i.name):``,o=[],c=r._invokeOne(function(t){return t.createNodeMesh&&t.createNodeMesh(e)});return c&&o.push(c),i.camera!==void 0&&o.push(r.getDependency(`camera`,i.camera).then(function(e){return r._getNodeRef(r.cameraCache,i.camera,e)})),r._invokeAll(function(t){return t.createNodeAttachment&&t.createNodeAttachment(e)}).forEach(function(e){o.push(e)}),this.nodeCache[e]=Promise.all(o).then(function(t){let o;if((o=i.isBone===!0?new gi:t.length>1?new s:t.length===1?t[0]:new ri)!==t[0])for(let e=0,n=t.length;e<n;e++)o.add(t[e]);if(i.name&&(o.userData.name=i.name,o.name=a),s2(o,i),i.extensions&&o2(n,o,i),i.matrix!==void 0){let e=new sr;e.fromArray(i.matrix),o.applyMatrix4(e)}else i.translation!==void 0&&o.position.fromArray(i.translation),i.rotation!==void 0&&o.quaternion.fromArray(i.rotation),i.scale!==void 0&&o.scale.fromArray(i.scale);if(!r.associations.has(o))r.associations.set(o,{});else if(i.mesh!==void 0&&r.meshCache.refs[i.mesh]>1){let e=r.associations.get(o);r.associations.set(o,{...e})}return r.associations.get(o).nodes=e,o}),this.nodeCache[e]}loadScene(e){let t=this.extensions,n=this.json.scenes[e],r=this,i=new s;n.name&&(i.name=r.createUniqueName(n.name)),s2(i,n),n.extensions&&o2(t,i,n);let a=n.nodes||[],o=[];for(let e=0,t=a.length;e<t;e++)o.push(r.getDependency(`node`,a[e]));return Promise.all(o).then(function(e){for(let t=0,n=e.length;t<n;t++){let n=e[t];n.parent===null?i.add(n):i.add(g0(n))}return r.associations=(e=>{let t=new Map;for(let[e,n]of r.associations)(e instanceof ra||e instanceof ia)&&t.set(e,n);return e.traverse(e=>{let n=r.associations.get(e);n!=null&&t.set(e,n)}),t})(i),i})}_createAnimationTracks(e,n,r,i,a){let o=[],s=e.name?e.name:e.uuid,l=[],u;function d(e){e.morphTargetInfluences&&l.push(e.name?e.name:e.uuid)}switch(n2[a.path]===n2.weights?(d(e),e.isGroup&&e.children.forEach(d)):l.push(s),n2[a.path]){case n2.weights:u=ue;break;case n2.rotation:u=c;break;case n2.translation:case n2.scale:u=hn;break;default:u=r.itemSize===1?ue:hn}let f=i.interpolation===void 0?t:r2[i.interpolation],p=this._getArrayFromAccessor(r);for(let e=0,t=l.length;e<t;e++){let t=new u(l[e]+`.`+n2[a.path],n.array,p,f);i.interpolation===`CUBICSPLINE`&&this._createCubicSplineTrackInterpolant(t),o.push(t)}return o}_getArrayFromAccessor(e){let t=e.array;if(e.normalized){let e=f2(t.constructor),n=new Float32Array(t.length);for(let r=0,i=t.length;r<i;r++)n[r]=t[r]*e;t=n}return t}_createCubicSplineTrackInterpolant(e){e.createInterpolant=function(e){return new(this instanceof c?py:dy)(this.times,this.values,this.getValueSize()/3,e)},e.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline=!0}};function g2(e,t,n){let r=t.attributes,i=new fa;if(r.POSITION!==void 0){let e=n.json.accessors[r.POSITION],t=e.min,a=e.max;if(t!==void 0&&a!==void 0){if(i.set(new K(t[0],t[1],t[2]),new K(a[0],a[1],a[2])),e.normalized){let t=f2(hy[e.componentType]);i.min.multiplyScalar(t),i.max.multiplyScalar(t)}}else{console.warn(`THREE.GLTFLoader: Missing min/max properties for accessor POSITION.`);return}}else return;let a=t.targets;if(a!==void 0){let e=new K,t=new K;for(let r=0,i=a.length;r<i;r++){let i=a[r];if(i.POSITION!==void 0){let r=n.json.accessors[i.POSITION],a=r.min,o=r.max;if(a!==void 0&&o!==void 0){if(t.setX(Math.max(Math.abs(a[0]),Math.abs(o[0]))),t.setY(Math.max(Math.abs(a[1]),Math.abs(o[1]))),t.setZ(Math.max(Math.abs(a[2]),Math.abs(o[2]))),r.normalized){let e=f2(hy[r.componentType]);t.multiplyScalar(e)}e.max(t)}else console.warn(`THREE.GLTFLoader: Missing min/max properties for accessor POSITION.`)}}i.expandByVector(e)}e.boundingBox=i;let o=new R;i.getCenter(o.center),o.radius=i.min.distanceTo(i.max)/2,e.boundingSphere=o}function _2(e,t,n){let r=t.attributes,i=[];function a(t,r){return n.getDependency(`accessor`,t).then(function(t){e.setAttribute(r,t)})}for(let t in r){let n=t2[t]||t.toLowerCase();n in e.attributes||i.push(a(r[t],n))}if(t.indices!==void 0&&!e.index){let r=n.getDependency(`accessor`,t.indices).then(function(t){e.setIndex(t)});i.push(r)}return en.workingColorSpace!==`srgb-linear`&&`COLOR_0`in r&&console.warn(`THREE.GLTFLoader: Converting vertex colors from "srgb-linear" to "${en.workingColorSpace}" not supported.`),s2(e,t),g2(e,t,n),Promise.all(i).then(function(){return t.targets===void 0?e:c2(e,t.targets,n)})}var e4={value:0};function t4(e){e.uniforms.uNight=e4,e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>
varying float vEast;`).replace(`#include <project_vertex>`,`#include <project_vertex>
    vec4 dayAt = vec4(transformed, 1.0);
    #ifdef USE_INSTANCING
      dayAt = instanceMatrix * dayAt;
    #endif
    #ifdef USE_BATCHING
      dayAt = batchingMatrix * dayAt;
    #endif
    vEast = (modelMatrix * dayAt).x;`),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>
varying float vEast;
uniform float uNight;`).replace(`vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;`,`
      vec3 half_ = mix(vec3(0.34, 0.47, 0.95), vec3(1.22, 1.08, 0.86), smoothstep(-0.16, 0.16, vEast));
      vec3 outgoingLight = (totalDiffuse + totalSpecular) * mix(vec3(1.0), half_, uNight) + totalEmissiveRadiance;`)}function n4(e){return e.onBeforeCompile=t4,e.customProgramCacheKey=()=>`day`,e}var r4=new ev;async function i4(e){let t=await fetch(`${e}.gz`);if(!t.ok)throw Error(`Не загрузились модели: ${e}`);let n=await t.arrayBuffer(),[r,i]=new Uint8Array(n,0,2);return r===31&&i===139?new Response(new Blob([n]).stream().pipeThrough(new DecompressionStream(`gzip`))).arrayBuffer():n}var a4={matte:[0,.82,0],metal:[.62,.34,0],glass:[.1,.12,0],glow:[0,.8,1]};function o4(e={}){let t=new p({vertexColors:!0,...e}),n=new to(1,.8,.4,0),r=new to(1,.8,.4,0),i={value:1};return t.onBeforeCompile=e=>{e.uniforms.uFlash={value:n},e.uniforms.uTint={value:r},e.uniforms.uLamp=i,e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>
      attribute vec3 surface;
      varying vec3 vSurface;
      varying vec3 vShape;
      #ifdef CROWD
        uniform highp sampler2D uCrowd;
        flat varying vec4 vFlash;
        flat varying vec4 vWindow;
        flat varying float vLamp;
      #endif`).replace(`#include <begin_vertex>`,`#include <begin_vertex>
      vSurface = surface; vShape = position;
      #ifdef CROWD
        int row = int(getIndirectIndex(gl_DrawID));
        vFlash = texelFetch(uCrowd, ivec2(0, row), 0); vWindow = texelFetch(uCrowd, ivec2(1, row), 0); vLamp = texelFetch(uCrowd, ivec2(2, row), 0).x;
      #endif`),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>
        varying vec3 vSurface;
        varying vec3 vShape;
        // В пачке у каждого дома свои числа, а материал один на всех.
        #ifdef CROWD
          flat varying vec4 vFlash;
          flat varying vec4 vWindow;
          flat varying float vLamp;
          #define uFlash vFlash
          #define uTint vWindow
          #define uLamp vLamp
        #else
          uniform vec4 uFlash;
          uniform vec4 uTint;
          uniform float uLamp;
        #endif`).replace(`#include <color_fragment>`,`#include <color_fragment>
vec3 lampColor = mix(diffuseColor.rgb, uTint.rgb, uTint.a);
diffuseColor.rgb *= 1.0 - 0.75 * vSurface.z;`).replace(`#include <roughnessmap_fragment>`,`
        // Металл потёртый: пятна чуть темнее и глаже, иначе большие плоскости стрелки выглядят крашеным картоном.
        float wear = 0.0;
        if (vSurface.x > 0.0) wear = sin(vShape.x * 47.0 + sin(vShape.z * 21.0) * 2.4) * sin(vShape.z * 33.0 + sin(vShape.x * 17.0 + vShape.y * 29.0) * 2.0) * vSurface.x;
        diffuseColor.rgb *= 1.0 + 0.16 * wear;
        float roughnessFactor = clamp(vSurface.y + 0.14 * wear, 0.05, 1.0);`).replace(`#include <metalnessmap_fragment>`,`float metalnessFactor = vSurface.x;`).replace(`#include <emissivemap_fragment>`,`
        float edge = 1.0 - saturate(dot(normal, normalize(vViewPosition)));
        edge *= edge * edge;
        totalEmissiveRadiance += lampColor * vSurface.z * uLamp + uFlash.rgb * uFlash.a * (0.35 + edge) * (diffuseColor.rgb + 0.25);`),t4(e)},t.customProgramCacheKey=()=>`toy`,{material:t,flash:n,lamp:i,tint:r}}var s4=o4();function c4(e){return e.userData.shared=!0,e}function l4(e){e.traverse(e=>{if(!(e instanceof H))return;e.geometry.userData.shared||e.geometry.dispose(),e instanceof aa&&e.dispose();let{map:t}=e.material;t?.userData.own&&t.dispose()})}function u4(e){let t=[];e.traverse(e=>{e instanceof H&&t.push(e)});let n=t.reduce((e,t)=>e+t.geometry.attributes.position.count,0),r=new Float32Array(n*3),i=new Int8Array(n*4),a=new Uint8Array(n*4),o=new Uint8Array(n*4),s=[],c=0;for(let e of t){let t=e.geometry,{position:n,normal:l,color:u}=t.attributes,d=a4[e.material.name]??a4.matte;for(let e=0;e<n.count;e++){let t=c+e;r[t*3]=n.getX(e),r[t*3+1]=n.getY(e),r[t*3+2]=n.getZ(e),i[t*4]=l.getX(e)*127,i[t*4+1]=l.getY(e)*127,i[t*4+2]=l.getZ(e)*127,a[t*4]=u.getX(e)*255,a[t*4+1]=u.getY(e)*255,a[t*4+2]=u.getZ(e)*255,a[t*4+3]=255,o[t*4]=d[0]*255,o[t*4+1]=d[1]*255,o[t*4+2]=d[2]*255}for(let e=0;e<t.index.count;e++)s.push(c+t.index.getX(e));c+=n.count}let l=new no;return l.setAttribute(`position`,new ai(r,3)),l.setAttribute(`normal`,new ai(i,4,!0)),l.setAttribute(`color`,new ai(a,4,!0)),l.setAttribute(`surface`,new ai(o,4,!0)),l.setIndex(s),l}function d4(e){let t=new no,n=e.attributes.position.count;t.setAttribute(`position`,e.attributes.position);for(let[r,i,a]of[[`normal`,new Int8Array(n*4),127],[`color`,new Uint8Array(n*4),255],[`surface`,new Uint8Array(n*4),255]]){let o=e.attributes[r];for(let e=0;e<n;e++)for(let t=0;t<o.itemSize;t++)i[e*4+t]=Math.round(o.getComponent(e,t)*a);t.setAttribute(r,new ai(i,4,!0))}return t.setIndex(e.index)}var f4=class{shapes=new Map;parts={};async load(e,t){let n=0,r=e[0]?fetch(e[0].replace(/[^/]+$/,`parts.json`)).then(e=>e.ok?e.json():{}):{};return await Promise.all(e.map(async r=>{let{scene:i}=await r4.parseAsync(await i4(r),``);for(let e of i.children)this.shapes.set(e.name,c4(u4(e)));t?.(++n,e.length)})),this.parts=await r,this}has(e){return this.shapes.has(e)}names(){let e=new Set(Object.values(this.parts).flat().map(e=>e.part));return[...this.shapes.keys()].filter(t=>!e.has(t))}lit(e){let t=this.shapes.get(e),n=t?.attributes.surface,r=t?.attributes.position,i=new K,a=new K,o=new K;if(!t?.index||!n||!r)return 0;let s=0;for(let e=0;e<t.index.count;e+=3){let[c,l,u]=[t.index.getX(e),t.index.getX(e+1),t.index.getX(e+2)];n.getZ(c)>.5&&(s+=a.fromBufferAttribute(r,l).sub(i.fromBufferAttribute(r,c)).cross(o.fromBufferAttribute(r,u).sub(i)).length()/2)}return s?1/(1+Math.max(0,s-.12)*2.6):0}top(e){let t=this.shapes.get(e)?.attributes.position;if(!t)return null;let n=0,r=-9;for(let e=0;e<t.count;e++)n=Math.max(n,t.getY(e));for(let e=0;e<t.count;e++)t.getY(e)>n-.03&&(r=Math.max(r,t.getX(e)));let i=new K,a=0;for(let e=0;e<t.count;e++)t.getY(e)>n-.03&&t.getX(e)>r-.14&&(i.x+=t.getX(e),i.y+=t.getY(e),i.z+=t.getZ(e),a++);return i.divideScalar(a)}shape(e){return this.shapes.get(e)}make(e,t=s4.material){let n=e=>{let n=new H(this.shapes.get(e),t);return n.name=e,n.castShadow=n.receiveShadow=!0,n.renderOrder=di.models,n};if(this.shapes.has(e)){let t=n(e);for(let r of this.parts[e]??[]){let e=n(r.part);e.position.fromArray(r.at),e.userData.part=r,t.add(e)}return t}console.warn(`Нет модели «${e}»`);let r=new H(new fn(.6,.6,.6).translate(0,.3,0),new p({color:`#ff3df2`}));return r.name=e,r}},p4=Math.PI*2;function m4(e,t,n=0,r=.8,i=0){let a=e.index?e.toNonIndexed():e,o=a.attributes.position.count,s=new W(t),c=new no;return c.setAttribute(`position`,a.attributes.position),c.setAttribute(`normal`,a.attributes.normal),c.setAttribute(`color`,new ai(new Float32Array(o*4).map((e,t)=>[s.r,s.g,s.b,1][t%4]),4)),c.setAttribute(`surface`,new ai(new Float32Array(o*3).map((e,t)=>[n,r,i][t%3]),3)),c}function h4(e,t){let n=e.index?e.toNonIndexed():e,r=[];for(let e=0;e<n.attributes.position.count;e+=3)[e,e+1,e+2].every(e=>t(e,n))||r.push(e,e+1,e+2);return n.deleteAttribute(`uv`),n.clearGroups(),n.setIndex(r),ug(n)}function g4(e,t,n){let r=new o,i=t*4.4/e,a=p4/e;for(let n=0;n<e;n++)for(let[e,o]of[[.06,0],[.2,1],[.44,1],[.58,0]]){let s=(n+e)*a,c=t-i/2+o*i;!n&&!o&&e<.1?r.moveTo(Math.cos(s)*c,Math.sin(s)*c):r.lineTo(Math.cos(s)*c,Math.sin(s)*c)}r.closePath();let s=t*.24,c=t*.74,l=.2;for(let e=0;e<n;e++){let i=e/n*p4+l,a=(e+1)/n*p4-l,o=new ei;o.absarc(0,0,c,i,a,!1),o.absarc(0,0,s+t*.06,a-.12,i+.12,!0),o.closePath(),r.holes.push(o)}return h4(new se(r,{depth:t*.12,bevelEnabled:!0,bevelSize:t*.02,bevelThickness:t*.02,bevelSegments:1,curveSegments:8}),(e,t)=>t.attributes.normal.getZ(e)<-.1)}var _4=new p({color:`#c3913e`,metalness:1,roughness:.32});_4.onBeforeCompile=e=>{e.fragmentShader=e.fragmentShader.replace(`#include <opaque_fragment>`,`outgoingLight = min(outgoingLight, vec3(1.35, 1.15, 0.85));
#include <opaque_fragment>`)};var e3=Math.PI*2,Q=e=>{let t=Math.sin(e*127.1+311.7)*43758.5453;return t-Math.floor(t)};function t3(e,t){let n=document.createElement(`canvas`);n.width=n.height=e,t(n.getContext(`2d`),e);let r=new rr(n);return r.colorSpace=k,r.anisotropy=8,r.wrapS=r.wrapT=ti,r}var n3=t3(512,(e,t)=>{e.fillStyle=`#6f8249`,e.fillRect(0,0,t,t);for(let n=0;n<90;n++){let r=Q(n)*t,i=Q(n+500)*t,a=30+Q(n+900)*70;for(let o of[0,-t,t])for(let s of[0,-t,t]){let c=e.createRadialGradient(r+o,i+s,0,r+o,i+s,a);c.addColorStop(0,n%2?`rgba(96,126,56,.34)`:`rgba(138,152,82,.24)`),c.addColorStop(1,`rgba(0,0,0,0)`),e.fillStyle=c,e.fillRect(0,0,t,t)}}e.lineCap=`round`;for(let n=0;n<7e3;n++){let r=Q(n*1.7)*t,i=Q(n*2.3+50)*t,a=5+Q(n*3.1)*9,o=(Q(n*4.7)-.5)*6;e.strokeStyle=[`rgba(62,86,38,.5)`,`rgba(150,172,92,.42)`,`rgba(94,120,56,.5)`,`rgba(182,192,118,.26)`][n%4],e.lineWidth=1.4,e.beginPath(),e.moveTo(r,i),e.lineTo(r+o,i-a),e.stroke()}for(let n=0;n<46;n++)e.fillStyle=[`#efe6c8`,`#f3cf6a`,`#e79ab0`][n%3],e.globalAlpha=.8,e.beginPath(),e.arc(Q(n+7)*t,Q(n+77)*t,1.8,0,7),e.fill();e.globalAlpha=1});function r3(e,t,n){let r=e.inner+t*e.depth+n,i=r+e.depth-n*2,a=e.step/2,s=a-n/r,c=a-n/i,l=new o,u=(e,t,n=!1)=>{let r=ea(e,t);n?l.moveTo(r.x,-r.z):l.lineTo(r.x,-r.z)};for(let e=0;e<=8;e++)u(i,-c+2*c*e/8,e===0);for(let e=0;e<=8;e++)u(r,s-2*s*e/8);return l.closePath(),l}var i3=e=>Array.from({length:e},()=>new to(0,0,0,0)),a3={value:new U(1,0)};function o3(e,t,n,r){let i=[];for(let n=0;n<e.sectors;n++){let r=new se(r3(e,t,.085),{depth:.03,bevelEnabled:!0,bevelSize:.035,bevelThickness:.035,bevelSegments:2});i.push(r.rotateX(-Math.PI/2).rotateY(-(n+.5)*e.step))}let a=cg(i),o=a.attributes.position,s=a.attributes.uv;for(let e=0;e<o.count;e++)s.setXY(e,o.getX(e)*.36,o.getZ(e)*.36);let c=new p({map:n3,roughness:1});c.onBeforeCompile=i=>{Object.assign(i.uniforms,{uBearing:a3,uMarks:{value:n},uTints:{value:r},uPlot:{value:new K(e.inner+t*e.depth,e.inner+(t+1)*e.depth,e.step)},uOdd:{value:t%2}}),i.vertexShader=i.vertexShader.replace(`#include <common>`,`#include <common>
varying vec2 vHere; varying vec2 vThere; uniform vec2 uBearing;`).replace(`#include <begin_vertex>`,`#include <begin_vertex>
vHere = position.xz; vec2 there = (modelMatrix * vec4(position, 1.0)).xz; vThere = vec2(dot(there, uBearing), dot(there, vec2(-uBearing.y, uBearing.x)));`),i.fragmentShader=i.fragmentShader.replace(`#include <common>`,`#include <common>
        varying vec2 vHere; varying vec2 vThere; uniform vec4 uMarks[${e.sectors}]; uniform vec4 uTints[${e.sectors}]; uniform vec3 uPlot; uniform float uOdd;
        float turnOf(vec2 p) { return mod(atan(p.x, -p.y) + 6.28318531, 6.28318531) / uPlot.z; }`).replace(`#include <map_fragment>`,`#include <map_fragment>
        float turn = turnOf(vHere), spot = min(floor(turn), ${(e.sectors-1).toFixed(1)}), far = length(vHere);
        float edge = min(min(far - uPlot.x, uPlot.y - far), (0.5 - abs(turn - spot - 0.5)) * uPlot.z * far) - 0.06;
        vec4 mark = uMarks[int(spot)], tint = uTints[int(min(floor(turnOf(vThere)), ${(e.sectors-1).toFixed(1)}))];
        diffuseColor.rgb *= mix(vec3(0.94, 0.97, 0.93), vec3(1.05, 1.03, 0.98), mod(spot + uOdd, 2.0)) * mix(0.55, 1.0, smoothstep(-0.02, 0.24, edge)) * 1.02;
        diffuseColor.rgb = mix(diffuseColor.rgb, tint.rgb, tint.a * (0.35 + 0.65 * smoothstep(0.5, 0.0, edge)));`).replace(`#include <emissivemap_fragment>`,`float rim = 1.0 - smoothstep(0.0, 0.3, edge); totalEmissiveRadiance += mark.rgb * mark.a * (0.06 + 0.95 * rim * rim);`),t4(i)},c.customProgramCacheKey=()=>`plots`+e.sectors;let l=new H(a,c);return l.receiveShadow=!0,l.renderOrder=di.plots,l}var s3=()=>h4(new h0(1,.1,1,1,.03),(e,t)=>t.attributes.position.getY(e)<-.015);function c3(e){let t=[],n=(e,n,r)=>{let i=Math.round(e3*e/n);for(let n=0;n<i;n++){let a=(n+e*7%1)/i*e3,o=ea(e,a);t.push([o.x,o.z,-a,e3*e/i-.022,r])}};for(let t=0;t<=e.rings;t++)n(e.inner+t*e.depth,.21,.13);let r=Math.round((e.outer-e.inner)/.21);for(let n=0;n<e.sectors;n++)for(let i=1;i<r;i++){let a=n*e.step,o=ea(e.inner+i/r*(e.outer-e.inner),a);t.push([o.x,o.z,-a+Math.PI/2,.185,.13])}for(let t=e.inner-.2,r=0;t>.3;t-=.2,r++)n(t,.24+Q(r)*.07,.175);let i=new aa(s3(),n4(new p({color:`#ffffff`,roughness:.92})),t.length),a=new ri,o=new W;return t.forEach(([e,t,n,r,s],c)=>{let l=Q(c),u=Q(c+.5);a.position.set(e,-.012+l*.018,t),a.rotation.set((u-.5)*.05,n+(l-.5)*.07,(l-.5)*.05),a.scale.set(r*(.93+u*.07),1,s*(.9+l*.12)),a.updateMatrix(),i.setMatrixAt(c,a.matrix),i.setColorAt(c,o.set(u>.8?`#a79a82`:u<.18?`#8d8f98`:`#a6a090`).multiplyScalar(.62+l*.42))}),i.receiveShadow=!0,i.renderOrder=di.paths,i}function l3(e,t){let n=2048,r=n/2,i=r/ma,a=`#1b2450`,o=(e,t)=>[r+Math.sin(t)*e*i,r-Math.cos(t)*e*i];return t3(n,s=>{s.fillStyle=`#e8dcbd`,s.fillRect(0,0,n,n);let c=s.createRadialGradient(r,r,4.95*i,r,r,ma*i);c.addColorStop(0,`rgba(120,84,40,.55)`),c.addColorStop(.16,`rgba(160,120,70,.08)`),c.addColorStop(.8,`rgba(160,120,70,.05)`),c.addColorStop(1,`rgba(110,76,36,.6)`),s.fillStyle=c,s.fillRect(0,0,n,n);for(let e=0;e<150;e++){let[t,n]=o(4.95+Q(e)*.8,Q(e+40)*e3),r=20+Q(e+80)*70,i=s.createRadialGradient(t,n,0,t,n,r);i.addColorStop(0,e%3?`rgba(150,108,58,.10)`:`rgba(255,250,232,.28)`),i.addColorStop(1,`rgba(0,0,0,0)`),s.fillStyle=i,s.fillRect(t-r,n-r,r*2,r*2)}for(let e=0;e<240;e++){let[t,n]=o(4.98+Q(e+3)*.75,Q(e+11)*e3),r=Q(e+19)*e3;s.strokeStyle=`rgba(96,66,34,${.1+Q(e+23)*.2})`,s.lineWidth=.8+Q(e+29)*.9,s.beginPath(),s.moveTo(t,n);for(let i=0;i<7;i++)r+=(Q(e*9+i)-.5)*1.3,t+=Math.cos(r)*13,n+=Math.sin(r)*13,s.lineTo(t,n);s.stroke()}if(t){let e=s.createLinearGradient(978,0,1070,0);e.addColorStop(0,`rgba(24,33,92,.97)`),e.addColorStop(1,`rgba(24,33,92,0)`),s.fillStyle=e,s.fillRect(0,0,1070,n);for(let e=0;e<90;e++){let t=Math.PI*(1.06+Q(e+700)*.88),[n,r]=o(5.06+Q(e+800)*.6,t),i=2+Q(e+900)*5;s.fillStyle=e%4?`rgba(255,240,196,.8)`:`rgba(170,200,255,.85)`,s.beginPath();for(let e=0;e<8;e++){let t=e/8*e3,a=e%2?i*.35:i*1.5;s.lineTo(n+Math.cos(t)*a,r+Math.sin(t)*a)}s.fill()}let t=(e,t)=>{let n=s.createRadialGradient(e-10,t-14,4,e,t,74);return n.addColorStop(0,`#fff0b8`),n.addColorStop(.6,`#f2c14e`),n.addColorStop(1,`#c08a2c`),n},[r,i]=o(5.37,-e3/4),[a,c]=o(5.37,e3/4);s.fillStyle=t(r,i),s.beginPath(),s.arc(r,i,68,0,7),s.arc(r+26,i-6,56,0,7,!0),s.fill(`evenodd`),s.fillStyle=t(a,c),s.beginPath();for(let e=0;e<32;e++){let t=e/32*e3,n=[44,70,44,58][e%4];s.lineTo(a+Math.cos(t)*n,c+Math.sin(t)*n)}s.closePath(),s.moveTo(a+40,c),s.arc(a,c,40,0,e3,!0),s.fill(),s.fillStyle=`rgba(255,214,110,.5)`,s.beginPath(),s.arc(a,c,40,0,7),s.fill()}let l=e=>t&&Math.sin(e)<.02?`#f6e3a8`:a,u=(e,t,n,r)=>{s.strokeStyle=l(e),s.lineWidth=r,s.beginPath(),s.moveTo(...o(t,e)),s.lineTo(...o(n,e)),s.stroke()};s.lineCap=`butt`;for(let e of[5.02,5.68])for(let n of t?[0,1]:[0])s.strokeStyle=n?`#f6e3a8`:a,s.lineWidth=3,s.globalAlpha=.55,s.beginPath(),s.arc(r,r,e*i,n?Math.PI/2:-Math.PI/2,n?Math.PI*1.5:t?Math.PI/2:Math.PI*1.5),s.stroke();s.globalAlpha=1;for(let e=0;e<60;e++)u(e/60*e3,5.02,e%5?5.07:5.1,e%5?2.5:6);for(let t=0;t<e.sectors;t++)t*12%e.sectors&&u(t*e.step,5.02,5.16,6);s.lineWidth=3.2,s.lineCap=`round`;for(let e=0;e<12;e++){let n=(e+.5)/12*e3,[r,i]=o(5.37,n);s.strokeStyle=s.fillStyle=t&&e>5?`rgba(246,227,168,.6)`:`rgba(98,76,48,.72)`,s.save(),s.translate(r,i),s.rotate(n);for(let e=0;e<4;e++)s.rotate(Math.PI/2),s.beginPath(),s.moveTo(0,-5),s.bezierCurveTo(-14,-14,-13,-32,0,-30),s.bezierCurveTo(9,-28,7,-17,0,-19),s.stroke();s.rotate(Math.PI/4),s.fillRect(-5,-5,10,10),s.restore()}s.textAlign=`center`,s.textBaseline=`alphabetic`,s.font=`${.56*i}px Oranienbaum, Georgia, serif`;for(let e=1;e<=12;e++){let n=e/12*e3,[r,c]=o(5.37,n),l=t&&e%6==0,u=t=>{for(let[n,a]of e===11?[[`1`,-.14],[`1`,.14]]:[[String(e),0]])s[t](n,r+a*i,c+.2*i)};l&&(s.lineWidth=16,s.lineJoin=`round`,s.strokeStyle=`#1b2450`,u(`strokeText`)),s.fillStyle=s.strokeStyle=l||e>6&&t?`#f6e3a8`:a,s.lineWidth=2.6,u(`strokeText`),u(`fillText`)}})}var u3=(e,t,n=160)=>{let r=new H(new er(e.map(([e,t])=>new U(e,t)).reverse(),n),t);return r.castShadow=r.receiveShadow=!0,r},d3=(e,t,n,r,i=10)=>Array.from({length:i+1},(a,o)=>{let s=o/i*Math.PI;return[e+(t-e)*(1-Math.cos(s))/2,n+Math.sin(s)*r]});function f3(e){let t=(e,t)=>{let n=ea(e,t);return new K(n.x,.04,n.z)},n=Math.round(Math.PI/4/e.step)*e.step,r=[];for(let i of[n,Math.PI-n,Math.PI+n,e3-n])r.push(t(e.inner-.2,i));let i=e.sectors>12?3:e.sectors>8?2:1;for(let n=0;n<e.sectors;n+=i)n&&r.push(t(e.outer,n*e.step));return r}function p3(e,t,n){let r=new s,i=new s,a=new H(new li(4.95,96).rotateX(-Math.PI/2),n4(new p({color:`#5a564c`,roughness:1})));a.position.y=.012,a.receiveShadow=!0,a.renderOrder=di.soil;let o=l3(e,t);o.userData.own=!0;let c=u3(Array.from({length:9},(e,t)=>[4.95+t/8*(ma-4.95),.045+Math.sin(t/8*Math.PI)*.045]),new p({map:o,roughness:.36})),l=c.geometry.attributes.position,u=c.geometry.attributes.uv;for(let e=0;e<l.count;e++)u.setXY(e,.5+l.getX(e)/ma/2,.5-l.getZ(e)/ma/2);if(c.castShadow=!1,n){let t=f3(e),i=new aa(n,s4.material,t.length),a=new ri;t.forEach((e,t)=>{a.position.copy(e),a.scale.setScalar(1.15),a.updateMatrix(),i.setMatrixAt(t,a.matrix)}),i.castShadow=!0,i.renderOrder=di.models,r.add(i)}return r.add(a,c3(e)),i.add(c,u3(d3(4.88,5,.03,.08),_4),u3(d3(5.72,5.8,.06,.05),_4)),{town:r,rim:i}}var m3=(e,t,n,r=0)=>new er([[e-t,0],[e,0],[e,n*.7],[e-t*.3,n],[e-t*.7,n],[e-t,n*.7]].map(([e,t])=>new U(e,t+r)),36);function h3(e,t,n,r){let i=new o([[0,0],[r,-.02],[r*.72,-.07],[r,-.12],[0,-.14]].map(([e,t])=>new U(e,t)));return new se(i,{depth:.012,bevelEnabled:!1}).translate(e,n,t)}var g3=new Map;function _3(e,t){if(e<2)return null;let n=e+t,r=g3.get(n);if(!r){let i=-.42,a=.2,o=e>2?.86:.7;r=d4(h4(cg([m4(new I(.45,.45,.012,32).translate(0,.007,0),`#a99c82`),m4(m3(.475,.04,.035),`#e0aa48`,.9,.28),m4(new I(.013,.016,o,6).translate(i,o/2,a),`#e0aa48`,.9,.3),m4(new w(.03,8,6).translate(i,o+.02,a),`#ffd47a`,.8,.25),m4(h3(i,.194,o-.01,e>2?.24:.19),t,0,.7,e>2?.25:0),...e>2?[m4(m3(.505,.018,.02),`#ffc45c`,0,.6,1),m4(h3(i,.194,o-.17,.16),`#ffd27a`,.2,.5)]:[]]),()=>!1)),g3.set(n,c4(r))}let i=new H(r,s4.material);return i.castShadow=i.receiveShadow=!0,i}var e6=new Map,t6=new W,n6=new K,r6=new Map(is.map(e=>[e.id,e])),i6={bakers:`#ff8a52`,ringers:`#c08bff`,clockmakers:`#4fe3d6`,gardeners:`#a8e65a`,lunatics:`#ffe48a`,smugglers:`#ffb25a`,alchemists:`#ff86c8`,ghosts:`#b8fff0`},a6=e=>i6[r6.get(e)?.guild??``]??`#8fb4ff`,o6=e=>r6.get(e)?.kind,s6=new Set(is.filter(e=>JSON.stringify(e.effects).includes(`"growth"`)).map(e=>e.id)),c6=c4(new er([[.17,0],[.17,.025],[.13,.045],[.125,.035],[.1,.035],[.085,.07],[.045,.092],[0,.098]].map(([e,t])=>new U(e,t)),24));function l6(e,t,n,r){let i=e.inner+t*e.depth+.12,a=i+e.depth-.24,o=ea(si(e,t),e.step/2),s=.4*ii(e,t),c=[[`tree`,.2],[`bush`,.15],[`stone`,.12]],l=[[],[],[]],u=new ri;for(let n=0;n<e.sectors;n++){let r=[],d=t*1e3+n*37;for(let t=0;t<60&&r.length<6;t++){let f=Q(d+t*3.3),p=f<.5?0:f<.86?1:2,m=1+Q(d+t*5.1)*.45,h=c[p][1]*m*.8,g=i+h+Q(d+t*7.7)*(a-i-h*2),_=(Q(d+t*9.1)-.5)*(e.step-(.26+h*2)/g),v=ea(g,e.step/2+_);if(Math.hypot(v.x-o.x,v.z-o.z)<s+h||r.some(e=>Math.hypot(v.x-e.x,v.z-e.z)<e.r+h))continue;r.push({...v,r:h});let y=ea(g,(n+.5)*e.step+_);u.position.set(y.x,.05,y.z),u.rotation.y=f*40,u.scale.setScalar(m),u.updateMatrix(),l[p].push(u.matrix.clone())}}c.forEach(([e],t)=>{let i=n.shape(e),a=l[t];if(!i||!a.length)return;let o=new aa(i,s4.material,a.length);a.forEach((e,t)=>o.setMatrixAt(t,e)),o.castShadow=o.receiveShadow=!0,o.renderOrder=di.models,r.add(o)})}var u6=class{root=new s;rings=[];tints;houses=new Map;l;lamps=2;lampsNow=2;models;box=new fa;constructor(e,t){this.l=e,this.models=t,this.tints=i3(e.sectors);for(let n=0;n<e.rings;n++){let r=new s,i=i3(e.sectors),a=new aa(c6,_4,e.sectors);a.castShadow=a.receiveShadow=!0,a.renderOrder=di.models,r.add(o3(e,n,i,this.tints),a),l6(e,n,t,r),this.root.add(r),this.rings.push({group:r,offset:0,turn:0,lift:0,rise:0,marks:i,goals:i3(e.sectors),buttons:a})}}slot(e){let t=this.l.sectors;return((e.sector-this.rings[e.ring].turn)%t+t)%t}mark(e,t,n){let r=this.rings[e.ring].goals[this.slot(e)],i=t6.set(t);r.set(i.r,i.g,i.b,n)}unmark(){for(let e of this.rings)for(let t of e.goals)t.w=0}vacant(){let e=new ri;this.rings.forEach((t,n)=>{let r=new Set([...this.houses.values()].filter(e=>e.ring===n).map(e=>this.slot(e)));for(let i=0;i<this.l.sectors;i++){let a=ea(si(this.l,n),ar(this.l,i));e.position.set(a.x,.06,a.z),e.scale.setScalar(+!r.has(i)),e.updateMatrix(),t.buttons.setMatrixAt(i,e.matrix)}t.buttons.instanceMatrix.needsUpdate=!0})}sync(e){let t=new Set,n=this.l.sectors;e.rings.forEach((e,t)=>{let r=new Set(e.flatMap((e,r)=>{let i=e&&this.houses.get(e.uid);return i&&i.ring===t&&i.id===e.id?[(r-i.sector+n)%n]:[]})),i=r.size===1?[...r][0]:0;i&&this.shift(t,i>n/2?i-n:i)}),e.rings.forEach((e,n)=>e.forEach((e,r)=>{e&&(t.add(e.uid),this.put(e,{ring:n,sector:r}))}));for(let e of[...this.houses.keys()])t.has(e)||this.remove(e);this.vacant()}clear(){for(let e of[...this.houses.keys()])this.remove(e);this.rings.forEach((e,t)=>{e.turn=0,this.turn(t,0)})}settle(){for(let e of this.houses.values()){e.pop?.end?.(),e.hop=e.pop=null,e.flash=e.kick=0;for(let t of e.parts)t.speed=t.swing=0;this.pose(e,0)}}put(e,t){let n=this.houses.get(e.uid);if(!n||n.id!==e.id){n&&this.remove(e.uid);let t=new s,r=o4(),i=this.models.make(e.id,r.material);t.add(i),n={uid:e.uid,id:e.id,level:0,growth:0,ring:-1,sector:-1,hidden:!1,root:t,body:i,skin:r,size:1,height:this.box.setFromObject(i).max.y,hop:null,pop:null,flash:0,kick:0,lit:this.models.lit(e.id),trim:{level:0,node:null},parts:i.children.filter(e=>e.userData.part).map(e=>({node:e,part:e.userData.part,rest:e.rotation.clone(),speed:0,swing:0}))},this.houses.set(e.uid,n)}return n.level=e.level,n.growth=e.growth,n.hidden=!!e.hidden,this.place(n,t),this.veil(n),this.pose(n,0),this.vacant(),n}veil(e){let t=e.skin.material,n=e.hidden||e.id===`ghost`,r=e.hidden?.3:.75;(t.transparent!==n||n&&t.opacity!==r)&&(t.transparent=n,t.opacity=n?r:1,t.needsUpdate=!0,e.body.traverse(t=>{t.castShadow=!e.hidden}))}place(e,t){let n=this.rings[t.ring];e.ring!==t.ring&&n.group.add(e.root),e.ring=t.ring,e.sector=t.sector;let r=ea(si(this.l,t.ring),ar(this.l,t.sector-n.turn));if(e.size=ii(this.l,t.ring)*(.95+e.level*.05),e.root.position.set(r.x,.06,r.z),e.root.scale.setScalar(e.size),this.face(e),e.trim.level!==e.level){e.trim.node?.removeFromParent();let t=_3(e.level,a6(e.id)),n=t6.set(a6(e.id));t&&e.root.add(t),e.trim={level:e.level,node:t},e.skin.tint.set(n.r,n.g,n.b,e.level>2?.55:0)}}remove(e){let t=this.houses.get(e);t&&(t.root.removeFromParent(),t.skin.material.dispose(),this.houses.delete(e),this.vacant())}face(e){e.root.rotation.y=this.l.spin-this.rings[e.ring].group.rotation.y}spun(){for(let e of this.houses.values())this.face(e)}turn(e,t){let n=this.rings[e];n.offset=t,n.group.rotation.y=-t-n.turn*this.l.step;for(let t of this.houses.values())t.ring===e&&this.face(t)}shift(e,t){let n=this.l.sectors,r=this.rings[e];for(let r of this.houses.values())r.ring===e&&(r.sector=(r.sector+t+n)%n);r.turn+=t,this.turn(e,r.offset-t*this.l.step)}at(e){if(e){for(let t of this.houses.values())if(t.ring===e.ring&&t.sector===e.sector)return t}}point(e,t=.06,n=new K){let r=ea(si(this.l,e.ring),ua(this.l,e.sector)+(this.rings[e.ring]?.offset??0));return n.set(r.x,t+(this.rings[e.ring]?.lift??0),r.z)}rest(e,t){let n=ea(si(this.l,e.ring),ua(this.l,e.sector));return new K(n.x,t,n.z)}west(e){return Math.sin(ua(this.l,e.sector)+(this.rings[e.ring]?.offset??0))<0}over(e,t=1,n=new K){return this.point(e,.06+e.height*e.size*t+e.body.position.y*e.size,n)}vent(e){let t=e6.get(e.id);return t===void 0&&e6.set(e.id,t=this.models.top(e.id)),t}growths(e,t){for(let n of this.houses.values())if(n.growth>0&&!n.hidden&&(t||s6.has(n.id))){let t=this.point(n,.12,n6),r=String(n.growth),i=26*n.size;e.icon(`growth`,t.setZ(t.z+.12*n.size),{x:i-11,y:2,size:25,top:!0}),e.text(r,t,{x:i+2,y:0,size:16,color:`#d6ff9a`,top:!0},0)}}warm(e){for(let t of this.houses.values())t.hidden||e.ring(this.point(t,.06,n6),.72*t.size,{color:`#0a0f1c`,band:0,fill:.62,light:0,y:n6.y+.033});for(let t of this.houses.values())t.lit&&!t.hidden&&e.ring(this.point(t,.06,n6).setZ(n6.z+.22*t.size),.78*t.size,{color:`#ffa94d`,fill:.42,band:0,alpha:Math.min(1,t.skin.lamp.value*.3)})}jump(e,t,n=.34){let r=e.body.position.y,i=r>0&&r<t?Math.asin(r/t)/Math.PI*n:0;e.hop=q.calm?null:{t:i,time:n,high:t}}light(e,t=1,n=1){e.flash=Math.max(e.flash,t),e.kick=Math.max(e.kick,n)}grow(e,t,n=1,r=.36,i,a=0){e.pop={t:-a,time:q.calm?.01:r,from:t,to:n,end:i}}stir(e,t=1){for(let n of e.parts)n.part.move===`spin`?n.speed=Math.max(n.speed,9*t):n.swing=Math.max(n.swing,t)}breath=0;idle(e){for(let t of this.houses.values())for(let n of t.parts)n.part.move===`spin`&&(n.node.rotation[n.part.axis]+=e*1.4)}update(e,t){let n=Math.abs(this.lamps-this.lampsNow)>.004;this.lampsNow+=(this.lamps-this.lampsNow)*(1-Math.exp(-e*7));let r=1-Math.exp(-e*16);for(let[t,i]of this.rings.entries())i.offset&&(this.turn(t,q.calm||Math.abs(i.offset)<.002?0:i.offset*Math.exp(-e*15)),n=!0),Math.abs(i.rise-i.lift)>5e-4&&(i.lift+=(i.rise-i.lift)*r,i.group.position.y=i.lift,n=!0),i.goals.forEach((e,t)=>{let a=i.marks[t];Math.abs(e.w-a.w)>.004&&(n=!0),e.w>0&&(a.x=e.x,a.y=e.y,a.z=e.z),a.w+=(e.w-a.w)*r});for(let r of this.houses.values()){if(r.hop&&(r.hop.t+=e,r.hop.t>r.hop.time*1.55&&(r.hop=null)),r.pop&&(r.pop.t+=e,r.pop.t>=r.pop.time)){let{end:e}=r.pop;r.body.scale.setScalar(r.pop.to),r.pop=null,e?.()}r.flash=r.flash<.01?0:r.flash*Math.exp(-e*9),r.kick=r.kick<.01?0:r.kick*Math.exp(-e*6);for(let t of r.parts)t.speed=t.speed<.05?0:t.speed*Math.exp(-e*1.6),t.swing=t.swing<.01?0:t.swing*Math.exp(-e*1.5),(t.speed||t.swing)&&(n=!0);(r.hop||r.pop||r.flash||r.kick)&&(n=!0),this.pose(r,e,t)}return n}pose(e,t,n=0){let r=0,i=1,a=1;if(e.hop){let t=e.hop.t/e.hop.time;if(t<1){let n=Math.sin(t*Math.PI);r=n*e.hop.high,i=1+n*.13,a=1-n*.07}else{let e=Math.sin((t-1)/.55*Math.PI);i=1-e*.15,a=1+e*.09}}let o=e.pop,s=o?Math.max(0,o.t/o.time):1,c=o?o.from+(o.to-o.from)*(o.to>o.from?pg.back(s):pg.in(s)):1;e.body.position.y=r,e.body.scale.set(a*c,i*c,a*c),e.trim.node?.scale.setScalar(c),e.skin.flash.w=e.flash,e.skin.lamp.value=e.hidden?.1:(this.lampsNow*(e4.value?this.west(e)?1.35:.45:1)+e.kick*1.3)*(e.lit||1);for(let r of e.parts){let{axis:e,move:i,amount:a}=r.part;i===`spin`?r.node.rotation[e]+=r.speed*t:r.node.rotation[e]=r.rest[e]+Math.sin(n*9)*Math.max(r.swing,this.breath*.25)*ui.degToRad(a)}}color(e,t=a6(e.id)){let n=new W(t);e.skin.flash.set(n.r,n.g,n.b,e.skin.flash.w)}},d6=class{mesh;scene=new ge;picture=new ta(1,1,{format:ur,type:ha,minFilter:at,magFilter:at,depthBuffer:!1});shade;was=[];constructor(e,t){this.shade=t,this.scene.add(e);let n=new no().setAttribute(`position`,new S([-1,-1,0,3,-1,0,-1,3,0],3));this.mesh=new H(n,new ts({uniforms:{map:{value:this.picture.texture}},depthWrite:!1,vertexShader:`void main() { gl_Position = vec4(position.xy, 1.0, 1.0); }`,fragmentShader:`uniform sampler2D map; void main() { gl_FragColor = texelFetch(map, ivec2(gl_FragCoord.xy), 0); }`})),this.mesh.frustumCulled=!1,this.mesh.renderOrder=di.velvet}draw(e,t,n){let r=e.getRenderTarget();if(!r)return;let{x:i,y:a,z:o}=this.shade,s=[r.width,r.height,...n.matrixWorldInverse.elements,...n.projectionMatrix.elements,...o?[i,a,o]:[0,0,0]];s.every((e,t)=>e===this.was[t])||(this.was=s,(this.picture.width!==r.width||this.picture.height!==r.height)&&this.picture.setSize(r.width,r.height),this.scene.background=t.background,e.setRenderTarget(this.picture),e.render(this.scene,n),e.setRenderTarget(r))}forget(){this.was=[]}},f6=[[-10.1,1.4,2.9],[-14.8,1.6,2.7],[9.7,.9,2.5]],p6=`
  float shadeAt(vec2 p) {
    vec2 d = p - uShade.xy;
    float head = 1.0 - smoothstep(0.62, 1.12, length(d / vec2(2.5, 2.9))), back = 1.0 - smoothstep(0.66, 1.12, length((d - vec2(0.7, 5.6)) / vec2(6.0, 4.0)));
    return max(head, back);
  }`,m6=(e,t,n)=>{let r=(e,t)=>1-ui.smoothstep(e,t,1.12),i=e-n.x,a=t-n.y;return Math.max(r(Math.hypot(i/2.5,a/2.9),.62),r(Math.hypot((i-.7)/6,(a-5.6)/4),.66))},h6=`#d9a54a`,g6=`#c3cbd8`,_6=`#6b2430`,eb=`#20284e`,tb=(e,t,n,r=12)=>new I(t,e,n,r).rotateZ(-Math.PI/2).translate(n/2,0,0),nb=(e,t=14)=>new er(e.map(([e,t])=>new U(e,t)),t).rotateZ(-Math.PI/2),rb=()=>({parts:[m4(new z(.78,.09,10,44).rotateX(Math.PI/2).translate(0,.11,0),h6,.9,.3),m4(new I(.74,.74,.04,40).translate(0,.09,0),`#31427f`,.2,.1),m4(new gr(.46,.58,24,1,1.9,1.15).rotateX(-Math.PI/2).translate(0,.125,0),`#8ea6e6`,0,.6,.3),m4(new gr(.5,.56,10,1,5.2,.45).rotateX(-Math.PI/2).translate(0,.125,0),`#8ea6e6`,0,.6,.2),m4(tb(.1,.085,.34).translate(.84,.13,0),h6,.9,.3),m4(nb([[.1,0],[.15,.06],[.11,.3],[.15,.85],[.17,1.25],[.13,1.5],[0,1.58]]).translate(1.16,.17,0),_6,0,.45)],under:[[0,2.5,2.4],[1.9,2.3,.75]]}),ib=()=>({parts:[m4(new fn(.22,.035,.12).translate(.05,.15,0),g6,.9,.35),m4(tb(.045,.045,1.3).translate(.12,.15,0),g6,.9,.3),m4(nb([[.05,0],[.11,.05],[.12,.2],[.09,.26]]).translate(1.4,.15,0),h6,.9,.3),m4(nb([[.1,0],[.17,.12],[.18,.95],[.14,1.1],[0,1.12]],7).translate(1.62,.16,0),`#8c5228`,0,.42),m4(nb([[.09,0],[.09,.05],[0,.07]]).translate(2.72,.16,0),h6,.9,.3)],under:[[.7,1.7,.42],[2.15,1.7,.8]]}),ab=e=>{let t=[m4(new I(.115,.1,.06,16),g6,.9,.32),m4(new fn(.2,.02,.032).translate(0,.026,0),eb),m4(new I(.045,.03,.26,8).translate(0,-.16,0),g6,.85,.42)];for(let n of t)e?n.rotateX(Math.PI).translate(0,.03,0):n.rotateZ(-1.25).translate(0,.11,0);return{parts:t,under:[[e?0:-.1,e?.42:.6,.4]]}},ob=new na(Array.from({length:97},(e,t)=>{let n=t/12*Math.PI*2;return new K(t/96*1.15,.17+Math.sin(n)*.15,Math.cos(n)*.15)})),sb=()=>({parts:[m4(new dt(ob,130,.024,5),g6,.9,.35)],under:[[.57,1.5,.55]]}),cb=()=>({parts:[-1,1].map(e=>m4(new I(.026,.12,2.3,4,1).rotateY(Math.PI/4).scale(.42,1,1).rotateZ(-Math.PI/2).translate(1.15,0,0).rotateY(e*.06).translate(0,.08+e*.015,0),g6,.9,.3)),under:[[1.1,2.6,.55]]}),lb=(e,t)=>({parts:[m4(g4(e,t,4).rotateX(-Math.PI/2).translate(0,.02,0),h6,.9,.4)],under:[[0,t*2.9,t*2.7]]}),ub=({parts:e,under:t},n)=>({parts:e.map(e=>e.scale(n,n,n)),under:t.map(([e,t,r])=>[e*n,t*n,r*n])}),db=()=>[[rb(),-10.75,-.1,-.58],[ib(),-11.55,3.05,.2],[lb(12,.3),-9.2,-.95,.4],[ab(!0),-11.75,1.35,0],[ab(!1),-11.2,1.85,.9],[ab(!1),-10.55,1.6,-.7],[ab(!0),-10.1,2.15,0],[ab(!1),-9.35,1.95,2.3],[ab(!0),-9,3.35,0],[ab(!1),-10.05,3.5,1.7],[ub(ib(),.78),-16.3,1,-.4],[lb(16,.42),-13.7,2.9,.2],[lb(22,.6),-15.5,2.9,.1],[ab(!0),-14.3,.4,0],[ab(!1),-13.4,1.3,1.2],[ab(!1),-16.2,.1,2.6]],fb=()=>[[cb(),8.75,2.1,.75],[sb(),9.7,-.9,-.4],[lb(14,.36),10.75,.9,.1],[ab(!1),9.4,2.35,.6],[ab(!0),10.3,2,0],[ab(!1),8.95,-.2,2.1]],pb=13,mb=class{root=new s;shade=new K(0,0,0);sides;dusk=0;walk=-1;constructor(){this.root.name=`table`,this.sides=[[db(),f6[0],1.55],[fb(),f6[2],2.3]].map(([e,[t,n],r])=>{let{material:i}=o4(),a=e.flatMap(([e,t,n,r])=>e.parts.map(e=>e.rotateY(r).translate(t,sa+.03,n))),o=new H(cg(a),i);return i.color.setRGB(.5,.52,.62),this.root.add(o),{mesh:o,color:i.color,x:t,z:n,lay:e,from:r}})}fit(e){for(let t of this.sides)t.mesh.visible=e>=t.from}pass(){this.walk<0&&!q.calm&&(this.walk=0)}update(e){if(this.walk<0)return!1;this.walk=q.calm?pb:this.walk+e;let t=Math.min(1,this.walk/pb);this.shade.set(19-38*t,-3.2+Math.sin(t*Math.PI)*1.4,Math.min(1,t*7,(1-t)*7)),this.dusk=Math.exp(-((this.shade.x/6)**2))*this.shade.z;for(let e of this.sides){let t=1-.6*m6(e.x,e.z,this.shade)*this.shade.z;e.color.setRGB(.5*t,.52*t,.62*t)}return t>=1&&(this.walk=-1,this.dusk=0),!0}draw(e){let t=new K;for(let n of this.sides)if(n.mesh.visible)for(let[r,i,a,o]of n.lay)for(let[n,s,c]of r.under)t.set(i+Math.cos(o)*n+.09,sa+.02,a-Math.sin(o)*n+.07),e.icon(`shade`,t,{size:c,wide:s,spin:o,flat:!0,alpha:.9})}},hb=Math.PI*2,gb={r:6.05,y:-.24},$={r:7,y:-1.5},_b=Math.hypot($.r-gb.r,$.y-gb.y),e8=Math.atan2($.r-gb.r,gb.y-$.y),t8=new p({color:`#a87a30`,metalness:.85,roughness:.5}),n8=class{group=new s;sizes=[[26,.62,5],[18,.43,4],[12,.29,3]];wheels=[];meshes;angle=0;constructor(){let e=[0,0,0],t=new ri,n=-2.15,r=0;for(;n<2.15;){let i=[0,2,1,2][r%4],a=this.sizes[i][1],o=i===0?.56:i===1?.62:r%8==1?.3:.34,s=gb.r+($.r-gb.r)*o-.2;n+=a/s,t.position.set(Math.sin(n)*s,gb.y+($.y-gb.y)*o,Math.cos(n)*s),t.rotation.set(0,n,0),t.rotateX(e8-Math.PI/2),t.updateMatrix(),this.wheels.push({size:i,n:e[i]++,base:t.matrix.clone(),way:r%2?-1:1}),n+=a*.86/s,r++}this.meshes=this.sizes.map(([t,n,r],i)=>{let a=new aa(g4(t,n,r),t8,e[i]);return this.group.add(a),a}),this.turn(0)}turn(e){this.angle+=e;let t=new sr,n=new sr;for(let e of this.wheels)this.meshes[e.size].setMatrixAt(e.n,n.multiplyMatrices(e.base,t.makeRotationZ(this.angle*e.way*26/this.sizes[e.size][0])));for(let e of this.meshes)e.instanceMatrix.needsUpdate=!0}};function r8(e){let t=new pe(46,34,150,112).rotateX(-Math.PI/2),n=t.attributes.position,r=(e,t)=>{let n=Math.hypot(e,t),r=Math.atan2(e,t),i=ui.smoothstep(n,7.3,11.5),a=Math.sin(n*.42+r*2)*.5+Math.sin(r*3+1.7)*.4,o=Math.sin(r*11+a*2.1)*.55+Math.sin(r*19-a*3+2)*.26,s=Math.sin(e*.55+t*.3+Math.sin(t*.4)*1.4)*.4+Math.sin(e*.23-t*.62+1)*.5,c=o*(1-ui.smoothstep(n,11,20)*.6)+s*.6;return i*f6.reduce((n,[r,i,a])=>n*ui.smoothstep(Math.hypot(e-r,t-i),a*.75,a*1.5),1)*Math.max(0,1-Math.abs(c))**1.5*1.35};for(let e=0;e<n.count;e++)n.setY(e,r(n.getX(e),n.getZ(e)));t.computeVertexNormals();let i=new H(t,new ts({uniforms:{uShade:{value:e}},depthWrite:!1,depthTest:!1,vertexShader:`
      varying vec3 vC; uniform vec3 uShade;
      ${p6}
      void main() {
        vec3 p = (modelMatrix * vec4(position, 1.0)).xyz, n = normalize(normal), v = normalize(cameraPosition - p), key = normalize(vec3(-0.55, 0.62, 0.42)), back = normalize(vec3(0.7, 0.35, -0.6));
        float lit = max(0.0, dot(n, key) * 0.75 + 0.25), rim = max(0.0, dot(n, back)), graze = pow(1.0 - max(0.0, dot(n, v)), 2.6);
        float under = smoothstep(7.0, 10.4, length(p.xz)), away = 1.0 - smoothstep(9.0, 21.0, length(p.xz * vec2(0.8, 1.0)));
        vec3 c = vec3(0.0042, 0.0042, 0.0135) + vec3(0.015, 0.016, 0.055) * lit * lit + vec3(0.040, 0.043, 0.14) * rim * rim * 0.7 + vec3(0.105, 0.115, 0.34) * graze * lit * 0.9;
        vC = c * mix(0.12, 1.0, under) * mix(0.3, 1.0, away) * (1.0 - 0.88 * shadeAt(p.xz) * uShade.z);
        gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
      }`,fragmentShader:`varying vec3 vC; void main() { gl_FragColor = vec4(vC, 1.0); }`}));return i.position.y=sa,i}function i8(){let e=new no,t=[],n=[];for(let e=0;e<34;e++)t.push((Q(e)-.5)*30,-1.6+Q(e+60)*.8,-6.6-Q(e+20)*6),n.push(.45+Q(e+90)*.75,Q(e+120),.35+Q(e+150)*.65);e.setAttribute(`position`,new S(t,3)),e.setAttribute(`aLook`,new S(n,3));let r=new j(e,new ts({transparent:!0,depthWrite:!1,blending:2,vertexShader:`attribute vec3 aLook; varying vec3 vLook; void main() { vLook = aLook; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_PointSize = aLook.x * projectionMatrix[1][1] * 480.0 / gl_Position.w; }`,fragmentShader:`varying vec3 vLook; void main() {
      float r = length(gl_PointCoord - 0.5) * 2.0; float a = smoothstep(1.0, 0.82, r) * (0.55 + 0.45 * smoothstep(0.4, 0.95, r)) * vLook.z;
      gl_FragColor = vec4(mix(vec3(1.0, 0.72, 0.42), vec3(0.42, 0.52, 1.0), step(0.55, vLook.y)) * a * 0.045, 1.0);
      #include <colorspace_fragment>
    }`}));return r.frustumCulled=!1,r}var a8=()=>t3(512,(e,t)=>{e.fillStyle=`#000`,e.fillRect(0,0,t,t);let n=e.createLinearGradient(0,0,0,t);n.addColorStop(0,`rgba(190,210,255,.5)`),n.addColorStop(.1,`rgba(120,150,255,.10)`),n.addColorStop(.75,`rgba(90,120,230,.05)`),n.addColorStop(1,`rgba(255,190,110,.32)`),e.fillStyle=n,e.fillRect(0,0,t,t);for(let[n,r,i]of[[60,70,.42],[150,22,.3],[330,110,.2],[455,16,.34]]){e.save(),e.transform(1,0,-.28,1,40,0);let a=e.createLinearGradient(n,0,n+r,0);a.addColorStop(0,`rgba(205,220,255,0)`),a.addColorStop(.5,`rgba(215,226,255,${i})`),a.addColorStop(1,`rgba(205,220,255,0)`),e.fillStyle=a,e.fillRect(n,0,r,t),e.restore()}});function o8(){let e=new s,t=new n8,n=new mb,r=new d6(r8(n.shade),n.shade),i=new p({map:t3(512,(e,t)=>{e.fillStyle=`#48200f`,e.fillRect(0,0,t,t);for(let n=0;n<260;n++){let r=Q(n)*t;e.strokeStyle=n%3?`rgba(26,8,4,${.14+Q(n+5)*.26})`:`rgba(150,84,46,${.08+Q(n+9)*.16})`,e.lineWidth=1+Q(n+2)*3,e.beginPath(),e.moveTo(0,r),e.bezierCurveTo(t*.3,r+Q(n+12)*26-13,t*.7,r+Q(n+14)*26-13,t,r),e.stroke()}}),roughness:.3});i.map.repeat.set(10,1);let a=new H(new I(gb.r-.5,$.r-.55,gb.y-$.y+.1,96,1,!0).translate(0,(gb.y+$.y)/2,0),new p({color:`#1c2560`,roughness:.7,emissive:`#1a2470`,emissiveIntensity:.35}));a.renderOrder=di.soil;let o=new I(gb.r,$.r,gb.y-$.y,128,1,!0).translate(0,(gb.y+$.y)/2,0),c=a8();c.repeat.set(12,1);let l=new H(o,new so({map:c,transparent:!0,blending:2,depthWrite:!1}));l.renderOrder=2;let u=new aa(new fn(.09,.07,_b+.06),_4,24),d=new ri;for(let e=0;e<24;e++){let t=(e+.5)/24*hb,n=(gb.r+$.r)/2;d.position.set(Math.sin(t)*n,(gb.y+$.y)/2,Math.cos(t)*n),d.rotation.set(0,t,0),d.rotateX(Math.PI/2-e8),d.updateMatrix(),u.setMatrixAt(e,d.matrix)}return e.add(r.mesh,i8(),n.root,a,t.group,l,u,u3([...d3(5.78,6.08,.02,.15,14),[6.13,-.04],[6.16,-.12],[6.1,-.2],[6.02,-.24]],_4),u3([[$.r-.08,$.y+.06],[$.r+.02,$.y+.05],...d3($.r+.02,$.r+.2,$.y,.08,8),[$.r+.2,$.y-.06]],_4),u3([[$.r+.1,$.y-.02],[$.r+.24,$.y-.05],[$.r+.34,$.y-.16],[$.r+.36,$.y-.3],[$.r+.46,$.y-.36],[$.r+.52,$.y-.5],[$.r+.5,$.y-.7],[$.r+.3,sa]],i)),{root:e,works:t,table:n,backdrop:r}}var s8=256,c8=class{mesh;look=new it(new Float32Array(s8*12),3,s8,ne,A);known=new Map;shown=[];corners=6e4;sides=9e4;usedCorners=0;usedSides=0;n=0;constructor(){let{material:e}=o4(),t=e.onBeforeCompile;e.onBeforeCompile=(n,r)=>{t.call(e,n,r),n.uniforms.uCrowd={value:this.look}},e.defines={...e.defines,CROWD:``},this.mesh=new an(s8,this.corners,this.sides,e),this.mesh.sortObjects=this.mesh.perObjectFrustumCulled=this.mesh.frustumCulled=!1,this.mesh.castShadow=this.mesh.receiveShadow=!0,this.mesh.renderOrder=di.models}shape(e){let t=this.known.get(e);if(t!==void 0)return t;if(this.usedCorners+=e.attributes.position.count,this.usedSides+=e.index.count,this.usedCorners>this.corners||this.usedSides>this.sides){for(;this.usedCorners>this.corners;)this.corners*=2;for(;this.usedSides>this.sides;)this.sides*=2;this.mesh.setGeometrySize(this.corners,this.sides)}return this.known.set(e,t=this.mesh.addGeometry(e)),t}add(e,t){if(!(e instanceof H))return;let n=e.material!==t.material||t.material.transparent||this.n>=s8;if(e.layers.mask=+!!n,n)return;let r=this.n++,i=this.shape(e.geometry),a=this.look.image.data;r>=this.shown.length?this.mesh.addInstance(i):this.shown[r]!==e.geometry&&this.mesh.setGeometryIdAt(r,i),this.shown[r]=e.geometry,this.mesh.setVisibleAt(r,!0).setMatrixAt(r,e.matrixWorld),t.flash.toArray(a,r*12),t.tint.toArray(a,r*12+4),a[r*12+8]=t.lamp.value}gather(e,t){this.n=0;for(let t of e){this.add(t.body,t.skin);for(let e of t.parts)this.add(e.node,t.skin);this.add(t.trim.node,s4)}this.add(t,s4);for(let e of t.children)this.add(e,s4);for(let e=this.n;e<this.shown.length;e++)this.mesh.setVisibleAt(e,!1);this.look.needsUpdate=!0}},l8=Math.PI*2,u8=class{root=new s;held=!1;goal=0;speed=0;from=0;wide;l;turned;constructor(e,t){this.l=e,this.turned=t,this.wide=po(e.sectors)}put(e){this.l.spin=e,this.root.rotation.y=-e,this.turned()}seat(e,t=!1){let n=e*this.l.step;this.goal=n+Math.round(((this.held?this.l.spin:this.goal)-n)/l8)*l8,this.held=!1,t&&(this.speed=0,this.put(this.goal))}drag(e){this.held||(this.held=!0,this.from=this.l.spin,this.speed=0);let{step:t,sectors:n}=this.l,r=t*this.wide,i=this.from+e,a=Math.round(i/r),o=(i-a*r)/(r/2);return this.put(a*r+Math.sign(o)*Math.abs(o)**2.2*(r/2)),(a*this.wide%n+n)%n}update(e){if(this.held||this.l.spin===this.goal)return!1;let t=this.l.spin;for(let n=e;n>0;n-=.012){let e=Math.min(n,.012);this.speed+=((this.goal-t)*95-this.speed*15.5)*e,t+=this.speed*e}return(q.calm||Math.abs(this.goal-t)<.0015&&Math.abs(this.speed)<.02)&&(t=this.goal,this.speed=0),this.put(t),!0}},d8=class{mesh;data;buffer;shape;stride;n=0;constructor(e,t,n,r,a,o){this.stride=t.reduce((e,t)=>e+t[1],0),this.data=new Float32Array(n*this.stride),this.buffer=new M(this.data,this.stride),this.buffer.setUsage(i),this.shape=new T,this.shape.index=e.index,this.shape.setAttribute(`position`,e.attributes.position);let s=0,c=``;for(let[e,n]of t)this.shape.setAttribute(e,new ft(this.buffer,n,s)),c+=`attribute ${n>1?`vec`+n:`float`} ${e};
`,s+=n;let l=new ts({uniforms:r,vertexShader:c+a,fragmentShader:o,transparent:!0,depthWrite:!1,toneMapped:!1,side:2,blending:5,blendSrc:201,blendDst:205});this.mesh=new H(this.shape,l),this.mesh.frustumCulled=!1}clear(){this.n=0}push(e){let t=this.n*this.stride;t<this.data.length&&(this.data.set(e,t),this.n++)}done(){this.shape.instanceCount=this.n,this.mesh.visible=this.n>0,this.buffer.clearUpdateRanges(),this.buffer.addUpdateRange(0,this.n*this.stride),this.buffer.needsUpdate=!0}},f8=new W,p8=new Map;function m8(e){let t=p8.get(e);return t||(f8.set(e),p8.set(e,t=[f8.r,f8.g,f8.b])),t}var h8=class{group=new s;unit=new U;icons;arcs;rings;stage;live=[];still=[];constructor(e){this.stage=e;let t=new pe(1,1),n={value:this.unit};this.icons=new d8(t,[[`aPlace`,4],[`aBox`,4],[`aCell`,4],[`aTint`,4],[`aSpin`,2]],1400,{uUnit:n,map:{value:f1}},`
      uniform vec2 uUnit; varying vec2 vUv; varying vec4 vTint; varying float vLight;
      void main() {
        float c = cos(aSpin.x), s = sin(aSpin.x), flat_ = step(1.5, aPlace.w);
        vec2 q = mat2(c, s, -s, c) * (position.xy * aBox.zw) + aBox.xy;
        vec4 p = projectionMatrix * viewMatrix * vec4(aPlace.xyz + vec3(q.x, 0.0, -q.y) * flat_, 1.0);
        p.xy += q * uUnit * p.w * (1.0 - flat_);
        if (aPlace.w == 1.0) p.z = -p.w * 0.99;
        vUv = aCell.xy + (position.xy + 0.5) * aCell.zw; vTint = aTint; vLight = aSpin.y;
        gl_Position = p;
      }`,`
      uniform sampler2D map; varying vec2 vUv; varying vec4 vTint; varying float vLight;
      void main() {
        vec4 t = texture2D(map, vUv);
        if (t.a < 0.004) discard;
        float a = t.a * vTint.a;
        gl_FragColor = vec4(sRGBTransferEOTF(vec4(t.rgb / t.a, 1.0)).rgb * vTint.rgb * a, a * (1.0 - vLight));
        #include <colorspace_fragment>
      }`);let r=new no,i=[],a=[];for(let e=0;e<=28;e++)i.push(e/28,-1,0,e/28,1,0),e<28&&a.push(e*2,e*2+1,e*2+2,e*2+2,e*2+1,e*2+3);r.setAttribute(`position`,new S(i,3)),r.setIndex(a),this.arcs=new d8(r,[[`aFrom`,3],[`aTo`,3],[`aShape`,4],[`aTint`,4],[`aDash`,2]],320,{uUnit:n},`
      uniform vec2 uUnit; varying vec2 vAt; varying vec4 vTint; varying vec2 vDash;
      vec3 curve(float u) { return mix(aFrom, aTo, u) + vec3(0.0, aShape.x * 4.0 * u * (1.0 - u), 0.0); }
      void main() {
        float u = mix(aShape.z, aShape.w, position.x);
        vec4 a = projectionMatrix * viewMatrix * vec4(curve(u), 1.0), b = projectionMatrix * viewMatrix * vec4(curve(u + 0.01), 1.0);
        vec2 d = (b.xy / b.w - a.xy / a.w) / uUnit;
        d = length(d) > 0.0001 ? normalize(d) : vec2(1.0, 0.0);
        a.xy += vec2(-d.y, d.x) * position.y * aShape.y * uUnit * a.w;
        a.z -= 0.02 * a.w;
        vAt = vec2(u, position.y); vTint = aTint; vDash = aDash;
        gl_Position = a;
      }`,`
      varying vec2 vAt; varying vec4 vTint; varying vec2 vDash;
      void main() {
        float r = abs(vAt.y), core = 1.0 - smoothstep(0.16, 0.34, r), halo = pow(max(0.0, 1.0 - r), 2.2) * 0.55;
        float cut = vDash.x > 0.0 ? smoothstep(0.0, 0.12, abs(fract(vAt.x * vDash.x - vDash.y) - 0.5) - 0.18) : 1.0;
        float a = max(core * cut, halo * mix(0.55, 1.0, cut)) * vTint.a;
        gl_FragColor = vec4(vTint.rgb * a * (1.0 + core * cut * 0.8), a * core * cut * 0.35);
        #include <colorspace_fragment>
      }`);let o=new li(.5/Math.cos(Math.PI/14),14);this.rings=new d8(o,[[`aSpot`,4],[`aTint`,4],[`aBand`,3]],480,{},`
      varying vec2 vAt; varying vec2 vPlace; varying vec4 vTint; varying vec3 vBand;
      void main() {
        vec4 p = vec4(aSpot.xyz + vec3(position.x, 0.0, -position.y) * 2.0 * aSpot.w, 1.0);
        vAt = position.xy * 2.0; vPlace = p.xz; vTint = aTint; vBand = aBand;
        gl_Position = projectionMatrix * viewMatrix * p;
      }`,`
      varying vec2 vAt; varying vec2 vPlace; varying vec4 vTint; varying vec3 vBand;
      void main() {
        float r = length(vAt); if (r > 1.0 || length(vPlace) > ${ma.toFixed(2)}) discard;
        float ring = vBand.x > 0.0 ? smoothstep(1.0 - vBand.x * 2.0, 1.0 - vBand.x, r) * (1.0 - smoothstep(1.0 - vBand.x, 1.0, r)) : 0.0;
        float a = clamp(ring + vBand.y * (1.0 - r * r), 0.0, 1.0) * vTint.a;
        gl_FragColor = vec4(vTint.rgb * a, a * (1.0 - vBand.z));
        #include <colorspace_fragment>
      }`),this.rings.mesh.renderOrder=5,this.arcs.mesh.renderOrder=6,this.icons.mesh.renderOrder=7,this.group.add(this.rings.mesh,this.arcs.mesh,this.icons.mesh),e.onResize((e,t)=>{this.unit.set(2/1080*(t/e),2/1080),this.redraw()})}has(e){return e0(e)}icon(e,t,n){let r=_1(e),[i,a,o]=m8(n.color??`#fff`),s=n.power??1;this.icons.push([t.x,t.y,t.z,n.flat?2:+!!n.top,n.x??0,n.y??0,n.wide??n.size*r.ratio,n.size,r.u,r.v,r.w,r.h,i*s,a*s,o*s,n.alpha??1,n.spin??0,n.light??0])}widths(e,t,n){return[...e].map(e=>/\s/.test(e)?t*.3:(_1(n+e).ratio*s0.line-s0.side*2)*t/s0.cap)}measure(e,t,n=!1){return this.widths(e,t,n?`~`:`=`).reduce((e,t)=>e+t,0)}text(e,t,n,r=.5){let i=n.size/s0.cap,a=s0.line*i,o=n.plain?`~`:`=`,s=this.widths(e,n.size,o),c=s.reduce((e,t)=>e+t,0),l=(n.x??0)-c*r,u=(n.y??0)+(s0.line/2-20-s0.cap/2)*i;return[...e].forEach((e,r)=>{/\s/.test(e)||this.icon(o+e,t,{...n,x:l+s[r]/2,y:u,size:a}),l+=s[r]}),c}plaque(e,t,n){let{x:r,y:i,w:a,size:o,alpha:s,color:c}=n,l=o*.46,u={y:i,size:o,alpha:s,color:c,top:!0};this.icon(e+`-mid`,t,{...u,x:r,wide:Math.max(0,a-l*2)+1.5}),this.icon(e+`-left`,t,{...u,x:r-a/2+l/2,wide:l}),this.icon(e+`-right`,t,{...u,x:r+a/2-l/2,wide:l})}arc(e,t,n){let[r,i,a]=m8(n.color??`#ffd27a`),o=n.power??1;this.arcs.push([e.x,e.y,e.z,t.x,t.y,t.z,n.height??0,n.width??9,n.tail??0,n.head??1,r*o,i*o,a*o,n.alpha??1,n.dash??0,n.shift??0])}link(e,t,n){let{width:r,head:i,color:a,alpha:o=1,flow:s,tip:c=!0}=n,l=e.distanceTo(t),u=.32+l*.17,d=Math.max(.5,1-.3/Math.max(.4,l)),f=n=>new K().lerpVectors(e,t,n).setY(e.y+(t.y-e.y)*n+u*4*n*(1-n));if(this.arc(e,t,{height:u,width:r,head:d*i,color:a,alpha:o,dash:s===void 0?0:Math.max(2,Math.round(l*2.4)),shift:s}),c&&i>.6){let e=f(d);this.icon(`arrow`,e,{size:r*1.9,spin:this.heading(f(d-.04),e),color:a,top:!0,alpha:o})}}ring(e,t,n){let[r,i,a]=m8(n.color??`#ffd27a`),o=n.power??1;this.rings.push([e.x,n.y??Math.max(.1,e.y+.04),e.z,t,r*o,i*o,a*o,n.alpha??1,n.band??.12,n.fill??0,n.light??1])}at(e){let{x:t,y:n}=this.stage.project(e),r=1080/this.stage.canvas.clientHeight;return{x:t*r,y:-n*r}}get wide(){let{clientWidth:e,clientHeight:t}=this.stage.canvas;return e/t*1080}heading(e,t){let n=this.stage.project(e),r=this.stage.project(t);return Math.atan2(n.y-r.y,r.x-n.x)}play(e,t,n=0,r){this.live.push({t:-n,life:e,draw:t,end:r})}after(e,t){this.play(0,()=>{},e,t)}get busy(){return this.live.length>0}stop(){this.live=[],this.redraw()}update(e){if(!this.live.length)return;for(let t of this.live)t.t+=e;let t=this.live.filter(e=>e.t>=e.life);if(t.length){this.live=this.live.filter(e=>e.t<e.life);for(let e of t)e.end?.()}}redraw(){this.icons.clear(),this.arcs.clear(),this.rings.clear();for(let e of this.still)e();for(let e of this.live)e.t>=0&&e.life&&e.draw(e.t/e.life,e.t);this.icons.done(),this.arcs.done(),this.rings.done(),this.stage.invalidate()}},g8=Math.PI*2,_8=3.1;function ex(e,t){let n=new K;e.traverse(e=>{if(!(e instanceof H))return;let r=e.geometry.clone(),i=r.attributes.position,a=r.attributes.normal;for(let e=0;e<i.count;e++)i.getZ(e)<-.15&&i.setZ(e,-.15+(i.getZ(e)+.15)*t);for(let e=0;e<i.count;e++)a.getY(e)>.8&&(n.set(ui.clamp(i.getX(e)*9,-1,1)*.85,1,.12).normalize(),a.setXYZ(e,n.x,n.y,n.z));r.userData={},e.geometry=r})}var tx=class{root=new s;angle=0;beam;glow=0;glowNow=0;light;metal=o4();arm=new s;cart=new s;l;go=null;sway=0;swing=0;bump=0;constructor(e,t,n){this.l=e;let r=t.make(t.has(`hand-`+n)?`hand-`+n:`hand-hour`,this.metal.material);this.metal.flash.set(1,.72,.3,.05),ex(r,n===`heavy`?.5:1),r.scale.set(2.35,2.4,e.outer-.02),this.arm.add(r);let i=new H(new I(.33,.36,.07,28),_4);i.castShadow=i.receiveShadow=!0;let a=t.make(`basket`);a.scale.setScalar(_8),a.position.y=.05,this.cart.position.set(0,.02,nn),this.cart.add(i,a),this.arm.add(this.cart),this.root.add(this.arm),this.root.position.y=.09,this.light=new ts({uniforms:{uAngle:{value:0},uHalf:{value:e.step/2},uTrail:{value:0},uPower:{value:0},uColor:{value:new W(`#ffc766`)},uEdge:{value:new U(e.inner,e.outer)}},transparent:!0,depthWrite:!1,blending:2,toneMapped:!1,vertexShader:`varying vec2 vAt; void main() { vAt = vec2(position.x, -position.z); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,fragmentShader:`
        varying vec2 vAt; uniform float uAngle, uHalf, uTrail, uPower; uniform vec3 uColor; uniform vec2 uEdge;
        void main() {
          float r = length(vAt), d = mod(atan(vAt.x, vAt.y) - uAngle + 9.42477796, 6.28318531) - 3.14159265;
          float side = (uHalf - abs(d)) * r, inside = smoothstep(0.0, 0.05, side);
          float rim = min(side, min(r - uEdge.x, uEdge.y - r));
          float line = inside * (1.0 - smoothstep(0.03, 0.16, rim));
          float far = -d * sign(uTrail) / max(abs(uTrail), 0.0001), back = step(0.001, abs(uTrail)) * step(0.0, far) * step(far, 1.0) * (1.0 - far);
          float a = (inside * (0.16 + 0.10 * smoothstep(uEdge.x, uEdge.y, r)) + line * 0.75 + back * 0.22) * uPower;
          if (a < 0.003) discard;
          gl_FragColor = vec4(uColor * a, 1.0);
          #include <colorspace_fragment>
        }`}),this.beam=new H(new gr(e.inner,e.outer,96,1).rotateX(-Math.PI/2),this.light),this.beam.position.y=.092,this.beam.renderOrder=4,this.beam.visible=!1,this.aim(0)}aim(e){this.angle=e,this.root.rotation.y=Math.PI-e,this.cart.rotation.y=e-Math.PI,this.light.uniforms.uAngle.value=e}rest(e=0){this.go=null,this.sway=this.swing=this.bump=this.glow=this.glowNow=0,this.light.uniforms.uTrail.value=0,this.aim(e),this.pose()}mark(e){return e<0?0:e>=this.l.sectors?g8:ar(this.l,e)}move(e){let t=this.mark(e.to),n=this.mark(e.from);(e.how===`rim`||e.how===`over`)&&Math.abs(t-n)>Math.PI&&(n+=t>n?g8:-g8);let r=((this.angle-n+Math.PI)%g8+g8)%g8-Math.PI;Math.abs(r)<1&&(n+=r),this.go={from:n,to:t,t:0,time:Math.max(.05,e.duration*(e.how===`step`?1.15:1)),how:e.how}}sweep(e){this.go={from:0,to:g8,t:0,time:e,how:`rim`},this.glow=.7}catch(){this.bump=1}basket(e=new K,t=.55){let n=ea(nn,this.angle);return e.set(n.x,t+this.arm.position.y,n.z)}draw(e){if(this.glowNow<.05)return;let t=this.angle,n=ea(this.l.outer-.12,t),r=new K(n.x,.2+this.arm.position.y,n.z),i=Math.min(1,this.glowNow);e.icon(`glow`,r,{size:150,color:`#ffc766`,light:1,alpha:.55*i}),e.icon(`spark`,r,{size:46,color:`#fff0c0`,light:1,alpha:.8*i,spin:t})}update(e){this.glowNow+=(this.glow-this.glowNow)*(1-Math.exp(-e*9));let t=this.go,n=0;if(t){t.t+=e;let r=Math.min(1,t.t/t.time),i=this.angle,a=t.to-t.from;q.calm?this.aim(t.from+a*pg.inOut(r)):t.how===`stay`?this.aim(t.from+a-Math.sin(r*Math.PI)*Math.cos(r*5)*this.l.step*.42):t.how===`back`?this.aim(t.from+a*rx(r)):this.aim(t.from+a*(t.how===`step`||t.how===`pass`?nx(r):pg.inOut(r))),this.arm.position.y=t.how===`jump`&&!q.calm?Math.sin(r*Math.PI)*.9:0,this.arm.rotation.x=t.how===`jump`&&!q.calm?-Math.sin(r*Math.PI)*.1:0,n=ui.clamp((this.angle-i)/Math.max(e,.001)*-.05,-.45,.45),this.light.uniforms.uTrail.value=(1-r)*Math.sign(a)*Math.min(Math.abs(a),Math.abs(this.angle-t.from)+.001),r>=1&&(this.go=null,this.light.uniforms.uTrail.value=0)}for(let t=e;t>0;t-=.02){let e=Math.min(t,.02);this.swing+=((n-this.sway)*170-this.swing*10)*e,this.sway+=this.swing*e}this.bump=this.bump<.01?0:this.bump*Math.exp(-e*11),this.pose();let r=!t&&Math.abs(this.sway)<.002&&Math.abs(this.swing)<.02&&!this.bump&&Math.abs(this.glow-this.glowNow)<.004;return r&&(this.sway=this.swing=0,this.glowNow=this.glow),!r}pose(){let e=this.cart.children[1],t=+!q.calm;e.rotation.z=ui.clamp(this.sway,-.5,.5)*t,e.scale.set(_8*(1+this.bump*.12*t),_8*(1-this.bump*.16*t),_8*(1+this.bump*.12*t)),this.light.uniforms.uPower.value=this.glowNow,this.beam.visible=this.glowNow>.01,this.metal.flash.w=.05+this.glowNow*.2}tint(e){this.light.uniforms.uColor.value.set(e)}},nx=e=>1-Math.exp(-6*e)*Math.cos(e*7.5)*(1-e),rx=e=>e<.28?-.18*Math.sin(e/.28*Math.PI):pg.back((e-.28)/.72),ix=Math.PI*2,ax=e=>((e+Math.PI)%ix+ix)%ix-Math.PI,ox=60,sx=90,cx=class{hand=null;ray=new y;ground=new P(new K(0,1,0),-.06);point=new K;stage;game;town;wheel={sum:0,at:0};on;constructor(e,t,n,r){this.stage=e,this.game=t,this.town=n,this.on=r;let i=e.canvas;i.addEventListener(`pointermove`,this.move),i.addEventListener(`pointerdown`,this.down),i.addEventListener(`pointerup`,this.up),i.addEventListener(`pointercancel`,this.up),i.addEventListener(`pointerleave`,()=>{this.hand||(t.hoverCell(null),r.tell(null,null))}),i.addEventListener(`wheel`,this.roll,{passive:!1}),i.addEventListener(`contextmenu`,e=>{e.preventDefault(),this.hand=null,t.drop()})}aim(e){let t=this.stage.canvas.getBoundingClientRect();this.ray.setFromCamera(new U((e.clientX-t.left)/t.width*2-1,1-(e.clientY-t.top)/t.height*2),this.stage.camera)}house(e,t=()=>!0,n=1.1){let{origin:r,direction:i}=this.ray.ray,a=1/0,o=null;for(let s of e.houses.values()){if(!t(s))continue;let c=e.point(s,.06,this.point),l=s.height*s.size,u=.36*s.size;for(let e of[.35,n-.35]){let t=l*e,n=(c.x-r.x)*i.x+(c.y+t-r.y)*i.y+(c.z-r.z)*i.z,d=r.x+i.x*n-c.x,f=r.y+i.y*n-c.y-t,p=r.z+i.z*n-c.z;d*d+p*p<u*u&&Math.abs(f)<l*.35&&n<a&&(a=n,o={ring:s.ring,sector:s.sector})}}return o}spot(e){let t=this.town()?.city;if(!t)return null;this.aim(e);let{tool:n,allowed:r}=this.game.view,i=e=>r.some(t=>t.ring===e.ring&&t.sector===e.sector),a=n?.type,o=a===`build`||a===`blueprint`,s=(a===`demolish`||a===`master`)&&this.house(t,i)||(o?this.house(t,i,.95):a===`sign`?null:this.house(t)),c=this.ray.ray.intersectPlane(this.ground,this.point),l=c&&gt(t.l,c.x,c.z),u=l&&{ring:l.ring,sector:cr(t.l,l.angle,t.rings[l.ring].offset)};if(a===`sign`&&!u){let n=this.rim(e);n!==null&&(u={ring:t.l.rings-1,sector:n})}return o&&c&&u&&i(u)&&c.distanceTo(t.point(u,c.y))<t.l.depth*.28?u:s??u}rim(e){let t=this.angle(e),n=Math.hypot(this.point.x,this.point.z),r=this.town()?.city;return t===null||!r||n<r.l.outer||n>5.75?null:cr(r.l,t)}angle(e){this.aim(e);let t=this.ray.ray.intersectPlane(this.ground,this.point);return t?Math.atan2(t.x,-t.z):null}grip(e,t){return!!t||this.rim(e)!==null}roll=e=>{let{game:t}=this;if(!t.view.run?.arch||e.ctrlKey)return;e.preventDefault();let n=e.deltaMode===1?24:1,r=Math.abs(e.deltaY)>Math.abs(e.deltaX)?e.deltaY:e.deltaX,i=this.wheel;i.sum=Math.sign(i.sum)===Math.sign(r)?i.sum+r*n:r*n,Math.abs(i.sum)<ox||e.timeStamp-i.at<sx||(i.sum=0,i.at=e.timeStamp,t.nudge(r>0?1:-1),this.on.wake())};move=e=>{let{game:t}=this,n=this.town()?.dish,r=this.hand,{canvas:i}=this.stage;if(r&&n){let a=this.angle(e);if(a===null||(r.raw+=ax(a-r.last),r.last=a,!r.moved&&(Math.abs(r.raw)<.05||Math.hypot(e.clientX-r.x,e.clientY-r.y)<7)))return;if(!r.moved){if(!t.view.turns){t.nudge(1),this.hand=null,i.style.cursor=``;return}r.moved=!0,r.raw=0,this.on.tell(null,null)}t.dragCity(n.drag(r.raw)),i.style.cursor=`grabbing`,this.on.wake(),this.stage.invalidate();return}let a=this.spot(e),o=t.view,s=!o.tool&&!o.playing;t.hoverCell(a);let c=s&&this.on.tell({x:e.clientX,y:e.clientY},a?null:this.rim(e));i.style.cursor=o.tool&&a&&o.allowed.some(e=>e.ring===a.ring&&e.sector===a.sector)?`pointer`:c?`help`:o.turns&&this.grip(e,a)?`grab`:`default`};down=e=>{if(e.button!==0)return;let t=this.spot(e),n=this.angle(e),r=this.game.view;n===null||r.playing||(r.run?.phase===`build`?this.grip(e,t)&&(this.hand={last:n,raw:0,moved:!1,x:e.clientX,y:e.clientY},this.stage.canvas.setPointerCapture(e.pointerId)):t&&this.game.clickCell(t))};up=e=>{let t=this.hand,n=this.town()?.dish,{game:r}=this;if(!t||!n)return;if(this.hand=null,this.stage.canvas.style.cursor=``,t.moved){r.releaseCity(),n.held=!1,this.on.wake();return}if(e.type===`pointercancel`)return;let i=this.spot(e);r.view.tool&&i&&r.clickCell(i)}},lx=new a(-1,1,1,-1,0,1),ux=new class extends no{constructor(){super(),this.setAttribute(`position`,new S([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute(`uv`,new S([0,2,0,0,2,0],2))}},dx=class{constructor(e){this._mesh=new H(ux,e)}dispose(){this._mesh.geometry.dispose()}render(e){e.render(this._mesh,lx)}get material(){return this._mesh.material}set material(e){this._mesh.material=e}},fx=`varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`,px=(e,t)=>new dx(new ts({uniforms:e,vertexShader:fx,fragmentShader:t,depthTest:!1,depthWrite:!1})),mx=class{strength=.85;threshold=1;edge=.42;steps=Array.from({length:5},()=>new ta(1,1,{format:ur,type:ha,depthBuffer:!1}));first={map:{value:null},uPixel:{value:new U},uFrom:{value:1}};other={map:{value:null},uPixel:{value:new U}};last={map:{value:null},uGlow:{value:null},uPixel:{value:new U},uPower:{value:1},uEdge:{value:0}};start=px(this.first,`
    uniform sampler2D map; uniform vec2 uPixel; uniform float uFrom; varying vec2 vUv;
    vec3 bright(vec2 o) { vec3 c = min(texture2D(map, vUv + o * uPixel).rgb, vec3(5.0)); float l = max(c.r, max(c.g, c.b)), s = clamp(l - uFrom + 0.25, 0.0, 0.5); return c * max(s * s, l - uFrom) / max(l, 0.0001); }
    void main() { gl_FragColor = vec4((bright(vec2(0.0)) * 4.0 + bright(vec2(1.0)) + bright(vec2(-1.0)) + bright(vec2(1.0, -1.0)) + bright(vec2(-1.0, 1.0))) / 8.0, 1.0); }`);down=px(this.other,`
    uniform sampler2D map; uniform vec2 uPixel; varying vec2 vUv;
    void main() { gl_FragColor = (texture2D(map, vUv) * 4.0 + texture2D(map, vUv + uPixel) + texture2D(map, vUv - uPixel) + texture2D(map, vUv + vec2(uPixel.x, -uPixel.y)) + texture2D(map, vUv - vec2(uPixel.x, -uPixel.y))) / 8.0; }`);up=px(this.other,`
    uniform sampler2D map; uniform vec2 uPixel; varying vec2 vUv;
    void main() {
      vec2 p = uPixel;
      gl_FragColor = (texture2D(map, vUv + vec2(-p.x * 2.0, 0.0)) + texture2D(map, vUv + vec2(p.x * 2.0, 0.0)) + texture2D(map, vUv + vec2(0.0, p.y * 2.0)) + texture2D(map, vUv - vec2(0.0, p.y * 2.0))
        + 2.0 * (texture2D(map, vUv + p) + texture2D(map, vUv - p) + texture2D(map, vUv + vec2(p.x, -p.y)) + texture2D(map, vUv + vec2(-p.x, p.y)))) / 12.0;
    }`);mix=px(this.last,`
    uniform sampler2D map, uGlow; uniform vec2 uPixel; uniform float uPower, uEdge; varying vec2 vUv;
    float grain(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }
    void main() {
      vec3 c = texture2D(map, vUv).rgb + texture2D(uGlow, vUv).rgb * uPower;
      // Тени уходят в синеву, свет в золото: так город и бархат становятся одной картиной.
      c *= mix(vec3(0.82, 0.93, 1.22), vec3(1.05, 1.0, 0.93), smoothstep(0.015, 0.42, dot(c, vec3(0.3, 0.59, 0.11))));
      vec2 q = (vUv - vec2(0.5, 0.52)) * vec2(1.0, 0.92);
      c *= 1.0 - uEdge * smoothstep(0.32, 0.78, length(q) * 1.18);
      c += (grain(gl_FragCoord.xy) - 0.5) * 0.0035 * (0.25 + sqrt(max(c, vec3(0.0))));
      gl_FragColor = vec4(max(c, vec3(0.0)), 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`);late=!0;setSize(e,t){this.late=!0,this.steps.forEach((n,r)=>n.setSize(Math.max(2,Math.round(e/2**(r+1))),Math.max(2,Math.round(t/2**(r+1)))))}render(e,t,n=!1){let{steps:r,first:i,other:a,last:o}=this,s=(t,n)=>{e.setRenderTarget(n),t.render(e)},{autoClear:c}=e,l=this.up.material;if(e.autoClear=!1,this.late=n&&!this.late,!this.late){i.map.value=t.texture,i.uPixel.value.set(1/t.width,1/t.height),i.uFrom.value=this.threshold,s(this.start,r[0]);for(let e=1;e<r.length;e++){let t=r[e-1];a.map.value=t.texture,a.uPixel.value.set(1/t.width,1/t.height),s(this.down,r[e])}l.blending=2,l.transparent=!0;for(let e=r.length-1;e>0;e--){let t=r[e];a.map.value=t.texture,a.uPixel.value.set(.5/t.width,.5/t.height),s(this.up,r[e-1])}}o.map.value=t.texture,o.uGlow.value=r[0].texture,o.uPower.value=this.strength/r.length,o.uEdge.value=this.edge,s(this.mix,null),e.autoClear=c}},hx=Array.from({length:5},(e,t)=>{let n=Math.sqrt((t+.5)/5),r=t*2.399963229728653;return`( turn * vec2( ${(Math.cos(r)*n).toFixed(8)}, ${(Math.sin(r)*n).toFixed(8)} ) )`});J.shadowmap_pars_fragment=J.shadowmap_pars_fragment.replace(/(float phi = interleavedGradientNoise\( gl_FragCoord\.xy \) \* PI2;)((?:(?!\* 0\.2;)[^])*?vogelDiskSample\( 4, 5, phi \))/,(e,t,n)=>`${t} mat2 turn = mat2( cos( phi ), sin( phi ), - sin( phi ), cos( phi ) );${n.replace(/vogelDiskSample\( (\d), 5, phi \)/g,(e,t)=>hx[Number(t)])}`);function gx(){let e=new ge,t=(t,n,r,i)=>{let a=new H(t,new so({color:new W(n).multiplyScalar(r),side:2}));a.position.set(...i),a.lookAt(0,0,0),e.add(a)};e.add(new H(new w(20,24,16),new so({color:`#1b2352`,side:1}))),e.add(new H(new li(19,32).rotateX(-Math.PI/2).translate(0,-4,0),new so({color:`#0c1030`}))),t(new pe(9,6),`#ffe0b0`,3.6,[-8,11,5]),t(new pe(1.2,12),`#a9c4ff`,3.4,[13,6,2]),t(new pe(14,1),`#ffd9a0`,3,[2,7,-13]),t(new pe(5,5),`#ffcf90`,1.8,[3,14,1]),t(new pe(18,8),`#ffe2b8`,1.15,[0,12,-11]);for(let e=0;e<9;e++){let n=e*.7+.3;t(new pe(.7,.7),e%3?`#ffc070`:`#9db8ff`,9,[Math.sin(n)*14,1.5+e%4,Math.cos(n)*14])}return e}function _x(e){let t=new sc(e.renderer);e.scene.environment=t.fromScene(gx(),.02).texture,t.dispose();let{sun:n}=e,r=new ni(`#8fa8ff`,1),i=new D(`#b4c4ff`,`#3a3348`,1);n.color.set(`#fff0d6`),n.position.set(-7.5,12,7.5);let a=n.shadow.camera;a.left=a.bottom=-8.2,a.right=a.top=8.2,a.near=4,a.far=30,a.updateProjectionMatrix(),n.shadow.radius=3,n.shadow.normalBias=.02,r.position.set(9,6,-9),e.scene.add(r,i);let o=new mx;e.finishWith(o),e.renderer.shadowMap.autoUpdate=!1;let s=-1,c=1;return{bloom:o,set(t,a=0){Math.abs(t-s)<.001&&Math.abs(1-a-c)<.001||(s=t,c=1-a,n.intensity=(2.55-1.3*t)*(1-a*.22),r.intensity=1.5-.3*t,i.intensity=.95-.4*t,e.scene.environmentIntensity=.55-.15*t,o.strength=.6+.15*t)},shadows(){e.renderer.shadowMap.needsUpdate=!0}}}var e5=`#ffc766`,t5=`#8fd3ff`,n5=`#b7f06a`,r5=new K(0,1,0),i5=new Set([`bakery`,`house`,`tavern`,`apprentice`,`foundry`,`oven`,`burrow`,`gallery`]),a5=22,o5=.34,s5=.8,c5=class{c;lastWave=-1;now=0;kick;labels;constructor(e,t,n){this.c=e,this.labels=t,this.kick=n}tick(e){this.now+=e}beat=.3;hero=null;room(e){let{hero:t}=this;return!t||t.span<o5?0:e?.uid===t.uid&&this.now-t.since<t.span*.6?t.span:this.beat*2}hung=new Map;hang(e,t,n){let r=(this.hung.get(e)??[]).filter(e=>e.to>this.now),i=new Set(r.filter(e=>e.from<this.now+n-.02&&e.to>this.now+t+.02).map(e=>e.row)),a=0;for(;i.has(a);)a++;return this.hung.set(e,[...r,{from:this.now+t,to:this.now+n,row:a}]),a}rows=new Map;count(e){e&&this.rows.set(e.uid,this.hang(e.uid,0,s5))}lift(e){return(this.rows.get(e)??0)*48}say(e,t,n,r){let{fx:i,city:a}=this.c,o=r-n,s=n_(a5),c=this.hang(e.uid,n,r)*s;i.play(o,(n,r)=>{let l=a.point(e,.06+e.height*e.size),u=q.calm?1:pg.back(Math.min(1,r/.15));a_(i,l,t,{y:Math.min(6+s/2+c,-fr.low-s/2-i.at(l).y),size:a5*u,alpha:Math.min(1,r*14,(o-r)*9)})},n)}crown=e=>()=>this.c.city.point(e,.32+e.height*e.size);put(e,t,n,r){this.say(e,[{text:`+`+n,icon:t}],0,r*.66),this.fly(t,n,this.crown(e),this.toBasket,{delay:r*.36,life:r*.36,gap:r*.035,land:e=>this.c.load.land(t,e)})}take(e,t,n,r){this.say(e,t_(t),n*.06,n*r);for(let[r,i]of e_(t))this.fly(r,i,this.toBasket,this.toHouse(e),{life:n*.28,gap:n*.03})}convert(e,t,n,r){let{city:i,fx:a,load:o}=this.c;i.jump(e,.12,.2),this.take(e,t,r,.4),a.after(r*.4,()=>{i.jump(e,.42,.34),i.light(e,.9,1.2),i.stir(e),this.puff(e),this.halo(e,a6(e.id))}),this.say(e,[...t_(t).slice(0,2),gg,...t_(n).slice(0,2)],r*.42,r*.99);for(let[t,i]of e_(n))this.fly(t,i,this.crown(e),this.toBasket,{delay:r*.66,life:r*.25,gap:r*.025,land:e=>o.land(t,e)})}house(e){return e&&`building`in e?this.c.city.houses.get(e.building):void 0}medal(e){let t=ea(nn,ua(this.c.l,e));return new K(t.x,.2,t.z)}rim(e){let t=ea(nn,ar(this.c.l,e));return new K(t.x,.2,t.z)}top(){return new K(0,this.c.tower.height*.8,0)}from(e){let t=this.house(e);return t?this.c.city.over(t,.75):`sign`in e?this.medal(e.sign):`bonus`in e?this.medal(e.bonus):this.top()}burst(e,t,n,r=46,i=22,a=.5){let{fx:o}=this.c;q.calm||o.play(a,a=>{for(let s=0;s<n;s++){let c=s*2.399+n,l=(.45+s*7%10/18)*r*pg.out(a);o.icon(`spark`,e,{x:Math.cos(c)*l,y:Math.sin(c)*l+a*14,size:i*(1-a)*(.7+s*3%5/8),spin:c+a*2,color:t,power:1.15,light:1,alpha:1-a,top:!0})}})}halo(e,t,n=1){let{fx:r,city:i}=this.c,a=i.point(e),o=.55*(i.at(e)?.size??1);r.play(.46,s=>r.ring(i.point(e,.06,a),o*(.7+pg.out(s)*.95),{color:t,power:1.15,alpha:(1-s)*n,band:.16-s*.1,fill:(1-s)*.35}))}fly(e,t,n,r,i={}){let{fx:a}=this.c,o=Math.min(6,t>3&&!i.gap?2+Math.ceil(t/3):t),s=i.life??.46,c=i.gap?50:41,l=new K,u=t;if(q.calm)a.play(s,t=>{i.gap||a.icon(e,n(),{y:26,size:40,alpha:Math.min(1,(1-t)*2.5),top:!0})},i.delay,()=>i.land?.(t));else for(let d=0;d<o;d++){let f=d===o-1?u:Math.max(1,Math.floor(t/o)),p=d*5%7/7-.43,m=.85+d*3%5*.13;u-=f,a.play(s,t=>{let i=n(),o=r(),s=pg.inOut(t)*.55+t*.45,u=m+i.distanceTo(o)*.16;i.x+=p*.5*(1-s),o.x+=p*.16,l.lerpVectors(i,o,s).addScaledVector(r5,u*4*s*(1-s)),a.arc(i,o,{height:u,width:10,tail:Math.max(0,s-.3),head:s,color:r0[e],alpha:.4*Math.min(1,(1-t)*5)}),a.icon(`glow`,l,{size:62,color:r0[e],light:1,alpha:.26,top:!0}),a.icon(e,l,{size:c*(t<.18?.5+t*2.8:1-Math.max(0,t-.8)*1.1),spin:p*(1-t)*1.6,top:!0})},(i.delay??0)+d*(i.gap??.035),()=>i.land?.(f))}}toBasket=()=>this.c.hand.basket();toHouse=e=>()=>this.c.city.over(e,.55);ringOut(e,t,n=t5){let{fx:r,city:i}=this.c,a=.75;if(q.calm)for(let e of i.houses.values())i.light(e,0,.5*t);else if(this.now-this.lastWave<.13&&t<1.2)r.play(.4,t=>r.ring(e,.4+pg.out(t)*1.4,{color:n,power:1.3,alpha:(1-t)*.8,band:.1,y:.13}));else{this.lastWave=this.now,r.play(a,i=>{let a=.3+pg.out(i)*11;r.ring(e,a,{color:n,alpha:(1-i)**1.4*.42*Math.min(1.4,t),band:.34/(a+.5),y:.13}),i>.08&&r.ring(e,a*.82,{color:n,alpha:(1-i)**2*.16,band:.2/(a+.5),y:.13})});for(let n of i.houses.values()){let o=i.point(n).distanceTo(e),s=1-Math.cbrt(Math.max(0,1-Math.min(1,o/11)));r.after(s*a,()=>i.light(n,.12,.8*t))}}}open(){let{city:e,hand:t,fx:n}=this.c,r=.8;if(!q.calm){t.sweep(r);for(let t of e.houses.values())e.grow(t,0,1,.34,void 0,r*t.sector/this.c.l.sectors+t.ring*.05);n.after(r,()=>{t.glow=0})}}event(e){let{city:t,hand:n,load:r,fx:i,l:a}=this.c,o=q.calm;switch(e.type){case`start`:this.hero=null,this.hung.clear(),this.rows.clear(),r.set(e.basket),r.open=!0,n.tint(e5),this.lamps(e.chime),this.c.arch.take(),i.play(.6,e=>i.ring(new K,a.inner*(.8+pg.out(e)*.5),{power:1.4,alpha:(1-e)*.8,band:.1}));break;case`hand`:if(n.move(e),n.glow=e.to<0||e.to>=a.sectors?0:e.how===`pass`?.18:e.how===`step`?.8:1.25,n.tint(e.how===`step`||e.how===`pass`?e5:e.how===`rim`||e.how===`over`?`#ffe9a8`:`#5fe6da`),e.how===`stay`||e.how===`back`||e.how===`jump`){let r=this.house(e.source);r&&(t.light(r,.9,1),i.play(.36,e=>i.arc(t.over(r,.8),n.basket(),{height:1,width:15,head:Math.min(1,e*4),tail:Math.max(0,e*1.6-.6),color:`#7ff0e4`,power:1.5,alpha:1-e*e}))),e.how===`jump`&&i.play(.4,t=>i.ring(this.rim(e.to>=a.sectors||e.to<0?0:e.to),.3+pg.out(t)*1.2,{color:`#7ff0e4`,power:1.4,alpha:1-t,band:.14,y:.13}),e.duration*.9)}break;case`activate`:{let n=t.houses.get(e.uid);if(!n)break;let r=e.by===`launch`,a=a6(n.id),s=this.house(e.source);if(this.hero=e.told?{uid:n.uid,since:this.now,span:e.span}:null,e.told&&(this.beat=e.span/m.slow[r?`launch`:`touch`]),t.color(n),t.light(n,r?.5:.65,1),t.stir(n),t.jump(n,r?.24:.42,r?.27:.34),this.halo(e.at,a,r?.8:1),this.puff(n),r&&e.source){let r=this.from(e.source),a=r.distanceTo(t.point(e.at)),c=s===n;i.play(.34,e=>{let s=t.over(n,.85),l=c?1.1:.55+a*.16;i.arc(r,c?s.clone().add(new K(.35,0,0)):s,{height:l,width:15*(1-e*.5),tail:o?0:Math.max(0,e*1.7-.7),head:o?1:Math.min(1,e*5),color:`#ffdf8a`,power:1.25,alpha:1-e**3})}),this.burst(t.over(n,.9),`#ffe49a`,6,34,18,.36)}break}case`blocked`:{let n=t.houses.get(e.uid);if(!n||e.why===`hidden`)break;t.jump(n,.06,.12),i.play(.4,r=>i.ring(t.point(e.at),.5*n.size,{color:`#8c93b8`,alpha:(1-r)*.6,band:.1}));break}case`react`:{let n=this.house(e.source);if(n)t.color(n,`#ffe3a0`),t.light(n,.55,.8),i.play(.4,e=>i.ring(t.point(n),.5*n.size*(1+e*.25),{color:`#ffe3a0`,alpha:(1-e)*.75,band:.1}));else if(`sign`in e.source||`bonus`in e.source){let t=this.medal(`sign`in e.source?e.source.sign:e.source.bonus);i.play(.45,e=>{i.ring(t,.34+pg.out(e)*.4,{color:`#ffe3a0`,power:1.5,alpha:1-e,band:.14,fill:(1-e)*.6,y:.13}),i.icon(`glow`,t,{size:120,light:1,color:e5,alpha:(1-e)*.7})})}break}case`put`:{let n=this.house(e.source),i=this.from(e.source),a=this.room(n);r.change(e.basket,{[e.good]:e.amount}),n&&a?this.put(n,e.good,e.amount,a):this.fly(e.good,e.amount,n?()=>t.over(n,.75):()=>i.clone(),this.toBasket,{land:t=>r.land(e.good,t)});break}case`convert`:{let t=this.house(e.source),n=t?this.toHouse(t):()=>this.top(),i=this.room(t);if(r.change(e.basket,e.into),t&&i){this.convert(t,e.from,e.into,i);break}for(let[t,r]of e_(e.from))this.fly(t,r,this.toBasket,n,{life:.24});for(let[t,i]of e_(e.into))this.fly(t,i,n,this.toBasket,{delay:.22,life:.36,land:e=>r.land(t,e)});break}case`sell`:{let n=this.house(e.source),a=n?this.toHouse(n):()=>this.top(),o=this.room(n);if(r.change(e.basket),n&&o){t.jump(n,.12,.2),this.take(n,e.goods,o,m.slow.sold-.02),this.labels.short(n.uid)&&i.after(o*.3,()=>r.remind());break}for(let[t,n]of e_(e.goods))this.fly(t,n,this.toBasket,a,{life:.36});i.after(.3,()=>{this.burst(a(),`#ffc83d`,14,70,30,.6),n&&(t.color(n,`#ffc83d`),t.light(n,1,1.2),this.halo(n,`#ffc83d`))});break}case`take`:{r.change(e.basket);let t=this.house(e.source),n=this.room(t);if(e.why===`lose`)this.spill(e.goods);else if(t&&n)this.take(t,e.goods,n,.6);else for(let[n,r]of e_(e.goods))this.fly(n,r,this.toBasket,t?this.toHouse(t):()=>this.top(),{life:.36});break}case`coins`:{let n=this.house(e.source);this.count(n);let r=this.room(n);n&&r&&this.labels.receipts&&e.chime>=1.5&&this.hero?.uid===n.uid&&this.say(n,[{icon:`coin`,text:ht(e.base)},{icon:`chime`,text:`×`+e.chime.toLocaleString(`ru-RU`)}],0,r*.62),n&&r&&o6(n.id)===`shop`&&(t.jump(n,.36,.32),t.color(n,`#ffc83d`),t.light(n,1,1.2),this.halo(n,`#ffc83d`)),n&&this.burst(t.over(n,1),`#ffc83d`,Math.min(12,4+Math.round(Math.log2(e.amount+1))),40,20);break}case`chime`:{let n=e.after-e.before,r=this.house(e.source);this.count(r);let i=r?t.point(r,.12):`sign`in e.source?this.medal(e.source.sign):`bonus`in e.source?this.medal(e.source.bonus):new K(0,.12,0);this.lamps(e.after),this.ringOut(i,(r&&o6(r.id)===`bell`?1:.7)*Math.min(1.5,.6+n*.5));break}case`coils`:this.count(this.house(e.source));break;case`grow`:{let n=t.houses.get(e.uid);if(!n)break;n.growth=e.growth,this.count(n),t.color(n,n5),t.light(n,.7,0),o||t.jump(n,.12,.2),this.burst(t.over(n,.6),n5,5,40,20);break}case`price`:{let t=this.top();i.play(.8,n=>{i.icon(`glow`,t,{y:40+n*26,size:120,color:e5,light:1,alpha:.7*(1-n),top:!0}),i.icon(e.good,t,{y:40+n*26,size:52,alpha:Math.min(1,(1-n)*3),top:!0})});break}case`hidden`:{let n=t.houses.get(e.uid);if(!n)break;n.hidden=e.hidden,this.smoke(e.at),t.veil(n),t.grow(n,.7);break}case`built`:{let n=t.put(e.building,e.at);t.grow(n,0),t.color(n,`#ffe3a0`),t.light(n,.7,1),this.halo(e.at,`#ffe3a0`),this.smoke(e.at);break}case`leveled`:{let n=t.houses.get(e.uid);if(!n)break;let r=()=>{n.level=e.level,t.place(n,e.at),t.grow(n,.6),t.color(n,e5),t.light(n,1,1.4),this.halo(e.at,e5),this.burst(t.over(n,.8),`#ffe49a`,12,64,28,.6)};`bonus`in e.source&&!o?(this.c.arch.grant(e.source.bonus),i.after(m_,r)):r();break}case`demolished`:{let n=t.houses.get(e.uid);if(!n)break;this.smoke(e.at),t.grow(n,1,0,.2,()=>t.remove(e.uid));break}case`rotated`:t.shift(e.ring,e.by);break;case`signPlaced`:this.c.signs.place(e.sector,e.sign),e.sign&&this.burst(this.medal(e.sector),`#ffe49a`,10,60,26,.6);break;case`won`:for(let e=0;e<14;e++)i.after(e*.17,()=>{let t=e*2.4,n=ea(1.2+e%4*1.2,t);this.burst(new K(n.x,1.6+e%3*.7,n.z),[`#ffd45c`,`#8fd3ff`,`#ff8aa0`,`#b7f06a`][e%4],16,120,34,.9)});t.lamps=3.6;break;case`lost`:t.lamps=.12;break;case`twelve`:this.strike(.5);break;case`noon`:this.strike(1),this.spill(e.wasted),r.drop(e.wasted),n.glow=0,this.lamps(1);break;case`paid`:this.c.arch.dim(),this.strike(1),this.burst(this.top(),`#ffc83d`,18,130,34,.9)}}smokes(e){return i5.has(e.id)&&!e.hidden}puff(e){let{fx:t,city:n}=this.c,r=this.smokes(e)?n.vent(e):null;if(r&&!q.calm)for(let i=0;i<3;i++)t.play(1.5,a=>{let o=n.over(e,0),s=Math.min(1,a*5);o.x+=r.x*e.size,o.y+=(r.y+pg.out(a)*.75)*e.size,o.z+=r.z*e.size,t.icon(`puff`,o,{x:a*a*26+Math.sin(a*5+i*2)*4,size:15+a*34,spin:i+a,color:`#d9d6e2`,alpha:s*(1-a)*.5})},i*.26)}lamps(e){this.c.city.lamps=2+.5*Math.log2(Math.max(1,e))}smoke(e){let{fx:t,city:n}=this.c,r=n.at(e)?.size??1;q.calm||t.play(.5,i=>{let a=n.point(e,.2);for(let e=0;e<7;e++){let n=e*.9,o=(22+pg.out(i)*34)*r;t.icon(`puff`,a,{x:Math.cos(n)*o,y:Math.sin(n)*o*.55+i*10,size:(30+i*30)*r,spin:n,color:`#e8dcc0`,alpha:(1-i)*.6})}})}spill(e){let{fx:t,hand:n}=this.c,r=n.basket();q.calm||e_(e).flatMap(([e,t])=>Array(Math.min(4,t)).fill(e)).slice(0,12).forEach((e,n)=>{let i=n*5%9-4;t.play(.7,n=>t.icon(e,r,{x:i*13*n*1.6,y:60*n-150*n*n,size:34,spin:i*n,color:`#b9b4c4`,alpha:Math.min(1,(1-n)*2.2),top:!0}),n*.03)})}strike(e){let{fx:t,tower:{node:n,size:r}}=this.c;this.ringOut(new K(0,.12,0),.6+e,e5),this.kick(.35*e),q.calm||t.play(.45,t=>{n.scale.y=r*(1+Math.sin(t*Math.PI*3)*(1-t)*.07*e)},0,()=>{n.scale.y=r})}},l5=[{metal:`gold`,glow:`#ffcf5a`,high:66,digits:34,delay:.24},{metal:`silver`,glow:`#dfe9f6`,high:50,digits:25,delay:.12},{metal:`bronze`,glow:`#f2a56c`,high:50,digits:25,delay:0}],u5=.3,d5=60,f5=class{sums=new Map;best=[];seats=[];age=0;left=0;shown=!1;hear(e){e.type===`start`?(this.sums.clear(),this.drop()):e.type===`coins`&&`building`in e.source?(this.sums.set(e.source.building,(this.sums.get(e.source.building)??0)+e.amount),this.shown&&this.rank()):e.type===`hand`&&e.how===`over`?this.clear():e.type!==`twelve`&&e.type!==`noon`||this.shown||(this.rank(),this.shown=this.best.length>0,this.age=0)}rank(){let e=[...this.sums].sort((e,t)=>t[1]-e[1]).slice(0,3);this.best=e.length>1?e.map(([e,t])=>({uid:e,coins:ht(t)})):[],this.seats=[]}holds(e){return this.shown&&this.best.some(t=>t.uid===e)}clear(){this.shown=!1,this.best=[],this.seats=[],this.left=0}reseat(){this.seats=[]}drop(){this.shown&&(this.shown=!1,this.left=.2)}update(e){return this.age+=e,this.left>0?(this.left=Math.max(0,this.left-e),this.left||(this.best=[]),!0):this.shown&&this.age<1.6}seat(e,t){let{wide:n}=e,r=this.best.map(({uid:r,coins:i},a)=>{let o=t.houses.get(r);if(!o)return null;let{high:s,digits:c}=l5[a],l=t.rest(o,.06),u=e.at(t.rest(o,.06+o.height*o.size)),d=e.at(l),f=e.at(l.clone().setX(l.x+1)).x-d.x,p=.4*o.size*f,m=d.y-p*.62,h=e.measure(i,c,!0)+s*1.42,g=a?0:d5,_={x:u.x,y:(u.y+g+m)/2,w:p*2,h:u.y+g-m},v=(u.y+m)/2,y=u.y+g+12+s/2,b=m-6-s/2,x=p+8+h/2,S=[[0,y,0],[0,b,.12],[-x,v,.2],[x,v,.2],[-x,y-s,.3],[x,y-s,.3],[-x,b+s*.6,.35],[x,b+s*.6,.35]].map(([e,t,n])=>({x:u.x+e,y:t,w:h,h:s,price:n}));for(let e of S)e.price+=tr(e,n)*.2;return{roof:u,house:_,tries:S}}),i=(e,t)=>dn(e,t)/Math.min(e.w*e.h,t.w*t.h),a=1/0,o=[],s=(e,t,n)=>{if(t>=a)return;if(e===r.length){a=t,o=n;return}let c=r[e];c?c.tries.forEach((a,o)=>{let c=t+a.price;for(let e of r)e&&(c+=i(a,e.house)*4);n.forEach((e,t)=>{let n=r[t]?.tries[e];n&&(c+=i(a,n)*40)}),s(e+1,c,[...n,o])}):s(e+1,t,[...n,0])};s(0,0,[]),this.seats=r.map((e,t)=>{let n=e?.tries[o[t]];return e&&n?{x:n.x-e.roof.x,y:Math.min(n.y,-8-n.h/2)-e.roof.y}:{x:0,y:0}})}draw(e,t){if(!this.best.length)return;this.seats.length||this.seat(e,t);let n=q.calm,r=this.shown?1:this.left/.2;for(let i=this.best.length-1;i>=0;i--){let{uid:a,coins:o}=this.best[i],s=t.houses.get(a),c=l5[i],{x:l,y:u}=this.seats[i],d=i===0,f=n?1:Math.min(1,Math.max(0,(this.age-c.delay)/u5)),p=Math.min(1,f*2.5)*r;if(!s||p<=0)continue;let m=t.over(s,1),h=n?1:pg.back(f),g=c.high*h,_=(e.measure(o,c.digits,!0)+c.high*1.42)*h;if(e.ring(t.point(s),.78*s.size,{color:c.glow,alpha:.95*p,band:.07,fill:.34}),d){e.icon(`beam`,t.point(s,.12),{y:150,size:330,wide:175*s.size,color:c.glow,light:1,alpha:.5*p});let i=n?1:Math.min(1,Math.max(0,(this.age-c.delay-.1)/.28)),a=26+(1-pg.out(i))*70;e.icon(`rays`,m,{y:24,size:270*h,spin:n?0:Math.min(this.age,2)*.3,color:`#ffc44d`,light:1,alpha:.45*p,top:!0}),e.icon(`crown`,m,{y:a,size:60,alpha:Math.min(1,i*3)*r,top:!0});for(let[t,n,a]of[[-44,40,30],[46,50,38],[54,14,24]])e.icon(`spark`,m,{x:t,y:n,size:a*i,light:1,color:`#fff2c4`,alpha:.9*i*r,top:!0})}e.plaque(c.metal,m,{x:l,y:u,w:_,size:g,alpha:p}),e.icon(`coin`,m,{x:l-_/2+g*.56,y:u+1,size:g*.68,alpha:p,top:!0}),e.text(o,m,{x:l-_/2+g*.98,y:u,size:c.digits*h,color:`#1b2140`,alpha:p,top:!0,plain:!0},0)}}},p5=`#ffcf70`,m5=`#ffd9ff`;function h5(e){let t=new Map,n=[],r=new Map;for(let i of e.log.events){if(i.type!==`activate`)continue;let e=t.get(i.uid)??{uid:i.uid,at:i.at,order:i.order,runs:0};e.runs++,e.at=i.at,t.set(i.uid,e),i.by===`hand`?n.at(-1)!==i.uid&&n.push(i.uid):i.source&&`building`in i.source&&i.source.building!==i.uid&&r.set(i.source.building+`>`+i.uid,{from:i.source.building,to:i.uid,launch:!0})}return{stops:t,links:[...n.slice(1).map((e,t)=>({from:n[t],to:e,launch:!1})),...r.values()].filter(e=>t.has(e.from)&&t.has(e.to))}}var g5=class{l;city;fx;labels;point;plan=null;of=null;constructor(e,t,n,r,i){this.l=e,this.city=t,this.fx=n,this.labels=r,this.point=i}draw(e,t,n,r){this.read(e);let{stops:i,links:a}=this.plan,{fx:o}=this,{late:s}=this.labels,c=this.city.at(r)?.uid??-1,l=(e,t)=>this.point(e,i.get(e).at,t),u=s?a.map(({from:e,to:t})=>l(e,.6).lerp(l(t,.6),.5)):[];a.forEach(({from:e,to:r,launch:i},a)=>{let d=1/(1+(s&&e!==c&&r!==c?u.filter(e=>e.distanceToSquared(u[a])<1.6).length-1:0)*.8);if(i){let i=l(e,1),a=l(r,1);o.arc(i,a,{height:.5+i.distanceTo(a)*.2,width:6,head:t,color:m5,alpha:.6*t*d,dash:9,shift:n*2})}else o.link(l(e,.62),l(r,.62),{width:8*(.6+.4*d),head:t,color:p5,alpha:.8*t*d,tip:d>.6})});for(let e of i.values())(!s||this.labels.has(e.uid))&&o.ring(this.city.point(this.city.houses.get(e.uid)??e.at),.6*ii(this.l,e.at.ring),{color:p5,alpha:.6*t,band:.08,fill:.25})}read(e){this.of!==e&&(this.of=e,this.plan=h5(e))}numbers(e,t,n=!1){let{fx:r,labels:i}=this;this.read(e);for(let n of this.plan.stops.values()){let a=i.late?null:i.edge(n.uid),o=i.late?this.city.point(this.city.houses.get(n.uid)??n.at,.06+.42*ii(this.l,n.at.ring)):this.point(n.uid,n.at,1),s=a?a.x-9:0,c=a?.y??(i.late?0:12),l=i.late?31:37,u=n.order>9;r.icon(`seal`,o,{x:s,y:c,size:l,top:!0,alpha:t}),r.text(String(n.order),o,{x:s,y:c+.5,size:i.late?u?14.5:16:u?17:19,color:`#0c1238`,top:!0,alpha:t,plain:!0}),n.runs>1&&!i.late&&!e.hidden&&r.text(`×`+n.runs,o,{x:s,y:c-26,size:14,color:m5,top:!0,alpha:t})}let a=mn();!e.hidden&&!n&&e_(e.wasted).forEach(([e,n],i)=>{let o=-70-i*52;r.icon(`disc`,a,{x:o,y:26,size:46,top:!0,alpha:.85*t}),r.icon(e,a,{x:o,y:27,size:32,color:`#8f8c98`,top:!0,alpha:t}),r.icon(`forbid`,a,{x:o+15,y:42,size:20,top:!0,alpha:t}),r.text(String(n),a,{x:o,y:4,size:16,color:`#d9b8c0`,top:!0,alpha:t})})}},_5=12,e7=10,t7=1.2,n7=`#8dffa6`,r7=`#ff8fa3`,i7=`#ffab4d`,a7=new Map(is.map(e=>[e.id,e])),o7=new Map;function s7(e,t){let n=o7.get(t);if(n)return n;let r=e=>e.findLastIndex(e=>`sign`in e&&e.sign===`into`),i=F(a7.get(t))?.map(e=>e.row)??[],a=i.find(e=>r(e)>=0)??i[0]??[],o=a.slice(r(a)+1).flatMap(t=>`icon`in t&&e.has(t.icon)?[t.icon]:[])[0]??`coin`;return o7.set(t,o),o}var c7=e=>!!a7.get(e)?.effects.some(e=>e.do.type===`convert`),l7=[`coins`,`chime`,`made`,`coils`,`launched`],u7=(e,t)=>t===`made`?Object.values(e?.made??{}).reduce((e,t)=>e+t,0):e?.[t]??0,d7=e=>(e<0?`−`:`+`)+(Number.isInteger(e)?ht(Math.abs(e)):(Math.round(Math.abs(e)*100)/100).toLocaleString(`ru-RU`));function f7(e){let t=new Map,n=new Map;for(let r of e.log.events){if(!(`source`in r)||!r.source||!(`building`in r.source))continue;let e=r.source.building;r.type===`hand`&&t.set(e,{icon:r.how===`stay`?`wait`:`pointer`}),r.type===`grow`&&r.uid!==e&&(n.set(e,(n.get(e)??0)+r.amount),t.set(e,{icon:`growth`,text:`+`+n.get(e)}))}return t}var p7=class{l;city;fx;point;live=new Map;crowded=!1;slack=new Set;medal=()=>!1;taken=()=>[];constructor(e,t,n,r){this.l=e,this.city=t,this.fx=n,this.point=r}lit=null;told=null;hear(e){let{lit:t,live:n}=this;if(!t||(e.type===`activate`&&(this.told=e.told?{uid:e.uid,left:e.span}:null,n.get(e.uid)?.idle&&t.set(e.uid,0),e.source&&`building`in e.source&&!t.has(e.source.building)&&t.set(e.source.building,0)),!(`source`in e)||!e.source||!(`building`in e.source)||e.type===`activate`||e.type===`react`))return;let{building:r}=e.source,i=(t.get(r)??0)+(e.type===`coins`?e.amount:0),a=n.get(r);t.set(r,i),a&&(a.marks=a.marks.flatMap(e=>e.icon===`coin`?i?[{...e,text:d7(i)}]:[]:[e]))}get receipts(){return!!this.lit}shows(e){return!!this.lit&&!!this.live.get(e)?.on&&this.told?.uid!==e}short(e){return this.slack.has(e)}get late(){return this.crowded}has(e){return!!this.live.get(e)?.on}edge(e){let t=this.live.get(e);return t?.on?{x:t.x-t.w/2,y:t.y}:null}sync(e,t,n=[]){let{run:r,tool:i,preview:a,hover:o,chain:s,playing:c}=e,l=e.forecast,u=c?e.result:a?.ok?a.forecast:l;c&&u||(this.lit=this.told=null);let d=r?.phase===`build`||r?.phase===`choice`,f=!!i&&!!a?.ok,p=[];if(c&&this.lit)return;c&&u&&r&&q.labels&&(this.crowded=Object.values(u.byBuilding).filter(e=>e.runs).length>_5,this.lit=new Map,p=this.seat(this.pick(this.all(e,u,null),u,-1,!1),[],0,0)),u&&!c&&(this.crowded=Object.values(u.byBuilding).filter(e=>e.runs).length>_5);let m=r&&l&&u&&!c&&!u.hidden&&d?this.all(e,u,f?l:null):[];c||(this.slack=new Set(m.filter(e=>e.short.length).map(e=>e.uid))),r&&u&&m.length&&(s||!t)&&(p=this.pick(m,u,this.city.at(o)?.uid??(f?a.uid:null)??-1,f),!s&&!q.labels&&(p=p.filter(e=>e.tone)),p=this.seat(p,[...f&&a.uid!==null?[a.uid]:[],...n],s?Object.keys(u.wasted).length:0,Object.keys(r.kept).length));let h=new Set(p.map(e=>e.uid));for(let[e,t]of this.live)h.has(e)||(t.on=!1)}all(e,t,n){let r=f7(t),i=e.preview,a=[],o=(e,i,o)=>{let s=t.byBuilding[e],c=n?.byBuilding[e],l=a7.get(i)?.kind,u=l===`workshop`||l===`garden`?[`made`,...l7.filter(e=>e!==`made`)]:l7,d=u.flatMap(e=>{let t=u7(s,e);return t?e===`made`?t_(s.made,`+`):[{icon:e===`coins`?`coin`:e===`coils`?`coil`:e===`launched`?`launch`:`chime`,text:e===`launched`?t>1?`×`+t:void 0:d7(t)}]:[]}).slice(0,2),f=r.get(e),p={icon:s7(this.fx,i),text:`0`,dull:!0};!d.length&&f&&d.push(f);let m=!d.length;(m||c7(i)&&!s?.made)&&d.splice(0,Math.max(0,d.length-1),p);let h=n&&(c||this.city.houses.has(e))?u.map(e=>u7(s,e)-u7(c,e)).find(e=>Math.abs(e)>1e-6)??0:0,g=s?.came!==void 0&&s.took!==void 0&&s.came>s.took&&s.took?[{icon:`basket`,text:`${ht(s.took)} из ${ht(s.came)}`,color:i7}]:[];a.push({uid:e,at:o,marks:d,tone:Math.sign(h),idle:m,short:g,size:0,w:0,h:0})};for(let e of this.city.houses.values())e.hidden||o(e.uid,e.id,e);return i?.ok&&i.uid!==null&&!this.city.houses.has(i.uid)&&e.hover&&(e.tool?.type===`build`||e.tool?.type===`blueprint`)&&o(i.uid,e.tool.id,e.hover),a}pick(e,t,n,r){let i=new Map(e.map(e=>{let n=t.byBuilding[e.uid];return[e.uid,Math.round(((n?.coins??0)/Math.max(1,t.coins)+(n?.chime??0)/Math.max(1,t.chime))*1e3)/1e3]})),a=[...e].sort((e,t)=>i.get(t.uid)-i.get(e.uid)),o=a;if(this.crowded){let e=new Set;for(let t of[...new Set(i.values())].sort((e,t)=>t-e)){let n=a.filter(e=>i.get(e.uid)===t);if(t>=.02&&e.size+n.length<=e7)for(let t of n)e.add(t.uid)}let t=r?a.filter(e=>e.tone).slice(0,_5):[];for(let r of a)r.minor=!e.has(r.uid)&&r.uid!==n&&!t.includes(r);o.sort((e,t)=>Number(!!e.minor)-Number(!!t.minor))}let{fx:s,l:c}=this;return o.forEach((e,t)=>{e.size=e.minor?14:this.crowded?t<3?20:16:c.sectors>12?17:c.sectors>8?19:21,e.tone&&(e.marks=[{icon:`arrow`,spin:e.tone>0?Math.PI/2:-Math.PI/2,color:e.tone>0?n7:r7,small:!0},...e.marks.map(t=>({...t,dull:void 0,color:e.tone>0?n7:r7}))]),e.w=Math.max(i_(s,e.marks,e.size),e.short.length?i_(s,e.short,e.size*.78):0),e.h=n_(e.size)+(e.short.length?n_(e.size*.78)-5:0)}),o}seat(e,t,n,r){let{fx:i,l:a,city:o}=this,s=i.at(mn()),{wide:c}=i,l=42+(r&&60+r*75),u=42+(n&&30+n*52),d=[{x:s.x+(l-u)/2,y:s.y+22,w:u+l,h:84},...this.taken()],f=[...[...o.houses.values()].map(e=>({uid:e.uid,at:e})),...e.filter(e=>!o.houses.has(e.uid))].map(({uid:e,at:t})=>{let n=i.at(this.point(e,t,1)),r=i.at(this.point(e,t,0)),o=26*ii(a,t.ring);return{uid:e,x:n.x,y:(n.y+r.y)/2,w:o*2,h:n.y-r.y+o*.6}}),p=e.map(e=>{let n=i.at(this.point(e.uid,e.at,1)),r=i.at(this.point(e.uid,e.at,0)),o=30*ii(a,e.at.ring),s=o+e.w/2+4,l=(r.y-n.y)/2,u=r.y-n.y-o*.5-e.h/2,p=7+e.h/2;t.includes(e.uid)&&d.push({x:n.x,y:n.y+40,w:130,h:62});let m=this.live.get(e.uid);return{x:e,old:m,tries:[[0,p,0],[s*.3,p,.08],[-s*.3,p,.08],[0,u,.2],[s,p-e.h*.6,.22],[-s,p-e.h*.6,.22],[s,l,.28],[-s,l,.28],[s*.6,p+4,.3],[-s*.6,p+4,.3],[s,u+e.h*.5,.34],[-s,u+e.h*.5,.34],[0,p+e.h,.4]].map(([t,r,i],a)=>{let o={x:n.x+t,y:n.y+r,w:e.w+4,h:e.h+2},s=Math.hypot(t,r-l);return{dx:t,dy:r,box:o,price:i+(f.some(t=>t.uid!==e.uid&&Math.hypot(o.x-t.x,o.y-t.y)<s)?.35:0)-(m?.on&&m.place===a?.15:0)+tr(o,c)*.6+f.reduce((t,n)=>t+(n.uid===e.uid?0:dn(o,n)/4e3),0)}}),pick:0}}),m=(e,t)=>{let n=[...d,...t.map(e=>e.tries[e.pick].box)],r=e.tries.map(e=>n.reduce((t,n)=>t+dn(e.box,n)/15,e.price)),i=Math.min(...r);return e.pick=r.indexOf(i),i},h=p.filter(e=>!e.x.minor);for(let e of[!0,!1])h.forEach((t,n)=>m(t,h.filter((t,r)=>r!==n&&(r<n||!e))));for(let e of p)e.x.minor&&m(e,h)<t7&&h.push(e);for(let{x:e,old:t,tries:n,pick:r}of h){let{dx:i,dy:a}=n[r];this.live.set(e.uid,{...e,toX:i,toY:a,x:t?.on?t.x:i,y:t?.on?t.y:a,alpha:t?.alpha??0,on:!0,place:r})}return h.map(e=>e.x)}hold(e){this.wait=q.calm?0:e}wait=0;update(e){let t=q.calm?1:1-Math.exp(-e*16),n=this.wait>0;this.wait=Math.max(0,this.wait-e),this.told&&(this.told.left-=e)<=0&&(this.told=null);for(let[e,r]of this.live){let i=Math.abs(r.toX-r.x)+Math.abs(r.toY-r.y),a=r.on&&!this.wait&&(!this.lit||this.lit.has(e)&&this.told?.uid!==e&&!this.medal(e))?1:0;(i>.5||Math.abs(a-r.alpha)>.01)&&(n=!0),r.x+=(r.toX-r.x)*t,r.y+=(r.toY-r.y)*t,r.alpha+=(a-r.alpha)*t,!r.on&&r.alpha<.02&&this.live.delete(e)}return n}draw(){let{fx:e}=this;for(let{v:t,p:n}of[...this.live.values()].map(e=>({v:e,p:this.point(e.uid,e.at,1)})).sort((e,t)=>e.p.z-t.p.z)){let r=n_(t.size),i=t.y+(t.h-r)/2;t.tone&&t.on&&e.ring(this.city.point(this.city.houses.get(t.uid)??t.at),.62*ii(this.l,t.at.ring),{color:t.tone>0?`#7dff9a`:`#ff4d6d`,alpha:.8*t.alpha,band:.09,fill:.3}),t.short.length&&a_(e,n,t.short,{x:t.x,y:t.y-t.h/2+n_(t.size*.78)/2,size:t.size*.78,alpha:t.alpha}),a_(e,n,t.marks,{x:t.x,y:i,size:t.size,alpha:t.alpha*(t.idle&&!t.tone?.92:1),kind:t.idle?`dull`:`enamel`})}}},m7=`#ffcf70`,h7=`#ff4d6d`,g7=10,_7=new WeakMap;function e9(e){let t=_7.get(e);if(t)return t;let n=new Map,r=new Set,i=(e,t)=>{let r=n.get(e)??new Set;r.add(t),n.set(e,r)};for(let t of e.log.events){if(!(`source`in t)||!t.source||!(`building`in t.source))continue;let e=t.source.building,a=t.type===`convert`?t.from:t.type===`sell`||t.type===`take`?t.goods:null;if(a&&`basket`in t)for(let i of Object.keys(a)){for(let t of n.get(i)??[])t!==e&&r.add(`${t}>${e}`);t.basket[i]||n.delete(i)}if(t.type===`put`&&i(t.good,e),t.type===`convert`)for(let n of Object.keys(t.into))i(n,e)}let a=[...r];return _7.set(e,a),a}var t9=class{live=[];torn=[];city;fx;constructor(e,t){this.city=e,this.fx=t}sync({run:e,playing:t,forecast:n,preview:r,origin:i}){let a=r?.ok?r.forecast:n;!e||t||!a||!i||a.hidden||e.phase!==`build`?this.live=this.torn=[]:(this.live=e9(a),this.torn=a===i?[]:e9(i).filter(e=>!this.live.includes(e)).slice(0,g7))}get broken(){return this.torn.length>0}draw(e,t,n){let{fx:r,city:i}=this,a=e=>e.split(`>`).map(e=>i.houses.get(+e)),o=e=>i.over(e,.5);if(e>.02&&!n)for(let t of this.live){let[n,i]=a(t);n&&i&&r.link(o(n),o(i),{width:7,head:1,color:m7,alpha:.55*e})}if(t>.02)for(let e of this.torn){let[n,i]=a(e);if(!n||!i)continue;let s=o(n),c=o(i),l=s.x===c.x?.5:s.x/(s.x-c.x),u=l>.08&&l<.92&&s.z+(c.z-s.z)*l<0?l:.5,d=.7+s.distanceTo(c)*.2;r.arc(s,c,{height:d,width:13,color:h7,power:1.3,alpha:t,dash:7}),r.icon(`forbid`,new K().lerpVectors(s,c,u).setY(s.y+(c.y-s.y)*u+d*4*u*(1-u)),{size:40,top:!0,alpha:t})}}},n9=ct.findIndex(e=>e.goal.kind===`level`)+1,r9=1.8,i9=`#ffcf70`,a9=`#ff4d6d`,o9=`#fff0c4`,s9=`#8dffa6`,c9=class{l;city;fx;models;root=new s;gate;ghosts=new Map;look=o4();ghost=null;view=null;calls=[];chain;order;rolled=0;route=0;torn=0;labels;age=0;time=0;shown=0;constructor(e,t,n,r){this.l=e,this.city=t,this.fx=n,this.models=r,this.gate=new H(new gr(4.99,5.72,24,1,Math.PI/2-e.step/2,e.step).rotateX(-Math.PI/2),new so({color:i9,transparent:!0,opacity:0,blending:2,depthWrite:!1})),this.gate.position.y=.11,this.gate.renderOrder=4,this.gate.visible=!1,this.look.flash.set(1,.86,.5,.12),this.look.lamp.value=2,this.root.add(this.gate);let i=(e,t,n)=>this.point(e,t,n);this.labels=new p7(e,t,n,i),this.chain=new g5(e,t,n,this.labels,i),this.order=new t9(t,n)}point(e,t,n=1){let r=this.city.houses.get(e);return r?this.city.over(r,n):this.city.point(t,.06+.8*ii(this.l,t.ring)*n)}roof(e,t){let n=this.ghost,r=this.view?.preview;return n&&r?.ok&&r.uid===e?t.copy(n.position).setY(n.position.y+n.userData.tall*n.scale.y):null}sync(e,t=!1){this.view=e,this.age=0,this.calls=this.callsOf(e),this.mark(e),this.order.sync(e),this.labels.sync(e,t,this.calls.map(e=>e.uid))}spun(){this.rolled=r9}callsOf({run:e,tool:t,eyed:n,allowed:r,playing:i}){let a=t?t.type===`build`||t.type===`blueprint`?t.id:null:n;if(!e||!a||i||e.setup.script&&e.hour<n9)return[];let o=n=>t?r.some(e=>e.ring===n.ring&&e.sector===n.sector):e.pocket===a||e.offers.some(e=>e?.id===a&&(e.sector===null||e.sector===n.sector));return[...this.city.houses.values()].filter(e=>e.id===a&&e.level<3&&!e.hidden&&o(e))}mark(e){let{city:t,l:n}=this,{tool:r,hover:i,preview:a}=e,o=r?.type===`build`||r?.type===`blueprint`?r:null;t.unmark(),this.ghost?.removeFromParent(),this.ghost=null,this.gate.visible=!1;for(let e of t.rings)e.rise=r?.type===`city`?.07:0;if(e.playing||!e.run)return;let s=r?.type===`build`?e.allowed.every(e=>e.sector===r.sector)?r.sector:null:r?.type===`sign`?i?.sector??null:null;s!==null&&(this.gate.visible=!0,this.gate.rotation.y=-ua(n,s));let c=()=>{for(let e of this.calls)t.mark(e,`#ffd45c`,1)};if(!r||r.type===`city`||r.type===`gear`){i&&!r&&t.at(i)&&t.mark(i,o9,.3),c();return}let l=r.type===`demolish`?a9:i9;if(r.type===`sign`){if(i)for(let e=0;e<n.rings;e++)t.mark({ring:e,sector:i.sector},i9,.6)}else if(!this.calls.length)for(let n of e.allowed)t.mark(n,l,s===null?r.type===`demolish`?.22:.3:.55);for(let n of e.good)t.mark(n,s9,.95);if(c(),i&&r.type!==`sign`&&(t.mark(i,a?.ok?r.type===`demolish`?a9:`#ffe9b0`:a9,a?.ok?.5:.8),o&&a?.ok&&!t.at(i))){let e=this.ghosts.get(o.id);e||(e=this.models.make(o.id,this.look.material),e.traverse(e=>{e.castShadow=!1}),e.userData.tall=new fa().setFromObject(e).max.y,this.ghosts.set(o.id,e)),e.position.copy(t.point(i,.16)),e.scale.setScalar(ii(n,i.ring)*1.02),this.root.add(this.ghost=e)}}update(e){let t=this.view,n=t?.chain&&!t.playing?1:0;this.age+=e,this.time+=e,this.shown+=(n-this.shown)*(1-Math.exp(-e*14)),Math.abs(n-this.shown)<.01&&(this.shown=n),this.rolled=Math.max(0,this.rolled-e);let r=!!t&&!t.playing&&!t.chain,i=t?.tool?.type===`city`,a=r&&(i||this.rolled>0)?1:0,o=r&&(a||!t.tool)&&this.order.broken?1:0,s=1-Math.exp(-e*14),c=(e,t)=>Math.abs(t-e)<.01?t:e+(t-e)*s,l=this.route!==a||this.torn!==o||this.rolled>0;this.route=c(this.route,a),this.torn=c(this.torn,o),this.gate.material.opacity=Math.min(1,this.age*6)*.2;let u=!q.calm&&(!!n||this.calls.length>0||!!t&&!t.playing&&!!t.preview?.ok&&t.preview.launches.length>0&&!!t.tool);return[this.labels.update(e),this.age<.4,u,l,this.shown!==n].some(Boolean)}get dim(){return this.shown}get mood(){return this.shown*(this.labels.late?1.2:.85)}draw(){let e=this.view;if(!e?.run)return;if(e.playing){this.labels.draw();return}let t=e.preview?.ok?e.preview.forecast:e.forecast;this.shown?t&&this.chain.draw(t,this.shown,this.time,e.hover):(this.order.draw(this.route,this.torn,this.labels.late),this.drawTry(e)),this.labels.draw(),this.drawCalls(e);for(let t of e.good)(t.ring!==e.hover?.ring||t.sector!==e.hover.sector)&&this.fx.ring(this.city.point(t),.4*ii(this.l,t.ring),{color:s9,alpha:.95*Math.min(1,this.age*7),band:.14,fill:.2});this.shown&&t?this.chain.numbers(t,this.shown):this.route>.02&&t&&!t.hidden&&this.chain.numbers(t,this.route,!0)}drawCalls(e){let{fx:t,city:n}=this,r=Math.min(1,this.age*7),i=q.calm?0:Math.sin(this.time*4.5)*5,a=e.tool?n.at(e.hover):void 0;for(let e of this.calls){let o=n.over(e,1),s=Math.min(44,-fr.low-40-t.at(o).y)+i;if(t.ring(n.point(e),.72*e.size,{color:`#ffd45c`,alpha:r,band:.1,fill:.5}),e!==a){t.icon(`glow`,o,{y:s,size:170,color:i9,light:1,alpha:.7*r,top:!0}),t.icon(`level-${e.level+1}`,o,{x:-12,y:s,size:74,top:!0,alpha:r});for(let[e,n]of[[54,`#0a0f2b`],[40,`#8dffa6`]])t.icon(`arrow`,o,{x:34,y:s+2,size:e,spin:Math.PI/2,color:n,top:!0,alpha:r})}}}drawTry(e){let{fx:t,city:n}=this,{tool:r,hover:i,preview:a}=e,o=Math.min(1,this.age*7);if(!r||!a)return;if(!a.ok){i&&r.type!==`city`&&r.type!==`gear`&&t.icon(`forbid`,n.point(i,.5),{size:46*o,top:!0,alpha:.95});return}if(r.type===`city`||!i)return;let s=n.point(i,.14),c=a.uid===null?null:this.point(a.uid,i,.95);if(r.type===`build`||r.type===`blueprint`){let e=n.at(i),r=ii(this.l,i.ring);e||t.ring(s,.56*r,{color:`#0a0f1c`,alpha:.75*o,band:0,fill:.7,light:0,y:.094}),t.ring(s,.6*r,{color:i9,alpha:.9*o,band:.08,y:.1});let c=this.l.sectors;for(let e of[{ring:i.ring,sector:(i.sector+c-1)%c},{ring:i.ring,sector:(i.sector+1)%c},{ring:i.ring-1,sector:i.sector},{ring:i.ring+1,sector:i.sector}]){let r=e.ring>=0&&e.ring<this.l.rings?n.at(e):void 0;r&&(t.arc(s,n.point(r,.14),{width:6,head:o,color:o9,alpha:.75}),a.forecast.hidden&&t.ring(n.point(r),.6*r.size,{color:o9,alpha:.5*o,band:.07,fill:.15}))}}if(r.type===`sign`){let e=ea(nn,ua(this.l,i.sector));t.icon(`sign-`+r.id,new K(e.x,.13,e.z),{size:.86*o,flat:!0})}if(r.type===`master`){let e=n.at(i);e&&t.icon(`level-${Math.min(3,e.level+1)}`,n.over(e,1.05),{y:20,size:58*o,top:!0})}if(c)for(let e of a.launches){let r=n.houses.get(e);r&&e!==a.uid&&t.link(c,n.over(r,.95),{width:13,head:o,color:i9,flow:this.time*1.5})}}},l9={double:`#7f92ff`,golden:`#ffc233`,rusty:`#b0522a`,booming:`#74b6ff`,lavish:`#e58b3a`,winding:`#d08a5c`,desert:`#e6cd8c`,blooming:`#f08ab0`,mirrored:`#9fe0f0`,lucky:`#7fd05a`,solid:`#c9a98a`,trade:`#ffb347`,magnet:`#ff7a6a`,tailwind:`#9fe8ff`,hungry:`#e0803a`,busy:`#c9a0ff`},u9=class{list=[];show=[];l;city;constructor(e,t){this.l=e,this.city=t}set(e){this.list=[...e],e.forEach((e,t)=>{this.show[t]=+!!e,this.paint(t)})}paint(e){let t=new W(l9[this.list[e]??``]??`#ffcf70`);this.city.tints[e].set(t.r*.5,t.g*.5,t.b*.5,0)}place(e,t){t?(this.list[e]=t,this.show[e]=.01,this.paint(e)):this.show[e]=-Math.abs(this.show[e]??0)}at(e){return(this.show[e]??0)>0?this.list[e]??null:null}update(e){let t=!1;return this.list.forEach((n,r)=>{let i=this.show[r]??0;i>0&&i<1?(this.show[r]=Math.min(1,i+e*3.2),t=!0):i<0&&(this.show[r]=Math.min(0,i+e*2.5),t=!0,this.show[r]===0&&(this.list[r]=null)),this.city.tints[r].w=n?Math.abs(this.show[r])*.62:0}),t}draw(e,t){let n=new K;this.list.forEach((r,i)=>{if(!r)return;let a=ea(nn,ua(this.l,i)),o=this.show[i]??0,s=Math.abs(o),c=.8*(o>0&&o<1?1+Math.sin(s*Math.PI)*.35:1);n.set(a.x,.112,a.z),e.icon(`shade`,n,{size:c*1.5,y:-.05,flat:!0,alpha:.75*s}),e.icon(`sign-`+r,n,{size:c,flat:!0,alpha:s,power:1-t*.25})})}};async function d9(e,t){let n=new f4,r=new s,i=new s,a=new h8(e),o=_x(e),c=o8(),u=f0(e),d=new f5,f=new c8,{table:p}=c;e.onResize((e,t)=>{d.reseat(),p.fit(e/t)}),await Promise.all([n.load(Object.keys({"/public/models/city.glb":0,"/public/models/props.glb":0}).map(e=>e.replace(`/public/`,`./`))),c0(()=>a.redraw())]),r.add(c.root,i,f.mesh,a.group),e.scene.add(r),e.scene.onBeforeRender=(e,t,n)=>{m&&r.visible&&(c.backdrop.draw(e,t,n),f.gather(m.city.houses.values(),m.tower.node))},f.mesh.onAfterRender=()=>e.hasten(),e.canvas.addEventListener(`webglcontextrestored`,()=>{c.backdrop.forget(),e.invalidate()});let m=null,h=null,g=null,v=``,y=``,b=!1,x=!1,S=!1,C=0,w=0,T=0,E=0,D=!0,O=0,k=0,A=0,j=0,ee=0,te=!1,M=!1;o.set(0);function ne(n){let{city:r,hand:i,load:s,signs:l,tower:f,dish:_,arch:v}=m,{playing:y,run:b,tool:x,chain:ne}=t.view;if(O-=n,k+=n,A+=Math.max(0,e.lost),!y&&!x&&!ne&&O<=0&&++j%(M?5:2))return`still`;n=k,k=0,C+=n,h.tick(n),a.update(n);let N=_.update(n+A);A=0,te&&!N&&(g.sync(t.view,P()),d.reseat()),te=N,T=Math.max(0,T-n*2.4),r.breath=T;let re=[r.update(n,C),i.update(n)].some(Boolean)||N||_.held||a.busy||y,ie=y?n*.55:n*T*T*1.5;if(ie){q.calm||le.turned?.(E+=ie),c.works.turn(ie),r.idle(ie);for(let e of f.node.children)e.userData.part&&(e.rotation[e.userData.part.axis]+=ie*e.userData.part.amount)}let ae=y?d.shown?1.25:1:b?.phase===`lost`?1.3:g.mood;w+=(ae-w)*(1-Math.exp(-n*6)),Math.abs(w-ae)<.004&&(w=ae);let oe=[re,s.update(n),l.update(n),v.update(n),g.update(n),d.update(n),u.update(n),T>0,w!==ae].some(Boolean),se=p.update(n/(e.speed||1)),F=oe||se;return M=se&&!oe,o.set(w,p.dusk),re&&(D=!0),D&&!(re&&++ee%2)&&(o.shadows(),D=!1),a.redraw(),S=F||D}function N(t=.8){O=Math.max(O,t),!S&&m&&(S=!0,k=A=0,e.animate(ne))}let re=0,ie=0;setInterval(()=>{if((ie=d.shown&&!t.view.playing&&!t.view.choice&&!document.hidden?ie+1:0)>2&&F(),!m||document.hidden||!r.visible||t.view.playing||q.calm)return;T=1;let e=[...m.city.houses.values()],n=e[Math.floor(Math.random()*e.length)];if(n&&m.city.light(n,0,.35),re%20==19&&p.pass(),++re%4==0){let t=e.filter(e=>h.smokes(e));t.length&&h.puff(t[re%t.length])}N(0)},3e3),addEventListener(`pointermove`,t=>{m&&!e.canvas.hasPointerCapture(t.pointerId)&&(u.follow(t.clientX/innerWidth-.5,t.clientY/innerHeight-.5),N())},{passive:!0});function ae(e,r){e4.value=+!!r;let o=e.setup.tower,s=eo(o),c=new u6(s,n),l=new tx(s,n,e.setup.hand),f=new u9(s,c),_=`tower-`+o,v=n.make(n.has(_)?_:`tower-townhall`),y=s.inner*.8;m?.city.clear(),l4(i),i.clear(),v.scale.setScalar(y),v.position.y=.06;let S=new i1(s,e=>!!f.at(e));S.veil(x);let C=new u8(s,()=>{a3.value.set(Math.cos(s.spin),Math.sin(s.spin)),c.spun()});a3.value.set(1,0),m={l:s,dish:C,arch:S,city:c,hand:l,load:new d0(l),fx:a,signs:f,tower:{node:v,size:y,height:new fa().setFromObject(v).max.y}},g=new c9(s,c,a,n),g.labels.taken=()=>{let e=S.boxes(a);return[...e,...e]},g.labels.medal=e=>d.holds(e),h=new c5(m,g.labels,u.kick),a.still.length=0;let T=f3(s),E=new K,D=new K(0,1,0);a.still.push(()=>{for(let e of T){let t=E.copy(e).applyAxisAngle(D,-s.spin).x,n=e4.value?t<.01?1.25:0:1;n&&(a.ring(E.copy(e).applyAxisAngle(D,-s.spin).multiplyScalar(.96),.52,{color:`#ffb45c`,fill:.42,band:0,alpha:.5*n,y:.18}),a.icon(`glow`,E.copy(e).applyAxisAngle(D,-s.spin).setY(.56),{size:64*n,color:`#ffbe6a`,light:1,alpha:.8}))}c.warm(a),m.signs.draw(a,w),p.draw(a)},()=>{!g.dim&&t.view.run?.setup.open.systems.includes(`growth`)&&c.growths(a,b)},()=>S.draw(a),()=>g.draw(),()=>{l.draw(a),m.load.draw(a)},()=>{let{tool:e,choice:n}=t.view;!g.dim&&!(e&&n)&&d.draw(a,c)});let{town:O,rim:k}=p3(s,r,n.shape(`lamp`));C.root.add(c.root,O,S.floor),i.add(C.root,k,v,l.root,l.beam,g.root,S.root)}let oe=()=>e.canvas.clientHeight/1080,se=null;new cx(e,t,()=>m,{wake:N,tell(t,n){let i=null,o=null,s=null,c=24,u=oe(),d=t&&m?.arch.under(a,t.x/u,-t.y/u),f=t&&m&&e.project(m.hand.basket(new K,.3));if(d)i=d.key,o=()=>_(d.id,d.key.startsWith(`gate`)),s={x:d.x*u,y:-d.y*u},c=37*u;else if(f&&Math.hypot(f.x-t.x,f.y-t.y)<e.canvas.clientHeight*.03)i=`basket`,o=()=>ga.корзина,s=f;else{let e=n===null?null:m?.signs.at(n);e&&(i=`sign`+n,o=()=>de(e),s=le.place({sector:n}))}return i?i!==se&&s&&l(o(),{x:s.x-c,y:s.y-c,w:c*2,h:c*2},r):sn(r),se=i,i!==null}});let P=()=>d.shown&&!(t.view.tool&&t.view.choice),F=()=>{d.shown&&(d.drop(),g?.sync(t.view),N())};document.addEventListener(`focusin`,e=>{!t.view.choice&&e.target.closest(`[role=dialog]`)&&F()});let ce=0;t.on((e,n)=>{n===`playing`&&(clearTimeout(ce),e.playing||(ce=window.setTimeout(()=>{!t.view.playing&&!t.view.choice&&F()},1800))),(n===`tool`&&e.tool&&!e.choice||e.eyed)&&F(),m&&n===`run`&&e.run&&(h.open(),g.labels.hold(1),N()),m&&(n===`hover`||n===`tool`||n===`state`||n===`playing`||n===`chain`)&&(m.arch.sync(e),g.sync(e,P()),e.chain&&(sn(r),se=null),N())}),rs(()=>{m&&t.view.run&&(g.sync(t.view,P()),N())});let le={sync:function(e){let t=e.run;if(r.visible=!!t,a.stop(),!t)return;let{tower:n,hand:i,guilds:o}=t.setup,s=i===`moon`||o.includes(`lunatics`),c=[n,i,s].join(),l=c!==v;l&&(v=c,ae(t,s));let{city:u,hand:f,load:p,tower:h,signs:_,dish:x,arch:S}=m,C=y!==t.setup.seed;C&&(y=t.setup.seed,u.clear(),d.clear()),x.seat(t.turned??0,l||C),u.sync(t),u.lamps=t.phase===`lost`?.12:t.phase===`won`?3.6:2,u.settle(),f.rest(),p.set(t.kept),p.open=!1,h.node.scale.setScalar(h.size),_.set(t.signs),S.set(t),S.sync(e),b=t.setup.guilds.includes(`gardeners`),g.sync(e,P()),d.reseat(),D=!0,N()},event(e,t){m&&(d.hear(e),t||g.labels.hear(e),e.type===`spun`&&(F(),m.dish.seat(e.to),g.spun()),e.type===`gates`&&m.arch.raise(e.gates),e.type===`paid`&&m.arch.dim(),t||(h.event(e),D=!0,N()),e.type===`rotated`||e.type===`spun`)&&d.reseat()},shows:e=>!!g?.labels.shows(e),place(n){if(!m)return null;let r=new K,{city:i,l:o,hand:s,tower:c,arch:l}=m,u=0;if(`gate`in n){let e=t.view.run?.arch?.gates[n.gate],r=oe();if(!e)return null;let i=l.spot(a,e.place);return{x:i.x*r,y:-i.y*r}}if(`cell`in n){let e=i.at(n.cell),a=t.view.tool?.type;e?i.over(e,a===`build`||a===`blueprint`?.5:.9,r):i.point(n.cell,.3,r)}else if(`building`in n){let e=i.houses.get(n.building);if(e)i.over(e,.95,r);else if(!g.roof(n.building,r))return null;n.number&&(u=h.lift(n.building))}else if(`sector`in n){let e=ea(nn,ua(o,n.sector));r.set(e.x,.1,e.z)}else`hand`in n?s.basket(r):`side`in n?r.copy(io(n.side)):r.set(0,c.height,0);let d=e.project(r);if(!d.visible)return null;let f=e.canvas.clientHeight/1080,p=d.x-e.canvas.clientWidth/2;return u>0&&Math.abs(p)<fr.half*f&&d.y-(u+50)*f<fr.low*f?{x:d.x+(p<0?-2:2)*u*f,y:d.y}:{x:d.x,y:d.y-u*f}},pull(e){m&&(e===null?(t.releaseCity(),m.dish.held=!1):t.dragCity(m.dish.drag(e),!0),N())},visible(n){r.visible=n&&!!t.view.run,e.invalidate()},veil(e){x!==e.has(`arch`)&&(x=!x,m&&t.view.run&&(m.arch.veil(x),m.arch.sync(t.view),g.sync(t.view,P()),N()))}};return le}var f9=`modulepreload`,p9=function(e,t){return new URL(e,t).href},m9={},h9={},g9=function(e){return e.pathname.endsWith(`.css`)},_9=function(e,t,n){if(t in e)return e[t];let r=n();if(!r){e[t]=void 0;return}let i=r.then(()=>{e[t]=void 0},n=>{throw delete e[t],n});return e[t]=i,i},eS=function(e,t,n){let r=Promise.resolve();if(t&&t.length>0){let e,i=document.querySelector(`meta[property=csp-nonce]`),a=i?.nonce||i?.getAttribute(`nonce`);r=function(e){return Promise.all(e.map(e=>Promise.resolve(e).then(e=>({status:`fulfilled`,value:e}),e=>({status:`rejected`,reason:e}))))}(t.map(t=>{var r;t=p9(t,n);let i=(r=t,import.meta.resolve?new URL(import.meta.resolve(r)):new URL(r,import.meta.url)),o=g9(i);return _9(m9,i.href,()=>{if(e===void 0){e={all:new Set,styles:new Set};let t=document.getElementsByTagName(`link`);for(let n=t.length-1;n>=0;n--){let r=t[n];e.all.add(r.href),r.rel===`stylesheet`&&e.styles.add(r.href)}}let t=o?e.styles:e.all,n=o?h9[i.href]:void 0;if(!n&&t.has(i.href))return;let r=document.createElement(`link`);if(r.rel=o?`stylesheet`:f9,o||(r.as=`script`),r.crossOrigin=``,r.href=i.href,a&&r.setAttribute(`nonce`,a),n&&delete h9[i.href],n?.isConnected?n.replaceWith(r):document.head.appendChild(r),o)return new Promise((e,t)=>{let n=a=>{r.removeEventListener(`load`,n),r.removeEventListener(`error`,n),a.type===`error`?(h9[i.href]=r,t(Error(`Unable to preload CSS for ${i}`))):e(a)};r.addEventListener(`load`,n),r.addEventListener(`error`,n)})})}).filter(e=>e!==void 0))}function i(e){let t=new Event(`vite:preloadError`,{cancelable:!0});if(t.payload=e,window.dispatchEvent(t),!t.defaultPrevented)throw e}return r.then(t=>{for(let e of t||[])e.status===`rejected`&&i(e.reason);return e().catch(i)})};export{sg as a,sc as i,d9 as n,mg as r,eS as t};