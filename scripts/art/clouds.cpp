// Offline cloud lighting for Landscape.js. Bake the distant sky once; the
// moving wall cloud, wisps, lightning and valley haze are rendered in WebGL.
#include <algorithm>
#include <cmath>
#include <cstdio>
#include <random>
#include <vector>

namespace {
using std::max;
using std::min;

struct Vec {
    float x, y, z;
    Vec operator+(Vec b) const { return {x+b.x, y+b.y, z+b.z}; }
    Vec operator-(Vec b) const { return {x-b.x, y-b.y, z-b.z}; }
    Vec operator*(float k) const { return {x*k, y*k, z*k}; }
    Vec operator*(Vec b) const { return {x*b.x, y*b.y, z*b.z}; }
};

float length(Vec v) { return sqrtf(v.x*v.x + v.y*v.y + v.z*v.z); }
Vec normalize(Vec v) { return v * (1 / length(v)); }
float clamp(float x) { return min(1.f, max(0.f, x)); }
template<typename T> T mix(T a, T b, float t) { return a + (b-a)*t; }
float smooth(float x) { return x*x*(3-2*x); }
float ramp(float a, float b, float x) { return smooth(clamp((x-a)/(b-a))); }

constexpr int period = 128;
float grid[period+1][period+1][period+1];
const Vec sun = normalize({.248f,.088f,-1.f});

float noise(Vec p) {
    const int i = floorf(p.x), j = floorf(p.y), k = floorf(p.z);
    const float x = smooth(p.x-i), y = smooth(p.y-j), z = smooth(p.z-k);
    const int a = i & (period-1), b = j & (period-1), c = k & (period-1);
    auto slice = [&](int layer) {
        const auto& g = grid[layer];
        return mix(mix(g[b][a], g[b][a+1], x), mix(g[b+1][a], g[b+1][a+1], x), y);
    };
    return mix(slice(c), slice(c+1), z);
}

float turbulence(Vec p, int octaves) {
    float sum = 0, weight = .58f;
    while (octaves--) {
        sum += noise(p)*weight;
        p = Vec{p.y+.2f*p.x, p.z-.2f*p.y, p.x+.2f*p.z}*2.08f;
        weight *= .52f;
    }
    return sum;
}

float density(Vec p, int octaves = 6) {
    // Twist the deck and lower its base around the updraft.
    float x = p.x-.09f, z = p.z+.98f;
    float r = sqrtf(x*x+z*z);
    float eye = ramp(.35f,.07f,r), wall = ramp(1.7f,.38f,r);
    float angle = eye*.98f + wall*1.04f;
    float a = sinf(angle), b = cosf(angle);
    Vec q = Vec{x*b+z*a, p.y*.92f, x*-a+z*b} + Vec{1.4f,.65f,-1.97f};
    float storm = ramp(2.3f,1.f,r);
    float large = turbulence(q*2.9f,3);
    float detail = turbulence(q*12.f+Vec{0,-.85f,0}*large,octaves);
    float arc = r+.082f*large+.017f*detail;
    float bands = .07f*sinf(arc*18-1.45f)+.036f*sinf(arc*35-1.3f)+.015f*cosf(arc*76-.83f);
    float h = .64f-eye*.09f-.14f*wall-.04f*(1-storm)+.245f*large+.182f*detail+bands*storm;
    float deck = (p.y-h)*1.75f + .092f*ramp(.17f,0.f,r);
    float scud = turbulence(p*Vec{2.1f,10.22f,3.6f},min(octaves,5))-.58f;
    scud += .14f*detail-1.47f*fabsf(p.y-.31f);
    return clamp(min(max(deck,scud*.24f),1.4f-p.y)*6.f);
}

Vec sky(Vec dir, float jitter) {
    float u = length(dir-sun);
    float dawn = expf(-u*2.2f), haze = expf(-fabsf(dir.y)*4.7f);
    Vec highlight = {1,.8f,.44f};
    Vec clear = mix(Vec{34,73,97},Vec{165,186,181},haze);
    clear = mix(clear,Vec{255,138,51},dawn*1.14f);
    clear = clear + highlight*(.8f/(.001f+u*u)) + Vec{40,21,0}*dawn;
    Vec air = mix(Vec{126,144,154},Vec{255,138,62},dawn*1.3f);
    Vec color{};
    float transmission = 1.f;
    const float end = min(6.f,1.4f/max(dir.y,.01f)), step = .0065f;
    float s = .105f/max(dir.y,.035f)+jitter*step;
    for (int i=0; i<320 && s<end && transmission>.009f; ++i) {
        Vec p = dir*s;
        float d = density(p);
        float ds = step*(.86f+.34f*s);
        if (d>.005f) {
            // Approximate self-shadowing with six samples towards the sun.
            float occlusion = 0.f, dist = .006f;
            for (int j=0; j<6; ++j) {
                occlusion += density(p+sun*dist,4)*dist;
                dist *= 2.28f;
            }
            float cone = expf(-6*u);
            float indirect = expf(-3.5f*occlusion);
            float silver = expf(-16.f*occlusion)*(.36f+2.2f*cone);
            float fog = 1.f-expf(-.19f*s);
            Vec ambient = mix(Vec{2,6,12},Vec{34,57,68},indirect);
            Vec direct = mix(Vec{122,176,190},Vec{255,139,61},ramp(.66f,.05f,u));
            Vec cloud = ambient + direct*(silver+.36f*indirect*dawn) + highlight*(cone*cone*147.f);
            cloud = mix(cloud,air,.055f+fog*fog);
            float opacity = 1.f-expf(-d*60.f*ds);
            color = color + cloud*(transmission*opacity);
            transmission *= 1.f-opacity;
        }
        s += ds;
    }
    color = mix(color+clear*transmission,air,ramp(.12f,-.04f,dir.y)*.76f);
    return color + Vec{255,131,49}*(expf(-16*u)*.7f);
}
} // namespace

int main() {
    std::mt19937 seed(45123);
    std::uniform_real_distribution<float> sample(-1.f,1.f);
    for (int a=0; a<=period; ++a)
        for (int b=0; b<=period; ++b)
            for (int c=0; c<=period; ++c)
                grid[a][b][c] = (a==period || b==period || c==period)
                    ? grid[a%period][b%period][c%period] : sample(seed);

    constexpr int width = 5120, height = 1600;
    std::vector<unsigned char> pixels(width*height*3);
    #pragma omp parallel for schedule(dynamic) firstprivate(sample)
    for (int j=0; j<height; ++j) {
        std::mt19937 row(1234+j);
        for (int i=0; i<width; ++i) {
            // Inverse of the sky UV mapping, including the strip below the horizon.
            float azimuth = ((i+.5f)/width-.5f)*6.283185307179586;
            float altitude = (1.f-(j+.5f)/height)*1.82f-.24f;
            Vec ray{sinf(azimuth)*cosf(altitude),sinf(altitude),-cosf(azimuth)*cosf(altitude)};
            Vec rgb = sky(ray,sample(row)*.5f+.5f);
            int k = 3*(i+j*width);
            pixels[k] = 255*clamp(rgb.x/255);
            pixels[k+1] = 255*clamp(rgb.y/255);
            pixels[k+2] = 255*clamp(rgb.z/255);
        }
    }
    std::printf("P6\n%d %d\n255\n",width,height);
    return std::fwrite(pixels.data(),1,pixels.size(),stdout)==pixels.size() ? 0 : 1;
}
