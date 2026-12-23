uniform sampler2D weather;
uniform float time, flash, rise;
uniform vec3 ember;
varying vec2 vUv, detail;
varying float depth;

// Three counter-advecting layers in cylindrical coordinates. The outer wisps
// overrun the dense core, so the silhouette isn't the edge of a mesh.
void main() {
  float h = vUv.y;
  float level = detail.x;
  float seed = detail.y;
  float core = 1. - step(.5, level);
  float turn = time * (.72 + .17 * level) + seed;
  float x = vUv.x;
  float a = asin(clamp(x,-.99,.99));
  float y = (h - .38*h*h) * (1. + .22*level);
  vec2 q = vec2(a*.22 - y*.59, y*2.6 + a*.145);
  vec2 flow = vec2(-.117,-.076) * turn;
  vec3 curl = texture2D(weather, q*.65 + flow*.43).rgb - .5;
  vec2 twisted = q + .072 * curl.rg;
  vec3 n = texture2D(weather, twisted + flow).rgb - .5;
  vec3 f = texture2D(weather, twisted*2.53 + flow*1.83 + .022*n.gb).rgb - .5;
  float grit = texture2D(weather, twisted*vec2(4.,7.) + flow*4.).b - .5;
  float rolls = sin(y*113. + a*6.3 - turn*3.3 + 4.*curl.g + n.b*1.7);
  float field = .36*curl.g + .55*n.r + .27*f.b + .13*grit + .05*rolls;
  float r = abs(x + field * .18) + .4*field;
  float density = 1. - smoothstep(.28,.78,r);
  float fade = mix(.72,1.,core) * (1. - smoothstep(.83,1.,h));
  // From above the cloud deck, look through the aperture into the funnel.
  fade *= 1. - core * smoothstep(40.,67.,cameraPosition.y) * smoothstep(.47,.79,h);
  fade *= smoothstep(0.,.12 + .51*(1.-rise),h + rise*.1);
  float close = 1. - smoothstep(28.,77.,depth);
  float alpha = clamp(density * 1.51,0.,1.) * fade;
  alpha *= (1. - close * (.14 + .28*h)) * smoothstep(.2,9.,depth);
  if (alpha < .004) discard;

  // Warm grazing light on the sunward edge, cold reflected light on the other.
  float depthLight = smoothstep(.04,.9, r + n.g*.3 + .24*f.r);
  vec3 edge = mix(vec3(.25,.39,.44), vec3(1.,.61,.31), smoothstep(-.4,.5,x));
  vec3 color = vec3(.033,.054,.072) + edge * (.48*depthLight + .072*rolls + .34*field);
  color += vec3(.125,.161,.166) * smoothstep(.62,1.,h);
  color += flash * (.22 + depthLight * .74);

  // Glowing fissures follow the folded surface, breaking into short filaments.
  float vein = abs(n.b*.86 + f.g*.19 + sin(y*19. + 3.*a - turn)*.18 + grit*.076);
  float heat = pow(max(0., .42 + curl.b + n.g*.59), 2.);
  float threads = (.6*exp(-vein*21.) + 2.2*exp(-vein*221.)) * heat;
  float base = (1.-smoothstep(.0,.21,h)) * (.51 + n.r);
  color += ember * (threads * (1.9 + .44*level) + base*.84 + .04*level);
  color = mix(color, vec3(.52,.49,.48), smoothstep(110.,340.,depth)*.87);
  gl_FragColor = vec4(max(color, vec3(.012)), alpha);
}
