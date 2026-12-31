// Illustration for the Research section of the site.
//
// Shows the method in miniature: a Z-number yield estimate with soil salinity
// inside the calculation. The field is synthetic. This is not the laboratory's
// code and none of its measurements are here.
//
// build: c++ -std=c++17 -O2 salinity.cpp -o salinity && ./salinity > grid.csv

#include <algorithm>
#include <array>
#include <cmath>
#include <cstdio>

constexpr int N = 121;                                 // grid nodes per side
constexpr std::array<double, 3> kWeight{0.5, 0.3, 0.2}; // root uptake by layer

struct Trap { double a, b, c, d; };                    // trapezoidal fuzzy number

// [excerpt:znumber]
// A Z-number: a value, and how far to trust it.
struct ZNumber {
    Trap A;   // yield, t/ha
    Trap B;   // reliability, 0..1
};

double centroid(const Trap& t) {
    const double s = t.c + t.d - t.a - t.b;
    if (s == 0) return t.a;
    return (t.c*t.c + t.d*t.d + t.c*t.d
          - t.a*t.a - t.b*t.b - t.a*t.b) / (3*s);
}

// Fold the reliability B into the value A.
Trap toFuzzy(const ZNumber& z) {
    const double k = std::sqrt(centroid(z.B));
    return {k*z.A.a, k*z.A.b, k*z.A.c, k*z.A.d};
}
// [/excerpt]

// [excerpt:salinity]
// Maas-Hoffman response for wheat: no loss up
// to 6.0 dS/m, then 7.1 % for each dS/m above.
double salinityFactor(double ec) {
    constexpr double threshold = 6.0;
    constexpr double slope = 0.071;
    const double loss = slope * (ec - threshold);
    return std::clamp(1.0 - loss, 0.0, 1.0);
}

double estimate(const ZNumber& base,
                const std::array<double, 3>& ec) {
    double f = 0;
    for (std::size_t i = 0; i < ec.size(); ++i)
        f += kWeight[i] * salinityFactor(ec[i]);
    return f * centroid(toFuzzy(base));
}
// [/excerpt]

// Synthetic salinity, dS/m: a gentle slope and three saline patches that
// spread and weaken with depth.
double syntheticEc(double x, double y, int layer) {
    const double z = layer / 2.0;
    const auto patch = [&](double cx, double cy, double r, double peak) {
        const double w = r * (1.0 + 0.35 * z);
        const double d2 = (x - cx) * (x - cx) + (y - cy) * (y - cy);
        return peak * (1.0 - 0.45 * z) * std::exp(-d2 / (2 * w * w));
    };
    const double ripple = 0.35 * std::sin(9 * x + 2 * z) * std::cos(7 * y - z);
    return 2.4 + 1.6 * x + ripple
         + patch(0.70, 0.32, 0.13, 10.5)
         + patch(0.28, 0.68, 0.11, 7.5)
         + patch(0.80, 0.82, 0.09, 5.5);
}

int main() {
    const ZNumber base{{3.2, 3.9, 4.5, 5.2}, {0.6, 0.7, 0.8, 0.9}};

    std::puts("x,y,ec0,ec1,ec2,yield");
    for (int j = 0; j < N; ++j) {
        for (int i = 0; i < N; ++i) {
            const double x = i / double(N - 1), y = j / double(N - 1);
            const std::array<double, 3> ec{
                syntheticEc(x, y, 0), syntheticEc(x, y, 1), syntheticEc(x, y, 2)};
            std::printf("%.4f,%.4f,%.3f,%.3f,%.3f,%.3f\n",
                        x, y, ec[0], ec[1], ec[2], estimate(base, ec));
        }
    }
}
