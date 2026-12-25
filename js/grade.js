// One color grade for the whole world, applied as everything is drawn (it costs a few sums a pixel, and no extra pass).
// It softens loud colors, cools the shadows, warms the light and rolls off the brightest whites, like a print on matte paper.
import * as THREE from 'three';

const GRADE = `vec3 CustomToneMapping( vec3 color ) {
  color *= toneMappingExposure; float l = dot( color, vec3( .2126, .7152, .0722 ) );
  color = max( mix( vec3( l ), color, .8 ), 0. );
  color *= mix( vec3( .84, .98, 1.1 ), vec3( 1.03, 1., .95 ), smoothstep( .02, .4, l ) );
  color = pow( color, vec3( 1.14 ) ) * 1.1;
  return color / ( 1. + max( color - .62, 0. ) * .55 );
}`;
export function grade(renderer) {
  const C = THREE.ShaderChunk; C.tonemapping_pars_fragment = C.tonemapping_pars_fragment.replace(/vec3 CustomToneMapping\([^}]*}/, GRADE);
  renderer.toneMapping = THREE.CustomToneMapping; renderer.toneMappingExposure = 1;
}
